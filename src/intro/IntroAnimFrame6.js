import {
  CCSprite,
  CSF_CCSprite,
  CCSpriteFrame,
  RepeatFillSprite,
  CCAnimation,
  CCAnimate,
  CCCallFunc,
  CCSequence,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  CGPointZero,
} from '../cocos/index.js';
import { Common, CGPointAdd, int_random } from '../util/Common.js';
import { VecLib } from '../util/Vec3D.js';
import {
  Resource,
  TEX_INTRO_ANIM_SS,
  TEX_BG_SKY,
  TEX_BG_LAYER_3,
  TEX_BG_LAYER_1,
} from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import {
  AudioManager,
  SFX_BARK_LOW,
  SFX_BARK_MID,
  SFX_BARK_HIGH,
  SFX_JUMP,
  SFX_BOSS_ENTER,
  SFX_COPTER_FLYBY,
} from '../util/AudioManager.js';
import { BackgroundObject } from '../game/bglayer/BackgroundObject.js';
import { CloudGenerator } from '../game/bglayer/CloudGenerator.js';
import { IntroAnimFrame } from './IntroAnimFrame.js';

const GROUNDHEI = 50;
const PHASE_RUNIN = 0;
const PHASE_JUMPING_FLYOUT = 1;
const PHASE_SCROLLUP = 2;
const PHASE_LOGOIN = 3;
const END_AT = 600;

const DOG3_POS1 = 'DOG3_POS1';
const DOG2_POS1 = 'DOG2_POS1';
const DOG1_POS1 = 'DOG1_POS1';
const COPTER_POS1 = 'COPTER_POS1';
const COPTER_POS2 = 'COPTER_POS2';
const DOG3_POS2 = 'DOG3_POS2';
const DOG2_POS2 = 'DOG2_POS2';
const DOG1_POS2 = 'DOG1_POS2';
const SWAPPED_TO_ANIMATED_LOGO = 'SWAPPED_TO_ANIMATED_LOGO';

class CCSprite_SetChildOpacity extends CCSprite {
  setOpacity(opacity) {
    super.setOpacity(opacity);
    for (let i = 0; i < this.children.length; i++) {
      this.children[i].setOpacity(opacity);
    }
  }
}

class DogSprite extends CSF_CCSprite {
  constructor() {
    super();
    this.run = null;
    this.jumpAnim = null;
    this.current = null;
    this.vy = 0;
    this.ct = 0;

    this.shadow = CCSprite.node();
    this.shadowbody = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame6_shadow')
    );
    this.shadowbody.setScale(0.5);
    this.shadowbody.setOpacity(180);
    this.shadow.addChild(this.shadowbody);

    this.body = CCSprite.node();
    this.body.setAnchorPoint(ccp(0.5, 0));
    this.addChild(this.shadow);
    this.addChild(this.body);
  }

  set_runanim(run, jump) {
    this.run = run;
    this.jumpAnim = jump;
    this.body.runAction(this.run);
    this.current = this.run;
  }

  anim_run() {
    if (this.current !== this.run) {
      this.body.stopAllActions();
      this.body.runAction(this.run);
    }
    this.current = this.run;
  }

  anim_jump() {
    if (this.current !== this.jumpAnim) {
      this.body.stopAllActions();
      this.body.runAction(this.jumpAnim);
    }
    this.current = this.jumpAnim;
  }

  go_to_pos(pos, div) {
    this.setPosition(ccp(this.position.x + (pos.x - this.position.x) / div, this.position.y));
  }

  update() {
    const dtScale = Common.get_dt_Scale();
    this.body.setPosition(ccp(this.body.position.x, this.body.position.y + this.vy * dtScale));
    this.vy -= 0.5 * dtScale;
    if (this.body.position.y < 0) {
      this.body.setPosition(ccp(this.body.position.x, 0));
    }

    if (!this.on_ground()) {
      this.anim_jump();
      const vdir_vec = VecLib.cons_x(30, this.vy, 0);
      this.body.setRotation(VecLib.get_rotation(vdir_vec, 0) + 180);
      const unconstr_sc = (150 - this.body.position.y) / 150;
      this.shadow.setScale(unconstr_sc >= 0 ? unconstr_sc : 0);
    } else {
      this.anim_run();
      this.body.setRotation(this.body.rotation / 5);
      this.shadow.setScale(1);
    }
  }

  update_random_jump(dog) {
    if (this.on_ground()) {
      this.ct--;
      if (this.ct <= 0) {
        this.ct = int_random(0, 20);
        this.jump();
        if (dog === 1) {
          AudioManager.playsfx(SFX_BARK_LOW);
        } else if (dog === 2) {
          AudioManager.playsfx(SFX_BARK_HIGH);
        } else if (dog === 3) {
          AudioManager.playsfx(SFX_BARK_MID);
        }
      }
    }
  }

  jump() {
    this.vy = 7;
    AudioManager.playsfx(SFX_JUMP);
  }

  on_ground() {
    return this.body.position.y <= 0;
  }
}

export class IntroAnimFrame6 extends IntroAnimFrame {
  static cons() {
    return IntroAnimFrame6.node();
  }

  constructor() {
    super();
    this.phase = PHASE_RUNIN;
    this.flags = new Set();

    this.sky = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG_SKY), 0, 0);
    Common.scale_to_fit_screen_y(this.sky);
    this.clouds = CloudGenerator.cons();
    this.backhills = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG_LAYER_3), 0.025, 0.1);
    Common.scale_to_fit_screen_y(this.backhills);
    this.fronthills = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG_LAYER_1), 0.1, 0.15);
    Common.scale_to_fit_screen_y(this.fronthills);

    this.addChild(this.sky);
    this.addChild(this.clouds);
    this.addChild(this.backhills);
    this.addChild(this.fronthills);

    this.scroll_pos = ccp(CGPointZero.x, CGPointZero.y);

    this.ground = RepeatFillSprite.cons_tex(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame6_groundtex'),
      6 * CC_CONTENT_SCALE_FACTOR()
    );
    this.ground.setScale(1 / (3 - CC_CONTENT_SCALE_FACTOR()));
    this.ground.setPosition(ccp(0, GROUNDHEI + 10));
    this.addChild(this.ground);

    this.cons_anims();

    this.dog1 = DogSprite.node();
    this.dog1.set_runanim(this.dog1_run, this.dog1_jump);
    this.dog1.setPosition(ccp(-100 * CC_CONTENT_SCALE_FACTOR(), GROUNDHEI));
    this.dog1.body.setScale(0.7);
    this.dog1.shadow.setScale(1.1);
    this.addChild(this.dog1);

    this.dog2 = DogSprite.node();
    this.dog2.set_runanim(this.dog2_run, this.dog2_jump);
    this.dog2.setPosition(ccp(-100 * CC_CONTENT_SCALE_FACTOR(), GROUNDHEI));
    this.dog2.body.setScale(0.7);
    this.dog2.shadow.setScale(0.875);
    this.addChild(this.dog2);

    this.dog3 = DogSprite.node();
    this.dog3.set_runanim(this.dog3_run, this.dog3_jump);
    this.dog3.setPosition(ccp(-100 * CC_CONTENT_SCALE_FACTOR(), GROUNDHEI));
    this.dog3.body.setScale(0.7);
    this.dog3.shadow.setScale(0.925);
    this.addChild(this.dog3);

    this.copter = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame4_cage')
    );
    this.copter.setPosition(Common.screen_pctwid(0.6, 1.4));
    this.copter.csf_setScale(0.8);
    this.addChild(this.copter);

    this.copter_shadow = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'frame6_shadow')
    );
    this.copter_shadow.setOpacity(180);
    this.update_copter_shadow();
    this.addChild(this.copter_shadow);

    this.dog1_tar_pos = ccp(this.dog1.position.x, this.dog1.position.y);
    this.dog2_tar_pos = ccp(this.dog2.position.x, this.dog2.position.y);
    this.dog3_tar_pos = ccp(this.dog3.position.x, this.dog3.position.y);
    this.copter_tar_pos = ccp(this.copter.position.x, this.copter.position.y);

    this.ct = 0;

    this.logo_flyin = CCSprite_SetChildOpacity.node();
    this.logo_flyin.setPosition(Common.screen_pctwid(0.5, 0.7));
    this.addChild(this.logo_flyin);

    this.logo_flyin_base = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'logo_flyin_base')
    );
    this.logo_flyin.addChild(this.logo_flyin_base);

    this.logo_flyin_circle = CSF_CCSprite.node();
    this.logo_flyin_circle.runAction(this.logoempty);
    this.logo_flyin.addChild(this.logo_flyin_circle);

    this.logo_flyin_pups = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'logo_flyin_pups')
    );
    this.logo_flyin.addChild(this.logo_flyin_pups);

    this.logo_flyin_speedy = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'logo_flyin_speedy')
    );
    this.logo_flyin.addChild(this.logo_flyin_speedy);

    this.logo_flyin_circle.setPosition(ccp(0, 300));
    this.logo_flyin_pups.setPosition(ccp(-500, 0));
    this.logo_flyin_speedy.setPosition(ccp(500, 0));

    this.logo_flyin.setOpacity(0);
    this.logo_flyin.setVisible(false);

    this.ok_to_exit = false;
  }

  update_copter_shadow() {
    this.copter_shadow.setPosition(ccp(this.copter.position.x - 13, GROUNDHEI));
    const unconstr_sc = (300 - (this.copter.position.y - GROUNDHEI)) / 300;
    this.copter_shadow.csf_setScale((unconstr_sc >= 0 ? unconstr_sc : 0) * 2.2);
  }

  update() {
    const dtScale = Common.get_dt_Scale();
    this.ct += dtScale;
    this.ground.setPosition(ccp((Math.trunc(this.ground.position.x) - 5) % 254, this.ground.position.y));

    this.scroll_pos.x += 4 * dtScale;
    this.clouds.update_posx(this.scroll_pos.x, this.scroll_pos.y);
    this.backhills.update_posx(this.scroll_pos.x, this.scroll_pos.y);
    this.fronthills.update_posx(this.scroll_pos.x, this.scroll_pos.y);

    this.update_copter_shadow();

    if (this.phase === PHASE_RUNIN) {
      this.update_phase_runin();
    } else if (this.phase === PHASE_JUMPING_FLYOUT) {
      this.update_phase_jumping_flyout();
    } else if (this.phase === PHASE_SCROLLUP) {
      this.update_phase_scrollup();
    } else if (this.phase === PHASE_LOGOIN) {
      this.update_phase_logo_in();
    }

    this.dog1.shadowbody.setOpacity(180);
    this.dog2.shadowbody.setOpacity(180);
    this.dog3.shadowbody.setOpacity(180);
    this.copter_shadow.setOpacity(180);
  }

  update_phase_logo_in() {
    this.logo_flyin.setVisible(true);
    if (this.logo_flyin.opacity < 255) {
      this.logo_flyin.setOpacity(Math.min(255, this.logo_flyin.opacity + 15));
    } else if (!Common.fuzzyeq_a(this.logo_flyin_speedy.position.x, 0, 0.1)) {
      this.logo_flyin_circle.setPosition(
        ccp(
          this.logo_flyin_circle.position.x + (25 - this.logo_flyin_circle.position.x) / 10,
          this.logo_flyin_circle.position.y + (25 - this.logo_flyin_circle.position.y) / 10
        )
      );
      this.logo_flyin_pups.setPosition(
        ccp(
          this.logo_flyin_pups.position.x - this.logo_flyin_pups.position.x / 10,
          this.logo_flyin_pups.position.y - this.logo_flyin_pups.position.y / 10
        )
      );
      this.logo_flyin_speedy.setPosition(
        ccp(
          this.logo_flyin_speedy.position.x - this.logo_flyin_speedy.position.x / 10,
          this.logo_flyin_speedy.position.y - this.logo_flyin_speedy.position.y / 10
        )
      );
    } else if (!this.flags.has(SWAPPED_TO_ANIMATED_LOGO)) {
      this.flags.add(SWAPPED_TO_ANIMATED_LOGO);
      AudioManager.playsfx(SFX_BARK_MID);
      const reptrig = CCCallFunc.actionWithTarget(this, this.to_logo_jump);
      this.logo_flyin_circle.stopAllActions();
      this.logo_flyin_circle.runAction(CCSequence.actions(this.logojump, reptrig));
    }
  }

  to_logo_jump() {
    this.logo_flyin_circle.stopAllActions();
    this.logo_flyin_circle.runAction(this.logobounce);
    this.ok_to_exit = true;
  }

  update_phase_scrollup() {
    const mvdown = ccp(0, -5);
    const objs = [this.dog1, this.dog2, this.dog3, this.ground];
    for (let i = 0; i < objs.length; i++) {
      objs[i].setPosition(CGPointAdd(objs[i].position, mvdown));
    }
    this.dog1.on_ground() ? this.dog1.go_to_pos(this.dog1_tar_pos, 65.0) : this.dog1.update();
    this.dog2.on_ground() ? this.dog2.go_to_pos(this.dog2_tar_pos, 65.0) : this.dog2.update();
    this.dog3.on_ground() ? this.dog3.go_to_pos(this.dog3_tar_pos, 65.0) : this.dog3.update();

    this.scroll_pos.y += 50;
    this.clouds.setPosition(ccp(this.clouds.position.x, this.clouds.position.y - 1));

    if (this.ct > 400) {
      this.phase = PHASE_LOGOIN;
      this.logo_flyin.setOpacity(0);
    }
  }

  update_phase_jumping_flyout() {
    if (this.ct < 220) {
      this.dog1.update_random_jump(1);
      this.dog2.update_random_jump(2);
      this.dog3.update_random_jump(3);

      this.dog1.update();
      this.dog2.update();
      this.dog3.update();
    } else {
      this.dog1.on_ground() ? this.dog1.go_to_pos(this.dog1_tar_pos, 65.0) : this.dog1.update();
      this.dog2.on_ground() ? this.dog2.go_to_pos(this.dog2_tar_pos, 65.0) : this.dog2.update();
      this.dog3.on_ground() ? this.dog3.go_to_pos(this.dog3_tar_pos, 65.0) : this.dog3.update();
    }

    if (this.ct >= 200 && !this.flags.has(COPTER_POS2)) {
      this.flags.add(COPTER_POS2);
      this.copter_tar_pos = Common.screen_pctwid(1.5, 1.5);
      AudioManager.playsfx(SFX_COPTER_FLYBY);
    } else if (this.ct >= 220 && !this.flags.has(DOG3_POS2)) {
      this.flags.add(DOG3_POS2);
      this.dog3_tar_pos = ccp(Common.SCREEN().width * 1.4, GROUNDHEI);
    } else if (this.ct >= 240 && !this.flags.has(DOG2_POS2)) {
      this.flags.add(DOG2_POS2);
      this.dog2_tar_pos = ccp(Common.SCREEN().width * 1.4, GROUNDHEI);
    } else if (this.ct >= 260 && !this.flags.has(DOG1_POS2)) {
      this.flags.add(DOG1_POS2);
      this.dog1_tar_pos = ccp(Common.SCREEN().width * 1.4, GROUNDHEI);
    }

    this.copter.setPosition(
      ccp(
        this.copter.position.x + (this.copter_tar_pos.x - this.copter.position.x) / 15.0,
        this.copter.position.y + (this.copter_tar_pos.y - this.copter.position.y) / 15.0
      )
    );

    if (this.ct >= 300) {
      this.phase = PHASE_SCROLLUP;
    }
  }

  update_phase_runin() {
    if (this.ct >= 20 && !this.flags.has(DOG3_POS1)) {
      this.flags.add(DOG3_POS1);
      this.dog3_tar_pos = ccp(190, GROUNDHEI);
    } else if (this.ct >= 40 && !this.flags.has(DOG2_POS1)) {
      this.flags.add(DOG2_POS1);
      this.dog2_tar_pos = ccp(115, GROUNDHEI);
    } else if (this.ct > 60 && !this.flags.has(DOG1_POS1)) {
      this.flags.add(DOG1_POS1);
      this.dog1_tar_pos = ccp(50, GROUNDHEI);
    } else if (this.ct > 80 && !this.flags.has(COPTER_POS1)) {
      this.flags.add(COPTER_POS1);
      this.copter_tar_pos = Common.screen_pctwid(0.8, 0.7);
      AudioManager.playsfx(SFX_BOSS_ENTER);
    }

    this.dog1.go_to_pos(this.dog1_tar_pos, 25.0);
    this.dog2.go_to_pos(this.dog2_tar_pos, 25.0);
    this.dog3.go_to_pos(this.dog3_tar_pos, 25.0);
    this.copter.setPosition(
      ccp(
        this.copter.position.x + (this.copter_tar_pos.x - this.copter.position.x) / 15.0,
        this.copter.position.y + (this.copter_tar_pos.y - this.copter.position.y) / 15.0
      )
    );

    if (this.ct > 100) {
      this.phase = PHASE_JUMPING_FLYOUT;
      this.dog1.ct = int_random(7, 20);
      this.dog2.ct = int_random(17, 30);
      this.dog3.ct = int_random(0, 15);
    }
  }

  should_continue() {
    return this.ct >= END_AT && this.ok_to_exit;
  }

  force_continue() {
    this.ct = END_AT;
    this.ok_to_exit = true;
  }

  cons_anims() {
    this.dog3_run = Common.cons_anim(
      ['dog1_run_angry0', 'dog1_run_angry1', 'dog1_run_angry2', 'dog1_run_angry3'],
      0.11,
      TEX_INTRO_ANIM_SS
    );
    this.dog2_run = Common.cons_anim(
      ['dog5_run_angry0', 'dog5_run_angry1', 'dog5_run_angry2', 'dog5_run_angry3'],
      0.09,
      TEX_INTRO_ANIM_SS
    );
    this.dog1_run = Common.cons_anim(
      ['dog6_run_angry0', 'dog6_run_angry1', 'dog6_run_angry2', 'dog6_run_angry3'],
      0.1,
      TEX_INTRO_ANIM_SS
    );

    this.dog3_jump = Common.cons_anim(['dog1_run_angry0'], 0.1, TEX_INTRO_ANIM_SS);
    this.dog2_jump = Common.cons_anim(['dog5_run_angry0'], 0.1, TEX_INTRO_ANIM_SS);
    this.dog1_jump = Common.cons_anim(['dog6_run_angry0'], 0.1, TEX_INTRO_ANIM_SS);

    this.logojump = this.cons_logojump_anim();
    this.logobounce = this.cons_logobounce_anim();
    this.logoempty = this.cons_logo_empty();
  }

  cons_logo_empty() {
    const tar = TEX_INTRO_ANIM_SS;
    const texture = Resource.get_tex(tar);
    const animFrames = [
      CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'logo_headcircle_0')),
    ];
    return CCAnimate.actionWithAnimation(CCAnimation.animationWithFrames(animFrames, 0.1), false);
  }

  cons_logojump_anim() {
    const tar = TEX_INTRO_ANIM_SS;
    const texture = Resource.get_tex(tar);
    const keys = [
      'logo_headcircle_0',
      'logo_headcircle_1',
      'logo_headcircle_2',
      'logo_headcircle_3',
      'logo_headcircle_4',
    ];
    const animFrames = keys.map((k) =>
      CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, k))
    );
    return CCAnimate.actionWithAnimation(CCAnimation.animationWithFrames(animFrames, 0.1), false);
  }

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
}
