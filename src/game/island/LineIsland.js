import { ccp, GLRenderObject, BatchDraw } from '../../cocos/index.js';
import { Common, fccp } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { ObjectPool } from '../../util/ObjectPool.js';
import {
    Resource,
    TEX_GROUND_TEX_1,
    TEX_GROUND_TOP_1,
    TEX_GROUND_CORNER_TEX_1,
    TEX_TOP_EDGE,
    TEX_ISLAND_BORDER,
    TEX_BG2_ISLAND_TOP_EDGE,
    TEX_BG2_ISLAND_TOP_FILL,
    TEX_BG2_ISLAND_CORNER,
    TEX_BG3_ISLAND_FILL,
    TEX_BG3_ISLAND_EDGE,
    TEX_BG3_TOP_FILL,
    TEX_BG3_ISLAND_CORNER
} from '../../util/Resource.js';
import { WorldNum_1, WorldNum_2, WorldNum_3 } from '../../user/FreeRunStartAtManager.js';
import { Island } from './Island.js';

const HEI = 56;
const OFFSET = -40;

const MVR_ROUNDED_CORNER_SCALE = 8;
const NORMAL_ROUNDED_CORNER_SCALE = 20;
const BORDER_LINE_WIDTH = 5;
const TL_DOWNOFFSET = 20;

const BOTTOM_BORDER_IGNORE_HEI = 200;

const GL_LINEAR = 0x2601;
const GL_CLAMP_TO_EDGE = 0x812F;

export class LineIsland extends Island {
    constructor() {
        super();
        this.do_draw = false;
        this.main_fill = new GLRenderObject();
        this.top_fill = new GLRenderObject();
        this.corner_fill = new GLRenderObject();
        this.tl_top_corner = new GLRenderObject();
        this.tr_top_corner = new GLRenderObject();
        this.bottom_line_fill = new GLRenderObject();
        this.corner_line_fill = new GLRenderObject();
        this.left_line_fill = new GLRenderObject();
        this.right_line_fill = new GLRenderObject();
        this.toppts_fill = new GLRenderObject();

        this.cache_hitrect = Common.hitrect_cons_x1(0, 0, 0, 0);
        this.has_gen_hitrect = false;
        this.has_transformed_renderpts = false;
        this.gameengine = null;

        this.tl = fccp(0, 0);
        this.bl = fccp(0, 0);
        this.tr = fccp(0, 0);
        this.br = fccp(0, 0);
        this.force_draw_leftline = false;
        this.force_draw_rightline = false;
    }

    static cons_pt1(start, end, height, ndir, can_land, g) {
        const new_island = ObjectPool.depool(LineIsland);
        new_island.reset_fields();
        new_island.set_gameengine(g);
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

    reset_fields() {
        this.has_gen_hitrect = false;
        this.has_transformed_renderpts = false;
        this.force_draw_leftline = false;
        this.force_draw_rightline = false;
        this.next = null;
        this.prev = null;
        this.can_land = false;
    }

    repool() {
        if (this.constructor === LineIsland) {
            this.gameengine = null;
            ObjectPool.repool(this, LineIsland);
        }
    }

    set_gameengine(g) {
        this.gameengine = g;
    }

    check_should_render(g) {
        if (Common.hitrect_touch(g.get_viewbox(), this.get_hitrect())) {
            this.do_draw = true;
            if (!this.visible) {
                this.setVisible(true);
            }
        } else {
            this.do_draw = false;
            if (this.visible) {
                this.setVisible(false);
            }
        }

        if (this.do_draw) {
            const ord = this.get_render_ord();
            if (this.top_fill.texture) {
                BatchDraw.add(this.top_fill, this.top_fill.texture.name, ord, 2);
            }
            if (this.main_fill.texture) {
                BatchDraw.add(this.main_fill, this.main_fill.texture.name, ord, 0);
            }

            if ((this.prev === null || this.force_draw_leftline) && this.left_line_fill.texture) {
                BatchDraw.add(this.left_line_fill, this.left_line_fill.texture.name, ord, 3);
            }

            if ((this.next === null || this.force_draw_rightline) && this.right_line_fill.texture) {
                BatchDraw.add(this.right_line_fill, this.right_line_fill.texture.name, ord, 4);
            }

            if (this.bottom_line_fill.isalloc === 1 && this.fill_hei <= BOTTOM_BORDER_IGNORE_HEI && this.bottom_line_fill.texture) {
                BatchDraw.add(this.bottom_line_fill, this.bottom_line_fill.texture.name, ord, 5);
            }

            if ((this.prev === null || this.force_draw_leftline) && this.tl_top_corner.texture) {
                BatchDraw.add(this.tl_top_corner, this.tl_top_corner.texture.name, ord, 6);
            }

            if ((this.next === null || this.force_draw_rightline) && this.tr_top_corner.texture) {
                BatchDraw.add(this.tr_top_corner, this.tr_top_corner.texture.name, ord, 7);
            }

            if (this.next !== null && !(this.force_draw_leftline || this.force_draw_rightline)) {
                if (this.corner_fill.texture) {
                    BatchDraw.add(this.corner_fill, this.corner_fill.texture.name, ord, 8);
                }
                if (this.toppts_fill.texture) {
                    BatchDraw.add(this.toppts_fill, this.toppts_fill.texture.name, ord, 9);
                }
                if (this.fill_hei <= BOTTOM_BORDER_IGNORE_HEI && this.corner_line_fill.texture) {
                    BatchDraw.add(this.corner_line_fill, this.corner_line_fill.texture.name, ord, 10);
                }
            }
        }
    }

    get_hitrect() {
        if (!this.has_gen_hitrect) {
            this.has_gen_hitrect = true;
            const pts = this.main_fill.tri_pts;
            let x_max = Math.trunc(pts[0].x);
            let x_min = Math.trunc(pts[0].x);
            let y_max = Math.trunc(pts[0].y);
            let y_min = Math.trunc(pts[0].y);
            for (let i = 0; i < 4; i++) {
                x_max = Math.max(pts[i].x, x_max);
                x_min = Math.min(pts[i].x, x_min);
                y_max = Math.max(pts[i].y, y_max);
                y_min = Math.min(pts[i].y, y_min);
            }
            this.cache_hitrect = Common.hitrect_cons_x1(x_min, y_min, x_max, y_max);
        }
        return this.cache_hitrect;
    }

    calc_init() {
        this.t_min = 0;
        this.t_max = Math.sqrt(Math.pow(this.endX - this.startX, 2) + Math.pow(this.endY - this.startY, 2));
        this.do_draw = true;
        this.force_draw_leftline = false;
        this.force_draw_rightline = false;
        this.has_gen_hitrect = false;
    }

    draw() {
        // Rendered via BatchDraw
        return;
    }

    get_worldnum() {
        if (this.gameengine && this.gameengine.world_mode) {
            return this.gameengine.world_mode.cur_world;
        }
        return WorldNum_1;
    }

    get_tex_fill() {
        if (this.get_worldnum() === WorldNum_3) {
            return Resource.get_tex(TEX_BG3_ISLAND_FILL);
        }
        return Resource.get_tex(TEX_GROUND_TEX_1);
    }

    get_tex_corner() {
        const w = this.get_worldnum();
        if (w === WorldNum_1) {
            return Resource.get_tex(TEX_TOP_EDGE);
        } else if (w === WorldNum_2) {
            return Resource.get_tex(TEX_BG2_ISLAND_TOP_EDGE);
        } else if (w === WorldNum_3) {
            return Resource.get_tex(TEX_BG3_ISLAND_EDGE);
        }
        return Resource.get_tex(TEX_TOP_EDGE);
    }

    get_tex_border() {
        return Resource.get_tex(TEX_ISLAND_BORDER);
    }

    get_tex_top() {
        const w = this.get_worldnum();
        if (w === WorldNum_1) {
            return Resource.get_tex(TEX_GROUND_TOP_1);
        } else if (w === WorldNum_2) {
            return Resource.get_tex(TEX_BG2_ISLAND_TOP_FILL);
        } else if (w === WorldNum_3) {
            return Resource.get_tex(TEX_BG3_TOP_FILL);
        }
        return Resource.get_tex(TEX_GROUND_TOP_1);
    }

    get_corner_fill_color() {
        const w = this.get_worldnum();
        if (w === WorldNum_1) {
            return Resource.get_tex(TEX_GROUND_CORNER_TEX_1);
        } else if (w === WorldNum_2) {
            return Resource.get_tex(TEX_BG2_ISLAND_CORNER);
        } else if (w === WorldNum_3) {
            return Resource.get_tex(TEX_BG3_ISLAND_CORNER);
        }
        return Resource.get_tex(TEX_GROUND_CORNER_TEX_1);
    }

    get_corner_top_fill_scale() {
        return 26.0;
    }

    scale_ndir(v) {
        return VecLib.scale(v, this.ndir);
    }

    cons_tex() {
        this.main_fill = Common.cons_render_obj(this.get_tex_fill(), 4, this.main_fill);
        const tri_pts = this.main_fill.tri_pts;

        const v3t2 = VecLib.cons_x(this.endX - this.startX, this.endY - this.startY, 0);
        const vZ = VecLib.Z_VEC();
        let v3t1 = VecLib.cross(v3t2, vZ);

        v3t1 = VecLib.normalize(v3t1);
        v3t1 = this.scale_ndir(v3t1);

        const taille = this.fill_hei;

        /**
         32
         10
         **/
        tri_pts[3] = fccp(0, 0);
        tri_pts[2] = fccp(this.endX - this.startX, this.endY - this.startY);
        tri_pts[1] = fccp(0 + v3t1.x * taille, 0 + v3t1.y * taille);
        tri_pts[0] = fccp(this.endX - this.startX + v3t1.x * taille, this.endY - this.startY + v3t1.y * taille);

        this.main_fill_tex_map();
        this.cons_LR_line_with_v3t1(v3t1, v3t2);
    }

    main_fill_tex_map() {
        const pw = this.main_fill.texture.pixelsWide || 1;
        const ph = this.main_fill.texture.pixelsHigh || 1;
        for (let i = 0; i < 4; i++) {
            this.main_fill.tex_pts[i] = fccp(
                (this.main_fill.tri_pts[i].x + this.startX) / pw,
                (this.main_fill.tri_pts[i].y + this.startY) / ph
            );
        }
    }

    cons_LR_line_with_v3t1(v3t1, _v3t2) {
        /**
         TL TR
         BL BR
         **/
        this.bl = fccp(this.main_fill.tri_pts[1].x, this.main_fill.tri_pts[1].y);
        this.br = fccp(this.main_fill.tri_pts[0].x, this.main_fill.tri_pts[0].y);
        this.tl = fccp(this.main_fill.tri_pts[3].x, this.main_fill.tri_pts[3].y);
        this.tr = fccp(this.main_fill.tri_pts[2].x, this.main_fill.tri_pts[2].y);

        const norm = VecLib.normalize(v3t1);
        // Original Obj-C called [VecLib scale:v3t1 by:TL_DOWNOFFSET] without assigning back
        VecLib.scale(norm, TL_DOWNOFFSET);
        this.tl = fccp(this.tl.x + norm.x, this.tl.y + norm.y);
        this.tr = fccp(this.tr.x + norm.x, this.tr.y + norm.y);

        this.cons_left_line_fill();
        this.cons_right_line_fill();
    }

    cons_top() {
        this.top_fill = Common.cons_render_obj(this.get_tex_top(), 4, this.top_fill);
        this.toppts_fill = Common.cons_render_obj(this.get_corner_fill_color(), 3, this.toppts_fill);
        this.toppts_fill.isalloc = 0;

        const tri_pts = this.top_fill.tri_pts;
        const tex_pts = this.top_fill.tex_pts;
        const texture = this.top_fill.texture;

        const dist = Math.sqrt(Math.pow(this.endX - this.startX, 2) + Math.pow(this.endY - this.startY, 2));

        let v3t2 = VecLib.cons_x(this.endX - this.startX, this.endY - this.startY, 0);
        const vZ = VecLib.Z_VEC();

        let v3t1 = VecLib.cross(v3t2, vZ);
        v3t1 = VecLib.normalize(v3t1);
        v3t1 = VecLib.negate(v3t1);
        v3t1 = this.scale_ndir(v3t1);

        const hei = HEI;
        const offset = OFFSET;
        const d_o_x = offset * v3t1.x;
        const d_o_y = offset * v3t1.y;
        /**
         10
         32
         **/
        tri_pts[2] = fccp(this.endX - this.startX + d_o_x, this.endY - this.startY + d_o_y);
        tri_pts[3] = fccp(d_o_x, d_o_y);
        tri_pts[0] = fccp(this.endX - this.startX + v3t1.x * hei + d_o_x, this.endY - this.startY + v3t1.y * hei + d_o_y);
        tri_pts[1] = fccp(v3t1.x * hei + d_o_x, v3t1.y * hei + d_o_y);

        const pw = texture.pixelsWide || 1;
        tex_pts[0] = fccp(dist / pw, 0);
        tex_pts[1] = fccp(0, 0);
        tex_pts[2] = fccp(dist / pw, 1);
        tex_pts[3] = fccp(0, 1);

        this.toppts_fill.tri_pts[0] = fccp(this.endX - this.startX, this.endY - this.startY);
        this.toppts_fill.tri_pts[1] = fccp(tri_pts[2].x, tri_pts[2].y);

        v3t2 = VecLib.negate(v3t2);
        v3t2 = VecLib.normalize(v3t2);
        this.cons_tl_top(tri_pts[1], tri_pts[3], v3t2);
        v3t2 = VecLib.negate(v3t2);
        this.cons_tr_top(tri_pts[2], tri_pts[0], v3t2);

        this.cons_bottom_line_fill();
    }

    cons_TRorTL_top(top, bot, vec, o) {
        let mvr = VecLib.cons_x(-vec.x, -vec.y, 0);
        mvr = VecLib.scale(mvr, MVR_ROUNDED_CORNER_SCALE);

        const topPt = VecLib.ftransform_pt(top, mvr);
        const botPt = VecLib.ftransform_pt(bot, mvr);
        Common.cons_render_obj(this.get_tex_corner(), 4, o);

        if (o.texture && typeof o.texture.setTexParameters === 'function') {
            o.texture.setTexParameters({
                minFilter: GL_LINEAR,
                magFilter: GL_LINEAR,
                wrapS: GL_CLAMP_TO_EDGE,
                wrapT: GL_CLAMP_TO_EDGE
            });
        }

        const tri_pts = o.tri_pts;
        const scaledVec = VecLib.scale(VecLib.normalize(vec), NORMAL_ROUNDED_CORNER_SCALE);

        tri_pts[0] = fccp(topPt.x + scaledVec.x, topPt.y + scaledVec.y);
        tri_pts[1] = topPt;
        tri_pts[2] = fccp(botPt.x + scaledVec.x, botPt.y + scaledVec.y);
        tri_pts[3] = botPt;

        return o;
    }

    cons_tl_top(top, bot, vec) {
        this.tl_top_corner = this.cons_TRorTL_top(top, bot, vec, this.tl_top_corner);
        const tex_pts = this.tl_top_corner.tex_pts;

        tex_pts[0] = fccp(0.05, 0);
        tex_pts[1] = fccp(1, 0);
        tex_pts[3] = fccp(1, 1);
        tex_pts[2] = fccp(0.05, 1);
    }

    cons_tr_top(top, bot, vec) {
        this.tr_top_corner = this.cons_TRorTL_top(top, bot, vec, this.tr_top_corner);
        const tex_pts = this.tr_top_corner.tex_pts;

        tex_pts[2] = fccp(0.05, 0);
        tex_pts[3] = fccp(1, 0);
        tex_pts[1] = fccp(1, 1);
        tex_pts[0] = fccp(0.05, 1);
    }

    line_from(a, b, scale, n) {
        Common.cons_render_obj(this.get_tex_border(), 4, n);
        n.isalloc = 1;
        const tri_pts = n.tri_pts;
        const tex_pts = n.tex_pts;

        const v = VecLib.cons_x(b.x - a.x, b.y - a.y, 0);
        let dirv;
        if (this.ndir === -1) {
            dirv = VecLib.cross(VecLib.Z_VEC(), v);
        } else {
            dirv = VecLib.cross(v, VecLib.Z_VEC());
        }

        dirv = VecLib.normalize(dirv);
        dirv = VecLib.scale(dirv, BORDER_LINE_WIDTH);
        dirv = VecLib.scale(dirv, scale);

        tri_pts[0] = fccp(a.x, a.y);
        tri_pts[1] = fccp(b.x, b.y);
        tri_pts[2] = fccp(a.x + dirv.x, a.y + dirv.y);
        tri_pts[3] = fccp(b.x + dirv.x, b.y + dirv.y);

        tex_pts[0] = fccp(0, 0);
        tex_pts[1] = fccp(1, 0);
        tex_pts[2] = fccp(0, 1);
        tex_pts[3] = fccp(1, 1);

        return n;
    }

    cons_bottom_line_fill() {
        this.bottom_line_fill = this.line_from(this.bl, this.br, 1, this.bottom_line_fill);
    }

    cons_corner_line_fill() {
        if (this.next === null) {
            return;
        } else if (!(this.next instanceof LineIsland)) {
            this.force_draw_rightline = true;
            return;
        }

        const n = this.next;
        this.corner_line_fill = this.line_from(
            this.br,
            fccp(n.bl.x - this.startX + n.startX, n.bl.y - this.startY + n.startY),
            1,
            this.corner_line_fill
        );
    }

    cons_left_line_fill() {
        this.left_line_fill = this.line_from(this.tl, this.bl, 1, this.left_line_fill);
    }

    cons_right_line_fill() {
        this.right_line_fill = this.line_from(this.tr, this.br, -1, this.right_line_fill);
    }

    link_finish() {
        if (this.next !== null) {
            this.cons_corner_tex();
            Common.transform_obj(this.corner_fill, this.position);

            if (this.toppts_fill !== null && this.toppts_fill.isalloc === 0) {
                this.cons_corner_top();
                Common.transform_obj(this.toppts_fill, this.position);
                this.toppts_fill.isalloc = 1;
            }

            this.cons_corner_line_fill();
            if (this.corner_line_fill !== null) {
                Common.transform_obj(this.corner_line_fill, this.position);
            }
        }

        if (!this.has_transformed_renderpts) {
            this.has_transformed_renderpts = true;
            Common.transform_obj(this.main_fill, this.position);
            Common.transform_obj(this.top_fill, this.position);
            Common.transform_obj(this.tl_top_corner, this.position);
            Common.transform_obj(this.tr_top_corner, this.position);
            Common.transform_obj(this.bottom_line_fill, this.position);
            Common.transform_obj(this.left_line_fill, this.position);
            Common.transform_obj(this.right_line_fill, this.position);
        }
    }

    cons_corner_top() {
        const v3t2 = VecLib.cons_x(this.next.endX - this.next.startX, this.next.endY - this.next.startY, 0);
        const vZ = VecLib.Z_VEC();
        let v3t1 = VecLib.cross(v3t2, vZ);
        v3t1 = VecLib.normalize(v3t1);
        v3t1 = VecLib.negate(v3t1);
        v3t1 = this.scale_ndir(v3t1);

        const offset = OFFSET;
        const d_o_x = offset * v3t1.x;
        const d_o_y = offset * v3t1.y;
        this.toppts_fill.tri_pts[2] = fccp(
            d_o_x + this.next.startX - this.startX,
            d_o_y + this.next.startY - this.startY
        );

        const corner_top_scale = this.get_corner_top_fill_scale();

        let reduce_left = VecLib.cons_x(
            this.toppts_fill.tri_pts[1].x - this.toppts_fill.tri_pts[0].x,
            this.toppts_fill.tri_pts[1].y - this.toppts_fill.tri_pts[0].y,
            0
        );
        reduce_left = VecLib.normalize(reduce_left);
        reduce_left = VecLib.scale(reduce_left, corner_top_scale);
        this.toppts_fill.tri_pts[1] = fccp(
            this.toppts_fill.tri_pts[0].x + reduce_left.x,
            this.toppts_fill.tri_pts[0].y + reduce_left.y
        );

        let reduce_right = VecLib.cons_x(
            this.toppts_fill.tri_pts[2].x - this.toppts_fill.tri_pts[0].x,
            this.toppts_fill.tri_pts[2].y - this.toppts_fill.tri_pts[0].y,
            0
        );
        reduce_right = VecLib.normalize(reduce_right);
        reduce_right = VecLib.scale(reduce_right, corner_top_scale);
        this.toppts_fill.tri_pts[2] = fccp(
            this.toppts_fill.tri_pts[0].x + reduce_right.x,
            this.toppts_fill.tri_pts[0].y + reduce_right.y
        );

        this.toppts_fill.tex_pts[0] = fccp(0, 0);
        this.toppts_fill.tex_pts[1] = fccp(1, 0);
        this.toppts_fill.tex_pts[2] = fccp(1, 1);
    }

    cons_corner_tex() {
        this.corner_fill = Common.cons_render_obj(this.get_tex_fill(), 3, this.corner_fill);
        const tri_pts = this.corner_fill.tri_pts;

        let v3t2 = VecLib.cons_x(this.endX - this.startX, this.endY - this.startY, 0);
        const vZ = VecLib.Z_VEC();
        let v3t1 = VecLib.cross(v3t2, vZ);
        v3t1 = VecLib.normalize(v3t1);
        v3t1 = this.scale_ndir(v3t1);

        tri_pts[0] = fccp(this.endX - this.startX, this.endY - this.startY);
        tri_pts[1] = fccp(this.endX + v3t1.x * this.fill_hei - this.startX, this.endY + v3t1.y * this.fill_hei - this.startY);

        v3t2 = VecLib.cons_x(this.next.endX - this.next.startX, this.next.endY - this.next.startY, 0);
        v3t1 = VecLib.cross(v3t2, vZ);
        v3t1 = VecLib.normalize(v3t1);
        v3t1 = this.scale_ndir(v3t1);
        tri_pts[2] = fccp(
            this.next.startX + v3t1.x * this.next.fill_hei - this.startX,
            this.next.startY + v3t1.y * this.next.fill_hei - this.startY
        );

        this.corner_fill_tex_map();

        const pw = this.corner_fill.texture.pixelsWide || 1;
        const ph = this.corner_fill.texture.pixelsHigh || 1;
        this.corner_fill.tex_pts[0] = fccp(this.main_fill.tex_pts[2].x, this.main_fill.tex_pts[2].y);
        this.corner_fill.tex_pts[1] = fccp(this.main_fill.tex_pts[0].x, this.main_fill.tex_pts[0].y);
        this.corner_fill.tex_pts[2] = fccp(
            (this.corner_fill.tri_pts[2].x - this.corner_fill.tri_pts[1].x) / pw + this.corner_fill.tex_pts[1].x,
            (this.corner_fill.tri_pts[2].y - this.corner_fill.tri_pts[1].y) / ph + this.corner_fill.tex_pts[1].y
        );
    }

    corner_fill_tex_map() {
        const pw = this.corner_fill.texture.pixelsWide || 1;
        const ph = this.corner_fill.texture.pixelsHigh || 1;
        for (let i = 2; i < 4; i++) {
            this.corner_fill.tex_pts[i] = fccp(
                (this.corner_fill.tri_pts[i].x + this.startX) / pw,
                (this.corner_fill.tri_pts[i].y + this.startY) / ph
            );
        }
    }

    get_main_fill() {
        return this.main_fill;
    }
}
