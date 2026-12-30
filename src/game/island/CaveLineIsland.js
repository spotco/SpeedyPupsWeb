import { ccp } from '../../cocos/index.js';
import { Resource, TEX_GROUND_CORNER_TEX_1, TEX_GROUND_TOP_1 } from '../../util/Resource.js';
import { LineIsland } from './LineIsland.js';

export class CaveLineIsland extends LineIsland {
    static cons_pt1(start, end, height, ndir, can_land) {
        const new_island = CaveLineIsland.node();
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

    get_tex_corner() {
        return Resource.get_tex(TEX_GROUND_CORNER_TEX_1);
    }

    get_tex_top() {
        return Resource.get_tex(TEX_GROUND_TOP_1);
    }
}
