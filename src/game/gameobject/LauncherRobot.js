import { CCSprite, ccp } from '../../cocos/index.js';
import { Common, CGPointAdd, CGPointDist, float_random, int_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_ENEMY_LAUNCHER } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_BOP, SFX_ROCKBREAK, SFX_ROCKET_LAUNCH } from '../../util/AudioManager.js';
import { Island } from '../island/Island.js';
import { RocketExplodeParticle } from '../particle/JumpPadParticle.js';
import { CannonFireParticle } from '../particle/CannonFireParticle.js';
import { BrokenMachineParticle } from '../particle/BrokenMachineParticle.js';
import { JumpParticle } from '../particle/JumpParticle.js';
import { GameObject } from './GameObject.js';
import { ObjectShadow } from './DogShadow.js';
import { LauncherRocket } from './LauncherRocket.js';
import { MinionRobot } from './MinionRobot.js';

const ANIM_NORMAL = 1;
const ANIM_ANGRY = 2;
const ANIM_DEAD = 3;

const RECOIL_TIME = 10.0;
const RECOIL_DIST = 40;
const RELOAD = 300;
const REMOVE_BEHIND_BUFFER = 500;
const ROCKETSPEED = 4;
const DEFAULT_SCALE = 0.75;

let sfx_rocket_launch_cooldown = 0;

export class LauncherRobot extends GameObject {
    constructor() {
        super();
        this.body = null;
        this.ct = 0;
        this.animtoggle = 0;
        this.recoilanim_timer = 0;
        this.starting_rot = 0;
        this.starting_pos = ccp(0, 0);
        this.busted = false;
        this.dir = VecLib.cons_x(0, 0, 0);
        this.has_shadow = false;
        this.vx = 0;
        this.vy = 0;
        this.current_island = null;
    }

    static cons_x(x, y, dir) {
        return LauncherRobot.node().cons_x(x, y, dir);
    }

    static explosion(g, pt) {
        for (let i = 0; i < 10; i++) {
            const r = (i / 5.0) * Math.PI;
            const dvx = Math.cos(r) * 10 + float_random(0, 1);
            const dvy = Math.sin(r) * 10 + float_random(0, 1);
            g.add_particle(RocketExplodeParticle.cons_x(pt.x, pt.y, dvx, dvy));
        }
    }

    cons_x(x, y, tdir) {
        this.body = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ENEMY_LAUNCHER),
            FileCache.get_cgrect_from_plist(TEX_ENEMY_LAUNCHER, 'launcher')
        );
        this.dir = VecLib.cons_x(tdir.x, tdir.y, 0);

        let tara = this.get_tar_angle_deg_self(
            this.position,
            ccp(this.position.x + this.dir.x, this.position.y + this.dir.y)
        );
        if (Math.abs(tara) > 90) {
            tara += 180;
            this.body.setScaleX(-DEFAULT_SCALE);
        } else {
            this.body.setScaleX(DEFAULT_SCALE);
        }
        this.body.setScaleY(DEFAULT_SCALE);
        this.starting_rot = tara;
        this.setRotation(tara);

        this.addChild(this.body);
        this.autolevel_set_position(ccp(x, y));
        this.active = true;
        return this;
    }

    autolevel_set_position(pt) {
        this.starting_pos = ccp(pt.x, pt.y);
        this.setPosition(pt);
    }

    has_hit_ground(g) {
        const mv = Common.cons_line_seg_a(this.position, CGPointAdd(this.position, ccp(this.vx, this.vy)));
        const noVal = Island.NO_VALUE();
        for (let idx = 0; idx < g.islands.length; idx++) {
            const i = g.islands[idx];
            const li = i.get_line_seg();
            const ins = Common.line_seg_intersection_a(li, mv);
            if (ins.x !== noVal) {
                return { ins, island: i };
            }
        }
        return null;
    }

    update(player, g) {
        if (!this.has_shadow) {
            g.add_gameobject(ObjectShadow.cons_tar(this));
            this.has_shadow = true;
        }
        if (sfx_rocket_launch_cooldown > 0) sfx_rocket_launch_cooldown--;

        if (this.busted) {
            if (this.current_island == null) {
                this.setRotation(this.rotation + 25);
                const hit = this.has_hit_ground(g);
                if (hit) {
                    this.current_island = hit.island;
                    this.setPosition(hit.ins);
                    this.vx = 0;
                    this.vy = 0;
                } else {
                    this.setPosition(CGPointAdd(this.position, ccp(this.vx, this.vy)));
                    this.vx = 0;
                    this.vy -= 0.5;
                }
            }
            return;
        }

        if (this.position.x + REMOVE_BEHIND_BUFFER < player.position.x) {
            return;
        }

        this.ct -= Common.get_dt_Scale();
        if (this.ct < 50) {
            if (Math.trunc(this.ct) % 5 === 0) {
                this.toggle();
            }
        } else {
            this.set_anim(ANIM_NORMAL);
        }

        if (this.recoilanim_timer > 0) {
            this.recoilanim_timer--;
            const pct = this.recoilanim_timer / RECOIL_TIME;
            this.setPosition(
                ccp(
                    pct * RECOIL_DIST * -this.dir.x + this.starting_pos.x,
                    pct * RECOIL_DIST * -this.dir.y + this.starting_pos.y
                )
            );
        } else {
            this.setPosition(this.starting_pos);
        }

        if (this.ct <= 0) {
            this.ct = RELOAD;

            const noz = this.get_nozzle();
            LauncherRobot.explosion(g, noz);
            g.add_particle(CannonFireParticle.cons_x(noz.x, noz.y));

            let rv = VecLib.cons_x(this.dir.x, this.dir.y, 0);
            rv = VecLib.scale(rv, ROCKETSPEED);
            const r = LauncherRocket.cons_at(noz, ccp(rv.x, rv.y));

            g.add_gameobject(r);
            this.recoilanim_timer = RECOIL_TIME;

            if (CGPointDist(this.position, player.position) < 1200) {
                this.play_rocketlaunch_sound();
            }
        }

        if (
            !player.dead &&
            player.current_island == null &&
            player.vy <= 0 &&
            Common.hitrect_touch(this.get_hit_rect(), player.get_jump_rect())
        ) {
            if (g.score) {
                g.score.increment_multiplier(0.01);
                g.score.increment_score(20);
            }

            this.busted = true;
            this.set_anim(ANIM_DEAD);
            const ptcnt = int_random(4, 4);
            for (let i = 0; i < ptcnt; i++) {
                g.add_particle(
                    BrokenMachineParticle.cons_x(
                        this.position.x,
                        this.position.y,
                        float_random(-5, 5),
                        float_random(-3, 10)
                    )
                );
            }
            AudioManager.playsfx(SFX_BOP);

            MinionRobot.player_do_bop(player, g);
            g.add_particle(
                JumpParticle.cons_pt(
                    player.position,
                    ccp(player.vx, player.vy),
                    ccp(player.up_vec.x, player.up_vec.y)
                )
            );
            g.shake_for(7, 2);
            g.freeze_frame(6);
        } else if (Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())) {
            if (player.dashing || player.is_armored()) {
                if (g.score) {
                    g.score.increment_multiplier(0.01);
                    g.score.increment_score(20);
                }

                this.busted = true;
                this.set_anim(ANIM_DEAD);
                const ptcnt = int_random(4, 4);
                for (let i = 0; i < ptcnt; i++) {
                    g.add_particle(
                        BrokenMachineParticle.cons_x(
                            this.position.x,
                            this.position.y,
                            float_random(-5, 5),
                            float_random(-3, 10)
                        )
                    );
                }
                AudioManager.playsfx(SFX_ROCKBREAK);

                MinionRobot.player_do_bop(player, g);

                g.shake_for(7, 2);
                g.freeze_frame(6);
            }
        }
    }

    get_tar_angle_deg_self(s, t) {
        const ccwt = Common.rad_to_deg(Math.atan2(t.y - s.y, t.x - s.x));
        return ccwt > 0 ? 180 - ccwt : -(180 - Math.abs(ccwt));
    }

    get_nozzle() {
        const pos = this.position;
        const v = VecLib.cons_x(this.dir.x, this.dir.y, 0);
        return VecLib.transform_pt(pos, v);
    }

    reset() {
        super.reset();
        this.ct = 0;
        this.busted = false;
        this.setRotation(this.starting_rot);
        this.current_island = null;
        this.set_anim(ANIM_NORMAL);
        this.setPosition(this.starting_pos);
    }

    toggle() {
        this.animtoggle = this.animtoggle === ANIM_ANGRY ? ANIM_NORMAL : ANIM_ANGRY;
        this.set_anim(this.animtoggle);
    }

    set_anim(t) {
        const r = FileCache.get_cgrect_from_plist(
            TEX_ENEMY_LAUNCHER,
            t === ANIM_NORMAL ? 'launcher' : t === ANIM_ANGRY ? 'launcher_angry' : 'launcher_dead'
        );
        this.body.setTextureRect(r);
    }

    set_active(t_active) {
        this.active = t_active;
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 50, this.position.y - 20, 100, 40);
    }

    play_rocketlaunch_sound() {
        if (sfx_rocket_launch_cooldown <= 0) {
            AudioManager.playsfx(SFX_ROCKET_LAUNCH);
            sfx_rocket_launch_cooldown = 10;
        }
    }
}
