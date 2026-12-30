import {
    GEventDispatcher,
    GEventType_BOSS1_ACTIVATE,
    GEventType_BOSS1_DEFEATED,
    GEventType_BOSS2_ACTIVATE,
    GEventType_BOSS2_DEFEATED,
    GEventType_BOSS3_ACTIVATE,
    GEventType_BEGIN_BOSS_CAPE_GAME,
    GEventType_BOSS3_DEFEATED,
} from '../../util/GEventDispatcher.js';
import { AutoLevelState } from './AutoLevelState.js';
import { AutoLevel } from './AutoLevel.js';

export const BossRushState_Start = 0;
export const BossRushState_Boss1Start = 1;
export const BossRushState_Boss1Battle = 2;
export const BossRushState_Boss2Start = 3;
export const BossRushState_Boss2Battle = 4;
export const BossRushState_Boss3Start = 5;
export const BossRushState_Boss3Battle = 6;
export const BossRushState_Boss4Battle = 7;
export const BossRushState_End = 8;

export class BossRushAutoLevelState extends AutoLevelState {
    static cons() {
        return new BossRushAutoLevelState();
    }

    constructor() {
        super();
        this.cur_state = BossRushState_Start;
    }

    get_display_count() {
        if (
            this.cur_state === BossRushState_Start ||
            this.cur_state === BossRushState_Boss1Start ||
            this.cur_state === BossRushState_Boss1Battle
        ) {
            return 0;
        } else if (
            this.cur_state === BossRushState_Boss2Start ||
            this.cur_state === BossRushState_Boss2Battle
        ) {
            return 1;
        } else if (
            this.cur_state === BossRushState_Boss3Start ||
            this.cur_state === BossRushState_Boss3Battle
        ) {
            return 2;
        } else if (this.cur_state === BossRushState_Boss4Battle) {
            return 3;
        } else {
            return 4;
        }
    }

    dispatch_event(e) {
        if (e.type === GEventType_BOSS1_ACTIVATE) {
            this.cur_state = BossRushState_Boss1Battle;
        } else if (e.type === GEventType_BOSS1_DEFEATED) {
            this.cur_state = BossRushState_Boss2Start;
        } else if (e.type === GEventType_BOSS2_ACTIVATE) {
            this.cur_state = BossRushState_Boss2Battle;
        } else if (e.type === GEventType_BOSS2_DEFEATED) {
            this.cur_state = BossRushState_Boss3Start;
        } else if (e.type === GEventType_BOSS3_ACTIVATE) {
            this.cur_state = BossRushState_Boss3Battle;
        } else if (e.type === GEventType_BEGIN_BOSS_CAPE_GAME) {
            this.cur_state = BossRushState_Boss4Battle;
        } else if (e.type === GEventType_BOSS3_DEFEATED) {
            this.cur_state = BossRushState_End;
        }
    }

    reset() {
        this.cur_state = BossRushState_Boss1Start;
    }

    get_level() {
        if (this.cur_state === BossRushState_Start) {
            this.cur_state = BossRushState_Boss1Start;
            return 'labintro_entrance';
        } else if (this.cur_state === BossRushState_Boss1Start) {
            return 'boss1_start';
        } else if (this.cur_state === BossRushState_Boss1Battle) {
            return 'boss1_area';
        } else if (this.cur_state === BossRushState_Boss2Start) {
            return 'boss2_start';
        } else if (this.cur_state === BossRushState_Boss2Battle) {
            return 'boss2_area';
        } else if (this.cur_state === BossRushState_Boss3Start) {
            return 'boss3_start';
        } else if (this.cur_state === BossRushState_Boss3Battle) {
            return 'boss3_area';
        } else {
            return '';
        }
    }
}

export class BossRushAutoLevel extends AutoLevel {
    static cons_with_glayer(glayer) {
        const a = BossRushAutoLevel.node();
        a.cons_with_glayer(glayer);
        GEventDispatcher.add_listener(a);
        return a;
    }

    cons_with_glayer(glayer) {
        this.cur_state = BossRushAutoLevelState.cons();
        this.tglayer = glayer;

        this.map_sections = [];
        this.stored = [];
        this.queued_sections = [];
        this.has_pos_initial = false;
        this.load_into_queue(this.cur_state.get_level());
    }

    get_display_count() {
        return this.cur_state.get_display_count();
    }

    reset() {
        this.cur_state.reset();
        super.reset();
    }

    dispatch_event(e) {
        this.cur_state.dispatch_event(e);
        super.dispatch_event(e);
    }
}
