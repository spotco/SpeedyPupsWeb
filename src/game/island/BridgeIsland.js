import { ccp } from '../../cocos/index.js';
import { Common, fccp } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_BRIDGE_EDGE, TEX_BRIDGE_SECTION } from '../../util/Resource.js';
import { Island, RENDER_BTWN_ISLAND_PLAYER } from './Island.js';
import { LineIsland } from './LineIsland.js';

const GL_LINEAR = 0x2601;
const GL_REPEAT = 0x2901;
const GL_CLAMP_TO_EDGE = 0x812F;

export class BridgeIsland extends Island {
    constructor() {
        super();
        this.left = null;
        this.right = null;
        this.center = null;
    }

    static cons_pt1(start, end, height, ndir, can_land) {
        const new_island = BridgeIsland.node();
        new_island.fill_hei = height;
        new_island.ndir = ndir;
        new_island.set_pt1(start, end);
        new_island.calc_init();
        new_island.setAnchorPoint(ccp(0, 0));
        new_island.setPosition(ccp(new_island.startX, new_island.startY));
        new_island.can_land = can_land;
        new_island.cons_tex();
        return new_island;
    }

    get_render_ord() {
        return RENDER_BTWN_ISLAND_PLAYER;
    }

    calc_init() {
        this.t_min = 0;
        this.t_max = Math.sqrt(Math.pow(this.endX - this.startX, 2) + Math.pow(this.endY - this.startY, 2));
    }

    cons_tex() {
        const BEDGE_WID = 16;
        const BEDGE_HEI = 32;

        const BCENTER_WID = 32;
        const BCENTER_HEI = 48;

        const p2off = ccp(this.endX - this.startX, this.endY - this.startY);
        let linedir = VecLib.cons_x(p2off.x, p2off.y, 0);
        linedir = VecLib.normalize(linedir);

        let linenormal = VecLib.cross(linedir, VecLib.Z_VEC());
        linenormal = VecLib.normalize(linenormal);

        /*
         23 --23---23

         01   01   01
         */
        linedir = VecLib.scale(linedir, -BEDGE_WID);
        linenormal = VecLib.scale(linenormal, BEDGE_HEI);
        this.left = Common.neu_cons_render_obj(Resource.get_tex(TEX_BRIDGE_EDGE), 4);
        this.left.tri_pts[0] = fccp(linedir.x, linenormal.y);
        this.left.tri_pts[1] = fccp(0, linenormal.y);
        this.left.tri_pts[2] = fccp(linedir.x, 0);
        this.left.tri_pts[3] = fccp(0, 0);

        this.left.tex_pts[0] = fccp(0, 0);
        this.left.tex_pts[1] = fccp(1, 0);
        this.left.tex_pts[2] = fccp(0, 1);
        this.left.tex_pts[3] = fccp(1, 1);

        linedir = VecLib.normalize(linedir);
        linedir = VecLib.scale(linedir, -BEDGE_WID);
        this.right = Common.neu_cons_render_obj(Resource.get_tex(TEX_BRIDGE_EDGE), 4);
        this.right.tri_pts[1] = fccp(p2off.x + linedir.x, p2off.y + linenormal.y);
        this.right.tri_pts[0] = fccp(p2off.x, p2off.y + linenormal.y);
        this.right.tri_pts[3] = fccp(p2off.x + linedir.x, p2off.y);
        this.right.tri_pts[2] = fccp(p2off.x, p2off.y);

        this.right.tex_pts[1] = fccp(0, 0);
        this.right.tex_pts[0] = fccp(1, 0);
        this.right.tex_pts[3] = fccp(0, 1);
        this.right.tex_pts[2] = fccp(1, 1);

        linedir = VecLib.normalize(linedir);
        linedir = VecLib.scale(linedir, 2);
        for (let i = 0; i < 4; i++) {
            this.right.tri_pts[i].x -= linedir.x;
            this.right.tri_pts[i].y -= linedir.y;
            this.left.tri_pts[i].x += linedir.x;
            this.left.tri_pts[i].y += linedir.y;
        }

        linedir = VecLib.cons_x(p2off.x, p2off.y, 0);
        linenormal = VecLib.cross(linedir, VecLib.Z_VEC());
        linenormal = VecLib.normalize(linenormal);
        linenormal = VecLib.scale(linenormal, BCENTER_HEI);

        const sectionTex = Resource.get_tex(TEX_BRIDGE_SECTION);
        if (sectionTex && typeof sectionTex.setTexParameters === 'function') {
            sectionTex.setTexParameters({
                minFilter: GL_LINEAR,
                magFilter: GL_LINEAR,
                wrapS: GL_REPEAT,
                wrapT: GL_CLAMP_TO_EDGE
            });
        }
        this.center = Common.neu_cons_render_obj(sectionTex, 4);
        this.center.tri_pts[0] = fccp(linenormal.x, linenormal.y);
        this.center.tri_pts[1] = fccp(linedir.x + linenormal.x, linedir.y + linenormal.y);
        this.center.tri_pts[2] = fccp(0, 0);
        this.center.tri_pts[3] = fccp(linedir.x, linedir.y);

        linenormal = VecLib.normalize(linenormal);
        linenormal = VecLib.scale(linenormal, -10);
        for (let i = 0; i < 4; i++) {
            this.center.tri_pts[i].x += linenormal.x;
            this.center.tri_pts[i].y += linenormal.y;
        }

        let reps = VecLib.length(linedir) / BCENTER_WID;
        reps = Math.floor(reps);

        this.center.tex_pts[2] = fccp(0, 0);
        this.center.tex_pts[3] = fccp(reps, 0);
        this.center.tex_pts[0] = fccp(0, 1);
        this.center.tex_pts[1] = fccp(reps, 1);
    }

    link_finish() {
        if (this.next !== null && this.next instanceof LineIsland) {
            this.next.force_draw_leftline = true;
        }
    }

    draw(renderer, worldMatrix) {
        super.draw(renderer, worldMatrix);
        Common.draw_renderobj(this.left, 4);
        Common.draw_renderobj(this.right, 4);
        Common.draw_renderobj(this.center, 4);
    }
}
