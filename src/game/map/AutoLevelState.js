import { int_random, streq } from '../../util/Common.js';
import { WeightedSorter } from '../../util/WeightedSorter.js';
import { WorldNum_1, WorldNum_2, WorldNum_3, BGMode_NORMAL } from '../../user/FreeRunStartAtManager.js';
import { DailyLoginPrizeManager } from '../../user/DailyLoginPrizeManager.js';
import { get_level_world1 } from './AutoLevelState_World1.js';
import { get_level_world2 } from './AutoLevelState_World2.js';
import { get_level_world3 } from './AutoLevelState_World3.js';

export const L_TUTORIAL = 'levelset_tutorial';
export const L_LAB_TUTORIAL = 'levelset_lab_tutorial';
export const L_CAPEGAME_LAUNCHER = 'levelset_capegame_launcher';

export const L_FILLER = 'levelset_filler';

export const L_WORLD1_CLASSIC = 'levelset_world1_classic';
export const L_WORLD1_EASY = 'levelset_world1_easy';
export const L_WORLD1_JUMPPAD = 'levelset_world1_jumppad';

export const L_WORLD2_SWINGVINE = 'levelset_world2_swingvine';
export const L_WORLD2_JUMPPAD = 'levelset_world2_jumppad';
export const L_WORLD2_HARD = 'levelset_world2_hard';

export const L_WORLD3_CANNON = 'levelset_world3_cannon';
export const L_WORLD3_SWINGVINE = 'levelset_world3_swingvine';
export const L_WORLD3_HARD = 'levelset_world3_hard';

export const L_FREERUN_PROGRESS_WORLD = 'levelset_freerun_progress_world';
export const L_FREERUN_PROGRESS_TO_LAB = 'levelset_freerunprogress_to_lab';

export const L_BOSS1START = 'levelset_boss1start';
export const L_BOSS1AREA = 'levelset_boss1area';
export const L_AUTOSTART = 'levelset_autostart';

export const L_BOSS2START = 'levelset_boss2start';
export const L_BOSS2AREA = 'levelset_boss2area';

export const L_BOSS3START = 'levelset_boss3start';
export const L_BOSS3AREA = 'levelset_boss3area';

export const L_LABINTRO = 'levelset_labintro';
export const L_LABEXIT = 'levelset_labexit';

export const L_LAB_1 = 'levelset_lab_1';
export const L_LAB_2 = 'levelset_lab_2';
export const L_LAB_3 = 'levelset_lab_3';

export const L_COIN = 'levelset_coin';

export const SETS_BETWEEN_LABS = 3;
export const LEVELS_IN_LAB_SET = 3;
export const LEVELS_IN_SET = 3;

export const AutoLevelStateMode_FREERUN_START = 0;
export const AutoLevelStateMode_FREERUN_PROGRESS_TO_SET = 1;
export const AutoLevelStateMode_FREERUN_PROGRESS_TO_LAB = 2;
export const AutoLevelStateMode_WORLD1_TUTORIAL = 3;
export const AutoLevelStateMode_WORLD2_TUTORIAL = 4;
export const AutoLevelStateMode_WORLD3_TUTORIAL = 5;
export const AutoLevelStateMode_WORLD1_LAB_TUTORIAL = 6;
export const AutoLevelStateMode_SET = 7;
export const AutoLevelStateMode_SET_OVER_CAPEGAME = 8;
export const AutoLevelStateMode_FILLER = 9;
export const AutoLevelStateMode_LABINTRO = 10;
export const AutoLevelStateMode_LABEXIT = 11;
export const AutoLevelStateMode_LAB = 12;
export const AutoLevelStateMode_BOSS1_ENTER = 13;
export const AutoLevelStateMode_BOSS2_ENTER = 14;
export const AutoLevelStateMode_BOSS3_ENTER = 15;
export const AutoLevelStateMode_BOSS1 = 16;
export const AutoLevelStateMode_BOSS2 = 17;
export const AutoLevelStateMode_BOSS3 = 18;
export const AutoLevelState_COIN = 19;

export const AutoLevelStateMode = {
    FREERUN_START: AutoLevelStateMode_FREERUN_START,
    FREERUN_PROGRESS_TO_SET: AutoLevelStateMode_FREERUN_PROGRESS_TO_SET,
    FREERUN_PROGRESS_TO_LAB: AutoLevelStateMode_FREERUN_PROGRESS_TO_LAB,
    WORLD1_TUTORIAL: AutoLevelStateMode_WORLD1_TUTORIAL,
    WORLD2_TUTORIAL: AutoLevelStateMode_WORLD2_TUTORIAL,
    WORLD3_TUTORIAL: AutoLevelStateMode_WORLD3_TUTORIAL,
    WORLD1_LAB_TUTORIAL: AutoLevelStateMode_WORLD1_LAB_TUTORIAL,
    SET: AutoLevelStateMode_SET,
    SET_OVER_CAPEGAME: AutoLevelStateMode_SET_OVER_CAPEGAME,
    FILLER: AutoLevelStateMode_FILLER,
    LABINTRO: AutoLevelStateMode_LABINTRO,
    LABEXIT: AutoLevelStateMode_LABEXIT,
    LAB: AutoLevelStateMode_LAB,
    BOSS1_ENTER: AutoLevelStateMode_BOSS1_ENTER,
    BOSS2_ENTER: AutoLevelStateMode_BOSS2_ENTER,
    BOSS3_ENTER: AutoLevelStateMode_BOSS3_ENTER,
    BOSS1: AutoLevelStateMode_BOSS1,
    BOSS2: AutoLevelStateMode_BOSS2,
    BOSS3: AutoLevelStateMode_BOSS3,
    COIN: AutoLevelState_COIN,
};

let FILLER_PROGRESS = 1;
let _immediateBossGetter = () => false;

export function pick_random(arr) {
    if (!arr || arr.length === 0) return '';
    return arr[int_random(0, arr.length)];
}

export class AutoLevelState {
    static set_immediate_boss_getter(fn) {
        if (typeof fn === 'function') {
            _immediateBossGetter = fn;
        }
    }

    static get_immediate_boss() {
        return Boolean(_immediateBossGetter());
    }

    static set_filler_progress(fillerprogress) {
        FILLER_PROGRESS = fillerprogress;
    }

    static get_filler_progress() {
        return FILLER_PROGRESS;
    }

    static get_all_levels() {
        const state = AutoLevelState.cons_startat({
            world_num: WorldNum_1,
            bg_start: BGMode_NORMAL,
            tutorial: false,
        });
        return state.get_all_levels();
    }

    static cons_startat(startat) {
        return new AutoLevelState().init_startat(startat);
    }

    constructor() {
        this.mode = AutoLevelStateMode_FREERUN_START;
        this.cur_set = '';
        this.startat = { world_num: WorldNum_1, bg_start: BGMode_NORMAL, tutorial: false };

        this.tutorial_ct = 0;
        this.sets_completed = 0;
        this.cur_set_completed_levels = 0;

        this.recently_picked_sets = [];
        this.setgen = null;
        this.fillersetgen = null;
        this.labsetgen = null;

        this.levelsets = {};
        this.tutorial_levels = [];
        this.lab_tutorial_levels = [];
        this.world2_tutorial_levels = [];
        this.world3_tutorial_levels = [];

        this._coin_goto_mode = AutoLevelStateMode_SET;
    }

    to_boss_mode() {
        if (this.startat.world_num === WorldNum_1) {
            this.mode = AutoLevelStateMode_BOSS1;
        } else if (this.startat.world_num === WorldNum_2) {
            this.mode = AutoLevelStateMode_BOSS2;
        } else if (this.startat.world_num === WorldNum_3) {
            this.mode = AutoLevelStateMode_BOSS3;
        }
    }

    to_labexit_mode() {
        this.mode = AutoLevelStateMode_LABEXIT;
    }

    cons_level_defs() {
        this.tutorial_levels = [
            'tutorial2_jumpwater',
            'tutorial2_doublejumphover',
            'tutorial_sanicloop',
            'tutorial2_swipeget',
            'tutorial_breakrocks',
            'tutorial_upsidebounce',
            'capegame_launcher',
        ];

        this.lab_tutorial_levels = [
            'labintro_tutorialbop',
            'labintro_tutoriallauncher',
        ];

        this.world2_tutorial_levels = ['tutorial_swingvine'];
        this.world3_tutorial_levels = ['tutorial_cannons'];

        this.levelsets = {
            [L_FILLER]: {
                filler_sanicloop: 1,
                filler_curvedesc: 1,
                filler_islandjump: 1,
                filler_rollinghills: 1,
                filler_directdrop: 1,
                filler_steepdec: 1,
                filler_genome: 1,
                filler_manyopt: 1,
                filler_cuhrazyloop: 1,
                filler_chickennuggets: 1,
                filler_skippingstones: 1,
                filler_godog: 1,
                filler_goslow: 1,
            },
            [L_WORLD1_CLASSIC]: {
                classic_trickytreas: 1,
                classic_bridgenbwall: 1,
                classic_cavewbwall: 1,
                classic_huegcave: 1,
                classic_tomslvl1: 1,
                classic_nubcave: 1,
                classic_doublehelix: 1,
            },
            [L_WORLD1_EASY]: {
                easy_puddles: 1,
                easy_world1: 1,
                easy_gottagofast: 1,
                easy_curvywater: 1,
                easy_simplespikes: 1,
                easy_curvybreak: 1,
                easy_breakdetail: 1,
            },
            [L_WORLD1_JUMPPAD]: {
                jumppad_bigjump: 1,
                jumppad_crazyloop: 1,
                jumppad_hiddenislands: 1,
                jumppad_launch: 1,
            },
            [L_WORLD2_SWINGVINE]: {
                swingvine_swingintro: 1,
                swingvine_dodgespike: 1,
                swingvine_swingbreak: 1,
                swingvine_datbounce: 1,
                swingvine_someswings: 1,
                swingvine_hillvine: 1,
                swingvine_kingofswing: 1,
            },
            [L_WORLD2_JUMPPAD]: {
                jumppad_jumpgap: 1,
                jumppad_jumpislands: 1,
                jumppad_lotsobwalls: 1,
                jumppad_spikeceil: 1,
                classic_trickytreas: 1,
            },
            [L_WORLD2_HARD]: {
                classic_smgislands: 1,
                classic_manyoptredux: 1,
                classic_twopath: 1,
                swingvine_bounswindodg: 1,
                swingvine_morecave: 1,
            },
            [L_WORLD3_CANNON]: {
                cannon_cannonsandrobots: 1,
                cannon_cannoncave: 1,
                cannon_jetpackthorns: 1,
                cannon_jumprobotbounce: 1,
                cannon_clockwork: 1,
            },
            [L_WORLD3_SWINGVINE]: {
                swingvine_bounswindodg: 1,
                swingvine_awesome: 1,
                swingvine_morecave: 1,
                swingvine_totalmix: 1,
                classic_huegcave: 1,
            },
            [L_WORLD3_HARD]: {
                classic_manyoptredux: 1,
                hard_compilation: 1,
                hard_sliptwist: 1,
                hard_easypowerup: 1,
                classic_trickytreas: 1,
            },
            [L_LAB_1]: {
                lab_basicmix: 1,
                lab_minionwalls: 1,
                lab_towerfall: 1,
                lab_easyloops: 1,
                lab_rocketarmy: 1,
            },
            [L_LAB_2]: {
                lab_tube: 1,
                lab_ezshiz: 1,
                lab_ezrocketshz: 1,
                lab_clusterphobia: 1,
                lab_swingers: 1,
                lab_alladat: 1,
                lab_muhfiller: 1,
            },
            [L_LAB_3]: {
                lab_rocketfever: 1,
                lab_bounceycannon: 1,
                lab_cage_cannons: 1,
                lab_minionwallshard: 1,
                lab_rocketarmyhard: 1,
            },
            [L_COIN]: {
                coin_freecoin: 1,
            },
            [L_AUTOSTART]: {
                autolevel_start2: 1,
            },
            [L_FREERUN_PROGRESS_WORLD]: {
                freerun_progress: 1,
            },
            [L_FREERUN_PROGRESS_TO_LAB]: {
                freerun_progress_to_lab: 1,
            },
            [L_BOSS1START]: {
                boss1_start: 1,
            },
            [L_BOSS1AREA]: {
                boss1_area: 1,
            },
            [L_BOSS2START]: {
                boss2_start: 1,
            },
            [L_BOSS2AREA]: {
                boss2_area: 1,
            },
            [L_BOSS3START]: {
                boss3_start: 1,
            },
            [L_BOSS3AREA]: {
                boss3_area: 1,
            },
            [L_LABINTRO]: {
                labintro_entrance: 1,
            },
            [L_LABEXIT]: {
                labintro_labexit: 1,
            },
            [L_CAPEGAME_LAUNCHER]: {
                capegame_launcher: 1,
            },
        };
    }

    get_all_levels() {
        const lvls = new Set();
        const setNames = Object.keys(this.levelsets);
        for (let i = 0; i < setNames.length; i++) {
            const keys = Object.keys(this.levelsets[setNames[i]]);
            for (let j = 0; j < keys.length; j++) {
                lvls.add(keys[j]);
            }
        }
        for (const arr of [
            this.tutorial_levels,
            this.lab_tutorial_levels,
            this.world2_tutorial_levels,
            this.world3_tutorial_levels,
        ]) {
            for (let i = 0; i < arr.length; i++) {
                lvls.add(arr[i]);
            }
        }
        return Array.from(lvls);
    }

    init_startat(_startat) {
        this.cons_level_defs();
        this.startat = _startat || { world_num: WorldNum_1, bg_start: BGMode_NORMAL, tutorial: false };
        this.mode = AutoLevelStateMode_FREERUN_START;
        this.sets_completed = 0;
        this.cur_set_completed_levels = 0;

        this.setgen = WeightedSorter.cons_vals(this.levelsets, [
            L_WORLD1_EASY,
            L_WORLD1_JUMPPAD,
            L_WORLD1_CLASSIC,
            L_WORLD2_SWINGVINE,
            L_WORLD2_JUMPPAD,
            L_WORLD2_HARD,
            L_WORLD3_CANNON,
            L_WORLD3_SWINGVINE,
            L_WORLD3_HARD,
        ]);
        this.fillersetgen = WeightedSorter.cons_vals(this.levelsets, [L_FILLER]);
        this.labsetgen = WeightedSorter.cons_vals(this.levelsets, [L_LAB_1, L_LAB_2, L_LAB_3]);

        this.recently_picked_sets = [];
        return this;
    }

    pick_set(worldnum) {
        let available;
        if (worldnum === WorldNum_1) {
            available = [L_WORLD1_EASY, L_WORLD1_JUMPPAD, L_WORLD1_CLASSIC];
        } else if (worldnum === WorldNum_2) {
            available = [L_WORLD2_SWINGVINE, L_WORLD2_JUMPPAD, L_WORLD2_HARD];
        } else if (worldnum === WorldNum_3) {
            available = [L_WORLD3_CANNON, L_WORLD3_SWINGVINE, L_WORLD3_HARD];
        } else {
            available = [L_WORLD1_EASY];
            console.warn('AutoLevelState.pick_set error:', worldnum);
        }

        let usem = available.filter((s) => !this.recently_picked_sets.includes(s));
        if (usem.length === 0) {
            this.recently_picked_sets.length = 0;
            usem = available;
        }

        const tar = pick_random(usem);
        this.recently_picked_sets.push(tar);
        return tar;
    }

    get_level_world1() {
        return get_level_world1(this);
    }

    get_level_world2() {
        return get_level_world2(this);
    }

    get_level_world3() {
        return get_level_world3(this);
    }

    get_level() {
        if (this.mode === AutoLevelState_COIN) {
            this.mode = this._coin_goto_mode;
            DailyLoginPrizeManager.increment_coins_spawned_today();
            return pick_random(Object.keys(this.levelsets[L_COIN]));
        } else if (this.startat.world_num === WorldNum_1) {
            return this.get_level_world1();
        } else if (this.startat.world_num === WorldNum_2) {
            return this.get_level_world2();
        } else if (this.startat.world_num === WorldNum_3) {
            return this.get_level_world3();
        } else {
            console.warn('AutoLevelState: pick set world error');
            return pick_random(Object.keys(this.levelsets[L_AUTOSTART]));
        }
    }

    conditional_go_to_coin_level_or_mode(_mode) {
        if (DailyLoginPrizeManager.conditional_do_coin_level()) {
            this._coin_goto_mode = _mode;
            this.mode = AutoLevelState_COIN;
        } else {
            this.mode = _mode;
        }
    }
}

export { streq };
