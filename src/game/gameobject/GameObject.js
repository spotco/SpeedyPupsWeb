import { CSF_CCSprite, ccp } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { Island } from '../island/Island.js';

export class GameObject extends CSF_CCSprite {
    constructor() {
        super();
        this.active = false;
        this.do_render = false;
    }

    update(_player, _g) {}

    autolevel_set_position(pt) {
        this.setPosition(pt);
    }

    check_should_render(g) {
        if (this.active && Common.hitrect_touch(g.get_viewbox(), this.get_hit_rect())) {
            this.do_render = true;
            this.setVisible(true);
        } else {
            this.do_render = false;
            this.setVisible(false);
        }
    }

    draw(renderer, worldMatrix) {
        if (!this.do_render) {
            return;
        }
        super.draw(renderer, worldMatrix);
    }

    get_hit_rect() {
        return Common.hitrect_cons_x1(0, 0, 0, 0);
    }

    set_active(t_active) {
        this.active = Boolean(t_active);
    }

    setActive(t_active) {
        this.set_active(t_active);
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_GAMEOBJ_ORD();
    }

    get_connecting_island(islands) {
        if (!islands) return null;
        const p = this.position;
        const vert = Common.cons_line_seg_a(ccp(p.x, p.y - 10), ccp(p.x, p.y + 10));
        const horiz = Common.cons_line_seg_a(ccp(p.x - 10, p.y), ccp(p.x + 10, p.y));
        const NO_VALUE = Island.NO_VALUE();

        for (let idx = 0; idx < islands.length; idx++) {
            const i = islands[idx];
            const iseg = i.get_line_seg();
            const vert_ins = Common.line_seg_intersection_a(vert, iseg);
            const horiz_ins = Common.line_seg_intersection_a(horiz, iseg);
            if (
                (vert_ins.x !== NO_VALUE && vert_ins.y !== NO_VALUE) ||
                (horiz_ins.x !== NO_VALUE && horiz_ins.y !== NO_VALUE)
            ) {
                return i;
            }
        }

        return null;
    }

    repool() {}

    reset() {
        this.set_active(true);
    }

    setColor(color) {
        super.setColor(color);
        for (let i = 0; i < this.children.length; i++) {
            const child = this.children[i];
            if (typeof child.setColor === 'function') {
                child.setColor(color);
            }
        }
    }

    setOpacity(opacity) {
        super.setOpacity(opacity);
        for (let i = 0; i < this.children.length; i++) {
            const child = this.children[i];
            if (typeof child.setOpacity === 'function') {
                child.setOpacity(opacity);
            } else {
                child.opacity = opacity;
            }
        }
    }

    notify_challenge_mode(_c) {}
}
