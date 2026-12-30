import { CC_CONTENT_SCALE_FACTOR, ccp } from '../../cocos/index.js';
import { Common, fccp } from '../../util/Common.js';
import { Resource, TEX_GROUND_TEX_1 } from '../../util/Resource.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { GameObject } from './GameObject.js';

export class CaveWall extends GameObject {
    constructor() {
        super();
        this.tex = null;
        this.wid = 0;
        this.hei = 0;
        this.csf_setScale(1 / CC_CONTENT_SCALE_FACTOR());
    }

    static cons_x(x, y, width, height, g) {
        const n = CaveWall.node();
        n.cons_x(x, y, width, height, g);
        return n;
    }

    cons_x(x, y, width, height, g) {
        this.setPosition(ccp(x, y));
        this.wid = width;
        this.hei = height;

        this.tex = Common.neu_cons_render_obj(this.get_tex(g), 4);
        this.active = true;
        /*
         10
         32
        */
        this.tex.tri_pts[3] = fccp(0, 0);
        this.tex.tri_pts[2] = fccp(width, 0);
        this.tex.tri_pts[1] = fccp(0, height);
        this.tex.tri_pts[0] = fccp(width, height);

        const pw = this.tex.texture.pixelsWide || 1;
        const ph = this.tex.texture.pixelsHigh || 1;
        for (let i = 0; i < 4; i++) {
            this.tex.tex_pts[i] = fccp(
                (this.tex.tri_pts[i].x + this.position.x) / pw,
                -(this.tex.tri_pts[i].y + this.position.y) / ph
            );
        }
    }

    get_tex(_g) {
        return Resource.get_tex(TEX_GROUND_TEX_1);
    }

    draw(renderer, worldMatrix) {
        super.draw(renderer, worldMatrix);
        if (this.do_render) {
            Common.draw_renderobj(this.tex, 4);
        }
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x, this.position.y, this.wid, this.hei);
    }

    set_active(t_active) {
        this.active = Boolean(t_active);
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_GAMEOBJ_ORD() - 1;
    }
}
