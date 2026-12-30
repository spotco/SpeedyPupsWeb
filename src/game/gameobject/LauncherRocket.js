import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CCSpriteFrame,
    ccp
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import {
    Resource,
    TEX_CANNONTRAIL,
    TEX_ENEMY_ROCKET,
    TEX_ENEMY_ROBOTBOSS
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import {
    AudioManager,
    SFX_BOP,
    SFX_ROCKBREAK,
    SFX_EXPLOSION,
    SFX_HOMING_BEEP
} from '../../util/AudioManager.js';
import { GEStat_ROBOT } from '../../user/GameEngineStats.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { HitEffect } from '../playereffect/HitEffect.js';
import { DazedParticle } from '../particle/DazedParticle.js';
import { ExplosionParticle } from '../particle/ExplosionParticle.js';
import { RocketLaunchParticle } from '../particle/JumpPadParticle.js';
import { JumpParticle } from '../particle/JumpParticle.js';
import { GameObject } from './GameObject.js';
import { MinionRobot } from './MinionRobot.js';

const PARTICLE_FREQ = 10;
const REMOVE_BEHIND_BUFFER = 2000;
const DEFAULT_SCALE = 0.75;

let _beep_ct = 0;

export class LauncherRocket extends GameObject {
    constructor() {
        super();
        this.v = ccp(0, 0);
        this.vibration = ccp(0, 0);
        this.actual_pos = ccp(0, 0);
        this.trail = null;
        this.kill = false;
        this.no_vibration_flag = false;
        this.ct = 0;
        this.remlimit = -1;
        this.broken_ct = 0;
        this.vibration_ct = 0;
        this.trail_scale = DEFAULT_SCALE;
        this.already_removed = false;
    }

    set_scale(sc) {
        this.csf_setScale(sc);
        this.trail_scale = sc;
        return this;
    }

    cons_anim(a, _speed) {
        const texture = Resource.get_tex(TEX_CANNONTRAIL);
        const animFrames = [];
        for (let i = 0; i < a.length; i++) {
            animFrames.push(
                CCSpriteFrame.frameWithTexture(
                    texture,
                    FileCache.get_cgrect_from_plist(TEX_CANNONTRAIL, a[i])
                )
            );
        }
        return Common.make_anim_frames(animFrames, 0.1);
    }

    static cons_at(pt, vel) {
        return LauncherRocket.node().cons_at(pt, vel);
    }

    cons_at(pt, vel) {
        this.actual_pos = ccp(pt.x, pt.y);
        this.setPosition(pt);
        this.v = ccp(vel.x, vel.y);
        this.active = true;
        this.remlimit = -1;
        this.setRotation(this.get_tar_angle_deg_self(pt, ccp(pt.x + vel.x, pt.y + vel.y)));
        this.set_scale(DEFAULT_SCALE);

        const body = CCSprite.spriteWithTexture(Resource.get_tex(TEX_ENEMY_ROCKET));
        this.addChild(body, 2);

        this.trail = CCSprite.node();
        this.trail.setScale(0.75);
        this.trail.setPosition(ccp(70 / CC_CONTENT_SCALE_FACTOR(), 0));
        this.trail.runAction(this.cons_anim(['1', '2', '3', '4'], 0.1));
        this.addChild(this.trail, 1);

        this.no_vibration_flag = false;
        this.already_removed = false;

        return this;
    }

    no_vibration() {
        this.no_vibration_flag = true;
        return this;
    }

    update_position() {
        const dtScale = Common.get_dt_Scale();
        this.actual_pos.x += this.v.x * dtScale;
        this.actual_pos.y += this.v.y * dtScale;
        this.setPosition(ccp(this.actual_pos.x + this.vibration.x, this.actual_pos.y + this.vibration.y));
    }

    set_remlimit(t) {
        this.remlimit = t;
        return this;
    }

    update_vibration() {
        if (!this.no_vibration_flag) {
            this.vibration_ct += 0.2;
            this.vibration.y = 4 * Math.sin(this.vibration_ct);
        }
    }

    is_active() {
        return this.broken_ct <= 0;
    }

    update(player, g) {
        this.update_vibration();
        super.update(player, g);
        this.update_position();

        let dv = VecLib.cons_x(this.v.x, this.v.y, 0);
        dv = VecLib.normalize(dv);
        dv = VecLib.scale(dv, -1);
        dv = VecLib.scale(dv, 90);
        this.ct += Common.get_dt_Scale();
        if (Math.trunc(this.ct) % PARTICLE_FREQ === 0) {
            g.add_particle(
                RocketLaunchParticle.cons_x(
                    this.position.x + dv.x,
                    this.position.y + dv.y,
                    -this.v.x,
                    -this.v.y
                ).set_scale(this.trail_scale)
            );
        }

        if (this.position.x + REMOVE_BEHIND_BUFFER < player.position.x) {
            this.kill = true;
        } else if (this.remlimit !== -1 && this.ct > this.remlimit) {
            this.remove_from(g);
            return;
        }

        if (this.kill || !Common.hitrect_touch(this.get_hit_rect(), g.get_world_bounds())) {
            g.remove_gameobject(this);
            return;
        } else if (this.broken_ct > 0) {
            this.trail.setVisible(false);
            this.setOpacity(150);
            this.setRotation(this.rotation + 30);
            this.broken_ct--;
            if (this.broken_ct === 0) {
                this.remove_from(g);
                return;
            }
        } else if (
            this.broken_ct === 0 &&
            !player.dead &&
            !player.dashing &&
            player.current_island == null &&
            player.vy <= 0 &&
            Common.hitrect_touch(this.get_hit_rect(), player.get_jump_rect())
        ) {
            this.flyoff(ccp(player.vx, player.vy), 6);
            AudioManager.playsfx(SFX_BOP);

            MinionRobot.player_do_bop(player, g);
            g.add_particle(
                JumpParticle.cons_pt(
                    player.position,
                    ccp(player.vx, player.vy),
                    ccp(player.up_vec.x, player.up_vec.y)
                )
            );
            g.shake_for(10, 4);
            g.freeze_frame(6);
        } else if (
            this.broken_ct === 0 &&
            Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect()) &&
            !player.dead
        ) {
            if (player.dashing || player.is_armored()) {
                this.flyoff(ccp(player.vx, player.vy), 7);
                AudioManager.playsfx(SFX_ROCKBREAK);
                g.shake_for(7, 2);
                g.freeze_frame(6);
            } else if (!player.dead) {
                player.add_effect(HitEffect.cons_from(player.get_default_params(), 40));
                DazedParticle.cons_effect(g, player, 40);
                this.remove_from(g);
                if (typeof g.get_stats === 'function' && g.get_stats()) {
                    g.get_stats().increment(GEStat_ROBOT);
                }
                g.shake_for(15, 6);
                g.freeze_frame(6);
                return;
            }
        }
    }

    flyoff(pv, _norm) {
        this.broken_ct = 35;
        const pvec = VecLib.cons_x(pv.x, pv.y, 0);
        this.v.x = pvec.x;
        this.v.y = pvec.y;
    }

    remove_from(g) {
        if (this.already_removed) return;
        this.already_removed = true;
        AudioManager.playsfx(SFX_EXPLOSION);
        g.add_particle(ExplosionParticle.cons_x(this.position.x, this.position.y));
        g.remove_gameobject(this);
    }

    get_tar_angle_deg_self(s, t) {
        const ccwt = Common.rad_to_deg(Math.atan2(t.y - s.y, t.x - s.x));
        return ccwt > 0 ? 180 - ccwt : -(180 - Math.abs(ccwt));
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_PLAYER_ON_FG_ORD();
    }

    reset() {
        super.reset();
        this.kill = true;
    }

    set_active(t_active) {
        this.active = t_active;
    }

    get_hit_rect() {
        const hsc = 1;
        return Common.hitrect_cons_wh(
            this.position.x - 30 * hsc,
            this.position.y - 25 * hsc,
            60 * hsc,
            50 * hsc
        );
    }
}

export class RelativePositionLauncherRocket extends LauncherRocket {
    constructor() {
        super();
        this.rel_pos = ccp(0, 0);
        this.player_pos = ccp(0, 0);
        this.homing = false;
        this.body = null;
    }

    static cons_at(pt, player, vel) {
        return RelativePositionLauncherRocket.node().cons_at_player(pt, player, vel);
    }

    cons_at_player(pt, player, vel) {
        this.player_pos = ccp(player.x, player.y);
        this.setPosition(pt);
        this.rel_pos = ccp(pt.x - player.x, 0);
        this.v = ccp(vel.x, vel.y);
        this.update_position();
        this.csf_setScale(DEFAULT_SCALE);
        this.trail_scale = 0.75;

        this.body = CCSprite.spriteWithTexture(Resource.get_tex(TEX_ENEMY_ROCKET));
        this.addChild(this.body, 2);

        this.trail = CCSprite.node();
        this.trail.setScale(0.75);
        this.trail.setPosition(ccp(70 / CC_CONTENT_SCALE_FACTOR(), 0));
        this.trail.runAction(this.cons_anim(['1', '2', '3', '4'], 0.1));
        this.addChild(this.trail, 1);

        this.active = true;
        this.setRotation(this.get_tar_angle_deg_self(pt, ccp(pt.x + vel.x, pt.y + vel.y)));

        return this;
    }

    set_homing() {
        this.homing = true;
        this.body.setTexture(Resource.get_tex(TEX_ENEMY_ROBOTBOSS));
        this.body.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOTBOSS, 'homing_rocket'));
        this.body.setScaleY(-this.body.scaleY);
        return this;
    }

    update(player, g) {
        this.player_pos = ccp(player.position.x, player.position.y);
        this.rel_pos.x += this.v.x * Common.get_dt_Scale();
        super.update(player, g);

        if (this.homing && this.broken_ct === 0) {
            _beep_ct += 1;
            if (_beep_ct > 30) {
                AudioManager.playsfx(SFX_HOMING_BEEP);
                _beep_ct = 0;
            }

            const spd = VecLib.length(VecLib.cons_x(this.v.x, this.v.y, 0));
            const to_player = VecLib.scale(
                VecLib.normalize(
                    VecLib.cons_x(
                        player.position.x - this.position.x,
                        player.position.y - this.position.y,
                        0
                    )
                ),
                spd * 0.03
            );
            this.v.x += to_player.x;
            this.v.y += to_player.y;

            const neu_v = VecLib.scale(VecLib.normalize(VecLib.cons_x(this.v.x, this.v.y, 0)), spd);
            this.v.x = neu_v.x;
            this.v.y = neu_v.y;

            this.setRotation(
                this.get_tar_angle_deg_self(
                    this.position,
                    ccp(this.position.x + this.v.x, this.position.y + this.v.y)
                )
            );

            if (this.position.y + 2000 < player.position.y) {
                this.remove_from(g);
                return;
            }
        }
    }

    update_vibration() {
        this.vibration_ct += 0.1;
        this.vibration.y = Math.sin(this.vibration_ct);
    }

    update_position() {
        this.actual_pos.x = this.rel_pos.x + this.player_pos.x;
        this.actual_pos.y = this.position.y + this.v.y * Common.get_dt_Scale();
        this.setPosition(ccp(this.actual_pos.x + this.vibration.x, this.actual_pos.y + this.vibration.y));
    }
}
