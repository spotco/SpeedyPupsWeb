import { CSF_CCSprite, RepeatFillSprite, CC_CONTENT_SCALE_FACTOR, ccp, ccc3 } from '../cocos/index.js';
import { Common, pb } from '../util/Common.js';
import { Resource, TEX_INTRO_ANIM_SS, TEX_BG_SKY, TEX_BG_STARS, TEX_BG_MOON } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { AudioManager, SFX_INTRO_NIGHT } from '../util/AudioManager.js';
import { BackgroundObject } from '../game/bglayer/BackgroundObject.js';
import { IntroAnimFrame } from './IntroAnimFrame.js';

const END_AT = 125;

export class IntroAnimFrame2 extends IntroAnimFrame {
  static cons() {
    return IntroAnimFrame2.node();
  }

  constructor() {
    super();
    this.ct = 0;

    const sky = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG_SKY), 0, 0);
    Common.scale_to_fit_screen_y(sky);

    const starsbg = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG_STARS), 0, 0);
    Common.scale_to_fit_screen_y(starsbg);

    const moon = CSF_CCSprite.spriteWithTexture(Resource.get_tex(TEX_BG_MOON));
    moon.setPosition(Common.screen_pctwid(0.75, 0.8));

    const pctm = 0;
    sky.setColor(ccc3(pb(20, pctm), pb(20, pctm), pb(60, pctm)));
    this.addChild(sky);
    this.addChild(starsbg);
    this.addChild(moon);

    this.ground = RepeatFillSprite.cons_tex(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame2_ground'),
      6
    );
    this.ground.setScale(CC_CONTENT_SCALE_FACTOR());
    this.ground.setPosition(Common.screen_pctwid(0, 0.55));
    this.addChild(this.ground);

    this.robot1 = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame2_robolauncher')
    );
    this.robot1.setPosition(Common.screen_pctwid(1.42, 0.7));
    this.addChild(this.robot1);

    this.robot2 = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame2_copter')
    );
    this.robot2.setPosition(Common.screen_pctwid(1.7, 0.76));
    this.addChild(this.robot2);

    this.robot3 = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame2_robominion')
    );
    this.robot3.setPosition(Common.screen_pctwid(1.9, 0.68));
    this.addChild(this.robot3);
  }

  update() {
    if (this.ct <= 0) {
      AudioManager.playsfx(SFX_INTRO_NIGHT);
    }

    const dtScale = Common.get_dt_Scale();
    this.ct += dtScale;
    this.robot1.setPosition(ccp(this.robot1.position.x - 12 * dtScale, this.robot1.position.y));
    this.robot2.setPosition(ccp(this.robot2.position.x - 12.2 * dtScale, this.robot2.position.y));
    this.robot3.setPosition(ccp(this.robot3.position.x - 12.1 * dtScale, this.robot3.position.y));
  }

  should_continue() {
    return this.ct >= END_AT;
  }

  force_continue() {
    this.ct = END_AT;
  }
}
