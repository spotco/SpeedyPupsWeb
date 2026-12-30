import { CCSprite, ccp, ccc3 } from '../../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../../util/Common.js';
import { Resource, TEX_PARTICLES, TEX_ENEMY_BOMB } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_EXPLOSION, SFX_ROCKBREAK } from '../../util/AudioManager.js';
import { GEStat_ROBOT } from '../../user/GameEngineStats.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { Island } from '../island/Island.js';
import { HitEffect } from '../playereffect/HitEffect.js';
import { Particle } from '../particle/Particle.js';
import { ExplosionParticle } from '../particle/ExplosionParticle.js';
import { GameObject } from './GameObject.js';

const DEFAULT_SCALE = 1.5;
const TIPSCALE = 70;
const BG_TO_FRONT_CT = 45.0;
const BG_TO_FRONT_MINSCALE = 0.35;

export class BombSparkParticle extends Particle {
    constructor() {
        super();
        this.vel = ccp(0, 0);
        this.ct = 0;
        this.sc = 1;
    }

    static cons_pt(pt, v) {
        return BombSparkParticle.spriteWithTexture(
            Resource.get_tex(TEX_PARTICLES),
            FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle')
        ).cons_pt(pt, v);
    }

    cons_pt(pt, v) {
        this.setPosition(pt);
        this.sc = 1;
        this.vel = ccp(v.x, v.y);
        this.ct = 15;
        this.csf_setScale(float_random(0.5, 0.9));
        this.setColor(ccc3(251, 232, 52));
        return this;
    }

    update(_g) {
        this.setPosition(CGPointAdd(this.position, ccp(this.vel.x * this.sc, this.vel.y * this.sc)));
        this.setOpacity(255 * (this.ct / 15.0));
        this.ct--;
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_ABOVE_FG_ORD();
    }

    should_remove() {
        return this.ct <= 0;
    }

    set_scale(scale) {
        this.csf_setScale(scale);
        this.sc = scale;
        return this;
    }
}

export class EnemyBomb extends GameObject {
    constructor() {
        super();
        this.body = null;
        this.v = ccp(0, 0);
        this.vtheta = 0;
        this.ct = 0;
        this.knockout = false;
    }

    static cons_pt(pt, vel) {
        return EnemyBomb.node().cons_pt(pt, vel);
    }

    cons_pt(pt, vel) {
        this.setPosition(pt);
        this.active = true;
        this.body = CCSprite.spriteWithTexture(Resource.get_tex(TEX_ENEMY_BOMB));
        this.body.setAnchorPoint(ccp(15 / 31.0, 16 / 45.0));
        this.body.setPosition(ccp(0, 20));

        this.v = ccp(vel.x, vel.y);
        this.vtheta = 20;

        this.addChild(this.body);
        this.body.setScale(DEFAULT_SCALE);
        return this;
    }

    update(player, g) {
        this.ct++;
        if (this.knockout) {
            this.move(g);
            this.body.setOpacity(150);
            this.body.setRotation(this.body.rotation + 25);
            if (this.ct > 20) {
                g.add_particle(ExplosionParticle.cons_x(this.position.x, this.position.y));
                AudioManager.playsfx(SFX_EXPLOSION);
                g.remove_gameobject(this);
            }
        } else if (Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect()) && !player.dead) {
            if (player.dashing || player.is_armored()) {
                this.v = ccp(player.vx * 1.4, player.vy * 1.4);
                this.knockout = true;
                this.ct = 0;
                AudioManager.playsfx(SFX_ROCKBREAK);

                g.shake_for(7, 2);
                g.freeze_frame(6);
            } else {
                player.add_effect(HitEffect.cons_from(player.get_default_params(), 40));
                g.add_particle(ExplosionParticle.cons_x(this.position.x, this.position.y));

                AudioManager.playsfx(SFX_EXPLOSION);
                g.remove_gameobject(this);
                if (typeof g.get_stats === 'function' && g.get_stats()) {
                    g.get_stats().increment(GEStat_ROBOT);
                }

                g.shake_for(15, 6);
                g.freeze_frame(6);
            }
        } else if (this.has_hit_ground(g)) {
            g.add_particle(ExplosionParticle.cons_x(this.position.x, this.position.y));
            AudioManager.playsfx(SFX_EXPLOSION);
            g.remove_gameobject(this);

            g.shake_for(5, 2);
        } else {
            this.move(g);
            const dtScale = Common.get_dt_Scale();
            this.v.y -= 0.25 * dtScale;
            this.v.y = Math.max(-10 * dtScale, this.v.y);
            if (this.ct % 2 === 0) {
                g.add_particle(
                    BombSparkParticle.cons_pt(this.get_tip(), ccp(float_random(-5, 5), float_random(-5, 5)))
                );
            }
            this.body.setRotation(this.body.rotation + this.vtheta);
        }
    }

    move(_g) {
        this.setPosition(CGPointAdd(this.position, this.v));
    }

    has_hit_ground(g) {
        const mv = Common.cons_line_seg_a(this.position, CGPointAdd(this.position, this.v));
        const noVal = Island.NO_VALUE();
        for (let idx = 0; idx < g.islands.length; idx++) {
            const i = g.islands[idx];
            const li = i.get_line_seg();
            const ins = Common.line_seg_intersection_a(li, mv);
            if (ins.x !== noVal) {
                return true;
            }
        }
        return false;
    }

    get_tip() {
        const arad = -Common.deg_to_rad(this.body.rotation) + 45;
        return ccp(
            this.position.x + Math.cos(arad) * TIPSCALE * 0.65,
            this.position.y + Math.sin(arad) * TIPSCALE
        );
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 20, this.position.y - 20, 40, 40);
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_PLAYER_ON_FG_ORD();
    }
}

export class RelativePositionEnemyBomb extends EnemyBomb {
    constructor() {
        super();
        this.player_rel_pos = ccp(0, 0);
        this.bg_to_front_ct = 0;
        this.KILL = false;
    }

    static cons_pt(pt, vel, player) {
        return RelativePositionEnemyBomb.node().cons_pt_player(pt, vel, player);
    }

    cons_pt_player(pt, vel, player) {
        this.player_rel_pos = ccp(pt.x - player.x, pt.y - player.y);
        this.bg_to_front_ct = 0;
        this.KILL = false;
        super.cons_pt(pt, vel);
        return this;
    }

    do_bg_to_front_anim() {
        this.bg_to_front_ct = BG_TO_FRONT_CT;
        this.csf_setScale(BG_TO_FRONT_MINSCALE);
        return this;
    }

    update(player, g) {
        if (this.KILL) {
            g.remove_gameobject(this);
            return;
        }
        if (this.bg_to_front_ct > 0) this.bg_to_front_ct--;
        this.csf_setScale(
            (1 - BG_TO_FRONT_MINSCALE) * ((BG_TO_FRONT_CT - this.bg_to_front_ct) / BG_TO_FRONT_CT) +
                BG_TO_FRONT_MINSCALE
        );

        super.update(player, g);
    }

    move(g) {
        const dtScale = Common.get_dt_Scale();
        this.player_rel_pos.x += this.v.x * dtScale;
        this.setPosition(
            ccp(g.player.position.x + this.player_rel_pos.x, this.position.y + this.v.y * dtScale)
        );
    }

    reset() {
        this.KILL = true;
    }
}
