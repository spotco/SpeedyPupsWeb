import { Resource, TEX_LAB_BG } from '../../util/Resource.js';
import { CaveWall } from './CaveWall.js';

// deprecated, use FadeOutLabWall instead
export class LabWall extends CaveWall {
    static cons_x(x, y, width, height, g) {
        const n = LabWall.node();
        n.cons_x(x, y, width, height, g);
        return n;
    }

    get_tex(_g) {
        return Resource.get_tex(TEX_LAB_BG);
    }
}
