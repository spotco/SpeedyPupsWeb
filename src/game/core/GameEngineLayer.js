import {
    CCScene,
    CCLayer,
    CCLayerColor,
    CCDirector,
    CCDirectorDisplayLink,
    BatchDraw,
    BatchSpriteManager,
    ccp,
    ccc4,
    CGPointZero,
    clampf,
} from '../../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource } from '../../util/Resource.js';
import {
    AudioManager,
    BGM_GROUP_WORLD1,
    BGM_GROUP_WORLD2,
    BGM_GROUP_WORLD3,
    BGM_GROUP_LAB,
    BGM_GROUP_BOSS1,
    BGM_GROUP_CAPEGAME,
    SFX_1UP,
    SFX_FAIL,
} from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_GAME_TICK,
    GEventType_UIANIM_TICK,
    GEventType_CHALLENGE,
    GEventType_CHALLENGE_COMPLETE,
    GEventType_LOAD_CHALLENGE_COMPLETE_MENU,
    GEventType_QUIT,
    GEventType_RETRY_WITH_CALLBACK,
    GEventType_PLAYAGAIN_AUTOLEVEL,
    GEventType_CHECKPOINT,
    GEventType_COLLECT_BONE,
    GEventType_GET_COIN,
    GEventType_GET_TREAT,
    GEventType_PAUSE,
    GEventType_UNPAUSE,
    GEventType_PLAYER_DIE,
    GEventType_CONTINUE_GAME,
    GEventType_ASK_CONTINUE,
    GEventType_ENTER_LABAREA,
    GEventType_BEGIN_CAPE_GAME,
    GEventType_BEGIN_BOSS_CAPE_GAME,
    GEventType_BOSS1_DEFEATED,
    GEventType_BOSS2_DEFEATED,
    GEventType_BOSS3_DEFEATED,
    GEventType_BOSS3_CREDITS_END,
    GEventType_MENU_SCROLLBGUP_PCT,
    GEventType_START_INTIAL_ANIM,
} from '../../util/GEventDispatcher.js';
import {
    GameModeCallback,
    GameMode_FREERUN,
    GameMode_CHALLENGE,
} from '../../util/GameModeCallback.js';
import { TouchTrackingLayer } from '../../util/TouchTrackingLayer.js';
import {
    AdColony_integration,
    TrackingUtil,
    TrackingEvt_GameEnd,
} from '../../util/SdkStubs.js';
import { UserInventory } from '../../user/UserInventory.js';
import {
    FreeRunStartAtManager,
    GameWorldMode,
    WorldNum_1,
    WorldNum_2,
    WorldNum_3,
    BGMode_LAB,
} from '../../user/FreeRunStartAtManager.js';
import { ScoreManager } from '../../user/ScoreManager.js';
import {
    GameEngineStats,
    GEStat_FALLING,
    GEStat_DEATHS,
    GEStat_BONES_COLLECTED,
    GEStat_SECTIONS,
} from '../../user/GameEngineStats.js';

import { Island } from '../island/Island.js';
import { Player, CharacterPower_DOUBLELIVES } from '../player/Player.js';
import { FlashEffect } from '../playereffect/FlashEffect.js';
import { DogShadow } from '../gameobject/DogShadow.js';
import { DogBone } from '../gameobject/DogBone.js';
import { World1ParticleGenerator } from '../gameobject/World1ParticleGenerator.js';
import { TutorialEnd } from '../tutorial/TutorialEnd.js';
import { ChallengeRecord, ChallengeType_BOSSRUSH } from '../challenge/Challenge.js';
import { MapLoader, MapLoaderMode_AUTO, MapLoaderMode_CHALLENGE } from '../map/MapLoader.js';
import { AutoLevel } from '../map/AutoLevel.js';
import { BossRushAutoLevel } from '../map/BossRushAutoLevel.js';
import { BGLayer } from '../bglayer/BGLayer.js';
import { UILayer } from '../uilayer/UILayer.js';
import { CapeGameEngineLayer } from '../capegame/CapeGameEngineLayer.js';
import { FreePupsAnim } from '../freepups/FreePupsAnim.js';

import { GamePhysicsImplementation } from './GamePhysicsImplementation.js';
import { GameRenderImplementation } from './GameRenderImplementation.js';
import { GameControlImplementation } from './GameControlImplementation.js';

export const GAMEENGINE_INF_LIVES = -99;

export const GameEngineLayerMode_GAMEEND = 0;
export const GameEngineLayerMode_SCROLLDOWN = 1;
export const GameEngineLayerMode_RUNINANIM = 2;
export const GameEngineLayerMode_CAMERAFOLLOWTICK = 3;
export const GameEngineLayerMode_GAMEPLAY = 4;
export const GameEngineLayerMode_PAUSED = 5;
export const GameEngineLayerMode_UIANIM = 6;
export const GameEngineLayerMode_RUNOUT = 7;
export const GameEngineLayerMode_CAPEOUT = 8;
export const GameEngineLayerMode_CAPEIN = 9;
export const GameEngineLayerMode_CAPEIN_PRE_AD = 10;
export const GameEngineLayerMode_RUNOUT_TO_FREEPUPS = 11;
export const GameEngineLayerMode_FADEOUT_TO_FREEPUPS = 12;
export const GameEngineLayerMode_SHOWING_AD = 13;

export const GameEngineLayerMode = {
    GAMEEND: GameEngineLayerMode_GAMEEND,
    SCROLLDOWN: GameEngineLayerMode_SCROLLDOWN,
    RUNINANIM: GameEngineLayerMode_RUNINANIM,
    CAMERAFOLLOWTICK: GameEngineLayerMode_CAMERAFOLLOWTICK,
    GAMEPLAY: GameEngineLayerMode_GAMEPLAY,
    PAUSED: GameEngineLayerMode_PAUSED,
    UIANIM: GameEngineLayerMode_UIANIM,
    RUNOUT: GameEngineLayerMode_RUNOUT,
    CAPEOUT: GameEngineLayerMode_CAPEOUT,
    CAPEIN: GameEngineLayerMode_CAPEIN,
    CAPEIN_PRE_AD: GameEngineLayerMode_CAPEIN_PRE_AD,
    RUNOUT_TO_FREEPUPS: GameEngineLayerMode_RUNOUT_TO_FREEPUPS,
    FADEOUT_TO_FREEPUPS: GameEngineLayerMode_FADEOUT_TO_FREEPUPS,
    SHOWING_AD: GameEngineLayerMode_SHOWING_AD,
};

export const tBGLAYER = 2;
export const tGLAYER = 3;
export const tFGLAYER = 4;
export const tUILAYER = 5;
export const tTTRACKLAYER = 6;
export const tFADEOUTLAYER = 7;

const DEFAULT_CONTINUE_COST = 1;
const ONEUP_EVERY = 100;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW', 'KeyZ']);
const DASH_KEYS = new Set(['ArrowRight', 'KeyD', 'KeyX', 'ShiftLeft', 'ShiftRight']);
const ITEM_KEYS = new Set(['KeyE', 'KeyC', 'Enter']);
const PAUSE_KEYS = new Set(['Escape', 'KeyP']);

let _gameMainRef = null;
let _began_hold_clockbutton = false;

function _getDefaultStartingLives() {
    if (_gameMainRef && typeof _gameMainRef.GET_DEFAULT_STARTING_LIVES === 'function') {
        return _gameMainRef.GET_DEFAULT_STARTING_LIVES();
    }
    return 10;
}

function _callGameMain(methodName, ...args) {
    if (_gameMainRef && typeof _gameMainRef[methodName] === 'function') {
        _gameMainRef[methodName](...args);
        return;
    }
    import('../../GameMain.js')
        .then((mod) => {
            const gm = mod && mod.GameMain ? mod.GameMain : mod;
            if (gm && typeof gm[methodName] === 'function') {
                _gameMainRef = gm;
                gm[methodName](...args);
            }
        })
        .catch((err) => console.warn(`GameEngineLayer: failed calling GameMain.${methodName}:`, err));
}

export class GameEngineLayer extends CCLayer {
    static set_game_main(gm) {
        _gameMainRef = gm;
    }

    static scene_with(map_file_name, lives, world) {
        const scene = CCScene.node();
        const glayer = GameEngineLayer.layer_from_file(map_file_name, lives, world);
        const bglayer = BGLayer.cons_with_gamelayer(glayer);
        const uilayer = UILayer.cons_with_gamelayer(glayer);

        scene.addChild(CCLayerColor.layerWithColor(ccc4(0, 0, 0, 255)));
        scene.addChild(bglayer, 0, tBGLAYER);
        scene.addChild(glayer, 0, tGLAYER);
        scene.addChild(TouchTrackingLayer.node(), 0, tTTRACKLAYER);
        scene.addChild(uilayer, 0, tUILAYER);
        scene.addChild(CCLayerColor.layerWithColor(ccc4(0, 0, 0, 0)), 999, tFADEOUTLAYER);

        return scene;
    }

    static scene_with_autolevel_lives(lives, world) {
        const scene = GameEngineLayer.scene_with('connector', lives, world.world_num);
        const glayer = scene.getChildByTag(tGLAYER);
        const nobj = AutoLevel.cons_with_glayer(glayer, world);
        glayer.game_objects.push(nobj); // don't change this
        glayer.addChild(nobj);

        const uil = scene.getChildByTag(tUILAYER);
        uil.set_retry_callback(GameModeCallback.cons_mode(GameMode_FREERUN, 0));

        nobj.update(glayer.player, glayer); // have first section preloaded

        glayer.update_render();
        glayer.move_player_toground();
        glayer.prep_runin_anim();

        uil.start_freeruninfocard_anim();

        return scene;
    }

    static scene_with_challenge(info, world) {
        MapLoader.set_maploader_mode(MapLoaderMode_CHALLENGE);
        const scene = GameEngineLayer.scene_with(info.map_name, GAMEENGINE_INF_LIVES, world);
        MapLoader.set_maploader_mode(MapLoaderMode_AUTO);
        const glayer = scene.getChildByTag(tGLAYER);

        const uil = scene.getChildByTag(tUILAYER);
        uil.set_retry_callback(
            GameModeCallback.cons_mode(GameMode_CHALLENGE, ChallengeRecord.get_number_for_challenge(info))
        );

        glayer.set_challenge(info);

        glayer.update_render();
        glayer.move_player_toground();
        glayer.prep_runin_anim();

        uil.start_challengeinfocard_anim();

        return scene;
    }

    static layer_from_file(file, lives, world) {
        const g = GameEngineLayer.node();
        g.cons(file, lives, world);
        return g;
    }

    constructor() {
        super();
        this.particles = [];
        this.particles_tba = [];
        this.gameobjects_tbr = [];

        this.lives = 0;
        this.time = 0;
        this.collected_bones = 0;
        this.current_continue_cost = DEFAULT_CONTINUE_COST;
        this.default_starting_lives = 10;
        this.collected_secrets = 0;

        this.runout_ct = 0;
        this.challenge = null;

        this.refresh_viewbox_cache = true;
        this.cached_viewbox = Common.hitrect_cons_wh(0, 0, 0, 0);
        this.refresh_worldbounds_cache = true;
        this.cached_worldsbounds = Common.hitrect_cons_wh(0, 0, 0, 0);

        this.do_boss_capegame = false;

        this.player_starting_pos = ccp(0, 0);
        this.do_runin_anim = false;
        this.scrollup_pct = 0;

        this.follow_clamp_y_min = -Infinity;
        this.follow_clamp_y_max = Infinity;
        this.actual_follow_clamp_y_min = -Infinity;
        this.actual_follow_clamp_y_max = Infinity;

        this.shake_ct = 0;
        this.shake_intensity = 0;

        this.stats = null;
        this.stored_mode = GameEngineLayerMode_GAMEPLAY;
        this.ad_stored_mode = GameEngineLayerMode_GAMEPLAY;

        this.world_mode = null;
        this.current_mode = GameEngineLayerMode_SCROLLDOWN;
        this.islands = [];
        this.game_objects = [];
        this.player = null;
        this.camera_state = { x: 0, y: 0, z: 0 };
        this.tar_camera_state = { x: 0, y: 0, z: 0 };
        this.score = null;

        this.first_update = false;
        this.capegame_level_to_load = null;

        this._camera_x = 0;
        this._camera_y = 0;
        this._camera_z = 1;

        this.particle_holder = null;

        // Keyboard & multi-touch state for angled dash & jump tracking
        this._heldKeys = new Set();
        this._activeGameplayTouches = new Set();
        this._activeClockTouches = new Set();
        this._primaryGameplayTouchId = null;
        this._exited = false;
    }

    _getTouchId(t) {
        if (!t) return 'default';
        if (t.id !== undefined && t.id !== null) return t.id;
        if (t.identifier !== undefined && t.identifier !== null) return t.identifier;
        return 'default';
    }

    _clearActiveTouches() {
        this._activeGameplayTouches.clear();
        this._activeClockTouches.clear();
        this._primaryGameplayTouchId = null;
        _began_hold_clockbutton = false;
    }

    get_ui_layer() {
        return this.parent ? this.parent.getChildByTag(tUILAYER) : null;
    }

    get_bg_layer() {
        return this.parent ? this.parent.getChildByTag(tBGLAYER) : null;
    }

    get_stats() {
        return this.stats;
    }

    play_worldnum_bgm() {
        if (this.world_mode.cur_world === WorldNum_1) {
            AudioManager.playbgm_imm(BGM_GROUP_WORLD1);
        } else if (this.world_mode.cur_world === WorldNum_2) {
            AudioManager.playbgm_imm(BGM_GROUP_WORLD2);
        } else if (this.world_mode.cur_world === WorldNum_3) {
            AudioManager.playbgm_imm(BGM_GROUP_WORLD3);
        }
    }

    cons(map_filename, starting_lives, world) {
        if (!this.particles_tba) {
            this.particles_tba = [];
        }

        this.particle_holder = BatchSpriteManager.cons(this);

        this._camera_x = 0;
        this._camera_y = 0;
        this._camera_z = 1;

        this.capegame_level_to_load = null;
        this.setScaleX(1);
        this.setScaleY(1);

        this.first_update = false;
        this.score = ScoreManager.cons();
        this.world_mode = GameWorldMode.cons_worldnum(world);
        DogBone.reset_play_collect_sound();
        this.stats = GameEngineStats.cons();

        if (starting_lives !== GAMEENGINE_INF_LIVES) {
            if (Player.current_character_has_power(CharacterPower_DOUBLELIVES)) {
                this.default_starting_lives = _getDefaultStartingLives() * 2;
            } else {
                this.default_starting_lives = _getDefaultStartingLives();
            }
            this.lives = starting_lives;
        } else {
            this.default_starting_lives = GAMEENGINE_INF_LIVES;
            this.lives = GAMEENGINE_INF_LIVES;
        }

        GameControlImplementation.reset_control_state();
        this._clearActiveTouches();
        GEventDispatcher.add_listener(this);
        this.refresh_viewbox_cache = true;
        const player_start_pt = this.loadMap(map_filename);
        this.particles = [];
        this.gameobjects_tbr = [];
        this.player = Player.cons_at(player_start_pt);
        this.follow_player();
        this.addChild(this.player, GameRenderImplementation.GET_RENDER_PLAYER_ORD());

        const d = DogShadow.cons();
        this.game_objects.push(d);
        this.addChild(d, d.get_render_ord());

        this.isTouchEnabled = true;

        const draw_ctx_z = [
            GameRenderImplementation.GET_RENDER_BTWN_PLAYER_ISLAND(),
            GameRenderImplementation.GET_RENDER_FG_ISLAND_ORD(),
            GameRenderImplementation.GET_RENDER_GAMEOBJ_ORD(),
            GameRenderImplementation.GET_RENDER_ISLAND_ORD(),
        ];
        for (let i = 0; i < draw_ctx_z.length; i++) {
            this.addChild(BatchDraw.node(), draw_ctx_z[i]);
        }

        this.reset_camera();
        this.update_render();
        this.schedule(this.update);

        this.current_mode = GameEngineLayerMode_SCROLLDOWN;

        this.shake_ct = 0;
        this.shake_intensity = 0;

        this.current_continue_cost = DEFAULT_CONTINUE_COST;
        this.player_starting_pos = ccp(player_start_pt.x, player_start_pt.y);
        Common.unset_dt();
        AudioManager.set_paused(false);

        this.play_worldnum_bgm();
    }

    set_challenge(info) {
        GEventDispatcher.immediate_event(
            GEvent.cons_type(GEventType_CHALLENGE).add_key('challenge', info)
        );
        for (let i = 0; i < this.game_objects.length; i++) {
            this.game_objects[i].notify_challenge_mode(info);
        }
        this.challenge = info;

        if (info && info.type === ChallengeType_BOSSRUSH) {
            const brav = BossRushAutoLevel.cons_with_glayer(this);
            this.add_gameobject(brav);
            brav.update(this.player, this);
        }
    }

    get_challenge() {
        return this.challenge;
    }

    move_player_toground() {
        const pos = this.player.position;
        const NO_VALUE = Island.NO_VALUE();
        for (let idx = 0; idx < this.islands.length; idx++) {
            const isl = this.islands[idx];
            if (pos.x > isl.endX || pos.x < isl.startX) continue;
            const ipos = isl.get_height(pos.x);
            if (ipos !== NO_VALUE && pos.y > ipos && pos.y - ipos) {
                this.player.setPosition(ccp(this.player.position.x, ipos));
                this.player.current_island = isl;
                this.player_starting_pos = ccp(this.player.position.x, this.player.position.y);
                return;
            }
        }
    }

    prep_runin_anim() {
        this.player.setVisible(false);
        this.reset_follow_clamp_y();
        this.do_runin_anim = true;
        this.scrollup_pct = 1;
        GEventDispatcher.immediate_event(
            GEvent.cons_type(GEventType_MENU_SCROLLBGUP_PCT).add_f1(this.scrollup_pct, 0)
        );
        this.follow_player();
    }

    update_render() {
        BatchDraw.clear();
        for (let i = 0; i < this.game_objects.length; i++) {
            this.game_objects[i].check_should_render(this);
        }
        for (let i = 0; i < this.islands.length; i++) {
            this.islands[i].check_should_render(this);
        }
        BatchDraw.sort_jobs();
    }

    loadMap(filename) {
        const map = MapLoader.load_map(filename, this);

        this.islands = map.n_islands;
        const ct = Island.link_islands(this.islands);
        if (ct !== map.assert_links) {
            console.warn(`GameEngineLayer.loadMap(${filename}): expected ${map.assert_links} links, got ${ct}.`);
        }

        for (let i = 0; i < this.islands.length; i++) {
            const isl = this.islands[i];
            this.addChild(isl, isl.get_render_ord());
        }

        this.game_objects = map.game_objects;
        for (let i = 0; i < this.game_objects.length; i++) {
            const o = this.game_objects[i];
            this.addChild(o, o.get_render_ord());
        }

        const w1 = World1ParticleGenerator.cons();
        this.game_objects.push(w1);
        this.addChild(w1);

        return map.player_start_pt;
    }

    player_reset() {
        this.score.reset_multiplier();
        if (this.challenge != null) {
            this.collected_bones = 0;
            this.time = 0;
            this.collected_secrets = 0;

            this.score.reset_multiplier();
            this.score.reset_score();
        }
        for (let i = 0; i < this.game_objects.length; i++) {
            this.game_objects[i].reset();
        }

        if (this.challenge != null) {
            UserInventory.reset_to_equipped_gameitem();
        }

        this.player.reset();
        this.reset_camera();
        GameControlImplementation.reset_control_state();
        this._clearActiveTouches();
        this._heldKeys.clear();
        this.follow_player();
        this.current_mode = GameEngineLayerMode_GAMEPLAY;
    }

    check_falloff() {
        if (!Common.hitrect_touch(this.get_world_bounds(), this.player.get_hit_rect())) {
            this.stats.increment(GEStat_FALLING);
            AudioManager.playsfx(SFX_FAIL);
            GEventDispatcher.push_unique_event(GEvent.cons_type(GEventType_PLAYER_DIE));
        }
    }

    frame_set_follow_clamp_y_min(min, max) {
        this.follow_clamp_y_max = -min;
        this.follow_clamp_y_min = -(max - CCDirector.sharedDirector().getWinSize().height);
        this.actual_follow_clamp_y_max = max;
        this.actual_follow_clamp_y_min = min;
    }

    get_follow_clamp_y_range() {
        return { min: this.follow_clamp_y_min, max: this.follow_clamp_y_max };
    }

    get_actual_follow_clamp_y_range() {
        return { min: this.actual_follow_clamp_y_min, max: this.actual_follow_clamp_y_max };
    }

    reset_follow_clamp_y() {
        this.follow_clamp_y_min = -Infinity;
        this.follow_clamp_y_max = Infinity;
        this.actual_follow_clamp_y_min = -Infinity;
        this.actual_follow_clamp_y_max = Infinity;
    }

    follow_player() {
        this.follow_point(this.player.position);
    }

    follow_point(pt) {
        const s = CCDirector.sharedDirector().getWinSize();
        const halfScreenSize = ccp(s.width / 2, s.height / 2);
        this.setScale(this._camera_z);
        this.setPosition(
            CGPointAdd(
                ccp(
                    clampf(halfScreenSize.x - pt.x, -Infinity, Infinity) * this.scale,
                    clampf(halfScreenSize.y - pt.y, this.follow_clamp_y_min, this.follow_clamp_y_max) *
                        this.scale
                ),
                ccp(this._camera_x, this._camera_y + -500 * this.scrollup_pct)
            )
        );
    }

    set_layer_camera_x(x, y, z) {
        this._camera_x = x;
        this._camera_y = y;
        this._camera_z = z;
    }

    get_layer_camera() {
        return { x: this._camera_x, y: this._camera_y, z: this._camera_z };
    }

    incr_time(t) {
        this.time += t;
    }

    shake_for(ct, intensity) {
        this.shake_ct = ct;
        this.shake_intensity = intensity;
    }

    get_shake_offset() {
        if (this.shake_ct <= 0) return CGPointZero;
        const t = float_random(-3.14, 3.14);
        const v = VecLib.scale(
            VecLib.cons_x(Math.cos(t), Math.sin(t), 0),
            float_random(0, this.shake_intensity)
        );
        return ccp(v.x, v.y);
    }

    freeze_frame(ct) {
        CCDirectorDisplayLink.freeze_frame(ct);
    }

    update(delta) {
        if (this._exited) return;

        if (!this.first_update) {
            this.first_update = true;
            Resource.unload_textures();
        }

        if (
            this.player.is_clockeffect() &&
            this.current_mode === GameEngineLayerMode_GAMEPLAY &&
            GameControlImplementation.get_clockbutton_hold()
        ) {
            CCDirectorDisplayLink.set_framemodct(4);
            Common.set_dt(delta / 4);
        } else {
            CCDirectorDisplayLink.set_framemodct(1);
            Common.set_dt(delta);
        }

        const dtScale = Common.get_dt_Scale();

        if (this.parent) {
            if (this.shake_ct > 0) {
                this.shake_ct -= dtScale;
                this.parent.setPosition(this.get_shake_offset());
            } else {
                this.parent.setPosition(CGPointZero);
            }
        }

        this.reset_follow_clamp_y();

        GEventDispatcher.dispatch_events();
        if (this._exited) return;

        if (this.current_mode === GameEngineLayerMode_GAMEPLAY) {
            this.incr_time(dtScale);
            this.refresh_viewbox_cache = true;
            GameControlImplementation.control_update_player(this);
            GamePhysicsImplementation.player_move(this.player, this.islands);
            this.player.update(this);
            this.check_falloff();
            this.update_gameobjs();
            this.update_particles();
            this.push_added_particles();
            this.update_render();
            GameRenderImplementation.update_render_on(this);
            GEventDispatcher.push_event(GEvent.cons_type(GEventType_GAME_TICK));
            this.follow_player();
        } else if (this.current_mode === GameEngineLayerMode_CAPEOUT) {
            this.incr_time(dtScale);
            this.player.do_cape_anim();
            this.player.vx = 0;
            this.player.vy += 0.5 * dtScale;
            this.player.vy = Math.min(20, this.player.vy);
            this.player.setPosition(
                CGPointAdd(this.player.position, ccp(this.player.vx, this.player.vy))
            );
            this.update_gameobjs();
            this.update_particles();
            this.push_added_particles();
            GEventDispatcher.push_event(GEvent.cons_type(GEventType_UIANIM_TICK));

            const vdir_vec = VecLib.cons_x(10, this.player.vy, 0);
            this.player.setRotation(VecLib.get_rotation(vdir_vec, 0) + 180);

            this.runout_ct -= dtScale;
            if (this.runout_ct <= 0) {
                this.player.reset_params();
                const levelToLoad = this.capegame_level_to_load
                    ? this.capegame_level_to_load
                    : CapeGameEngineLayer.get_level();
                this.capegame_level_to_load = null;

                CCDirector.sharedDirector().pushScene(
                    CapeGameEngineLayer.scene_with_level(levelToLoad, this, this.do_boss_capegame)
                );

                if (this.do_boss_capegame) {
                    AudioManager.playbgm_imm(BGM_GROUP_BOSS1);
                    this.current_mode = GameEngineLayerMode_GAMEEND;
                } else {
                    AudioManager.playbgm_imm(BGM_GROUP_CAPEGAME);
                    this.current_mode = GameEngineLayerMode_CAPEIN_PRE_AD;
                }
                Player.character_bark();

                this.player.vy = 0;
                this.player.setRotation(0);
                this.cape_in_lock_on_tutorial_end();

                let target_end = null;
                for (let i = 0; i < this.game_objects.length; i++) {
                    const o = this.game_objects[i];
                    if (o instanceof TutorialEnd) {
                        if (target_end == null) {
                            target_end = o;
                        } else if (
                            o.position.x > this.player.position.x &&
                            o.position.x < target_end.position.x
                        ) {
                            target_end = o;
                        }
                    }
                }
                if (target_end != null) {
                    this.follow_point(target_end.position);
                }
                this.update_render();
            }
        } else if (this.current_mode === GameEngineLayerMode_CAPEIN_PRE_AD) {
            if (this.challenge == null) {
                this.current_mode = GameEngineLayerMode_SHOWING_AD;
                AdColony_integration.show_ad_onbegin(
                    () => {},
                    () => {
                        this.current_mode = GameEngineLayerMode_CAPEIN;
                        this.play_worldnum_bgm();
                        const ui = this.get_ui_layer();
                        if (ui) ui.show_cover(false);
                    }
                );
            } else {
                this.current_mode = GameEngineLayerMode_CAPEIN;
                this.play_worldnum_bgm();
                const ui = this.get_ui_layer();
                if (ui) ui.show_cover(false);
            }
            this.update_render();
        } else if (this.current_mode === GameEngineLayerMode_CAPEIN) {
            if (this.do_runin_anim) {
                this.do_runin_anim = false;
            }

            this.incr_time(dtScale);
            this.player.do_stand_anim();
            GamePhysicsImplementation.player_move(this.player, this.islands);
            this.update_gameobjs();
            this.update_particles();
            this.push_added_particles();
            GEventDispatcher.push_event(GEvent.cons_type(GEventType_UIANIM_TICK));
            this.update_render();

            if (this.player.current_island != null) {
                this.current_mode = GameEngineLayerMode_GAMEPLAY;
            }
        } else if (this.current_mode === GameEngineLayerMode_UIANIM) {
            GEventDispatcher.push_event(GEvent.cons_type(GEventType_UIANIM_TICK));
            this.follow_player();
        } else if (this.current_mode === GameEngineLayerMode_SCROLLDOWN) {
            GEventDispatcher.push_event(GEvent.cons_type(GEventType_GAME_TICK));
            GEventDispatcher.push_event(GEvent.cons_type(GEventType_UIANIM_TICK));
            this.scrollup_pct -= 0.02 * clampf(dtScale, 0.8, 1.3);
            if (this.scrollup_pct <= 0) {
                this.scrollup_pct = 0;
                if (this.do_runin_anim) {
                    this.current_mode = GameEngineLayerMode_CAMERAFOLLOWTICK;
                } else {
                    this.current_mode = GameEngineLayerMode_GAMEPLAY;
                }
            }
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_MENU_SCROLLBGUP_PCT).add_f1(this.scrollup_pct, 0)
            );
            this.follow_player();
        } else if (this.current_mode === GameEngineLayerMode_CAMERAFOLLOWTICK) {
            GEventDispatcher.push_event(GEvent.cons_type(GEventType_UIANIM_TICK));
            this.current_mode = GameEngineLayerMode_RUNINANIM;
            this.follow_player();
            this.player.setPosition(CGPointAdd(this.player.position, ccp(-300, 0)));
            this.player.setVisible(true);
            this.player.do_run_anim();
        } else if (this.current_mode === GameEngineLayerMode_RUNINANIM) {
            for (let i = 0; i < this.game_objects.length; i++) {
                const o = this.game_objects[i];
                if (o instanceof DogShadow) {
                    o.update(this.player, this);
                }
            }
            this.update_particles();
            this.push_added_particles();
            if (this.player.position.x < this.player_starting_pos.x) {
                GEventDispatcher.push_event(GEvent.cons_type(GEventType_UIANIM_TICK));
                this.player.setPosition(
                    ccp(
                        Math.min(this.player_starting_pos.x, this.player.position.x + 10 * dtScale),
                        this.player_starting_pos.y
                    )
                );
            } else {
                this.player.setPosition(
                    ccp(this.player_starting_pos.x, this.player.position.y)
                );
                this.player.do_stand_anim();
                GEventDispatcher.push_event(GEvent.cons_type(GEventType_START_INTIAL_ANIM));
            }
        } else if (this.current_mode === GameEngineLayerMode_RUNOUT) {
            this.runout_ct--;
            if (this.runout_ct <= 0) {
                this.current_mode = GameEngineLayerMode_GAMEEND;
                GEventDispatcher.push_event(
                    GEvent.cons_type(GEventType_LOAD_CHALLENGE_COMPLETE_MENU)
                );
            } else {
                GamePhysicsImplementation.player_move(this.player, this.islands);
                this.player.update(this);
                this.update_gameobjs();
                this.update_particles();
                this.push_added_particles();
                GEventDispatcher.push_event(GEvent.cons_type(GEventType_UIANIM_TICK));
            }
        } else if (this.current_mode === GameEngineLayerMode_RUNOUT_TO_FREEPUPS) {
            this.runout_ct--;
            if (this.runout_ct <= 0) {
                this.current_mode = GameEngineLayerMode_FADEOUT_TO_FREEPUPS;
            } else {
                GamePhysicsImplementation.player_move(this.player, this.islands);
                this.player.update(this);
                this.update_gameobjs();
                this.update_particles();
                this.push_added_particles();
                GEventDispatcher.push_event(GEvent.cons_type(GEventType_UIANIM_TICK));
            }
        } else if (this.current_mode === GameEngineLayerMode_FADEOUT_TO_FREEPUPS) {
            const fadeoutlayer = this.parent ? this.parent.getChildByTag(tFADEOUTLAYER) : null;
            if (fadeoutlayer) {
                const nextOp = fadeoutlayer.opacity + 15 > 255 ? 255 : fadeoutlayer.opacity + 15;
                fadeoutlayer.setOpacity(nextOp);
                if (fadeoutlayer.opacity >= 255) {
                    this.current_mode = GameEngineLayerMode_GAMEEND;
                    CCDirector.sharedDirector().pushScene(
                        FreePupsAnim.scene_with(this.world_mode.cur_world, this)
                    );
                    AudioManager.bgm_stop();
                    GameControlImplementation.reset_control_state();
                    this._clearActiveTouches();
                    Common.unset_dt();
                }
            }
        } else if (this.current_mode === GameEngineLayerMode_SHOWING_AD) {
            this.incr_time(dtScale);
        }

        GEventDispatcher.dispatch_events();
    }

    collect_bone(do_1up_anim) {
        this.collected_bones++;
        if (
            this.challenge == null &&
            (this.collected_bones % ONEUP_EVERY === 0 ||
                (Player.current_character_has_power(CharacterPower_DOUBLELIVES) &&
                    this.collected_bones % (ONEUP_EVERY / 2) === 0))
        ) {
            AudioManager.playsfx(SFX_1UP);
            if (do_1up_anim) {
                const ui = this.get_ui_layer();
                if (ui) ui.start_oneup_anim();
            }
            this.incr_lives();
        }
        UserInventory.add_bones(1);
    }

    get_mode() {
        return this.current_mode;
    }

    dispatch_event(e) {
        if (e.type === GEventType_QUIT) {
            if (this.get_challenge() == null) {
                TrackingUtil.track_evt(
                    TrackingEvt_GameEnd,
                    this.stats.get_disp_str_for_stat(GEStat_BONES_COLLECTED, this),
                    this.stats.get_disp_str_for_stat(GEStat_DEATHS, this),
                    `START(${FreeRunStartAtManager.name_for_loc(FreeRunStartAtManager.get_starting_loc())})_DO(${this.stats.get_disp_str_for_stat(GEStat_SECTIONS, this)})`
                );
            }

            this.exit();
            GEventDispatcher.remove_all_listeners();
            _callGameMain('start_menu');
        } else if (e.type === GEventType_RETRY_WITH_CALLBACK) {
            this.exit();
            const cb = e.get_value('callback');
            if (cb == null) {
                console.warn('GameEngineLayer: retry cb is null!');
            } else {
                cb.run();
            }
        } else if (e.type === GEventType_PLAYAGAIN_AUTOLEVEL) {
            this.exit();
            _callGameMain('start_game_autolevel');
        } else if (e.type === GEventType_CHECKPOINT) {
            this.set_checkpoint_to(e.pt);
        } else if (e.type === GEventType_COLLECT_BONE) {
            this.collect_bone(true);
        } else if (e.type === GEventType_GET_COIN) {
            UserInventory.add_coins(1);
        } else if (e.type === GEventType_GET_TREAT) {
            this.collected_secrets++;
        } else if (e.type === GEventType_CHALLENGE_COMPLETE) {
            if (this.get_challenge() && this.get_challenge().type !== ChallengeType_BOSSRUSH) {
                this.runout_ct = 100;
                this.current_mode = GameEngineLayerMode_RUNOUT;
            }
        } else if (e.type === GEventType_PAUSE) {
            if (this.current_mode === GameEngineLayerMode_GAMEPLAY) {
                this.stored_mode = this.current_mode;
                this.current_mode = GameEngineLayerMode_PAUSED;
                AudioManager.set_paused(true);
                this._clearActiveTouches();
                this._heldKeys.clear();
                GameControlImplementation.reset_control_state();
                CCDirectorDisplayLink.set_framemodct(1);
                const ui = this.get_ui_layer();
                if (ui) ui.pause_action();
            } else if (this.current_mode === GameEngineLayerMode_PAUSED) {
                GEventDispatcher.push_event(GEvent.cons_type(GEventType_UNPAUSE));
            }
        } else if (e.type === GEventType_UNPAUSE) {
            if (this.current_mode === GameEngineLayerMode_PAUSED) {
                this.current_mode = this.stored_mode;
                AudioManager.set_paused(false);
                const ui = this.get_ui_layer();
                if (ui) ui.unpause_action();
            }
        } else if (e.type === GEventType_PLAYER_DIE) {
            this.stats.increment(GEStat_DEATHS);

            this.lives = this.lives === GAMEENGINE_INF_LIVES ? this.lives : this.lives - 1;
            this.score.decrement_score(1000);

            if (this.lives !== GAMEENGINE_INF_LIVES && this.lives < 1) {
                this.ask_continue();
            } else {
                this.player_reset();
                this.player.add_effect(FlashEffect.cons_from(this.player.get_current_params(), 35));
            }
        } else if (e.type === GEventType_CONTINUE_GAME) {
            this.lives = this.default_starting_lives;
            this.player_reset();
            this.player.add_effect(FlashEffect.cons_from(this.player.get_current_params(), 35));
        } else if (e.type === GEventType_ENTER_LABAREA) {
            this.world_mode.cur_mode = BGMode_LAB;
            AudioManager.playbgm_imm(BGM_GROUP_LAB);
        } else if (e.type === GEventType_BEGIN_CAPE_GAME) {
            if (this.player.is_armored()) {
                this.player.end_armored();
                this.player.update(this);
            }
            const mapVal = e.get_value('map');
            this.capegame_level_to_load = mapVal || null;
            this.current_mode = GameEngineLayerMode_CAPEOUT;
            this.player.reset_params();
            GameControlImplementation.reset_control_state();
            this._clearActiveTouches();
            this.runout_ct = 100;
            this.player.current_island = null;
            this.do_boss_capegame = false;
        } else if (e.type === GEventType_BEGIN_BOSS_CAPE_GAME) {
            if (this.player.is_armored()) {
                this.player.end_armored();
                this.player.update(this);
            }
            this.current_mode = GameEngineLayerMode_CAPEOUT;
            this.player.reset_params();
            GameControlImplementation.reset_control_state();
            this._clearActiveTouches();
            this.runout_ct = 100;
            this.player.current_island = null;
            this.do_boss_capegame = true;
        } else if (
            e.type === GEventType_BOSS1_DEFEATED ||
            e.type === GEventType_BOSS2_DEFEATED
        ) {
            if (this.get_challenge() == null) {
                this.current_mode = GameEngineLayerMode_RUNOUT_TO_FREEPUPS;
                this.runout_ct = 100;
            }
        } else if (e.type === GEventType_BOSS3_DEFEATED) {
            const fadeoutlayer = this.parent ? this.parent.getChildByTag(tFADEOUTLAYER) : null;
            if (fadeoutlayer) fadeoutlayer.setOpacity(255);
            CCDirector.sharedDirector().pushScene(CapeGameEngineLayer.credits_scene_g(this));
            AudioManager.playbgm_imm(BGM_GROUP_WORLD1);
            Player.character_bark();
            const ui = this.get_ui_layer();
            if (ui) ui.show_cover(false);
        } else if (e.type === GEventType_BOSS3_CREDITS_END) {
            const ui = this.get_ui_layer();
            if (ui) ui.show_cover(false);
            if (this.get_challenge() == null) {
                this.current_mode = GameEngineLayerMode_FADEOUT_TO_FREEPUPS;
            } else {
                this.current_mode = GameEngineLayerMode_GAMEEND;

                GEventDispatcher.immediate_event(
                    GEvent.cons_type(GEventType_CHALLENGE_COMPLETE)
                        .add_i1(1, 0)
                        .add_key('challenge', this.get_challenge())
                );

                GEventDispatcher.push_event(
                    GEvent.cons_type(GEventType_LOAD_CHALLENGE_COMPLETE_MENU)
                );

                const fadeoutlayer = this.parent ? this.parent.getChildByTag(tFADEOUTLAYER) : null;
                if (fadeoutlayer) fadeoutlayer.setOpacity(0);
            }
        }
    }

    exit_to_next_world() {
        this.current_mode = GameEngineLayerMode_GAMEEND;
        FreeRunStartAtManager.set_starting_loc(this.world_mode.get_next_world_startat());

        this.exit();
        _callGameMain('start_game_autolevel');
    }

    update_gameobjs() {
        for (let i = this.game_objects.length - 1; i >= 0; i--) {
            const o = this.game_objects[i];
            if (o) o.update(this.player, this);
        }
        this.do_remove_gameobjects();
    }

    add_gameobject(o) {
        this.game_objects.push(o);
        this.addChild(o, o.get_render_ord());
    }

    remove_gameobject(o) {
        this.gameobjects_tbr.push(o);
    }

    do_remove_gameobjects() {
        for (let i = 0; i < this.gameobjects_tbr.length; i++) {
            const o = this.gameobjects_tbr[i];
            const idx = this.game_objects.indexOf(o);
            if (idx !== -1) this.game_objects.splice(idx, 1);
            this.removeChild(o, true);
        }
        this.gameobjects_tbr.length = 0;
    }

    ask_continue() {
        this.current_mode = GameEngineLayerMode_GAMEEND;
        GEventDispatcher.push_event(GEvent.cons_type(GEventType_ASK_CONTINUE));
    }

    onExit() {
        AudioManager.set_paused(false);
        this._clearActiveTouches();
        this._heldKeys.clear();
        GameControlImplementation.reset_control_state();
        super.onExit();
    }

    exit() {
        if (this._exited) return;
        this._exited = true;
        AudioManager.set_paused(false);

        this.unscheduleAllSelectors();
        this._clearActiveTouches();
        this._heldKeys.clear();
        ScoreManager.set_world(this.world_mode.cur_world, this.score.get_score());

        for (let i = 0; i < this.game_objects.length; i++) {
            const o = this.game_objects[i];
            if (o instanceof AutoLevel) {
                o.game_quit();
            }
        }

        for (let i = this.islands.length - 1; i >= 0; i--) {
            const isl = this.islands[i];
            if (typeof isl.repool === 'function') isl.repool();
            this.removeChild(isl, true);
        }
        this.islands.length = 0;

        for (let i = this.game_objects.length - 1; i >= 0; i--) {
            const o = this.game_objects[i];
            if (typeof o.repool === 'function') o.repool();
            this.removeChild(o, true);
        }
        this.game_objects.length = 0;

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            if (typeof p.repool === 'function') p.repool();
            if (this.particle_holder) this.particle_holder.removeChild(p, true);
        }
        this.particles.length = 0;
        this.particles_tba.length = 0;
        this.gameobjects_tbr.length = 0;

        if (this.player) {
            if (typeof this.player.dealloc === 'function') this.player.dealloc();
            this.removeChild(this.player, true);
        }

        GEventDispatcher.remove_all_listeners();
        CCDirector.sharedDirector().resume();
        BatchDraw.clear();

        if (this.parent) {
            this.parent.removeAllChildrenWithCleanup(true);
        }
    }

    reset_camera() {
        this.camera_state = GameRenderImplementation.reset_camera(this.camera_state);
        this.tar_camera_state = GameRenderImplementation.reset_camera(this.tar_camera_state);
        GameRenderImplementation.update_camera_on(this, this.camera_state);
    }

    set_target_camera(tar) {
        this.tar_camera_state = tar;
    }

    set_camera(tar) {
        this.camera_state = tar;
    }

    set_checkpoint_to(pt) {
        this.player.start_pt = ccp(pt.x, pt.y);
    }

    addChild(node, z = undefined, tag = undefined) {
        this.refresh_worldbounds_cache = true;
        return super.addChild(node, z, tag);
    }

    setColor(color) {
        for (let i = 0; i < this.islands.length; i++) {
            if (typeof this.islands[i].setColor === 'function') {
                this.islands[i].setColor(color);
            }
        }
        for (let i = 0; i < this.game_objects.length; i++) {
            if (typeof this.game_objects[i].setColor === 'function') {
                this.game_objects[i].setColor(color);
            }
        }
        if (this.player && typeof this.player.setColor === 'function') {
            this.player.setColor(color);
        }
    }

    get_world_bounds() {
        if (this.refresh_worldbounds_cache) {
            this.refresh_worldbounds_cache = false;
            let min_x = 5000;
            let min_y = 5000;
            let max_x = -5000;
            let max_y = -5000;
            for (let idx = 0; idx < this.islands.length; idx++) {
                const i = this.islands[idx];
                max_x = Math.max(Math.max(max_x, i.endX), i.startX);
                max_y = Math.max(Math.max(max_y, i.endY), i.startY);
                min_x = Math.min(Math.min(min_x, i.endX), i.startX);
                min_y = Math.min(Math.min(min_y, i.endY), i.startY);
            }
            for (let idx = 0; idx < this.game_objects.length; idx++) {
                const o = this.game_objects[idx];
                max_x = Math.max(max_x, o.position.x);
                max_y = Math.max(max_y, o.position.y);
                min_x = Math.min(min_x, o.position.x);
                min_y = Math.min(min_y, o.position.y);
            }

            this.cached_worldsbounds = Common.hitrect_cons_x1(
                min_x,
                min_y - 200,
                max_x + 1000,
                max_y + 2000
            );
        }
        return this.cached_worldsbounds;
    }

    get_viewbox() {
        if (
            this.current_mode === GameEngineLayerMode_SCROLLDOWN ||
            this.current_mode === GameEngineLayerMode_RUNINANIM ||
            this.current_mode === GameEngineLayerMode_CAPEIN
        ) {
            return Common.hitrect_cons_wh(
                this.player.position.x - 1500,
                this.player.position.y - 2500,
                4000,
                4000
            );
        }

        if (this.refresh_viewbox_cache) {
            this.refresh_viewbox_cache = false;
            const scr = Common.SCREEN();
            const sx = this.scaleX || 1;
            const sy = this.scaleY || 1;
            this.cached_viewbox = Common.hitrect_cons_wh(
                (-this.position.x - scr.width * 1.5) / sx,
                (-this.position.y - scr.height * 1.5) / sy,
                (scr.width * 4.5) / sx,
                (scr.height * 4.5) / sx
            );
        }
        return this.cached_viewbox;
    }

    get_lives() {
        return this.lives;
    }

    get_time() {
        return Math.trunc(this.time);
    }

    get_num_bones() {
        return this.collected_bones;
    }

    get_num_secrets() {
        return this.collected_secrets;
    }

    get_current_continue_cost() {
        return this.current_continue_cost;
    }

    incr_current_continue_cost() {
        this.current_continue_cost += 1;
    }

    add_particle(p) {
        if (p) this.particles_tba.push(p);
    }

    get_num_particles() {
        return this.particles.length;
    }

    push_added_particles() {
        for (let i = 0; i < this.particles_tba.length; i++) {
            const p = this.particles_tba[i];
            this.particles.push(p);
            if (this.particle_holder) {
                this.particle_holder.addChild(p, p.get_render_ord());
            }
        }
        this.particles_tba.length = 0;
    }

    update_particles() {
        const toremove = [];
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            p.update(this);
            if (p.should_remove()) {
                if (this.particle_holder) {
                    this.particle_holder.removeChild(p, true);
                }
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
    }

    ccTouchesBegan(touches, _event) {
        if (this.current_mode !== GameEngineLayerMode_GAMEPLAY) return;
        if (!touches || touches.length === 0) return;

        for (let i = 0; i < touches.length; i++) {
            const t = touches[i];
            const tid = this._getTouchId(t);
            const touch = typeof t.locationInView === 'function'
                ? t.locationInView()
                : ccp(t.x, Common.SCREEN().height - t.y);

            let isClockTouch = false;
            if (this.player.is_clockeffect()) {
                const yflipped_touch = ccp(touch.x, Common.SCREEN().height - touch.y);
                const touch_corner = Common.screen_pctwid(0.82, 0.09);
                touch_corner.y += 40;
                touch_corner.x -= 20;
                if (yflipped_touch.x > touch_corner.x && yflipped_touch.y < touch_corner.y) {
                    isClockTouch = true;
                }
            }

            if (isClockTouch) {
                this._activeClockTouches.add(tid);
                _began_hold_clockbutton = true;
            } else {
                this._activeGameplayTouches.add(tid);
                this._primaryGameplayTouchId = tid;
                GameControlImplementation.touch_begin(touch);
            }
        }
    }

    ccTouchesMoved(touches, _event) {
        if (this.current_mode !== GameEngineLayerMode_GAMEPLAY) return;
        if (!touches || touches.length === 0) return;

        for (let i = 0; i < touches.length; i++) {
            const t = touches[i];
            const tid = this._getTouchId(t);
            if (!this._activeGameplayTouches.has(tid)) continue;
            if (this._primaryGameplayTouchId !== null && tid !== this._primaryGameplayTouchId) continue;

            const touch = typeof t.locationInView === 'function'
                ? t.locationInView()
                : ccp(t.x, Common.SCREEN().height - t.y);
            GameControlImplementation.touch_move(touch);
        }
    }

    ccTouchesEnded(touches, _event) {
        if (!touches || touches.length === 0) return;

        for (let i = 0; i < touches.length; i++) {
            const t = touches[i];
            const tid = this._getTouchId(t);
            const touch = typeof t.locationInView === 'function'
                ? t.locationInView()
                : ccp(t.x, Common.SCREEN().height - t.y);

            if (this._activeClockTouches.has(tid)) {
                this._activeClockTouches.delete(tid);
                _began_hold_clockbutton = this._activeClockTouches.size > 0;
                if (this.current_mode === GameEngineLayerMode_GAMEPLAY) {
                    GameControlImplementation.set_clockbutton_hold(
                        !GameControlImplementation.get_clockbutton_hold()
                    );
                }
                continue;
            }

            if (this._activeGameplayTouches.has(tid)) {
                this._activeGameplayTouches.delete(tid);
                if (this._primaryGameplayTouchId === tid) {
                    const next = this._activeGameplayTouches.values().next();
                    this._primaryGameplayTouchId = next.done ? null : next.value;
                }
                if (this._activeGameplayTouches.size === 0) {
                    GameControlImplementation.touch_end(touch);
                }
            }
        }
    }

    ccTouchesCancelled(touches, _event) {
        if (!touches || touches.length === 0) return;

        for (let i = 0; i < touches.length; i++) {
            const t = touches[i];
            const tid = this._getTouchId(t);
            const touch = typeof t.locationInView === 'function'
                ? t.locationInView()
                : ccp(t.x, Common.SCREEN().height - t.y);

            if (this._activeClockTouches.has(tid)) {
                this._activeClockTouches.delete(tid);
                _began_hold_clockbutton = this._activeClockTouches.size > 0;
                continue;
            }

            if (this._activeGameplayTouches.has(tid)) {
                this._activeGameplayTouches.delete(tid);
                if (this._primaryGameplayTouchId === tid) {
                    const next = this._activeGameplayTouches.values().next();
                    this._primaryGameplayTouchId = next.done ? null : next.value;
                }
                if (this._activeGameplayTouches.size === 0) {
                    GameControlImplementation.touch_end(touch);
                }
            }
        }
    }

    // Desktop keyboard controls
    onKeyDown(e) {
        if (this._exited) return;
        const code = e.code;

        if (PAUSE_KEYS.has(code)) {
            if (!e.repeat) {
                if (
                    this.current_mode === GameEngineLayerMode_GAMEPLAY ||
                    this.current_mode === GameEngineLayerMode_PAUSED
                ) {
                    GEventDispatcher.push_event(GEvent.cons_type(GEventType_PAUSE));
                }
            }
            return;
        }

        this._heldKeys.add(code);

        if (this.current_mode !== GameEngineLayerMode_GAMEPLAY) return;
        if (e.repeat) return;

        if (JUMP_KEYS.has(code)) {
            GameControlImplementation.key_jump_down();
        } else if (DASH_KEYS.has(code)) {
            const upHeld = this._heldKeys.has('ArrowUp') || this._heldKeys.has('KeyW');
            const downHeld = this._heldKeys.has('ArrowDown') || this._heldKeys.has('KeyS');
            let dy = 0;
            if (upHeld && !downHeld) dy = 0.5;
            else if (downHeld && !upHeld) dy = -0.5;
            GameControlImplementation.key_dash(1, dy);
        } else if (ITEM_KEYS.has(code)) {
            GameControlImplementation.key_item_down(this);
        }
    }

    onKeyUp(e) {
        const code = e.code;
        this._heldKeys.delete(code);

        if (JUMP_KEYS.has(code)) {
            const stillHoldingJump =
                this._heldKeys.has('Space') ||
                this._heldKeys.has('ArrowUp') ||
                this._heldKeys.has('KeyW') ||
                this._heldKeys.has('KeyZ');
            if (!stillHoldingJump) {
                GameControlImplementation.key_jump_up();
            }
        } else if (ITEM_KEYS.has(code)) {
            GameControlImplementation.key_item_up(this);
        }
    }

    incr_lives() {
        if (this.lives !== GAMEENGINE_INF_LIVES) {
            Player.character_bark();
            this.lives = this.lives + 1;
        }
    }

    cape_in_lock_on_tutorial_end() {
        let target_end = null;
        for (let i = 0; i < this.game_objects.length; i++) {
            const o = this.game_objects[i];
            if (o instanceof TutorialEnd) {
                if (target_end == null) {
                    target_end = o;
                } else if (
                    o.position.x > this.player.position.x &&
                    o.position.x < target_end.position.x
                ) {
                    target_end = o;
                }
            }
        }
        if (target_end != null) {
            this.player.setPosition(ccp(target_end.position.x, target_end.position.y + 600));
            const s = CCDirector.sharedDirector().getWinSize();
            const halfScreenSize = ccp(s.width / 2, s.height / 2);
            this.setPosition(
                ccp(
                    clampf(halfScreenSize.x - this.player.position.x, -Infinity, Infinity),
                    clampf(
                        halfScreenSize.y - target_end.position.y,
                        this.follow_clamp_y_min,
                        this.follow_clamp_y_max
                    )
                )
            );
            this.refresh_viewbox_cache = true;
            this.update_render();
            this.do_runin_anim = true;
        }
    }

    set_bones(b) {
        this.collected_bones = b;
        return this;
    }

    set_time(t) {
        this.time = t;
        return this;
    }

    copy_stats(copy_stats) {
        if (this.stats) {
            this.stats.copy_stats(copy_stats);
        }
        return this;
    }
}
