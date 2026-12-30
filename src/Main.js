import { CCDirector, CCTextureCache, ccp } from './cocos/index.js';
import { DataStore } from './util/DataStore.js';
import { AudioManager } from './util/AudioManager.js';
import { OrientationController } from './util/OrientationController.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_PAUSE,
    GEventType_UNPAUSE,
    GEventType_MENU_GOTO_PAGE,
    GEventType_MENU_INVENTORY,
    GEVentType_MENU_CLOSE_INVENTORY,
    GEventType_ASK_CONTINUE,
    GEventType_ENTER_LABAREA,
    GEventType_MENU_SCROLLBGUP_PCT,
} from './util/GEventDispatcher.js';
import { FileCache } from './util/FileCache.js';
import { UserInventory } from './user/UserInventory.js';
import {
    FreeRunStartAtManager,
    FreeRunStartAt_TUTORIAL,
    FreeRunStartAt_WORLD1,
    FreeRunStartAt_LAB1,
    FreeRunStartAt_WORLD2,
    FreeRunStartAt_LAB2,
    FreeRunStartAt_WORLD3,
    FreeRunStartAt_LAB3,
    WorldNum_1,
    WorldNum_2,
    WorldNum_3,
} from './user/FreeRunStartAtManager.js';
import { LoadingScene } from './loading/LoadingScene.js';
import { IntroAnim } from './intro/IntroAnim.js';
import { MainMenuLayer } from './menu/MainMenuLayer.js';
import { NMenuPlayPage } from './menu/nmenu_pages/NMenuPlayPage.js';
import { ChallengeRecord } from './game/challenge/Challenge.js';
import { Player } from './game/player/Player.js';
import { MapLoader } from './game/map/MapLoader.js';
import { AutoLevel } from './game/map/AutoLevel.js';
import {
    AutoLevelStateMode_BOSS1_ENTER,
    AutoLevelStateMode_BOSS2_ENTER,
    AutoLevelStateMode_BOSS3_ENTER,
} from './game/map/AutoLevelState.js';
import { CopterRobotLoader } from './game/gameobject/CopterRobotLoader.js';
import { SubBossLoader } from './game/gameobject/SubBossLoader.js';
import { RobotBossLoader } from './game/gameobject/RobotBossLoader.js';
import {
    GameEngineLayer,
    GameEngineLayerMode_GAMEEND,
    GameEngineLayerMode_GAMEPLAY,
    tGLAYER,
} from './game/core/GameEngineLayer.js';
import { CapeGameEngineLayer } from './game/capegame/CapeGameEngineLayer.js';
import { FreePupsAnim } from './game/freepups/FreePupsAnim.js';
import { GameMain } from './GameMain.js';

function _findActiveLayer(scene, cls) {
    if (!scene) return null;
    if (scene instanceof cls) return scene;
    for (let i = 0; i < scene.children.length; i++) {
        const ch = scene.children[i];
        if (ch instanceof cls) return ch;
    }
    return null;
}

function _getActiveGameLayer() {
    const dir = CCDirector.sharedDirector();
    const scene = dir.runningScene;
    if (!scene) return null;
    const byTag = scene.getChildByTag(tGLAYER);
    if (byTag instanceof GameEngineLayer) return byTag;
    return _findActiveLayer(scene, GameEngineLayer);
}

function _getActiveMenuLayer() {
    const dir = CCDirector.sharedDirector();
    return _findActiveLayer(dir.runningScene, MainMenuLayer);
}

function _detectSceneName(scene) {
    if (!scene) return 'None';
    if (scene instanceof LoadingScene) return 'LoadingScene';
    if (_findActiveLayer(scene, IntroAnim)) return 'IntroAnim';
    if (_findActiveLayer(scene, MainMenuLayer)) return 'MainMenu';
    if (_findActiveLayer(scene, CapeGameEngineLayer)) return 'CapeGame';
    if (_findActiveLayer(scene, FreePupsAnim)) return 'FreePupsAnim';
    if (_getActiveGameLayer()) return 'GameEngine';
    return scene.constructor ? scene.constructor.name : 'Unknown';
}

const GAME_DEBUG = {
    getState() {
        const dir = CCDirector.sharedDirector();
        const scene = dir.runningScene;
        const sceneName = _detectSceneName(scene);
        const g = _getActiveGameLayer();
        const menu = _getActiveMenuLayer();
        const cape = _findActiveLayer(scene, CapeGameEngineLayer);

        let menuPlayMode = null;
        let challengeCompletedDispText = null;
        let startWorldDispText = null;
        if (menu && Array.isArray(menu.menu_pages)) {
            for (let i = 0; i < menu.menu_pages.length; i++) {
                const p = menu.menu_pages[i];
                if (p instanceof NMenuPlayPage) {
                    menuPlayMode = p.cur_mode;
                    if (p.challenges_completed_disps && p.challenges_completed_disps.length > 0) {
                        challengeCompletedDispText = p.challenges_completed_disps[0].string;
                    }
                    if (
                        p.startworld_disp &&
                        p.startworld_disp.labels &&
                        p.startworld_disp.labels.length > 0
                    ) {
                        startWorldDispText = p.startworld_disp.labels[0].string;
                    }
                    break;
                }
            }
        }

        let playerState = null;
        if (g && g.player) {
            playerState = {
                x: Math.round(g.player.position.x * 100) / 100,
                y: Math.round(g.player.position.y * 100) / 100,
                vx: Math.round(g.player.vx * 100) / 100,
                vy: Math.round(g.player.vy * 100) / 100,
                onIsland: g.player.current_island != null,
                dead: Boolean(g.player.dead),
                dashing: Boolean(g.player.dashing),
                armored: Boolean(g.player.is_armored()),
                character: Player.get_character(),
            };
        } else if (cape && cape.player) {
            playerState = {
                x: Math.round(cape.player.position.x * 100) / 100,
                y: Math.round(cape.player.position.y * 100) / 100,
                vx: Math.round(cape.player.vx * 100) / 100,
                vy: Math.round(cape.player.vy * 100) / 100,
                onIsland: false,
                dead: false,
                dashing: false,
                armored: false,
                character: Player.get_character(),
            };
        }

        const texCache = CCTextureCache.sharedTextureCache();
        const loadedTextures = texCache && texCache._textures ? texCache._textures.size : 0;

        return {
            sceneName,
            sceneStackDepth: dir.sceneStack.length,
            mode: g ? g.current_mode : cape ? cape.current_mode : null,
            worldNum: g && g.world_mode ? g.world_mode.cur_world : null,
            bgMode: g && g.world_mode ? g.world_mode.cur_mode : null,
            challengeIdx:
                g && g.get_challenge()
                    ? ChallengeRecord.get_number_for_challenge(g.get_challenge())
                    : -1,
            challengesCompleted: ChallengeRecord.get_highest_available_challenge(),
            challengesTotal: ChallengeRecord.get_num_challenges(),
            challengeCompletedDispText,
            startWorldDispText,
            lives: g ? g.get_lives() : null,
            bones: g ? g.get_num_bones() : null,
            totalBones: UserInventory.get_current_bones(),
            totalCoins: UserInventory.get_current_coins(),
            score: g && g.score ? g.score.get_score() : null,
            multiplier: g && g.score ? Math.round(g.score.get_multiplier() * 100) / 100 : null,
            player: playerState,
            menuPage: menu ? menu.cur_page : null,
            menuPlayMode,
            popupOpen: menu ? menu.current_popup != null : false,
            inventoryOpen:
                menu && menu.inventory_layer ? Boolean(menu.inventory_layer.window_open()) : false,
            bgmGroup: AudioManager.get_cur_group(),
            sfxMuted: !AudioManager.get_play_sfx(),
            bgmMuted: !AudioManager.get_play_bgm(),
            loadedTextures,
            loadedPlists: FileCache.has_file('item_ss') ? 'ready' : 'loading',
            loadedMaps: MapLoader.get_loaded_count(),
        };
    },

    skipToMenu() {
        const g = _getActiveGameLayer();
        if (g) g.exit();
        const menu = _getActiveMenuLayer();
        if (menu) menu.exit();
        GEventDispatcher.remove_all_listeners();
        GameMain.start_menu();
    },

    gotoMenuPage(idx) {
        GEventDispatcher.push_event(GEvent.cons_type(GEventType_MENU_GOTO_PAGE).add_i1(idx, 0));
        GEventDispatcher.dispatch_events();
    },

    openInventory(tabIdx = 0) {
        GEventDispatcher.push_event(GEvent.cons_type(GEventType_MENU_INVENTORY).add_i1(tabIdx, 0));
        GEventDispatcher.dispatch_events();
    },

    closeInventory() {
        GEventDispatcher.push_event(GEvent.cons_type(GEVentType_MENU_CLOSE_INVENTORY));
        GEventDispatcher.dispatch_events();
    },

    startFreeRun(startLoc = null) {
        const g = _getActiveGameLayer();
        if (g) g.exit();
        const menu = _getActiveMenuLayer();
        if (menu) menu.exit();
        if (startLoc !== null && startLoc !== undefined) {
            FreeRunStartAtManager.set_can_start_at(startLoc);
            FreeRunStartAtManager.set_starting_loc(startLoc);
        }
        GameMain.start_game_autolevel();
    },

    startChallenge(idx = 0) {
        const g = _getActiveGameLayer();
        if (g) g.exit();
        const menu = _getActiveMenuLayer();
        if (menu) menu.exit();
        const info = ChallengeRecord.get_challenge_number(idx);
        GameMain.start_game_challengelevel(info);
    },

    startLevel(mapName, worldNum = WorldNum_1) {
        const g = _getActiveGameLayer();
        if (g) g.exit();
        const menu = _getActiveMenuLayer();
        if (menu) menu.exit();
        GameMain.start_testlevel(mapName, worldNum);
    },

    startCapeGame(mapName = 'capegame_easy', isBoss = false) {
        let g = _getActiveGameLayer();
        if (!g) {
            GameMain.start_testlevel('connector', WorldNum_1);
            g = _getActiveGameLayer();
        }
        CCDirector.sharedDirector().pushScene(
            CapeGameEngineLayer.scene_with_level(mapName, g, Boolean(isBoss))
        );
    },

    startFreePups(worldNum = WorldNum_1) {
        let g = _getActiveGameLayer();
        if (!g) {
            GameMain.start_testlevel('connector', worldNum);
            g = _getActiveGameLayer();
        }
        CCDirector.sharedDirector().pushScene(FreePupsAnim.scene_with(worldNum, g));
    },

    unlockAll() {
        for (const loc of [
            FreeRunStartAt_TUTORIAL,
            FreeRunStartAt_WORLD1,
            FreeRunStartAt_LAB1,
            FreeRunStartAt_WORLD2,
            FreeRunStartAt_LAB2,
            FreeRunStartAt_WORLD3,
            FreeRunStartAt_LAB3,
        ]) {
            FreeRunStartAtManager.set_can_start_at(loc);
        }
        for (const ch of UserInventory.VALID_CHARACTERS) {
            UserInventory.unlock_character(ch);
        }
        for (let i = 0; i < ChallengeRecord.get_num_challenges(); i++) {
            ChallengeRecord.set_beaten_challenge(i, true);
        }
        for (let item = 1; item <= 5; item++) {
            UserInventory.set_item_owned(item, true);
        }
    },

    addBones(n = 100) {
        UserInventory.add_bones(n);
    },

    addCoins(n = 10) {
        UserInventory.add_coins(n);
    },

    setCharacter(texKey) {
        UserInventory.unlock_character(texKey);
        Player.set_character(texKey);
    },

    equipItem(itemId) {
        if (itemId > 0) UserInventory.set_item_owned(itemId, true);
        UserInventory.set_equipped_gameitem(itemId);
        UserInventory.set_current_gameitem(itemId);
    },

    triggerPause() {
        GEventDispatcher.push_event(GEvent.cons_type(GEventType_PAUSE));
        GEventDispatcher.dispatch_events();
    },

    triggerUnpause() {
        GEventDispatcher.push_event(GEvent.cons_type(GEventType_UNPAUSE));
        GEventDispatcher.dispatch_events();
    },

    triggerGameOver() {
        const g = _getActiveGameLayer();
        if (g) {
            g.lives = 0;
            g.current_mode = GameEngineLayerMode_GAMEEND;
        }
        GEventDispatcher.push_event(GEvent.cons_type(GEventType_ASK_CONTINUE));
        GEventDispatcher.dispatch_events();
    },

    triggerBoss(worldNum = WorldNum_1) {
        const startLoc =
            worldNum === WorldNum_3
                ? FreeRunStartAt_LAB3
                : worldNum === WorldNum_2
                  ? FreeRunStartAt_LAB2
                  : FreeRunStartAt_LAB1;
        const bossEnterMode =
            worldNum === WorldNum_3
                ? AutoLevelStateMode_BOSS3_ENTER
                : worldNum === WorldNum_2
                  ? AutoLevelStateMode_BOSS2_ENTER
                  : AutoLevelStateMode_BOSS1_ENTER;

        GAME_DEBUG.startFreeRun(startLoc);

        const g = _getActiveGameLayer();
        if (!g || !g.player) return;

        let autoLevel = null;
        for (let i = 0; i < g.game_objects.length; i++) {
            if (g.game_objects[i] instanceof AutoLevel) {
                autoLevel = g.game_objects[i];
                break;
            }
        }

        if (autoLevel) {
            for (let i = autoLevel.map_sections.length - 1; i >= 0; i--) {
                autoLevel.remove_map_section_from_current(autoLevel.map_sections[i], true);
            }
            for (let i = 0; i < autoLevel.queued_sections.length; i++) {
                autoLevel.queued_sections[i].dealloc();
            }
            autoLevel.queued_sections.length = 0;
            autoLevel.stored.length = 0;
            autoLevel.has_pos_initial = false;
            autoLevel.cur_state.mode = bossEnterMode;
            autoLevel.load_into_queue(autoLevel.cur_state.get_level());
            autoLevel.shift_queue_into_current();
        }

        // Switch immediately into BGMode_LAB with lab background & music
        GEventDispatcher.immediate_event(GEvent.cons_type(GEventType_ENTER_LABAREA));
        const bg = g.get_bg_layer();
        if (bg) {
            if (bg.normal_set) {
                bg.normal_set.fadeout_ct = 0;
                bg.normal_set.fadein_ct = 0;
                bg.normal_set.setVisible(false);
            }
            if (bg.lab_set) {
                bg.lab_set.fadein_ct = 0;
                bg.lab_set.fadeout_ct = 0;
                bg.lab_set.setVisible(true);
                bg.lab_set.set_opacity(1);
            }
        }

        // Position player on the flat boss platform just before the boss loader
        let loader = null;
        for (let i = 0; i < g.game_objects.length; i++) {
            const obj = g.game_objects[i];
            if (
                obj instanceof CopterRobotLoader ||
                obj instanceof SubBossLoader ||
                obj instanceof RobotBossLoader
            ) {
                loader = obj;
                break;
            }
        }

        if (loader) {
            g.player.setPosition(ccp(loader.position.x - 80, loader.position.y + 60));
        } else if (g.islands && g.islands.length > 0) {
            const firstIsl = g.islands[g.islands.length - 1];
            g.player.setPosition(ccp(firstIsl.startX + 100, firstIsl.startY + 60));
        }

        g.move_player_toground();
        g.player.start_pt = ccp(g.player.position.x, g.player.position.y);
        g.player.setVisible(true);
        g.do_runin_anim = false;
        g.scrollup_pct = 0;
        g.current_mode = GameEngineLayerMode_GAMEPLAY;
        GEventDispatcher.immediate_event(
            GEvent.cons_type(GEventType_MENU_SCROLLBGUP_PCT).add_f1(0, 0)
        );
        g.reset_camera();
        g.follow_player();
        g.update_render();
    },

    resetSave() {
        DataStore.reset_all();
    },

    getAudioState() {
        return AudioManager.getDebugAudioState();
    },

    getOrientationState() {
        return OrientationController.getState();
    },

    setOrientationMode(mode) {
        return OrientationController.setMode(mode);
    },

    logicalToClient(glX, glY) {
        const canvas = CCDirector.sharedDirector().renderer
            ? CCDirector.sharedDirector().renderer.canvas
            : null;
        return OrientationController.logicalToClient(glX, glY, canvas);
    },

    AudioManager,
};

function _boot() {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) {
        console.error('Main.js: #game-canvas not found');
        return;
    }

    window.__GAME_DEBUG__ = GAME_DEBUG;
    CCDirector.sharedDirector().init(canvas);
    OrientationController.init(CCDirector.sharedDirector().renderer);
    GameMain.main();
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', _boot);
    } else {
        _boot();
    }
}

export { GAME_DEBUG };
