import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CGPointZero,
    ccp,
    ccc3
} from '../../cocos/index.js';
import { Common, CGPointAdd, float_random, int_random } from '../../util/Common.js';
import {
    Resource,
    TEX_BG2_SKY,
    TEX_LAB2_WINDOWWALL,
    TEX_LAB2_WATER_BACK,
    TEX_LAB2_TANKER_BACK,
    TEX_LAB2_DOCKS,
    TEX_LAB2_TANKER_FRONT,
    TEX_LAB2_WATER_FRONT,
    TEX_ENEMY_SUBBOSS
} from '../../util/Resource.js';
import { AudioManager, SFX_EXPLOSION } from '../../util/AudioManager.js';
import { BGLayerSet, BackgroundObject } from './BackgroundObject.js';
import { CloudGenerator } from './CloudGenerator.js';
import { ExplosionParticle } from '../particle/ExplosionParticle.js';
import { RocketExplodeParticle } from '../particle/JumpPadParticle.js';
import { BGSubBossRocketParticle } from '../particle/BGSubBossRocketParticle.js';
import { StreamParticle } from '../particle/StreamParticle.js';

export const Lab2BGLayerSetState_Normal = 0;
export const Lab2BGLayerSetState_Sinking = 1;
export const Lab2BGLayerSetState_Sunk = 2;

export const Lab2BGLayerSetState = {
    Normal: Lab2BGLayerSetState_Normal,
    Sinking: Lab2BGLayerSetState_Sinking,
    Sunk: Lab2BGLayerSetState_Sunk
};

const NOZZLE_OFFSET = ccp(20, 20);

let explosion_ct = 0;

export class SubBossBGObject extends BackgroundObject {
    constructor() {
        super();
        this.anchor = null;
        this.actual_position = ccp(0, 0);
        this.recoil_delta = ccp(0, 0);

        this._anim_body_normal = null;
        this._anim_body_broken = null;
        this._anim_hatch_closed = null;
        this._anim_hatch_closed_to_cannon = null;
        this._anim_hatch_cannon_to_closed = null;
        this._anim_hatch_closed_to_open = null;

        this.broken = false;
        this.body = null;
        this.hatch = null;
    }

    static cons_anchor(anchor) {
        return SubBossBGObject.node().cons_anchor(anchor);
    }

    cons_anchor(tanchor) {
        this.cons_anims();
        this.body = CCSprite.node();
        this.hatch = CCSprite.node();
        this.addChild(this.body);
        this.hatch.setAnchorPoint(ccp(0.5, 0));
        this.body.addChild(this.hatch);

        this.hatch.setPosition(
            ccp((215 * 0.35) / CC_CONTENT_SCALE_FACTOR(), (195 * 0.35) / CC_CONTENT_SCALE_FACTOR())
        );

        this.body.runAction(this._anim_body_normal);
        this.hatch.runAction(this._anim_hatch_closed);

        this.body.setRotation(-15);

        const baseY = this.anchor ? this.anchor.position.y : 0;
        this.setPosition(ccp(-500, baseY + 175));
        this.anchor = tanchor;
        this.broken = false;
        return this;
    }

    reset() {
        this.broken = false;
        this.body.stopAllActions();
        this.body.runAction(this._anim_body_normal);
        this.hatch.stopAllActions();
        this.hatch.runAction(this._anim_hatch_closed);
    }

    set_broken() {
        if (!this.broken) {
            this.body.stopAllActions();
            this.body.runAction(this._anim_body_broken);
        }
        this.broken = true;
    }

    get_nozzle(g) {
        const screen_coord = this.hatch.convertToWorldSpace(NOZZLE_OFFSET);
        return g.convertToNodeSpace(screen_coord);
    }

    set_recoil_delta(delta) {
        this.recoil_delta = ccp(delta.x, delta.y);
        super.setPosition(CGPointAdd(this.actual_position, this.recoil_delta));
    }

    setPosition(xOrPt, y) {
        if (typeof xOrPt === 'object' && xOrPt !== null) {
            this.actual_position = ccp(xOrPt.x, xOrPt.y);
        } else {
            this.actual_position = ccp(xOrPt || 0, y || 0);
        }
        const rd = this.recoil_delta || { x: 0, y: 0 };
        super.setPosition(CGPointAdd(this.actual_position, rd));
    }

    get position() {
        return this.actual_position || this._position;
    }

    set position(pt) {
        this.setPosition(pt);
    }

    update_posx(_posx, _posy) {
        this.recoil_delta.x -= this.recoil_delta.x / 5;
        this.recoil_delta.y -= this.recoil_delta.y / 5;
        super.setPosition(CGPointAdd(this.actual_position, this.recoil_delta));
    }

    cons_anims() {
        if (this._anim_body_normal !== null) return;
        this._anim_body_normal = Common.cons_anim(['bg_body_normal'], 21, TEX_ENEMY_SUBBOSS);
        this._anim_body_broken = Common.cons_anim(['bg_body_broken'], 22, TEX_ENEMY_SUBBOSS);
        this._anim_hatch_closed = Common.cons_anim(['bg_hatch_0'], 23, TEX_ENEMY_SUBBOSS);
        this._anim_hatch_closed_to_cannon = Common.cons_nonrepeating_anim(
            [
                'bg_hatch_0',
                'bg_hatch_1',
                'bg_hatch_cannon_0',
                'bg_hatch_cannon_1',
                'bg_hatch_cannon_2',
                'bg_hatch_cannon_default'
            ],
            0.1,
            TEX_ENEMY_SUBBOSS
        );
        this._anim_hatch_cannon_to_closed = Common.cons_nonrepeating_anim(
            [
                'bg_hatch_cannon_default',
                'bg_hatch_cannon_2',
                'bg_hatch_cannon_1',
                'bg_hatch_cannon_0',
                'bg_hatch_1',
                'bg_hatch_0'
            ],
            0.1,
            TEX_ENEMY_SUBBOSS
        );
        this._anim_hatch_closed_to_open = Common.cons_nonrepeating_anim(
            ['bg_hatch_0', 'bg_hatch_1', ''],
            0.1,
            TEX_ENEMY_SUBBOSS
        );
    }

    anim_hatch_closed() {
        this.hatch.stopAllActions();
        this.hatch.runAction(this._anim_hatch_closed);
    }

    anim_hatch_closed_to_cannon() {
        this.hatch.stopAllActions();
        this.hatch.runAction(this._anim_hatch_closed_to_cannon);
    }

    anim_hatch_cannon_to_closed() {
        this.hatch.stopAllActions();
        this.hatch.runAction(this._anim_hatch_cannon_to_closed);
    }

    anim_hatch_closed_to_open() {
        this.hatch.stopAllActions();
        this.hatch.runAction(this._anim_hatch_closed_to_open);
    }

    explosion_at_nozzle() {
        if (this.parent instanceof Lab2BGLayerSet) {
            this.parent.explosion_at(this.hatch.convertToWorldSpace(NOZZLE_OFFSET));
        }
    }

    launch_rocket() {
        if (this.parent instanceof Lab2BGLayerSet) {
            this.parent.launch_rocket();
        }
    }

    splash_tick(dir, offset) {
        if (this.parent instanceof Lab2BGLayerSet) {
            this.parent.splash_tick(dir, offset);
        }
    }
}

export class Lab2BGLayerSet extends BGLayerSet {
    constructor() {
        super();
        this.bg_objects = [];
        this.tankers = null;
        this.tankersfront = null;
        this.docks = null;
        this.tankers_theta = 0;

        this.sky = null;
        this.clouds = null;

        this.particles = [];
        this.particles_tba = [];
        this.tankersfront_particles_tba = [];
        this.behindwater_particles_tba = [];
        this.tankersfront_particleholder = null;
        this.behindwater_particleholder = null;
        this.particleholder = null;
        this.current_state = Lab2BGLayerSetState_Normal;

        this.subboss = null;
    }

    static cons() {
        return Lab2BGLayerSet.node().cons();
    }

    cons() {
        this.bg_objects = [];

        this.sky = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG2_SKY), 0, 0);
        Common.scale_to_fit_screen_y(this.sky);
        this.bg_objects.push(this.sky);

        this.clouds = CloudGenerator.cons().set_speedmult(0.3).set_generate_speed(140);
        this.bg_objects.push(this.clouds);

        const window_wall = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_LAB2_WINDOWWALL), 0.01, 0);
        Common.scale_to_fit_screen_y(window_wall);
        this.bg_objects.push(window_wall);

        const backwater = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_LAB2_WATER_BACK), 0.06, 0);

        this.subboss = SubBossBGObject.cons_anchor(backwater);
        this.bg_objects.push(this.subboss);

        this.bg_objects.push(backwater);
        this.tankers = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_LAB2_TANKER_BACK), 0.08, 0.0125);
        this.bg_objects.push(this.tankers);

        this.docks = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_LAB2_DOCKS), 0.08, 0.02);
        this.bg_objects.push(this.docks);

        this.tankersfront = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_LAB2_TANKER_FRONT), 0.08, 0.02);
        this.bg_objects.push(this.tankersfront);
        this.bg_objects.push(BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_LAB2_WATER_FRONT), 0.1, 0.02));

        this.particles = [];
        this.particles_tba = [];
        this.tankersfront_particles_tba = [];
        this.behindwater_particles_tba = [];
        this.tankersfront_particleholder = CCSprite.node();
        this.behindwater_particleholder = CCSprite.node();

        this.tankersfront.addChild(this.tankersfront_particleholder);
        this.tankersfront_particleholder.setScale(1 / CC_CONTENT_SCALE_FACTOR());

        for (let i = 0; i < this.bg_objects.length; i++) {
            const o = this.bg_objects[i];
            if (o === backwater) {
                this.addChild(this.behindwater_particleholder);
            }
            this.addChild(o);
        }

        this.particleholder = CCSprite.node();
        this.addChild(this.particleholder);

        this.current_state = Lab2BGLayerSetState_Normal;

        return this;
    }

    explosion_at(pt) {
        for (let i = 0; i < 10; i++) {
            const r = (i / 5.0) * Math.PI;
            const dvx = Math.cos(r) * 3 + float_random(-1, 1);
            const dvy = Math.sin(r) * 3 + float_random(-1, 1);
            this.add_particle(
                RocketExplodeParticle.cons_x(pt.x, pt.y, dvx, dvy)
                    .set_color(ccc3(255, 200, 22))
                    .set_scale(float_random(0.3, 0.6))
            );
        }
    }

    launch_rocket() {
        const spot = CGPointAdd(this.subboss.position, ccp(0, 45));
        this.add_particle(BGSubBossRocketParticle.cons_pt(spot));

        for (let i = 0; i < 8; i++) {
            this.add_particle(
                StreamParticle.cons_x(
                    spot.x,
                    spot.y - 7.5,
                    float_random(-3, 3) + (i % 2 === 0 ? -3 : 5),
                    float_random(-1, 1)
                )
                    .set_scale(float_random(0.3, 0.9))
                    .set_ctmax(15)
            );
        }
    }

    splash_tick(dir, offset) {
        const spot = CGPointAdd(this.subboss.position, offset);
        const sp = StreamParticle.cons_x(spot.x, spot.y, dir.x, dir.y)
            .set_scale(float_random(0.4, 1.3))
            .set_ctmax(16)
            .set_gravity(ccp(0, float_random(-2, -1)));
        sp.setColor(ccc3(200, 220, 250));
        sp.set_final_color(
            ccc3(120 + int_random(0, 40), 170 + int_random(0, 20), 220 + int_random(0, 30))
        );
        this.add_particle_behind_water(sp);
    }

    get_subboss_bgobject() {
        return this.subboss;
    }

    update(g, curx, cury) {
        this.update_particles();
        this.push_added_particles();

        if (this.current_state === Lab2BGLayerSetState_Normal) {
            this.tankers.setVisible(true);
            this.docks.setVisible(true);
            this.tankersfront.setVisible(true);

            for (let i = 0; i < this.bg_objects.length; i++) {
                this.bg_objects[i].update_posx(curx, cury);
            }
            this.tankers_theta += 0.03 * Common.get_dt_Scale();
            this.tankers.setPosition(CGPointAdd(ccp(0, Math.sin(this.tankers_theta) * 2), this.tankers.position));
            this.tankersfront.setPosition(
                CGPointAdd(ccp(0, Math.cos(this.tankers_theta) * 2), this.tankersfront.position)
            );
        } else if (this.current_state === Lab2BGLayerSetState_Sinking) {
            this.tankers.setVisible(true);
            this.docks.setVisible(true);
            this.tankersfront.setVisible(true);

            explosion_ct -= Common.get_dt_Scale();
            if (explosion_ct <= 0) {
                const p = ExplosionParticle.cons_x(float_random(0, 600), float_random(0, 350));
                this.add_tankersfront_particle(p);
                AudioManager.playsfx(SFX_EXPLOSION);
                explosion_ct = 13;
                if (g && typeof g.shake_for === 'function') {
                    g.shake_for(13, 4);
                }
            }

            for (let i = 0; i < this.bg_objects.length; i++) {
                const o = this.bg_objects[i];
                if (o === this.tankers || o === this.docks || o === this.tankersfront) {
                    const prevy = o.position.y;
                    o.update_posx(curx, cury);
                    o.setPosition(ccp(o.position.x, prevy - 1.5 * Common.get_dt_Scale()));
                    if (o === this.docks && o.position.y <= -350) {
                        this.current_state = Lab2BGLayerSetState_Sunk;
                    }
                } else {
                    o.update_posx(curx, cury);
                }
            }
        } else if (this.current_state === Lab2BGLayerSetState_Sunk) {
            this.tankers.setVisible(false);
            this.docks.setVisible(false);
            this.tankersfront.setVisible(false);
            for (let i = 0; i < this.bg_objects.length; i++) {
                this.bg_objects[i].update_posx(curx, cury);
            }
        }
    }

    add_particle(p) {
        this.particles_tba.push(p);
    }

    add_particle_behind_water(p) {
        this.behindwater_particles_tba.push(p);
    }

    add_tankersfront_particle(p) {
        this.tankersfront_particles_tba.push(p);
    }

    push_added_particles() {
        for (let i = 0; i < this.particles_tba.length; i++) {
            const p = this.particles_tba[i];
            this.particles.push(p);
            this.particleholder.addChild(p, p.get_render_ord());
        }
        for (let i = 0; i < this.tankersfront_particles_tba.length; i++) {
            const p = this.tankersfront_particles_tba[i];
            this.particles.push(p);
            this.tankersfront_particleholder.addChild(p, p.get_render_ord());
        }
        for (let i = 0; i < this.behindwater_particles_tba.length; i++) {
            const p = this.behindwater_particles_tba[i];
            this.particles.push(p);
            this.behindwater_particleholder.addChild(p, p.get_render_ord());
        }
        this.particles_tba.length = 0;
        this.tankersfront_particles_tba.length = 0;
        this.behindwater_particles_tba.length = 0;
    }

    remove_all_particles() {
        if (this.particles.length !== 0) {
            for (let i = 0; i < this.particles.length; i++) {
                const p = this.particles[i];
                if (p.parent) {
                    p.parent.removeChild(p, true);
                }
            }
            this.particles.length = 0;
        }
    }

    update_particles() {
        const toremove = [];
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            p.update(null);
            if (p.should_remove()) {
                if (p.parent) {
                    p.parent.removeChild(p, true);
                }
                toremove.push(p);
            }
        }
        for (let i = 0; i < toremove.length; i++) {
            const idx = this.particles.indexOf(toremove[i]);
            if (idx !== -1) this.particles.splice(idx, 1);
        }
    }

    do_sink_anim() {
        this.current_state = Lab2BGLayerSetState_Sinking;
        this.tankers_theta = 0;
    }

    reset() {
        this.remove_all_particles();
        this.current_state = Lab2BGLayerSetState_Normal;
        this.tankers.setPosition(CGPointZero);
        this.tankersfront.setPosition(CGPointZero);
        this.docks.setPosition(CGPointZero);
        this.subboss.setPosition(ccp(-Common.SCREEN().width, this.subboss.position.y));
        this.subboss.reset();
    }
}
