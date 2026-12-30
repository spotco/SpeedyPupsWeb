import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CSF_CCSprite,
    CGRectMake,
    ccp,
    ccc3
} from '../../cocos/index.js';
import { Common, CGPointAdd, CGPointDist, float_random, int_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import {
    Resource,
    TEX_ENEMY_SUBBOSS,
    TEX_LAB2_WATER_FG
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import {
    AudioManager,
    SFX_BOSS_ENTER,
    SFX_ROCKBREAK,
    SFX_ROCKET_SPIN,
    SFX_HIT,
    SFX_EXPLOSION,
    SFX_BIG_EXPLOSION,
    SFX_CAT_LAUGH,
    SFX_ROCKET_LAUNCH,
    SFX_SPLASH
} from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_BOSS2_DEFEATED
} from '../../util/GEventDispatcher.js';
import { GEStat_ROBOT } from '../../user/GameEngineStats.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { HitEffect } from '../playereffect/HitEffect.js';
import { DazedParticle } from '../particle/DazedParticle.js';
import { RelativePositionExplosionParticle } from '../particle/ExplosionParticle.js';
import { RocketLaunchParticle } from '../particle/JumpPadParticle.js';
import { BrokenCopterMachineParticle } from '../particle/BrokenMachineParticle.js';
import { StreamParticle } from '../particle/StreamParticle.js';
import { GameObject } from './GameObject.js';
import { RelativePositionEnemyBomb } from './EnemyBomb.js';
import { LauncherRocket } from './LauncherRocket.js';
import { NCatBossBody } from './NRobotBossComponents.js';

export const SubMode_Intro = 0;
export const SubMode_Flyoff = 1;
export const SubMode_ToRemove = 2;
export const SubMode_DeadExplode = 3;
export const SubMode_DeadAfter = 4;
export const SubMode_BGFireBombs = 5;
export const SubMode_BGFireMissiles = 6;
export const SubMode_FrontJumpAttack = 7;
export const SubMode_ScopeQuickJump = 8;

export const SubBossCatIntroMode_In = 0;
export const SubBossCatIntroMode_Taunt = 1;
export const SubBossCatIntroMode_Out = 2;
export const SubBossCatIntroMode_None = 3;

const GL_LINEAR = 0x2601;
const GL_REPEAT = 0x2901;
const GL_CLAMP_TO_EDGE = 0x812f;

const RPOS_CAT_TAUNT_POS = ccp(300, 250);
const RPOS_CAT_DEFAULT_POS = ccp(1500, 500);
const PICK_MOD = 4;

function LERP_TO(pos1, pos2, div) {
    return ccp(pos1.x + (pos2.x - pos1.x) / div, pos1.y + (pos2.y - pos1.y) / div);
}

function isBoss1Health(g) {
    if (g && g.boss_1_health) return true;
    if (typeof globalThis !== 'undefined' && globalThis.__BOSS_1_HEALTH__) return true;
    return false;
}

export class FGWater extends GameObject {
    constructor() {
        super();
        this.body = null;
        this.offset = 0;
        this.periscope = null;
    }

    static cons() {
        return FGWater.node().cons_();
    }

    cons_() {
        this.periscope = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ENEMY_SUBBOSS),
            FileCache.get_cgrect_from_plist(TEX_ENEMY_SUBBOSS, 'spyglass')
        );
        this.addChild(this.periscope);
        this.setScale(1);

        this.body = CSF_CCSprite.spriteWithTexture(Resource.get_tex(TEX_LAB2_WATER_FG));
        if (this.body.texture && typeof this.body.texture.setTexParameters === 'function') {
            this.body.texture.setTexParameters({
                minFilter: GL_LINEAR,
                magFilter: GL_LINEAR,
                wrapS: GL_REPEAT,
                wrapT: GL_CLAMP_TO_EDGE
            });
        }

        this.addChild(this.body);
        this.active = true;
        this.periscope.csf_setScaleX(-1);
        return this;
    }

    water_update(player_pos) {
        const px = player_pos.x * 0.6;
        const pw = (this.body.texture && this.body.texture.pixelsWide) || 1;
        const xpos = (Math.trunc(px) % pw) + (px - Math.trunc(px));
        this.body.setTextureRect(
            CGRectMake(xpos, 0, Common.SCREEN().width * 4, this.body.textureRect.size.height)
        );
    }

    check_should_render(_g) {
        this.do_render = true;
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_ABOVE_FG_ORD();
    }
}

export class SubBoss extends GameObject {
    constructor() {
        super();
        this.cat_body = null;
        this.cat_body_rel_pos = ccp(0, 0);
        this.delay_ct = 0;
        this.cat_mode = SubBossCatIntroMode_In;
        this.cat_anim_done = false;

        this.body = null;
        this.hatch = null;
        this._current_anim = null;

        this.bgobj = null;
        this.fgwater = null;
        this.current_mode = SubMode_Intro;
        this.groundlevel = 0;

        this.pick_ct = 0;
        this.ct = 0;
        this.sub_submode = 0;
        this.flt_ct = 0;
        this.body_rel_pos = ccp(0, 0);
        this.flyoff_dir = ccp(0, 0);
        this.last_pos = ccp(0, 0);

        this.hp = 4;

        this._anim_body_normal = null;
        this._anim_body_broken = null;
        this._anim_body_bite = null;
        this._anim_hatch_closed_to_cannon = null;
        this._anim_hatch_cannon_to_closed = null;
        this._anim_hatch_closed = null;
    }

    static cons_with(g) {
        return SubBoss.node().cons(g);
    }

    cons(g) {
        this.setScale(1);

        this.cons_anims();
        this.body = CSF_CCSprite.node();
        this.hatch = CCSprite.node();
        this.addChild(this.body);
        this.hatch.setAnchorPoint(ccp(0.5, 0));
        this.body.addChild(this.hatch);

        this.hatch.setPosition(
            ccp(215 / CC_CONTENT_SCALE_FACTOR(), 195 / CC_CONTENT_SCALE_FACTOR())
        );

        this.run_body_anim(this._anim_body_normal);
        this.hatch.runAction(this._anim_hatch_closed);

        this.active = true;
        this.do_render = true;

        const bglayer = typeof g.get_bg_layer === 'function' ? g.get_bg_layer() : null;
        this.bgobj = bglayer && typeof bglayer.get_subboss_bgobject === 'function'
            ? bglayer.get_subboss_bgobject()
            : null;

        this.current_mode = SubMode_Intro;
        if (this.bgobj) {
            this.bgobj.setPosition(ccp(-100, this.bgobj.position.y));
            this.bgobj.csf_setScale(1);
            this.bgobj.setVisible(false);
        }
        this.ct = 0;
        this.pick_ct = int_random(0, 99);

        this.body.setVisible(false);

        this.fgwater = FGWater.cons();
        this.fgwater.offset = 1000;
        g.add_gameobject(this.fgwater);

        AudioManager.playsfx(SFX_BOSS_ENTER);

        if (isBoss1Health(g)) {
            this.hp = 1;
        } else {
            this.hp = 4;
        }

        this.cat_body = NCatBossBody.cons();
        this.addChild(this.cat_body);
        this.cat_body_rel_pos = ccp(2000, 800);
        this.cat_body.csf_setScale(0.85);
        this.cat_body.setVisible(true);
        this.cat_mode = SubBossCatIntroMode_In;
        this.cat_anim_done = false;

        return this;
    }

    update_cat_body_flyin_to(tar, mode) {
        this.cat_body.stand_anim();
        this.cat_body_rel_pos = LERP_TO(this.cat_body_rel_pos, tar, 15.0);

        if (CGPointDist(this.cat_body_rel_pos, tar) < 10) {
            this.cat_mode = mode;
            this.cat_body.laugh_anim();
            this.delay_ct = 80;
        }
    }

    update_taunt_transition_to(mode) {
        this.delay_ct -= Common.get_dt_Scale();
        if (this.delay_ct <= 0) {
            this.cat_mode = mode;
            this.cat_body.stand_anim();
        }
    }

    update_robot_body_in_robotpos(_robot_pos, cat_pos, mode) {
        this.cat_body_rel_pos = LERP_TO(this.cat_body_rel_pos, cat_pos, 15.0);
        if (CGPointDist(this.cat_body_rel_pos, cat_pos) < 100) {
            this.cat_mode = mode;
            this.delay_ct = 20;
        }
    }

    update(player, g) {
        this.set_bounds_and_ground(g);
        const dtScale = Common.get_dt_Scale();

        this.fgwater.offset += (220 - this.fgwater.offset) / 10.0;
        this.fgwater.setPosition(ccp(player.position.x, this.groundlevel - this.fgwater.offset));
        this.fgwater.water_update(player.position);
        const periscope = this.fgwater.periscope;
        periscope.setVisible(false);

        if (
            Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect()) &&
            this.body.visible &&
            !player.dead &&
            this.current_mode !== SubMode_Flyoff &&
            this.current_mode !== SubMode_DeadExplode &&
            this.current_mode !== SubMode_ToRemove &&
            this.current_mode !== SubMode_DeadAfter
        ) {
            if (player.dashing || player.is_armored()) {
                this.current_mode = SubMode_Flyoff;
                const playerdir = VecLib.scale(VecLib.normalized_x(player.vx, player.vy, 0), 14);
                this.flyoff_dir = ccp(playerdir.x, playerdir.y);
                this.run_body_anim(this._anim_body_normal);
                this.body.setOpacity(180);
                AudioManager.playsfx(SFX_ROCKBREAK);
                AudioManager.playsfx(SFX_ROCKET_SPIN);
                this.hp--;
                if (this.hp <= 0) {
                    this.current_mode = SubMode_DeadExplode;
                    this.ct = 130;
                }
                g.shake_for(10, 4);
                g.freeze_frame(6);
            } else {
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

        if (this.current_mode === SubMode_ToRemove) {
            g.remove_gameobject(this);
            g.remove_gameobject(this.fgwater);
        } else if (this.current_mode === SubMode_DeadAfter) {
            g.remove_gameobject(this);
        } else if (this.current_mode === SubMode_DeadExplode) {
            if (this.bgobj) this.bgobj.setVisible(false);
            this.body.setVisible(true);
            this.body.setOpacity(160);
            this.body.setRotation(this.body.rotation + 15 * dtScale);
            this.ct -= dtScale;
            this.sub_submode++;
            if (this.sub_submode % 15 === 0 && this.sub_submode > 20) {
                g.add_particle(
                    RelativePositionExplosionParticle.cons_x(
                        this.body.position.x + float_random(-60, 60),
                        this.body.position.y + float_random(-60, 60),
                        g.player.position
                    )
                );
                AudioManager.playsfx(SFX_EXPLOSION);
                g.shake_for(15, 6);
            }

            if (this.sub_submode % 5 === 0) {
                g.add_particle(
                    RocketLaunchParticle.cons_x(
                        this.body.position.x,
                        this.body.position.y,
                        float_random(-7, 7),
                        float_random(-7, 7)
                    )
                );
            }

            this.body.setPosition(
                ccp(player.position.x + this.body_rel_pos.x, this.groundlevel + this.body_rel_pos.y)
            );
            if (this.ct <= 0) {
                this.current_mode = SubMode_DeadAfter;
                for (let i = 0; i < 5; i++) {
                    g.add_particle(
                        BrokenCopterMachineParticle.cons_sub_x(
                            this.body.position.x,
                            this.body.position.y,
                            float_random(-5, 10),
                            float_random(-10, 10),
                            i
                        )
                    );
                }
                AudioManager.playsfx(SFX_BIG_EXPLOSION);
                GEventDispatcher.push_event(
                    GEvent.cons_type(GEventType_BOSS2_DEFEATED).add_pt(g.player.position)
                );
                if (g.score) {
                    g.score.increment_score(1000);
                }
                g.shake_for(40, 10);
            }
        } else if (this.current_mode === SubMode_Flyoff) {
            this.body.setRotation(this.body.rotation + 15 * dtScale);
            this.body_rel_pos.x += this.flyoff_dir.x * dtScale;
            this.body_rel_pos.y += this.flyoff_dir.y * dtScale;
            this.body.setPosition(
                ccp(player.position.x + this.body_rel_pos.x, this.groundlevel + this.body_rel_pos.y)
            );

            this.ct++;
            if (Math.trunc(this.ct) % 3 === 0) {
                g.add_particle(
                    RocketLaunchParticle.cons_x(
                        this.body.position.x,
                        this.body.position.y,
                        -this.flyoff_dir.x + float_random(-4, 4),
                        -this.flyoff_dir.y + float_random(-4, 4),
                        float_random(1, 3)
                    )
                );
            }

            if (
                this.body_rel_pos.x > 1200 ||
                this.body_rel_pos.x < -1200 ||
                this.body_rel_pos.y > 1200 ||
                this.body_rel_pos.y < -1200
            ) {
                this.pick_next_move();
            }
        } else if (this.current_mode === SubMode_Intro) {
            if (this.bgobj) {
                this.bgobj.setVisible(true);
                this.bgobj.csf_setScaleX(1);
                this.bgobj.setPosition(ccp(this.bgobj.position.x + 2 * dtScale, this.bgobj.position.y));
            }
            this.body.setVisible(false);
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(120, 110, 240));

            if (this.cat_mode === SubBossCatIntroMode_In) {
                this.cat_body.csf_setScaleX(-1);
                this.update_cat_body_flyin_to(RPOS_CAT_TAUNT_POS, SubBossCatIntroMode_Taunt);
                if (this.cat_mode !== SubBossCatIntroMode_In) {
                    AudioManager.playsfx(SFX_CAT_LAUGH);
                }
            } else if (this.cat_mode === SubBossCatIntroMode_Taunt) {
                this.update_taunt_transition_to(SubBossCatIntroMode_Out);
            } else if (this.cat_mode === SubBossCatIntroMode_Out) {
                this.update_robot_body_in_robotpos(
                    ccp(1500, 0),
                    RPOS_CAT_DEFAULT_POS,
                    SubBossCatIntroMode_None
                );
                if (this.cat_mode !== SubBossCatIntroMode_Out) {
                    this.cat_body.setVisible(false);
                    this.cat_anim_done = true;
                }
            }
            this.cat_body.setPosition(
                CGPointAdd(this.cat_body_rel_pos, ccp(player.position.x, this.groundlevel))
            );

            if ((!this.bgobj || this.bgobj.position.x > Common.SCREEN().width + 150) && this.cat_anim_done) {
                this.pick_next_move();
            }
            if (this.bgobj) {
                for (let _i = 0; _i < 2; _i++) {
                    this.bgobj.splash_tick(
                        ccp(float_random(-3.5, -1), float_random(2, 8)),
                        ccp(-35, float_random(-17, -13))
                    );
                }
            }
        } else if (this.current_mode === SubMode_BGFireBombs) {
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(120, 110, 240));
            this.body.setVisible(false);
            if (!this.bgobj) {
                this.pick_next_move();
            } else {
                this.bgobj.setVisible(true);
                this.bgobj.csf_setScaleX(-1);
                if (this.bgobj.position.x > Common.SCREEN().width * 0.75) {
                    this.bgobj.setPosition(ccp(this.bgobj.position.x - 2 * dtScale, this.bgobj.position.y));
                    if (this.bgobj.position.x <= Common.SCREEN().width * 0.75) {
                        this.bgobj.anim_hatch_closed_to_cannon();
                        this.sub_submode = 0;
                    }
                    for (let _i = 0; _i < 2; _i++) {
                        this.bgobj.splash_tick(
                            ccp(float_random(1, 3.5), float_random(2, 8)),
                            ccp(35, float_random(-17, -13))
                        );
                    }
                } else if (this.sub_submode >= 0) {
                    this.ct -= dtScale;
                    if (this.ct <= 0) {
                        if (this.sub_submode > 1) {
                            g.add_gameobject(
                                RelativePositionEnemyBomb.cons_pt(
                                    this.bgobj.get_nozzle(g),
                                    ccp(float_random(-13, -4), float_random(5, 9)),
                                    player.position
                                ).do_bg_to_front_anim()
                            );
                            this.bgobj.set_recoil_delta(ccp(10, -10));
                            this.bgobj.explosion_at_nozzle();
                            AudioManager.playsfx(SFX_ROCKET_LAUNCH);
                        }
                        if (this.sub_submode % 4 === 2 || this.sub_submode % 4 === 3) {
                            this.ct = 20;
                        } else {
                            this.ct = 55;
                        }
                        this.sub_submode++;
                    }

                    if (this.sub_submode >= 14) {
                        this.sub_submode = -1;
                        this.bgobj.anim_hatch_cannon_to_closed();
                    }
                } else if (this.sub_submode < 0) {
                    this.bgobj.setPosition(ccp(this.bgobj.position.x - 2 * dtScale, this.bgobj.position.y));
                    for (let _i = 0; _i < 2; _i++) {
                        this.bgobj.splash_tick(
                            ccp(float_random(1, 3.5), float_random(2, 8)),
                            ccp(35, float_random(-17, -13))
                        );
                    }
                    if (this.bgobj.position.x < -100) {
                        this.pick_next_move();
                    }
                }
            }
        } else if (this.current_mode === SubMode_BGFireMissiles) {
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(120, 110, 240));
            this.body.setVisible(false);
            if (!this.bgobj) {
                this.pick_next_move();
            } else {
                this.bgobj.setVisible(true);
                this.bgobj.csf_setScaleX(-1);

                if (this.bgobj.position.x > -150) {
                    this.ct -= dtScale;
                    if (this.ct <= 0) {
                        this.sub_submode++;
                        if (this.sub_submode === 2) {
                            this.bgobj.anim_hatch_closed_to_open();
                        }
                        this.bgobj.launch_rocket();
                        AudioManager.playsfx(SFX_ROCKET_LAUNCH);
                        if (this.sub_submode > 4 && this.sub_submode % 2 === 0) {
                            g.add_gameobject(
                                LauncherRocket.cons_at(
                                    ccp(player.position.x + float_random(900, 1000), this.groundlevel + 600),
                                    ccp(0, float_random(-5, -3))
                                ).no_vibration()
                            );
                        }
                        this.ct = 17;
                    }
                    for (let _i = 0; _i < 2; _i++) {
                        this.bgobj.splash_tick(
                            ccp(float_random(1, 3.5), float_random(2, 8)),
                            ccp(35, float_random(-17, -13))
                        );
                    }
                    this.bgobj.setPosition(CGPointAdd(this.bgobj.position, ccp(-2 * dtScale, 0)));
                } else {
                    this.pick_next_move();
                }
            }
        } else if (this.current_mode === SubMode_FrontJumpAttack) {
            g.set_target_camera(Common.cons_normalcoord_camera_zoom_x(120, 110, 240));
            if (this.bgobj) this.bgobj.setVisible(false);
            this.body.setVisible(true);
            this.body.csf_setScaleX(-1);

            let target_rotation = 0;

            if (this.body_rel_pos.x > 500) {
                this.body_rel_pos.x -= 3 * dtScale;
                target_rotation = 0;
                this.run_body_anim(this._anim_body_normal);
                this.splash_tick(
                    g,
                    ccp(float_random(10, 25), float_random(10, 20)),
                    ccp(100, float_random(-50, -30))
                );

                if (this.body_rel_pos.x <= 500) {
                    this.body_rel_pos.x = 500;
                    this.ct = 50;
                    this.sub_submode = 0;
                }
            } else if (this.sub_submode === 0) {
                target_rotation = 15;
                this.ct--;
                this.splash_tick(
                    g,
                    ccp(float_random(10, 25), float_random(10, 20)),
                    ccp(100, float_random(-50, -30))
                );
                if (this.ct <= 0) {
                    this.sub_submode = 1;
                    this.ct = 0;
                    this.splash(g, CGPointAdd(this.body.position, ccp(60, -15)));
                    AudioManager.playsfx(SFX_BOSS_ENTER);
                    AudioManager.playsfx(SFX_SPLASH);
                    g.shake_for(10, 4);
                }
            } else if (this.sub_submode === 1) {
                this.body_rel_pos.x -= 6 * dtScale;
                this.body_rel_pos.y = (-25.0 / 5000.0) * (this.body_rel_pos.x - 500) * this.body_rel_pos.x;
                target_rotation = VecLib.get_rotation(
                    VecLib.cons_x(
                        this.body_rel_pos.x - this.last_pos.x,
                        this.body_rel_pos.y - this.last_pos.y,
                        0
                    ),
                    0
                );

                this.ct++;
                if (this.ct >= 35) {
                    this.run_body_anim(this._anim_body_bite);
                }
                if (this.body_rel_pos.x < -50) {
                    this.splash(g, CGPointAdd(this.body.position, ccp(0, 50)));
                    this.pick_next_move();
                    AudioManager.playsfx(SFX_SPLASH);
                    g.shake_for(10, 4);
                }
            }

            this.body.setRotation(this.body.rotation + (target_rotation - this.body.rotation) / 5);
            this.body.setPosition(
                ccp(player.position.x + this.body_rel_pos.x, this.groundlevel + this.body_rel_pos.y)
            );
        } else if (this.current_mode === SubMode_ScopeQuickJump) {
            periscope.setVisible(true);

            if (this.sub_submode === 0) {
                periscope.setPosition(ccp(1000, 120));
                this.sub_submode = 1;
            }
            if (this.sub_submode === 1) {
                this.body.setVisible(false);
                if (periscope.position.x > 400) {
                    periscope.setPosition(CGPointAdd(periscope.position, ccp(-5 * dtScale, 0)));
                } else {
                    this.sub_submode = 2;
                    this.ct = 50;
                }
            } else if (this.sub_submode === 2) {
                this.ct -= dtScale;
                if (this.ct <= 0) this.sub_submode = 3;
            } else if (this.sub_submode === 3) {
                this.body.setVisible(false);
                if (periscope.position.y > -50) {
                    periscope.setPosition(CGPointAdd(periscope.position, ccp(0, -6 * dtScale)));
                } else {
                    this.sub_submode = 4;
                    this.ct = 60;
                }
            } else if (this.sub_submode === 4) {
                this.ct -= dtScale;
                if (this.ct <= 0) {
                    this.body_rel_pos = ccp(periscope.position.x, -150);
                    this.body.setPosition(
                        ccp(player.position.x + this.body_rel_pos.x, this.groundlevel + this.body_rel_pos.y)
                    );
                    this.splash(g, CGPointAdd(this.body.position, ccp(0, 150)));
                    AudioManager.playsfx(SFX_SPLASH);
                    AudioManager.playsfx(SFX_BOSS_ENTER);
                    this.run_body_anim(this._anim_body_bite);
                    this.sub_submode = 5;
                    g.shake_for(10, 4);
                }
            } else if (this.sub_submode === 5) {
                this.body.setVisible(true);
                this.body.csf_setScaleX(-1);

                this.body_rel_pos.x -= 5 * dtScale;
                const x = this.body_rel_pos.x;
                this.body_rel_pos.y = -0.006 * (x * x) + 2.08 * x - 17.8;

                const target_rotation = VecLib.get_rotation(
                    VecLib.cons_x(
                        this.body_rel_pos.x - this.last_pos.x,
                        this.body_rel_pos.y - this.last_pos.y,
                        0
                    ),
                    0
                );
                this.body.setRotation(this.body.rotation + (target_rotation - this.body.rotation) / 5);

                this.body.setPosition(
                    ccp(player.position.x + this.body_rel_pos.x, this.groundlevel + this.body_rel_pos.y)
                );

                if (this.body_rel_pos.x < -50) {
                    this.splash(g, CGPointAdd(this.body.position, ccp(0, 50)));
                    this.pick_next_move();
                }
            }
        }

        this.last_pos = ccp(this.body_rel_pos.x, this.body_rel_pos.y);
    }

    splash_tick(g, dir, offset) {
        const spot = CGPointAdd(this.body.position, offset);
        const sp = StreamParticle.cons_x(spot.x, spot.y, dir.x, dir.y)
            .set_scale(float_random(1.5, 3))
            .set_ctmax(16)
            .set_gravity(ccp(0, float_random(-4, -2)));
        sp.setColor(ccc3(200, 220, 250));
        sp.set_final_color(
            ccc3(120 + int_random(0, 40), 170 + int_random(0, 20), 220 + int_random(0, 30))
        );
        g.add_particle(sp);
    }

    splash(g, pt) {
        for (let _i = 0; _i < 30; _i++) {
            const sp = StreamParticle.cons_x(
                pt.x + float_random(-40, 40),
                pt.y,
                float_random(-12.5, 20),
                float_random(10, 20)
            )
                .set_scale(float_random(0.5, 3))
                .set_ctmax(25)
                .set_gravity(ccp(0, float_random(-1.5, -1)));
            sp.setColor(ccc3(200, 220, 250));
            sp.set_final_color(
                ccc3(120 + int_random(0, 40), 170 + int_random(0, 20), 220 + int_random(0, 30))
            );
            g.add_particle(sp);
        }
    }

    pick_next_move() {
        this.pick_ct++;
        this.body.setRotation(0);
        this.body.setOpacity(255);
        this.sub_submode = 0;
        if (this.is_broken() && this.bgobj) this.bgobj.set_broken();

        if (this.pick_ct % PICK_MOD === 0) {
            this.current_mode = SubMode_BGFireBombs;
            if (this.bgobj) {
                this.bgobj.setPosition(ccp(Common.SCREEN().width + 150, this.bgobj.position.y));
                this.bgobj.anim_hatch_closed();
            }
            this.ct = 0;
            AudioManager.playsfx(SFX_BOSS_ENTER);
        } else if (this.pick_ct % PICK_MOD === 1) {
            this.current_mode = SubMode_ScopeQuickJump;
            this.body_rel_pos = ccp(1000, 0);
            this.run_body_anim(this._anim_body_normal);
        } else if (this.pick_ct % PICK_MOD === 2) {
            this.current_mode = SubMode_BGFireMissiles;
            if (this.bgobj) {
                this.bgobj.setPosition(ccp(Common.SCREEN().width + 150, this.bgobj.position.y));
                this.bgobj.anim_hatch_closed();
            }
            this.ct = 0;
            AudioManager.playsfx(SFX_BOSS_ENTER);
        } else if (this.pick_ct % PICK_MOD === 3) {
            this.current_mode = SubMode_FrontJumpAttack;
            this.body_rel_pos = ccp(1000, 0);
            this.sub_submode = 0;
            this.ct = 0;
            this.run_body_anim(this._anim_body_normal);
            AudioManager.playsfx(SFX_BOSS_ENTER);
        }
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

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.body.position.x - 100, this.body.position.y - 50, 200, 120);
    }

    check_should_render(_g) {
        this.do_render = true;
    }

    reset() {
        this.current_mode = SubMode_ToRemove;
        this._current_anim = null;
    }

    cons_anims() {
        this._anim_body_normal = Common.cons_anim(['body_normal'], 24, TEX_ENEMY_SUBBOSS);
        this._anim_body_broken = Common.cons_anim(['broken'], 25, TEX_ENEMY_SUBBOSS);
        this._anim_body_bite = Common.cons_nonrepeating_anim(
            ['body_bite0', 'body_bite1', 'body_bite2'],
            0.1,
            TEX_ENEMY_SUBBOSS
        );

        this._anim_hatch_closed = Common.cons_anim(['hatch_0'], 26, TEX_ENEMY_SUBBOSS);
        this._anim_hatch_closed_to_cannon = Common.cons_anim(
            ['hatch_0', 'hatch_1', 'hatch_cannon_0', 'hatch_cannon_1', 'hatch_cannon_2'],
            0.1,
            TEX_ENEMY_SUBBOSS
        );
        this._anim_hatch_cannon_to_closed = Common.cons_anim(
            ['hatch_cannon_2', 'hatch_cannon_1', 'hatch_cannon_0', 'hatch_1', 'hatch_0'],
            0.1,
            TEX_ENEMY_SUBBOSS
        );
    }

    is_broken() {
        return this.hp <= 2;
    }

    run_body_anim(anim) {
        let targetAnim = anim;
        if (targetAnim === this._anim_body_normal && this.is_broken()) {
            targetAnim = this._anim_body_broken;
        }
        if (this._current_anim == null) {
            this._current_anim = targetAnim;
            this.body.runAction(targetAnim);
        } else if (targetAnim !== this._current_anim) {
            this.body.stopAllActions();
            this._current_anim = targetAnim;
            this.body.runAction(targetAnim);
        }
    }
}
