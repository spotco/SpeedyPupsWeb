import { CSF_CCSprite, ccp } from '../../cocos/index.js';
import { Common, CGPointAdd } from '../../util/Common.js';
import { Resource, TEX_PARTICLES } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { RENDER_ABOVE_FG_ORD } from '../island/Island.js';
import { Particle } from './Particle.js';

export class OneUpParticle extends Particle {
    constructor() {
        super();
        this.ct = 0;
        this.ctmax = 0;
        this.vel = ccp(0, 1);
    }

    static cons_pt(pos) {
        const p = OneUpParticle.spriteWithTexture(
            Resource.get_tex(TEX_PARTICLES),
            FileCache.get_cgrect_from_plist(TEX_PARTICLES, '1up')
        );
        return p.cons_pt(pos);
    }

    cons_pt(pt) {
        this.setPosition(pt);
        this.ct = 30;
        this.ctmax = this.ct;
        this.csf_setScale(0.75);
        this.vel = ccp(0, 1);
        return this;
    }

    set_vel(_vel) {
        this.vel = ccp(_vel.x, _vel.y);
    }

    update(_g) {
        const dts = Common.get_dt_Scale();
        this.setPosition(CGPointAdd(this.position, ccp(this.vel.x * dts, this.vel.y * dts)));
        this.setOpacity(255 * (this.ct / this.ctmax));
        this.ct--;
    }

    should_remove() {
        return this.ct <= 0;
    }

    get_render_ord() {
        return RENDER_ABOVE_FG_ORD;
    }
}

export class OneUpUIAnimation extends CSF_CCSprite {
    constructor() {
        super();
        this.ct = 0;
        this.inner = null;
    }

    static cons_pt(pos) {
        return OneUpUIAnimation.node().cons_pt(pos);
    }

    cons_pt(pos) {
        this.inner = OneUpParticle.cons_pt(pos);
        this.addChild(this.inner);
        this.setScale(1);
        this.inner.csf_setScale(0.4);
        this.ct = 1;
        return this;
    }

    update() {
        if (this.inner) {
            this.inner.update(null);
            if (this.inner.should_remove()) {
                this.ct = 0;
            }
        }
    }

    repool() {}
}
