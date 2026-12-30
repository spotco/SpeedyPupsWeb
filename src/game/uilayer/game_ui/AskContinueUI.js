import {
  CCLayerColor,
  CCSprite,
  CSF_CCSprite,
  CCMenu,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  ccc3,
  ccc4,
  CGPointZero,
} from '../../../cocos/index.js';
import { Common, CGPointAdd } from '../../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS, TEX_ITEM_SS } from '../../../util/Resource.js';
import { FileCache } from '../../../util/FileCache.js';
import {
  AudioManager,
  SFX_FANFARE_LOSE,
  SFX_FANFARE_WIN,
  SFX_READY,
  SFX_BONE,
  SFX_FAIL,
} from '../../../util/AudioManager.js';
import {
  GEventType_IAP_SUCCESS,
  GEventType_IAP_FAIL,
} from '../../../util/GEventDispatcher.js';
import { UserInventory } from '../../../user/UserInventory.js';
import { Player } from '../../player/Player.js';
import { MenuCommon } from '../../../menu/MenuCommon.js';
import { MenuCurtains } from '../UICommon.js';
import { BoneCollectUIAnimation } from '../BoneCollectUIAnimation.js';

export const AskContinueUI_COUNTDOWN = 0;
export const AskContinueUI_COUNTDOWN_PAUSED = 1;
export const AskContinueUI_YES_TRANSFER_MONEY = 2;
export const AskContinueUI_YES_RUNOUT = 3;
export const AskContinueUI_TRANSITION_TO_GAMEOVER = 4;
export const AskContinueUI_IAP = 5;

export const AskContinueUI_MODE = {
  COUNTDOWN: AskContinueUI_COUNTDOWN,
  COUNTDOWN_PAUSED: AskContinueUI_COUNTDOWN_PAUSED,
  YES_TRANSFER_MONEY: AskContinueUI_YES_TRANSFER_MONEY,
  YES_RUNOUT: AskContinueUI_YES_RUNOUT,
  TRANSITION_TO_GAMEOVER: AskContinueUI_TRANSITION_TO_GAMEOVER,
  IAP: AskContinueUI_IAP,
};

export class AskContinueUI extends CCSprite {
  static cons() {
    return AskContinueUI.node();
  }

  constructor() {
    super();

    this.player_anim_ct = 0;
    this.mod_ct = 0;
    this.curmode = AskContinueUI_COUNTDOWN;
    this.countdown_disp_scale = 3;
    this.countdown_ct = 10;
    this.continue_cost = 1;
    this.actual_cost = 1;
    this.actual_next_continue_price = 1;
    this.continue_price_pane_pulse_t = 0;
    this.bone_anims = [];

    const scr = Common.SCREEN();
    const csf = CC_CONTENT_SCALE_FACTOR();
    const uiTex = Resource.get_tex(TEX_UI_INGAMEUI_SS);

    this.ask_continue_ui = CCLayerColor.layerWithColorWidthHeight(
      ccc4(50, 50, 50, 220),
      scr.width,
      scr.height
    );

    const charKey = Player.get_character();
    this.playericon = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(charKey),
      FileCache.get_cgrect_from_plist(charKey, 'hit_3')
    ).pos(Common.screen_pctwid(0.5, 0.4));
    this.ask_continue_ui.addChild(this.playericon);

    this.curtains = MenuCurtains.cons();
    this.ask_continue_ui.addChild(this.curtains);

    this.ask_continue_ui.addChild(
      CSF_CCSprite.spriteWithTexture(
        uiTex,
        FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'spotlight')
      ).pos(Common.screen_pctwid(0.5, 0.6))
    );

    this.continue_logo = CSF_CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'continue')
    ).pos(Common.screen_pctwid(0.5, 0.8));
    this.ask_continue_ui.addChild(this.continue_logo);

    const yes = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'yesbutton',
      this,
      this.continue_yes,
      Common.screen_pctwid(0.3, 0.4)
    );
    const no = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'nobutton',
      this,
      this.continue_no,
      Common.screen_pctwid(0.7, 0.4)
    );

    this.yesnomenu = CCMenu.menuWithItems(yes, no);
    this.yesnomenu.setPosition(CGPointZero);
    this.ask_continue_ui.addChild(this.yesnomenu);

    this.countdown_disp = Common.cons_label_pos(
      Common.screen_pctwid(0.5, 0.575),
      ccc3(200, 30, 30),
      50,
      ''
    );
    this.ask_continue_ui.addChild(this.countdown_disp);

    // continue price pane, below yes button
    this.continue_price_pane = CSF_CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'continue_price_bg')
    ).pos(Common.screen_pctwid(0.3, 0.25));
    this.continue_price_pane.addChild(
      CCSprite.spriteWithTexture(
        uiTex,
        FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'menu_prize_fewcoin')
      )
        .pos(Common.pct_of_obj(this.continue_price_pane, 0.35, 0.25))
        .set_scale(0.5)
    );
    this.continue_price_pane.addChild(
      Common.cons_label_pos(
        Common.pct_of_obj(this.continue_price_pane, 0.5, 0.625),
        ccc3(0, 0, 0),
        10,
        'price'
      ).set_scale(1 / csf)
    );
    this.continue_price_pane.addChild(
      Common.cons_label_pos(
        Common.pct_of_obj(this.continue_price_pane, 0.525, 0.275),
        ccc3(200, 30, 30),
        8,
        'x'
      ).set_scale(1 / csf)
    );
    this.continue_price = Common.cons_label_pos(
      Common.pct_of_obj(this.continue_price_pane, 0.6, 0.275),
      ccc3(200, 30, 30),
      18,
      ''
    )
      .anchor_pt(ccp(0, 0.5))
      .set_scale(1 / csf);
    this.continue_price_pane.addChild(this.continue_price);
    this.ask_continue_ui.addChild(this.continue_price_pane);

    // total coins pane, bottom right
    const total_bones_pane = CSF_CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'continue_total_bg')
    ).pos(Common.screen_pctwid(0.89, 0.075));
    total_bones_pane.addChild(
      CCSprite.spriteWithTexture(
        uiTex,
        FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'menu_prize_fewcoin')
      )
        .pos(Common.pct_of_obj(total_bones_pane, 0.15, 0.3))
        .set_scale(0.5)
    );
    total_bones_pane.addChild(
      Common.cons_label_pos(
        Common.pct_of_obj(total_bones_pane, 0.325, 0.75),
        ccc3(0, 0, 0),
        10,
        'Total Coins'
      ).set_scale(1 / csf)
    );
    this.total_disp = Common.cons_label_pos(
      Common.pct_of_obj(total_bones_pane, 0.3, 0.325),
      ccc3(200, 30, 30),
      20,
      ''
    )
      .anchor_pt(ccp(0, 0.5))
      .set_scale(1 / csf);
    total_bones_pane.addChild(this.total_disp);
    this.ask_continue_ui.addChild(total_bones_pane);

    this.addChild(this.ask_continue_ui);
  }

  start_countdown(cost) {
    AudioManager.sto_prev_group();
    AudioManager.bgm_stop();
    AudioManager.playsfx_after_do(
      SFX_FANFARE_LOSE,
      Common.cons_callback(AudioManager, AudioManager.play_jingle)
    );

    const kids = this.ask_continue_ui.children;
    for (let i = 0; i < kids.length; i++) {
      kids[i].setVisible(true);
    }

    this.curtains.set_curtain_animstart_positions();
    this.countdown_ct = 10;
    this.mod_ct = 1;
    this.countdown_disp_scale = 3;
    this.actual_cost = cost;
    this.continue_cost = cost;

    this.countdown_disp.setVisible(true);
    this.yesnomenu.setVisible(true);

    const charKey = Player.get_character();
    this.playericon.setTexture(Resource.get_tex(charKey));
    this.playericon.setTextureRect(FileCache.get_cgrect_from_plist(charKey, 'hit_3'));
    this.playericon.setPosition(Common.screen_pctwid(0.5, 0.4));

    this.continue_price_pane.setTextureRect(
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'continue_price_bg')
    );

    this.curmode = AskContinueUI_COUNTDOWN;

    this.schedule(this.update, 1 / 30.0);
    this.countdown_disp.setString(`${this.countdown_ct}`);
    this.continue_price.setString(`${cost}`);
    this.total_disp.setString(`${UserInventory.get_current_coins()}`);
  }

  update(delta) {
    Common.set_dt(delta);
    this.mod_ct++;

    this.curtains.update();

    if (this.curmode === AskContinueUI_COUNTDOWN) {
      this.update_countdown();
      this.continue_price_pane.setVisible(true);
    } else if (this.curmode === AskContinueUI_YES_TRANSFER_MONEY) {
      this.update_transfer_bones();
      this.continue_price_pane.setVisible(false);
    } else if (this.curmode === AskContinueUI_YES_RUNOUT) {
      this.update_runout();
      this.continue_price_pane.setVisible(false);
    } else if (this.curmode === AskContinueUI_TRANSITION_TO_GAMEOVER) {
      this.continue_price_pane.setVisible(false);
      if (
        Common.fuzzyeq_a(this.curtains.bg_curtain.position.y, this.curtains.bg_curtain_tpos.y, 1)
      ) {
        this.to_gameover_screen();
      }
    }
  }

  stop_countdown() {
    this.unschedule(this.update);
  }

  continue_no() {
    this.curmode = AskContinueUI_TRANSITION_TO_GAMEOVER;
    this.curtains.bg_curtain_tpos = ccp(Common.SCREEN().width / 2.0, 0);
    const kids = this.ask_continue_ui.children;
    for (let i = 0; i < kids.length; i++) {
      if (kids[i] !== this.curtains) {
        kids[i].setVisible(false);
      }
    }
  }

  continue_yes() {
    if (UserInventory.get_current_coins() >= this.continue_cost) {
      AudioManager.todos_remove_all();
      this.countdown_disp.setVisible(false);
      UserInventory.add_coins(-this.continue_cost);
      this.countdown_ct = 1;
      this.yesnomenu.setVisible(false);

      this.actual_next_continue_price = this.continue_cost;

      this.continue_price_pane.setTextureRect(
        FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'continue_price_bg_nopoke')
      );
      this.curmode = AskContinueUI_YES_TRANSFER_MONEY;
    } else {
      // Offline HTML5 port: IAP coin purchase disabled; provide immediate audio feedback
      AudioManager.playsfx(SFX_FAIL);
    }
  }

  dispatch_event(evt) {
    if (evt.type === GEventType_IAP_SUCCESS) {
      this.curmode = AskContinueUI_COUNTDOWN;
      this.countdown_ct = 10;
      this.total_disp.setString(`${UserInventory.get_current_coins()}`);
    } else if (evt.type === GEventType_IAP_FAIL) {
      this.curmode = AskContinueUI_COUNTDOWN;
    }
  }

  update_countdown() {
    this.countdown_disp_scale = this.countdown_disp_scale - (this.countdown_disp_scale - 1) / 3;
    this.countdown_disp.setScale(this.countdown_disp_scale);

    this.continue_price_pane.csf_setScale(Math.sin(this.continue_price_pane_pulse_t) * 0.25 + 1);
    this.continue_price_pane_pulse_t += 0.075;

    if (this.mod_ct % 30 === 0) {
      this.countdown_ct--;
      this.countdown_disp.setString(`${this.countdown_ct}`);
      this.countdown_disp_scale = 3;

      if (this.countdown_ct === 3 || this.countdown_ct === 2 || this.countdown_ct === 1) {
        AudioManager.playsfx(SFX_READY);
      }

      if (this.countdown_ct <= 0) {
        this.continue_no();
        return;
      }
    }
  }

  update_transfer_bones() {
    const toremove = [];
    for (let idx = 0; idx < this.bone_anims.length; idx++) {
      const anim = this.bone_anims[idx];
      anim.update();
      if (anim.ct <= 0) {
        this.removeChild(anim, true);
        toremove.push(anim);
        anim.repool();
      }
    }
    if (toremove.length > 0) {
      for (let idx = 0; idx < toremove.length; idx++) {
        const i = this.bone_anims.indexOf(toremove[idx]);
        if (i !== -1) this.bone_anims.splice(i, 1);
      }
    }

    const charKey = Player.get_character();
    if (this.bone_anims.length !== 0) {
      if (this.mod_ct % 3 === 0) {
        this.player_anim_ct++;
        if (this.player_anim_ct % 2 === 0) {
          this.playericon.setTextureRect(FileCache.get_cgrect_from_plist(charKey, 'hit_3'));
        } else {
          this.playericon.setTextureRect(FileCache.get_cgrect_from_plist(charKey, 'hit_2'));
        }
      }
    }

    if (this.continue_cost > 0) {
      if (this.mod_ct % 10 === 0 || this.continue_cost === this.actual_cost) {
        if (this.continue_cost === this.actual_cost) {
          this.mod_ct = 1;
        }
        this.continue_cost--;
        const neuanim = BoneCollectUIAnimation.cons_start(
          Common.screen_pctwid(0.89, 0.075),
          CGPointAdd(this.playericon.position, ccp(-30, 15))
        );
        neuanim.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'heart'));
        this.bone_anims.push(neuanim);
        this.addChild(neuanim);
        AudioManager.playsfx(SFX_BONE);
      }
      const neutotal =
        UserInventory.get_current_coins() + this.actual_cost - (this.actual_cost - this.continue_cost);
      this.total_disp.setString(`${neutotal}`);
    } else if (this.bone_anims.length !== 0) {
      this.continue_price.setString(`${this.actual_next_continue_price}`);
      this.total_disp.setString(`${UserInventory.get_current_coins()}`);
    } else {
      this.playericon.setTextureRect(FileCache.get_cgrect_from_plist(charKey, 'hit_3'));
      this.continue_price.setString(`${this.actual_next_continue_price}`);
      this.total_disp.setString(`${UserInventory.get_current_coins()}`);
      this.continue_cost = 10; // used as pause ct now
      this.playericon.setTextureRect(FileCache.get_cgrect_from_plist(charKey, 'run_0'));
      Player.character_bark();
      this.curmode = AskContinueUI_YES_RUNOUT;

      AudioManager.bgm_stop();
      AudioManager.playsfx_after_do(
        SFX_FANFARE_WIN,
        Common.cons_callback(AudioManager, AudioManager.play_prev_group)
      );
    }
  }

  update_runout() {
    if (this.continue_cost > 0) {
      this.continue_cost--;
    } else if (this.playericon.position.x < Common.SCREEN().width) {
      this.playericon.setPosition(CGPointAdd(this.playericon.position, ccp(10, 0)));
      if (this.mod_ct % 2 === 0) {
        this.player_anim_ct = (this.player_anim_ct + 1) % 4;
        const charKey = Player.get_character();
        this.playericon.setTextureRect(
          FileCache.get_cgrect_from_plist(charKey, `run_${this.player_anim_ct}`)
        );
      }
    } else {
      if (this.parent && typeof this.parent.continue_game === 'function') {
        this.parent.continue_game();
      }
      this.stop_countdown();
    }
  }

  to_gameover_screen() {
    this.stop_countdown();
    if (this.parent && typeof this.parent.to_gameover_menu === 'function') {
      this.parent.to_gameover_menu();
    }
  }

  cleanup() {
    for (let i = 0; i < this.bone_anims.length; i++) {
      const anim = this.bone_anims[i];
      this.removeChild(anim, true);
      anim.repool();
    }
    this.bone_anims.length = 0;
    super.cleanup();
  }
}
