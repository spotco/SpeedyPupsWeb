import { ccp, ccc3 } from '../../cocos/index.js';
import { float_random } from '../../util/Common.js';
import { Resource, TEX_PARTICLES } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { StreamParticle } from './StreamParticle.js';

export class FloatingSweatParticle extends StreamParticle {
    static cons_x(x, y, vx, vy) {
        const p = FloatingSweatParticle.spriteWithTexture(
            Resource.get_tex(TEX_PARTICLES),
            FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle')
        );
        p.setPosition(ccp(x, y));
        p.cons_vx(vx, vy);
        return p;
    }

    cons_vx(tvx, tvy) {
        this.vx = tvx;
        this.vy = tvy;
        this.csf_setScale(float_random(0.5, 0.9));
        this.ct = 20;
        this.setColor(ccc3(255, 255, 255));
    }

    update(g) {
        super.update(g);
        this.vy--;
    }
}
