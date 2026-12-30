import { CCSprite, ccp, CGRectMake } from '../../cocos/index.js';
import { Resource, TEX_LAB_WALL } from '../../util/Resource.js';
import {
    GEventDispatcher,
    GEventType_ENTER_LABAREA,
} from '../../util/GEventDispatcher.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { GameObject } from './GameObject.js';

const GL_LINEAR = 0x2601;
const GL_REPEAT = 0x2901;

export class FadeOutLabWall extends GameObject {
    constructor() {
        super();
        this.tar_opacity = 255;
    }

    static cons_x(x, y, width, height) {
        const n = FadeOutLabWall.node();
        n.cons_x(x, y, width, height);
        GEventDispatcher.add_listener(n);
        return n;
    }

    cons_x(x, y, width, height) {
        this.tar_opacity = 255;

        const body = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_LAB_WALL),
            CGRectMake(0, 0, width, height)
        );
        this.setPosition(ccp(x, y));
        body.setAnchorPoint(ccp(0, 0));
        this.addChild(body);

        if (body.texture && typeof body.texture.setTexParameters === 'function') {
            body.texture.setTexParameters({
                minFilter: GL_LINEAR,
                magFilter: GL_LINEAR,
                wrapS: GL_REPEAT,
                wrapT: GL_REPEAT,
            });
        }
    }

    check_should_render(_g) {
        this.do_render = true;
    }

    dispatch_event(e) {
        if (e.type === GEventType_ENTER_LABAREA) {
            this.tar_opacity = 0;
        }
    }

    update(_player, _g) {
        if (this.opacity !== this.tar_opacity) {
            const dif = this.tar_opacity - this.opacity;
            if (Math.abs(dif) < 10) {
                this.setOpacity(this.tar_opacity);
            } else {
                this.setOpacity(this.opacity + Math.trunc(dif / 10));
            }
        }
    }

    reset() {
        super.reset();
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_ABOVE_FG_ORD();
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        super.onExit();
    }

    cleanup() {
        GEventDispatcher.remove_listener(this);
        super.cleanup();
    }
}
