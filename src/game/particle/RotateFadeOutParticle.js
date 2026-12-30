import { Common } from '../../util/Common.js';
import { RENDER_FG_ISLAND_ORD } from '../island/Island.js';
import { Particle } from './Particle.js';

export class RotateFadeOutParticle extends Particle {
    constructor() {
        super();
        this._ct = 0;
        this._ctmax = 1;
        this._vr = 0;
    }

    static cons_tex(tex, rect) {
        return RotateFadeOutParticle.spriteWithTexture(tex, rect);
    }

    set_ctmax(ctmax) {
        this._ctmax = ctmax;
        this._ct = this._ctmax;
        return this;
    }

    set_vr(vr) {
        this._vr = vr;
        return this;
    }

    update(_g) {
        const pct = this._ct / this._ctmax;
        this._ct -= Common.get_dt_Scale();
        this.setOpacity(255 * pct);
        this.setRotation(this.rotation + this._vr * Common.get_dt_Scale());
    }

    should_remove() {
        return this._ct <= 0;
    }

    get_render_ord() {
        return RENDER_FG_ISLAND_ORD;
    }
}
