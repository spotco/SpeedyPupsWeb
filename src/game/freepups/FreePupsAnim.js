import {
  CCScene,
  CCLayer,
  CCLayerColor,
  CCSprite,
  CSF_CCSprite,
  RepeatFillSprite,
  CCMenu,
  CCDirector,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  ccc3,
  ccc4,
  CGPointZero,
} from '../../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_INTRO_ANIM_SS, TEX_UI_INGAMEUI_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import {
  AudioManager,
  BGM_GROUP_JINGLE,
  SFX_SPIN,
  SFX_ROCKBREAK,
  SFX_BOP,
  SFX_BARK_HIGH,
  SFX_FANFARE_WIN,
} from '../../util/AudioManager.js';
import { GEventDispatcher, GEvent, GEventType_QUIT } from '../../util/GEventDispatcher.js';
import {
  FreeRunStartAtManager,
  FreeRunStartAt_WORLD2,
  FreeRunStartAt_WORLD3,
  WorldNum_1,
  WorldNum_2,
  WorldNum_3,
} from '../../user/FreeRunStartAtManager.js';
import { ScoreManager } from '../../user/ScoreManager.js';
import { Lab1BGLayerSet } from '../bglayer/Lab1BGLayerSet.js';
import { Lab2BGLayerSet } from '../bglayer/Lab2BGLayerSet.js';
import { Lab3BGLayerSet } from '../bglayer/Lab3BGLayerSet.js';
import { LabHandRail } from '../gameobject/LabHandRail.js';
import {
  FreeRunStartAtUnlockUIAnimation,
  FreePupsUIAnimation,
} from '../uilayer/FreeRunStartAtUnlockUIAnimation.js';
import { UICommon, MenuCurtains } from '../uilayer/UICommon.js';
import { MenuCommon } from '../../menu/MenuCommon.js';
import { Player } from '../player/Player.js';

export const FreePupsAnimMode_RUNIN = 0;
export const FreePupsAnimMode_ROLL = 1;
export const FreePupsAnimMode_BREAKANDFALL = 2;
export const FreePupsAnimMode_MENU = 3;

const tFADEOUTLAYER = 51;
const GAMEENGINE_INF_LIVES = -99;

class CCSprite_WithVel extends CSF_CCSprite {
  constructor() {
    super();
    this.vx = 0;
    this.vy = 0;
    this.vr = 0;
  }
}

export class FreePupsAnim extends CCLayer {
  static scene_with(worldnum, g) {
    const rtv = CCScene.node();
    rtv.addChild(FreePupsAnim.node().cons_with(worldnum, g));

    const fadeout_layer = CCLayerColor.layerWithColor(ccc4(0, 0, 0, 0));
    fadeout_layer.setOpacity(0);
    rtv.addChild(fadeout_layer, 0, tFADEOUTLAYER);
    return rtv;
  }

  constructor() {
    super();
    this.run_anim = null;
    this.roll_anim = null;
    this.cage_base = null;
    this.dog = null;
    this.cage_bottom = null;
    this.cage_top = null;
    this.mode = FreePupsAnimMode_RUNIN;
    this.cage_on_ground = false;
    this.pups = [];
    this.uianim = null;
    this.worldunlock_anim = null;
    this.menu_ui = null;
    this.curtains = null;
    this.g = null;
    this.shake_ct = 0;
    this.shake_intensity = 0;
    this.ground_level = 0;
  }

  cons_with(labnum, _g) {
    this.g = _g;
    this.cons_anim();

    if (labnum === WorldNum_1) {
      const set = Lab1BGLayerSet.cons();
      set.update(null, 0, 0);
      this.addChild(set);
      if (!FreeRunStartAtManager.get_can_start_at(FreeRunStartAt_WORLD2)) {
        FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD2);
        this.worldunlock_anim = FreeRunStartAtUnlockUIAnimation.cons_for_unlocking(FreeRunStartAt_WORLD2);
      }
    } else if (labnum === WorldNum_2) {
      const set = Lab2BGLayerSet.cons();
      set.update(null, 0, 0);
      this.addChild(set);
      if (!FreeRunStartAtManager.get_can_start_at(FreeRunStartAt_WORLD3)) {
        FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD3);
        this.worldunlock_anim = FreeRunStartAtUnlockUIAnimation.cons_for_unlocking(FreeRunStartAt_WORLD3);
      }
    } else if (labnum === WorldNum_3) {
      const set = Lab3BGLayerSet.cons();
      set.update(null, 0, 0);
      this.addChild(set);
    }

    const csf = CC_CONTENT_SCALE_FACTOR();
    const groundRect = FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'pupcage_lab_groundtex');
    this.ground_level = groundRect.size.height * 0.5 * csf - 10 / csf;

    const ground = RepeatFillSprite.cons_tex(Resource.get_tex(TEX_INTRO_ANIM_SS), groundRect, 6);
    ground.setScale(0.5 * csf);
    ground.setPosition(ccp(0, this.ground_level + 7 / csf));
    this.addChild(ground);

    const rail = LabHandRail.cons_pt1(ccp(0, 0), ccp(Common.SCREEN().width * 2, 0));
    rail.setPosition(ccp(0, this.ground_level));
    rail.do_render = true;
    rail.setScale(0.7);
    this.addChild(rail, 2);

    const cage_start = Common.screen_pctwid(0.65, 0.7);

    const cage_chain = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'pupcage_chain')
    );
    cage_chain.csf_setScale(0.7);
    cage_chain.setAnchorPoint(ccp(0.5, 0));
    cage_chain.setPosition(ccp(cage_start.x, cage_start.y + 20));
    this.addChild(cage_chain);

    this.cage_base = CCSprite_WithVel.node();
    this.cage_base.setPosition(cage_start);
    this.cage_base.setScale(0.7);
    this.addChild(this.cage_base);

    this.cage_bottom = CCSprite_WithVel.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'pupcage_open_bottom')
    );
    this.cage_base.addChild(this.cage_bottom);

    this.cage_top = CCSprite_WithVel.spriteWithTexture(
      Resource.get_tex(TEX_INTRO_ANIM_SS),
      FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'pupcage_open_top')
    );
    this.cage_top.setPosition(ccp(0, 55));
    this.cage_base.addChild(this.cage_top);

    this.dog = CCSprite_WithVel.node();
    this.dog.runAction(this.run_anim);
    this.dog.setAnchorPoint(ccp(0.5, 0));
    this.dog.csf_setScale(0.7);
    this.dog.setPosition(ccp(-75, this.ground_level));
    this.addChild(this.dog);

    this.mode = FreePupsAnimMode_RUNIN;
    this.cage_on_ground = false;
    this.pups = [];
    Common.unset_dt();

    this.uianim = FreePupsUIAnimation.cons();
    this.addChild(this.uianim, 4);

    this.schedule(this.update);
    this.cons_menu_ui_worldnum(labnum);
    return this;
  }

  cons_menu_ui_worldnum(worldnum) {
    this.menu_ui = CCSprite.node();
    this.addChild(this.menu_ui, 50);
    this.menu_ui.setVisible(false);
    this.menu_ui.addChild(CCLayerColor.layerWithColor(ccc4(50, 50, 50, 200)));

    this.curtains = MenuCurtains.cons();
    this.menu_ui.addChild(this.curtains);

    const worldNumInt = worldnum === WorldNum_3 ? 3 : worldnum === WorldNum_2 ? 2 : 1;
    this.menu_ui.addChild(
      Common.cons_label_pos(
        Common.screen_pctwid(0.5, 0.8),
        ccc3(255, 255, 255),
        45,
        `World ${worldNumInt} Complete!`
      )
    );

    const disp_root = CCSprite.node();
    disp_root.setPosition(Common.screen_pctwid(0.5, 0.575));
    disp_root.setScale(0.85);
    this.menu_ui.addChild(disp_root);

    const timebg = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseinfoblank')
    );
    disp_root.addChild(timebg);

    const bonesbg = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseinfobones')
    );
    bonesbg.setPosition(ccp(timebg.position.x, timebg.position.y - timebg.boundingBox().size.height - 5));
    disp_root.addChild(bonesbg);

    const livesbg = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseinfolives')
    );
    livesbg.setPosition(ccp(bonesbg.position.x, bonesbg.position.y - bonesbg.boundingBox().size.height - 5));
    disp_root.addChild(livesbg);

    const pointsbg = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseinfoblank')
    );
    pointsbg.setPosition(ccp(bonesbg.position.x, livesbg.position.y - livesbg.boundingBox().size.height - 15));
    pointsbg.csf_setScale(1.3);
    disp_root.addChild(pointsbg);

    const bgSprites = [timebg, bonesbg, livesbg, pointsbg];
    for (let i = 0; i < bgSprites.length; i++) {
      bgSprites[i].setOpacity(200);
    }

    const csf = CC_CONTENT_SCALE_FACTOR();
    const gTime = this.g && typeof this.g.get_time === 'function' ? this.g.get_time() : 0;
    const gBones = this.g && typeof this.g.get_num_bones === 'function' ? this.g.get_num_bones() : 0;
    const gLives = this.g && typeof this.g.get_lives === 'function' ? this.g.get_lives() : 0;
    const gScore = this.g && this.g.score && typeof this.g.score.get_score === 'function' ? this.g.score.get_score() : 0;
    const curWorld = this.g && this.g.world_mode ? this.g.world_mode.cur_world : worldnum;

    const pause_time_disp = Common.cons_label_pos(
      Common.pct_of_obj(timebg, 0.5, 0.5),
      ccc3(255, 255, 255),
      20,
      `Time: ${UICommon.parse_gameengine_time(gTime)}`
    ).set_scale(1 / csf);
    timebg.addChild(pause_time_disp);

    const pause_bones_disp = Common.cons_label_pos(
      Common.pct_of_obj(bonesbg, 0.5, 0.5),
      ccc3(255, 255, 255),
      30,
      `${gBones}`
    ).set_scale(1 / csf);
    bonesbg.addChild(pause_bones_disp);

    const pause_lives_disp = Common.cons_label_pos(
      Common.pct_of_obj(livesbg, 0.5, 0.5),
      ccc3(255, 255, 255),
      30,
      `${gLives === GAMEENGINE_INF_LIVES ? '\u221E' : gLives}`
    ).set_scale(1 / csf);
    livesbg.addChild(pause_lives_disp);

    const pause_points_disp = Common.cons_label_pos(
      Common.pct_of_obj(pointsbg, 0.5, 0.5),
      ccc3(255, 255, 255),
      20,
      `Points: ${gScore}`
    ).set_scale(1 / csf);
    pointsbg.addChild(pause_points_disp);

    const new_high_score_disp = Common.cons_label_pos(
      Common.pct_of_obj(pointsbg, 1, 1),
      ccc3(255, 200, 20),
      10,
      'New Highscore!'
    )
      .anchor_pt(ccp(1, 1))
      .set_scale(1 / csf);
    pointsbg.addChild(new_high_score_disp);
    new_high_score_disp.setVisible(ScoreManager.get_world_highscore(curWorld) < gScore);
    ScoreManager.set_world(worldnum, gScore);

    const nextbutton = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'nextbutton',
      this,
      this.next,
      Common.screen_pctwid(0.7, 0.45)
    );
    const backbutton = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'homebutton',
      this,
      this.exit_to_menu,
      Common.screen_pctwid(0.3, 0.45)
    );

    const pausebuttons = CCMenu.menuWithItems(nextbutton, backbutton);
    pausebuttons.setPosition(ccp(0, 0));
    this.menu_ui.addChild(pausebuttons);

    UICommon.button(nextbutton, 'Continue', ccc3(255, 255, 255), 12);
    UICommon.button(backbutton, 'To Menu', ccc3(255, 255, 255), 12);

    if (this.worldunlock_anim != null) {
      this.menu_ui.addChild(this.worldunlock_anim);
    }
  }

  next() {
    const mainGame = this.g;
    this.exit();
    if (mainGame && typeof mainGame.exit_to_next_world === 'function') {
      mainGame.exit_to_next_world();
    } else {
      GEventDispatcher.immediate_event(GEvent.cons_type(GEventType_QUIT));
    }
  }

  exit_to_menu() {
    this.exit();
    GEventDispatcher.immediate_event(GEvent.cons_type(GEventType_QUIT));
  }

  open_menu() {
    AudioManager.playbgm_imm(BGM_GROUP_JINGLE);
    this.mode = FreePupsAnimMode_MENU;
  }

  shake_for(ct, intensity) {
    this.shake_ct = ct;
    this.shake_intensity = intensity;
  }

  get_shake_offset() {
    if (this.shake_ct <= 0) return CGPointZero;
    const t = float_random(-3.14, 3.14);
    const v = VecLib.scale(VecLib.cons_x(Math.cos(t), Math.sin(t), 0), float_random(0, this.shake_intensity));
    return ccp(v.x, v.y);
  }

  update(dt) {
    Common.set_dt(dt);
    const dtScale = Common.get_dt_Scale();
    if (this.uianim) {
      this.uianim.update();
    }

    if (this.parent) {
      if (this.shake_ct > 0) {
        this.shake_ct -= dtScale;
        this.parent.setPosition(this.get_shake_offset());
      } else {
        this.parent.setPosition(CGPointZero);
      }
    }

    if (this.mode === FreePupsAnimMode_RUNIN) {
      this.dog.setPosition(CGPointAdd(this.dog.position, ccp(3 * dtScale, 0)));

      if (this.dog.position.x > Common.SCREEN().width * 0.35) {
        this.mode = FreePupsAnimMode_ROLL;
        this.dog.stopAllActions();
        this.dog.runAction(this.roll_anim);
        AudioManager.playsfx(SFX_SPIN);
      }
    } else if (this.mode === FreePupsAnimMode_ROLL) {
      const target_pt = CGPointAdd(this.cage_base.position, ccp(-40, -35));
      const dir_v = VecLib.scale(
        VecLib.normalize(VecLib.cons_x(target_pt.x - this.dog.position.x, target_pt.y - this.dog.position.y, 0)),
        6 * dtScale
      );
      this.dog.setPosition(CGPointAdd(this.dog.position, ccp(dir_v.x, dir_v.y)));

      if (this.dog.position.x >= target_pt.x) {
        this.mode = FreePupsAnimMode_BREAKANDFALL;
        this.dog.vx = -4.5;
        this.dog.vy = 7;
        AudioManager.playsfx(SFX_ROCKBREAK);
        this.shake_for(20, 4);
      }
    } else if (this.mode === FreePupsAnimMode_BREAKANDFALL) {
      this.dog.setPosition(CGPointAdd(this.dog.position, ccp(this.dog.vx * dtScale, this.dog.vy * dtScale)));
      if (this.dog.vx < 0) {
        this.dog.vy -= 0.3 * dtScale;
        if (this.dog.position.y <= this.ground_level) {
          this.dog.vx = 4;
          this.dog.vy = 0;
          this.dog.setPosition(ccp(this.dog.position.x, this.ground_level));
          this.dog.stopAllActions();
          this.dog.runAction(this.run_anim);
        }
      }

      if (!this.cage_on_ground) {
        this.cage_base.setPosition(CGPointAdd(this.cage_base.position, ccp(0, -7 * dtScale)));
        const cage_groundlevel = this.ground_level + this.cage_bottom.boundingBox().size.height * 0.5 * 0.7 - 10;
        if (this.cage_base.position.y <= cage_groundlevel) {
          this.cage_on_ground = true;
          this.shake_for(20, 4);
          this.cage_base.setPosition(ccp(this.cage_base.position.x, cage_groundlevel));
          this.cage_top.vx = 3;
          this.cage_top.vy = 6;
          AudioManager.playsfx(SFX_BOP);
          this.cage_bottom.setTextureRect(FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'pupcage_empty_back'));
          this.reorderChild(this.cage_base, 1);

          for (let i = 0; i < 8; i++) {
            const pup = CCSprite_WithVel.spriteWithTexture(
              Resource.get_tex(TEX_INTRO_ANIM_SS),
              FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, i % 2 === 0 ? 'pupcage_pup_0' : 'pupcage_pup_1')
            );
            pup.setPosition(ccp(float_random(-20, 20), float_random(-10, 10)));
            pup.vx = float_random(1, 6) * (i < 4 ? -1 : 1);
            pup.vy = float_random(3, 13);
            pup.vr = float_random(-10, 10);
            this.pups.push(pup);
            this.cage_base.addChild(pup);
          }

          AudioManager.playsfx(SFX_BARK_HIGH);
          AudioManager.playsfx_after_do(SFX_FANFARE_WIN, Common.cons_callback(this, this.open_menu));

          this.cage_base.addChild(
            CSF_CCSprite.spriteWithTexture(
              Resource.get_tex(TEX_INTRO_ANIM_SS),
              FileCache.get_cgrect_from_plist(TEX_INTRO_ANIM_SS, 'pupcage_empty_bars')
            )
          );
        }
      } else {
        this.cage_top.setPosition(
          CGPointAdd(this.cage_top.position, ccp(this.cage_top.vx * dtScale, this.cage_top.vy * dtScale))
        );
        this.cage_top.setRotation(this.cage_top.rotation + 10 * dtScale);
        this.cage_top.vy -= 0.3 * dtScale;

        for (let i = 0; i < this.pups.length; i++) {
          const pup = this.pups[i];
          pup.setPosition(CGPointAdd(pup.position, ccp(pup.vx * dtScale, pup.vy * dtScale)));
          pup.setRotation(pup.rotation + pup.vr * dtScale);
          pup.vy -= 0.3 * dtScale;
        }
      }
    } else if (this.mode === FreePupsAnimMode_MENU) {
      this.menu_ui.setVisible(true);
      this.curtains.update();

      if (this.worldunlock_anim != null) {
        this.worldunlock_anim.update();
      }
    }
  }

  exit() {
    if (this.parent) {
      this.parent.setPosition(CGPointZero);
    }
    this.unscheduleAllSelectors();
    this.removeAllChildrenWithCleanup(true);
    CCDirector.sharedDirector().popScene();
  }

  cons_anim() {
    const ch = Player.get_character();
    this.run_anim = Common.cons_anim(['run_0', 'run_1', 'run_2', 'run_3'], 0.1, ch);
    this.roll_anim = Common.cons_anim(['roll_0', 'roll_1', 'roll_2', 'roll_3'], 0.05, ch);
  }
}
