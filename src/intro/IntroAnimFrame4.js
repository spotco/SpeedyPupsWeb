import { CCSprite, CSF_CCSprite, ccp } from '../cocos/index.js';
import { Common, float_random } from '../util/Common.js';
import { Resource, TEX_INTRO_ANIM_SS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { AudioManager, SFX_INTRO_SURPRISE } from '../util/AudioManager.js';
import { IntroAnimFrame } from './IntroAnimFrame.js';

const END_AT = 250;

export class IntroAnimFrame4 extends IntroAnimFrame {
  static cons() {
    return IntroAnimFrame4.node();
  }

  constructor() {
    super();
    this.ct = 0;
    const sc = Common.scale_from_default();

    this.bg = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame4_bg')
    );
    this.bg.setScaleX(sc.x);
    this.bg.setScaleY(sc.y);
    this.bg.setAnchorPoint(ccp(0, 0));
    this.bg.setPosition(Common.screen_pctwid(0, 0));
    this.addChild(this.bg);

    this.dleft = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame4_dog3')
    );
    this.dleft.setPosition(Common.screen_pctwid(0.16, 0.23));
    this.addChild(this.dleft);

    this.dright = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame4_dog2')
    );
    this.dright.setPosition(Common.screen_pctwid(0.84, 0.27));
    this.addChild(this.dright);

    this.copter = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame4_cage')
    );
    this.copter.setPosition(Common.screen_pctwid(0.525, 0.55));
    this.addChild(this.copter);

    this.spotlight = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame4_spotlight')
    );
    this.spotlight.setAnchorPoint(ccp(0.5, 1));
    this.spotlight.setPosition(Common.screen_pctwid(0.5, 1));
    this.addChild(this.spotlight);

    this.curtains = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame3_curtain')
    );
    this.curtains.setAnchorPoint(ccp(0.5, 1));
    this.curtains.setScaleX(sc.x);
    this.curtains.setScaleY(sc.y);
    this.curtains.setPosition(Common.screen_pctwid(0.5, 1));
    this.addChild(this.curtains);

    this.exclamation = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame4_exclamation')
    );
    this.exclamation.setPosition(Common.screen_pctwid(0.8, 0.75));
    this.addChild(this.exclamation);
  }

  update() {
    if (this.ct === 0) {
      AudioManager.playsfx(SFX_INTRO_SURPRISE);
    }
    this.ct++;

    const excl_tar = Common.screen_pctwid(0.8, 0.75);
    excl_tar.x += float_random(-2, 2);
    excl_tar.y += float_random(-2, 2);
    this.exclamation.setPosition(excl_tar);

    if (this.ct > 100) {
      const tar_pos = Common.screen_pctwid(0.525, 1.4);
      this.copter.setPosition(
        ccp(this.copter.position.x, this.copter.position.y + (tar_pos.y - this.copter.position.y) / 15.0)
      );
    }
  }

  should_continue() {
    return this.ct >= END_AT;
  }

  force_continue() {
    this.ct = END_AT;
  }
}
