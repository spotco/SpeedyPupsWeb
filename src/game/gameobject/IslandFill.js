import { Common } from '../../util/Common.js';
import {
    Resource,
    TEX_GROUND_TEX_1,
    TEX_BG3_ISLAND_FILL,
    TEX_LAB_GROUND_1,
} from '../../util/Resource.js';
import { WorldNum_3 } from '../../user/FreeRunStartAtManager.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { CaveWall } from './CaveWall.js';

export class IslandFill extends CaveWall {
    constructor() {
        super();
        this.has_lazy_setrenderord = false;
    }

    static cons_x(x, y, width, height, g) {
        const n = IslandFill.node();
        n.active = true;
        n.cons_x(x, y, width, height, g);
        return n;
    }

    update(_player, g) {
        if (this.has_lazy_setrenderord) {
            return;
        }
        const hr = this.get_hit_rect();
        for (let idx = 0; idx < g.islands.length; idx++) {
            const i = g.islands[idx];
            if (!i.can_land && Common.hitrect_touch(hr, i.get_hitrect())) {
                if (this.parent) {
                    this.parent.reorderChild(
                        this,
                        GameRenderImplementation.GET_RENDER_ABOVE_FG_ORD()
                    );
                }
            }
        }
        this.has_lazy_setrenderord = true;
    }

    get_tex(g) {
        if (g && g.world_mode && g.world_mode.cur_world === WorldNum_3) {
            return Resource.get_tex(TEX_BG3_ISLAND_FILL);
        }
        return Resource.get_tex(TEX_GROUND_TEX_1);
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_BTWN_PLAYER_ISLAND();
    }
}

export class LabFill extends IslandFill {
    static cons_x(x, y, width, height, g) {
        const n = LabFill.node();
        n.active = true;
        n.cons_x(x, y, width, height, g);
        return n;
    }

    get_tex(_g) {
        return Resource.get_tex(TEX_LAB_GROUND_1);
    }
}
