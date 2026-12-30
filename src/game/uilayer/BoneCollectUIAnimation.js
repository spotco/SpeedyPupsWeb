import { CC_CONTENT_SCALE_FACTOR, ccp } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { ObjectPool } from '../../util/ObjectPool.js';
import { Resource, TEX_ITEM_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { Particle } from '../particle/Particle.js';
import { UIIngameAnimation } from './UIIngameAnimation.js';

const DEFAULT_CTMAX = 50;

export class BoneCollectUIAnimation extends UIIngameAnimation {
  constructor() {
    super();
    this.start = ccp(0, 0);
    this.end = ccp(0, 0);
    this.CTMAX = DEFAULT_CTMAX;
  }

  static cons_start(start, end) {
    const b = ObjectPool.depool(BoneCollectUIAnimation);
    b.cons_start(start, end);
    return b;
  }

  cons_start(tstart, tend) {
    this.setTexture(Resource.get_tex(TEX_ITEM_SS));
    this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'goldenbone'));
    this.setOpacity(255);
    this.csf_setScale(1);

    this.start = ccp(tstart.x, tstart.y);
    this.end = ccp(tend.x, tend.y);
    this.setPosition(this.start);
    this.set_ctmax(DEFAULT_CTMAX);
    return this;
  }

  repool() {
    if (this.constructor === BoneCollectUIAnimation) {
      ObjectPool.repool(this, BoneCollectUIAnimation);
    }
  }

  set_ctmax(ctm) {
    this.CTMAX = ctm;
    this.ct = this.CTMAX;
    return this;
  }

  update() {
    const pct = (this.CTMAX - this.ct) / this.CTMAX;
    const tar = ccp(
      (this.end.x - this.start.x) * pct + this.start.x,
      (this.end.y - this.start.y) * pct + this.start.y
    );
    this.setPosition(tar);
    this.setOpacity(Math.trunc((1 - pct) * 255));

    let tarscale = 2;
    if (this.ct > 35) {
      tarscale = (15 - (this.ct - 35)) / 15.0 + 1;
    } else {
      tarscale = (2 * this.ct) / 35.0;
    }
    this.csf_setScale(tarscale);
    this.ct -= Common.get_dt_Scale();
  }
}

export class TreatCollectUIAnimation extends BoneCollectUIAnimation {
  static cons_start(start, end) {
    return TreatCollectUIAnimation.node().init_start(start, end);
  }

  init_start(tstart, tend) {
    this.start = ccp(tstart.x, tstart.y);
    this.end = ccp(tend.x, tend.y);
    this.ct = DEFAULT_CTMAX;
    this.setTexture(Resource.get_tex(TEX_ITEM_SS));
    this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'treat'));
    this.set_ctmax(DEFAULT_CTMAX);
    this.setPosition(this.start);
    return this;
  }
}

export class BoneCollectUIAnimation_Particle extends Particle {
  constructor() {
    super();
    this.inner = null;
  }

  static cons_start(start, end) {
    return BoneCollectUIAnimation_Particle.node().pcons_start(start, end);
  }

  set_texture(tex, rect) {
    if (this.inner) {
      this.inner.setTexture(tex);
      this.inner.setTextureRect(rect);
    }
    return this;
  }

  pcons_start(start, end) {
    this.inner = TreatCollectUIAnimation.cons_start(start, end);
    this.addChild(this.inner);
    this.setScale(1 / CC_CONTENT_SCALE_FACTOR());
    return this;
  }

  update(_g) {
    if (this.inner) {
      this.inner.update();
    }
  }

  should_remove() {
    return !this.inner || this.inner.ct <= 0;
  }
}
