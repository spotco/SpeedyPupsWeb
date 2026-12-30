import { CCSpriteFrame, ccp, ccc3 } from '../../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { ObjectPool } from '../../util/ObjectPool.js';
import { Resource, TEX_PARTICLES } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_FIREWORKS } from '../../util/AudioManager.js';
import { RENDER_BEHIND_GAMEOBJ_ORD } from '../island/Island.js';
import { Particle } from './Particle.js';

const SUBCT = 25.0;
const FWGFCT = 60.0;

let _time_since_last_sfx_play = 0;

export class SubFireworksParticleA extends Particle {
    constructor() {
        super();
        this.ct = 0;
    }

    is_batched_sprite() {
        return true;
    }

    get_batch_sprite_tex_key() {
        return TEX_PARTICLES;
    }

    static cons_x(x, y, vx, vy) {
        const p = ObjectPool.depool(SubFireworksParticleA);
        p.setDisplayFrame(
            CCSpriteFrame.frameWithTexture(
                Resource.get_tex(TEX_PARTICLES),
                FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle')
            )
        );
        p.setPosition(ccp(x, y));
        p.cons_vx(vx, vy);
        return p;
    }

    repool() {
        if (this.constructor === SubFireworksParticleA) {
            ObjectPool.repool(this, SubFireworksParticleA);
        }
    }

    cons_vx(tvx, tvy) {
        this.vx = tvx;
        this.vy = tvy;
        this.ct = SUBCT;
        this.setColor(ccc3(251, 232, 52));
        this.csf_setScale(float_random(0.2, 0.7));
        this.setOpacity(255);
    }

    update(_g) {
        this.setPosition(ccp(this.position.x + this.vx, this.position.y + this.vy));
        this.ct--;
        this.setOpacity(Math.trunc((this.ct / SUBCT) * 255));
        const pct = this.ct / SUBCT;
        this.setColor(Common.color_from(ccc3(251, 245, 52), ccc3(255, 156, 0), 1 - pct));
    }

    should_remove() {
        return this.ct <= 0;
    }
}

export class FireworksParticleA extends Particle {
    constructor() {
        super();
        this.ct = 0;
    }

    is_batched_sprite() {
        return true;
    }

    get_batch_sprite_tex_key() {
        return TEX_PARTICLES;
    }

    static cons_x(x, y, vx, vy, ct) {
        const p = ObjectPool.depool(FireworksParticleA);
        p.setDisplayFrame(
            CCSpriteFrame.frameWithTexture(
                Resource.get_tex(TEX_PARTICLES),
                FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle')
            )
        );
        p.setPosition(ccp(x, y));
        p.cons_vx(vx, vy, ct);
        return p;
    }

    repool() {
        if (this.constructor === FireworksParticleA) {
            ObjectPool.repool(this, FireworksParticleA);
        }
    }

    cons_vx(tvx, tvy, tct) {
        this.vx = tvx;
        this.vy = tvy;
        this.ct = tct;
        this.setColor(ccc3(251, 245, 52));
        this.setOpacity(255);
    }

    update(g) {
        this.setPosition(ccp(this.position.x + this.vx, this.position.y + this.vy));
        this.ct--;
        if (_time_since_last_sfx_play > 0) {
            _time_since_last_sfx_play--;
        }

        if (this.ct === 0) {
            if (_time_since_last_sfx_play <= 0) {
                AudioManager.playsfx(SFX_FIREWORKS);
                _time_since_last_sfx_play = 10;
            }
            const step = (Math.PI * 2) / 14;
            for (let i = 0; i < Math.PI * 2; i += step) {
                g.add_particle(
                    SubFireworksParticleA.cons_x(
                        this.position.x,
                        this.position.y,
                        Math.cos(i + float_random(-0.2, 0.2)) * 6,
                        Math.sin(i + float_random(-0.2, 0.2)) * 6
                    )
                );
                g.add_particle(
                    SubFireworksParticleA.cons_x(
                        this.position.x,
                        this.position.y,
                        Math.cos(i + float_random(-0.2, 0.2)) * 4,
                        Math.sin(i + float_random(-0.2, 0.2)) * 4
                    )
                );
                g.add_particle(
                    SubFireworksParticleA.cons_x(
                        this.position.x,
                        this.position.y,
                        Math.cos(i + float_random(-0.2, 0.2)) * 2,
                        Math.sin(i + float_random(-0.2, 0.2)) * 2
                    )
                );
                g.add_particle(
                    SubFireworksParticleA.cons_x(
                        this.position.x,
                        this.position.y,
                        Math.cos(i + float_random(-0.2, 0.2)) * 0.5,
                        Math.sin(i + float_random(-0.2, 0.2)) * 0.5
                    )
                );
            }
        }
    }

    should_remove() {
        return this.ct <= 0;
    }

    get_render_ord() {
        return RENDER_BEHIND_GAMEOBJ_ORD;
    }
}

export class FireworksGroundFlower extends Particle {
    constructor() {
        super();
        this.ct = 0;
        this.vel = ccp(0, 0);
        this.acel = ccp(0, 0);
    }

    static cons_pt(pt) {
        const p = FireworksGroundFlower.spriteWithTexture(
            Resource.get_tex(TEX_PARTICLES),
            FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle')
        );
        return p.cons_pt(pt);
    }

    cons_pt(pt) {
        this.ct = FWGFCT;
        this.vel = ccp(float_random(-0.5, 0.5), float_random(9, 10));
        this.acel = ccp(float_random(-0.1, 0.1), float_random(-0.2, -0.1));
        this.csf_setScale(float_random(0.4, 0.9));
        this.csf_setScaleY(this.scaleY * 1.25);
        this.setColor(Common.color_from(ccc3(251, 232, 52), ccc3(255, 156, 0), 1 - this.ct / FWGFCT));
        this.setPosition(CGPointAdd(pt, ccp(float_random(-5, 5), 0)));
        return this;
    }

    update(_g) {
        this.ct--;
        this.setPosition(CGPointAdd(this.position, this.vel));
        this.setColor(Common.color_from(ccc3(251, 232, 52), ccc3(255, 156, 0), 1 - this.ct / FWGFCT));
        this.setOpacity(
            this.ct > 10 ? 150 + 105 * (this.ct / FWGFCT) : 171 * (this.ct / 10.0)
        );
        this.setRotation(VecLib.get_rotation(VecLib.cons_x(this.vel.x, this.vel.y, 0), -90));
        this.vel = CGPointAdd(this.vel, this.acel);
    }

    get_render_ord() {
        return RENDER_BEHIND_GAMEOBJ_ORD;
    }

    should_remove() {
        return this.ct <= 0;
    }
}
