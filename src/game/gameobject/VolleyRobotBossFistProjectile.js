import { ccp } from '../../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../../util/Common.js';
import { Resource, TEX_ENEMY_BOMB } from '../../util/Resource.js';
import { AudioManager, SFX_ROCKBREAK, SFX_EXPLOSION } from '../../util/AudioManager.js';
import { GEStat_ROBOT } from '../../user/GameEngineStats.js';
import { HitEffect } from '../playereffect/HitEffect.js';
import { ExplosionParticle } from '../particle/ExplosionParticle.js';
import { GameObject } from './GameObject.js';
import { BombSparkParticle } from './EnemyBomb.js';

export const RobotBossFistProjectileDirection_AT_PLAYER = 0;
export const RobotBossFistProjectileDirection_AT_BOSS = 1;
export const RobotBossFistProjectileDirection_AT_CAT = 2;

const MODE_LINE = 0;
const MODE_PARABOLA_A = 1;
const MODE_PARABOLA_A2 = 2;
const MODE_PARABOLA_AT_CAT = 3;
const MODE_PARABOLA_B = 4;
const MODE_PARABOLA_CAT_LEFT = 5;

const TIPSCALE = 115;

export class VolleyRobotBossFistProjectile extends GameObject {
    constructor() {
        super();
        this.startpos = ccp(0, 0);
        this.tarpos = ccp(0, 0);
        this.time_left = 0;
        this.time_total = 1;
        this.groundlevel = 0;
        this.mode = MODE_LINE;
        this.bosspos = ccp(0, 0);
        this.direction = RobotBossFistProjectileDirection_AT_PLAYER;
    }

    static cons_g(g, relpos, tarpos, time, groundlevel) {
        return VolleyRobotBossFistProjectile.spriteWithTexture(Resource.get_tex(TEX_ENEMY_BOMB)).cons_g(
            g,
            relpos,
            tarpos,
            time,
            groundlevel
        );
    }

    cons_g(g, _relpos, _tarpos, time, _groundlevel) {
        this.time_total = time;
        this.time_left = time;
        this.startpos = ccp(_relpos.x, _relpos.y);
        this.tarpos = ccp(_tarpos.x, _tarpos.y);
        this.groundlevel = _groundlevel;

        this.setAnchorPoint(ccp(15 / 31.0, 16 / 45.0));
        this.csf_setScale(3);

        this.mode = MODE_LINE;
        this.setPosition(CGPointAdd(ccp(g.player.position.x, this.groundlevel), this.startpos));
        this.active = true;
        return this;
    }

    update(player, g) {
        const dtScale = Common.get_dt_Scale();
        this.time_left -= dtScale;

        const time_pct = this.time_left / this.time_total;
        const x = this.tarpos.x + (this.startpos.x - this.tarpos.x) * time_pct;
        let y;

        if (this.mode === MODE_PARABOLA_A) {
            y = 3.39 * x - 0.0047 * x * x;
        } else if (this.mode === MODE_PARABOLA_A2) {
            y = 3.16179 * x - 0.003847 * x * x;
        } else if (this.mode === MODE_PARABOLA_AT_CAT) {
            y = -0.0115646 * x * x + 17.649 * x - 6017.35;
        } else if (this.mode === MODE_PARABOLA_B) {
            y = -0.00995 * x * x - 4.74 * x;
        } else if (this.mode === MODE_PARABOLA_CAT_LEFT) {
            y = -0.014454 * x * x - 16.4014 * x - 3898.29;
        } else {
            y = this.tarpos.y + (this.startpos.y - this.tarpos.y) * time_pct;
        }

        this.setPosition(CGPointAdd(ccp(g.player.position.x, this.groundlevel), ccp(x, y)));
        this.setRotation(
            this.rotation +
                dtScale * (this.direction === RobotBossFistProjectileDirection_AT_PLAYER ? 5 : 12)
        );

        g.add_particle(
            BombSparkParticle.cons_pt(this.get_tip(), ccp(float_random(-5, 5), float_random(-5, 5)))
        );

        if (this.direction === RobotBossFistProjectileDirection_AT_PLAYER && !player.dead) {
            if (
                Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect()) &&
                (player.dashing || player.is_armored())
            ) {
                this.time_total = 55;
                this.time_left = 55;
                this.startpos = ccp(x, y);
                this.tarpos = ccp(this.bosspos.x, this.bosspos.y);

                this.direction = RobotBossFistProjectileDirection_AT_BOSS;
                this.mode_line();
                AudioManager.playsfx(SFX_ROCKBREAK);

                g.shake_for(10, 4);
                g.freeze_frame(6);
            } else if (Common.hitrect_touch(this.get_small_hit_rect(), player.get_hit_rect())) {
                player.add_effect(HitEffect.cons_from(player.get_default_params(), 40));
                this.explosion_effect(g);
                AudioManager.playsfx(SFX_EXPLOSION);
                g.remove_gameobject(this);
                if (typeof g.get_stats === 'function' && g.get_stats()) {
                    g.get_stats().increment(GEStat_ROBOT);
                }

                g.shake_for(15, 6);
                g.freeze_frame(6);
            }
        }
    }

    set_boss_pos(pos) {
        this.bosspos = ccp(pos.x, pos.y);
        return this;
    }

    set_startpos(_startpos, _tarpos, _time_left, _time_total) {
        this.startpos = ccp(_startpos.x, _startpos.y);
        this.tarpos = ccp(_tarpos.x, _tarpos.y);
        this.time_left = _time_left;
        this.time_total = _time_total;
        return this;
    }

    mode_parabola_a() {
        this.mode = MODE_PARABOLA_A;
        return this;
    }

    mode_parabola_a2() {
        this.mode = MODE_PARABOLA_A2;
        return this;
    }

    mode_parabola_b() {
        this.mode = MODE_PARABOLA_B;
        return this;
    }

    mode_parabola_at_cat() {
        this.mode = MODE_PARABOLA_AT_CAT;
        return this;
    }

    mode_parabola_at_cat_left() {
        this.mode = MODE_PARABOLA_CAT_LEFT;
        return this;
    }

    mode_line() {
        this.mode = MODE_LINE;
        return this;
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 40, this.position.y - 40, 80, 80);
    }

    get_small_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 20, this.position.y - 20, 40, 40);
    }

    force_remove() {
        this.time_left = 0;
    }

    should_remove() {
        return this.time_left <= 0;
    }

    do_remove(g) {
        this.explosion_effect(g);
    }

    explosion_effect(g) {
        g.add_particle(ExplosionParticle.cons_x(this.position.x, this.position.y).set_scale(1.5));
    }

    get_tip() {
        const arad = -Common.deg_to_rad(this.rotation) + 45;
        return ccp(
            this.position.x + Math.cos(arad) * TIPSCALE * 0.65,
            this.position.y + Math.sin(arad) * TIPSCALE
        );
    }

    check_should_render(_g) {
        this.do_render = true;
    }
}
