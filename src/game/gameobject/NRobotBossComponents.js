import {
    CCSprite,
    CSF_CCSprite,
    CCSequence,
    CCCallFunc,
    ccp
} from '../../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../../util/Common.js';
import { Resource, TEX_ENEMY_ROBOTBOSS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_ROCKBREAK } from '../../util/AudioManager.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { Particle } from '../particle/Particle.js';

export const NRBCSwingState_NONE = 0;
export const NRBCSwingState_SWINGING = 1;
export const NRBCSwingState_PEAK = 2;
export const NRBCSwingState_RETURN = 3;

let brownian_ct = 0;

export class NRobotBossBody extends CSF_CCSprite {
    static cons() {
        return NRobotBossBody.node();
    }

    constructor() {
        super();

        this._robot_body = null;
        this._robot_body_hurt = null;
        this._robot_body_headless = null;

        this._arm_none = null;
        this._arm_load = null;
        this._arm_fire = null;
        this._arm_ready = null;
        this._arm_unload = null;
        this._backarm = null;

        this.passive_arm_rotation_theta = 0;
        this.passive_arm_rotation_theta_speed = 0.09;
        this.swing_theta = 0;
        this.firing = false;

        this.current_front_arm_anim = null;
        this.current_body_anim = null;
        this.hurt_anim_ct = 0;
        this.headless_anim_ct = 0;

        this.frontarm_anchor = null;
        this.body_anchor = null;
        this.hopanchor = null;
        this.hop_vy = 0;

        this.cur_swing_state = NRBCSwingState_NONE;
        this._stop_rotate = false;

        this.body = null;
        this.frontarm = null;
        this.backarm = null;

        this._init_body();
    }

    cons_anims() {
        this._robot_body = Common.cons_anim(['body_0', 'body_1'], 0.1, TEX_ENEMY_ROBOTBOSS);
        this._robot_body_hurt = Common.cons_anim(['body_hurt'], 10, TEX_ENEMY_ROBOTBOSS);
        this._robot_body_headless = Common.cons_anim(['body_headless'], 10, TEX_ENEMY_ROBOTBOSS);

        this._arm_none = Common.cons_anim(['arm_0'], 10, TEX_ENEMY_ROBOTBOSS);
        this._arm_load = Common.cons_nonrepeating_anim(
            ['arm_0', 'arm_1', 'arm_2', 'arm_3'],
            0.05,
            TEX_ENEMY_ROBOTBOSS
        );
        this._arm_ready = Common.cons_anim(['arm_3'], 10, TEX_ENEMY_ROBOTBOSS);
        this._arm_fire = Common.cons_nonrepeating_anim(
            ['arm_3', 'arm_4', 'arm_5', 'arm_3'],
            0.05,
            TEX_ENEMY_ROBOTBOSS
        );
        this._arm_unload = Common.cons_nonrepeating_anim(
            ['arm_3', 'arm_2', 'arm_1', 'arm_0'],
            0.05,
            TEX_ENEMY_ROBOTBOSS
        );

        this._backarm = Common.cons_anim(['backarm'], 10, TEX_ENEMY_ROBOTBOSS);
    }

    _init_body() {
        this.cons_anims();

        this.backarm = CCSprite.node();
        this.body = CCSprite.node();
        this.frontarm = CCSprite.node();

        this.frontarm_anchor = CCSprite.node();
        this.body_anchor = CCSprite.node();
        this.hopanchor = CCSprite.node();

        this.body_anchor.addChild(this.backarm);
        this.body_anchor.addChild(this.body);
        this.frontarm_anchor.addChild(this.frontarm);

        this.hopanchor.addChild(this.body_anchor);
        this.hopanchor.addChild(this.frontarm_anchor);

        this.addChild(this.hopanchor);

        const body_rect = FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOTBOSS, 'body_0');

        this.backarm.setAnchorPoint(ccp(0.45, 0.8));
        this.backarm.setPosition(ccp(body_rect.size.width * 0.15, body_rect.size.height * 0.55));

        this.body.setAnchorPoint(ccp(0.5, 0.1));

        this.frontarm.setAnchorPoint(ccp(0.15, 0.835));
        this.frontarm.setPosition(ccp(-body_rect.size.width * 0.35, body_rect.size.height * 0.55));

        this.backarm.runAction(this._backarm);
        this.body.runAction(this._robot_body);
        this.current_body_anim = this._robot_body;
        this.hurt_anim_ct = 0;
        this.frontarm.runAction(this._arm_none);
        this.current_front_arm_anim = this._arm_none;

        this.passive_arm_rotation_theta = 0;
        this.setScaleX(-1);
        this.firing = false;
        this.passive_arm_rotation_theta_speed = 0.09;
        this.cur_swing_state = NRBCSwingState_NONE;
        this._stop_rotate = false;
    }

    play_anim(anim) {
        if (this.current_body_anim !== anim) {
            this.body.stopAllActions();
            this.body.runAction(anim);
            this.current_body_anim = anim;
        }
    }

    hurt_anim() {
        this.hurt_anim_ct = 50;
    }

    headless_anim() {
        this.headless_anim_ct = 200;
    }

    reset_anim() {
        this.hurt_anim_ct = 0;
        this.headless_anim_ct = 0;
    }

    update(_body_rel_pos, g) {
        if (this.headless_anim_ct > 0) {
            this.play_anim(this._robot_body_headless);
            this.headless_anim_ct--;
        } else if (this.hurt_anim_ct > 0) {
            this.play_anim(this._robot_body_hurt);
            this.hurt_anim_ct--;
        } else {
            this.play_anim(this._robot_body);
        }

        this.swing_update();
        if (this.cur_swing_state !== NRBCSwingState_NONE) return;

        if (this.current_body_anim === this._robot_body_hurt) {
            const p = ccp(float_random(-2, 2), float_random(-2, 2));
            this.frontarm_anchor.setPosition(p);
            this.body_anchor.setPosition(p);
            return;
        }

        this.frontarm_anchor.setPosition(
            ccp(this.frontarm_anchor.position.x * 0.5, this.frontarm_anchor.position.y * 0.5)
        );
        this.body_anchor.setPosition(
            ccp(this.body_anchor.position.x * 0.8, this.body_anchor.position.y * 0.8)
        );

        const dtScale = Common.get_dt_Scale();
        if (this.hopanchor.position.y > 0 && this.hopanchor.position.y + this.hop_vy * dtScale <= 0) {
            g.shake_for(15, 4);
        }

        this.hopanchor.setPosition(ccp(0, Math.max(this.hopanchor.position.y + this.hop_vy * dtScale, 0)));
        this.hop_vy -= 1 * dtScale;

        if (!this.firing) {
            if (this._stop_rotate) return;
            this.passive_arm_rotation_theta += this.passive_arm_rotation_theta_speed * dtScale;
            this.backarm.setRotation(Math.cos(this.passive_arm_rotation_theta) * 15);
            this.frontarm.setRotation(-Math.cos(this.passive_arm_rotation_theta) * 15);
        } else {
            this.backarm.setRotation(0);
            this.frontarm.setRotation(0);
        }
    }

    hop() {
        this.hop_vy = 8;
        AudioManager.playsfx(SFX_ROCKBREAK);
    }

    set_passive_rotation_theta_speed(t) {
        this.passive_arm_rotation_theta_speed = t;
    }

    do_fire() {
        if (this.firing) return;
        this.frontarm.stopAllActions();
        this.frontarm.runAction(
            CCSequence.actions(
                this._arm_load,
                CCCallFunc.actionWithTarget(this, this.arm_loaded)
            )
        );
        this.firing = true;
    }

    arm_loaded() {
        this.frontarm.stopAllActions();
        this.frontarm.runAction(this._arm_ready);
    }

    arm_fire() {
        this.frontarm.stopAllActions();
        this.frontarm.runAction(this._arm_fire);
        this.frontarm_anchor.setPosition(ccp(-15, 0));
        this.body_anchor.setPosition(ccp(-7, 0));
    }

    stop_fire() {
        if (!this.firing) return;
        this.frontarm.stopAllActions();
        this.frontarm.runAction(
            CCSequence.actions(
                this._arm_unload,
                CCCallFunc.actionWithTarget(this, this.arm_unloaded)
            )
        );
        this.firing = false;
    }

    arm_unloaded() {
        this.frontarm.stopAllActions();
        this.frontarm.runAction(this._arm_none);
    }

    swing_update() {
        if (this.cur_swing_state === NRBCSwingState_SWINGING) {
            this.swing_theta += Common.get_dt_Scale() * 3.14 * 0.035;
            this.backarm.setRotation(-110 * Math.sin(this.swing_theta));
            if (this.swing_theta >= 3.14 / 2) this.cur_swing_state = NRBCSwingState_PEAK;
        } else if (this.cur_swing_state === NRBCSwingState_PEAK) {
            // wait for swing_peak_throw
        } else if (this.cur_swing_state === NRBCSwingState_RETURN) {
            this.swing_theta += Common.get_dt_Scale() * 3.14 * 0.035;
            this.backarm.setRotation(-110 * Math.sin(this.swing_theta));
            if (this.swing_theta >= 3.14) this.cur_swing_state = NRBCSwingState_NONE;
        }
    }

    get_swing_state() {
        return this.cur_swing_state;
    }

    swing_peak_throw() {
        if (this.cur_swing_state === NRBCSwingState_PEAK) {
            this.cur_swing_state = NRBCSwingState_RETURN;
        }
    }

    do_swing() {
        if (this.cur_swing_state === NRBCSwingState_NONE) {
            this.cur_swing_state = NRBCSwingState_SWINGING;
            this.swing_theta = 0;
        }
    }

    reset_swing_state() {
        this.cur_swing_state = NRBCSwingState_NONE;
    }

    headless() {
        return this.headless_anim_ct > 0;
    }

    headless_flyoff() {
        this.headless_anim_ct = 1000;
    }

    end_headless() {
        this.headless_anim_ct = 0;
    }

    stop_rotate() {
        this._stop_rotate = true;
    }
}

export class NRobotBossHeadFlyoffParticle extends Particle {
    constructor() {
        super();
        this.off_screen = false;
        this.rel_pos = ccp(0, 0);
    }

    static cons_pos(pos, vel, player) {
        return NRobotBossHeadFlyoffParticle.spriteWithTexture(
            Resource.get_tex(TEX_ENEMY_ROBOTBOSS),
            FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOTBOSS, 'head')
        ).cons_pos(pos, vel, player);
    }

    cons_pos(pos, vel, player) {
        this.setPosition(pos);
        this.rel_pos = ccp(pos.x - player.x, pos.y - player.y);
        this.vx = vel.x;
        this.vy = vel.y;
        this.off_screen = false;
        return this;
    }

    update(g) {
        const dtScale = Common.get_dt_Scale();
        this.rel_pos.x += this.vx * dtScale;
        this.rel_pos.y += this.vy * dtScale;

        this.setPosition(CGPointAdd(g.player.position, this.rel_pos));
        this.setRotation(this.rotation + 20 * dtScale);
        if (
            !Common.hitrect_touch(
                g.get_viewbox(),
                Common.hitrect_cons_wh(this.position.x, this.position.y, 5, 5)
            )
        ) {
            this.off_screen = true;
        }
    }

    should_remove() {
        return this.off_screen;
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_FG_ISLAND_ORD();
    }
}

export class NCatBossBody extends CSF_CCSprite {
    static cons() {
        return NCatBossBody.node();
    }

    constructor() {
        super();
        this.vib_base = null;
        this.vib_theta = 0;
        this.top_anim = null;

        this._cat_tail_base = null;
        this._cat_cape = null;
        this._cat_stand = null;
        this._cat_laugh = null;
        this._cat_hurt = null;
        this._cat_damage = null;

        this.base = null;
        this.cape = null;
        this.top = null;

        this._init_cat();
    }

    cons_anims() {
        this._cat_tail_base = Common.cons_anim(
            ['cat_tail_0', 'cat_tail_1', 'cat_tail_2', 'cat_tail_3'],
            0.1,
            TEX_ENEMY_ROBOTBOSS
        );
        this._cat_cape = Common.cons_anim(
            ['cat_cape_0', 'cat_cape_1', 'cat_cape_2', 'cat_cape_3'],
            0.1,
            TEX_ENEMY_ROBOTBOSS
        );
        this._cat_stand = Common.cons_anim(['cat_laugh_0'], 10, TEX_ENEMY_ROBOTBOSS);
        this._cat_laugh = Common.cons_anim(
            [
                'cat_laugh_0',
                'cat_laugh_1',
                'cat_laugh_2',
                'cat_laugh_3',
                'cat_laugh_2',
                'cat_laugh_3',
                'cat_laugh_2',
                'cat_laugh_3',
                'cat_laugh_2',
                'cat_laugh_3',
                'cat_laugh_2',
                'cat_laugh_3',
                'cat_laugh_2',
                'cat_laugh_3',
                'cat_laugh_2',
                'cat_laugh_3',
                'cat_laugh_0'
            ],
            0.1,
            TEX_ENEMY_ROBOTBOSS
        );
        this._cat_hurt = Common.cons_anim(
            ['cat_hurt_0', 'cat_hurt_1', 'cat_hurt_2'],
            0.1,
            TEX_ENEMY_ROBOTBOSS
        );
        this._cat_damage = Common.cons_anim(['cat_damage'], 10, TEX_ENEMY_ROBOTBOSS);
    }

    _init_cat() {
        this.cons_anims();

        this.vib_base = CCSprite.node();
        this.addChild(this.vib_base);

        this.base = CCSprite.node();
        this.cape = CCSprite.node();
        this.top = CCSprite.node();

        this.vib_base.addChild(this.base);
        this.vib_base.addChild(this.cape);
        this.vib_base.addChild(this.top);

        this.base.runAction(this._cat_tail_base);
        this.cape.runAction(this._cat_cape);
        this.top.runAction(this._cat_stand);

        this.top_anim = this._cat_stand;
        this.setScaleX(-1);
    }

    update() {
        this.vib_theta += 0.075;
        this.vib_base.setPosition(ccp(0, 10 * Math.cos(this.vib_theta)));
        if (brownian_ct > 0) {
            brownian_ct--;
            this.vib_base.setPosition(
                CGPointAdd(this.vib_base.position, ccp(float_random(-4, 4), float_random(-4, 4)))
            );
        }
    }

    brownian() {
        brownian_ct = 2;
    }

    laugh_anim() {
        if (this.top_anim === this._cat_laugh) return;
        this.top.stopAllActions();
        this.top.runAction(this._cat_laugh);
        this.top_anim = this._cat_laugh;

        this.base.stopAllActions();
        this.cape.stopAllActions();
        this.cape.runAction(this._cat_cape);
        this.base.runAction(this._cat_tail_base);
        this.cape.setVisible(true);
    }

    stand_anim() {
        if (this.top_anim === this._cat_stand) return;
        this.top.stopAllActions();
        this.top.runAction(this._cat_stand);
        this.top_anim = this._cat_stand;

        this.base.stopAllActions();
        this.cape.stopAllActions();
        this.cape.runAction(this._cat_cape);
        this.base.runAction(this._cat_tail_base);
        this.cape.setVisible(true);
    }

    damage_anim() {
        if (this.top_anim === this._cat_damage) return;
        this.top.stopAllActions();
        this.top.runAction(this._cat_damage);
        this.top_anim = this._cat_damage;
        this.base.stopAllActions();
        this.cape.stopAllActions();
        this.cape.setVisible(false);
    }

    hurt_anim() {
        if (this.top_anim === this._cat_hurt) return;
        this.top.stopAllActions();
        this.top.runAction(this._cat_hurt);
        this.top_anim = this._cat_hurt;

        this.cape.setVisible(false);
        this.base.stopAllActions();
        this.cape.stopAllActions();
        this.base.runAction(this._cat_tail_base);
    }
}
