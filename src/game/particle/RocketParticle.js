import { ccp, ccc3 } from '../../cocos/index.js';
import { float_random } from '../../util/Common.js';
import { Resource, TEX_PARTICLES } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { RENDER_FG_ISLAND_ORD } from '../island/Island.js';
import { StreamParticle } from './StreamParticle.js';

export class RocketParticle extends StreamParticle {
    static cons_x(x, y) {
        const p = RocketParticle.spriteWithTexture(
            Resource.get_tex(TEX_PARTICLES),
            FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle')
        );
        p.cons();
        p.setPosition(ccp(x, y));
        return p;
    }

    cons() {
        super.cons();
        this.vx = float_random(0, 0.1);
        this.vy = float_random(-2, 2);
        this.setColor(ccc3(255, 0, 0));
    }

    set_vel(vel) {
        this.vx = vel.x;
        this.vy = vel.y;
        return this;
    }

    update(g) {
        super.update(g);
        const pct_y = Math.trunc((this.ct / this.STREAMPARTICLE_CT_DEFAULT) * 200);
        this.setColor(ccc3(255, pct_y, 0));
    }

    get_render_ord() {
        return RENDER_FG_ISLAND_ORD;
    }
}
