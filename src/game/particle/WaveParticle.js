import { CCSpriteFrame, ccp, ccc3 } from '../../cocos/index.js';
import { float_random, int_random } from '../../util/Common.js';
import { ObjectPool } from '../../util/ObjectPool.js';
import { Resource, TEX_PARTICLES } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { RENDER_FG_ISLAND_ORD } from '../island/Island.js';
import { Particle } from './Particle.js';

export class WaveParticle extends Particle {
    constructor() {
        super();
        this.theta = 0;
        this.baseline = 0;
        this.vtheta = 0;
        this.ct = 0;
    }

    is_batched_sprite() {
        return true;
    }

    get_batch_sprite_tex_key() {
        return TEX_PARTICLES;
    }

    static cons_x(x, y, vx, vtheta) {
        const p = ObjectPool.depool(WaveParticle);
        p.setDisplayFrame(
            CCSpriteFrame.frameWithTexture(
                Resource.get_tex(TEX_PARTICLES),
                FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle')
            )
        );
        p.setPosition(ccp(x, y));
        p.cons(vx, vtheta);
        return p;
    }

    repool() {
        if (this.constructor === WaveParticle) {
            ObjectPool.repool(this, WaveParticle);
        }
    }

    cons(tvx, tvtheta) {
        this.theta = 0;
        this.baseline = this.position.y;
        this.vtheta = tvtheta;
        this.vx = tvx;
        this.setColor(
            ccc3(
                197 + int_random(0, 20),
                225 + int_random(0, 25),
                128 + int_random(0, 20)
            )
        );
        this.csf_setScale(float_random(0.25, 1));
        this.ct = 800;
    }

    update(_g) {
        this.theta += this.vtheta;
        this.setPosition(ccp(this.position.x + this.vx, this.baseline + Math.sin(this.theta) * 30));
        this.setOpacity((this.ct / 800.0) * 255);
        this.ct--;
    }

    set_color(c) {
        this.setColor(c);
        return this;
    }

    should_remove() {
        return this.ct < 0;
    }

    get_render_ord() {
        return RENDER_FG_ISLAND_ORD;
    }
}
