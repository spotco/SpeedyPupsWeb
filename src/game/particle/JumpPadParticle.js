import { ccp, ccc3 } from '../../cocos/index.js';
import { float_random, int_random } from '../../util/Common.js';
import { Resource, TEX_PARTICLES } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { RENDER_ABOVE_FG_ORD } from '../island/Island.js';
import { StreamParticle } from './StreamParticle.js';

export class JumpPadParticle extends StreamParticle {
    static cons_x(x, y, vx, vy) {
        const p = JumpPadParticle.spriteWithTexture(
            Resource.get_tex(TEX_PARTICLES),
            FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle')
        );
        p.cons_vx(vx, vy);
        p.setPosition(ccp(x, y));
        return p;
    }

    cons_vx(lvx, lvy) {
        super.cons();
        this.vx = lvx;
        this.vy = lvy;
        this.set_color();
        this.csf_setScale(float_random(0.75, 1.75));
    }

    set_color() {
        this.setColor(
            ccc3(
                150 + int_random(0, 60),
                210 + int_random(0, 40),
                200 + int_random(0, 50)
            )
        );
    }
}

export class RocketLaunchParticle extends JumpPadParticle {
    constructor() {
        super();
        this.setRotation(float_random(-180, 180));
        this.csf_setScale(0.85);
    }

    static cons_x(x, y, vx, vy, scale = undefined) {
        const p = RocketLaunchParticle.spriteWithTexture(
            Resource.get_tex(TEX_PARTICLES),
            FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'smokecloud')
        );
        p.cons_vx(vx, vy);
        p.setPosition(ccp(x, y));
        if (scale !== undefined) {
            p.csf_setScale(scale);
        }
        return p;
    }

    get_render_ord() {
        return RENDER_ABOVE_FG_ORD;
    }

    set_color() {}

    cons_vx(lvx, lvy) {
        super.cons_vx(lvx, lvy);
        this.ct = 30;
    }

    update(g) {
        super.update(g);
        this.setRotation(this.rotation + 5);
    }

    set_scale(sc) {
        this.csf_setScale(sc);
        return this;
    }
}

export class RocketExplodeParticle extends JumpPadParticle {
    static cons_x(x, y, vx, vy, scale = undefined) {
        const p = RocketExplodeParticle.spriteWithTexture(
            Resource.get_tex(TEX_PARTICLES),
            FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle')
        );
        p.cons_vx(vx, vy);
        p.setPosition(ccp(x, y));
        if (scale !== undefined) {
            p.csf_setScale(scale);
        }
        return p;
    }

    get_render_ord() {
        return RENDER_ABOVE_FG_ORD;
    }

    cons_vx(lvx, lvy) {
        super.cons_vx(lvx, lvy);
        this.setColor(ccc3(255, 140, 0));
        this.ct = 20;
        this.csf_setScale(float_random(1, 1.85));
    }

    set_color(c) {
        if (c !== undefined) {
            this.setColor(c);
        } else {
            super.set_color();
        }
        return this;
    }

    set_scale(sc) {
        this.csf_setScale(sc);
        return this;
    }
}
