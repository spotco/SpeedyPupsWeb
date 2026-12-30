import { ccp } from '../../cocos/index.js';
import { CGPointAdd, float_random } from '../../util/Common.js';
import { Resource, TEX_DOG_ARMORED } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { RENDER_ABOVE_FG_ORD } from '../island/Island.js';
import { Particle } from './Particle.js';

const ARMOR_PARTS = ['particle_a', 'particle_b', 'particle_c', 'particle_d', 'particle_e'];

export class ArmorBreakEffect extends Particle {
    constructor() {
        super();
        this.vel = ccp(0, 0);
        this.ct = 0;
    }

    static cons_at(pos, g) {
        for (let i = 0; i < 5; i++) {
            g.add_particle(
                ArmorBreakEffect.cons_pos(pos, ccp(float_random(-10, 10), float_random(0, 14)), i)
            );
        }
    }

    static cons_pos(pos, v, i) {
        return ArmorBreakEffect.node().cons_pos(pos, v, i);
    }

    cons_pos(pos, v, i) {
        this.setTexture(Resource.get_tex(TEX_DOG_ARMORED));
        this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_DOG_ARMORED, ARMOR_PARTS[i]));
        this.vel = ccp(v.x, v.y);
        this.ct = 100;
        this.setPosition(pos);
        return this;
    }

    update(_g) {
        this.vel.y -= 0.5;
        this.setPosition(CGPointAdd(this.position, this.vel));
        this.ct--;
    }

    should_remove() {
        return this.ct <= 0;
    }

    get_render_ord() {
        return RENDER_ABOVE_FG_ORD;
    }
}
