import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    GLRenderObject,
    ccp,
    ccc3,
    CGRectMake,
} from '../../cocos/index.js';
import { Common, fccp } from '../../util/Common.js';
import { Resource, TEX_BLANK, TEX_WATER } from '../../util/Resource.js';
import { AudioManager, SFX_SPLASH } from '../../util/AudioManager.js';
import { GEStat_DROWNED } from '../../user/GameEngineStats.js';
import { SplashEffect } from '../playereffect/SplashEffect.js';
import { FishGenerator } from './FishGenerator.js';
import { GameObject } from './GameObject.js';

const ANIM_SPEED = 0.0025;
const OFFSET_V = 10;
const GL_LINEAR = 0x2601;
const GL_REPEAT = 0x2901;
const GL_CLAMP_TO_EDGE = 0x812F;

export class Water extends GameObject {
    constructor() {
        super();
        this.body = null;
        this.body_offset = null;
        this.bwidth = 0;
        this.bheight = 0;
        this.offset_ct = 0;
        this.activated = false;
        this.fishes = null;

        this.csf_setScale(1 / CC_CONTENT_SCALE_FACTOR());
    }

    static cons_x(x, y, width, height) {
        const w = Water.node();
        w.setPosition(ccp(x, y));
        w.cons_body_ofwidth(width, height);
        return w;
    }

    get_size() {
        return ccp(this.bwidth, this.bheight);
    }

    cons_body_ofwidth(width, height) {
        this.bwidth = width;
        this.bheight = height;
        this.body = this.cons_drawbody_ofwidth(width);
        this.body_offset = new GLRenderObject();
        this.body_offset.texture = this.body.texture;
        this.body_offset.isalloc = this.body.isalloc;
        this.body_offset.pts = this.body.pts;
        for (let i = 0; i < this.body.pts; i++) {
            this.body_offset.tri_pts[i] = fccp(this.body.tri_pts[i].x, this.body.tri_pts[i].y);
        }

        this.update_body_tex_offset();
        this.offset_ct = 0;
        this.update_body_tex_offset();

        this.active = true;
        this.activated = false;

        const fillsprite = CCSprite.spriteWithTexture(Resource.get_tex(TEX_BLANK));
        fillsprite.setAnchorPoint(ccp(0, 0));
        fillsprite.setColor(ccc3(18, 64, 100));
        fillsprite.setTextureRect(CGRectMake(0, 0, this.bwidth, this.bheight));
        this.addChild(fillsprite, -1);

        this.fishes = FishGenerator.cons_ofwidth(this.bwidth, this.bheight);
        this.addChild(this.fishes, -2);
    }

    update(player, g) {
        super.update(player, g);
        if (this.fishes) {
            this.fishes.update();
        }
        this.update_body_tex_offset();
        if (this.activated) {
            return;
        }

        const stats = g && typeof g.get_stats === 'function' ? g.get_stats() : null;
        if (Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect()) && !player.dead) {
            player.reset_params();
            this.activated = true;
            player.add_effect(SplashEffect.cons_from(player.get_default_params(), 40));
            AudioManager.playsfx(SFX_SPLASH);
            if (stats) stats.increment(GEStat_DROWNED);
        } else if (
            player.get_current_params().noclip &&
            player.get_current_params().noclip < 2 &&
            Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect_ignore_noclip())
        ) {
            this.activated = true;
            player.add_effect_suppress_current_end_effect(
                SplashEffect.cons_from(player.get_default_params(), 40)
            );
            if (stats) stats.increment(GEStat_DROWNED);
        }
    }

    reset() {
        super.reset();
        this.activated = false;
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x, this.position.y, this.bwidth, this.bheight);
    }

    update_body_tex_offset() {
        this.body_offset.tex_pts[0] = fccp(
            this.body.tex_pts[0].x + this.offset_ct,
            this.body.tex_pts[0].y
        );
        this.body_offset.tex_pts[1] = fccp(
            this.body.tex_pts[1].x + this.offset_ct,
            this.body.tex_pts[1].y
        );
        this.body_offset.tex_pts[2] = fccp(
            this.body.tex_pts[2].x + this.offset_ct,
            this.body.tex_pts[2].y
        );
        this.body_offset.tex_pts[3] = fccp(
            this.body.tex_pts[3].x + this.offset_ct,
            this.body.tex_pts[3].y
        );
        this.offset_ct =
            this.offset_ct >= 1 ? ANIM_SPEED : this.offset_ct + ANIM_SPEED * Common.get_dt_Scale();
    }

    /*
     0 1
     2 3
    */
    cons_drawbody_ofwidth(width) {
        const o = Common.neu_cons_render_obj(Resource.get_tex(TEX_WATER), 4);
        if (o.texture && typeof o.texture.setTexParameters === 'function') {
            o.texture.setTexParameters({
                minFilter: GL_LINEAR,
                magFilter: GL_LINEAR,
                wrapS: GL_REPEAT,
                wrapT: GL_CLAMP_TO_EDGE,
            });
        }

        const twid = o.texture.pixelsWide || 1;
        const thei = o.texture.pixelsHigh || 1;

        o.tri_pts[0] = fccp(0, this.bheight - thei + OFFSET_V);
        o.tri_pts[1] = fccp(width, this.bheight - thei + OFFSET_V);
        o.tri_pts[2] = fccp(0, this.bheight + OFFSET_V);
        o.tri_pts[3] = fccp(width, this.bheight + OFFSET_V);

        o.tex_pts[0] = fccp(0, 1);
        o.tex_pts[1] = fccp(o.tri_pts[1].x / twid, 1);
        o.tex_pts[2] = fccp(0, 0.035);
        o.tex_pts[3] = fccp(o.tri_pts[3].x / twid, 0.035);

        return o;
    }

    draw(renderer, worldMatrix) {
        super.draw(renderer, worldMatrix);
        if (this.do_render) {
            Common.draw_renderobj(this.body_offset, 4);
        }
    }

    dealloc() {
        this.removeAllChildrenWithCleanup(true);
    }
}
