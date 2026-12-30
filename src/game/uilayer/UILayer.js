import {
  CCLayer,
  CCLayerColor,
  CCSprite,
  ccp,
  ccc4,
} from '../../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../../util/Common.js';
import {
  GEventDispatcher,
  GEvent,
  GEventType_GAME_TICK,
  GEventType_UIANIM_TICK,
  GEventType_CHALLENGE,
  GEventType_CHALLENGE_COMPLETE,
  GEventType_LOAD_CHALLENGE_COMPLETE_MENU,
  GEventType_COLLECT_BONE,
  GEventType_COMBO_DISP_ANIM,
  GEventType_GET_COIN,
  GEventType_GET_TREAT,
  GEventType_ASK_CONTINUE,
  GEventType_SHOW_ENEMYAPPROACH_WARNING,
  GEventType_START_INTIAL_ANIM,
  GEventType_ITEM_DURATION_PCT,
  GEventType_TUTORIAL_MESSAGE,
  GEventType_FREERUN_PROGRESS,
  GEVentType_PICKUP_ITEM,
  GEventType_IAP_FAIL,
  GEventType_IAP_SUCCESS,
  GEventType_FILLERPROGRESS,
  GEventType_PAUSE,
  GEventType_UNPAUSE,
  GEventType_QUIT,
  GEventType_PLAYAGAIN_AUTOLEVEL,
  GEventType_RETRY_WITH_CALLBACK,
  GEventType_CONTINUE_GAME,
} from '../../util/GEventDispatcher.js';
import { TrackingUtil, TrackingEvt_ChallengeComplete } from '../../util/SdkStubs.js';
import { UserInventory } from '../../user/UserInventory.js';
import { GameItemCommon, Item_NOITEM } from '../../user/GameItemCommon.js';
import { FreeRunStartAtManager } from '../../user/FreeRunStartAtManager.js';
import { ScoreManager } from '../../user/ScoreManager.js';
import { ChallengeRecord } from '../challenge/Challenge.js';
import { OneUpUIAnimation } from '../particle/OneUpParticle.js';
import { UICommon } from './UICommon.js';
import { GameStartAnim } from './GameStartAnim.js';
import {
  BoneCollectUIAnimation,
  TreatCollectUIAnimation,
} from './BoneCollectUIAnimation.js';
import { CoinCollectUIAnimation } from './CoinCollectUIAnimation.js';
import { ItemUseUIAnimation } from './ItemUseUIAnimation.js';
import { ScoreComboAnimation } from './ScoreComboAnimation.js';
import {
  ChallengeInfoTitleCardAnimation,
  FreerunInfoTitleCardAnimation,
  TutorialInfoTitleCardAnimation,
} from './ChallengeInfoTitleCardAnimation.js';
import { FreeRunProgressAnimation } from './FreeRunProgressAnimation.js';
import { FreeRunStartAtUnlockUIAnimation } from './FreeRunStartAtUnlockUIAnimation.js';
import { FillerProgressUIAnimation } from './FillerProgressUIAnimation.js';
import { IngameUI } from './game_ui/IngameUI.js';
import { PauseUI } from './game_ui/PauseUI.js';
import { AskContinueUI } from './game_ui/AskContinueUI.js';
import { GameOverUI } from './game_ui/GameOverUI.js';
import { ChallengeEndUI } from './game_ui/ChallengeEndUI.js';

// Mirrors GameEngineLayerMode enum in GameEngineLayer.h
const GameEngineLayerMode_GAMEPLAY = 4;
const GameEngineLayerMode_UIANIM = 6;
const GameEngineLayerMode_CAPEIN = 9;
const GameEngineLayerMode_CAPEIN_PRE_AD = 10;

export class UILayer extends CCLayer {
  static cons_with_gamelayer(g) {
    const u = UILayer.node();
    GEventDispatcher.add_listener(u);
    u.set_gameengine(g);
    u.cons();
    return u;
  }

  constructor() {
    super();
    this.game_engine_layer = null;
    this.ingameui = null;
    this.pauseui = null;
    this.askcontinueui = null;
    this.gameoverui = null;
    this.challengeendui = null;
    this.ingameuianimholder = null;

    this.retry_cb = null;
    this.curanim = null;
    this.ingame_ui_anims = [];
    this.white_cover = null;
  }

  set_this_visible(t) {
    const panes = [
      this.ingameui,
      this.pauseui,
      this.askcontinueui,
      this.gameoverui,
      this.challengeendui,
    ];
    for (let i = 0; i < panes.length; i++) {
      if (panes[i]) {
        panes[i].setVisible(panes[i] === t);
      }
    }
    if (this.ingameuianimholder) {
      this.ingameuianimholder.setVisible(t === this.ingameui);
    }
  }

  cons() {
    this.pauseui = PauseUI.cons();
    this.addChild(this.pauseui);
    this.pauseui.setVisible(false);

    this.askcontinueui = AskContinueUI.cons();
    this.addChild(this.askcontinueui);
    this.askcontinueui.setVisible(false);

    this.gameoverui = GameOverUI.cons();
    this.addChild(this.gameoverui);
    this.gameoverui.setVisible(false);

    this.challengeendui = ChallengeEndUI.cons();
    this.addChild(this.challengeendui);
    this.challengeendui.setVisible(false);

    this.ingameui = IngameUI.cons();
    this.addChild(this.ingameui);
    this.ingameui.setVisible(false);

    this.ingameuianimholder = CCSprite.node();
    this.addChild(this.ingameuianimholder);

    this.update_items();
    this.ingame_ui_anims = [];
    this.isTouchEnabled = true;

    this.white_cover = CCLayerColor.layerWithColor(ccc4(255, 255, 255, 255));
    this.addChild(this.white_cover);
    this.show_cover(false);
  }

  show_cover(vis) {
    if (this.white_cover) {
      this.white_cover.setVisible(Boolean(vis));
    }
  }

  dispatch_event(e) {
    if (e.type === GEventType_GAME_TICK) {
      this.set_this_visible(this.ingameui);
      this.update();
    } else if (e.type === GEventType_UIANIM_TICK) {
      this.set_this_visible(null);
      this.update();
    } else if (e.type === GEventType_CHALLENGE) {
      const cinfo = e.get_value('challenge');
      if (cinfo) {
        this.ingameui.enable_challengedesc_type(cinfo.type);
      }
    } else if (e.type === GEventType_CHALLENGE_COMPLETE) {
      const numSecrets =
        this.game_engine_layer && typeof this.game_engine_layer.get_num_secrets === 'function'
          ? this.game_engine_layer.get_num_secrets()
          : 0;
      this.challengeendui.update_passed(
        Boolean(e.i1),
        e.get_value('challenge'),
        this.ingameui.bones_disp.string,
        this.ingameui.time_disp.string,
        `${numSecrets}`
      );

      let cur_challenge_no = 0;
      const curChallenge =
        this.game_engine_layer && typeof this.game_engine_layer.get_challenge === 'function'
          ? this.game_engine_layer.get_challenge()
          : null;
      for (let i = 0; i < ChallengeRecord.get_num_challenges(); i++) {
        if (ChallengeRecord.get_challenge_number(i) === curChallenge) {
          cur_challenge_no = i;
          break;
        }
      }
      TrackingUtil.track_evt(TrackingEvt_ChallengeComplete, `${cur_challenge_no}`);
    } else if (e.type === GEventType_LOAD_CHALLENGE_COMPLETE_MENU) {
      this.set_this_visible(this.challengeendui);
      if (this.challengeendui.get_sto_passed()) {
        this.challengeendui.start_fireworks_effect();
      }
    } else if (e.type === GEventType_COLLECT_BONE) {
      this.start_bone_collect_anim();
    } else if (e.type === GEventType_COMBO_DISP_ANIM) {
      const g = this.game_engine_layer;
      const ch = g && typeof g.get_challenge === 'function' ? g.get_challenge() : null;
      const mode = g && typeof g.get_mode === 'function' ? g.get_mode() : GameEngineLayerMode_GAMEPLAY;
      if (
        ch == null &&
        mode !== GameEngineLayerMode_CAPEIN &&
        mode !== GameEngineLayerMode_CAPEIN_PRE_AD
      ) {
        this.start_combo_anim(e.f1);
      }
    } else if (e.type === GEventType_GET_COIN) {
      this.start_coin_collect_anim();
    } else if (e.type === GEventType_GET_TREAT) {
      this.start_treat_collect_anim();
    } else if (e.type === GEventType_ASK_CONTINUE) {
      this.ask_continue();
    } else if (e.type === GEventType_SHOW_ENEMYAPPROACH_WARNING) {
      this.ingameui.set_enemy_alert_ui_ct(75);
    } else if (e.type === GEventType_START_INTIAL_ANIM) {
      this.start_initial_anim();
    } else if (e.type === GEventType_ITEM_DURATION_PCT) {
      this.ingameui.set_item_duration_pct(e.f1, e.i1);
    } else if (e.type === GEventType_TUTORIAL_MESSAGE) {
      this.start_tutorialmessage_anim(e.get_value('msg'));
    } else if (e.type === GEventType_FREERUN_PROGRESS) {
      this.start_freerunprogress_anim(e.i1);
      this.check_freerunprogress_unlock(e.i1);
    } else if (e.type === GEVentType_PICKUP_ITEM) {
      this.update_items();
      this.ingameui.animslot_notification();
    } else if (e.type === GEventType_IAP_FAIL || e.type === GEventType_IAP_SUCCESS) {
      if (this.askcontinueui.visible) {
        this.askcontinueui.dispatch_event(e);
      }
    } else if (e.type === GEventType_FILLERPROGRESS) {
      this.start_fillerprogress_anim(e.i1, e.i2);
    }
  }

  check_freerunprogress_unlock(progress) {
    if (!FreeRunStartAtManager.get_can_start_at(progress)) {
      FreeRunStartAtManager.set_can_start_at(progress);
      const ua = FreeRunStartAtUnlockUIAnimation.cons_for_unlocking(progress);
      this.ingameuianimholder.addChild(ua);
      this.ingame_ui_anims.push(ua);
    }
  }

  update() {
    this.ingameui.update(this.game_engine_layer);

    const toremove = [];
    for (let idx = 0; idx < this.ingame_ui_anims.length; idx++) {
      const anim = this.ingame_ui_anims[idx];
      anim.update();
      if (anim.ct <= 0) {
        this.ingameuianimholder.removeChild(anim, true);
        toremove.push(anim);
        anim.repool();
      }
    }
    if (toremove.length > 0) {
      for (let idx = 0; idx < toremove.length; idx++) {
        const i = this.ingame_ui_anims.indexOf(toremove[idx]);
        if (i !== -1) this.ingame_ui_anims.splice(i, 1);
      }
    }
  }

  start_bone_collect_anim() {
    const start = CGPointAdd(
      UICommon.player_approx_position(this.game_engine_layer),
      ccp(float_random(-5, 5), float_random(-5, 5))
    );
    const end = CGPointAdd(
      ccp(0, Common.SCREEN().height),
      ccp(float_random(-5, 5), float_random(-5, 5))
    );
    const b = BoneCollectUIAnimation.cons_start(start, end);
    this.ingameuianimholder.addChild(b);
    this.ingame_ui_anims.push(b);
  }

  start_combo_anim(combo) {
    const c = ScoreComboAnimation.cons_combo(combo);
    this.ingameuianimholder.addChild(c);
    this.ingame_ui_anims.push(c);
  }

  start_coin_collect_anim() {
    const c = CoinCollectUIAnimation.cons_start(
      UICommon.player_approx_position(this.game_engine_layer),
      ccp(0, Common.SCREEN().height)
    );
    this.ingameuianimholder.addChild(c);
    this.ingame_ui_anims.push(c);
  }

  start_treat_collect_anim() {
    const c = TreatCollectUIAnimation.cons_start(
      UICommon.player_approx_position(this.game_engine_layer),
      ccp(0, Common.SCREEN().height)
    );
    this.ingameuianimholder.addChild(c);
    this.ingame_ui_anims.push(c);
  }

  start_oneup_anim() {
    const o = OneUpUIAnimation.cons_pt(UICommon.player_approx_position(this.game_engine_layer));
    this.ingameuianimholder.addChild(o);
    this.ingame_ui_anims.push(o);
  }

  start_challengeinfocard_anim() {
    if (
      this.game_engine_layer &&
      typeof this.game_engine_layer.get_challenge === 'function' &&
      this.game_engine_layer.get_challenge() != null
    ) {
      const ua = ChallengeInfoTitleCardAnimation.cons_g(this.game_engine_layer);
      this.addChild(ua);
      this.ingame_ui_anims.push(ua);
    }
  }

  start_freeruninfocard_anim() {
    const ua = FreerunInfoTitleCardAnimation.cons_g(this.game_engine_layer);
    this.addChild(ua);
    this.ingame_ui_anims.push(ua);
  }

  ask_continue() {
    this.set_this_visible(this.askcontinueui);
    const cost =
      this.game_engine_layer && typeof this.game_engine_layer.get_current_continue_cost === 'function'
        ? this.game_engine_layer.get_current_continue_cost()
        : 1;
    this.askcontinueui.start_countdown(cost);
  }

  update_items() {
    if (this.ingameui) {
      this.ingameui.update_item_slot();
    }
  }

  itemslot_use() {
    const curItem = UserInventory.get_current_gameitem();
    if (curItem !== Item_NOITEM) {
      GameItemCommon.use_item(curItem, this.game_engine_layer, true);

      const ua = ItemUseUIAnimation.cons_around(Common.screen_pctwid(0.93, 0.09), curItem);
      this.ingameuianimholder.addChild(ua);
      this.ingame_ui_anims.push(ua);
    }
  }

  pause() {
    GEventDispatcher.immediate_event(GEvent.cons_type(GEventType_PAUSE));
  }

  unpause() {
    GEventDispatcher.push_event(GEvent.cons_type(GEventType_UNPAUSE));
  }

  pause_action() {
    const g = this.game_engine_layer;
    const scoreVal = g && g.score ? g.score.get_score() : 0;
    const curWorld = g && g.world_mode ? g.world_mode.cur_world : 1;

    this.pauseui.update_labels_lives(
      this.ingameui.lives_disp.string,
      this.ingameui.bones_disp.string,
      `Time: ${this.ingameui.time_disp.string}`,
      `Score \u00B7 ${scoreVal}`,
      ScoreManager.get_world_highscore(curWorld) < scoreVal
    );
    this.set_this_visible(this.pauseui);
  }

  unpause_action() {
    this.set_this_visible(this.ingameui);
  }

  exit_to_menu() {
    GEventDispatcher.push_event(GEvent.cons_type(GEventType_QUIT));
    GEventDispatcher.dispatch_events();
  }

  play_again() {
    GEventDispatcher.push_event(GEvent.cons_type(GEventType_PLAYAGAIN_AUTOLEVEL));
  }

  set_retry_callback(c) {
    this.retry_cb = c;
  }

  get_retry_callback() {
    return this.retry_cb;
  }

  retry() {
    if (this.retry_cb != null) {
      GEventDispatcher.push_event(
        GEvent.cons_type(GEventType_RETRY_WITH_CALLBACK).add_key('callback', this.retry_cb)
      );
      GEventDispatcher.dispatch_events();
    } else {
      console.warn('UILayer.retry: retry_cb is null');
    }
  }

  run_cb(cb) {
    GEventDispatcher.push_event(
      GEvent.cons_type(GEventType_RETRY_WITH_CALLBACK).add_key('callback', cb)
    );
    GEventDispatcher.dispatch_events();
  }

  continue_game() {
    if (
      this.game_engine_layer &&
      typeof this.game_engine_layer.incr_current_continue_cost === 'function'
    ) {
      this.game_engine_layer.incr_current_continue_cost();
    }
    this.set_this_visible(this.ingameui);
    GEventDispatcher.push_event(GEvent.cons_type(GEventType_CONTINUE_GAME));
    Common.unset_dt();
  }

  to_gameover_menu() {
    this.gameoverui.set_stats(this.game_engine_layer);
    this.set_this_visible(this.gameoverui);
  }

  start_initial_anim() {
    if (this.game_engine_layer) {
      this.game_engine_layer.current_mode = GameEngineLayerMode_UIANIM;
    }
    this.ingameui.setVisible(false);
    this.curanim = GameStartAnim.cons_with_callback(
      Common.cons_callback(this, this.end_initial_anim)
    );
    this.addChild(this.curanim);
  }

  end_initial_anim() {
    const prevAnim = this.curanim;
    this.curanim = null;
    if (this.game_engine_layer) {
      this.game_engine_layer.current_mode = GameEngineLayerMode_GAMEPLAY;
    }
    this.ingameui.setVisible(true);
    if (prevAnim) {
      this.removeChild(prevAnim, true);
    }
  }

  start_tutorialmessage_anim(msg) {
    const ua = TutorialInfoTitleCardAnimation.cons_g(this.game_engine_layer, msg);
    this.ingameuianimholder.addChild(ua);
    this.ingame_ui_anims.push(ua);
  }

  start_freerunprogress_anim(p) {
    const ua = FreeRunProgressAnimation.cons_at(p);
    this.ingameuianimholder.addChild(ua);
    this.ingame_ui_anims.push(ua);
  }

  start_fillerprogress_anim(p, pct) {
    const ua = FillerProgressUIAnimation.cons_at(p, pct);
    this.ingameuianimholder.addChild(ua);
    this.ingame_ui_anims.push(ua);
  }

  set_gameengine(ref) {
    this.game_engine_layer = ref;
  }

  onExit() {
    GEventDispatcher.remove_listener(this);
    super.onExit();
  }

  cleanup() {
    GEventDispatcher.remove_listener(this);
    for (let i = 0; i < this.ingame_ui_anims.length; i++) {
      const anim = this.ingame_ui_anims[i];
      if (this.ingameuianimholder) {
        this.ingameuianimholder.removeChild(anim, true);
      }
      anim.repool();
    }
    this.ingame_ui_anims.length = 0;
    super.cleanup();
  }

  ccTouchesBegan(touches, _event) {
    if (!touches || touches.length === 0) return;
    const t = touches[touches.length - 1];
    const pt = t.location || t;
    if (this.gameoverui) {
      this.gameoverui.touch_begin(pt);
    }
  }

  ccTouchesMoved(touches, _event) {
    if (!touches || touches.length === 0) return;
    const t = touches[touches.length - 1];
    const pt = t.location || t;
    if (this.gameoverui) {
      this.gameoverui.touch_move(pt);
    }
  }

  ccTouchesEnded(touches, _event) {
    if (!touches || touches.length === 0) return;
    const t = touches[touches.length - 1];
    const pt = t.location || t;
    if (this.gameoverui) {
      this.gameoverui.touch_end(pt);
    }
  }
}
