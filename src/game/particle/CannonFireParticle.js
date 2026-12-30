import {
    CCSpriteFrame,
    CCAnimation,
    CCAnimate,
    ccp
} from '../../cocos/index.js';
import { Resource, TEX_CANNONFIRE_PARTICLE } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { RENDER_FG_ISLAND_ORD } from '../island/Island.js';
import { Particle } from './Particle.js';

const TIME = 30.0;

export class CannonFireParticle extends Particle {
    constructor() {
        super();
        this.ct = 0;
        this.MINSCALE = 0;
        this.MAXSCALE = 0;
    }

    cons_anim(a, speed) {
        const texture = Resource.get_tex(TEX_CANNONFIRE_PARTICLE);
        const animFrames = [];
        for (let i = 0; i < a.length; i++) {
            animFrames.push(
                CCSpriteFrame.frameWithTexture(
                    texture,
                    FileCache.get_cgrect_from_plist(TEX_CANNONFIRE_PARTICLE, a[i])
                )
            );
        }
        return CCAnimate.actionWithAnimation(CCAnimation.animationWithFrames(animFrames, speed), false);
    }

    static cons_x(x, y) {
        return CannonFireParticle.node().cons_x(x, y);
    }

    cons_x(x, y) {
        const anim = this.cons_anim(['explode_1', 'explode_2', 'explode_3', 'explode_4', 'explode_5', ''], 0.075);
        this.runAction(anim);
        this.setPosition(ccp(x, y));
        this.ct = TIME;
        this.csf_setScale(this.MINSCALE);
        this.setAnchorPoint(ccp(1, 0.5));
        return this;
    }

    set_scale(sc) {
        this.MINSCALE = sc;
        this.MAXSCALE = sc;
        return this;
    }

    update(_g) {
        this.ct--;
        this.csf_setScale((1 - this.ct / TIME) * (this.MAXSCALE - this.MINSCALE) + this.MINSCALE);
        this.setOpacity(Math.trunc(55 * (this.ct / TIME)) + 200);
    }

    should_remove() {
        return this.ct <= 0;
    }

    get_render_ord() {
        return RENDER_FG_ISLAND_ORD + 2;
    }
}
