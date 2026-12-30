import { CCSprite, ccp } from '../../cocos/index.js';
import { Resource, TEX_ITEM_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { BoneCollectUIAnimation } from './BoneCollectUIAnimation.js';

const CTMAX = 50;

export class CoinCollectUIAnimation extends BoneCollectUIAnimation {
  static cons_start(start, end) {
    return CoinCollectUIAnimation.node().init_start(start, end);
  }

  init_start(tstart, tend) {
    this.cascadeOpacityEnabled = true;
    this.start = ccp(tstart.x, tstart.y);
    this.end = ccp(tend.x, tend.y);
    this.ct = CTMAX;
    this.addChild(
      CCSprite.spriteWithTexture(
        Resource.get_tex(TEX_ITEM_SS),
        FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'star_coin')
      )
    );
    this.set_ctmax(CTMAX);
    this.setPosition(this.start);
    return this;
  }
}
