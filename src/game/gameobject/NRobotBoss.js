import { CSF_CCSprite, CGPointZero, ccp, ccc3 } from '../../cocos/index.js';
import { Common, CGPointAdd, CGPointDist, float_random, int_random } from '../../util/Common.js';
import { Resource, TEX_ENEMY_ROBOTBOSS, TEX_ITEM_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import {
    AudioManager,
    SFX_CAT_LAUGH,
    SFX_BOSS_ENTER,
    SFX_ROCKET_LAUNCH,
    SFX_EXPLOSION,
    SFX_HIT,
    SFX_ROCKET,
    SFX_ROCKBREAK,
    SFX_BIG_EXPLOSION,
    SFX_POWERUP
} from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_BEGIN_BOSS_CAPE_GAME
} from '../../util/GEventDispatcher.js';
import { GEStat_ROBOT } from '../../user/GameEngineStats.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { HitEffect } from '../playereffect/HitEffect.js';
import { DazedParticle } from '../particle/DazedParticle.js';
import { JumpParticle } from '../particle/JumpParticle.js';
import { CannonFireParticle } from '../particle/CannonFireParticle.js';
import { ExplosionParticle, RelativePositionExplosionParticle } from '../particle/ExplosionParticle.js';
import { BrokenCopterMachineParticle } from '../particle/BrokenMachineParticle.js';
import { RocketParticle } from '../particle/RocketParticle.js';
import { StreamParticle } from '../particle/StreamParticle.js';
import { GameObject } from './GameObject.js';
import { RelativePositionLauncherRocket } from './LauncherRocket.js';
import {
    NRobotBossBody,
    NRobotBossHeadFlyoffParticle,
    NCatBossBody,
    NRBCSwingState_NONE,
    NRBCSwingState_PEAK
} from './NRobotBossComponents.js';
import {
    VolleyRobotBossFistProjectile,
    RobotBossFistProjectileDirection_AT_PLAYER,
    RobotBossFistProjectileDirection_AT_BOSS
} from './VolleyRobotBossFistProjectile.js';

export const NRobotBossMode_TOREMOVE = 0;
export const NRobotBossMode_WAIT = 1;
export const NRobotBossMode_CAT_IN_RIGHT1 = 2;
export const NRobotBossMode_CAT_TAUNT_RIGHT1 = 3;
export const NRobotBossMode_CAT_ROBOT_IN_RIGHT1 = 4;
export const NRobotBossMode_CHOOSING = 5;
export const NRobotBossMode_ATTACK_WALLROCKETS_IN = 6;
export const NRobotBossMode_ATTACK_WALLROCKETS = 7;
export const NRobotBossMode_ATTACK_CHARGE_LEFT = 8;
export const NRobotBossMode_ATTACK_STREAMHOMING_IN = 9;
export const NRobotBossMode_ATTACK_STREAMHOMING = 10;
export const NRobotBossMode_ATTACK_CHARGE_RIGHT = 11;
export const NRobotBossMode_ATTACK_THROWFIST_IN = 12;
export const NRobotBossMode_ATTACK_THROWFIST = 13;
export const NRobotBossMode_HEAD_CHASE_LEFT = 14;
export const NRobotBossMode_HEAD_CHASE_RIGHT = 15;
export const NRobotBossMode_EXPLODE_OUT = 16;
export const NRobotBossMode_CAPE_OUT = 17;

const RPOS_CAT_TAUNT_POS = ccp(400, 300);
const RPOS_CAT_DEFAULT_POS = ccp(1500, 500);
const RPOS_ROBOT_DEFAULT_POS = ccp(725, 0);
const LPOS_ROBOT_DEFAULT_POS = ccp(-650, 0);
const CAPE_WAIT_POS = ccp(500, 300);
const ZOOMOUT = 270;

function LERP_TO(pos1, pos2, div) {
    return ccp(pos1.x + (pos2.x - pos1.x) / div, pos1.y + (pos2.y - pos1.y) / div);
}

function isBoss1Health(g) {
    if (g && g.boss_1_health) return true;
    if (typeof globalThis !== 'undefined' && globalThis.__BOSS_1_HEALTH__) return true;
    return false;
}

export class NRobotBoss extends GameObject {
    constructor() {
        super();
        this.g = null;
        this.robot_body = null;
        this.cat_body = null;

        this.cat_body_rel_pos = ccp(0, 0);
        this.robot_body_rel_pos = ccp(0, 0);
        this.cape_item_rel_pos = ccp(0, 0);

        this.attack_ct = 0;
        this.delay_ct = 0;
        this.tmp_ct = 0;
        this.pattern_ct = 0;
        this.groundlevel = 0;

        this.cur_mode = NRobotBossMode_CAT_IN_RIGHT1;
        this.fist_projectiles = [];
        this.volley_ct = 0;

        this.head_chaser = null;
        this.head_chaser_rel_pos = ccp(0, 0);

        this.hp = 3;
        this.cape_item_body = null;
        this.last_robot_body_rel_pos = ccp(0, 0);
        this.spark_emit_rate = 0;
    }

    static cons_with(g) {
        return NRobotBoss.node().cons(g);
    }

    cons(_g) {
        this.g = _g;
        this.setScale(1);

        this.robot_body = NRobotBossBody.cons();
        this.addChild(this.robot_body);

        this.cat_body = NCatBossBody.cons();
        this.addChild(this.cat_body);

        this.set_bounds_and_ground(this.g);

        this.cat_body_rel_pos = ccp(2000, 800);
        this.robot_body_rel_pos = ccp(1500, 0);

        this.head_chaser = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ENEMY_ROBOTBOSS),
            FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOTBOSS, 'head')
        );
        this.addChild(this.head_chaser);
        this.head_chaser.setVisible(false);

        this.fist_projectiles = [];
        this.cur_mode = NRobotBossMode_CAT_IN_RIGHT1;

        if (isBoss1Health(this.g)) {
            this.hp = 1;
        } else {
            this.hp = 3;
        }

        this.cape_item_body = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ITEM_SS),
            FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'pickup_dogcape')
        );
        this.cape_item_body.csf_setScale(1.75);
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
        this.robot_body.update(this.robot_body_rel_pos, g);

        this.cat_body.setPosition(CGPointAdd(centerPos, this.cat_body_rel_pos));
        this.cat_body.update();

        if (this.last_robot_body_rel_pos.x !== this.robot_body_rel_pos.x) {
            const delta = Math.abs(this.last_robot_body_rel_pos.x - this.robot_body_rel_pos.x);
            if (delta > 10) {
                this.spark_emit_rate = 1;
            } else if (delta > 2) {
                this.spark_emit_rate = 5;
            } else if (delta > 1) {
                this.spark_emit_rate = 10;
            } else if (delta > 0.5) {
                this.spark_emit_rate = 20;
            } else {
                this.spark_emit_rate += 100;
            }
        } else if (this.spark_emit_rate < 99999) {
            this.spark_emit_rate += 1000;
        }

        const sparkRateInt = Math.trunc(this.spark_emit_rate);
        if (int_random(0, sparkRateInt) === 0) {
            g.add_particle(
                StreamParticle.cons_x(
                    this.robot_body.position.x + float_random(-125, -95),
                    this.robot_body.position.y,
                    float_random(-8, -3),
                    float_random(0.5, 12)
                )
                    .set_color(ccc3(251, 232, 52))
                    .set_scale_x(0.75, 2)
                    .set_ctmax(10)
                    .set_vel_rotation_facing()
                    .set_relpos(player.position)
            );
        }
        if (int_random(0, sparkRateInt) === 0) {
            g.add_particle(
                StreamParticle.cons_x(
                    this.robot_body.position.x + float_random(95, 125),
                    this.robot_body.position.y,
                    float_random(3, 8),
                    float_random(0.5, 12)
                )
                    .set_color(ccc3(251, 232, 52))
                    .set_scale_x(0.75, 2)
                    .set_ctmax(10)
                    .set_vel_rotation_facing()
                    .set_relpos(player.position)
                    .set_render_ord(GameRenderImplementation.GET_RENDER_ABOVE_FG_ORD())
            );
        }

        this.last_robot_body_rel_pos = ccp(this.robot_body_rel_pos.x, this.robot_body_rel_pos.y);

        if (this.cur_mode === NRobotBossMode_TOREMOVE) {
            g.remove_gameobject(this);
            return;
        } else if (this.cur_mode === NRobotBossMode_CAT_IN_RIGHT1) {
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(94, 38, 131));
            this.cat_body.csf_setScaleX(-1);
            this.robot_body.csf_setScaleX(-1);
            this.update_cat_body_flyin_to(RPOS_CAT_TAUNT_POS, NRobotBossMode_CAT_TAUNT_RIGHT1);
            if (this.cur_mode !== NRobotBossMode_CAT_IN_RIGHT1) {
                AudioManager.playsfx(SFX_CAT_LAUGH);
            }
        } else if (this.cur_mode === NRobotBossMode_CAT_TAUNT_RIGHT1) {
            this.update_taunt_transition_to(NRobotBossMode_CAT_ROBOT_IN_RIGHT1);
        } else if (this.cur_mode === NRobotBossMode_CAT_ROBOT_IN_RIGHT1) {
            this.update_robot_body_in_robotpos(
                ccp(1500, 0),
                RPOS_CAT_DEFAULT_POS,
                NRobotBossMode_CHOOSING
            );
            if (this.cur_mode !== NRobotBossMode_CAT_ROBOT_IN_RIGHT1) {
                this.attack_ct = int_random(0, 10);
                if (this.attack_ct % 2 === 1) {
                    this.attack_throwfist_right();
                } else {
                    this.attack_wallrockets_right();
                }
                AudioManager.playsfx(SFX_BOSS_ENTER);
            }
        } else if (this.cur_mode === NRobotBossMode_ATTACK_WALLROCKETS_IN) {
            this.robot_body.csf_setScaleX(-1);
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(54, 54, ZOOMOUT));
            this.update_robot_body_in_robotpos(
                RPOS_ROBOT_DEFAULT_POS,
                RPOS_CAT_DEFAULT_POS,
                NRobotBossMode_CHOOSING
            );
            if (this.cur_mode !== NRobotBossMode_ATTACK_WALLROCKETS_IN) {
                this.cur_mode = NRobotBossMode_ATTACK_WALLROCKETS;
                this.delay_ct = 100;
            }
        } else if (this.cur_mode === NRobotBossMode_ATTACK_WALLROCKETS) {
            this.robot_body.csf_setScaleX(-1);
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(54, 54, ZOOMOUT));
            if (this.delay_ct < 75) {
                this.robot_body.do_fire();
            }
            this.delay_ct -= dtScale;
            if (this.delay_ct <= 0) {
                const mvx = -7;
                const mvy =
                    2 * Math.sin((this.tmp_ct / 8.0) * 3.14 * 3 - 3.14 / 2 + (this.pattern_ct * 3.14) / 2) +
                    float_random(-2.5, 2.5);
                if (this.tmp_ct > 0) {
                    this.delay_ct = 20;
                    this.tmp_ct--;
                } else {
                    this.delay_ct = 80;
                    this.tmp_ct = 8;
                    this.pattern_ct--;
                    if (this.pattern_ct <= 0) {
                        this.delay_ct = 200;
                        this.pattern_ct = 5;
                        this.cur_mode = NRobotBossMode_ATTACK_CHARGE_LEFT;
                        AudioManager.playsfx(SFX_BOSS_ENTER);
                    }
                }
                this.robot_body.arm_fire();
                AudioManager.playsfx(SFX_ROCKET_LAUNCH);
                const armPos = this.get_arm_fire_position();
                g.add_particle(CannonFireParticle.cons_x(armPos.x + 75, armPos.y + 15).set_scale(1.4));
                g.add_gameobject(
                    RelativePositionLauncherRocket.cons_at(armPos, player.position, ccp(mvx, mvy))
                        .set_remlimit(1000)
                        .set_scale(1.4)
                );
            }
        } else if (this.cur_mode === NRobotBossMode_ATTACK_CHARGE_LEFT) {
            this.delay_ct -= dtScale;
            this.robot_body.stop_fire();
            this.robot_body.csf_setScaleX(-1);
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(54, 54, ZOOMOUT));
            if (this.delay_ct < 170) {
                this.robot_body.set_passive_rotation_theta_speed(0.2);
            }
            if (this.delay_ct <= 120 && this.pattern_ct >= 5) {
                this.robot_body.hop();
                this.pattern_ct--;
            } else if (this.delay_ct <= 55 && this.pattern_ct >= 4) {
                this.robot_body.hop();
                this.pattern_ct--;
            } else if (this.delay_ct <= 35 && this.pattern_ct >= 3) {
                this.robot_body.hop();
                this.pattern_ct--;
            } else if (this.delay_ct <= 15 && this.pattern_ct >= 2) {
                this.robot_body.hop();
                this.pattern_ct--;
            } else if (this.delay_ct <= 5 && this.pattern_ct >= 1) {
                this.pattern_ct--;
                AudioManager.playsfx(SFX_BOSS_ENTER);
            } else if (this.delay_ct <= 0) {
                this.robot_body_rel_pos.x -= 12.5 * dtScale;
                if (this.robot_body_rel_pos.x < -500) {
                    if (this.robot_body.headless()) {
                        this.delay_ct = 1;
                        this.cur_mode = NRobotBossMode_HEAD_CHASE_LEFT;
                    } else {
                        this.attack_stream_homing_left();
                    }
                    this.robot_body.end_headless();
                    this.robot_body.set_passive_rotation_theta_speed(0.09);
                    this.robot_body_rel_pos.x = -1500;
                }
            }

            if (!this.robot_body.headless() && Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())) {
                if (player.dashing || player.is_armored()) {
                    this.robot_body.headless_flyoff();
                    g.add_particle(
                        RelativePositionExplosionParticle.cons_x(
                            this.robot_body.position.x,
                            this.robot_body.position.y + 290,
                            player.position
                        ).set_scale(2.5)
                    );
                    g.add_particle(
                        NRobotBossHeadFlyoffParticle.cons_pos(
                            CGPointAdd(this.robot_body.position, ccp(0, 290)),
                            CGPointAdd(ccp(player.vx * 1.3, player.vy * 1.3), ccp(0, 5)),
                            player.position
                        )
                    );
                    AudioManager.playsfx(SFX_EXPLOSION);
                    this.hp--;
                    if (this.hp <= 0) {
                        this.delay_ct = 0;
                        this.cur_mode = NRobotBossMode_EXPLODE_OUT;
                    }
                    g.shake_for(10, 4);
                    g.freeze_frame(6);
                } else if (!player.dead) {
                    DazedParticle.cons_effect(g, player, 40);
                    player.add_effect(HitEffect.cons_from(player.get_default_params(), 40));
                    AudioManager.playsfx(SFX_HIT);
                    if (typeof g.get_stats === 'function' && g.get_stats()) {
                        g.get_stats().increment(GEStat_ROBOT);
                    }
                    this.cur_mode = NRobotBossMode_WAIT;
                    g.shake_for(15, 6);
                    g.freeze_frame(6);
                }
            }
        } else if (this.cur_mode === NRobotBossMode_HEAD_CHASE_LEFT) {
            if (this.delay_ct > 0) {
                this.delay_ct = -20;
                this.head_chaser_rel_pos = ccp(2000, 500);
                AudioManager.playsfx(SFX_BOSS_ENTER);
                AudioManager.playsfx(SFX_ROCKET);
            }

            this.delay_ct += dtScale;
            if (this.delay_ct > 0) {
                this.delay_ct = -20;
                AudioManager.playsfx(SFX_ROCKET);
            }

            this.head_chaser.csf_setScaleX(-1);
            this.head_chaser.setVisible(true);
            this.head_chaser_rel_pos.x -= 20 * dtScale;
            g.add_particle(
                RocketParticle.cons_x(
                    this.head_chaser.position.x + 65,
                    this.head_chaser.position.y - 20 + float_random(-10, 10)
                )
            );

            this.head_chaser.setPosition(CGPointAdd(centerPos, this.head_chaser_rel_pos));
            if (this.head_chaser_rel_pos.x < -1000) {
                this.attack_stream_homing_left();
            }
        } else if (this.cur_mode === NRobotBossMode_ATTACK_STREAMHOMING_IN) {
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(320, 54, ZOOMOUT));
            this.robot_body.csf_setScaleX(1);
            this.update_robot_body_in_robotpos(
                LPOS_ROBOT_DEFAULT_POS,
                RPOS_CAT_DEFAULT_POS,
                NRobotBossMode_CHOOSING
            );
            if (this.cur_mode !== NRobotBossMode_ATTACK_STREAMHOMING_IN) {
                this.cur_mode = NRobotBossMode_ATTACK_STREAMHOMING;
                this.delay_ct = 100;
            }
        } else if (this.cur_mode === NRobotBossMode_ATTACK_STREAMHOMING) {
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(320, 54, ZOOMOUT));
            if (this.delay_ct < 75) {
                this.robot_body.do_fire();
            }
            this.robot_body.csf_setScaleX(1);
            this.delay_ct -= dtScale;
            if (this.delay_ct <= 0) {
                const mvx = 6;
                let mvy = 0;
                if (this.tmp_ct === 2) {
                    mvy = 3;
                } else if (this.tmp_ct === 1) {
                    mvy = 0;
                } else {
                    mvy = -3;
                }

                if (this.tmp_ct > 0) {
                    this.delay_ct = 40;
                    this.tmp_ct--;
                } else {
                    this.delay_ct = 230;
                    this.tmp_ct = 2;
                    this.pattern_ct--;
                    if (this.pattern_ct <= 0) {
                        this.delay_ct = 200;
                        this.pattern_ct = 5;
                        this.cur_mode = NRobotBossMode_ATTACK_CHARGE_RIGHT;
                    }
                }
                this.robot_body.arm_fire();
                AudioManager.playsfx(SFX_ROCKET_LAUNCH);
                const armPos = this.get_arm_fire_position();
                g.add_particle(CannonFireParticle.cons_x(armPos.x + 75, armPos.y + 15).set_scale(1.4));
                g.add_gameobject(
                    RelativePositionLauncherRocket.cons_at(
                        this.get_arm_fire_position2(),
                        player.position,
                        ccp(mvx, mvy)
                    )
                        .set_remlimit(300)
                        .set_scale(1.4)
                        .set_homing()
                );
            }
        } else if (this.cur_mode === NRobotBossMode_ATTACK_CHARGE_RIGHT) {
            this.delay_ct -= dtScale;
            this.robot_body.stop_fire();
            this.robot_body.csf_setScaleX(1);
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(320, 54, ZOOMOUT));
            if (this.delay_ct < 170) {
                this.robot_body.set_passive_rotation_theta_speed(0.2);
            }
            if (this.delay_ct <= 120 && this.pattern_ct >= 5) {
                this.robot_body.hop();
                this.pattern_ct--;
            } else if (this.delay_ct <= 55 && this.pattern_ct >= 4) {
                this.robot_body.hop();
                this.pattern_ct--;
            } else if (this.delay_ct <= 35 && this.pattern_ct >= 3) {
                this.robot_body.hop();
                this.pattern_ct--;
            } else if (this.delay_ct <= 15 && this.pattern_ct >= 2) {
                this.robot_body.hop();
                this.pattern_ct--;
            } else if (this.delay_ct <= 5 && this.pattern_ct >= 1) {
                this.pattern_ct--;
                AudioManager.playsfx(SFX_BOSS_ENTER);
            } else if (this.delay_ct <= 0) {
                this.robot_body_rel_pos.x += 12.5 * dtScale;
                if (this.robot_body_rel_pos.x > 800) {
                    this.attack_ct++;

                    if (this.robot_body.headless()) {
                        this.delay_ct = 1;
                        this.cur_mode = NRobotBossMode_HEAD_CHASE_RIGHT;
                    } else {
                        if (this.attack_ct % 2 === 1) {
                            this.attack_throwfist_right();
                        } else {
                            this.attack_wallrockets_right();
                        }
                    }
                    this.robot_body.end_headless();
                    this.robot_body.set_passive_rotation_theta_speed(0.09);
                    this.robot_body_rel_pos.x = 1500;
                }
            }

            if (!this.robot_body.headless() && Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())) {
                if (player.dashing || player.is_armored()) {
                    this.robot_body.headless_flyoff();
                    g.add_particle(
                        RelativePositionExplosionParticle.cons_x(
                            this.robot_body.position.x,
                            this.robot_body.position.y + 290,
                            player.position
                        ).set_scale(2.5)
                    );
                    g.add_particle(
                        NRobotBossHeadFlyoffParticle.cons_pos(
                            CGPointAdd(this.robot_body.position, ccp(0, 290)),
                            CGPointAdd(ccp(-player.vx * 0.6, player.vy * 1), ccp(-5, 3)),
                            player.position
                        )
                    );
                    AudioManager.playsfx(SFX_EXPLOSION);
                    this.hp--;
                    if (this.hp <= 0) {
                        this.delay_ct = 0;
                        this.cur_mode = NRobotBossMode_EXPLODE_OUT;
                    }
                    g.shake_for(10, 4);
                    g.freeze_frame(6);
                } else if (!player.dead) {
                    DazedParticle.cons_effect(g, player, 40);
                    player.add_effect(HitEffect.cons_from(player.get_default_params(), 40));
                    AudioManager.playsfx(SFX_HIT);
                    if (typeof g.get_stats === 'function' && g.get_stats()) {
                        g.get_stats().increment(GEStat_ROBOT);
                    }
                    this.cur_mode = NRobotBossMode_WAIT;

                    g.shake_for(15, 6);
                    g.freeze_frame(6);
                }
            }
        } else if (this.cur_mode === NRobotBossMode_HEAD_CHASE_RIGHT) {
            if (this.delay_ct > 0) {
                this.delay_ct = -20;
                this.head_chaser_rel_pos = ccp(-2000, 500);
                AudioManager.playsfx(SFX_BOSS_ENTER);
                AudioManager.playsfx(SFX_ROCKET);
            }

            this.delay_ct += dtScale;
            if (this.delay_ct > 0) {
                this.delay_ct = -20;
                AudioManager.playsfx(SFX_ROCKET);
            }

            this.head_chaser.csf_setScaleX(1);
            this.head_chaser.setVisible(true);
            this.head_chaser_rel_pos.x += 20 * dtScale;
            g.add_particle(
                RocketParticle.cons_x(
                    this.head_chaser.position.x - 65,
                    this.head_chaser.position.y - 20 + float_random(-10, 10)
                )
            );

            this.head_chaser.setPosition(CGPointAdd(centerPos, this.head_chaser_rel_pos));
            if (this.head_chaser_rel_pos.x > 1000) {
                if (this.attack_ct % 2 === 1) {
                    this.attack_throwfist_right();
                } else {
                    this.attack_wallrockets_right();
                }
                this.head_chaser.setVisible(false);
            }
        } else if (this.cur_mode === NRobotBossMode_ATTACK_THROWFIST_IN) {
            this.robot_body.csf_setScaleX(-1);
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(54, 54, ZOOMOUT));
            this.update_robot_body_in_robotpos(
                RPOS_ROBOT_DEFAULT_POS,
                RPOS_CAT_DEFAULT_POS,
                NRobotBossMode_CHOOSING
            );
            if (this.cur_mode !== NRobotBossMode_ATTACK_THROWFIST_IN) {
                this.cur_mode = NRobotBossMode_ATTACK_THROWFIST;
                this.delay_ct = 100;
            }
        } else if (this.cur_mode === NRobotBossMode_ATTACK_THROWFIST) {
            if (this.fist_projectiles.length === 0) {
                if (this.robot_body.get_swing_state() === NRBCSwingState_NONE) {
                    this.robot_body.do_swing();
                } else if (this.robot_body.get_swing_state() === NRBCSwingState_PEAK) {
                    this.volley_ct = 2;
                    this.robot_body.swing_peak_throw();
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
            } else {
                for (let i = this.fist_projectiles.length - 1; i >= 0; i--) {
                    const p = this.fist_projectiles[i];

                    if (this.robot_body.get_swing_state() === NRBCSwingState_PEAK) {
                        this.robot_body.swing_peak_throw();
                    }

                    if (this.volley_ct > 0) {
                        if (p.direction === RobotBossFistProjectileDirection_AT_BOSS) {
                            if (p.time_left < 20 && this.robot_body.get_swing_state() === NRBCSwingState_NONE) {
                                this.robot_body.do_swing();
                            }
                            if (p.time_left <= 15) {
                                AudioManager.playsfx(SFX_ROCKBREAK);
                                AudioManager.playsfx(SFX_BOSS_ENTER);

                                p.direction = RobotBossFistProjectileDirection_AT_PLAYER;
                                p.mode_parabola_a();
                                p.set_startpos(
                                    ccp(p.position.x - g.player.position.x, p.position.y - this.groundlevel),
                                    ccp(0, 0),
                                    60,
                                    60
                                );
                                this.add_pow(CGPointAdd(p.position, ccp(0, 100)), ccp(0.5, -0.5), 1);
                                this.volley_ct--;
                            }
                        }
                    } else {
                        if (p.direction === RobotBossFistProjectileDirection_AT_BOSS && p.time_left <= 5) {
                            p.force_remove();

                            this.robot_body.hurt_anim();
                            this.delay_ct = 200;
                            this.pattern_ct = 5;
                            this.cur_mode = NRobotBossMode_ATTACK_CHARGE_LEFT;
                            AudioManager.playsfx(SFX_BOSS_ENTER);

                            g.freeze_frame(6);
                            g.shake_for(15, 4);
                        }
                    }

                    if (p.should_remove()) {
                        g.add_particle(
                            ExplosionParticle.cons_x(p.position.x, p.position.y).set_scale(1.5)
                        );
                        this.fist_projectiles.splice(i, 1);
                        g.remove_gameobject(p);
                        AudioManager.playsfx(SFX_EXPLOSION);
                    }
                }
            }
        } else if (this.cur_mode === NRobotBossMode_EXPLODE_OUT) {
            this.delay_ct++;
            this.robot_body.frontarm.setOpacity(200);
            this.robot_body.body.setOpacity(200);
            this.robot_body.backarm.setOpacity(200);
            this.robot_body.stop_rotate();

            if (this.delay_ct > 150) {
                for (let i = 0; i < 5; i++) {
                    g.add_particle(
                        BrokenCopterMachineParticle.cons_robot_x(
                            this.robot_body.position.x + float_random(-130, 130),
                            this.robot_body.position.y + float_random(0, 350),
                            float_random(-5, 10),
                            float_random(-10, 10),
                            i
                        )
                    );
                }
                AudioManager.playsfx(SFX_BIG_EXPLOSION);
                this.cur_mode = NRobotBossMode_CAPE_OUT;
                this.cape_item_rel_pos = ccp(1200, 800);
                this.robot_body.setVisible(false);
                this.pattern_ct = 0;
                g.shake_for(40, 10);
            } else if (Math.trunc(this.delay_ct) % 10 === 0) {
                g.add_particle(
                    RelativePositionExplosionParticle.cons_x(
                        this.robot_body.position.x + float_random(-130, 130),
                        this.robot_body.position.y + float_random(0, 350),
                        player.position
                    )
                );
                AudioManager.playsfx(SFX_EXPLOSION);
                g.shake_for(15, 4);
            }
        } else if (this.cur_mode === NRobotBossMode_CAPE_OUT) {
            this.tmp_ct += 0.075;
            this.cape_item_body.setRotation(Math.sin(this.tmp_ct) * 12.5);

            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(54, 54, ZOOMOUT));
            this.cape_item_body.setVisible(true);
            this.robot_body.setVisible(false);
            this.cape_item_body.setPosition(CGPointAdd(player.position, this.cape_item_rel_pos));

            if (this.pattern_ct === 0) {
                this.cape_item_rel_pos = LERP_TO(this.cape_item_rel_pos, CAPE_WAIT_POS, 15.0);
                if (CGPointDist(this.cape_item_rel_pos, CAPE_WAIT_POS) < 20) {
                    this.pattern_ct = 1;
                    this.delay_ct = 75;
                }
            } else if (this.pattern_ct === 1) {
                this.delay_ct -= dtScale;
                if (this.delay_ct <= 0) this.pattern_ct = 2;
            } else {
                this.cape_item_rel_pos = LERP_TO(this.cape_item_rel_pos, CGPointZero, 15.0);
                if (CGPointDist(this.cape_item_body.position, player.position) < 50) {
                    AudioManager.playsfx(SFX_POWERUP);
                    this.cape_item_body.setVisible(false);
                    this.cur_mode = NRobotBossMode_TOREMOVE;
                    GEventDispatcher.push_event(GEvent.cons_type(GEventType_BEGIN_BOSS_CAPE_GAME));
                }
            }
        }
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

    get_arm_fire_position() {
        return CGPointAdd(this.robot_body.position, ccp(-200, 120));
    }

    get_arm_fire_position2() {
        return CGPointAdd(this.robot_body.position, ccp(200, 120));
    }

    attack_stream_homing_left() {
        this.cur_mode = NRobotBossMode_ATTACK_STREAMHOMING_IN;
        this.delay_ct = 0;
        this.tmp_ct = 2;
        this.pattern_ct = 3;
    }

    attack_wallrockets_right() {
        this.cur_mode = NRobotBossMode_ATTACK_WALLROCKETS_IN;
        this.delay_ct = 0;
        this.tmp_ct = 8;
        this.pattern_ct = 3;
    }

    attack_throwfist_right() {
        this.cur_mode = NRobotBossMode_ATTACK_THROWFIST_IN;
        this.delay_ct = 0;
        this.tmp_ct = 0;
        this.pattern_ct = 0;
    }

    reset() {
        super.reset();
        this.cur_mode = NRobotBossMode_TOREMOVE;
    }

    check_should_render(_g) {
        this.do_render = true;
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_BTWN_PLAYER_ISLAND();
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

        if (CGPointDist(this.cat_body_rel_pos, tar) < 10) {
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
        }
    }

    update_robot_body_in_robotpos(robot_pos, cat_pos, mode) {
        this.cat_body_rel_pos = LERP_TO(this.cat_body_rel_pos, cat_pos, 15.0);
        this.robot_body_rel_pos = LERP_TO(this.robot_body_rel_pos, robot_pos, 25.0);
        if (
            CGPointDist(this.cat_body_rel_pos, cat_pos) < 100 &&
            CGPointDist(this.robot_body_rel_pos, robot_pos) < 15
        ) {
            this.cur_mode = mode;
            this.delay_ct = 20;
        }
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(
            this.robot_body.position.x - 120,
            this.robot_body.position.y,
            240,
            250
        );
    }
}
