import { ccp } from '../../cocos/index.js';
import {
    Resource,
    TEX_LAB_GROUND_CORNER,
    TEX_LAB_GROUND_TOP_EDGE,
    TEX_LAB_GROUND_TOP,
    TEX_LAB_GROUND_1
} from '../../util/Resource.js';
import { LineIsland } from './LineIsland.js';

export class LabLineIsland extends LineIsland {
    constructor() {
        super();
        this.shift_mainfill = false;
    }

    static cons_pt1(start, end, height, ndir, can_land) {
        const new_island = LabLineIsland.node();
        new_island.fill_hei = height;
        new_island.ndir = ndir;
        new_island.set_pt1(start, end);
        new_island.calc_init();
        new_island.setAnchorPoint(ccp(0, 0));
        new_island.setPosition(ccp(new_island.startX, new_island.startY));
        new_island.can_land = can_land;
        new_island.cons_tex();
        new_island.cons_top();
        return new_island;
    }

    get_corner_fill_color() {
        return Resource.get_tex(TEX_LAB_GROUND_CORNER);
    }

    get_tex_corner() {
        return Resource.get_tex(TEX_LAB_GROUND_TOP_EDGE);
    }

    get_tex_top() {
        return Resource.get_tex(TEX_LAB_GROUND_TOP);
    }

    get_tex_fill() {
        return Resource.get_tex(TEX_LAB_GROUND_1);
    }
}
