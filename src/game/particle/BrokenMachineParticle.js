import { ccp } from '../../cocos/index.js';
import { float_random } from '../../util/Common.js';
import {
    Resource,
    TEX_ROBOT_PARTICLE,
    TEX_ENEMY_COPTER,
    TEX_ENEMY_SUBBOSS,
    TEX_ENEMY_ROBOTBOSS
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { RENDER_FG_ISLAND_ORD } from '../island/Island.js';
import { BreakableWallRockParticle } from './BreakableWallRockParticle.js';

export class BrokenMachineParticle extends BreakableWallRockParticle {
    static cons_x(x, y, vx, vy) {
        const p = BrokenMachineParticle.spriteWithTexture(Resource.get_tex(TEX_ROBOT_PARTICLE));
        p.setPosition(ccp(x, y));
        p.cons_vx(vx, vy);
        p.csf_setScale(float_random(0.2, 0.5));
        return p;
    }

    get_render_ord() {
        return RENDER_FG_ISLAND_ORD;
    }
}

export class BrokenCopterMachineParticle extends BreakableWallRockParticle {
    static cons_x(x, y, vx, vy, pimg) {
        const p = BrokenCopterMachineParticle.spriteWithTexture(
            Resource.get_tex(TEX_ENEMY_COPTER),
            FileCache.get_cgrect_from_plist(TEX_ENEMY_COPTER, `particle_${pimg}`)
        );
        p.setPosition(ccp(x, y));
        p.cons_vx(vx, vy);
        return p;
    }

    static cons_sub_x(x, y, vx, vy, pimg) {
        const p = BrokenCopterMachineParticle.spriteWithTexture(
            Resource.get_tex(TEX_ENEMY_SUBBOSS),
            FileCache.get_cgrect_from_plist(TEX_ENEMY_SUBBOSS, `particle_${pimg % 5}`)
        );
        p.setPosition(ccp(x, y));
        p.cons_vx(vx, vy);
        return p;
    }

    static cons_robot_x(x, y, vx, vy, pimg) {
        const p = BrokenCopterMachineParticle.spriteWithTexture(
            Resource.get_tex(TEX_ENEMY_ROBOTBOSS),
            FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOTBOSS, `particle_${pimg % 5}`)
        );
        p.setPosition(ccp(x, y));
        p.cons_vx(vx, vy);
        return p;
    }

    get_render_ord() {
        return RENDER_FG_ISLAND_ORD;
    }
}
