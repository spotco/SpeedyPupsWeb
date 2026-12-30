import { ccp } from '../../cocos/index.js';
import { float_random } from '../../util/Common.js';
import {
    Resource,
    TEX_CAVE_ROCKPARTICLE,
    TEX_LAB_ROCK_PARTICLE,
    TEX_PARTICLES
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { RENDER_FG_ISLAND_ORD } from '../island/Island.js';
import { Particle } from './Particle.js';

const BreakableWallRockParticle_CT_DEFAULT = 50.0;

export class BreakableWallRockParticle extends Particle {
    constructor() {
        super();
        this.ct = 0;
        this.gravity = 0.3;
    }

    static cons_x(x, y, vx, vy) {
        const p = BreakableWallRockParticle.spriteWithTexture(Resource.get_tex(TEX_CAVE_ROCKPARTICLE));
        p.setPosition(ccp(x, y));
        p.cons_vx(vx, vy);
        return p;
    }

    static cons_lab_x(x, y, vx, vy) {
        const p = BreakableWallRockParticle.spriteWithTexture(Resource.get_tex(TEX_LAB_ROCK_PARTICLE));
        p.setPosition(ccp(x, y));
        p.cons_vx(vx, vy);
        return p;
    }

    static cons_spike_x(x, y, vx, vy) {
        const p = BreakableWallRockParticle.spriteWithTexture(
            Resource.get_tex(TEX_PARTICLES),
            FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'spike_particle')
        );
        p.setPosition(ccp(x, y));
        p.cons_vx(vx, vy);
        return p;
    }

    cons_vx(tvx, tvy) {
        this.vx = tvx;
        this.vy = tvy;
        this.csf_setScale(float_random(0.5, 1.5));
        this.setRotation(float_random(-180, 180));
        this.ct = Math.trunc(BreakableWallRockParticle_CT_DEFAULT);
        this.gravity = 0.3;
    }

    cons() {
        this.vx = float_random(-2, -4);
        this.vy = float_random(0, 2);
        this.csf_setScale(float_random(0.5, 2));
        this.ct = Math.trunc(BreakableWallRockParticle_CT_DEFAULT);
        this.gravity = 0.3;
    }

    update(_g) {
        this.setPosition(ccp(this.position.x + this.vx, this.position.y + this.vy));
        this.setOpacity(Math.trunc((this.ct / BreakableWallRockParticle_CT_DEFAULT) * 255));
        this.vy -= this.gravity;
        this.ct--;
    }

    get_render_ord() {
        return RENDER_FG_ISLAND_ORD;
    }

    should_remove() {
        return this.ct <= 0;
    }

    set_gravity(f) {
        this.gravity = f;
        return this;
    }
}
