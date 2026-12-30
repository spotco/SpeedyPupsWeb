import {
    CSF_CCSprite,
    CCSpriteFrame,
    CGPointZero,
    ccp
} from '../../cocos/index.js';
import { Common, CGPointAdd, CGPointDist, SIG, float_random, int_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_ENEMY_COPTER } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import {
    AudioManager,
    SFX_ROCKBREAK,
    SFX_ROCKET_SPIN,
    SFX_HIT,
    SFX_CAT_LAUGH,
    SFX_BOSS_ENTER,
    SFX_COPTER_FLYBY,
    SFX_ROCKET_LAUNCH,
    SFX_EXPLOSION,
    SFX_BIG_EXPLOSION
} from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_BOSS1_TICK,
    GEventType_BOSS1_DEFEATED
} from '../../util/GEventDispatcher.js';
import { GEStat_ROBOT } from '../../user/GameEngineStats.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { HitEffect } from '../playereffect/HitEffect.js';
import { DazedParticle } from '../particle/DazedParticle.js';
import { RelativePositionExplosionParticle } from '../particle/ExplosionParticle.js';
import { RocketLaunchParticle } from '../particle/JumpPadParticle.js';
import { BrokenCopterMachineParticle } from '../particle/BrokenMachineParticle.js';
import { GameObject } from './GameObject.js';
import { LauncherRobot } from './LauncherRobot.js';
import { LauncherRocket, RelativePositionLauncherRocket } from './LauncherRocket.js';
import { EnemyBomb } from './EnemyBomb.js';
import { NCatBossBody } from './NRobotBossComponents.js';

export const Side_Left = 0;
export const Side_Right = 1;

export const CopterMode_CatIn = 0;
export const CopterMode_CatTaunt = 1;
export const CopterMode_CatOut = 2;
export const CopterMode_IntroAnim = 3;
export const CopterMode_ToRemove = 4;
export const CopterMode_GotHit_FlyOff = 5;
export const CopterMode_Killed_Player = 6;
export const CopterMode_RightDash = 7;
export const CopterMode_LeftDash = 8;
export const CopterMode_SkyFireLeft = 9;
export const CopterMode_RapidFireRight = 10;
export const CopterMode_TrackingFireLeft = 11;
export const Coptermode_DeathExplode = 12;
export const Coptermode_BombWaveRight = 13;
export const Coptermode_BombDropRight = 14;
export const Coptermode_BombDropLeft = 15;

const ARM_DEFAULT_POSITION = ccp(-38, -47);
const PLAYER_FOLLOW_OFFSET = 50;
const SLOWSPEED = 5;
const FLYOFFSPEED = 12;
const VIBRATION_SPEED = 0.1;
const VIBRATION_AMPLITUDE = 10;

const DASHWAITDIST = 400;
const DASHSPEED = 7;
const DASHWAITCT = 100;

const SKYFIRE_SPEED = 60;

const RAPIDFIRE_RELOAD_SPEED = 85;
const RAPIDFIRE_CT = 560;
const RAPIDFIRE_ROCKETSPEED = 5;

const TRACKINGFIRE_CT = 500;
const TRACKINGFIRE_DIST = 500;
const TRACKINGFIRE_RELOAD = 60;
const TRACKINGFIRE_ROCKETSPEED = 8;

const RECOIL_DIST = 25;
const RECOIL_CT = 10;

const DEFAULT_SCALE = 1.2;

const BODY = 'body';
const BODY_BROKEN = 'body_broken';
const ARM = 'arm';
const ARM_BROKEN = 'arm_broken';

const RPOS_CAT_TAUNT_POS = ccp(300, 250);
const RPOS_CAT_DEFAULT_POS = ccp(1500, 500);
const CAT_TAUNT_OFFSET = ccp(-1000, 0);

function LERP_TO(pos1, pos2, div) {
    return ccp(pos1.x + (pos2.x - pos1.x) / div, pos1.y + (pos2.y - pos1.y) / div);
}

function isBoss1Health(g) {
    if (g && g.boss_1_health) return true;
    if (typeof globalThis !== 'undefined' && globalThis.__BOSS_1_HEALTH__) return true;
    return false;
}

export class CopterRobot extends GameObject {
    constructor() {
        super();
        this.body = null;
        this.arm = null;
        this.main_prop = null;
        this.aux_prop = null;
        this.main_nut = null;
        this.aux_nut = null;

        this.player_pos = ccp(0, 0);
        this.rel_pos = ccp(0, 0);
        this.actual_pos = ccp(0, 0);
        this.ct = 0;
        this.ct2 = 0;
        this.setbroke = false;
        this.groundlevel = 0;
        this.vr = 0;
        this.cur_mode = CopterMode_CatIn;
        this.default_hp = 5;
        this.hp = 5;

        this.lct = 0;
        this.rct = 0;

        this.arm_r = 0;
        this.arm_dir = false;

        this.vibration = ccp(0, 0);
        this.vibration_theta = 0;

        this.recoil_ct = 0;
        this.recoil = ccp(0, 0);
        this.recoil_tar = ccp(0, 0);

        this.flyoffdir = ccp(0, 0);
        this.sfx_ct = 0;

        this.cat_body = null;
        this.cat_body_rel_pos = ccp(0, 0);
        this.delay_ct = 0;
    }

    static cons_with_g(g) {
        return CopterRobot.node().cons_with_g(g);
    }

    cons_with_g(g) {
        this.cons_anims();
        this.setScale(1);

        if (isBoss1Health(g)) {
            this.default_hp = 1;
        } else {
            this.default_hp = 5;
        }
        this.hp = this.default_hp;

        this.active = true;
        this.player_pos = ccp(g.player.position.x, g.player.position.y);

        this.cur_mode = CopterMode_CatIn;

        this.rel_pos = ccp(CAT_TAUNT_OFFSET.x, CAT_TAUNT_OFFSET.y);
        this.apply_rel_pos();
        this.set_bounds_and_ground(g);
        this.actual_pos.y = this.groundlevel + 360;
        this.setPosition(this.actual_pos);

        this.cat_body = NCatBossBody.cons();
        this.addChild(this.cat_body);
        this.cat_body_rel_pos = ccp(2000, 800);
        this.cat_body.csf_setScale(0.85);
        this.cat_body.setVisible(true);

        return this;
    }

    can_hit() {
        return (
            this.cur_mode !== CopterMode_GotHit_FlyOff &&
            this.cur_mode !== Coptermode_DeathExplode &&
            this.cur_mode !== CopterMode_ToRemove
        );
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

    update_robot_body_in_robotpos(_robot_pos, cat_pos, mode) {
        this.cat_body_rel_pos = LERP_TO(this.cat_body_rel_pos, cat_pos, 15.0);
        if (CGPointDist(this.cat_body_rel_pos, cat_pos) < 100) {
            this.cur_mode = mode;
            this.delay_ct = 20;
        }
    }

    update(player, g) {
        this.player_pos = ccp(player.position.x, player.position.y);
        if (this.cur_mode !== CopterMode_ToRemove) {
            this.set_bounds_and_ground(g);
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_BOSS1_TICK).add_i1(this.hp, this.default_hp)
            );
        }

        if (this.hp <= Math.trunc(this.default_hp / 2) && !this.setbroke) {
            this.setbroke = true;
            this.body.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ENEMY_COPTER, BODY_BROKEN));
            this.arm.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ENEMY_COPTER, ARM_BROKEN));
        }

        this.anim_arm();
        this.anim_vibration();
        this.anim_recoil();

        if (this.can_hit() && Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect()) && !player.dead) {
            this.rel_pos = ccp(
                this.actual_pos.x - player.position.x,
                this.actual_pos.y - player.position.y
            );
            if (player.dashing || player.is_armored()) {
                this.hp--;
                if (this.hp <= 0) {
                    this.cur_mode = Coptermode_DeathExplode;
                    this.rel_pos = ccp(
                        this.actual_pos.x - g.player.position.x,
                        this.actual_pos.y - g.player.position.y
                    );
                    this.ct = 130;
                } else {
                    this.cur_mode = CopterMode_GotHit_FlyOff;
                    const velx = float_random(0, FLYOFFSPEED);
                    const vely = (FLYOFFSPEED - velx) * (int_random(0, 2) ? 1 : -1);
                    this.flyoffdir = ccp(SIG(this.actual_pos.x - player.position.x) * velx, vely);
                    AudioManager.playsfx(SFX_ROCKBREAK);
                    AudioManager.playsfx(SFX_ROCKET_SPIN);
                }
                g.shake_for(10, 4);
                g.freeze_frame(6);
            } else if (!player.dead) {
                this.cur_mode = CopterMode_Killed_Player;
                player.add_effect(HitEffect.cons_from(player.get_default_params(), 40));
                DazedParticle.cons_effect(g, player, 40);
                AudioManager.playsfx(SFX_HIT);
                if (typeof g.get_stats === 'function' && g.get_stats()) {
                    g.get_stats().increment(GEStat_ROBOT);
                }
                g.shake_for(15, 6);
                g.freeze_frame(6);
            }
        }

        if (this.cur_mode === CopterMode_ToRemove) {
            g.remove_gameobject(this);
            return;
        } else if (this.cur_mode === CopterMode_CatIn) {
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(94, 38, 131));
            this.cat_body.csf_setScaleX(-1);
            this.update_cat_body_flyin_to(RPOS_CAT_TAUNT_POS, CopterMode_CatTaunt);
            if (this.cur_mode !== CopterMode_CatIn) {
                AudioManager.playsfx(SFX_CAT_LAUGH);
            }
            this.cat_body.setPosition(
                CGPointAdd(ccp(-CAT_TAUNT_OFFSET.x, -CAT_TAUNT_OFFSET.y), this.cat_body_rel_pos)
            );
        } else if (this.cur_mode === CopterMode_CatTaunt) {
            this.update_taunt_transition_to(CopterMode_CatOut);
            this.cat_body.setPosition(
                CGPointAdd(ccp(-CAT_TAUNT_OFFSET.x, -CAT_TAUNT_OFFSET.y), this.cat_body_rel_pos)
            );
        } else if (this.cur_mode === CopterMode_CatOut) {
            this.update_robot_body_in_robotpos(ccp(1500, 0), RPOS_CAT_DEFAULT_POS, CopterMode_IntroAnim);
            if (this.cur_mode !== CopterMode_CatOut) {
                this.rel_pos = ccp(900, 0);
                AudioManager.playsfx(SFX_BOSS_ENTER);
                this.cat_body.setVisible(false);
            }
            this.cat_body.setPosition(
                CGPointAdd(ccp(-CAT_TAUNT_OFFSET.x, -CAT_TAUNT_OFFSET.y), this.cat_body_rel_pos)
            );
        } else if (this.cur_mode === CopterMode_IntroAnim) {
            this.intro_anim(g);
        } else if (this.cur_mode === CopterMode_LeftDash) {
            this.left_dash(g);
        } else if (this.cur_mode === CopterMode_RightDash) {
            this.right_dash(g);
        } else if (this.cur_mode === CopterMode_GotHit_FlyOff) {
            this.got_hit_flyoff(g);
        } else if (this.cur_mode === CopterMode_Killed_Player) {
            this.killed_player(g);
        } else if (this.cur_mode === CopterMode_SkyFireLeft) {
            this.skyfire_left(g);
        } else if (this.cur_mode === CopterMode_RapidFireRight) {
            this.rapidfire_right(g);
        } else if (this.cur_mode === CopterMode_TrackingFireLeft) {
            this.trackingfire_left(g);
        } else if (this.cur_mode === Coptermode_DeathExplode) {
            this.death_explode(g);
        } else if (this.cur_mode === Coptermode_BombWaveRight) {
            this.bombwave_right(g);
        } else if (this.cur_mode === Coptermode_BombDropRight) {
            this.bombdrop_right(g);
        } else if (this.cur_mode === Coptermode_BombDropLeft) {
            this.bombdrop_left(g);
        }

        if (
            this.cur_mode === CopterMode_CatIn ||
            this.cur_mode === CopterMode_CatOut ||
            this.cur_mode === CopterMode_CatTaunt
        ) {
            this.setPosition(ccp(player.position.x + CAT_TAUNT_OFFSET.x, this.groundlevel));
        } else {
            this.setPosition(
                ccp(
                    this.actual_pos.x + this.vibration.x + this.recoil.x,
                    this.actual_pos.y + this.vibration.y + this.recoil.y
                )
            );
        }

        this.sfx_ct -= Common.get_dt_Scale();
        if (this.sfx_ct <= 0) {
            if (CGPointDist(player.position, this.position) < 250) {
                AudioManager.playsfx(SFX_COPTER_FLYBY);
                this.sfx_ct = 150;
            }
        }
    }

    get_random_action(s) {
        AudioManager.playsfx(SFX_BOSS_ENTER);
        if (s === Side_Left) {
            this.lct = (this.lct + 1) % 4;
            if (this.lct === 1) {
                this.cur_mode = CopterMode_RightDash;
                this.rel_pos = ccp(-600, 30);
                this.ct = DASHWAITCT;
                this.apply_rel_pos();
            } else if (this.lct === 2) {
                this.cur_mode = CopterMode_RapidFireRight;
                this.rel_pos = ccp(-600, 0);
                this.actual_pos = ccp(this.rel_pos.x + this.player_pos.x, this.groundlevel + 75);
                this.ct = RAPIDFIRE_CT;
            } else if (this.lct === 0) {
                this.cur_mode = Coptermode_BombWaveRight;
                this.actual_pos = ccp(this.player_pos.x - 550, this.groundlevel + 300);
                this.rel_pos = ccp(
                    this.actual_pos.x - this.player_pos.x,
                    this.actual_pos.y - this.player_pos.y
                );
                this.ct = 500;
                this.vr = 1;
            } else if (this.lct === 3) {
                this.cur_mode = Coptermode_BombDropRight;
                this.actual_pos = ccp(this.player_pos.x - 750, this.groundlevel + 400);
                this.rel_pos = ccp(
                    this.actual_pos.x - this.player_pos.x,
                    this.actual_pos.y - this.player_pos.y
                );
            }
        } else {
            this.rct = (this.rct + 1) % 4;
            if (this.rct === 0) {
                this.cur_mode = CopterMode_LeftDash;
                this.rel_pos = ccp(800, 30);
                this.ct = DASHWAITCT;
                this.apply_rel_pos();
            } else if (this.rct === 1) {
                this.cur_mode = CopterMode_SkyFireLeft;
                this.rel_pos = ccp(1500, 420);
                this.actual_pos = ccp(this.rel_pos.x + this.player_pos.x, this.groundlevel + this.rel_pos.y);
            } else if (this.rct === 2) {
                this.cur_mode = CopterMode_TrackingFireLeft;
                this.rel_pos = ccp(800, 30);
                this.apply_rel_pos();
                this.ct = TRACKINGFIRE_CT;
            } else if (this.rct === 3) {
                this.cur_mode = Coptermode_BombDropLeft;
                this.actual_pos = ccp(this.player_pos.x + 750, this.groundlevel + 400);
                this.rel_pos = ccp(
                    this.actual_pos.x - this.player_pos.x,
                    this.actual_pos.y - this.player_pos.y
                );
            }
        }
    }

    bombdrop_left(g) {
        g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(90, 60, 131));
        this.setScaleX(-1);
        this.ct++;
        if (this.rel_pos.x > -300) {
            this.rel_pos.x -= 2.5 * Common.get_dt_Scale();
            this.actual_pos = ccp(this.rel_pos.x + this.player_pos.x, this.actual_pos.y);
            if (this.ct % 40 === 0) {
                const noz = this.get_nozzle();
                g.add_gameobject(EnemyBomb.cons_pt(noz, ccp(float_random(1, 5), float_random(-4, 4))));
                AudioManager.playsfx(SFX_ROCKET_LAUNCH);
                this.apply_recoil();
                LauncherRobot.explosion(g, noz);
            }
        } else {
            this.get_random_action(Side_Left);
        }
    }

    bombdrop_right(g) {
        g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(280, 60, 131));
        this.setScaleX(1);
        this.ct++;
        if (this.rel_pos.x < 500) {
            this.rel_pos.x += 2.5 * Common.get_dt_Scale();
            this.actual_pos = ccp(this.rel_pos.x + this.player_pos.x, this.actual_pos.y);
            if (this.ct % 40 === 0) {
                const noz = this.get_nozzle();
                g.add_gameobject(EnemyBomb.cons_pt(noz, ccp(float_random(5, 7), float_random(0, 4))));
                AudioManager.playsfx(SFX_ROCKET_LAUNCH);
                this.apply_recoil();
                LauncherRobot.explosion(g, noz);
            }
        } else {
            this.get_random_action(Side_Right);
        }
    }

    bombwave_right(g) {
        g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(320, 80, 131));
        this.setScaleX(1);

        if (this.rel_pos.x < -400) {
            this.rel_pos.x += 5 * Common.get_dt_Scale();
            this.setRotation(-45);
        } else if (this.ct > 0) {
            this.ct--;
            this.ct2++;
            if (this.ct % 50 === 0) {
                this.vr *= -1;
            }
            const firespeed = Math.trunc(40 + 50 * (this.ct / 500.0));
            this.setRotation(this.rotation + this.vr);
            if (this.ct2 > firespeed) {
                const noz = this.get_nozzle();
                g.add_gameobject(EnemyBomb.cons_pt(noz, ccp(float_random(7, 18), float_random(2, 9))));
                AudioManager.playsfx(SFX_ROCKET_LAUNCH);
                this.apply_recoil();
                LauncherRobot.explosion(g, noz);
                this.ct2 = 0;
            }
        } else {
            this.setRotation(this.rotation * 0.9);
            this.rel_pos.x += DASHSPEED * Common.get_dt_Scale();
            if (this.rel_pos.x > 500) {
                this.get_random_action(Side_Right);
            }
        }

        this.actual_pos = ccp(this.rel_pos.x + this.player_pos.x, this.actual_pos.y);
    }

    death_explode(g) {
        g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(140, 80, 131));
        this.setOpacity(160);
        this.setRotation(this.rotation + 20);

        this.actual_pos = ccp(this.rel_pos.x + this.player_pos.x, this.actual_pos.y);

        if (this.ct % 15 === 0 && this.ct > 20) {
            g.add_particle(
                RelativePositionExplosionParticle.cons_x(
                    this.position.x + float_random(-60, 60),
                    this.position.y + float_random(-60, 60),
                    g.player.position
                )
            );
            AudioManager.playsfx(SFX_EXPLOSION);
            g.shake_for(15, 6);
        }

        if (this.ct % 5 === 0) {
            g.add_particle(
                RocketLaunchParticle.cons_x(
                    this.position.x,
                    this.position.y,
                    float_random(-7, 7),
                    float_random(-7, 7)
                )
            );
        }

        this.ct--;
        if (this.ct <= 0) {
            this.cur_mode = CopterMode_ToRemove;
            for (let i = 0; i < 5; i++) {
                g.add_particle(
                    BrokenCopterMachineParticle.cons_x(
                        this.position.x,
                        this.position.y,
                        float_random(-5, 10),
                        float_random(-10, 10),
                        i
                    )
                );
            }
            AudioManager.playsfx(SFX_BIG_EXPLOSION);
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_BOSS1_DEFEATED).add_pt(g.player.position)
            );
            if (g.score) {
                g.score.increment_score(1000);
            }
            g.shake_for(40, 10);
        }
    }

    trackingfire_left(g) {
        g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(90, 80, 131));
        this.setScaleX(-1);

        if (this.rel_pos.x > TRACKINGFIRE_DIST) {
            this.rel_pos.x -= (DASHSPEED + 2) * Common.get_dt_Scale();
            this.track_y();
        } else if (this.ct > 0) {
            this.ct--;
            this.track_y();

            if (this.ct % TRACKINGFIRE_RELOAD === 0 && this.ct > TRACKINGFIRE_RELOAD) {
                const noz = this.get_nozzle();
                LauncherRobot.explosion(g, noz);

                let rv = VecLib.cons_x(-1, 0, 0);
                rv = VecLib.normalize(rv);
                rv = VecLib.scale(rv, TRACKINGFIRE_ROCKETSPEED);
                const r = RelativePositionLauncherRocket.cons_at(
                    noz,
                    g.player.position,
                    ccp(rv.x, rv.y)
                ).set_remlimit(1300);

                g.add_gameobject(r);
                AudioManager.playsfx(SFX_ROCKET_LAUNCH);
                this.apply_recoil();
            }
        } else {
            this.rel_pos.x -= DASHSPEED * Common.get_dt_Scale();
        }

        this.actual_pos = ccp(this.rel_pos.x + this.player_pos.x, this.actual_pos.y);
        if (this.rel_pos.x < -300) {
            this.get_random_action(Side_Left);
        }
    }

    rapidfire_right(g) {
        g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(320, 80, 131));
        this.setScaleX(1);

        if (this.rel_pos.x < -DASHWAITDIST) {
            this.rel_pos.x += DASHSPEED * Common.get_dt_Scale();
        } else if (this.ct > 0) {
            this.ct--;
            if (this.ct % RAPIDFIRE_RELOAD_SPEED === 0 && this.ct > RAPIDFIRE_RELOAD_SPEED) {
                const noz = this.get_nozzle();
                LauncherRobot.explosion(g, noz);

                let rv = VecLib.cons_x(1, 0, 0);
                rv = VecLib.normalize(rv);
                rv = VecLib.scale(rv, RAPIDFIRE_ROCKETSPEED);
                const r = RelativePositionLauncherRocket.cons_at(
                    noz,
                    g.player.position,
                    ccp(rv.x, rv.y)
                ).set_remlimit(1300);

                g.add_gameobject(r);
                AudioManager.playsfx(SFX_ROCKET_LAUNCH);
                this.apply_recoil();
            }
        } else {
            this.rel_pos.x += DASHSPEED * Common.get_dt_Scale();
        }

        this.actual_pos = ccp(this.rel_pos.x + this.player_pos.x, this.actual_pos.y);
        if (this.rel_pos.x > 400) {
            this.get_random_action(Side_Right);
        }
    }

    skyfire_left(g) {
        g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(94, 38, 131));
        this.setScaleX(-1);
        this.setRotation(-45);

        this.ct++;
        if (this.ct % SKYFIRE_SPEED === 0) {
            const noz = this.get_nozzle();
            LauncherRobot.explosion(g, noz);

            let rv = VecLib.cons_x(-1, -1, 0);
            rv = VecLib.normalize(rv);
            rv = VecLib.scale(rv, 2.5);
            const r = LauncherRocket.cons_at(noz, ccp(rv.x, rv.y));

            g.add_gameobject(r);
            AudioManager.playsfx(SFX_ROCKET_LAUNCH);
            this.apply_recoil();
        }

        if (this.rel_pos.x > -300) {
            this.rel_pos.x -= SLOWSPEED * Common.get_dt_Scale();
            this.actual_pos = ccp(this.rel_pos.x + this.player_pos.x, this.actual_pos.y);
        } else {
            this.setRotation(0);
            this.get_random_action(Side_Left);
        }
    }

    left_dash(g) {
        g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(90, 80, 131));
        this.setScaleX(-1);
        if (this.rel_pos.x > DASHWAITDIST) {
            this.rel_pos.x -= (DASHSPEED + 2) * Common.get_dt_Scale();
            this.track_y();
        } else if (this.ct > 0) {
            this.ct--;
            this.track_y();
        } else {
            this.rel_pos.x -= DASHSPEED;
        }

        this.actual_pos = ccp(this.rel_pos.x + this.player_pos.x, this.actual_pos.y);
        if (this.rel_pos.x < -300) {
            this.get_random_action(Side_Left);
        }
    }

    right_dash(g) {
        g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(320, 80, 131));
        this.setScaleX(1);

        if (this.rel_pos.x < -DASHWAITDIST) {
            this.rel_pos.x += DASHSPEED * Common.get_dt_Scale();
            this.track_y();
        } else if (this.ct > 0) {
            this.ct--;
            this.track_y();
        } else {
            this.rel_pos.x += DASHSPEED * Common.get_dt_Scale();
        }

        this.actual_pos = ccp(this.rel_pos.x + this.player_pos.x, this.actual_pos.y);

        if (this.rel_pos.x > 400) {
            this.get_random_action(Side_Right);
        }
    }

    intro_anim(g) {
        g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(94, 38, 131));
        this.setScaleX(-1);

        if (this.rel_pos.x > -300) {
            this.rel_pos.x -= SLOWSPEED * Common.get_dt_Scale();
            this.actual_pos = ccp(this.rel_pos.x + this.player_pos.x, this.actual_pos.y);
        } else {
            this.get_random_action(Side_Left);
        }
    }

    got_hit_flyoff(g) {
        const dtScale = Common.get_dt_Scale();
        this.setRotation(this.rotation + 25 * dtScale);
        this.setOpacity(160);
        this.rel_pos.x += this.flyoffdir.x * dtScale;
        this.rel_pos.y += this.flyoffdir.y * dtScale;
        this.apply_rel_pos();
        this.ct++;
        if (this.ct % 6 === 0) {
            g.add_particle(
                RocketLaunchParticle.cons_x(
                    this.position.x,
                    this.position.y,
                    -this.flyoffdir.x + float_random(-4, 4),
                    -this.flyoffdir.y + float_random(-4, 4),
                    float_random(1, 3)
                )
            );
        }

        if (
            this.rel_pos.x > 800 ||
            this.rel_pos.x < -800 ||
            this.rel_pos.y < -800 ||
            this.rel_pos.y > 800
        ) {
            this.setRotation(0);
            this.setOpacity(255);
            this.ct = 0;
            this.get_random_action(this.rel_pos.x < 0 ? Side_Left : Side_Right);
        }
    }

    killed_player(_g) {}

    track_y() {
        const diff = this.player_pos.y + PLAYER_FOLLOW_OFFSET - this.actual_pos.y;
        this.actual_pos.y += SIG(diff) * Math.min(SLOWSPEED, Math.abs(diff));
    }

    apply_rel_pos() {
        this.actual_pos = CGPointAdd(this.rel_pos, this.player_pos);
    }

    get_nozzle() {
        let dirvec = VecLib.cons_x(1, 0, 0);
        dirvec = VecLib.scale(dirvec, 100);
        if (this.scaleX < 0) {
            dirvec.y += 40;
        } else {
            dirvec.y -= 40;
        }

        dirvec = VecLib.scale(dirvec, this.scaleX);
        const rdirvec = VecLib.rotate(dirvec, -Common.deg_to_rad(this.rotation));
        return VecLib.transform_pt(this.position, rdirvec);
    }

    apply_recoil() {
        const noz = this.get_nozzle();
        let recoil_dir = VecLib.cons_x(noz.x - this.position.x, noz.y - this.position.y, 0);
        recoil_dir = VecLib.normalize(recoil_dir);
        recoil_dir = VecLib.scale(recoil_dir, -RECOIL_DIST);
        this.recoil_tar = ccp(recoil_dir.x, recoil_dir.y);
        this.recoil_ct = RECOIL_CT;
    }

    anim_recoil() {
        if (this.recoil_ct > 0) {
            this.recoil_ct--;
            const pct = this.recoil_ct / RECOIL_CT;
            this.recoil = ccp(pct * this.recoil_tar.x, pct * this.recoil_tar.y);
        } else {
            this.recoil_tar = ccp(CGPointZero.x, CGPointZero.y);
            this.recoil = ccp(CGPointZero.x, CGPointZero.y);
        }
    }

    reset() {
        this.cur_mode = CopterMode_ToRemove;
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.actual_pos.x - 40, this.actual_pos.y - 60, 80, 80);
    }

    set_bounds_and_ground(g) {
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

    anim_arm() {
        if (this.arm_dir) {
            this.arm_r--;
            this.arm_dir = this.arm_r < -20 ? !this.arm_dir : this.arm_dir;
        } else {
            this.arm_r++;
            this.arm_dir = this.arm_r > 20 ? !this.arm_dir : this.arm_dir;
        }
        this.arm.setRotation(this.arm_r);
    }

    anim_vibration() {
        this.vibration_theta += VIBRATION_SPEED;
        this.vibration.y = VIBRATION_AMPLITUDE * Math.sin(this.vibration_theta);
    }

    cons_anims() {
        this.body = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ENEMY_COPTER),
            FileCache.get_cgrect_from_plist(TEX_ENEMY_COPTER, BODY)
        );
        this.addChild(this.body);

        this.aux_prop = CSF_CCSprite.node();
        this.aux_prop.runAction(this.cons_anim(['aux_prop_0', 'aux_prop_1', 'aux_prop_2'], 0.05));
        this.aux_prop.setPosition(ccp(-92, 0));
        this.addChild(this.aux_prop);

        this.main_prop = CSF_CCSprite.node();
        this.main_prop.runAction(
            this.cons_anim(['main_prop_0', 'main_prop_1', 'main_prop_2', 'main_prop_3', 'main_prop_4'], 0.05)
        );
        this.main_prop.setPosition(ccp(-5, 85));
        this.addChild(this.main_prop);

        this.main_nut = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ENEMY_COPTER),
            FileCache.get_cgrect_from_plist(TEX_ENEMY_COPTER, 'main_bolt')
        );
        this.main_nut.setPosition(ccp(7, 87));
        this.addChild(this.main_nut);

        this.aux_nut = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ENEMY_COPTER),
            FileCache.get_cgrect_from_plist(TEX_ENEMY_COPTER, 'aux_bolt')
        );
        this.aux_nut.setPosition(ccp(-92, 0));
        this.addChild(this.aux_nut);

        this.arm = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ENEMY_COPTER),
            FileCache.get_cgrect_from_plist(TEX_ENEMY_COPTER, ARM)
        );
        this.arm.setPosition(ARM_DEFAULT_POSITION);
        this.addChild(this.arm);

        this.body.csf_setScale(DEFAULT_SCALE);
        this.aux_prop.csf_setScale(DEFAULT_SCALE);
        this.main_prop.csf_setScale(DEFAULT_SCALE);
        this.arm.csf_setScale(DEFAULT_SCALE);
        this.main_nut.csf_setScale(DEFAULT_SCALE);
        this.aux_nut.csf_setScale(DEFAULT_SCALE);
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_BTWN_PLAYER_ISLAND();
    }

    check_should_render(_g) {
        this.do_render = true;
    }

    cons_anim(a, speed) {
        const texture = Resource.get_tex(TEX_ENEMY_COPTER);
        const animFrames = [];
        for (let i = 0; i < a.length; i++) {
            animFrames.push(
                CCSpriteFrame.frameWithTexture(
                    texture,
                    FileCache.get_cgrect_from_plist(TEX_ENEMY_COPTER, a[i])
                )
            );
        }
        return Common.make_anim_frames(animFrames, speed);
    }
}
