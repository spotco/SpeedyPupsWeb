import { CCSprite, ccp } from '../../cocos/index.js';
import { Common, float_random } from '../../util/Common.js';
import {
  Resource,
  TEX_CLOUDGAME_BG,
  TEX_CLOUDGAME_BGCLOUDS,
  TEX_CLOUDGAME_CLOUDFLOOR,
} from '../../util/Resource.js';
import { GEventDispatcher } from '../../util/GEventDispatcher.js';
import { BackgroundObject } from '../bglayer/BackgroundObject.js';
import { Player } from '../player/Player.js';
import { CapeGamePlayer } from './CapeGamePlayer.js';
import { CapeGameUILayer } from './CapeGameUILayer.js';
import { CreditsFlybyObject } from './CreditsFlybyObject.js';
import { CapeGameBone } from './CapeGameBone.js';

const BOSS_INFINITE_DURATION = 9999;
const CapeGameMode_FALLIN = 0;

const GL_LINEAR = 0x2601;
const GL_REPEAT = 0x2901;
const GL_CLAMP_TO_EDGE = 0x812f;

export function cons_credits_scene(layer, g) {
  layer.is_boss_capegame = false;
  layer.main_game = g;
  layer.is_credits_scene = true;
  layer._pause = false;
  GEventDispatcher.add_listener(layer);

  layer.bg = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_CLOUDGAME_BG), 0.1, 0);
  Common.scale_to_fit_screen_x(layer.bg);
  Common.scale_to_fit_screen_y(layer.bg);
  layer.addChild(layer.bg);

  layer.bgclouds = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_CLOUDGAME_BGCLOUDS), 0.1, 0);
  layer.addChild(layer.bgclouds);

  layer.player = CapeGamePlayer.cons();
  layer.player.setPosition(Common.screen_pctwid(-0.2, 0.5));
  layer.addChild(layer.player, 2);

  const sc = Common.scale_from_default();
  layer.top_scroll = CCSprite.spriteWithTexture(Resource.get_tex(TEX_CLOUDGAME_CLOUDFLOOR));
  layer.top_scroll.setScaleX(sc.x);
  layer.top_scroll.setScaleY(-sc.x);
  layer.top_scroll.setPosition(Common.screen_pctwid(0, 1));

  layer.bottom_scroll = CCSprite.spriteWithTexture(Resource.get_tex(TEX_CLOUDGAME_CLOUDFLOOR));
  layer.bottom_scroll.setScaleX(sc.x);
  layer.bottom_scroll.setScaleY(sc.y);

  layer.top_scroll.setAnchorPoint(ccp(0, 0));
  layer.bottom_scroll.setAnchorPoint(ccp(0, 0));
  layer.top_scroll.setOpacity(220);
  layer.bottom_scroll.setOpacity(220);
  layer.addChild(layer.top_scroll, 3);
  layer.addChild(layer.bottom_scroll, 3);

  const par = {
    minFilter: GL_LINEAR,
    magFilter: GL_LINEAR,
    wrapS: GL_REPEAT,
    wrapT: GL_CLAMP_TO_EDGE,
  };
  if (layer.top_scroll.texture) layer.top_scroll.texture.setTexParameters(par);
  if (layer.bottom_scroll.texture) layer.bottom_scroll.texture.setTexParameters(par);

  layer.particleholder = CCSprite.node();
  layer.addChild(layer.particleholder, 5);
  layer.particles = [];
  layer.particles_tba = [];

  layer.game_objects = [];
  layer.duration = BOSS_INFINITE_DURATION;

  layer.ui = CapeGameUILayer.cons_g(layer);
  layer.addChild(layer.ui, 4);

  layer.isTouchEnabled = true;
  layer.schedule(layer.update);

  layer.touch_down = false;
  layer.last_touch_down = false;
  layer._pointer_down = false;
  layer._key_fly_down.clear();
  layer.initial_hold = true;

  layer.current_mode = CapeGameMode_FALLIN;
  layer.gameobjects_tbr = [];

  layer.count_as_death = false;
  layer.gameend_constant_speed = 0;
  layer.ui.itembar_set_visible(false);

  layer.credits_logo = CreditsFlybyObject.cons_logo();
  layer.add_gameobject(layer.credits_logo);
  layer.credits_text = null;
  layer.credits_mode = 0;
  layer.credits_bone_spawn = 40;

  return layer;
}

export function credits_update(layer) {
  if (layer.credits_logo.has_enter() && layer.credits_mode === 0) {
    layer.credits_mode = 1;
  } else if (layer.credits_mode === 1) {
    credits_mode_update_text(layer, 'Credits', 2);
  } else if (layer.credits_mode === 2) {
    credits_mode_update_text(layer, 'Programming And Design:\nSPOTCO', 3);
  } else if (layer.credits_mode === 3) {
    credits_mode_update_text(layer, 'Art:\nTom Chang', 4);
  } else if (layer.credits_mode === 4) {
    credits_mode_update_text(layer, 'Music:\nJoshua Kaplan\n(openheartsound.com)', 5);
  } else if (layer.credits_mode === 5) {
    credits_mode_update_text(
      layer,
      'Special Thanks To:\nPhrazy, Chet & Judy\nThomas Kaghan\nEveryone on Testflight!',
      6
    );
  } else if (layer.credits_mode === 6) {
    credits_mode_update_text(layer, 'Thanks for playing!', 7);
  } else if (layer.credits_mode === 7) {
    layer.credits_logo.do_exit();
    if (layer.credits_logo.has_exit()) {
      layer.credits_mode = 8;
      layer.credits_end();
    }
  }

  if (layer.credits_mode < 6 && layer.credits_mode > 1) {
    layer.credits_bone_spawn -= Common.get_dt_Scale();
    if (layer.credits_bone_spawn <= 0) {
      layer.credits_bone_spawn = 40;
      layer.add_gameobject(CapeGameBone.cons_pt(Common.screen_pctwid(1.2, float_random(0.15, 0.85))));
    }
  }
}

export function credits_mode_update_text(layer, text, mode) {
  if (layer.credits_text == null) {
    layer.credits_text = CreditsFlybyObject.cons_text(text);
    layer.add_gameobject(layer.credits_text);
    layer.credits_ct = 200;
    Player.character_bark();
  }

  if (layer.credits_text.has_enter()) {
    if (layer.credits_ct > 0) {
      layer.credits_ct -= Common.get_dt_Scale();
    } else {
      layer.credits_text.do_exit();
    }

    if (layer.credits_text.has_exit()) {
      layer.remove_gameobject(layer.credits_text);
      layer.credits_text = null;
      layer.credits_mode = mode;
    }
  }
}
