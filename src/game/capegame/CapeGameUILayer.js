import {
  CCNode,
  CCLayer,
  CCLayerColor,
  CCSprite,
  CSF_CCSprite,
  CCMenu,
  CCMenuItemImage,
  CCDirector,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  ccc3,
  ccc4,
  CGRectMake,
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS, TEX_ITEM_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_MENU_UP, SFX_MENU_DOWN } from '../../util/AudioManager.js';
import {
  GEventDispatcher,
  GEvent,
  GEventType_QUIT,
  GEventType_RETRY_WITH_CALLBACK,
} from '../../util/GEventDispatcher.js';
import { ScoreManager } from '../../user/ScoreManager.js';
import { UICommon, MenuCurtains } from '../uilayer/UICommon.js';
import { MenuCommon } from '../../menu/MenuCommon.js';
import {
  BoneCollectUIAnimation,
  TreatCollectUIAnimation,
} from '../uilayer/BoneCollectUIAnimation.js';
import { MessageTitleCardAnimation } from '../uilayer/ChallengeInfoTitleCardAnimation.js';
import { ScoreComboAnimation } from '../uilayer/ScoreComboAnimation.js';
import {
  ChallengeRecord,
  ChallengeType_COLLECT_BONES,
  ChallengeType_FIND_SECRET,
  ChallengeType_BOSSRUSH,
} from '../challenge/Challenge.js';

const GameEngineLayerMode_GAMEEND = 0;

class CapeMRectCCMenuItemImage extends CCMenuItemImage {
  rect() {
    const r = super.rect();
    return CGRectMake(r.origin.x, r.origin.y, r.size.width + 20, r.size.height + 20);
  }
}

export class CapeGameUILayer extends CCLayer {
  static cons_g(g) {
    return CapeGameUILayer.node().cons(g);
  }

  constructor() {
    super();
    this.cape_game = null;
    this.ingame_ui = null;
    this.pause_ui = null;
    this.uianim_holder = null;
    this.uianims = [];

    this._bones_disp = null;
    this._lives_disp = null;
    this._time_disp = null;

    this.itemlenbarfill = null;
    this.itemlenbaricon = null;
    this.itemlenbarroot = null;

    this.pause_lives_disp = null;
    this.pause_bones_disp = null;
    this.pause_time_disp = null;
    this.pause_points_disp = null;
    this.pause_new_high_score_disp = null;

    this.curtains = null;

    this.challengedescbg = null;
    this.challengedescincon = null;
    this.challengedesc = null;

    this.scoredispbg = null;
    this.scoredisp = null;
    this.multdisp = null;
    this.multdisp_anim_t = 0;

    this.current_disp_score = 0;
    this.last_mult = 1;
    this.exit_to_gameover_menu = false;
  }

  cons(g) {
    this.cape_game = g;
    const mainGame = g ? g.get_main_game() : null;
    this.last_mult = mainGame && mainGame.score ? mainGame.score.get_multiplier() : 1;
    this.ingame_ui = CCNode.node();
    this.exit_to_gameover_menu = false;

    const csf = CC_CONTENT_SCALE_FACTOR();

    const pauseicon = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseicon')
    );
    const pauseiconzoom = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseicon')
    );
    UICommon.set_zoom_pos_align(pauseicon, pauseiconzoom, 1.4);

    const ingamepause = CapeMRectCCMenuItemImage.itemFromNormalSprite(
      pauseicon,
      pauseiconzoom,
      this,
      this.pause
    );
    ingamepause.setScale(csf);
    ingamepause.setPosition(
      ccp(
        Common.SCREEN().width - pauseicon.boundingBox().size.width * csf + 10,
        Common.SCREEN().height - pauseicon.boundingBox().size.height * csf + 10
      )
    );

    const ingame_ui_m = CCMenu.menuWithItems(ingamepause);
    ingame_ui_m.setAnchorPoint(ccp(0, 0));
    ingame_ui_m.setPosition(ccp(0, 0));
    this.ingame_ui.addChild(ingame_ui_m);

    this.itemlenbarroot = CSF_CCSprite.node();
    if (this.cape_game && this.cape_game.is_boss_capegame) {
      this.itembar_set_visible(false);
    }
    const itemlenbarback = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'item_timebaremptytex')
    );
    this.itemlenbarroot.addChild(itemlenbarback);

    this.itemlenbarfill = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'item_timebarfulltex')
    );
    this.itemlenbarroot.addChild(this.itemlenbarfill);

    itemlenbarback.setAnchorPoint(ccp(0, 0.5));
    this.itemlenbarfill.setAnchorPoint(ccp(0, 0.5));
    itemlenbarback.setPosition(ccp(-68 / csf, 0));
    this.itemlenbarfill.setPosition(ccp(-68 / csf, 0));

    this.itemlenbarroot.addChild(
      CCSprite.spriteWithTexture(
        Resource.get_tex(TEX_UI_INGAMEUI_SS),
        FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'item_timebar')
      )
    );
    this.itemlenbarroot.setPosition(Common.screen_pctwid(0.82, 0.09));

    this.ingame_ui.addChild(this.itemlenbarroot);
    this.itemlenbarfill.setScaleX(1);
    for (let i = 0; i < this.itemlenbarroot.children.length; i++) {
      this.itemlenbarroot.children[i].setOpacity(175);
    }

    this.itemlenbaricon = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_ITEM_SS),
      FileCache.get_cgrect_from_plist(
        TEX_ITEM_SS,
        g && g.is_boss_capegame ? 'item_rocket' : 'item_dogcape'
      )
    );
    this.itemlenbaricon.setPosition(ccp(52.5 / csf, 0));
    this.itemlenbaricon.setScale(0.8);
    this.itemlenbaricon.setOpacity(200);
    this.itemlenbarroot.addChild(this.itemlenbaricon);

    // challenge disp
    this.challengedescbg = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'challengedescbg')
    ).pos(Common.screen_pctwid(0.01, 0.98));
    this.challengedescbg.setAnchorPoint(ccp(0, 1));
    this.challengedescbg.csf_setScaleX(0.8);
    this.challengedescbg.csf_setScaleY(0.75);
    this.challengedescbg.setOpacity(80);
    this.addChild(this.challengedescbg);

    this.challengedesc = Common.cons_bmlabel_pos(ccp(0, 0), ccc3(0, 0, 0), 25, '');
    this.challengedesc.setPosition(Common.pct_of_obj(this.challengedescbg, 0.325, 0.5));
    this.challengedesc.setAnchorPoint(ccp(0, 0.5));
    this.challengedescbg.addChild(this.challengedesc);

    const challengetr = ChallengeRecord.get_for(ChallengeType_COLLECT_BONES);
    this.challengedescincon = CCSprite.spriteWithTexture(challengetr.tex, challengetr.rect).pos(
      Common.pct_of_obj(this.challengedescbg, 0.125, 0.5)
    );
    this.challengedescincon.setAnchorPoint(ccp(0.5, 0.5));
    this.challengedescincon.setScale(1.25);
    this.challengedescbg.addChild(this.challengedescincon);
    this.challengedescbg.setVisible(false);

    this.addChild(this.ingame_ui);

    this.uianim_holder = CCNode.node();
    this.ingame_ui.addChild(this.uianim_holder);
    this.uianims = [];

    // score disp
    this.scoredispbg = CSF_CCSprite.node().pos(Common.screen_pctwid(0.01, 0.98));

    const score_disp_back = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'challengedescbg')
    );
    score_disp_back.setAnchorPoint(ccp(0, 1));
    score_disp_back.setScaleX(0.8);
    score_disp_back.setScaleY(0.75);
    this.scoredispbg.addChild(score_disp_back);
    score_disp_back.setOpacity(80);

    this.scoredisp = Common.cons_bmlabel_pos(
      Common.pct_of_obj(score_disp_back, 0.075, 0.95 - 1),
      ccc3(200, 30, 30),
      24,
      ''
    ).anchor_pt(ccp(0, 1));
    this.scoredispbg.addChild(this.scoredisp);

    // combo disp
    const combo_disp_back = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'challengedescbg')
    );
    combo_disp_back.setPosition(Common.pct_of_obj(score_disp_back, 1.05 * 0.8, 0));
    combo_disp_back.setScaleX(0.3);
    combo_disp_back.setScaleY(0.75);
    combo_disp_back.setAnchorPoint(ccp(0, 1));
    this.scoredispbg.addChild(combo_disp_back);
    combo_disp_back.setOpacity(80);

    this.scoredispbg.addChild(
      Common.cons_label_pos(
        Common.pct_of_obj(score_disp_back, 1.05 * 0.8 + 0.09, 0.7 - 1 - 0.06),
        ccc3(200, 30, 30),
        10,
        'x'
      ).set_scale(1 / csf)
    );

    this.multdisp = Common.cons_bmlabel_pos(
      Common.pct_of_obj(score_disp_back, 1.05 * 0.8 + 0.15, 0.95 - 1),
      ccc3(200, 30, 30),
      24,
      ''
    ).anchor_pt(ccp(0, 1));
    this.scoredispbg.addChild(this.multdisp);
    this.addChild(this.scoredispbg);

    const disp_icon_pos = ccp(
      this.scoredispbg.position.x,
      this.scoredispbg.position.y - score_disp_back.boundingBox().size.height * csf - 5
    );
    this._bones_disp = this.cons_icon_section_pos(ccp(disp_icon_pos.x, disp_icon_pos.y), 'ingame_ui_bone_icon');
    disp_icon_pos.y -= 24;
    this._lives_disp = this.cons_icon_section_pos(ccp(disp_icon_pos.x, disp_icon_pos.y), 'ingame_ui_lives_icon');
    disp_icon_pos.y -= 24;
    this._time_disp = this.cons_icon_section_pos(ccp(disp_icon_pos.x, disp_icon_pos.y), 'ingame_ui_time_icon');

    const challenge = mainGame && typeof mainGame.get_challenge === 'function' ? mainGame.get_challenge() : null;
    if (challenge) {
      this.scoredispbg.setVisible(false);
      this.challengedescbg.setVisible(true);
      const tr = ChallengeRecord.get_for(challenge.type);
      this.challengedescincon.setTexture(tr.tex);
      this.challengedescincon.setTextureRect(tr.rect);
      this.challengedesc.setString('');
    }

    this.current_disp_score = mainGame && mainGame.score ? mainGame.score.get_score() : 0;

    this.cons_pause_ui();
    this.addChild(this.pause_ui);
    this.pause_ui.setVisible(false);

    return this;
  }

  cons_icon_section_pos(section_pos, icon) {
    const bone_disp_section = CSF_CCSprite.node().pos(section_pos);
    const bone_disp_bg = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'challengedescbg')
    ).anchor_pt(ccp(0, 1));
    bone_disp_bg.setScaleX(0.5);
    bone_disp_bg.setScaleY(0.5);
    bone_disp_bg.setOpacity(80);
    bone_disp_section.addChild(bone_disp_bg);
    this.addChild(bone_disp_section);

    const bone_disp_icon = CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, icon)
    );
    bone_disp_icon.setPosition(Common.pct_of_obj(bone_disp_bg, 0.15 * 0.5, -0.5 * 0.5));
    bone_disp_section.addChild(bone_disp_icon);

    const bones_text_disp = Common.cons_bmlabel_pos(
      Common.pct_of_obj(bone_disp_bg, 0.4 * 0.5, -0.5 * 0.5),
      ccc3(200, 30, 30),
      13,
      ''
    ).anchor_pt(ccp(0, 0.5));
    bone_disp_section.addChild(bones_text_disp);
    return bones_text_disp;
  }

  itembar_set_visible(b) {
    if (this.itemlenbarroot) {
      this.itemlenbarroot.setVisible(b);
    }
  }

  cons_pause_ui() {
    const scr = Common.SCREEN();
    const csf = CC_CONTENT_SCALE_FACTOR();
    this.pause_ui = CCLayerColor.layerWithColorWidthHeight(ccc4(50, 50, 50, 220), scr.width, scr.height);
    this.pause_ui.setAnchorPoint(ccp(0, 0));
    this.pause_ui.setPosition(ccp(0, 0));

    this.curtains = MenuCurtains.cons();
    this.pause_ui.addChild(this.curtains);

    this.pause_ui.addChild(
      Common.cons_label_pos(Common.screen_pctwid(0.5, 0.8), ccc3(255, 255, 255), 45, 'paused')
    );

    const disp_root = CCSprite.node();
    disp_root.setPosition(Common.screen_pctwid(0.575, 0.65));
    disp_root.setScale(0.85);
    this.pause_ui.addChild(disp_root);

    const bonesbg = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseinfobones')
    );
    disp_root.addChild(bonesbg);

    const livesbg = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseinfolives')
    );
    livesbg.setPosition(ccp(livesbg.position.x, livesbg.position.y - livesbg.boundingBox().size.height - 5));
    disp_root.addChild(livesbg);

    const timebg = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseinfoblank')
    );
    timebg.setPosition(ccp(livesbg.position.x, livesbg.position.y - livesbg.boundingBox().size.height - 5));
    disp_root.addChild(timebg);

    const pointsbg = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseinfoblank')
    );
    pointsbg.setPosition(ccp(timebg.position.x, timebg.position.y - livesbg.boundingBox().size.height - 10));
    pointsbg.csf_setScale(1.25);
    disp_root.addChild(pointsbg);

    const bgs = [timebg, bonesbg, livesbg, pointsbg];
    for (let i = 0; i < bgs.length; i++) {
      bgs[i].setOpacity(200);
    }

    this.pause_time_disp = Common.cons_label_pos(
      Common.pct_of_obj(timebg, 0.5, 0.5),
      ccc3(255, 255, 255),
      20,
      'Time: 0:00'
    ).set_scale(1 / csf);
    timebg.addChild(this.pause_time_disp);

    this.pause_bones_disp = Common.cons_label_pos(
      Common.pct_of_obj(bonesbg, 0.5, 0.5),
      ccc3(255, 255, 255),
      30,
      '0'
    ).set_scale(1 / csf);
    bonesbg.addChild(this.pause_bones_disp);

    this.pause_lives_disp = Common.cons_label_pos(
      Common.pct_of_obj(livesbg, 0.5, 0.5),
      ccc3(255, 255, 255),
      30,
      '0'
    ).set_scale(1 / csf);
    livesbg.addChild(this.pause_lives_disp);

    this.pause_points_disp = Common.cons_label_pos(
      Common.pct_of_obj(pointsbg, 0.5, 0.5),
      ccc3(255, 255, 255),
      20,
      ''
    ).set_scale(1 / csf);
    pointsbg.addChild(this.pause_points_disp);

    this.pause_new_high_score_disp = Common.cons_label_pos(
      Common.pct_of_obj(pointsbg, 1, 1),
      ccc3(255, 200, 20),
      10,
      'New Highscore!'
    )
      .anchor_pt(ccp(1, 1))
      .set_scale(1 / csf);
    pointsbg.addChild(this.pause_new_high_score_disp);

    const retrybutton = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'retrybutton',
      this,
      this.retry,
      Common.screen_pctwid(0.3, 0.32)
    );
    const playbutton = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'playbutton',
      this,
      this.unpause,
      Common.screen_pctwid(0.94, 0.9)
    );
    const backbutton = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'prevbutton',
      this,
      this.exit_to_menu,
      Common.screen_pctwid(0.3, 0.6)
    );

    const pausebuttons = CCMenu.menuWithItems(retrybutton, playbutton, backbutton);
    pausebuttons.setPosition(ccp(0, 0));
    this.pause_ui.addChild(pausebuttons);

    UICommon.button(playbutton, 'unpause', ccc3(255, 255, 255), 12);
    UICommon.button(retrybutton, 'retry', ccc3(255, 255, 255), 12);
    UICommon.button(backbutton, 'quit', ccc3(255, 255, 255), 12);

    this.schedule(this.update_pause_menu, 1 / 30.0);
  }

  update() {
    const toremove = [];
    for (let i = 0; i < this.uianims.length; i++) {
      const anim = this.uianims[i];
      anim.update();
      if (anim.ct <= 0) {
        this.uianim_holder.removeChild(anim, true);
        toremove.push(anim);
        if (typeof anim.repool === 'function') anim.repool();
      }
    }
    if (toremove.length > 0) {
      for (let i = 0; i < toremove.length; i++) {
        const idx = this.uianims.indexOf(toremove[i]);
        if (idx !== -1) this.uianims.splice(idx, 1);
      }
    }

    const mainGame = this.cape_game ? this.cape_game.get_main_game() : null;
    if (!mainGame) return;

    this.update_scoredisp(mainGame);

    const curMult = mainGame.score ? mainGame.score.get_multiplier() : 1;
    if (Math.floor(this.last_mult) < Math.floor(curMult)) {
      this.start_combo_anim(curMult);
    }
    this.last_mult = curMult;

    if (this.challengedescbg.visible) {
      let tar_str = 'top lel';
      const challenge = typeof mainGame.get_challenge === 'function' ? mainGame.get_challenge() : null;
      if (challenge && challenge.type === ChallengeType_FIND_SECRET) {
        const numSecrets = mainGame.get_num_secrets();
        if (numSecrets >= challenge.ct) {
          this.challengedesc.setColor(ccc3(0, 255, 0));
        } else {
          this.challengedesc.setColor(ccc3(200, 30, 30));
        }
        tar_str = `${numSecrets}/${challenge.ct}`;
      } else if (challenge && challenge.type === ChallengeType_BOSSRUSH) {
        let tar = null;
        const objs = mainGame.game_objects || [];
        for (let i = 0; i < objs.length; i++) {
          const o = objs[i];
          if (o && typeof o.get_display_count === 'function') {
            tar = o;
            break;
          }
        }
        this.challengedesc.setColor(ccc3(200, 30, 30));
        if (tar) {
          const cnt = tar.get_display_count();
          if (cnt >= 4) {
            this.challengedesc.setColor(ccc3(0, 255, 0));
          }
          tar_str = `${cnt}/4`;
        }
      }
      this.challengedesc.set_label(tar_str);
    }
  }

  start_combo_anim(combo) {
    const c = ScoreComboAnimation.cons_combo(combo);
    this.uianim_holder.addChild(c);
    this.uianims.push(c);
  }

  update_scoredisp(g) {
    const targetScore = g && g.score ? g.score.get_score() : 0;
    if (this.current_disp_score !== targetScore) {
      if (Math.abs(targetScore - this.current_disp_score) > 1) {
        this.current_disp_score = this.current_disp_score + (targetScore - this.current_disp_score) / 4;
      } else {
        this.current_disp_score = targetScore;
      }
    }
    const imult = Math.trunc(g && g.score ? g.score.get_multiplier() : 1);
    this.scoredisp.set_label(`${Math.trunc(this.current_disp_score)}`);
    this.multdisp.set_label(`${imult}`);
  }

  update_pause_menu() {
    if (this.curtains) {
      this.curtains.update();
    }
    if (this.exit_to_gameover_menu) {
      const kids = this.pause_ui.children;
      for (let i = 0; i < kids.length; i++) {
        if (!(kids[i] instanceof MenuCurtains)) {
          kids[i].setVisible(false);
        }
      }
      if (
        this.curtains &&
        Common.fuzzyeq_a(this.curtains.bg_curtain.position.y, this.curtains.bg_curtain_tpos.y, 1)
      ) {
        const mainGame = this.cape_game ? this.cape_game.get_main_game() : null;
        this.unschedule(this.update_pause_menu);
        if (mainGame) {
          mainGame.current_mode = GameEngineLayerMode_GAMEEND;
        }
        CCDirector.sharedDirector().popScene();
        if (mainGame && typeof mainGame.get_ui_layer === 'function') {
          const uiLayer = mainGame.get_ui_layer();
          if (uiLayer && typeof uiLayer.to_gameover_menu === 'function') {
            uiLayer.to_gameover_menu();
          }
        }
      }
    }
  }

  bones_disp() {
    return this._bones_disp;
  }

  lives_disp() {
    return this._lives_disp;
  }

  time_disp() {
    return this._time_disp;
  }

  update_pct(pct) {
    if (this.itemlenbarfill) {
      this.itemlenbarfill.setScaleX(pct);
    }
  }

  do_bone_collect_anim(start) {
    const b = BoneCollectUIAnimation.cons_start(start, Common.screen_pctwid(0, 1));
    this.uianim_holder.addChild(b);
    this.uianims.push(b);
  }

  do_treat_collect_anim(start) {
    const c = TreatCollectUIAnimation.cons_start(start, Common.screen_pctwid(0, 1));
    this.uianim_holder.addChild(c);
    this.uianims.push(c);
  }

  do_tutorial_anim() {
    const ua = MessageTitleCardAnimation.cons_msg('Touch to fly,\nand watch out for spikes!');
    this.uianim_holder.addChild(ua);
    this.uianims.push(ua);
  }

  pause() {
    AudioManager.playsfx(SFX_MENU_UP);
    if (this.curtains) {
      this.curtains.set_curtain_animstart_positions();
    }
    this.ingame_ui.setVisible(false);
    this.pause_ui.setVisible(true);

    this.pause_bones_disp.setString(this._bones_disp.string);
    this.pause_lives_disp.setString(this._lives_disp.string);
    this.pause_time_disp.setString(this._time_disp.string);

    const mainGame = this.cape_game ? this.cape_game.get_main_game() : null;
    const scoreVal = mainGame && mainGame.score ? mainGame.score.get_score() : 0;
    const curWorld = mainGame && mainGame.world_mode ? mainGame.world_mode.cur_world : 1;

    this.pause_points_disp.setString(`Score \u00B7 ${scoreVal}`);
    this.pause_new_high_score_disp.setVisible(ScoreManager.get_world_highscore(curWorld) < scoreVal);

    if (this.cape_game) {
      this.cape_game.pause(true);
    }
  }

  unpause() {
    AudioManager.playsfx(SFX_MENU_DOWN);
    this.ingame_ui.setVisible(true);
    this.pause_ui.setVisible(false);
    if (this.cape_game) {
      this.cape_game.pause(false);
    }
  }

  retry() {
    AudioManager.playsfx(SFX_MENU_DOWN);
    this.unschedule(this.update_pause_menu);
    const mainGame = this.cape_game ? this.cape_game.get_main_game() : null;
    CCDirector.sharedDirector().popScene();

    const uiLayer = mainGame && typeof mainGame.get_ui_layer === 'function' ? mainGame.get_ui_layer() : null;
    const cbv = uiLayer && typeof uiLayer.get_retry_callback === 'function' ? uiLayer.get_retry_callback() : null;
    if (cbv == null) {
      GEventDispatcher.push_event(GEvent.cons_type(GEventType_QUIT));
    } else {
      GEventDispatcher.push_event(GEvent.cons_type(GEventType_RETRY_WITH_CALLBACK).add_key('callback', cbv));
    }
  }

  exit_to_menu() {
    AudioManager.playsfx(SFX_MENU_DOWN);
    CCDirector.sharedDirector().resume();
    if (this.curtains) {
      this.curtains.bg_curtain_tpos = ccp(Common.SCREEN().width / 2.0, 0);
    }
    this.exit_to_gameover_menu = true;
  }

  exit() {
    this.unschedule(this.update_pause_menu);
    for (let i = 0; i < this.uianims.length; i++) {
      const anim = this.uianims[i];
      if (this.uianim_holder) this.uianim_holder.removeChild(anim, true);
      if (typeof anim.repool === 'function') anim.repool();
    }
    this.uianims.length = 0;
    this.cape_game = null;
  }

  cleanup() {
    for (let i = 0; i < this.uianims.length; i++) {
      const anim = this.uianims[i];
      if (this.uianim_holder) this.uianim_holder.removeChild(anim, true);
      if (typeof anim.repool === 'function') anim.repool();
    }
    this.uianims.length = 0;
    super.cleanup();
  }
}
