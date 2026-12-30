import {
    CC_CONTENT_SCALE_FACTOR,
    CSF_CCSprite,
    CCSpriteFrame,
    BatchSpriteManager,
    CGPointZero,
    ccp
} from '../../cocos/index.js';
import { Common, CGPointAdd, float_random, int_random } from '../../util/Common.js';
import { ObjectPool } from '../../util/ObjectPool.js';
import { Resource, TEX_BG2_CLOUDS_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { BackgroundObject } from './BackgroundObject.js';

export class Cloud extends CSF_CCSprite {
    constructor() {
        super();
        this.movspd = 0;
        this.scaley = 0;
        this.speedmult = 1;
    }

    is_batched_sprite() {
        return true;
    }

    get_batch_sprite_tex_key() {
        return TEX_BG2_CLOUDS_SS;
    }

    get_render_ord() {
        return 0;
    }

    static cons_pt(pt, sc, sy) {
        const rnd = int_random(0, 5);
        let tarcld;
        if (rnd === 0) {
            tarcld = 'cloud0';
        } else if (rnd === 1) {
            tarcld = 'cloud1';
        } else if (rnd === 2) {
            tarcld = 'cloud2';
        } else if (rnd === 3) {
            tarcld = 'cloud3';
        } else if (rnd === 4) {
            tarcld = 'cloud4';
        } else {
            tarcld = 'cloud5';
        }

        const b = ObjectPool.depool(Cloud);
        b.setDisplayFrame(
            CCSpriteFrame.frameWithTexture(
                Resource.get_tex(TEX_BG2_CLOUDS_SS),
                FileCache.get_cgrect_from_plist(TEX_BG2_CLOUDS_SS, tarcld)
            )
        );

        b.scaley = sy;
        b.speedmult = 1;
        b.setPosition(ccp(pt.x * CC_CONTENT_SCALE_FACTOR(), pt.y * CC_CONTENT_SCALE_FACTOR()));
        b.setAnchorPoint(CGPointZero);
        b.csf_setScale(sc);
        b.calc_movspd(sc);
        return b;
    }

    calc_movspd(sc) {
        this.movspd = -(Math.pow(sc, 1.3) * 1.7 + 0.1) * 0.7;
    }

    update_dv(dv) {
        this.setPosition(CGPointAdd(this.position, ccp(this.movspd * this.speedmult, -dv.y * this.scaley)));
    }

    repool() {
        if (this.constructor === Cloud) {
            ObjectPool.repool(this, Cloud);
        }
    }
}

export class CloudGenerator extends BackgroundObject {
    constructor() {
        super();
        this.clouds = [];
        this.prevx = 0;
        this.prevy = 0;
        this.nextct = 0;
        this.alternator = 0;
        this.scaley = 0.003;
        this.speedmult = 1;
        this.generatespeed = 140;
        this.cloud_holder = null;
    }

    static cons() {
        const c = CloudGenerator.node();
        c.cons();
        c.random_seed_clouds();
        return c;
    }

    setColor(color) {
        super.setColor(color);
        if (this.cloud_holder) {
            this.cloud_holder.setColor(color);
        }
    }

    cons() {
        if (!BatchSpriteManager._texResolver) {
            BatchSpriteManager.setTextureResolver((key) => Resource.get_tex(key));
        }
        this.clouds = [];
        this.setScale(1);
        this.nextct = 0;
        this.scaley = 0.003;
        this.speedmult = 1;
        this.generatespeed = 140;
        this.cloud_holder = BatchSpriteManager.cons(this);
        return this;
    }

    set_scaley(sy) {
        this.scaley = sy;
    }

    set_generate_speed(_spd) {
        return this;
    }

    set_speedmult(spd) {
        this.speedmult = spd;
        for (let i = 0; i < this.clouds.length; i++) {
            this.clouds[i].speedmult = this.speedmult;
        }
        return this;
    }

    update_posx(posx, posy) {
        const dv = ccp(posx - this.prevx, posy - this.prevy);
        this.prevx = posx;
        this.prevy = posy;

        if (this.nextct <= 0) {
            this.generate_cloud();
            this.generatespeed = float_random(220, 400);
            this.nextct = this.generatespeed;
        }
        this.nextct -= Common.get_dt_Scale();

        const toremove = [];
        for (let i = 0; i < this.clouds.length; i++) {
            const c = this.clouds[i];
            c.update_dv(dv);
            if (c.position.x < -150) {
                toremove.push(c);
            }
        }
        for (let i = 0; i < toremove.length; i++) {
            const tar = toremove[i];
            const idx = this.clouds.indexOf(tar);
            if (idx !== -1) this.clouds.splice(idx, 1);
            this.cloud_holder.removeChild(tar, true);
            tar.repool();
        }
    }

    random_seed_clouds() {
        let x = 0;
        const limit = Common.screen_pctwid(2, 0).x;
        while (x < limit) {
            const n = this.generate_cloud();
            n.setPosition(ccp(x, n.position.y));
            x += float_random(20 * CC_CONTENT_SCALE_FACTOR(), 80 * CC_CONTENT_SCALE_FACTOR());
        }
    }

    generate_cloud() {
        const pos = Common.screen_pctwid(1.2, 0.65);
        let scale = 0;
        if (this.alternator === 0) {
            pos.y += float_random(20 * CC_CONTENT_SCALE_FACTOR(), 65 * CC_CONTENT_SCALE_FACTOR());
            scale = float_random(0.3, 0.7);
            this.alternator = 1;
        } else {
            pos.y += float_random(-20 * CC_CONTENT_SCALE_FACTOR(), 30 * CC_CONTENT_SCALE_FACTOR());
            scale = float_random(0.9, 1.2);
            this.alternator = 0;
        }
        pos.y /= CC_CONTENT_SCALE_FACTOR();

        const n = Cloud.cons_pt(pos, scale, this.scaley);
        n.setColor(this.color);
        n.speedmult = this.speedmult;
        this.clouds.push(n);
        this.cloud_holder.addChild(n);
        return n;
    }

    dealloc() {
        for (let i = 0; i < this.clouds.length; i++) {
            const n = this.clouds[i];
            if (this.cloud_holder) {
                this.cloud_holder.removeChild(n, true);
            }
            n.repool();
        }
        this.clouds.length = 0;
    }
}
