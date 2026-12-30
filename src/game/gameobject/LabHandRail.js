import { Common, fccp } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_LAB_HANDRAIL } from '../../util/Resource.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { GameObject } from './GameObject.js';

export class LabHandRail extends GameObject {
    constructor() {
        super();
        this.center = null;
        this.dir_vec = VecLib.cons_x(0, 0, 0);
    }

    static cons_pt1(pt1, pt2) {
        return LabHandRail.node().cons_pt1(pt1, pt2);
    }

    cons_pt1(pt1, pt2) {
        const tex = Resource.get_tex(TEX_LAB_HANDRAIL);
        this.setPosition(pt1);
        this.setScale(1);
        this.dir_vec = VecLib.cons_x(pt2.x - pt1.x, pt2.y - pt1.y, 0);

        let normal = VecLib.cross(VecLib.Z_VEC(), this.dir_vec);
        normal = VecLib.normalize(normal);
        normal = VecLib.scale(normal, tex.pixelsHigh || 1);

        this.center = Common.neu_cons_render_obj(tex, 4);

        /*
              3--2
              |  | normal /\
         (0,0)1--0 dir_vec ->
        */
        this.center.tri_pts[0] = fccp(this.dir_vec.x, this.dir_vec.y);
        this.center.tri_pts[1] = fccp(0, 0);
        this.center.tri_pts[2] = fccp(this.dir_vec.x + normal.x, this.dir_vec.y + normal.y);
        this.center.tri_pts[3] = fccp(normal.x, normal.y);

        const len = VecLib.length(this.dir_vec);
        const pw = tex.pixelsWide || 1;
        this.center.tex_pts[3] = fccp(len / pw, 0);
        this.center.tex_pts[2] = fccp(0, 0);
        this.center.tex_pts[1] = fccp(len / pw, 0.95);
        this.center.tex_pts[0] = fccp(0, 0.95);

        this.active = true;

        return this;
    }

    draw(renderer, worldMatrix) {
        if (!this.do_render) return;
        super.draw(renderer, worldMatrix);
        Common.draw_renderobj(this.center, 4);
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_FG_ISLAND_ORD();
    }

    get_hit_rect() {
        const normal_vec = VecLib.scale(
            VecLib.normalize(VecLib.cross(VecLib.Z_VEC(), this.dir_vec)),
            VecLib.length(this.dir_vec)
        );
        const px = this.position.x;
        const py = this.position.y;
        const xmin = Math.min(
            px,
            px + normal_vec.x,
            px + this.dir_vec.x,
            px + normal_vec.x + this.dir_vec.x
        );
        const xmax = Math.max(
            px,
            px + normal_vec.x,
            px + this.dir_vec.x,
            px + normal_vec.x + this.dir_vec.x
        );
        const ymin = Math.min(
            py,
            py + normal_vec.y,
            py + this.dir_vec.y,
            py + normal_vec.y + this.dir_vec.y
        );
        const ymax = Math.max(
            py,
            py + normal_vec.y,
            py + this.dir_vec.y,
            py + normal_vec.y + this.dir_vec.y
        );
        return Common.hitrect_cons_x1(xmin, ymin, xmax, ymax);
    }
}
