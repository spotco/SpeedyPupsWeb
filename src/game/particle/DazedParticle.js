import { ccp, ccc3 } from '../../cocos/index.js';
import { Resource, TEX_PARTICLES } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { RENDER_FG_ISLAND_ORD } from '../island/Island.js';
import { Particle } from './Particle.js';

export class DazedParticle extends Particle {
    constructor() {
        super();
        this.ct = 0;
        this.cx = 0;
        this.cy = 0;
        this.theta = 0;
        this.tar = null;
        this.tarsprite = null;
    }

    static cons_x(x, y, theta, time, t) {
        const p = DazedParticle.spriteWithTexture(
            Resource.get_tex(TEX_PARTICLES),
            FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle')
        );
        return p.cons_x(x, y, theta, time, t);
    }

    static cons_x_sprite(x, y, theta, time, t) {
        const p = DazedParticle.spriteWithTexture(
            Resource.get_tex(TEX_PARTICLES),
            FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle')
        );
        return p.cons_x_sprite(x, y, theta, time, t);
    }

    static cons_effect(g, tar, time) {
        if (tar && typeof tar.last_ndir === 'undefined' && typeof tar.current_island === 'undefined') {
            DazedParticle.cons_effect_sprite(g, tar, time);
            return;
        }
        const x = tar.position.x;
        const y = tar.position.y + 60 * (tar.current_island !== null && tar.current_island !== undefined ? tar.last_ndir : 1);

        g.add_particle(DazedParticle.cons_x(x, y, 0, time, tar));
        g.add_particle(DazedParticle.cons_x(x, y, Math.PI / 2, time, tar));
        g.add_particle(DazedParticle.cons_x(x, y, Math.PI, time, tar));
        g.add_particle(DazedParticle.cons_x(x, y, Math.PI * 1.5, time, tar));
        tar.current_swingvine = null;
    }

    static cons_effect_sprite(particlelayer, tar, time) {
        const x = tar.position.x;
        const y = tar.position.y + 60;

        particlelayer.add_particle(DazedParticle.cons_x_sprite(x, y, 0, time, tar));
        particlelayer.add_particle(DazedParticle.cons_x_sprite(x, y, Math.PI / 2, time, tar));
        particlelayer.add_particle(DazedParticle.cons_x_sprite(x, y, Math.PI, time, tar));
        particlelayer.add_particle(DazedParticle.cons_x_sprite(x, y, Math.PI * 1.5, time, tar));
    }

    cons_x_sprite(x, y, t, time, tracking) {
        this.setPosition(ccp(x, y));
        this.csf_setScale(0.3);
        this.setColor(ccc3(255, 255, 0));
        this.cx = x;
        this.cy = y;
        this.ct = time;
        this.theta = t;
        this.tar = null;
        this.tarsprite = tracking;
        return this;
    }

    cons_x(x, y, t, time, tracking) {
        this.setPosition(ccp(x, y));
        this.csf_setScale(0.6);
        this.setColor(ccc3(255, 255, 0));
        this.cx = x;
        this.cy = y;
        this.ct = time;
        this.theta = t;
        this.tar = tracking;
        this.tarsprite = null;
        return this;
    }

    update(_g) {
        this.ct--;
        this.theta += 0.2;

        if (this.tar !== null) {
            this.cx = this.tar.position.x;
            this.cy = this.tar.position.y + 60 * (this.tar.current_island !== null && this.tar.current_island !== undefined ? this.tar.last_ndir : 1);
            this.setPosition(ccp(Math.cos(this.theta) * 40 + this.cx, Math.sin(this.theta) * 10 + this.cy));
        } else if (this.tarsprite !== null) {
            this.cx = this.tarsprite.position.x;
            this.cy = this.tarsprite.position.y + 30;
            this.setPosition(ccp(Math.cos(this.theta) * 20 + this.cx, Math.sin(this.theta) * 5 + this.cy));
        }
    }

    should_remove() {
        return this.ct <= 0;
    }

    get_render_ord() {
        return RENDER_FG_ISLAND_ORD + 1;
    }
}
