import {
  CCScene,
  CCLayer,
  CCSprite,
  CCDirector,
  ccp,
  CGRectMake,
  CGPointZero,
  clampf,
} from '../../cocos/index.js';
import { Common, CGPointAdd, CGPointDist, float_random, int_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import {
  Resource,
  TEX_CLOUDGAME_BG,
  TEX_CLOUDGAME_BGCLOUDS,
  TEX_CLOUDGAME_CLOUDFLOOR,
  TEX_CLOUDGAME_BOSS_BG,
  TEX_CLOUDGAME_BOSS_CLOUDFLOOR,
  TEX_CLOUDGAME_BOSS_BG_THUNDER,
} from '../../util/Resource.js';
import {
  AudioManager,
  SFX_THUNDER,
  SFX_FAIL,
  SFX_POWERUP,
  SFX_POWERDOWN,
  SFX_CAPE_UP,
  SFX_1UP,
} from '../../util/AudioManager.js';
import {
  GEventDispatcher,
  GEvent,
  GEventType_PAUSE,
  GEventType_UNPAUSE,
  GEventType_PLAYER_DIE,
  GEventType_BOSS3_DEFEATED,
  GEventType_BOSS3_CREDITS_END,
} from '../../util/GEventDispatcher.js';
import { BackgroundObject } from '../bglayer/BackgroundObject.js';
import { MapLoader, MapLoaderMode_AUTO, MapLoaderMode_CHALLENGE } from '../map/MapLoader.js';
import { UICommon } from '../uilayer/UICommon.js';
import { FireworksParticleA } from '../particle/FireworksParticleA.js';
import { OneUpParticle } from '../particle/OneUpParticle.js';
import { DazedParticle } from '../particle/DazedParticle.js';
import { CapeGameObject } from './CapeGameObject.js';
import { CapeGamePlayer } from './CapeGamePlayer.js';
import { CapeGameUILayer } from './CapeGameUILayer.js';
import { CapeGameBossCat } from './CapeGameBossCat.js';
import {
  cons_credits_scene,
  credits_update,
  credits_mode_update_text,
} from './CapeGameEngineLayer_CreditsScene.js';

export { CapeGameObject };

export const CapeGameMode_FALLIN = 0;
export const CapeGameMode_GAMEPLAY = 1;
export const CapeGameMode_FALLOUT = 2;
export const CapeGameMode_BOSS3_DEFEATED_FLYOUT = 3;

const GAMEENGINE_INF_LIVES = -99;
const GAME_DURATION = 2100.0;
const BOSS_INFINITE_DURATION = 9999;

const GL_LINEAR = 0x2601;
const GL_REPEAT = 0x2901;
const GL_CLAMP_TO_EDGE = 0x812f;

const FLY_KEYS = new Set(['Space', 'ArrowUp', 'KeyW', 'KeyZ']);

let _lvl_ct = 0;

function START_TARPOS() {
  return Common.screen_pctwid(0.2, 0.5);
}

function END_TARPOS() {
  return Common.screen_pctwid(0.2, -0.4);
}

export class CapeGameEngineLayer extends CCLayer {
  static get_level() {
    let rtv = '';
    if (_lvl_ct % 3 === 0) {
      rtv = 'capegame_easy';
    } else if (_lvl_ct % 3 === 1) {
      rtv = 'capegame_creative';
    } else if (_lvl_ct % 3 === 2) {
      rtv = 'capegame_test';
    }
    _lvl_ct++;
    return rtv;
  }

  static scene_with_level(file, g, boss) {
    const scene = CCScene.node();
    scene.addChild(CapeGameEngineLayer.node().cons_with_level(file, g, boss));
    return scene;
  }

  static credits_scene_g(g) {
    const scene = CCScene.node();
    scene.addChild(CapeGameEngineLayer.node().cons_credits_scene(g));
    return scene;
  }

  constructor() {
    super();
    this.top_scroll = null;
    this.bottom_scroll = null;
    this.thunder_bg = null;
    this.thunder_flash_ct = 0;

    this.player = null;
    this.ui = null;
    this.main_game = null;

    this.game_objects = [];
    this.gameobjects_tbr = [];

    this.particleholder = null;
    this.particles = [];
    this.particles_tba = [];

    this.touch_down = false;
    this.last_touch_down = false;
    this._pointer_down = false;
    this._activeTouches = new Set();
    this._key_fly_down = new Set();
    this.initial_hold = true;

    this.duration = 0;
    this.current_mode = CapeGameMode_FALLIN;

    this.bg = null;
    this.bgclouds = null;
    this.bgclouds_scroll_x = 0;

    this.count_as_death = false;
    this.behind_catchup = false;

    this.is_boss_capegame = false;
    this.is_credits_scene = false;
    this.credits_logo = null;
    this.credits_text = null;
    this.credits_ct = 0;
    this.credits_mode = 0;
    this.credits_bone_spawn = 0;

    this.gameend_constant_speed = 0;

    this.shake_ct = 0;
    this.shake_intensity = 0;

    this._pause = false;
    this._exited = false;
  }

  get_gameobjs() {
    return this.game_objects;
  }

  get_player() {
    return this.player;
  }

  cons_with_level(file, g, boss) {
    this.is_boss_capegame = Boolean(boss);
    this.main_game = g;
    this.is_credits_scene = false;
    this._pause = false;
    GEventDispatcher.add_listener(this);

    this.bg = BackgroundObject.backgroundFromTex(
      Resource.get_tex(this.is_boss_capegame ? TEX_CLOUDGAME_BOSS_BG : TEX_CLOUDGAME_BG),
      0.1,
      0
    );
    if (!this.is_boss_capegame) {
      Common.scale_to_fit_screen_x(this.bg);
    }
    Common.scale_to_fit_screen_y(this.bg);
    this.addChild(this.bg);

    this.bgclouds = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_CLOUDGAME_BGCLOUDS), 0.1, 0);
    if (!this.is_boss_capegame) {
      this.addChild(this.bgclouds);
    }

    if (this.is_boss_capegame) {
      this.thunder_bg = BackgroundObject.backgroundFromTex(
        Resource.get_tex(TEX_CLOUDGAME_BOSS_BG_THUNDER),
        0.1,
        0
      );
      Common.scale_to_fit_screen_y(this.thunder_bg);
      this.addChild(this.thunder_bg);
      this.thunder_bg.setOpacity(0);
    }

    this.player = CapeGamePlayer.cons();
    this.player.setPosition(END_TARPOS());
    this.addChild(this.player, 2);

    const floorTex = Resource.get_tex(
      this.is_boss_capegame ? TEX_CLOUDGAME_BOSS_CLOUDFLOOR : TEX_CLOUDGAME_CLOUDFLOOR
    );
    const sc = Common.scale_from_default();
    this.top_scroll = CCSprite.spriteWithTexture(floorTex);
    this.top_scroll.setScaleX(sc.x);
    this.top_scroll.setScaleY(-sc.x);
    this.top_scroll.setPosition(Common.screen_pctwid(0, 1));

    this.bottom_scroll = CCSprite.spriteWithTexture(floorTex);
    this.bottom_scroll.setScaleX(sc.x);
    this.bottom_scroll.setScaleY(sc.x);

    const par = {
      minFilter: GL_LINEAR,
      magFilter: GL_LINEAR,
      wrapS: GL_REPEAT,
      wrapT: GL_CLAMP_TO_EDGE,
    };
    if (this.top_scroll.texture) this.top_scroll.texture.setTexParameters(par);
    if (this.bottom_scroll.texture) this.bottom_scroll.texture.setTexParameters(par);

    this.top_scroll.setAnchorPoint(ccp(0, 0));
    this.bottom_scroll.setAnchorPoint(ccp(0, 0));
    this.top_scroll.setOpacity(220);
    this.bottom_scroll.setOpacity(220);
    this.addChild(this.top_scroll, 3);
    this.addChild(this.bottom_scroll, 3);

    this.particleholder = CCSprite.node();
    this.addChild(this.particleholder, 5);
    this.particles = [];
    this.particles_tba = [];

    this.game_objects = [];
    if (this.is_boss_capegame) {
      this.add_gameobject(CapeGameBossCat.cons());
      this.duration = BOSS_INFINITE_DURATION;
    } else {
      const hasChallenge = this.main_game && typeof this.main_game.get_challenge === 'function' && this.main_game.get_challenge();
      if (hasChallenge) {
        MapLoader.set_maploader_mode(MapLoaderMode_CHALLENGE);
      }
      const mapOrPromise = MapLoader.load_capegame_map(file);
      MapLoader.set_maploader_mode(MapLoaderMode_AUTO);

      const populateMap = (map) => {
        if (!map || !map.game_objects || this._exited) return;
        for (let i = 0; i < map.game_objects.length; i++) {
          this.add_gameobject(map.game_objects[i]);
        }
        map.game_objects.length = 0;
      };

      if (mapOrPromise && typeof mapOrPromise.then === 'function') {
        mapOrPromise.then(populateMap).catch((err) => console.warn('CapeGame map load failed:', err));
      } else {
        populateMap(mapOrPromise);
      }
      this.duration = GAME_DURATION;
    }

    this.ui = CapeGameUILayer.cons_g(this);
    this.addChild(this.ui, 6);

    this.isTouchEnabled = true;
    this.schedule(this.update);

    this.touch_down = false;
    this.last_touch_down = false;
    this._pointer_down = false;
    this._activeTouches.clear();
    this._key_fly_down.clear();
    this.initial_hold = true;

    this.current_mode = CapeGameMode_FALLIN;
    this.gameobjects_tbr = [];

    this.count_as_death = false;
    this.gameend_constant_speed = 0;

    return this;
  }

  cons_credits_scene(g) {
    return cons_credits_scene(this, g);
  }

  credits_update() {
    credits_update(this);
  }

  credits_mode_update_text(text, mode) {
    credits_mode_update_text(this, text, mode);
  }

  dispatch_event(e) {
    if (e.type === GEventType_PAUSE) {
      if (!this._pause) {
        this.get_ui().pause();
      } else {
        GEventDispatcher.push_event(GEvent.cons_type(GEventType_UNPAUSE));
      }
    } else if (e.type === GEventType_UNPAUSE) {
      this.get_ui().unpause();
    }
  }

  add_particle(p) {
    if (p) this.particles_tba.push(p);
  }

  push_added_particles() {
    for (let i = 0; i < this.particles_tba.length; i++) {
      const p = this.particles_tba[i];
      this.particles.push(p);
      this.particleholder.addChild(p, typeof p.get_render_ord === 'function' ? p.get_render_ord() : 0);
    }
    this.particles_tba.length = 0;
  }

  add_gameobject(o) {
    if (!o) return;
    this.game_objects.push(o);
    this.addChild(o);
  }

  remove_gameobject(o) {
    if (o) this.gameobjects_tbr.push(o);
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

  freeze_frame(ct) {
    const mg = this.get_main_game();
    if (mg && typeof mg.freeze_frame === 'function') {
      mg.freeze_frame(ct);
    } else {
      CCDirector.freeze_frame(ct);
    }
  }

  update(dt) {
    if (this._exited) return;
    Common.set_dt(dt);
    GEventDispatcher.dispatch_events();
    if (this._pause || this._exited) return;

    const dtScale = Common.get_dt_Scale();

    if (this.parent) {
      if (this.shake_ct > 0) {
        this.shake_ct -= dtScale;
        this.parent.setPosition(this.get_shake_offset());
      } else {
        this.parent.setPosition(CGPointZero);
      }
    }

    this.player.update(this);
    if (this.main_game && typeof this.main_game.incr_time === 'function') {
      this.main_game.incr_time(dtScale);
    }
    this.ui.update();
    if (!this.is_boss_capegame) {
      this.ui.update_pct(this.duration / GAME_DURATION);
    }

    const numBones = this.main_game && typeof this.main_game.get_num_bones === 'function' ? this.main_game.get_num_bones() : 0;
    const numLives = this.main_game && typeof this.main_game.get_lives === 'function' ? this.main_game.get_lives() : 0;
    const curTime = this.main_game && typeof this.main_game.get_time === 'function' ? this.main_game.get_time() : 0;

    this.ui.bones_disp().set_label(`${numBones}`);
    this.ui.lives_disp().set_label(`\u00B7 ${numLives === GAMEENGINE_INF_LIVES ? '\u221E' : numLives}`);
    this.ui.time_disp().set_label(UICommon.parse_gameengine_time(curTime));

    if (this.is_boss_capegame) {
      if (this.thunder_bg != null) {
        this.thunder_flash_ct -= dtScale;
        this.thunder_bg.setOpacity(this.thunder_bg.opacity * 0.9);
        if (this.thunder_flash_ct <= 0) {
          this.thunder_bg.setOpacity(255);
          this.thunder_flash_ct = 800;
          AudioManager.playsfx(SFX_THUNDER);
        }
      }
    } else if (this.is_credits_scene) {
      this.credits_update();
    }

    this.push_added_particles();
    const toremove = [];
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.update(this);
      if (p.should_remove()) {
        this.particleholder.removeChild(p, true);
        toremove.push(p);
        if (typeof p.repool === 'function') p.repool();
      }
    }
    if (toremove.length > 0) {
      for (let i = 0; i < toremove.length; i++) {
        const idx = this.particles.indexOf(toremove[i]);
        if (idx !== -1) this.particles.splice(idx, 1);
      }
    }

    if (this.gameobjects_tbr.length > 0) {
      for (let i = 0; i < this.gameobjects_tbr.length; i++) {
        const o = this.gameobjects_tbr[i];
        const idx = this.game_objects.indexOf(o);
        if (idx !== -1) this.game_objects.splice(idx, 1);
        this.removeChild(o, true);
      }
      this.gameobjects_tbr.length = 0;
    }

    const startTar = START_TARPOS();
    const endTar = END_TARPOS();

    if (this.current_mode === CapeGameMode_FALLIN) {
      const last_pos = this.player.position;
      const neu_pos = ccp(
        last_pos.x + (startTar.x - last_pos.x) / 10.0,
        last_pos.y + (startTar.y - last_pos.y) / 10.0
      );
      this.player.vy = neu_pos.y - last_pos.y;
      this.player.set_rotation();
      this.player.setPosition(neu_pos);
      if (CGPointDist(neu_pos, startTar) < 1) {
        this.player.setPosition(startTar);
        this.player.vy = 0;
        this.current_mode = CapeGameMode_GAMEPLAY;
      }
      return;
    } else if (this.current_mode === CapeGameMode_FALLOUT) {
      this.player.vy -= 0.3;
      this.player.setPosition(CGPointAdd(this.player.position, ccp(this.player.vx, this.player.vy)));
      if (this.player.position.y < endTar.y) {
        const wasDeath = this.count_as_death;
        const wasCredits = this.is_credits_scene;
        this.exit();
        AudioManager.playsfx(SFX_FAIL);
        if (wasDeath) {
          GEventDispatcher.push_unique_event(GEvent.cons_type(GEventType_PLAYER_DIE));
        } else if (wasCredits) {
          GEventDispatcher.immediate_event(GEvent.cons_type(GEventType_BOSS3_CREDITS_END));
        }
      }
      return;
    } else if (this.current_mode === CapeGameMode_BOSS3_DEFEATED_FLYOUT) {
      this.player.setPosition(CGPointAdd(this.player.position, ccp(7 * dtScale, 0)));
      this.player.setRotation(0);
      if (this.player.position.x > Common.SCREEN().width * 1.2) {
        AudioManager.playsfx(SFX_POWERUP);
        this.exit();
        GEventDispatcher.immediate_event(GEvent.cons_type(GEventType_BOSS3_DEFEATED));
      }
      return;
    }

    if (this.is_boss_capegame) {
      if (this.player.is_rocket()) {
        this.ui.itembar_set_visible(true);
        const scrW = Common.SCREEN().width;
        const total_dist = (scrW * 1.1 - startTar.x) + 50 + startTar.x;
        this.ui.update_pct(
          1 -
            (this.behind_catchup
              ? (scrW * 1.1 - startTar.x + 50 + this.player.position.x) / total_dist
              : (this.player.position.x - startTar.x) / total_dist)
        );

        if (!this.behind_catchup) {
          this.player.setPosition(ccp(this.player.position.x + dtScale * 4, this.player.position.y));
          if (this.player.position.x > scrW * 1.1) {
            this.player.setPosition(ccp(-50, this.player.position.y));
            this.behind_catchup = true;
          }
        } else {
          if (this.player.position.x < startTar.x) {
            this.player.setPosition(ccp(this.player.position.x + dtScale * 4, this.player.position.y));
          } else {
            this.player.setPosition(ccp(startTar.x, this.player.position.y));
            this.behind_catchup = false;
            this.player.do_cape_anim();
            AudioManager.playsfx(SFX_POWERDOWN);
          }
        }
      } else {
        this.ui.itembar_set_visible(false);
      }
    }

    const speed =
      this.gameend_constant_speed !== 0
        ? this.gameend_constant_speed
        : this.is_boss_capegame || this.is_credits_scene
          ? 7
          : (1 - this.duration / GAME_DURATION) * 6 + 4;

    this.bgclouds_scroll_x += speed;
    this.bgclouds.update_posx(this.bgclouds_scroll_x, 0);
    if (this.is_boss_capegame) {
      if (this.thunder_bg) this.thunder_bg.update_posx(this.bgclouds_scroll_x, 0);
      this.bg.update_posx(this.bgclouds_scroll_x, 0);
    }

    const pw = this.top_scroll.texture ? this.top_scroll.texture.pixelsWide : 0;
    if (pw > 0) {
      const r = this.top_scroll.textureRect;
      let ox = r.origin.x + speed / 2;
      const whole = Math.trunc(ox);
      ox = (whole % pw) + (ox - whole);
      const nextRect = CGRectMake(ox, r.origin.y, r.size.width, r.size.height);
      this.top_scroll.setTextureRect(nextRect);
      this.bottom_scroll.setTextureRect(nextRect);
    }

    if (this.touch_down) {
      this.player.vy = Math.min(this.player.vy + 1.6, 7);
      if (!this.last_touch_down) {
        AudioManager.playsfx(SFX_CAPE_UP);
      }
    } else if (this.initial_hold) {
      this.player.vy = Math.max(this.player.vy - 0.005, -7);
    } else {
      this.player.vy = Math.max(this.player.vy - 0.35, -7);
    }
    this.last_touch_down = this.touch_down;

    const neupos = CGPointAdd(this.player.position, ccp(0, this.player.vy));
    neupos.y = clampf(neupos.y, Common.SCREEN().height * 0.1, Common.SCREEN().height * 0.9);
    this.player.setPosition(neupos);
    this.player.set_rotation();

    for (let i = this.game_objects.length - 1; i >= 0; i--) {
      const o = this.game_objects[i];
      o.setPosition(CGPointAdd(ccp(-speed, 0), o.position));
      o.update(this);
    }

    if (this.duration !== BOSS_INFINITE_DURATION) {
      this.duration--;
    }
    if (this.duration <= 0) {
      this.player.do_stand();
      this.current_mode = CapeGameMode_FALLOUT;
    }
  }

  duration_end() {
    this.gameend_constant_speed = (1 - this.duration / GAME_DURATION) * 6 + 4;
    this.duration = 10;

    for (let i = 0; i < 9; i++) {
      this.add_particle(
        FireworksParticleA.cons_x(
          this.player.position.x + float_random((i + 1) * 80 - 50, (i + 1) * 80 + 50),
          0,
          0,
          float_random(6, 14),
          int_random(4, 25)
        )
      );
    }
  }

  get_main_game() {
    return this.main_game;
  }

  do_get_hit() {
    this.count_as_death = this.is_boss_capegame;
    this.player.do_hit();
    this.current_mode = CapeGameMode_FALLOUT;
    DazedParticle.cons_effect_sprite(this, this.player, 40);
  }

  boss_end() {
    this.count_as_death = false;
    this.current_mode = CapeGameMode_BOSS3_DEFEATED_FLYOUT;
  }

  credits_end() {
    this.player.do_stand();
    this.count_as_death = false;
    this.current_mode = CapeGameMode_FALLOUT;
  }

  do_powerup_rocket() {
    this.player.do_rocket();
  }

  collect_bone(screen_pos) {
    if (this.main_game && typeof this.main_game.collect_bone === 'function') {
      this.main_game.collect_bone(false);
    }
    this.ui.do_bone_collect_anim(screen_pos);

    const hasChallenge =
      this.main_game && typeof this.main_game.get_challenge === 'function' && this.main_game.get_challenge() != null;
    const numBones =
      this.main_game && typeof this.main_game.get_num_bones === 'function' ? this.main_game.get_num_bones() : 0;

    if (!hasChallenge && numBones > 0 && numBones % 100 === 0) {
      const p = OneUpParticle.cons_pt(this.player.position);
      p.csf_setScale(0.4);
      this.add_particle(p);
      AudioManager.playsfx(SFX_1UP);
    }
  }

  get_ui() {
    return this.ui;
  }

  do_tutorial_anim() {
    this.ui.do_tutorial_anim();
  }

  _getTouchId(t) {
    if (!t) return 'default';
    if (t.id !== undefined && t.id !== null) return t.id;
    if (t.identifier !== undefined && t.identifier !== null) return t.identifier;
    return 'default';
  }

  _syncTouchDown() {
    this._pointer_down = this._activeTouches.size > 0;
    this.touch_down = this._pointer_down || this._key_fly_down.size > 0;
  }

  ccTouchesBegan(touches, _event) {
    if (this._pause) return;
    if (touches && touches.length > 0) {
      for (let i = 0; i < touches.length; i++) {
        this._activeTouches.add(this._getTouchId(touches[i]));
      }
    } else {
      this._activeTouches.add('default');
    }
    this.initial_hold = false;
    this._syncTouchDown();
  }

  ccTouchesMoved(_touches, _event) {}

  ccTouchesEnded(touches, _event) {
    if (touches && touches.length > 0) {
      for (let i = 0; i < touches.length; i++) {
        this._activeTouches.delete(this._getTouchId(touches[i]));
      }
    } else {
      this._activeTouches.clear();
    }
    this._syncTouchDown();
  }

  ccTouchesCancelled(touches, _event) {
    this.ccTouchesEnded(touches, _event);
  }

  onKeyDown(e) {
    if (this._exited) return;
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!e.repeat) {
        GEventDispatcher.push_event(GEvent.cons_type(GEventType_PAUSE));
      }
      return;
    }
    if (this._pause) return;
    if (FLY_KEYS.has(e.code)) {
      this._key_fly_down.add(e.code);
      this.initial_hold = false;
      this._syncTouchDown();
    }
  }

  onKeyUp(e) {
    if (FLY_KEYS.has(e.code)) {
      this._key_fly_down.delete(e.code);
      this._syncTouchDown();
    }
  }

  pause(do_pause) {
    this._pause = Boolean(do_pause);
    if (this._pause) {
      this._activeTouches.clear();
      this._pointer_down = false;
      this._key_fly_down.clear();
      this.touch_down = false;
    }
  }

  onExit() {
    this._activeTouches.clear();
    this._pointer_down = false;
    this._key_fly_down.clear();
    this.touch_down = false;
    super.onExit();
  }

  exit() {
    if (this._exited) return;
    this._exited = true;
    this._activeTouches.clear();
    this._pointer_down = false;
    this._key_fly_down.clear();
    this.touch_down = false;

    if (this.parent) {
      this.parent.setPosition(CGPointZero);
    }

    const mg = this.get_main_game();
    if (mg && typeof mg.get_ui_layer === 'function') {
      const uiLayer = mg.get_ui_layer();
      if (uiLayer && typeof uiLayer.show_cover === 'function') {
        uiLayer.show_cover(true);
      }
    }

    GEventDispatcher.remove_listener(this);
    this.unscheduleAllSelectors();

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (this.particleholder) this.particleholder.removeChild(p, true);
      if (typeof p.repool === 'function') p.repool();
    }
    this.particles.length = 0;

    if (this.ui) {
      this.ui.exit();
    }
    this.removeAllChildrenWithCleanup(true);
    CCDirector.sharedDirector().popScene();
  }
}
