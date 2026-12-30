import { CC_CONTENT_SCALE_FACTOR, ccp } from '../../cocos/index.js';
import { Common, fccp } from '../../util/Common.js';
import {
    Resource,
    TEX_LAB_ENTRANCE_FORE,
    TEX_LAB_ENTRANCE_BACK,
    TEX_LAB_ENTRANCE_CEIL,
    TEX_LAB_ENTRANCE_CEIL_REPEAT,
} from '../../util/Resource.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_ENTER_LABAREA,
} from '../../util/GEventDispatcher.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { GameObject } from './GameObject.js';

const ENTR_HEI = 3000;
const GL_LINEAR = 0x2601;
const GL_CLAMP_TO_EDGE = 0x812F;
const GL_REPEAT = 0x2901;

function _setHorizClampTexParameters(tex) {
    if (tex && typeof tex.setTexParameters === 'function') {
        tex.setTexParameters({
            minFilter: GL_LINEAR,
            magFilter: GL_LINEAR,
            wrapS: GL_CLAMP_TO_EDGE,
            wrapT: GL_REPEAT,
        });
    }
}

export class LabEntranceFG extends GameObject {
    constructor() {
        super();
        this.front_body = null;
        this.base = null;
    }

    static cons_pt(pt, base) {
        return LabEntranceFG.node().cons_pt(pt, base);
    }

    cons_pt(pt, tbase) {
        this.setPosition(pt);
        this.base = tbase;
        const foreTex = Resource.get_tex(TEX_LAB_ENTRANCE_FORE);
        _setHorizClampTexParameters(foreTex);
        this.front_body = Common.neu_cons_render_obj(foreTex, 4);

        const csf = CC_CONTENT_SCALE_FACTOR();
        const tex_wid = 90 / csf;
        const hei = ENTR_HEI;

        this.front_body.tri_pts[0] = fccp(-tex_wid / 2, 0);
        this.front_body.tri_pts[1] = fccp(tex_wid / 2, 0);
        this.front_body.tri_pts[2] = fccp(-tex_wid / 2, hei);
        this.front_body.tri_pts[3] = fccp(tex_wid / 2, hei);

        this.front_body.tex_pts[2] = fccp(0, 0);
        this.front_body.tex_pts[3] = fccp(1, 0);
        this.front_body.tex_pts[0] = fccp(0, (hei / 512) * csf);
        this.front_body.tex_pts[1] = fccp(1, (hei / 512) * csf);
        return this;
    }

    update(player, g) {
        super.update(player, g);
        if (!g.game_objects.includes(this.base)) {
            g.remove_gameobject(this);
        }
    }

    check_should_render(_g) {
        this.do_render = this.base ? this.base.get_do_render() : false;
        this.setVisible(this.do_render);
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_ABOVE_FG_ORD();
    }

    draw(renderer, worldMatrix) {
        super.draw(renderer, worldMatrix);
        if (this.do_render) {
            Common.draw_renderobj(this.front_body, 4);
        }
    }
}

export class LabEntrance extends GameObject {
    constructor() {
        super();
        this.afg_area = null;
        this.back_body = null;
        this.ceil_edge = null;
        this.ceil_body = null;
        this.activated = false;
    }

    static cons_pt(pt) {
        return LabEntrance.node().cons_pt(pt);
    }

    cons_pt(pt) {
        this.active = true;
        this.setPosition(pt);
        const csf = CC_CONTENT_SCALE_FACTOR();

        const backTex = Resource.get_tex(TEX_LAB_ENTRANCE_BACK);
        _setHorizClampTexParameters(backTex);
        this.back_body = Common.neu_cons_render_obj(backTex, 4);

        const tex_wid = 65 / csf;
        const hei = ENTR_HEI;

        this.back_body.tri_pts[0] = fccp(-tex_wid / 2, 0);
        this.back_body.tri_pts[1] = fccp(tex_wid / 2, 0);
        this.back_body.tri_pts[2] = fccp(-tex_wid / 2, hei);
        this.back_body.tri_pts[3] = fccp(tex_wid / 2, hei);

        this.back_body.tex_pts[2] = fccp(0, 0);
        this.back_body.tex_pts[3] = fccp(1, 0);
        this.back_body.tex_pts[0] = fccp(0, (hei / 256) * csf);
        this.back_body.tex_pts[1] = fccp(1, (hei / 256) * csf);

        const ceilTex = Resource.get_tex(TEX_LAB_ENTRANCE_CEIL);
        _setHorizClampTexParameters(ceilTex);
        this.ceil_edge = Common.neu_cons_render_obj(ceilTex, 4);

        const ceil_hei = 85 / csf;
        const ceil_leftoffset = -20 / csf;
        const ceil_wid = 71 / csf;
        const ceil_edge_hei = 76 / csf;

        this.ceil_edge.tri_pts[0] = fccp(ceil_leftoffset, ceil_hei);
        this.ceil_edge.tri_pts[1] = fccp(ceil_leftoffset + ceil_wid, ceil_hei);
        this.ceil_edge.tri_pts[2] = fccp(ceil_leftoffset, ceil_hei + ceil_edge_hei);
        this.ceil_edge.tri_pts[3] = fccp(ceil_leftoffset + ceil_wid, ceil_hei + ceil_edge_hei);

        this.ceil_edge.tex_pts[2] = fccp(0, 0);
        this.ceil_edge.tex_pts[3] = fccp(1, 0);
        this.ceil_edge.tex_pts[0] = fccp(0, 1);
        this.ceil_edge.tex_pts[1] = fccp(1, 1);

        const ceilRepTex = Resource.get_tex(TEX_LAB_ENTRANCE_CEIL_REPEAT);
        _setHorizClampTexParameters(ceilRepTex);
        this.ceil_body = Common.neu_cons_render_obj(ceilRepTex, 4);
        this.ceil_body.tri_pts[0] = fccp(ceil_leftoffset, ceil_hei + ceil_edge_hei);
        this.ceil_body.tri_pts[1] = fccp(ceil_leftoffset + ceil_wid, ceil_hei + ceil_edge_hei);
        this.ceil_body.tri_pts[2] = fccp(ceil_leftoffset, ceil_hei + ceil_edge_hei + ENTR_HEI);
        this.ceil_body.tri_pts[3] = fccp(
            ceil_leftoffset + ceil_wid,
            ceil_hei + ceil_edge_hei + ENTR_HEI
        );

        const ph = this.ceil_body.texture.pixelsHigh || 1;
        this.ceil_body.tex_pts[2] = fccp(0, 0);
        this.ceil_body.tex_pts[3] = fccp(1, 0);
        this.ceil_body.tex_pts[0] = fccp(0, this.ceil_body.tri_pts[2].y / ph);
        this.ceil_body.tex_pts[1] = fccp(1, this.ceil_body.tri_pts[3].y / ph);

        return this;
    }

    update(player, g) {
        if (this.afg_area == null) this.add_afg_area(g);
        if (!this.activated && Common.hitrect_touch(player.get_hit_rect(), this.get_hit_rect())) {
            this.activated = true;
            this.entrance_event();
        }
    }

    entrance_event() {
        GEventDispatcher.push_event(GEvent.cons_type(GEventType_ENTER_LABAREA));
    }

    reset() {
        super.reset();
        this.activated = false;
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x, this.position.y, 50, ENTR_HEI);
    }

    get_do_render() {
        return this.do_render;
    }

    add_afg_area(g) {
        this.afg_area = LabEntranceFG.cons_pt(
            ccp(this.position.x + 50, this.position.y - 1000),
            this
        );
        g.add_gameobject(this.afg_area);
    }

    draw(renderer, worldMatrix) {
        super.draw(renderer, worldMatrix);
        if (this.do_render) {
            Common.draw_renderobj(this.back_body, 4);
            Common.draw_renderobj(this.ceil_edge, 4);
            Common.draw_renderobj(this.ceil_body, 4);
        }
    }
}
