import { ccp } from '../../cocos/index.js';
import { Common, streq } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Item_Rocket, Item_Shield } from '../../user/GameItemCommon.js';

import { LineIsland } from '../island/LineIsland.js';
import { CaveLineIsland } from '../island/CaveLineIsland.js';
import { BridgeIsland } from '../island/BridgeIsland.js';
import { LabLineIsland } from '../island/LabLineIsland.js';

import { DogBone } from '../gameobject/DogBone.js';
import { GroundDetail } from '../gameobject/GroundDetail.js';
import { DogCape } from '../gameobject/DogCape.js';
import { CheckPoint } from '../gameobject/CheckPoint.js';
import { Spike } from '../gameobject/Spike.js';
import { Water } from '../gameobject/Water.js';
import { JumpPad } from '../gameobject/JumpPad.js';
import { BirdFlock } from '../gameobject/BirdFlock.js';
import { Blocker } from '../gameobject/Blocker.js';
import { SpeedUp } from '../gameobject/SpeedUp.js';
import { RocketWall, DogRocketWall } from '../gameobject/RocketWall.js';
import { IslandFill, LabFill } from '../gameobject/IslandFill.js';
import { BreakableWall } from '../gameobject/BreakableWall.js';
import { SpikeVine } from '../gameobject/SpikeVine.js';
import { CameraArea } from '../gameobject/CameraArea.js';
import { SwingVine } from '../gameobject/SwingVine.js';
import { MinionRobot } from '../gameobject/MinionRobot.js';
import { LauncherRobot } from '../gameobject/LauncherRobot.js';
import { FadeOutLabWall } from '../gameobject/FadeOutLabWall.js';
import { CopterRobotLoader } from '../gameobject/CopterRobotLoader.js';
import { ElectricWall } from '../gameobject/ElectricWall.js';
import { LabEntrance } from '../gameobject/LabEntrance.js';
import { EnemyAlert } from '../gameobject/EnemyAlert.js';
import { TutorialLauncher } from '../tutorial/TutorialLauncher.js';
import { TutorialEnd } from '../tutorial/TutorialEnd.js';
import { ChallengeEnd } from '../gameobject/ChallengeEnd.js';
import { Coin } from '../gameobject/Coin.js';
import { FreeRunProgressDisplay } from '../gameobject/FreeRunProgressDisplay.js';
import { ItemGen } from '../gameobject/ItemGen.js';
import { OneUpObject } from '../gameobject/OneUpObject.js';
import { LabHandRail } from '../gameobject/LabHandRail.js';
import { SubBossLoader } from '../gameobject/SubBossLoader.js';
import { Cannon, CannonMoveTrack, CannonRotationPoint } from '../gameobject/Cannon.js';
import { RobotBossLoader } from '../gameobject/RobotBossLoader.js';
import { TreatPickup } from '../gameobject/TreatPickup.js';

import {
    CapeGameBone,
    CapeGameOneUpObject,
    CapeGameTreatObject,
} from '../capegame/CapeGameBone.js';
import { CapeGameSpikeVine } from '../capegame/CapeGameSpikeVine.js';
import { CapeTutorialLauncher } from '../capegame/CapeTutorialLauncher.js';
import { CapeGameEnd } from '../capegame/CapeGameEnd.js';

export const MapLoaderMode_AUTO = 0;
export const MapLoaderMode_CHALLENGE = 1;

export const MapLoaderMode = {
    AUTO: MapLoaderMode_AUTO,
    CHALLENGE: MapLoaderMode_CHALLENGE,
};

export const ALL_MAP_FILES = [
    'autolevel_start',
    'autolevel_start2',
    'boss1_area',
    'boss1_start',
    'boss2_area',
    'boss2_start',
    'boss3_area',
    'boss3_start',
    'cannon_cannoncave',
    'cannon_cannonsandrobots',
    'cannon_clockwork',
    'cannon_jetpackthorns',
    'cannon_jumprobotbounce',
    'capegame_creative',
    'capegame_creative_challenge',
    'capegame_easy',
    'capegame_easy_challenge',
    'capegame_launcher',
    'capegame_test',
    'capegame_test_challenge',
    'classic_bridgenbwall',
    'classic_cavewbwall',
    'classic_doublehelix',
    'classic_huegcave',
    'classic_manyoptredux',
    'classic_nubcave',
    'classic_smgislands',
    'classic_tomslvl1',
    'classic_trickytreas',
    'classic_twopath',
    'coin_freecoin',
    'connector',
    'connector_challenge_bossrush',
    'easy_breakdetail',
    'easy_curvybreak',
    'easy_curvywater',
    'easy_gottagofast',
    'easy_puddles',
    'easy_simplespikes',
    'easy_world1',
    'filler_chickennuggets',
    'filler_cuhrazyloop',
    'filler_curvedesc',
    'filler_directdrop',
    'filler_genome',
    'filler_godog',
    'filler_goslow',
    'filler_islandjump',
    'filler_manyopt',
    'filler_rollinghills',
    'filler_sanicloop',
    'filler_skippingstones',
    'filler_steepdec',
    'freerun_progress',
    'freerun_progress_to_lab',
    'hard_compilation',
    'hard_easypowerup',
    'hard_sliptwist',
    'jumppad_bigjump',
    'jumppad_bouncyroom',
    'jumppad_crazyloop',
    'jumppad_hiddenislands',
    'jumppad_jumpgap',
    'jumppad_jumpislands',
    'jumppad_launch',
    'jumppad_lotsobwalls',
    'jumppad_spikeceil',
    'lab_alladat',
    'lab_alladat_challenge',
    'lab_basicmix',
    'lab_bounceycannon',
    'lab_cage_cannons',
    'lab_clusterphobia',
    'lab_easyloops',
    'lab_ezrocketshz',
    'lab_ezshiz',
    'labintro_entrance',
    'labintro_labexit',
    'labintro_tutorialbop',
    'labintro_tutoriallauncher',
    'lab_minionwalls',
    'lab_minionwallshard',
    'lab_muhfiller',
    'lab_rocketarmy',
    'lab_rocketarmy_challenge',
    'lab_rocketarmyhard',
    'lab_rocketfever',
    'lab_swingers',
    'lab_towerfall',
    'lab_tube',
    'old_labintro_labexit',
    'prettyss',
    'swingvine_awesome',
    'swingvine_bounswindodg',
    'swingvine_datbounce',
    'swingvine_dodgespike',
    'swingvine_hillvine',
    'swingvine_kingofswing',
    'swingvine_morecave',
    'swingvine_someswings',
    'swingvine_swingbreak',
    'swingvine_swingintro',
    'swingvine_totalmix',
    'tutorial2_doublejumphover',
    'tutorial2_jumpwater',
    'tutorial2_swipeget',
    'tutorial_breakrocks',
    'tutorial_cannons',
    'tutorial_doublejump',
    'tutorial_jump',
    'tutorial_sanicloop',
    'tutorial_spikes',
    'tutorial_spikevine',
    'tutorial_swingvine',
    'tutorial_swipedir',
    'tutorial_swipeget',
    'tutorial_upsidebounce',
    'tutorial_water',
];

const LEVEL_BASE_PATH = 'assets/levels/';

export class GameMap {
    constructor() {
        this.n_islands = [];
        this.game_objects = [];
        this.player_start_pt = ccp(0, 0);
        this.assert_links = 0;
        this.connect_pts_x1 = 0;
        this.connect_pts_x2 = 0;
        this.connect_pts_y1 = 0;
        this.connect_pts_y2 = 0;
    }
}

let cur_mode = MapLoaderMode_AUTO;
const cached_json = new Map();

function getflt(j_object, key) {
    if (!j_object) return 0;
    const val = j_object[key];
    if (val === undefined || val === null) return 0;
    const n = typeof val === 'number' ? val : parseFloat(val);
    return Number.isNaN(n) ? 0 : n;
}

function getint(j_object, key) {
    if (!j_object) return 0;
    const val = j_object[key];
    if (val === undefined || val === null) return 0;
    const n = typeof val === 'number' ? (val | 0) : parseInt(val, 10);
    return Number.isNaN(n) ? 0 : n;
}

function getbool(j_object, key) {
    if (!j_object) return false;
    const val = j_object[key];
    if (typeof val === 'boolean') return val;
    if (typeof val === 'number') return val !== 0;
    if (typeof val === 'string') {
        const s = val.trim().toLowerCase();
        if (s === 'true' || s === 'yes' || s === 'y' || s === '1') return true;
        if (s === 'false' || s === 'no' || s === 'n' || s === '0' || s === '') return false;
        const n = parseFloat(s);
        return !Number.isNaN(n) && n !== 0;
    }
    return false;
}

function _normalizeName(name) {
    if (!name) return '';
    let n = String(name);
    if (n.endsWith('.map')) {
        n = n.slice(0, -4);
    }
    return n;
}

export class MapLoader {
    static set_maploader_mode(m) {
        cur_mode = m;
    }

    static get_maploader_mode() {
        return cur_mode;
    }

    static has_map(map_file_name) {
        return cached_json.has(_normalizeName(map_file_name));
    }

    static get_loaded_count() {
        return cached_json.size;
    }

    static async precache_map(map_file_name) {
        const name = _normalizeName(map_file_name);
        if (!name) return null;
        if (cached_json.has(name)) {
            return cached_json.get(name);
        }
        const url = `${LEVEL_BASE_PATH}${name}.map`;
        try {
            const resp = await fetch(url);
            if (!resp.ok) {
                console.warn(`MapLoader: HTTP ${resp.status} fetching ${url}`);
                return null;
            }
            const data = await resp.json();
            cached_json.set(name, data);
            return data;
        } catch (err) {
            console.warn(`MapLoader: failed to fetch ${url}:`, err);
            return null;
        }
    }

    static async precache_all_maps(extraNames = null, onProgress = null) {
        const nameSet = new Set(ALL_MAP_FILES);
        if (Array.isArray(extraNames)) {
            for (let i = 0; i < extraNames.length; i++) {
                const n = _normalizeName(extraNames[i]);
                if (n) nameSet.add(n);
            }
        }
        const names = Array.from(nameSet);
        const total = names.length;
        let loaded = 0;
        let cursor = 0;
        const concurrency = 16;

        const worker = async () => {
            while (cursor < total) {
                const idx = cursor++;
                const name = names[idx];
                await MapLoader.precache_map(name);
                loaded++;
                if (typeof onProgress === 'function') {
                    onProgress(loaded, total, name);
                }
            }
        };

        const workers = [];
        const count = Math.min(concurrency, total);
        for (let i = 0; i < count; i++) {
            workers.push(worker());
        }
        await Promise.all(workers);
    }

    static get_jsondict(map_file_name) {
        const name = _normalizeName(map_file_name);
        if (!name) return null;
        if (cached_json.has(name)) {
            return cached_json.get(name);
        }

        // Synchronous fallback for on-demand uncached maps in browser
        if (typeof XMLHttpRequest !== 'undefined') {
            try {
                const xhr = new XMLHttpRequest();
                xhr.open('GET', `${LEVEL_BASE_PATH}${name}.map`, false);
                xhr.send(null);
                if (xhr.status >= 200 && xhr.status < 300 && xhr.responseText) {
                    const parsed = JSON.parse(xhr.responseText);
                    cached_json.set(name, parsed);
                    return parsed;
                }
            } catch (err) {
                console.warn(`MapLoader: sync fallback failed for '${name}':`, err);
            }
        }

        console.warn(`MapLoader: map '${name}' not cached!`);
        return null;
    }

    static load_map(map_file_name, g) {
        const j_map_data = MapLoader.get_jsondict(map_file_name);
        if (!j_map_data) {
            console.error(`MapLoader.load_map: missing map data for '${map_file_name}'`);
            return new GameMap();
        }

        const islandArray = j_map_data.islands || [];
        const islandsCount = islandArray.length;

        const map = new GameMap();
        map.n_islands = [];
        map.game_objects = [];

        const start_x = getflt(j_map_data, 'start_x');
        const start_y = getflt(j_map_data, 'start_y');
        map.player_start_pt = ccp(start_x, start_y);

        map.assert_links = getint(j_map_data, 'assert_links');

        const connect_pts = j_map_data.connect_pts;
        if (connect_pts != null) {
            map.connect_pts_x1 = getflt(connect_pts, 'x1');
            map.connect_pts_x2 = getflt(connect_pts, 'x2');
            map.connect_pts_y1 = getflt(connect_pts, 'y1');
            map.connect_pts_y2 = getflt(connect_pts, 'y2');
        }

        for (let i = 0; i < islandsCount; i++) {
            const currentIslandDict = islandArray[i];
            const start = ccp(getflt(currentIslandDict, 'x1'), getflt(currentIslandDict, 'y1'));
            const end = ccp(getflt(currentIslandDict, 'x2'), getflt(currentIslandDict, 'y2'));

            const height = getflt(currentIslandDict, 'hei');
            const ndir_str = currentIslandDict.ndir;

            let ndir = 0;
            if (ndir_str === 'left') {
                ndir = 1;
            } else if (ndir_str === 'right') {
                ndir = -1;
            }
            const can_land = getbool(currentIslandDict, 'can_fall');
            const ground_type = currentIslandDict.ground;

            let currentIsland = null;
            if (ground_type == null || ground_type === 'open') {
                currentIsland = LineIsland.cons_pt1(start, end, height, ndir, can_land, g);
            } else if (ground_type === 'cave') {
                currentIsland = CaveLineIsland.cons_pt1(start, end, height, ndir, can_land);
            } else if (ground_type === 'bridge') {
                currentIsland = BridgeIsland.cons_pt1(start, end, height, ndir, can_land);
            } else if (ground_type === 'lab') {
                currentIsland = LabLineIsland.cons_pt1(start, end, height, ndir, can_land);
            } else {
                console.warn('MapLoader: unrecognized ground type:', ground_type);
                continue;
            }
            map.n_islands.push(currentIsland);
        }

        const objects_array = j_map_data.objects || [];

        for (let i = 0; i < objects_array.length; i++) {
            const cur_size = map.game_objects.length;
            const j_object = objects_array[i];
            const type = j_object.type;

            if (type === 'dogbone') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const bid = getint(j_object, 'bid');
                map.game_objects.push(DogBone.cons_x(x, y, bid));
            } else if (type === 'dogcape') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                if (j_object.label) {
                    map.game_objects.push(DogCape.cons_x(x, y, j_object.label));
                } else {
                    map.game_objects.push(DogCape.cons_x(x, y));
                }
            } else if (type === 'dogrocket') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(ItemGen.cons_pt(ccp(x, y), Item_Rocket));
            } else if (type === 'dogarmor') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(ItemGen.cons_pt(ccp(x, y), Item_Shield));
            } else if (type === 'dogrocketend') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const width = getflt(j_object, 'width');
                const hei = getflt(j_object, 'height');
                map.game_objects.push(DogRocketWall.cons_x(x, y, width, hei));
            } else if (type === 'ground_detail') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const imgType = getint(j_object, 'img');
                map.game_objects.push(GroundDetail.cons_x(x, y, imgType, map.n_islands, g));
            } else if (type === 'spike') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(Spike.cons_x(x, y, map.n_islands));
            } else if (type === 'water') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const width = getflt(j_object, 'width');
                const hei = getflt(j_object, 'height');
                map.game_objects.push(Water.cons_x(x, y, width, hei));
            } else if (type === 'jumppad') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const dir_obj = j_object.dir;
                const dir_x = getflt(dir_obj, 'x');
                const dir_y = getflt(dir_obj, 'y');
                const dir_vec = VecLib.cons_x(dir_x, dir_y, 0);
                map.game_objects.push(JumpPad.cons_x(x, y, dir_vec));
            } else if (type === 'birdflock') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(BirdFlock.cons_x(x, y));
            } else if (type === 'blocker') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const width = getflt(j_object, 'width');
                const height = getflt(j_object, 'height');
                map.game_objects.push(Blocker.cons_x(x, y, width, height));
            } else if (type === 'speedup') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const dir_obj = j_object.dir;
                const dir_x = getflt(dir_obj, 'x');
                const dir_y = getflt(dir_obj, 'y');
                const dir_vec = VecLib.cons_x(dir_x, dir_y, 0);
                map.game_objects.push(SpeedUp.cons_x(x, y, dir_vec));
            } else if (type === 'cavewall' || type === 'rocketwall') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const width = getflt(j_object, 'width');
                const hei = getflt(j_object, 'height');
                map.game_objects.push(RocketWall.cons_x(x, y, width, hei));
            } else if (type === 'island_fill') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const width = getflt(j_object, 'width');
                const hei = getflt(j_object, 'height');
                map.game_objects.push(IslandFill.cons_x(x, y, width, hei, g));
            } else if (type === 'breakable_wall') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const x2 = getflt(j_object, 'x2');
                const y2 = getflt(j_object, 'y2');
                map.game_objects.push(BreakableWall.cons_x(x, y, x2, y2));
            } else if (type === 'spikevine') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const x2 = getflt(j_object, 'x2');
                const y2 = getflt(j_object, 'y2');
                map.game_objects.push(SpikeVine.cons_x(x, y, x2, y2));
            } else if (type === 'camera_area') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const width = getflt(j_object, 'width');
                const hei = getflt(j_object, 'height');
                const dir_obj = j_object.camera;
                const cx = getflt(dir_obj, 'x');
                const cy = getflt(dir_obj, 'y');
                const cz = getflt(dir_obj, 'z');
                const n = Common.cons_normalcoord_camera_zoom_x(cx, cy, cz);
                map.game_objects.push(CameraArea.cons_x(x, y, width, hei, n));
            } else if (type === 'swingvine') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const x2 = getflt(j_object, 'x2');
                const y2 = getflt(j_object, 'y2');
                const len = Math.sqrt(Math.pow(x2 - x, 2) + Math.pow(y2 - y, 2));
                map.game_objects.push(SwingVine.cons_x(x, y, len));
            } else if (type === 'robotminion') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(MinionRobot.cons_x(x, y));
            } else if (type === 'launcherrobot') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const dir_obj = j_object.dir;
                const dir_x = getflt(dir_obj, 'x');
                const dir_y = getflt(dir_obj, 'y');
                const dir_vec = VecLib.cons_x(dir_x, dir_y, 0);
                map.game_objects.push(LauncherRobot.cons_x(x, y, dir_vec));
            } else if (type === 'labwall') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const width = getflt(j_object, 'width');
                const hei = getflt(j_object, 'height');
                map.game_objects.push(FadeOutLabWall.cons_x(x, y, width, hei));
            } else if (type === 'copter') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(CopterRobotLoader.cons_x(x, y));
            } else if (type === 'electricwall') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const x2 = getflt(j_object, 'x2');
                const y2 = getflt(j_object, 'y2');
                map.game_objects.push(ElectricWall.cons_x(x, y, x2, y2));
            } else if (type === 'labentrance') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(LabEntrance.cons_pt(ccp(x, y)));
            } else if (type === 'labexit') {
                console.warn('ATTEMPTED LABEXIT SOMETHINGS WRONG HERE');
            } else if (type === 'enemyalert') {
                map.game_objects.push(
                    EnemyAlert.cons_p1(
                        ccp(getflt(j_object, 'x'), getflt(j_object, 'y')),
                        ccp(getflt(j_object, 'width'), getflt(j_object, 'height'))
                    )
                );
            } else if (type === 'tutorial') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const msg = j_object.label;
                map.game_objects.push(TutorialLauncher.cons_pos(ccp(x, y), msg));
            } else if (type === 'tutorialend') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(TutorialEnd.cons_pos(ccp(x, y)));
            } else if (type === 'progressdisp') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const is_lab = streq(j_object.label, 'lab');
                map.game_objects.push(FreeRunProgressDisplay.cons_pt(ccp(x, y), is_lab));
            } else if (type === 'labfill') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const width = getflt(j_object, 'width');
                const hei = getflt(j_object, 'height');
                map.game_objects.push(LabFill.cons_x(x, y, width, hei, g));
            } else if (type === 'itemgen') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(ItemGen.cons_pt(ccp(x, y)));
            } else if (type === 'handrail') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const x2 = getflt(j_object, 'x2');
                const y2 = getflt(j_object, 'y2');
                map.game_objects.push(LabHandRail.cons_pt1(ccp(x, y), ccp(x2, y2)));
            } else if (type === 'subbossloader') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(SubBossLoader.cons_pt(ccp(x, y)));
            } else if (type === 'cannon') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const dir_obj = j_object.dir;
                const dir_x = getflt(dir_obj, 'x');
                const dir_y = getflt(dir_obj, 'y');
                map.game_objects.push(Cannon.cons_pt(ccp(x, y), ccp(dir_x, dir_y)));
            } else if (type === 'cannonmovetrack') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const x2 = getflt(j_object, 'x2');
                const y2 = getflt(j_object, 'y2');
                map.game_objects.push(CannonMoveTrack.cons_pt1(ccp(x, y), ccp(x2, y2)));
            } else if (type === 'cannonrotationpoint') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const x2 = getflt(j_object, 'x2');
                const y2 = getflt(j_object, 'y2');
                map.game_objects.push(CannonRotationPoint.cons_pt1(ccp(x, y), ccp(x2, y2)));
            } else if (type === 'robotbossloader') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(RobotBossLoader.cons_pt(ccp(x, y)));
            } else if (streq(type, 'coin')) {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(Coin.cons_pt(ccp(x, y)));
            }

            if (cur_mode === MapLoaderMode_AUTO) {
                if (type === 'treat') {
                    const x = getflt(j_object, 'x');
                    const y = getflt(j_object, 'y');
                    map.game_objects.push(OneUpObject.cons_pt(ccp(x, y)));
                } else if (type === '1upobject') {
                    const x = getflt(j_object, 'x');
                    const y = getflt(j_object, 'y');
                    const rtv = OneUpObject.cons_pt(ccp(x, y));
                    if (getbool(j_object, 'cond')) {
                        rtv.set_only_appear_if_below_threshold();
                    }
                    map.game_objects.push(rtv);
                } else if (type === 'checkpoint') {
                    const x = getflt(j_object, 'x');
                    const y = getflt(j_object, 'y');
                    const rtv = CheckPoint.cons_x(x, y);
                    if (getbool(j_object, 'filler')) {
                        rtv.set_show_filler_progress();
                    }
                    map.game_objects.push(rtv);
                }
            } else if (cur_mode === MapLoaderMode_CHALLENGE) {
                if (type === 'game_end') {
                    const x = getflt(j_object, 'x');
                    const y = getflt(j_object, 'y');
                    map.game_objects.push(ChallengeEnd.cons_pt(ccp(x, y)));
                } else if (type === 'treat') {
                    const x = getflt(j_object, 'x');
                    const y = getflt(j_object, 'y');
                    map.game_objects.push(TreatPickup.cons_pt(ccp(x, y)));
                } else if (type === 'checkpoint') {
                    if (streq('force', j_object.label)) {
                        const x = getflt(j_object, 'x');
                        const y = getflt(j_object, 'y');
                        map.game_objects.push(CheckPoint.cons_x(x, y));
                    }
                }
            }

            if (map.game_objects.length === cur_size) {
                // Only warn for truly unknown types (ignored types like game_end in AUTO or non-force checkpoint in CHALLENGE are expected)
                if (type !== 'game_end' && type !== 'checkpoint' && type !== '1upobject' && type !== 'labexit') {
                    console.warn(`MapLoader: unhandled object type '${type}' in '${map_file_name}'`);
                }
            }
        }

        return map;
    }

    static load_capegame_map(map_file_name) {
        const j_map_data = MapLoader.get_jsondict(map_file_name);
        const map = new GameMap();
        map.game_objects = [];
        map.n_islands = null;

        if (!j_map_data) {
            console.error(`MapLoader.load_capegame_map: missing map data for '${map_file_name}'`);
            return map;
        }

        const objects_array = j_map_data.objects || [];
        for (let i = 0; i < objects_array.length; i++) {
            const j_object = objects_array[i];
            const type = j_object.type;

            if (type === 'dogbone') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(CapeGameBone.cons_pt(ccp(x, y)));
            } else if (type === 'spikevine') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                const x2 = getflt(j_object, 'x2');
                const y2 = getflt(j_object, 'y2');
                map.game_objects.push(CapeGameSpikeVine.cons_pt1(ccp(x, y), ccp(x2, y2)));
            } else if (type === 'tutorial') {
                const x = getflt(j_object, 'x');
                map.game_objects.push(CapeTutorialLauncher.cons_x(x));
            } else if (type === 'game_end') {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                map.game_objects.push(CapeGameEnd.cons_pt(ccp(x, y)));
            } else if (streq(type, 'treat')) {
                const x = getflt(j_object, 'x');
                const y = getflt(j_object, 'y');
                if (cur_mode === MapLoaderMode_CHALLENGE) {
                    map.game_objects.push(CapeGameTreatObject.cons_pt(ccp(x, y)));
                } else {
                    map.game_objects.push(CapeGameOneUpObject.cons_pt(ccp(x, y)));
                }
            }
        }

        return map;
    }
}
