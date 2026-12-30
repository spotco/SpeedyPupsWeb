import { CC_CONTENT_SCALE_FACTOR, ccp, ccc3, CGPointZero } from '../cocos/index.js';
import { Common, CGPointAdd } from '../util/Common.js';
import { Particle } from '../game/particle/Particle.js';

const MAX_CT = 20.0;

export class ShopBuyFlyoffTextParticle extends Particle {
    constructor() {
        super();
        this.ct = 0;
        this.vel = ccp(0, 0);
    }

    static cons_pt(pt, text, color = null) {
        const col = color || ccc3(200, 30, 30);
        return ShopBuyFlyoffTextParticle.node().cons_pt(pt, text, col);
    }

    cons_pt(pt, text, _color) {
        this.ct = MAX_CT;
        const lbl = Common.cons_label_pos(CGPointZero, _color, 22, text).set_scale(
            1 / CC_CONTENT_SCALE_FACTOR()
        );
        this.addChild(lbl);
        this.setPosition(pt);
        this.vel = ccp(0, 3);
        return this;
    }

    update(_g) {
        this.ct--;
        const pct = 1 - this.ct / MAX_CT;
        this.setOpacity(255 - pct * 255);
        this.setPosition(CGPointAdd(this.position, this.vel));
    }

    should_remove() {
        return this.ct <= 0;
    }
}
