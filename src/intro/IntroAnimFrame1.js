import { CCSprite, ccp, CGPointZero } from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { Resource, TEX_INTRO_ANIM_SS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { IntroAnimFrame } from './IntroAnimFrame.js';

const BUSH_MOV = 0.5;
const END_AT = 100;

export class IntroAnimFrame1 extends IntroAnimFrame {
  static cons() {
    return IntroAnimFrame1.node();
  }

  constructor() {
    super();
    this.ct = 0;
    const sc = Common.scale_from_default();

    this.bg = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame1_bg')
    );
    this.bg.setScaleX(sc.x);
    this.bg.setScaleY(sc.y);
    this.bg.setAnchorPoint(ccp(0.5, 0.5));
    this.bg.setPosition(Common.screen_pctwid(0.5, 0.5));
    this.addChild(this.bg);

    this.chars = CCSprite.node();
    this.chars.runAction(
      Common.cons_anim(
        ['frame1_chars_0', 'frame1_chars_1', 'frame1_chars_2', 'frame1_chars_1'],
        0.25,
        TEX_INTRO_ANIM_SS
      )
    );
    const charPos = Common.screen_pctwid(0.565, 0.255);
    this.chars.setPosition(ccp(charPos.x / sc.x, charPos.y / sc.y));
    this.bg.addChild(this.chars);

    this.leftbush = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame1_fgbush_left')
    );
    this.leftbush.setAnchorPoint(CGPointZero);
    this.leftbush.setPosition(CGPointZero);
    this.bg.addChild(this.leftbush);

    this.rightbush = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame1_fgbush_right')
    );
    this.rightbush.setAnchorPoint(ccp(1, 0));
    this.rightbush.setPosition(ccp(Common.screen_pctwid(1, 0).x / sc.x, 0));
    this.bg.addChild(this.rightbush);
  }

  update() {
    this.ct++;
    this.leftbush.setPosition(ccp(this.leftbush.position.x - BUSH_MOV, this.leftbush.position.y - BUSH_MOV));
    this.rightbush.setPosition(ccp(this.rightbush.position.x + BUSH_MOV, this.rightbush.position.y - BUSH_MOV));
    this.bg.setScaleX(this.bg.scaleX * 1.0005);
    this.bg.setScaleY(this.bg.scaleY * 1.0005);
  }

  should_continue() {
    return this.ct >= END_AT;
  }

  force_continue() {
    this.ct = END_AT;
  }
}
