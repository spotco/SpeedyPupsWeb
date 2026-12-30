import {
    CCSprite,
    CSF_CCSprite,
    CCSequence,
    CCCallFunc,
    ccp
} from '../../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../../util/Common.js';
import { TEX_ENEMY_ROBOTBOSS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';

const RobotBossBodyMode_STAND = 0;
const RobotBossBodyMode_SWING = 1;

let brownian_ct = 0;

export class VolleyRobotBossBody extends CCSprite {
    static cons() {
        return VolleyRobotBossBody.node();
    }

    constructor() {
        super();
        this.passive_arm_rotation_theta = 0;
        this.swing_theta = 0;
        this.mode = RobotBossBodyMode_STAND;
        this._swing_has_thrown_bomb = false;

        this._robot_body = null;
        this._robot_body_hurt = null;
        this._robot_arm_front_loaded = null;
        this._robot_arm_front_unloaded = null;
        this._robot_arm_back = null;

        this.body = null;
        this.frontarm = null;
        this.backarm = null;

        this._init_body();
    }

    cons_anims() {
        this._robot_body = Common.cons_anim(['body_0', 'body_1'], 0.1, TEX_ENEMY_ROBOTBOSS);
        this._robot_body_hurt = Common.cons_anim(['body_hurt'], 10, TEX_ENEMY_ROBOTBOSS);
        this._robot_arm_front_loaded = Common.cons_anim(['arm_front_fist'], 10, TEX_ENEMY_ROBOTBOSS);
        this._robot_arm_front_unloaded = Common.cons_anim(['arm_front_empty'], 10, TEX_ENEMY_ROBOTBOSS);
        this._robot_arm_back = Common.cons_anim(['back_arm'], 10, TEX_ENEMY_ROBOTBOSS);
    }

    _init_body() {
        this.cons_anims();
        this.mode = RobotBossBodyMode_STAND;

        this.backarm = CCSprite.node();
        this.body = CCSprite.node();
        this.frontarm = CCSprite.node();

        this.addChild(this.backarm);
        this.addChild(this.body);
        this.addChild(this.frontarm);

        const body_rect = FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOTBOSS, 'body_0');

        this.backarm.setAnchorPoint(ccp(0.45, 0.8));
        this.backarm.setPosition(ccp(body_rect.size.width * 0.15, body_rect.size.height * 0.55));

        this.body.setAnchorPoint(ccp(0.5, 0.1));

        this.frontarm.setAnchorPoint(ccp(0.35, 0.8));
        this.frontarm.setPosition(ccp(-body_rect.size.width * 0.35, body_rect.size.height * 0.55));

        this.backarm.runAction(this._robot_arm_back);
        this.body.runAction(this._robot_body);
        this.frontarm.runAction(this._robot_arm_front_loaded);

        this.passive_arm_rotation_theta = 0;
        this._swing_has_thrown_bomb = false;
        this.setScaleX(-1);
    }

    update() {
        if (this.mode === RobotBossBodyMode_STAND) {
            this.passive_arm_rotation_theta += 0.09 * Common.get_dt_Scale();
            this.backarm.setRotation(Math.cos(this.passive_arm_rotation_theta) * 15);
            this.frontarm.setRotation(-Math.cos(this.passive_arm_rotation_theta) * 15);
        } else if (this.mode === RobotBossBodyMode_SWING) {
            this.swing_theta += Common.get_dt_Scale() * 3.14 * 0.035;
            this.frontarm.setRotation(-110 * Math.sin(this.swing_theta));
            this.backarm.setRotation(-110 * Math.sin(this.swing_theta) - 5);

            if (this.swing_theta > 3.14) {
                this.mode = RobotBossBodyMode_STAND;
            }
        }
    }

    do_swing() {
        this.mode = RobotBossBodyMode_SWING;
        this.swing_theta = 0;
        this._swing_has_thrown_bomb = false;
    }

    set_swing_has_thrown_bomb() {
        this._swing_has_thrown_bomb = true;
    }

    swing_has_thrown_bomb() {
        return this._swing_has_thrown_bomb;
    }

    swing_launched() {
        return this.swing_theta > 3.14 / 2;
    }

    swing_in_progress() {
        return this.mode === RobotBossBodyMode_SWING;
    }
}

export class VolleyCatBossBody extends CSF_CCSprite {
    static cons() {
        return VolleyCatBossBody.node();
    }

    constructor() {
        super();
        this.vib_base = null;
        this.vib_theta = 0;

        this.top_anim = null;
        this.throw_in_progress = false;
        this.throw_finished = false;

        this._cat_tail_base = null;
        this._cat_cape = null;
        this._cat_stand = null;
        this._cat_laugh = null;
        this._cat_hurt = null;
        this._cat_damage = null;
        this._cat_throw = null;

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
        this._cat_throw = Common.cons_nonrepeating_anim(
            ['throw_0', 'throw_1', 'throw_2', 'throw_3', 'throw_4', 'throw_5', 'throw_6'],
            0.1,
            TEX_ENEMY_ROBOTBOSS
        );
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
        this.throw_in_progress = false;
        this.throw_finished = false;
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
        this.throw_in_progress = false;
        this.throw_finished = false;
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
        this.throw_in_progress = false;
        this.throw_finished = false;
        if (this.top_anim === this._cat_damage) return;
        this.top.stopAllActions();
        this.top.runAction(this._cat_damage);
        this.top_anim = this._cat_damage;
        this.base.stopAllActions();
        this.cape.stopAllActions();
        this.cape.setVisible(false);
    }

    hurt_anim() {
        this.throw_in_progress = false;
        this.throw_finished = false;
        if (this.top_anim === this._cat_hurt) return;
        this.top.stopAllActions();
        this.top.runAction(this._cat_hurt);
        this.top_anim = this._cat_hurt;

        this.cape.setVisible(false);
        this.base.stopAllActions();
        this.cape.stopAllActions();
        this.base.runAction(this._cat_tail_base);
    }

    throw_anim_force(force) {
        if (!force && this.top_anim === this._cat_throw) return;
        this.top.stopAllActions();
        this.top.runAction(
            CCSequence.actions(
                this._cat_throw,
                CCCallFunc.actionWithTarget(this, this.throw_end)
            )
        );
        this.top_anim = this._cat_throw;
        this.throw_in_progress = true;
        this.throw_finished = false;

        this.base.stopAllActions();
        this.cape.stopAllActions();
        this.cape.runAction(this._cat_cape);
        this.base.runAction(this._cat_tail_base);
        this.cape.setVisible(true);
    }

    throw_end() {
        this.throw_in_progress = true;
        this.throw_finished = true;
    }

    get_throw_in_progress() {
        return this.throw_in_progress;
    }

    get_throw_finished() {
        return this.throw_finished;
    }
}
