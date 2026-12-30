import { CC_CONTENT_SCALE_FACTOR, ccp, CGSizeMake } from '../../cocos/index.js';
import { Common, fccp, float_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { PolyLib } from '../../util/PolyLib.js';
import {
    Resource,
    TEX_SPIKE_VINE_BOTTOM,
    TEX_SPIKE_VINE_SECTION,
} from '../../util/Resource.js';
import { AudioManager, SFX_SPIKEBREAK, SFX_HIT } from '../../util/AudioManager.js';
import { GEStat_SPIKES } from '../../user/GameEngineStats.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { HitEffect } from '../playereffect/HitEffect.js';
import { DazedParticle } from '../particle/DazedParticle.js';
import { BreakableWallRockParticle } from '../particle/BreakableWallRockParticle.js';
import { GameObject } from './GameObject.js';

const BASE_IMG_WID = 56.0;
const BASE_IMG_HEI = 27.0;
const CENTER_IMG_WID = 56.0;
const CENTER_IMG_HEI = 128.0;

const GL_LINEAR = 0x2601;
const GL_CLAMP_TO_EDGE = 0x812F;

export class SpikeVine extends GameObject {
    constructor() {
        super();
        this.dir_vec = VecLib.cons_x(0, 0, 0);
        this.top = null;
        this.bottom = null;
        this.center = null;
        this.r_hitbox = null;
        this.activated = false;
        this.stop_draw = false;

        this.csf_setScale(1 / CC_CONTENT_SCALE_FACTOR());
    }

    static cons_x(x, y, x2, y2) {
        const n = SpikeVine.node();
        n.cons_x(x, y, x2, y2);
        return n;
    }

    cons_x(x, y, x2, y2) {
        this.setPosition(ccp(x, y));
        this.dir_vec = VecLib.cons_x(x2 - x, y2 - y, 0);
        this.cons_img();
        this.set_active(true);
    }

    update(player, g) {
        super.update(player, g);
        if (this.activated) {
            return;
        }

        if (Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect()) && !player.dead) {
            if (player.is_armored() && this.constructor === SpikeVine) {
                const len = VecLib.length(this.dir_vec);
                for (let i = 0; i < len; i += float_random(8, 30)) {
                    g.add_particle(
                        BreakableWallRockParticle.cons_spike_x(
                            this.position.x + (i / len) * this.dir_vec.x,
                            this.position.y + (i / len) * this.dir_vec.y,
                            float_random(-5, 5),
                            float_random(-5, 5)
                        )
                    );
                }
                g.freeze_frame(6);
                g.shake_for(10, 4);
                AudioManager.playsfx(SFX_SPIKEBREAK);
                this.activated = true;
                this.stop_draw = true;
                return;
            }

            const ph = player.get_hit_rect();
            const pwid = ph.x2 - ph.x1;
            const phei = ph.y2 - ph.y1;
            const player_small_rect = Common.hitrect_cons_x1(
                ph.x1 + pwid * 0.25,
                ph.y1 + phei * 0.25,
                ph.x2 - pwid * 0.25,
                ph.y2 - phei * 0.25
            );

            const r_playerhit = PolyLib.hitrect_to_poly(player_small_rect);
            for (let i = 0; i < this.r_hitbox.length; i++) {
                this.r_hitbox.pts[i].x += this.position.x;
                this.r_hitbox.pts[i].y += this.position.y;
            }
            if (PolyLib.poly_intersect_SAT(this.r_hitbox, r_playerhit)) {
                this.hit(player, g);
            }
            for (let i = 0; i < this.r_hitbox.length; i++) {
                this.r_hitbox.pts[i].x -= this.position.x;
                this.r_hitbox.pts[i].y -= this.position.y;
            }
        }
    }

    hit(player, g) {
        if (!player.is_armored()) {
            player.reset_params();
            player.current_swingvine = null;
            this.activated = true;
            player.add_effect(HitEffect.cons_from(player.get_default_params(), 40, true));
            DazedParticle.cons_effect(g, player, 40);
            AudioManager.playsfx(SFX_HIT);
            const stats = typeof g.get_stats === 'function' ? g.get_stats() : null;
            if (stats) stats.increment(GEStat_SPIKES);
            g.freeze_frame(6);
            g.shake_for(15, 6);
        }
    }

    reset() {
        super.reset();
        this.activated = false;
        this.stop_draw = false;
    }

    get_base_tex() {
        return Resource.get_tex(TEX_SPIKE_VINE_BOTTOM);
    }

    get_section_tex() {
        return Resource.get_tex(TEX_SPIKE_VINE_SECTION);
    }

    get_base_size() {
        return CGSizeMake(BASE_IMG_WID, BASE_IMG_HEI);
    }

    get_section_size() {
        return CGSizeMake(CENTER_IMG_WID, CENTER_IMG_HEI);
    }

    cons_img() {
        let tex = this.get_base_tex();
        if (tex && typeof tex.setTexParameters === 'function') {
            tex.setTexParameters({
                minFilter: GL_LINEAR,
                magFilter: GL_LINEAR,
                wrapS: GL_CLAMP_TO_EDGE,
                wrapT: GL_CLAMP_TO_EDGE,
            });
        }

        let s = this.get_base_size();

        let normal = VecLib.cross(this.dir_vec, VecLib.Z_VEC());
        normal = VecLib.normalize(normal);
        normal = VecLib.scale(normal, s.width / 2);

        let r_dirv = VecLib.cons_x(this.dir_vec.x, this.dir_vec.y, 0);
        r_dirv = VecLib.normalize(r_dirv);
        r_dirv = VecLib.scale(r_dirv, -s.height);

        this.bottom = Common.neu_cons_render_obj(tex, 4);
        this.bottom.tri_pts[0] = fccp(-normal.x, -normal.y);
        this.bottom.tri_pts[1] = fccp(normal.x, normal.y);
        this.bottom.tri_pts[2] = fccp(-normal.x + r_dirv.x, -normal.y + r_dirv.y);
        this.bottom.tri_pts[3] = fccp(normal.x + r_dirv.x, normal.y + r_dirv.y);

        this.bottom.tex_pts[0] = fccp(0, 0);
        this.bottom.tex_pts[1] = fccp(1, 0);
        this.bottom.tex_pts[2] = fccp(0, 0.985);
        this.bottom.tex_pts[3] = fccp(1, 0.985);

        this.top = Common.neu_cons_render_obj(tex, 4);
        this.top.tri_pts[0] = fccp(
            -normal.x + this.dir_vec.x - r_dirv.x,
            -normal.y + this.dir_vec.y - r_dirv.y
        );
        this.top.tri_pts[1] = fccp(
            normal.x + this.dir_vec.x - r_dirv.x,
            normal.y + this.dir_vec.y - r_dirv.y
        );
        this.top.tri_pts[2] = fccp(-normal.x + this.dir_vec.x, -normal.y + this.dir_vec.y);
        this.top.tri_pts[3] = fccp(normal.x + this.dir_vec.x, normal.y + this.dir_vec.y);

        this.top.tex_pts[2] = fccp(0, 0);
        this.top.tex_pts[3] = fccp(1, 0);
        this.top.tex_pts[0] = fccp(0, 0.985);
        this.top.tex_pts[1] = fccp(1, 0.985);

        tex = this.get_section_tex();
        s = this.get_section_size();
        const bhei = tex.pixelsHigh || 1;
        normal = VecLib.normalize(normal);
        normal = VecLib.scale(normal, s.width / 2);

        this.center = Common.neu_cons_render_obj(tex, 4);
        this.center.tri_pts[0] = fccp(-normal.x, -normal.y);
        this.center.tri_pts[1] = fccp(normal.x, normal.y);
        this.center.tri_pts[2] = fccp(-normal.x + this.dir_vec.x, -normal.y + this.dir_vec.y);
        this.center.tri_pts[3] = fccp(normal.x + this.dir_vec.x, normal.y + this.dir_vec.y);

        const len = VecLib.length(this.dir_vec);
        this.center.tex_pts[0] = fccp(0, 0);
        this.center.tex_pts[1] = fccp(1, 0);
        this.center.tex_pts[2] = fccp(0, (len / s.height) * (s.height / bhei));
        this.center.tex_pts[3] = fccp(1, (len / s.height) * (s.height / bhei));

        this.r_hitbox = PolyLib.cons_SATPoly_quad(
            ccp(this.center.tri_pts[0].x, this.center.tri_pts[0].y),
            ccp(this.center.tri_pts[1].x, this.center.tri_pts[1].y),
            ccp(this.center.tri_pts[3].x, this.center.tri_pts[3].y),
            ccp(this.center.tri_pts[2].x, this.center.tri_pts[2].y)
        );
    }

    draw(renderer, worldMatrix) {
        super.draw(renderer, worldMatrix);
        if (this.do_render) {
            this.draw_o();
        }
    }

    draw_o() {
        if (this.stop_draw) return;
        Common.draw_renderobj(this.top, 4);
        Common.draw_renderobj(this.bottom, 4);
        Common.draw_renderobj(this.center, 4);
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_BTWN_PLAYER_ISLAND();
    }

    get_hit_rect() {
        let x_max = -Infinity;
        let x_min = Infinity;
        let y_max = -Infinity;
        let y_min = Infinity;

        let l = this.top.tri_pts;
        for (let i = 0; i < 4; i++) {
            x_min = Math.min(x_min, l[i].x);
            x_max = Math.max(x_max, l[i].x);
            y_min = Math.min(y_min, l[i].y);
            y_max = Math.max(y_max, l[i].y);
        }

        l = this.bottom.tri_pts;
        for (let i = 0; i < 4; i++) {
            x_min = Math.min(x_min, l[i].x);
            x_max = Math.max(x_max, l[i].x);
            y_min = Math.min(y_min, l[i].y);
            y_max = Math.max(y_max, l[i].y);
        }

        return Common.hitrect_cons_x1(
            x_min + this.position.x,
            y_min + this.position.y,
            x_max + this.position.x,
            y_max + this.position.y
        );
    }
}
