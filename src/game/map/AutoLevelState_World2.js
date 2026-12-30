import { BGMode_LAB } from '../../user/FreeRunStartAtManager.js';
import {
    AutoLevelState,
    AutoLevelStateMode_FREERUN_START,
    AutoLevelStateMode_FREERUN_PROGRESS_TO_SET,
    AutoLevelStateMode_FREERUN_PROGRESS_TO_LAB,
    AutoLevelStateMode_WORLD2_TUTORIAL,
    AutoLevelStateMode_SET,
    AutoLevelStateMode_SET_OVER_CAPEGAME,
    AutoLevelStateMode_FILLER,
    AutoLevelStateMode_LABINTRO,
    AutoLevelStateMode_LABEXIT,
    AutoLevelStateMode_LAB,
    AutoLevelStateMode_BOSS2_ENTER,
    AutoLevelStateMode_BOSS2,
    L_AUTOSTART,
    L_FREERUN_PROGRESS_WORLD,
    L_FREERUN_PROGRESS_TO_LAB,
    L_WORLD2_SWINGVINE,
    L_FILLER,
    L_CAPEGAME_LAUNCHER,
    L_LABINTRO,
    L_LAB_2,
    L_BOSS2START,
    L_BOSS2AREA,
    L_LABEXIT,
    LEVELS_IN_SET,
    SETS_BETWEEN_LABS,
    LEVELS_IN_LAB_SET,
    pick_random,
} from './AutoLevelState.js';

export function get_level_world2(s) {
    if (s.mode === AutoLevelStateMode_FREERUN_START) {
        if (s.startat.bg_start === BGMode_LAB) {
            s.mode = AutoLevelStateMode_FREERUN_PROGRESS_TO_LAB;
        } else {
            s.mode = AutoLevelStateMode_FREERUN_PROGRESS_TO_SET;
        }
        return pick_random(Object.keys(s.levelsets[L_AUTOSTART]));
    } else if (s.mode === AutoLevelStateMode_FREERUN_PROGRESS_TO_SET) {
        s.mode = AutoLevelStateMode_WORLD2_TUTORIAL;
        return pick_random(Object.keys(s.levelsets[L_FREERUN_PROGRESS_WORLD]));
    } else if (s.mode === AutoLevelStateMode_WORLD2_TUTORIAL) {
        s.mode = AutoLevelStateMode_SET;
        s.cur_set = L_WORLD2_SWINGVINE;
        s.recently_picked_sets.push(L_WORLD2_SWINGVINE);
        s.cur_set_completed_levels = 0;
        s.sets_completed = 0;
        return pick_random(s.world2_tutorial_levels);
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
        s.mode = AutoLevelStateMode_FREERUN_PROGRESS_TO_LAB;
        return pick_random(Object.keys(s.levelsets[L_CAPEGAME_LAUNCHER]));
    } else if (s.mode === AutoLevelStateMode_FREERUN_PROGRESS_TO_LAB) {
        s.mode = AutoLevelStateMode_LABINTRO;
        return pick_random(Object.keys(s.levelsets[L_FREERUN_PROGRESS_TO_LAB]));
    } else if (s.mode === AutoLevelStateMode_LABINTRO) {
        if (AutoLevelState.get_immediate_boss()) {
            s.mode = AutoLevelStateMode_BOSS2_ENTER;
        } else {
            s.mode = AutoLevelStateMode_LAB;
        }
        s.cur_set_completed_levels = 0;
        return pick_random(Object.keys(s.levelsets[L_LABINTRO]));
    } else if (s.mode === AutoLevelStateMode_LAB) {
        s.cur_set_completed_levels++;
        if (s.cur_set_completed_levels >= LEVELS_IN_LAB_SET) {
            s.mode = AutoLevelStateMode_BOSS2_ENTER;
        }
        return s.labsetgen.get_from_bucket(L_LAB_2);
    } else if (s.mode === AutoLevelStateMode_BOSS2_ENTER) {
        return pick_random(Object.keys(s.levelsets[L_BOSS2START]));
    } else if (s.mode === AutoLevelStateMode_BOSS2) {
        return pick_random(Object.keys(s.levelsets[L_BOSS2AREA]));
    } else if (s.mode === AutoLevelStateMode_LABEXIT) {
        return pick_random(Object.keys(s.levelsets[L_LABEXIT]));
    } else {
        console.warn('GET_LEVEL_WORLD2 ERROR');
        return '';
    }
}
