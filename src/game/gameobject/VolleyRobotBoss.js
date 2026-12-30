import { CCSprite, CGPointZero, ccp } from '../../cocos/index.js';
import { Common, CGPointAdd, CGPointDist } from '../../util/Common.js';
import { Resource, TEX_ITEM_SS, TEX_ENEMY_ROBOTBOSS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import {
    AudioManager,
    SFX_ROCKBREAK,
    SFX_FAIL,
    SFX_BOSS_ENTER,
    SFX_POWERUP
} from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_BEGIN_BOSS_CAPE_GAME
} from '../../util/GEventDispatcher.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { JumpParticle } from '../particle/JumpParticle.js';
import { GameObject } from './GameObject.js';
import { VolleyRobotBossBody, VolleyCatBossBody } from './VolleyRobotBossComponents.js';
import {
    VolleyRobotBossFistProjectile,
    RobotBossFistProjectileDirection_AT_PLAYER,
    RobotBossFistProjectileDirection_AT_BOSS,
    RobotBossFistProjectileDirection_AT_CAT
} from './VolleyRobotBossFistProjectile.js';

export const RobotBossMode_TOREMOVE = 0;
export const RobotBossMode_CAT_IN_RIGHT1 = 1;
export const RobotBossMode_CAT_TAUNT_RIGHT1 = 2;
export const RobotBossMode_CAT_ROBOT_IN_RIGHT1 = 3;
export const RobotBossMode_VOLLEY_RIGHT_1 = 4;
export const RobotBossMode_WHIFF_AT_CAT_RIGHT_1 = 5;
export const RobotBossMode_CAT_HURT_OUT_1 = 6;

export const RobotBossMode_CAT_IN_LEFT1 = 7;
export const RobotBossMode_CAT_TAUNT_LEFT1 = 8;
export const RobotBossMode_CAT_ROBOT_IN_LEFT1 = 9;
export const RobotBossMode_VOLLEY_LEFT_1 = 10;
export const RobotBossMode_WHIFF_AT_CAT_LEFT_1 = 11;
export const RobotBossMode_CAT_HURT_OUT_LEFT_1 = 12;

export const RobotBossMode_CAT_IN_RIGHT2 = 13;
export const RobotBossMode_CAT_TAUNT_RIGHT2 = 14;
export const RobotBossMode_CAT_ROBOT_IN_RIGHT2 = 15;
export const RobotBossMode_VOLLEY_RIGHT_2 = 16;
export const RobotBossMode_WHIFF_AT_CAT_RIGHT_2 = 17;
export const RobotBossMode_CAT_HURT_OUT_RIGHT_2 = 18;

export const RobotBossMode_CAT_HURT_WAIT = 19;
export const RobotBossMode_CAT_OUT_TO_CAPEGAME = 20;

const RPOS_CAT_TAUNT_POS = ccp(400, 300);
const RPOS_CAT_DEFAULT_POS = ccp(900, 500);
const RPOS_ROBOT_DEFAULT_POS = ccp(725, 0);

const LPOS_CAT_TAUNT_POS = ccp(-400, 300);
const LPOS_CAT_DEFAULT_POS = ccp(-700, 500);
const LPOS_ROBOT_DEFAULT_POS = ccp(-525, 0);

const CAPE_WAIT_POS = ccp(500, 150);

function LERP_TO(pos1, pos2, div) {
    return ccp(pos1.x + (pos2.x - pos1.x) / div, pos1.y + (pos2.y - pos1.y) / div);
}

export class VolleyRobotBoss extends GameObject {
    constructor() {
        super();
        this.g = null;
        this.robot_body = null;
        this.cat_body = null;
        this.cape_item_body = null;

        this.cat_body_rel_pos = ccp(0, 0);
        this.robot_body_rel_pos = ccp(0, 0);
        this.cape_item_rel_pos = ccp(0, 0);

        this.fist_projectiles = [];
        this.delay_ct = 0;
        this.groundlevel = 0;
        this.cur_mode = RobotBossMode_CAT_IN_RIGHT1;
        this.volley_ct = 0;
    }

    static cons_with(g) {
        return VolleyRobotBoss.node().cons(g);
    }

    cons(_g) {
        this.g = _g;

        this.robot_body = VolleyRobotBossBody.cons();
        this.addChild(this.robot_body);

        this.cat_body = VolleyCatBossBody.cons();
        this.addChild(this.cat_body);

        this.set_bounds_and_ground(this.g);

        this.cat_body_rel_pos = ccp(2000, 800);
        this.robot_body_rel_pos = ccp(1500, 0);

        this.fist_projectiles = [];
        this.cur_mode = RobotBossMode_CAT_IN_RIGHT1;

        this.cape_item_body = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ITEM_SS),
            FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'pickup_dogcape')
        );
        this.cape_item_body.setScale(1.75);
        this.cape_item_body.setVisible(false);
        this.addChild(this.cape_item_body);

        this.active = true;
        return this;
    }

    update(player, _g) {
        const g = this.g;
        this.set_bounds_and_ground(g);
        const centerPos = ccp(player.position.x, this.groundlevel);
        const dtScale = Common.get_dt_Scale();

        this.robot_body.setPosition(CGPointAdd(centerPos, this.robot_body_rel_pos));
        this.robot_body.update();

        this.cat_body.setPosition(CGPointAdd(centerPos, this.cat_body_rel_pos));
        this.cat_body.update();

        this.cape_item_body.setPosition(CGPointAdd(centerPos, this.cape_item_rel_pos));

        const to_remove = [];
        for (let i = 0; i < this.fist_projectiles.length; i++) {
            const p = this.fist_projectiles[i];
            if (p.direction === RobotBossFistProjectileDirection_AT_BOSS) {
                if (p.time_left < 20 && !this.robot_body.swing_in_progress()) {
                    this.robot_body.do_swing();
                    this.robot_body.set_swing_has_thrown_bomb();
                }
                if (p.time_left <= 15) this.volley_return(p);
            } else if (p.direction === RobotBossFistProjectileDirection_AT_CAT && p.time_left <= 5) {
                if (this.cur_mode === RobotBossMode_WHIFF_AT_CAT_RIGHT_1) {
                    this.delay_ct = 40;
                    this.cur_mode = RobotBossMode_CAT_HURT_OUT_1;
                } else if (this.cur_mode === RobotBossMode_WHIFF_AT_CAT_LEFT_1) {
                    this.delay_ct = 40;
                    this.cur_mode = RobotBossMode_CAT_HURT_OUT_LEFT_1;
                } else if (this.cur_mode === RobotBossMode_WHIFF_AT_CAT_RIGHT_2) {
                    this.delay_ct = 40;
                    this.cur_mode = RobotBossMode_CAT_HURT_OUT_RIGHT_2;
                }
            }

            if (
                p.should_remove() &&
                (p.direction === RobotBossFistProjectileDirection_AT_PLAYER ||
                    p.direction === RobotBossFistProjectileDirection_AT_CAT)
            ) {
                p.do_remove(g);
                g.remove_gameobject(p);
                to_remove.push(p);
                AudioManager.playsfx(SFX_ROCKBREAK);
                AudioManager.playsfx(SFX_FAIL);
            }
        }
        if (to_remove.length > 0) {
            for (let i = 0; i < to_remove.length; i++) {
                const idx = this.fist_projectiles.indexOf(to_remove[i]);
                if (idx !== -1) this.fist_projectiles.splice(idx, 1);
            }
        }

        if (this.cur_mode === RobotBossMode_TOREMOVE) {
            g.remove_gameobject(this);
            return;
        } else if (this.cur_mode === RobotBossMode_CAT_IN_RIGHT1) {
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(54, 54, 400));
            this.cat_body.setScaleX(-1);
            this.robot_body.setScaleX(-1);
            this.update_cat_body_flyin_to(RPOS_CAT_TAUNT_POS, RobotBossMode_CAT_TAUNT_RIGHT1);
        } else if (this.cur_mode === RobotBossMode_CAT_TAUNT_RIGHT1) {
            this.update_taunt_transition_to(RobotBossMode_CAT_ROBOT_IN_RIGHT1);
        } else if (this.cur_mode === RobotBossMode_CAT_ROBOT_IN_RIGHT1) {
            this.update_robot_body_in_robotpos(
                RPOS_ROBOT_DEFAULT_POS,
                RPOS_CAT_DEFAULT_POS,
                RobotBossMode_VOLLEY_RIGHT_1
            );
        } else if (this.cur_mode === RobotBossMode_VOLLEY_RIGHT_1) {
            this.delay_ct -= dtScale;
            if (
                this.fist_projectiles.length === 0 &&
                this.delay_ct <= 0 &&
                !this.robot_body.swing_in_progress()
            ) {
                this.robot_body.do_swing();
            } else if (
                this.fist_projectiles.length === 0 &&
                this.robot_body.swing_in_progress() &&
                this.robot_body.swing_launched()
            ) {
                this.volley_ct = 2;
                const neu = VolleyRobotBossFistProjectile.cons_g(
                    g,
                    CGPointAdd(this.robot_body_rel_pos, ccp(-140, 350)),
                    CGPointZero,
                    100,
                    this.groundlevel
                ).mode_parabola_a();
                neu.set_boss_pos(CGPointAdd(RPOS_ROBOT_DEFAULT_POS, ccp(0, 200)));
                neu.direction = RobotBossFistProjectileDirection_AT_PLAYER;
                g.add_gameobject(neu);
                this.fist_projectiles.push(neu);
                AudioManager.playsfx(SFX_BOSS_ENTER);
            }
        } else if (this.cur_mode === RobotBossMode_CAT_HURT_OUT_1) {
            this.update_cat_hurt_out(
                ccp(RPOS_CAT_DEFAULT_POS.x + 600, RPOS_CAT_DEFAULT_POS.y + 50),
                ccp(RPOS_ROBOT_DEFAULT_POS.x + 1200, 0),
                RobotBossMode_CAT_IN_LEFT1,
                ccp(-2000, 800),
                ccp(-1500, 0)
            );
        } else if (this.cur_mode === RobotBossMode_CAT_IN_LEFT1) {
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(320, 54, 400));
            this.cat_body.setScaleX(1);
            this.robot_body.setScaleX(1);
            this.update_cat_body_flyin_to(LPOS_CAT_TAUNT_POS, RobotBossMode_CAT_TAUNT_LEFT1);
        } else if (this.cur_mode === RobotBossMode_CAT_TAUNT_LEFT1) {
            this.update_taunt_transition_to(RobotBossMode_CAT_ROBOT_IN_LEFT1);
        } else if (this.cur_mode === RobotBossMode_CAT_ROBOT_IN_LEFT1) {
            this.update_robot_body_in_robotpos(
                LPOS_ROBOT_DEFAULT_POS,
                LPOS_CAT_DEFAULT_POS,
                RobotBossMode_VOLLEY_LEFT_1
            );
        } else if (this.cur_mode === RobotBossMode_VOLLEY_LEFT_1) {
            this.delay_ct -= dtScale;
            if (
                this.fist_projectiles.length === 0 &&
                this.delay_ct <= 0 &&
                !this.robot_body.swing_in_progress()
            ) {
                this.robot_body.do_swing();
            } else if (
                this.fist_projectiles.length === 0 &&
                this.robot_body.swing_in_progress() &&
                this.robot_body.swing_launched()
            ) {
                this.volley_ct = 5;
                const neu = VolleyRobotBossFistProjectile.cons_g(
                    g,
                    CGPointAdd(this.robot_body_rel_pos, ccp(140, 350)),
                    CGPointZero,
                    100,
                    this.groundlevel
                ).mode_parabola_b();
                neu.set_boss_pos(CGPointAdd(LPOS_ROBOT_DEFAULT_POS, ccp(0, 200)));
                neu.direction = RobotBossFistProjectileDirection_AT_PLAYER;
                g.add_gameobject(neu);
                this.fist_projectiles.push(neu);
                AudioManager.playsfx(SFX_BOSS_ENTER);
            }
        } else if (this.cur_mode === RobotBossMode_CAT_HURT_OUT_LEFT_1) {
            this.update_cat_hurt_out(
                ccp(LPOS_CAT_DEFAULT_POS.x - 600, LPOS_CAT_DEFAULT_POS.y + 50),
                ccp(LPOS_ROBOT_DEFAULT_POS.x - 1200, 0),
                RobotBossMode_CAT_IN_RIGHT2,
                ccp(2000, 800),
                ccp(1500, 0)
            );
        } else if (this.cur_mode === RobotBossMode_CAT_IN_RIGHT2) {
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(54, 54, 400));
            this.cat_body.setScaleX(-1);
            this.robot_body.setScaleX(-1);
            this.update_cat_body_flyin_to(RPOS_CAT_TAUNT_POS, RobotBossMode_CAT_TAUNT_RIGHT2);
        } else if (this.cur_mode === RobotBossMode_CAT_TAUNT_RIGHT2) {
            this.update_taunt_transition_to(RobotBossMode_CAT_ROBOT_IN_RIGHT2);
        } else if (this.cur_mode === RobotBossMode_CAT_ROBOT_IN_RIGHT2) {
            this.update_robot_body_in_robotpos(
                RPOS_ROBOT_DEFAULT_POS,
                RPOS_CAT_DEFAULT_POS,
                RobotBossMode_VOLLEY_RIGHT_2
            );
        } else if (this.cur_mode === RobotBossMode_VOLLEY_RIGHT_2) {
            this.delay_ct -= dtScale;
            if (
                this.fist_projectiles.length === 0 &&
                this.delay_ct <= 0 &&
                !this.robot_body.swing_in_progress()
            ) {
                this.robot_body.do_swing();
            } else if (
                this.fist_projectiles.length === 1 &&
                this.delay_ct <= 0 &&
                !this.robot_body.swing_in_progress()
            ) {
                const p = this.fist_projectiles[0];
                if (
                    p.direction === RobotBossFistProjectileDirection_AT_PLAYER &&
                    p.time_left < 65 &&
                    p.time_left > 30
                ) {
                    this.robot_body.do_swing();
                }
            } else if (
                this.fist_projectiles.length <= 1 &&
                this.robot_body.swing_in_progress() &&
                this.robot_body.swing_launched() &&
                !this.robot_body.swing_has_thrown_bomb()
            ) {
                this.volley_ct = 6;
                this.robot_body.set_swing_has_thrown_bomb();

                const neu = VolleyRobotBossFistProjectile.cons_g(
                    g,
                    CGPointAdd(this.robot_body_rel_pos, ccp(-140, 350)),
                    CGPointZero,
                    120,
                    this.groundlevel
                ).mode_parabola_a();
                neu.set_boss_pos(CGPointAdd(RPOS_ROBOT_DEFAULT_POS, ccp(0, 200)));
                neu.direction = RobotBossFistProjectileDirection_AT_PLAYER;
                g.add_gameobject(neu);
                this.fist_projectiles.push(neu);
                AudioManager.playsfx(SFX_BOSS_ENTER);
            }
        } else if (this.cur_mode === RobotBossMode_CAT_HURT_OUT_RIGHT_2) {
            this.cat_body.hurt_anim();
            this.cat_body.brownian();
            this.delay_ct -= dtScale;

            if (this.delay_ct <= 0) {
                this.cat_body_rel_pos = LERP_TO(this.cat_body_rel_pos, RPOS_CAT_TAUNT_POS, 15);
                this.robot_body_rel_pos = LERP_TO(
                    this.robot_body_rel_pos,
                    CGPointAdd(RPOS_ROBOT_DEFAULT_POS, ccp(1000, 0)),
                    45
                );
                if (CGPointDist(this.cat_body_rel_pos, RPOS_CAT_TAUNT_POS) < 10) {
                    this.cur_mode = RobotBossMode_CAT_HURT_WAIT;
                    this.delay_ct = 40;
                    this.cape_item_rel_pos = ccp(this.cat_body_rel_pos.x, this.cat_body_rel_pos.y);
                }
            }
        } else if (this.cur_mode === RobotBossMode_CAT_HURT_WAIT) {
            this.robot_body_rel_pos = LERP_TO(
                this.robot_body_rel_pos,
                CGPointAdd(RPOS_ROBOT_DEFAULT_POS, ccp(1000, 0)),
                45
            );
            this.cape_item_body.setVisible(true);
            this.cape_item_rel_pos = LERP_TO(this.cape_item_rel_pos, CAPE_WAIT_POS, 15.0);
            this.delay_ct -= dtScale;
            if (this.delay_ct <= 0) this.cur_mode = RobotBossMode_CAT_OUT_TO_CAPEGAME;
        } else if (this.cur_mode === RobotBossMode_CAT_OUT_TO_CAPEGAME) {
            this.robot_body_rel_pos = LERP_TO(
                this.robot_body_rel_pos,
                CGPointAdd(RPOS_ROBOT_DEFAULT_POS, ccp(1000, 0)),
                45
            );
            this.cat_body_rel_pos = LERP_TO(
                this.cat_body_rel_pos,
                CGPointAdd(RPOS_CAT_TAUNT_POS, ccp(0, 1000)),
                15
            );
            this.cape_item_rel_pos = LERP_TO(this.cape_item_rel_pos, CGPointZero, 15.0);
            if (CGPointDist(this.cape_item_body.position, player.position) < 50) {
                AudioManager.playsfx(SFX_POWERUP);
                this.cape_item_body.setVisible(false);
                this.cur_mode = RobotBossMode_TOREMOVE;
                GEventDispatcher.push_event(GEvent.cons_type(GEventType_BEGIN_BOSS_CAPE_GAME));
            }
        }
    }

    volley_return(p) {
        const g = this.g;
        AudioManager.playsfx(SFX_ROCKBREAK);
        AudioManager.playsfx(SFX_BOSS_ENTER);

        if (this.cur_mode === RobotBossMode_VOLLEY_RIGHT_1) {
            this.volley_ct--;
            if (this.volley_ct === 1) {
                p.direction = RobotBossFistProjectileDirection_AT_PLAYER;
                p.mode_parabola_a();
                p.set_startpos(
                    ccp(p.position.x - g.player.position.x, p.position.y - this.groundlevel),
                    ccp(0, 0),
                    60,
                    60
                );
                this.add_pow(CGPointAdd(p.position, ccp(0, 100)), ccp(0.5, -0.5), 1);
            } else {
                p.direction = RobotBossFistProjectileDirection_AT_CAT;
                p.mode_parabola_at_cat();
                p.set_startpos(
                    ccp(p.position.x - g.player.position.x, p.position.y - this.groundlevel),
                    RPOS_CAT_DEFAULT_POS,
                    60,
                    60
                );
                this.cur_mode = RobotBossMode_WHIFF_AT_CAT_RIGHT_1;
                this.add_pow(CGPointAdd(p.position, ccp(0, 100)), ccp(0.5, -0.8), 1);
            }
        } else if (this.cur_mode === RobotBossMode_VOLLEY_LEFT_1) {
            this.volley_ct--;
            if (this.volley_ct > 0) {
                let speed = 100;
                if (this.volley_ct === 4) speed = 80;
                if (this.volley_ct === 3) speed = 60;
                if (this.volley_ct === 2) speed = 50;
                if (this.volley_ct === 1) speed = 90;

                p.direction = RobotBossFistProjectileDirection_AT_PLAYER;
                p.mode_parabola_b();
                p.set_startpos(
                    ccp(p.position.x - g.player.position.x, p.position.y - this.groundlevel),
                    ccp(0, 0),
                    speed,
                    speed
                );
                this.add_pow(CGPointAdd(p.position, ccp(0, 100)), ccp(0.5, -0.5), -1);
            } else {
                p.direction = RobotBossFistProjectileDirection_AT_CAT;
                p.mode_parabola_at_cat_left();
                p.set_startpos(
                    ccp(p.position.x - g.player.position.x, p.position.y - this.groundlevel),
                    LPOS_CAT_DEFAULT_POS,
                    60,
                    60
                );
                this.cur_mode = RobotBossMode_WHIFF_AT_CAT_LEFT_1;
                this.add_pow(CGPointAdd(p.position, ccp(0, 100)), ccp(0.5, -0.5), -1);
            }
        } else if (this.cur_mode === RobotBossMode_VOLLEY_RIGHT_2) {
            this.volley_ct--;
            if (this.volley_ct > 0) {
                p.direction = RobotBossFistProjectileDirection_AT_PLAYER;
                p.mode_parabola_a();
                p.set_startpos(
                    ccp(p.position.x - g.player.position.x, p.position.y - this.groundlevel),
                    ccp(0, 0),
                    100,
                    100
                );
                this.add_pow(CGPointAdd(p.position, ccp(0, 100)), ccp(0.5, -0.5), 1);
            } else {
                p.direction = RobotBossFistProjectileDirection_AT_CAT;
                p.mode_parabola_at_cat();
                p.set_startpos(
                    ccp(p.position.x - g.player.position.x, p.position.y - this.groundlevel),
                    RPOS_CAT_DEFAULT_POS,
                    60,
                    60
                );
                this.cur_mode = RobotBossMode_WHIFF_AT_CAT_RIGHT_2;
                this.add_pow(CGPointAdd(p.position, ccp(0, 100)), ccp(0.5, -0.8), 1);
            }
        } else {
            p.direction = RobotBossFistProjectileDirection_AT_CAT;
            p.mode_parabola_at_cat();
            p.set_startpos(
                ccp(p.position.x - g.player.position.x, p.position.y - this.groundlevel),
                RPOS_CAT_DEFAULT_POS,
                60,
                60
            );
            this.cur_mode = RobotBossMode_WHIFF_AT_CAT_RIGHT_2;
            this.add_pow(CGPointAdd(p.position, ccp(0, 100)), ccp(0.5, -0.8), 1);
        }
    }

    reset() {
        super.reset();
        for (let i = 0; i < this.fist_projectiles.length; i++) {
            this.g.remove_gameobject(this.fist_projectiles[i]);
        }
        this.fist_projectiles.length = 0;
        this.cur_mode = RobotBossMode_TOREMOVE;
    }

    add_pow(pos, dir, scx) {
        this.g.add_particle(
            JumpParticle.cons_pt(
                pos,
                dir,
                ccp(0, 1),
                Resource.get_tex(TEX_ENEMY_ROBOTBOSS),
                FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOTBOSS, 'pow'),
                true
            )
                .set_scale(0.3)
                .set_scx(scx)
        );
    }

    check_should_render(_g) {
        this.do_render = true;
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_FG_ISLAND_ORD();
    }

    set_bounds_and_ground(_g) {
        const g = this.g;
        let yl_min = g.player.position.y;
        let lowest = null;
        for (let idx = 0; idx < g.islands.length; idx++) {
            const i = g.islands[idx];
            if (i.endX > g.player.position.x && i.startX < g.player.position.x) {
                if (lowest == null || lowest.startY > i.startY) {
                    lowest = i;
                }
            }
        }
        if (lowest != null) {
            yl_min = lowest.startY;
        }
        g.frame_set_follow_clamp_y_min(yl_min - 500, yl_min + 300);
        this.groundlevel = yl_min;
    }

    update_cat_body_flyin_to(tar, mode) {
        this.cat_body.stand_anim();
        this.cat_body_rel_pos = LERP_TO(this.cat_body_rel_pos, tar, 15.0);

        if (CGPointDist(this.cat_body_rel_pos, tar) < 5) {
            this.cur_mode = mode;
            this.cat_body.laugh_anim();
            this.delay_ct = 80;
        }
    }

    update_taunt_transition_to(mode) {
        this.delay_ct -= Common.get_dt_Scale();
        if (this.delay_ct <= 0) {
            this.cur_mode = mode;
            this.cat_body.stand_anim();
            AudioManager.playsfx(SFX_BOSS_ENTER);
        }
    }

    update_robot_body_in_robotpos(robot_pos, cat_pos, mode) {
        this.cat_body_rel_pos = LERP_TO(this.cat_body_rel_pos, cat_pos, 15.0);
        this.robot_body_rel_pos = LERP_TO(this.robot_body_rel_pos, robot_pos, 25.0);
        if (CGPointDist(this.robot_body_rel_pos, robot_pos) < 5) {
            this.cur_mode = mode;
            this.delay_ct = 20;
        }
    }

    update_cat_hurt_out(catpos, robotpos, mode, after_catpos, after_robotpos) {
        this.cat_body.damage_anim();
        const dtScale = Common.get_dt_Scale();
        this.delay_ct -= dtScale;
        if (this.delay_ct <= 0) {
            const flyout_pos = catpos;
            this.cat_body_rel_pos = LERP_TO(this.cat_body_rel_pos, flyout_pos, 25.0);
            if (CGPointDist(this.cat_body_rel_pos, flyout_pos) < 100) {
                this.robot_body_rel_pos.x += (robotpos.x > this.robot_body_rel_pos.x ? 10 : -10) * dtScale;
                if (CGPointDist(this.robot_body_rel_pos, robotpos) < 50) {
                    this.cur_mode = mode;
                    this.cat_body_rel_pos = ccp(after_catpos.x, after_catpos.y);
                    this.robot_body_rel_pos = ccp(after_robotpos.x, after_robotpos.y);
                }
            }
        } else {
            this.cat_body.brownian();
        }
    }
}
