import { CCSprite, CSF_CCSprite, ccp } from '../cocos/index.js';
import { Common, float_random } from '../util/Common.js';
import { Resource, TEX_INTRO_ANIM_SS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { AudioManager, SFX_BARK_MID } from '../util/AudioManager.js';
import { IntroAnimFrame } from './IntroAnimFrame.js';

const END_AT = 150;

export class IntroAnimFrame5 extends IntroAnimFrame {
  static cons() {
    return IntroAnimFrame5.node();
  }

  constructor() {
    super();
    this.ct = 0;
    const sc = Common.scale_from_default();

    this.bg = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame5_bg')
    );
    this.bg.setScaleX(sc.x);
    this.bg.setScaleY(sc.y);
    this.bg.setAnchorPoint(ccp(0, 0));
    this.bg.setPosition(Common.screen_pctwid(0, 0));
    this.addChild(this.bg);

    this.chars = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame5_char')
    );
    this.chars.setPosition(Common.screen_pctwid(0.45, 0.34));
    this.addChild(this.chars);

    this.excl = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame4_exclamation')
    );
    this.excl.setPosition(Common.screen_pctwid(0.75, 0.75));
    this.addChild(this.excl);
  }

  update() {
    if (this.ct === 0) {
      AudioManager.playsfx(SFX_BARK_MID);
    }
    this.ct++;
    const excl_tar = Common.screen_pctwid(0.75, 0.75);
    excl_tar.x += float_random(-2, 2);
    excl_tar.y += float_random(-2, 2);
    this.excl.setPosition(excl_tar);
  }

  should_continue() {
    return this.ct >= END_AT;
  }

  force_continue() {
    this.ct = END_AT;
  }
}
