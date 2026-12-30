import { CCSprite, CCSpriteFrame, CCAnimation, CCAnimate, ccp } from '../../cocos/index.js';
import { Common, float_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_JUMPPAD } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_JUMPPAD } from '../../util/AudioManager.js';
import { BGMode_LAB } from '../../user/FreeRunStartAtManager.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { GameControlImplementation } from '../core/GameControlImplementation.js';
import { JumpPadParticle } from '../particle/JumpPadParticle.js';
import { GameObject } from './GameObject.js';

const JUMP_POWER = 20;
const RECHARGE_TIME = 15;

export class JumpPad extends GameObject {
    constructor() {
        super();
        this.anim = null;
        this.stand = null;
        this.labanim = null;
        this.normal_vec = VecLib.cons_x(0, 1, 0);
        this.recharge_ct = 0;
        this.activated = false;
        this.body = null;
        this.labbody = null;
    }

    static cons_x(x, y, vec) {
        const j = JumpPad.node();
        j.setPosition(ccp(x, y));
        j.cons_anim();
        j.set_dir(vec);
        j.set_active(true);
        return j;
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 20, this.position.y - 20, 40, 40);
    }

    update(player, g) {
        super.update(player, g);

        const isLab = g && g.world_mode && g.world_mode.cur_mode === BGMode_LAB;
        this.body.setVisible(!isLab);
        this.labbody.setVisible(Boolean(isLab));

        if (this.recharge_ct > 0) {
            this.recharge_ct--;
            if (this.recharge_ct === 0) {
                this.setOpacity(255);
                this.activated = false;
            }
        }
        if (this.activated) {
            return;
        }

        if (Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())) {
            this.activated = true;
            this.recharge_ct = RECHARGE_TIME;
            this.boostjump(player, g);

            for (let i = 0; i < 8; i++) {
                const r = (i / 4.0) * Math.PI;
                const dvx = Math.cos(r) * 8 + float_random(0, 1);
                const dvy = Math.sin(r) * 8 + float_random(0, 1);
                g.add_particle(
                    JumpPadParticle.cons_x(this.position.x, this.position.y, dvx, dvy)
                );
            }
            AudioManager.playsfx(SFX_JUMPPAD);
            GameControlImplementation.set_nodash_time(10);

            g.shake_for(7, 2);
            g.freeze_frame(4);
        }
    }

    reset() {
        super.reset();
        this.activated = false;
    }

    boostjump(player, g) {
        let jnormal = VecLib.cons_x(this.normal_vec.x, this.normal_vec.y, 0);
        player.remove_temp_params(g);
        player.get_current_params().add_airjump_count();

        if (this.labbody.visible) {
            this.labbody.stopAllActions();
            this.labbody.runAction(this.labanim);
        } else {
            this.body.stopAllActions();
            this.body.runAction(this.anim);
        }

        jnormal = VecLib.normalize(jnormal);
        jnormal = VecLib.scale(jnormal, 2);

        player.current_island = null;
        player.setPosition(VecLib.transform_pt(player.position, jnormal));

        jnormal = VecLib.normalize(jnormal);
        jnormal = VecLib.scale(jnormal, JUMP_POWER);

        player.vx = jnormal.x;
        player.vy = jnormal.y;
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_BTWN_PLAYER_ISLAND();
    }

    cons_anim() {
        this.anim = this.make_anim_ofspeed(0.1);
        this.labanim = this.lab_make_anim_ofspeed(0.1);

        this.body = CCSprite.node();
        this.body.runAction(this.make_stand());
        this.body.setScale(1);
        this.body.setAnchorPoint(ccp(0.5, 0.5));
        this.addChild(this.body);

        this.labbody = CCSprite.node();
        this.labbody.runAction(this.lab_make_stand());
        this.labbody.setScale(2);
        this.labbody.setAnchorPoint(ccp(0.5, 0.5));
        this.addChild(this.labbody);
    }

    make_stand() {
        return JumpPad.make_anim_frames(
            [
                CCSpriteFrame.frameWithTexture(
                    Resource.get_tex(TEX_JUMPPAD),
                    JumpPad.spritesheet_rect_tar('jumppad1')
                ),
            ],
            10
        );
    }

    make_anim_ofspeed(speed) {
        const texture = Resource.get_tex(TEX_JUMPPAD);
        const animFrames = [
            CCSpriteFrame.frameWithTexture(texture, JumpPad.spritesheet_rect_tar('jumppad2')),
            CCSpriteFrame.frameWithTexture(texture, JumpPad.spritesheet_rect_tar('jumppad3')),
            CCSpriteFrame.frameWithTexture(texture, JumpPad.spritesheet_rect_tar('jumppad1')),
        ];
        return JumpPad.make_anim_frames(animFrames, speed);
    }

    lab_make_stand() {
        return JumpPad.make_anim_frames(
            [
                CCSpriteFrame.frameWithTexture(
                    Resource.get_tex(TEX_JUMPPAD),
                    JumpPad.spritesheet_rect_tar('labjumppad1')
                ),
            ],
            10
        );
    }

    lab_make_anim_ofspeed(speed) {
        const texture = Resource.get_tex(TEX_JUMPPAD);
        const animFrames = [
            CCSpriteFrame.frameWithTexture(texture, JumpPad.spritesheet_rect_tar('labjumppad2')),
            CCSpriteFrame.frameWithTexture(texture, JumpPad.spritesheet_rect_tar('labjumppad3')),
            CCSpriteFrame.frameWithTexture(texture, JumpPad.spritesheet_rect_tar('labjumppad1')),
        ];
        return JumpPad.make_anim_frames(animFrames, speed);
    }

    static make_anim_frames(animFrames, speed) {
        return CCAnimate.actionWithAnimation(
            CCAnimation.animationWithFrames(animFrames, speed),
            false
        );
    }

    static spritesheet_rect_tar(tar) {
        return FileCache.get_cgrect_from_plist(TEX_JUMPPAD, tar);
    }

    set_dir(vec) {
        this.normal_vec = VecLib.cons_x(vec.x, vec.y, 0);
        const tangent = VecLib.cross(vec, VecLib.Z_VEC());
        const tar_rad = -VecLib.get_angle_in_rad(tangent);
        this.setRotation(Common.rad_to_deg(tar_rad));
    }

    dealloc() {
        this.stopAllActions();
    }
}
