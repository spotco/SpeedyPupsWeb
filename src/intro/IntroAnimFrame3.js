import { CCSprite, CSF_CCSprite, ccp } from '../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../util/Common.js';
import { Resource, TEX_INTRO_ANIM_SS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { AudioManager, SFX_INTRO_SNORE, SFX_ROCKBREAK } from '../util/AudioManager.js';
import { IntroAnimFrame } from './IntroAnimFrame.js';

const END_AT = 150;

class CCSprite_WithVr extends CSF_CCSprite {
  constructor() {
    super();
    this.v_r = 0;
  }
}

export class IntroAnimFrame3 extends IntroAnimFrame {
  static cons() {
    return IntroAnimFrame3.node();
  }

  constructor() {
    super();
    this.ct = 0;
    const sc = Common.scale_from_default();

    this.bg = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame3_bg')
    );
    this.bg.setScaleX(sc.x);
    this.bg.setScaleY(sc.y);
    this.bg.setAnchorPoint(ccp(0.5, 0.5));
    this.bg.setPosition(Common.screen_pctwid(0.5, 0.5));
    this.addChild(this.bg);

    this.dleft = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame3_dog3')
    );
    this.dleft.setPosition(Common.screen_pctwid(0.2, 0.21));
    this.addChild(this.dleft);

    this.dright = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame3_dog2')
    );
    this.dright.setPosition(Common.screen_pctwid(0.8, 0.29));
    this.addChild(this.dright);

    this.pups = CSF_CCSprite.node();
    this.pups.runAction(
      Common.cons_anim(
        ['frame3_pups_0', 'frame3_pups_1', 'frame3_pups_2', 'frame3_pups_1'],
        0.11,
        TEX_INTRO_ANIM_SS
      )
    );
    this.pups.setPosition(Common.screen_pctwid(0.5, 0.25));
    this.addChild(this.pups);

    this.curtains = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame3_curtain')
    );
    this.curtains.setAnchorPoint(ccp(0.5, 1));
    this.curtains.setScaleX(sc.x);
    this.curtains.setScaleY(sc.y);
    this.curtains.setPosition(Common.screen_pctwid(0.5, 1));

    this.debris = [];
    const scr = Common.SCREEN();
    for (let i = 0; i < 16; i++) {
      const rect = FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, `frame3_debris_${i % 8}`);

      let particle = CCSprite_WithVr.spriteWithTexture(Resource.get_tex(TEX_INTRO_ANIM_SS), rect);
      particle.setPosition(
        ccp((scr.width / 7) * i + float_random(-50, 50), float_random(scr.height, scr.height + 500))
      );
      particle.setRotation(float_random(0, 360));
      particle.v_r = float_random(10, 30);
      this.debris.push(particle);
      this.addChild(particle);

      particle = CCSprite_WithVr.spriteWithTexture(Resource.get_tex(TEX_INTRO_ANIM_SS), rect);
      particle.setPosition(
        ccp((scr.width / 7) * i + float_random(-50, 50), float_random(scr.height + 450, scr.height + 750))
      );
      particle.setRotation(float_random(0, 360));
      particle.v_r = float_random(10, 30);
      this.debris.push(particle);
      this.addChild(particle);
    }

    this.addChild(this.curtains);
  }

  update() {
    if (this.ct <= 0) {
      AudioManager.playsfx(SFX_INTRO_SNORE);
    }
    this.ct++;
    if (this.ct > END_AT * 0.5) {
      if (this.ct - 1 <= END_AT * 0.5) {
        AudioManager.playsfx(SFX_ROCKBREAK);
      }

      if (this.ct % 4 === 0) {
        this.setPosition(ccp(float_random(-1, 1), float_random(-1, 1)));
      }
      for (let i = 0; i < this.debris.length; i++) {
        const particle = this.debris[i];
        particle.setPosition(CGPointAdd(ccp(0, -10), particle.position));
        particle.setRotation(particle.rotation + particle.v_r);
      }
    }
  }

  should_continue() {
    return this.ct >= END_AT;
  }

  force_continue() {
    this.ct = END_AT;
  }
}
