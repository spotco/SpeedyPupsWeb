import { streq } from '../../util/Common.js';
import { BGMode_LAB } from '../../user/FreeRunStartAtManager.js';
import {
    AutoLevelState,
    AutoLevelStateMode_FREERUN_START,
    AutoLevelStateMode_FREERUN_PROGRESS_TO_SET,
    AutoLevelStateMode_FREERUN_PROGRESS_TO_LAB,
    AutoLevelStateMode_WORLD1_TUTORIAL,
    AutoLevelStateMode_WORLD1_LAB_TUTORIAL,
    AutoLevelStateMode_SET,
    AutoLevelStateMode_SET_OVER_CAPEGAME,
    AutoLevelStateMode_FILLER,
    AutoLevelStateMode_LABINTRO,
    AutoLevelStateMode_LABEXIT,
    AutoLevelStateMode_LAB,
    AutoLevelStateMode_BOSS1_ENTER,
    AutoLevelStateMode_BOSS1,
    L_AUTOSTART,
    L_FREERUN_PROGRESS_WORLD,
    L_FREERUN_PROGRESS_TO_LAB,
    L_WORLD1_EASY,
    L_FILLER,
    L_CAPEGAME_LAUNCHER,
    L_LABINTRO,
    L_LAB_1,
    L_BOSS1START,
    L_BOSS1AREA,
    L_LABEXIT,
    LEVELS_IN_SET,
    SETS_BETWEEN_LABS,
    LEVELS_IN_LAB_SET,
    pick_random,
} from './AutoLevelState.js';

export function get_level_world1(s) {
    if (s.mode === AutoLevelStateMode_FREERUN_START) {
        if (s.startat.tutorial) {
            s.mode = AutoLevelStateMode_WORLD1_TUTORIAL;
            s.tutorial_ct = 0;
        } else if (s.startat.bg_start === BGMode_LAB) {
            s.mode = AutoLevelStateMode_FREERUN_PROGRESS_TO_LAB;
        } else {
            s.mode = AutoLevelStateMode_FREERUN_PROGRESS_TO_SET;
        }
        return pick_random(Object.keys(s.levelsets[L_AUTOSTART]));
    } else if (s.mode === AutoLevelStateMode_WORLD1_TUTORIAL) {
        const tar = s.tutorial_levels[s.tutorial_ct];
        s.tutorial_ct++;
        if (s.tutorial_ct >= s.tutorial_levels.length) {
            s.mode = AutoLevelStateMode_FREERUN_PROGRESS_TO_SET;
        }
        return tar;
    } else if (s.mode === AutoLevelStateMode_FREERUN_PROGRESS_TO_SET) {
        s.mode = AutoLevelStateMode_SET;
        s.cur_set = L_WORLD1_EASY;
        s.recently_picked_sets.push(L_WORLD1_EASY);
        s.cur_set_completed_levels = 0;
        s.sets_completed = 0;
        return pick_random(Object.keys(s.levelsets[L_FREERUN_PROGRESS_WORLD]));
    } else if (s.mode === AutoLevelStateMode_SET) {
        s.cur_set_completed_levels++;
        if (s.cur_set_completed_levels >= LEVELS_IN_SET) {
            s.mode = AutoLevelStateMode_FILLER;
            AutoLevelState.set_filler_progress(s.sets_completed);
            s.sets_completed++;
        }
        return s.setgen.get_from_bucket(s.cur_set);
    } else if (s.mode === AutoLevelStateMode_FILLER) {
        if (s.sets_completed < SETS_BETWEEN_LABS) {
            s.conditional_go_to_coin_level_or_mode(AutoLevelStateMode_SET);
            s.cur_set = s.pick_set(s.startat.world_num);
            s.cur_set_completed_levels = 0;
        } else {
            s.conditional_go_to_coin_level_or_mode(AutoLevelStateMode_SET_OVER_CAPEGAME);
            s.tutorial_ct = 0;
        }
        return s.fillersetgen.get_from_bucket(L_FILLER);
    } else if (s.mode === AutoLevelStateMode_SET_OVER_CAPEGAME) {
        s.mode = AutoLevelStateMode_WORLD1_LAB_TUTORIAL;
        return pick_random(Object.keys(s.levelsets[L_CAPEGAME_LAUNCHER]));
    } else if (s.mode === AutoLevelStateMode_WORLD1_LAB_TUTORIAL) {
        const tar = s.lab_tutorial_levels[s.tutorial_ct];
        s.tutorial_ct++;
        if (s.tutorial_ct >= s.lab_tutorial_levels.length) {
            s.mode = AutoLevelStateMode_FREERUN_PROGRESS_TO_LAB;
        }
        return tar;
    } else if (s.mode === AutoLevelStateMode_FREERUN_PROGRESS_TO_LAB) {
        s.mode = AutoLevelStateMode_LABINTRO;
        return pick_random(Object.keys(s.levelsets[L_FREERUN_PROGRESS_TO_LAB]));
    } else if (s.mode === AutoLevelStateMode_LABINTRO) {
        if (AutoLevelState.get_immediate_boss()) {
            s.mode = AutoLevelStateMode_BOSS1_ENTER;
        } else {
            s.mode = AutoLevelStateMode_LAB;
        }
        s.cur_set_completed_levels = 0;
        return pick_random(Object.keys(s.levelsets[L_LABINTRO]));
    } else if (s.mode === AutoLevelStateMode_LAB) {
        let rtv = '';
        let tries = 0;
        do {
            rtv = s.labsetgen.get_from_bucket(L_LAB_1);
            tries++;
        } while (s.cur_set_completed_levels === 0 && streq(rtv, 'lab_rocketarmy') && tries < 20);

        s.cur_set_completed_levels++;
        if (s.cur_set_completed_levels >= LEVELS_IN_LAB_SET) {
            s.mode = AutoLevelStateMode_BOSS1_ENTER;
        }
        return rtv;
    } else if (s.mode === AutoLevelStateMode_BOSS1_ENTER) {
        return pick_random(Object.keys(s.levelsets[L_BOSS1START]));
    } else if (s.mode === AutoLevelStateMode_BOSS1) {
        return pick_random(Object.keys(s.levelsets[L_BOSS1AREA]));
    } else if (s.mode === AutoLevelStateMode_LABEXIT) {
        return pick_random(Object.keys(s.levelsets[L_LABEXIT]));
    } else {
        console.warn('GET_LEVEL_WORLD1 ERROR');
        return '';
    }
}
