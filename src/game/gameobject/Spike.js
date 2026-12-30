import { CC_CONTENT_SCALE_FACTOR, CCSprite, ccp } from '../../cocos/index.js';
import { Common, float_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_SPIKE } from '../../util/Resource.js';
import { AudioManager, SFX_SPIKEBREAK, SFX_HIT } from '../../util/AudioManager.js';
import { GEStat_SPIKES } from '../../user/GameEngineStats.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { HitEffect } from '../playereffect/HitEffect.js';
import { DazedParticle } from '../particle/DazedParticle.js';
import { BreakableWallRockParticle } from '../particle/BreakableWallRockParticle.js';
import { GameObject } from './GameObject.js';

export class Spike extends GameObject {
    constructor() {
        super();
        this.activated = false;
        this.img = null;
    }

    static cons_x(posx, posy, islands) {
        const s = Spike.node();
        s.setPosition(ccp(posx, posy));
        s.active = true;

        const tex = Resource.get_tex(TEX_SPIKE);
        s.img = CCSprite.spriteWithTexture(tex);
        s.attach_toisland(islands);
        s.addChild(s.img);
        return s;
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_BTWN_PLAYER_ISLAND();
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 10, this.position.y - 10, 20, 20);
    }

    set_active(t_active) {
        this.active = Boolean(t_active);
    }

    update(player, g) {
        super.update(player, g);
        this.csf_setScale(this.csf_scale() + (1 - this.csf_scale()) / 4);
        if (this.activated) {
            return;
        }

        if (Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())) {
            if (player.is_armored()) {
                this.activated = true;
                this.img.setVisible(false);
                for (let i = Math.PI * 0.1; i < Math.PI * 0.9; i += Math.PI / 12) {
                    const vel = ccp(Math.cos(i), Math.sin(i));
                    const scale = float_random(2, 8);
                    g.add_particle(
                        BreakableWallRockParticle.cons_spike_x(
                            this.position.x,
                            this.position.y,
                            vel.x * scale,
                            vel.y * scale
                        )
                    );
                }
                AudioManager.playsfx(SFX_SPIKEBREAK);

                g.freeze_frame(6);
                g.shake_for(10, 4);
            } else if (!player.dead && !player.is_armored()) {
                player.reset_params();
                player.current_swingvine = null;
                this.activated = true;
                player.add_effect(HitEffect.cons_from(player.get_default_params(), 40));
                DazedParticle.cons_effect(g, player, 40);
                AudioManager.playsfx(SFX_HIT);
                const stats = typeof g.get_stats === 'function' ? g.get_stats() : null;
                if (stats) stats.increment(GEStat_SPIKES);
                this.csf_setScale(2);

                g.freeze_frame(6);
                g.shake_for(15, 6);
            }
        }
    }

    reset() {
        super.reset();
        this.activated = false;
        if (this.img) {
            this.img.setVisible(true);
        }
    }

    attach_toisland(islands) {
        const i = this.get_connecting_island(islands);
        if (i != null) {
            let tangent_vec = i.get_tangent_vec();
            tangent_vec = VecLib.scale(tangent_vec, i.ndir);
            const tar_rad = -VecLib.get_angle_in_rad(tangent_vec);
            const tar_deg = Common.rad_to_deg(tar_rad);
            this.img.setRotation(tar_deg);

            tangent_vec = VecLib.normalize(tangent_vec);
            let normal_vec = VecLib.cross(VecLib.Z_VEC(), tangent_vec);
            normal_vec = VecLib.scale(normal_vec, 15 / CC_CONTENT_SCALE_FACTOR());
            this.img.setPosition(ccp(normal_vec.x, normal_vec.y));
        }
    }
}
