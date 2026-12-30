import {
    CCSpriteFrame,
    CCAnimation,
    CCAnimate,
    CGRectZero,
    ccp
} from '../../cocos/index.js';
import { Resource, TEX_EXPLOSION } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { RENDER_FG_ISLAND_ORD } from '../island/Island.js';
import { Particle } from './Particle.js';

const TIME = 30.0;
const MINSCALE = 0.5;
const MAXSCALE = 0.5;

export class ExplosionParticle extends Particle {
    constructor() {
        super();
        this.ct = 0;
        this.sc = 1;
    }

    cons_anim(a, speed) {
        const texture = Resource.get_tex(TEX_EXPLOSION);
        const animFrames = [];
        for (let i = 0; i < a.length; i++) {
            const key = a[i];
            const rect =
                key && key !== 'empty'
                    ? FileCache.get_cgrect_from_plist(TEX_EXPLOSION, key)
                    : CGRectZero;
            animFrames.push(CCSpriteFrame.frameWithTexture(texture, rect));
        }
        return CCAnimate.actionWithAnimation(CCAnimation.animationWithFrames(animFrames, speed), false);
    }

    static cons_x(x, y) {
        return ExplosionParticle.node().cons_x(x, y);
    }

    set_scale(scale) {
        this.sc = scale;
        this.csf_setScale(((1 - this.ct / TIME) * (MAXSCALE - MINSCALE) + MINSCALE) * this.sc);
        return this;
    }

    cons_x(x, y) {
        const anim = this.cons_anim(['1', '2', '3', '4', '5', '6', '7', ''], 0.075);
        this.runAction(anim);
        this.sc = 1;
        this.setPosition(ccp(x, y));
        this.ct = TIME;
        this.csf_setScale(MINSCALE);
        return this;
    }

    update(_g) {
        this.ct--;
        this.csf_setScale(((1 - this.ct / TIME) * (MAXSCALE - MINSCALE) + MINSCALE) * this.sc);
        this.setOpacity((this.ct / TIME) * 255);
    }

    should_remove() {
        return this.ct <= 0;
    }

    get_render_ord() {
        return RENDER_FG_ISLAND_ORD;
    }
}

export class RelativePositionExplosionParticle extends ExplosionParticle {
    constructor() {
        super();
        this.rel_pos = ccp(0, 0);
    }

    static cons_x(x, y, player) {
        return RelativePositionExplosionParticle.node().cons_x_player(x, y, player);
    }

    cons_x_player(x, y, player) {
        this.rel_pos = ccp(x - player.x, y - player.y);
        super.cons_x(x, y);
        return this;
    }

    update(g) {
        this.setPosition(ccp(this.rel_pos.x + g.player.position.x, this.position.y));
        super.update(g);
    }
}
