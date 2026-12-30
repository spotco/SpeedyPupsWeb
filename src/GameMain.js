import {
    CCDirector,
    CCDirectorDisplayLink,
    BatchDraw,
    BatchSpriteManager,
    CCLabelTTF_Pooled,
} from './cocos/index.js';
import { Common } from './util/Common.js';
import { DataStore } from './util/DataStore.js';
import { Resource } from './util/Resource.js';
import { ObjectPool } from './util/ObjectPool.js';
import { AudioManager } from './util/AudioManager.js';
import { GEventDispatcher } from './util/GEventDispatcher.js';
import {
    GameModeCallback,
    GameMode_FREERUN,
    GameMode_CHALLENGE,
} from './util/GameModeCallback.js';
import {
    AdColony_integration,
    SpeedyPupsIAP,
    FBShare,
    TrackingUtil,
    TrackingEvt_Login,
    iRate,
} from './util/SdkStubs.js';
import { UserInventory } from './user/UserInventory.js';
import { GameItemCommon } from './user/GameItemCommon.js';
import {
    FreeRunStartAtManager,
    FreeRunStartAt_WORLD1,
    FreeRunStartAt_LAB1,
    FreeRunStartAt_WORLD2,
    FreeRunStartAt_LAB2,
    FreeRunStartAt_WORLD3,
    FreeRunStartAt_LAB3,
    WorldNum_1,
} from './user/FreeRunStartAtManager.js';
import { LoadingScene } from './loading/LoadingScene.js';
import { IntroAnim } from './intro/IntroAnim.js';
import { MainMenuLayer } from './menu/MainMenuLayer.js';
import { ChallengeRecord } from './game/challenge/Challenge.js';
import { Player, CharacterPower_DOUBLELIVES } from './game/player/Player.js';
import { DogRocketEffect } from './game/playereffect/DogRocketEffect.js';
import { LauncherRobot } from './game/gameobject/LauncherRobot.js';
import { AutoLevelState } from './game/map/AutoLevelState.js';
import { GameControlImplementation } from './game/core/GameControlImplementation.js';
import {
    GameEngineLayer,
    GAMEENGINE_INF_LIVES,
} from './game/core/GameEngineLayer.js';

const VERSION_STRING = 'SpeedyPups RC4.11 - October 2014';
const STARTING_LIVES = 10;

const TESTLEVEL = 'filler_godog';
const USE_BG = true;

const DEBUG_UI = false;
const IMMEDIATELY_BOSS = false;
const BOSS_1_HEALTH = false;
const ALL_CHALLENGES = false;
const ALL_FREERUN = false;
const ALL_CHARACTER = false;
const SET_CONSTANT_DT = false;
const DRAW_HITBOX = false;
const ADS_DISABLED = true;

const KEY_NTH_MENU = 'key_nth_menu_adcolony_play';

let _ad_on_next_load = false;
let _hooksWired = false;

function _wireHooks() {
    if (_hooksWired) return;
    _hooksWired = true;

    BatchSpriteManager.setTextureResolver((key) => Resource.get_tex(key));
    CCLabelTTF_Pooled.setRepoolHandler((lbl) => ObjectPool.repool(lbl, CCLabelTTF_Pooled));
    GameModeCallback.set_runner((cb) => GameMain.start_from_callback(cb));
    MainMenuLayer.set_game_main(GameMain);
    GameEngineLayer.set_game_main(GameMain);
    GameControlImplementation.register_cannon_explosion_handler((g, pt) =>
        LauncherRobot.explosion(g, pt)
    );
    GameItemCommon.register_handlers({
        createRocketEffect: (params, duration) => DogRocketEffect.cons_from(params, duration),
        setClockButtonHold: (hold) => GameControlImplementation.set_clockbutton_hold(hold),
    });
    IntroAnim.set_on_finish(() => GameMain.start_menu());
    AutoLevelState.set_immediate_boss_getter(() => GameMain.GET_IMMEDIATE_BOSS());
}

export class GameMain {
    static main() {
        _wireHooks();

        GEventDispatcher.lazy_alloc();
        DataStore.cons();
        BatchDraw.cons();
        FBShare.fb_log();

        if (UserInventory.get_bgm_muted()) AudioManager.set_play_bgm(false);
        if (UserInventory.get_sfx_muted()) AudioManager.set_play_sfx(false);

        if (ADS_DISABLED) {
            UserInventory.set_ads_disabled(true);
        }

        DataStore.set_key_int(KEY_NTH_MENU, 0);
        TrackingUtil.track_evt(TrackingEvt_Login);

        AdColony_integration.preload();
        SpeedyPupsIAP.preload();

        iRate.sharedInstance().daysUntilPrompt = 2;
        iRate.sharedInstance().usesUntilPrompt = 5;

        const loader = LoadingScene.cons();
        GameMain.run_scene(loader);
        loader.load_with_callback(Common.cons_callback(GameMain, GameMain.start_introanim));

        if (ALL_FREERUN) {
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD1);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_LAB1);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD2);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_LAB2);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD3);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_LAB3);
        }

        if (ALL_CHARACTER) {
            for (const ch of UserInventory.VALID_CHARACTERS) {
                UserInventory.unlock_character(ch);
            }
        }

        if (ALL_CHALLENGES) {
            ChallengeRecord.set_beaten_challenge(29, true);
        }
    }

    static start_introanim() {
        _wireHooks();
        GameMain.run_scene(IntroAnim.scene());
    }

    static play_ad_on_next_load() {
        _ad_on_next_load = true;
    }

    static start_game_autolevel() {
        _wireHooks();
        const launch = () => {
            const lives = Player.current_character_has_power(CharacterPower_DOUBLELIVES)
                ? STARTING_LIVES * 2
                : STARTING_LIVES;
            GameMain.run_scene(
                GameEngineLayer.scene_with_autolevel_lives(
                    lives,
                    FreeRunStartAtManager.get_startingat()
                )
            );
        };

        if (_ad_on_next_load) {
            _ad_on_next_load = false;
            AdColony_integration.show_ad_onbegin(() => {}, launch);
        } else {
            launch();
        }
    }

    static start_game_challengelevel(info) {
        _wireHooks();
        const launch = () => {
            GameMain.run_scene(GameEngineLayer.scene_with_challenge(info, info.world));
        };

        if (_ad_on_next_load) {
            _ad_on_next_load = false;
            AdColony_integration.show_ad_onbegin(() => {}, launch);
        } else {
            launch();
        }
    }

    static start_menu() {
        _wireHooks();
        GameMain.run_scene(MainMenuLayer.scene());
        DataStore.set_key_int(KEY_NTH_MENU, DataStore.get_int_for_key(KEY_NTH_MENU) + 1);
    }

    static start_testlevel(mapName = TESTLEVEL, world = WorldNum_1) {
        _wireHooks();
        GameMain.run_scene(GameEngineLayer.scene_with(mapName, GAMEENGINE_INF_LIVES, world));
    }

    static start_from_callback(c) {
        if (!c) return;
        if (c.mode === GameMode_FREERUN) {
            GameMain.start_game_autolevel();
        } else if (c.mode === GameMode_CHALLENGE) {
            GameMain.start_game_challengelevel(ChallengeRecord.get_challenge_number(c.val));
        }
    }

    static run_scene(s) {
        UserInventory.reset_to_equipped_gameitem();
        CCDirectorDisplayLink.set_framemodct(1);
        const dir = CCDirector.sharedDirector();
        if (dir.runningScene) {
            dir.replaceScene(s);
        } else {
            dir.runWithScene(s);
        }
    }

    static GET_USE_BG() {
        return USE_BG;
    }

    static GET_DRAW_HITBOX() {
        return DRAW_HITBOX;
    }

    static GET_DO_CONSTANT_DT() {
        return SET_CONSTANT_DT;
    }

    static GET_IMMEDIATE_BOSS() {
        return IMMEDIATELY_BOSS;
    }

    static GET_BOSS_1_HEALTH() {
        return BOSS_1_HEALTH;
    }

    static GET_DEFAULT_STARTING_LIVES() {
        return STARTING_LIVES;
    }

    static GET_VERSION_STRING() {
        return VERSION_STRING;
    }

    static GET_DEBUG_UI() {
        return DEBUG_UI;
    }
}
