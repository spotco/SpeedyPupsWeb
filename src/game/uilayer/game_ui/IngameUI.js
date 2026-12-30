import {
  CCSprite,
  CSF_CCSprite,
  CCMenu,
  CCMenuItem,
  CCMenuItemSprite,
  CCMenuItemImage,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  ccc3,
  CGPointZero,
  CGRectMake,
} from '../../../cocos/index.js';
import { Common } from '../../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS } from '../../../util/Resource.js';
import { FileCache } from '../../../util/FileCache.js';
import {
  AudioManager,
  SFX_MENU_UP,
  SFX_READY,
  SFX_GO,
} from '../../../util/AudioManager.js';
import {
  GEventDispatcher,
  GEvent,
  GEventType_PAUSE,
} from '../../../util/GEventDispatcher.js';
import { UserInventory } from '../../../user/UserInventory.js';
import { GameItemCommon, Item_NOITEM } from '../../../user/GameItemCommon.js';
import { GameControlImplementation } from '../../core/GameControlImplementation.js';
import {
  ChallengeRecord,
  ChallengeType_COLLECT_BONES,
  ChallengeType_FIND_SECRET,
  ChallengeType_TIMED,
  ChallengeType_BOSSRUSH,
} from '../../challenge/Challenge.js';
import { UICommon } from '../UICommon.js';
import { UIEnemyAlert } from '../UIEnemyAlert.js';
import { UIWaterAlert } from '../UIWaterAlert.js';

const GAMEENGINE_INF_LIVES = -99;
const k_OBJ = 2;
const tag_readynotif_label = 234;

export class MRectCCMenuItemImage extends CCMenuItemImage {
  rect() {
    const r = super.rect();
    return CGRectMake(r.origin.x, r.origin.y, r.size.width + 20, r.size.height + 20);
  }
}

export class MainSlotItemPane extends CCMenuItemSprite {
  constructor(targetOrBlock = null, selector = null) {
    super(targetOrBlock, selector);
    this.w1 = null;
    this.w2 = null;
    this.cur_item = Item_NOITEM;
    this.slot = 0;
  }

  static invpane_size() {
    return FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'itemslot_small');
  }

  static objscale() {
    return 1;
  }

  static cons_window() {
    const sz = MainSlotItemPane.invpane_size();
    const wid = sz.size.width;
    const hei = sz.size.height;
    const windowSpr = CCSprite.spriteWithTexture(Resource.get_tex(TEX_UI_INGAMEUI_SS), sz);
    const obj = CCSprite.node();
    obj.setScale(MainSlotItemPane.objscale());
    obj.setPosition(ccp(wid * 0.5, hei * 0.5));
    windowSpr.addChild(obj, 0, k_OBJ);
    return windowSpr;
  }

  static cons_pt(pt, cb, s = 0) {
    const w1 = MainSlotItemPane.cons_window();
    const w2 = MainSlotItemPane.cons_window();
    Common.set_zoom_pos_align(w1, w2, 1.2);
    const item = MainSlotItemPane.itemFromNormalSprite(
      w1,
      w2,
      cb ? cb.target : null,
      cb ? cb.selector : null
    );
    item.set_w1(w1, w2);
    item.set_slot(s);
    item.setPosition(pt);
    return item;
  }

  set_w1(tw1, tw2) {
    this.w1 = tw1;
    this.w2 = tw2;
  }

  set_slot(i) {
    this.slot = i;
  }

  get_slot() {
    return this.slot;
  }

  set_locked(t) {
    this.setIsEnabled(!t);
    const op = t ? 150 : 200;
    if (this.w1) {
      const o1 = this.w1.getChildByTag(k_OBJ);
      if (o1) o1.setOpacity(op);
    }
    if (this.w2) {
      const o2 = this.w2.getChildByTag(k_OBJ);
      if (o2) o2.setOpacity(op);
    }
    this.setOpacity(op);
  }

  set_item(item) {
    this.cur_item = item;
    const tr = GameItemCommon.texrect_from(item);
    const sprites = [this.w1, this.w2];
    for (let i = 0; i < sprites.length; i++) {
      const s = sprites[i];
      if (!s) continue;
      const obj = s.getChildByTag(k_OBJ);
      if (obj) {
        obj.setTexture(tr.tex);
        obj.setTextureRect(tr.rect);
        obj.setOpacity(200);
      }
    }
  }
}

function getItemLenbarDefaultPos() {
  return Common.screen_pctwid(0.82, 0.09);
}

function getItemLenbarHiddenPos() {
  return Common.screen_pctwid(0.82, -0.2);
}

export class IngameUI extends CCSprite {
  static cons() {
    return IngameUI.node();
  }

  constructor() {
    super();
    this._last_item = Item_NOITEM;
    this._ct = 0;
    this._last_g = null;

    this.item_duration_pct = 0;
    this.item_slot_notify_anim_sc = 1;
    this.current_disp_score = 0;
    this.last_time = '';

    const csf = CC_CONTENT_SCALE_FACTOR();
    const uiTex = Resource.get_tex(TEX_UI_INGAMEUI_SS);

    const pauseicon = CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseicon')
    );
    const pauseiconzoom = CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseicon')
    );
    UICommon.set_zoom_pos_align(pauseicon, pauseiconzoom, 1.4);

    const ingamepause = MRectCCMenuItemImage.itemFromNormalSprite(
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

    this.enemy_alert_ui = UIEnemyAlert.cons();
    this.enemy_alert_ui.setVisible(false);
    this.addChild(this.enemy_alert_ui);

    this.water_alert_ui = UIWaterAlert.cons();
    this.addChild(this.water_alert_ui);

    this.ingame_ui_item_slot = MainSlotItemPane.cons_pt(
      Common.screen_pctwid(0.93, 0.09),
      Common.cons_callback(this, this.itemslot_use),
      0
    );
    this.ingame_ui_item_slot.setScale(0.75 * csf);
    this.ingame_ui_item_slot.setOpacity(120);

    // Interactive toggle area over the item bar when Clock slow-mo is active
    this.clock_toggle_item = CCMenuItem.itemWithTarget(this, this.clock_toggle);
    this.clock_toggle_item.setContentSize(160, 50);
    this.clock_toggle_item.setPosition(getItemLenbarDefaultPos());
    this.clock_toggle_item.setVisible(false);
    this.clock_toggle_item.setIsEnabled(false);

    const ingame_ui = CCMenu.menuWithItems(
      ingamepause,
      this.ingame_ui_item_slot,
      this.clock_toggle_item
    );
    ingame_ui.setAnchorPoint(ccp(0, 0));
    ingame_ui.setPosition(ccp(0, 0));
    this.addChild(ingame_ui);

    this.itemlenbarroot = CSF_CCSprite.node();
    const itemlenbarback = CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'item_timebaremptytex')
    );
    this.itemlenbarroot.addChild(itemlenbarback);

    this.itemlenbarfill = CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'item_timebarfulltex')
    );
    this.itemlenbarroot.addChild(this.itemlenbarfill);

    itemlenbarback.setAnchorPoint(ccp(0, 0.5));
    this.itemlenbarfill.setAnchorPoint(ccp(0, 0.5));
    itemlenbarback.setPosition(ccp(-68 / csf, 0));
    this.itemlenbarfill.setPosition(ccp(-68 / csf, 0));

    this.itemlenbarroot.addChild(
      CCSprite.spriteWithTexture(
        uiTex,
        FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'item_timebar')
      )
    );
    this.itemlenbarroot.setPosition(getItemLenbarHiddenPos());
    this.itemlenbar_target_pos = getItemLenbarHiddenPos();

    this.addChild(this.itemlenbarroot);
    this.itemlenbarfill.setScaleX(0.5);
    for (let i = 0; i < this.itemlenbarroot.children.length; i++) {
      this.itemlenbarroot.children[i].setOpacity(175);
    }

    this.itemlenbaricon = CCSprite.node();
    this.itemlenbaricon.setPosition(ccp(52.5 / csf, 0));
    this.itemlenbaricon.setScale(0.8);
    this.itemlenbaricon.setOpacity(200);
    this.itemlenbarroot.addChild(this.itemlenbaricon);

    this.readynotif = CSF_CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'item_ready')
    );
    this.readynotif.setPosition(Common.screen_pctwid(0.855, 0.18));
    this.readynotif.setOpacity(220);
    this.addChild(this.readynotif);
    this.readynotif.setVisible(false);

    const readynotif_label = Common.cons_label_pos(
      CGPointZero,
      ccc3(0, 0, 0),
      15,
      'Tap!'
    ).set_scale(1 / csf);
    readynotif_label.setPosition(Common.pct_of_obj(this.readynotif, 0.5, 0.61));
    readynotif_label.setOpacity(150);
    this.readynotif.addChild(readynotif_label, 0, tag_readynotif_label);

    this.challengedescbg = CSF_CCSprite.spriteWithTexture(
      uiTex,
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
    this.item_slot_notify_anim_sc = 1;

    // score disp
    this.scoredispbg = CSF_CCSprite.node().pos(Common.screen_pctwid(0.01, 0.98));

    const score_disp_back = CCSprite.spriteWithTexture(
      uiTex,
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
      uiTex,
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
    this.bones_disp = this.cons_icon_section_pos(
      ccp(disp_icon_pos.x, disp_icon_pos.y),
      'ingame_ui_bone_icon'
    );
    disp_icon_pos.y -= 24;
    this.lives_disp = this.cons_icon_section_pos(
      ccp(disp_icon_pos.x, disp_icon_pos.y),
      'ingame_ui_lives_icon'
    );
    disp_icon_pos.y -= 24;
    this.time_disp = this.cons_icon_section_pos(
      ccp(disp_icon_pos.x, disp_icon_pos.y),
      'ingame_ui_time_icon'
    );
  }

  cons_icon_section_pos(section_pos, icon) {
    const uiTex = Resource.get_tex(TEX_UI_INGAMEUI_SS);
    const bone_disp_section = CSF_CCSprite.node().pos(section_pos);
    const bone_disp_bg = CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'challengedescbg')
    ).anchor_pt(ccp(0, 1));
    bone_disp_bg.setScaleX(0.5);
    bone_disp_bg.setScaleY(0.5);
    bone_disp_bg.setOpacity(80);
    bone_disp_section.addChild(bone_disp_bg);
    this.addChild(bone_disp_section);

    const bone_disp_icon = CCSprite.spriteWithTexture(
      uiTex,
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

  pause() {
    if (this.parent && typeof this.parent.pause === 'function') {
      this.parent.pause();
    } else {
      GEventDispatcher.immediate_event(GEvent.cons_type(GEventType_PAUSE));
    }
    AudioManager.playsfx(SFX_MENU_UP);
    Resource.unload_textures();
  }

  itemslot_use() {
    if (this.parent && typeof this.parent.itemslot_use === 'function') {
      this.parent.itemslot_use();
    } else if (this._last_g && UserInventory.get_current_gameitem() !== Item_NOITEM) {
      GameItemCommon.use_item(UserInventory.get_current_gameitem(), this._last_g, true);
    }
  }

  clock_toggle() {
    if (this._last_g && this._last_g.player && this._last_g.player.is_clockeffect()) {
      GameControlImplementation.set_clockbutton_hold(
        !GameControlImplementation.get_clockbutton_hold()
      );
    }
  }

  enable_challengedesc_type(type) {
    this.scoredispbg.setVisible(false);
    this.challengedescbg.setVisible(true);
    const challengetr = ChallengeRecord.get_for(type);
    this.challengedescincon.setTexture(challengetr.tex);
    this.challengedescincon.setTextureRect(challengetr.rect);
    this.challengedesc.setString('');
  }

  set_challengedesc_string(str) {
    this.challengedesc.setString(str);
  }

  update(g) {
    if (!g) return;
    this._last_g = g;
    this._ct++;

    const csf = CC_CONTENT_SCALE_FACTOR();
    this.item_slot_notify_anim_sc =
      this.item_slot_notify_anim_sc - (this.item_slot_notify_anim_sc - 1) / 3;
    this.ingame_ui_item_slot.setScale(this.item_slot_notify_anim_sc * csf);

    this.enemy_alert_ui.update(g);
    this.water_alert_ui.update(g);

    const numBones = typeof g.get_num_bones === 'function' ? g.get_num_bones() : 0;
    const lives = typeof g.get_lives === 'function' ? g.get_lives() : 0;
    const time = typeof g.get_time === 'function' ? g.get_time() : 0;

    this.bones_disp.set_label(`${numBones}`);
    this.lives_disp.set_label(
      `\u00B7 ${lives === GAMEENGINE_INF_LIVES ? '\u221E' : lives}`
    );
    this.time_disp.set_label(UICommon.parse_gameengine_time(time));

    this.itemlenbarroot.setPosition(
      ccp(
        this.itemlenbarroot.position.x +
          (this.itemlenbar_target_pos.x - this.itemlenbarroot.position.x) / 4.0,
        this.itemlenbarroot.position.y +
          (this.itemlenbar_target_pos.y - this.itemlenbarroot.position.y) / 4.0
      )
    );

    const notifLabel = this.readynotif.getChildByTag(tag_readynotif_label);
    const isClock = Boolean(g.player && typeof g.player.is_clockeffect === 'function' && g.player.is_clockeffect());

    if (this.item_duration_pct > 0) {
      this.itemlenbarroot.setVisible(true);
      this.ingame_ui_item_slot.setVisible(false);
      this.itemlenbarfill.setScaleX(this.item_duration_pct);
      this.itemlenbar_target_pos = getItemLenbarDefaultPos();

      this.clock_toggle_item.setVisible(isClock);
      this.clock_toggle_item.setIsEnabled(isClock);

      if (isClock && !GameControlImplementation.get_clockbutton_hold()) {
        if (notifLabel) notifLabel.set_label('Slow!');
        this.readynotif.setVisible(true);
        this.itemlenbaricon.setScale(1);
      } else {
        if (isClock && GameControlImplementation.get_clockbutton_hold()) {
          this.itemlenbaricon.setScale(1.3);
        } else {
          this.itemlenbaricon.setScale(1);
        }
        if (isClock) {
          if (notifLabel) notifLabel.set_label('Fast!');
          this.readynotif.setVisible(true);
        } else {
          this.readynotif.setVisible(false);
        }
      }
    } else {
      this.itemlenbar_target_pos = getItemLenbarHiddenPos();
      this.clock_toggle_item.setVisible(false);
      this.clock_toggle_item.setIsEnabled(false);

      this.ingame_ui_item_slot.set_locked(false);
      const curGameItem = UserInventory.get_current_gameitem();
      if (curGameItem !== Item_NOITEM) {
        this.readynotif.setVisible(true);
        this.ingame_ui_item_slot.setVisible(true);
        if (this._last_item !== curGameItem) {
          this.update_item_slot();
        }
        this.readynotif.setVisible(Math.trunc(this._ct / 25) % 2 === 0);
        if (notifLabel) notifLabel.set_label('Tap!');
      } else {
        this.ingame_ui_item_slot.set_locked(true);
        this.readynotif.setVisible(false);
        this.ingame_ui_item_slot.setVisible(false);
      }
    }
    this._last_item = UserInventory.get_current_gameitem();

    if (this.challengedescbg.visible) {
      const cinfo = typeof g.get_challenge === 'function' ? g.get_challenge() : null;
      let tar_str = 'top lel';
      if (cinfo) {
        if (cinfo.type === ChallengeType_COLLECT_BONES) {
          if (numBones >= cinfo.ct) {
            this.challengedesc.setColor(ccc3(0, 255, 0));
          } else {
            this.challengedesc.setColor(ccc3(200, 30, 30));
          }
          tar_str = `${numBones}/${cinfo.ct}`;
        } else if (cinfo.type === ChallengeType_FIND_SECRET) {
          const numSecrets = typeof g.get_num_secrets === 'function' ? g.get_num_secrets() : 0;
          if (numSecrets >= cinfo.ct) {
            this.challengedesc.setColor(ccc3(0, 255, 0));
          } else {
            this.challengedesc.setColor(ccc3(200, 30, 30));
          }
          tar_str = `${numSecrets}/${cinfo.ct}`;
        } else if (cinfo.type === ChallengeType_TIMED) {
          const tm = cinfo.ct - time;
          const cur_time = UICommon.parse_gameengine_time(tm);
          if (
            cur_time !== this.last_time &&
            (cur_time === '0:02' || cur_time === '0:01' || cur_time === '0:00')
          ) {
            AudioManager.playsfx(SFX_READY);
          }

          if (tm <= 0) {
            if (cur_time === '0:00') {
              const last_color = this.challengedesc.color;
              if (last_color.g !== 186) {
                AudioManager.playsfx(SFX_GO);
              }
              this.challengedesc.setColor(ccc3(255, 186, 0));
              tar_str = cur_time;
            } else {
              this.challengedesc.setColor(ccc3(255, 0, 0));
              tar_str = 'failed';
            }
          } else {
            tar_str = cur_time;
            this.challengedesc.setColor(ccc3(200, 30, 30));
          }

          this.last_time = cur_time;
        } else if (cinfo.type === ChallengeType_BOSSRUSH) {
          let tar = null;
          const objs = g.game_objects || [];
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
      }
      this.challengedesc.set_label(tar_str);
    } else {
      this.update_scoredisp(g);
    }
  }

  update_scoredisp(g) {
    const targetScore = g && g.score ? g.score.get_score() : 0;
    if (this.current_disp_score !== targetScore) {
      if (Math.abs(targetScore - this.current_disp_score) > 1) {
        this.current_disp_score =
          this.current_disp_score + (targetScore - this.current_disp_score) / 4;
      } else {
        this.current_disp_score = targetScore;
      }
    }

    const imult = Math.trunc(g && g.score ? g.score.get_multiplier() : 1);
    this.scoredisp.set_label(`${Math.trunc(this.current_disp_score)}`);
    this.multdisp.set_label(`${imult}`);
  }

  set_enemy_alert_ui_ct(i) {
    this.enemy_alert_ui.set_ct(i);
  }

  set_item_duration_pct(f, item) {
    this.item_duration_pct = f;

    const curitem = GameItemCommon.texrect_from(item);
    this.itemlenbaricon.setTexture(curitem.tex);
    this.itemlenbaricon.setTextureRect(curitem.rect);

    if (f === 0) {
      this.itemlenbar_target_pos = getItemLenbarHiddenPos();
    }
  }

  update_item_slot() {
    this.ingame_ui_item_slot.set_item(UserInventory.get_current_gameitem());
  }

  animslot_notification() {
    this.item_slot_notify_anim_sc = 2;
  }
}
