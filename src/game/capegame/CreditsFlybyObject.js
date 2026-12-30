import {
  CCSprite,
  CSF_CCSprite,
  CCSpriteFrame,
  CCLabelTTF_Pooled,
  CC_CONTENT_SCALE_FACTOR,
  CCTextAlignmentCenter,
  ccp,
  ccc3,
  CGSizeMake,
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_INTRO_ANIM_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { CapeGameObject } from './CapeGameObject.js';

export class CreditsFlybyObject extends CapeGameObject {
  static cons_logo() {
    return CreditsFlybyObject.node().cons_logo();
  }

  static cons_text(text) {
    return CreditsFlybyObject.node().cons_text(text);
  }

  constructor() {
    super();
    this.logo_base = null;
    this.do_exit_flag = false;
  }

  cons_logo() {
    this.setScale(1);
    const csf = CC_CONTENT_SCALE_FACTOR();

    this.logo_base = CSF_CCSprite.node();
    this.logo_base.setPosition(Common.screen_pctwid(0.5, 0.75));
    this.addChild(this.logo_base);

    const logo_bg = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'logo_flyin_base')
    );
    this.logo_base.addChild(logo_bg);

    const logo_circle = CCSprite.node();
    logo_circle.setPosition(ccp(25 / csf, 25 / csf));
    logo_circle.runAction(this.cons_logobounce_anim());
    this.logo_base.addChild(logo_circle);

    const logo_pups = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'logo_flyin_pups')
    );
    this.logo_base.addChild(logo_pups);

    const logo_speedy = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'logo_flyin_speedy')
    );
    this.logo_base.addChild(logo_speedy);

    this.logo_base.csf_setScale(0.75);
    this.logo_base.setPosition(Common.screen_pctwid(1.2, 0.65));
    this.do_exit_flag = false;
    return this;
  }

  cons_text(text) {
    this.setScale(1);
    const csf = CC_CONTENT_SCALE_FACTOR();
    this.logo_base = Common.cons_pooled_label_pos(ccp(0, 0), ccc3(0, 0, 0), 18, '').set_scale(1 / csf);
    this.logo_base.set_dimensions(CGSizeMake(350, 350));
    this.logo_base.set_textalign(CCTextAlignmentCenter);
    this.logo_base.setAnchorPoint(ccp(0.5, 1));
    this.logo_base.setString(text);

    this.addChild(this.logo_base);
    this.logo_base.setPosition(Common.screen_pctwid(1.2, 0.4));
    this.do_exit_flag = false;
    return this;
  }

  update(_g) {
    const enterTarget = Common.screen_pctwid(0.7, 0);
    if (this.logo_base.position.x > enterTarget.x) {
      this.logo_base.setPosition(
        ccp(
          Math.max(this.logo_base.position.x - 7 * Common.get_dt_Scale(), enterTarget.x),
          this.logo_base.position.y
        )
      );
    } else if (this.do_exit_flag) {
      this.logo_base.setPosition(ccp(this.logo_base.position.x - 7, this.logo_base.position.y));
    }
  }

  has_enter() {
    const enterTarget = Common.screen_pctwid(0.7, 0);
    return !(this.logo_base.position.x > enterTarget.x);
  }

  do_exit() {
    this.do_exit_flag = true;
  }

  has_exit() {
    return this.logo_base.position.x < Common.screen_pctwid(-0.2, 0).x;
  }

  setPosition(_pos, _y) {}

  cons_logobounce_anim() {
    const tar = TEX_INTRO_ANIM_SS;
    const texture = Resource.get_tex(tar);
    const animFrames = [];
    for (let i = 0; i < 5; i++) {
      animFrames.push(
        CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'logo_headcircle_5'))
      );
      animFrames.push(
        CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'logo_headcircle_6'))
      );
      animFrames.push(
        CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'logo_headcircle_7'))
      );
    }
    animFrames.push(
      CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'logo_headcircle_8'))
    );
    return Common.make_anim_frames(animFrames, 0.15);
  }

  cleanup() {
    const base = this.logo_base;
    this.logo_base = null;
    super.cleanup();
    if (base instanceof CCLabelTTF_Pooled && typeof base.repool === 'function') {
      base.repool();
    }
  }
}
