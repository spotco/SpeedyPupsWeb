import {
    CCSpriteFrame,
    CCAnimation,
    CCAnimate,
    CCRepeatForever,
    ccp,
} from '../../cocos/index.js';
import { Common, float_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_SPEEDUP } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_SPEEDUP } from '../../util/AudioManager.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { JumpPadParticle } from '../particle/JumpPadParticle.js';
import { GameObject } from './GameObject.js';

export class SpeedUp extends GameObject {
    constructor() {
        super();
        this.anim = null;
        this.recharge_ct = 0;
        this.normal_vec = VecLib.cons_x(1, 0, 0);
    }

    static cons_x(x, y, vec) {
        const s = SpeedUp.node();
        s.setPosition(ccp(x, y));
        s.cons_anim();
        s.set_dir(vec);
        s.set_active(true);
        return s;
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 30, this.position.y - 30, 60, 60);
    }

    update(player, g) {
        super.update(player, g);

        if (this.recharge_ct > 0) {
            this.recharge_ct--;
            if (this.opacity !== 170) this.setOpacity(170);
        } else {
            if (this.opacity !== 255) this.setOpacity(255);
        }

        if (
            this.recharge_ct === 0 &&
            Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())
        ) {
            this.particle_effect(g);
            player.vx += this.normal_vec.x * 2;
            player.vy += this.normal_vec.y * 2;
            player.set_new_spd(15, 100);
            this.recharge_ct = 50;
            AudioManager.playsfx(SFX_SPEEDUP);
        }
    }

    particle_effect(g) {
        for (let i = 0; i < 6; i++) {
            const spd = float_random(4, 10);
            g.add_particle(
                JumpPadParticle.cons_x(
                    this.position.x,
                    this.position.y,
                    -this.normal_vec.x * spd + float_random(-5, 5),
                    -this.normal_vec.y * spd + float_random(-10, 10)
                )
            );
        }
    }

    set_active(t_active) {
        this.active = Boolean(t_active);
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_ISLAND_ORD();
    }

    cons_anim() {
        this.anim = this.cons_anim_ofspeed(0.2);
        this.runAction(this.anim);
    }

    cons_anim_ofspeed(speed) {
        const texture = Resource.get_tex(TEX_SPEEDUP);
        const animFrames = [
            CCSpriteFrame.frameWithTexture(texture, SpeedUp.spritesheet_rect_tar('speedup3')),
            CCSpriteFrame.frameWithTexture(texture, SpeedUp.spritesheet_rect_tar('speedup2')),
            CCSpriteFrame.frameWithTexture(texture, SpeedUp.spritesheet_rect_tar('speedup1')),
        ];
        return SpeedUp.make_anim_frames(animFrames, speed);
    }

    static make_anim_frames(animFrames, speed) {
        const animate = CCAnimate.actionWithAnimation(
            CCAnimation.animationWithFrames(animFrames, speed),
            true
        );
        return CCRepeatForever.actionWithAction(animate);
    }

    static spritesheet_rect_tar(tar) {
        return FileCache.get_cgrect_from_plist(TEX_SPEEDUP, tar);
    }

    set_dir(vec) {
        this.normal_vec = VecLib.cons_x(vec.x, vec.y, 0);
        const tangent = VecLib.cross(vec, VecLib.Z_VEC());
        const tar_rad = -VecLib.get_angle_in_rad(tangent) - Math.PI / 2;
        this.setRotation(Common.rad_to_deg(tar_rad));
    }
}
