import { ccp } from '../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../util/Common.js';
import { Resource, TEX_ITEM_SS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { Particle } from '../game/particle/Particle.js';

const MAX_CT = 23.0;

export class ShopBuyBoneFlyoutParticle extends Particle {
    constructor() {
        super();
        this.ct = 0;
        this.vel = ccp(0, 0);
        this.vr = 0;
        this.init_scale = 1;
    }

    static cons_pt(pt, vel) {
        return ShopBuyBoneFlyoutParticle.node().cons_pt(pt, vel);
    }

    set_body() {
        this.setTexture(Resource.get_tex(TEX_ITEM_SS));
        this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'star_coin'));
    }

    cons_pt(pt, tvel) {
        this.set_body();
        this.ct = MAX_CT;
        this.setPosition(pt);
        this.vel = ccp(tvel.x, tvel.y);
        this.setRotation(float_random(0, 360));
        this.vr = float_random(25, 35) * Common.sig(float_random(-100, 100));
        this.init_scale = float_random(0.3, 0.9);
        this.setScale(this.init_scale);
        return this;
    }

    update(_g) {
        this.ct--;
        const pct = 1 - this.ct / MAX_CT;
        this.setPosition(CGPointAdd(this.position, this.vel));
        this.setRotation(this.rotation + this.vr);
        this.setScale(this.init_scale + pct * 1.2);
        this.setOpacity(220 - pct * 220);
    }

    should_remove() {
        return this.ct <= 0;
    }
}
