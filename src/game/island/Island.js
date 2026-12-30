import { CCSprite, ccp } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';

export const RENDER_PLAYER_ON_FG_ORD = 9;
export const RENDER_ABOVE_FG_ORD = 8;
export const RENDER_FG_ISLAND_ORD = 7;
export const RENDER_PLAYER_ORD = 6;
export const RENDER_PLAYER_SHADOW_ORD = 5;
export const RENDER_BTWN_ISLAND_PLAYER = 4;
export const RENDER_ISLAND_ORD = 3;
export const RENDER_GAMEOBJ_ORD = 2;
export const RENDER_BEHIND_GAMEOBJ_ORD = 1;

const NO_VAL = -99999.0;

export class Island extends CCSprite {
    constructor() {
        super();
        this.startX = 0;
        this.startY = 0;
        this.endX = 0;
        this.endY = 0;
        this.fill_hei = 0;
        this.ndir = 1;
        this.t_min = 0;
        this.t_max = 0;
        this.next = null;
        this.prev = null;
        this.can_land = false;
    }

    static NO_VALUE() {
        return NO_VAL;
    }

    static link_islands(islands) {
        let ct = 0;
        for (let idx = 0; idx < islands.length; idx++) {
            const i = islands[idx];
            if (i.next !== null) {
                continue;
            }
            for (let jdx = 0; jdx < islands.length; jdx++) {
                const j = islands[jdx];
                if (Common.pt_fuzzy_eq(ccp(i.endX, i.endY), ccp(j.startX, j.startY))) {
                    i.next = j;
                    j.prev = i;
                    ct++;
                    break;
                }
            }
        }
        for (let idx = 0; idx < islands.length; idx++) {
            islands[idx].link_finish();
        }
        for (let idx = 0; idx < islands.length; idx++) {
            islands[idx].post_link_finish();
        }
        return ct;
    }

    post_link_finish() {}

    get_render_ord() {
        if (!this.can_land) {
            return RENDER_FG_ISLAND_ORD;
        }
        return RENDER_ISLAND_ORD;
    }

    get_height(pos) {
        if (pos < this.startX || pos > this.endX) {
            return Island.NO_VALUE();
        }
        return this.startY + (pos - this.startX) * ((this.endY - this.startY) / (this.endX - this.startX));
    }

    link_finish() {}

    check_should_render(_g) {}

    calc_normal_vec() {
        const line_vec = VecLib.cons_x(this.endX - this.startX, this.endY - this.startY, 0);
        let normal_vec = VecLib.cross(VecLib.Z_VEC(), line_vec);
        normal_vec = VecLib.normalize(normal_vec);
        normal_vec = VecLib.scale(normal_vec, this.ndir);
        return normal_vec;
    }

    get_normal_vecC() {
        return this.calc_normal_vec();
    }

    get_line_seg() {
        return Common.cons_line_seg_a(ccp(this.startX, this.startY), ccp(this.endX, this.endY));
    }

    get_tangent_vec() {
        return VecLib.normalized_x(this.endX - this.startX, this.endY - this.startY, 0);
    }

    get_t_given_position(position) {
        const dx = Math.pow(position.x - this.startX, 2);
        const dy = Math.pow(position.y - this.startY, 2);
        return Math.sqrt(dx + dy);
    }

    get_position_given_t(t) {
        if (t > this.t_max || t < this.t_min) {
            return ccp(Island.NO_VALUE(), Island.NO_VALUE());
        }
        const frac = t / this.t_max;
        let dir_vec = VecLib.cons_x(this.endX - this.startX, this.endY - this.startY, 0);
        dir_vec = VecLib.scale(dir_vec, frac);
        return ccp(this.startX + dir_vec.x, this.startY + dir_vec.y);
    }

    set_pt1(start, end) {
        this.startX = start.x;
        this.startY = start.y;
        this.endX = end.x;
        this.endY = end.y;
    }

    get_hitrect() {
        return Common.hitrect_cons_wh(0, 0, 0, 0);
    }

    cleanup_anims() {}

    repool() {}

    description() {
        return `[LineIsland(${this.startX},${this.startY})->(${this.endX},${this.endY})]`;
    }
}
