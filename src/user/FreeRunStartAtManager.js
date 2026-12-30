import { TexRect } from '../util/Common.js';
import { DataStore } from '../util/DataStore.js';
import { Resource, TEX_FREERUNSTARTICONS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';

export const FreeRunStartAt_ERRVAL = -1;
export const FreeRunStartAt_TUTORIAL = 0;
export const FreeRunStartAt_WORLD1 = 1;
export const FreeRunStartAt_LAB1 = 2;
export const FreeRunStartAt_WORLD2 = 3;
export const FreeRunStartAt_LAB2 = 4;
export const FreeRunStartAt_WORLD3 = 5;
export const FreeRunStartAt_LAB3 = 6;

export const FreeRunStartAt = {
    ERRVAL: FreeRunStartAt_ERRVAL,
    TUTORIAL: FreeRunStartAt_TUTORIAL,
    WORLD1: FreeRunStartAt_WORLD1,
    LAB1: FreeRunStartAt_LAB1,
    WORLD2: FreeRunStartAt_WORLD2,
    LAB2: FreeRunStartAt_LAB2,
    WORLD3: FreeRunStartAt_WORLD3,
    LAB3: FreeRunStartAt_LAB3
};

export const BGMode_NORMAL = 0;
export const BGMode_LAB = 1;

export const BGMode = {
    NORMAL: BGMode_NORMAL,
    LAB: BGMode_LAB
};

export const WorldNum_1 = 1;
export const WorldNum_2 = 2;
export const WorldNum_3 = 3;

export const WorldNum = {
    W1: WorldNum_1,
    W2: WorldNum_2,
    W3: WorldNum_3
};

const STARTING_LOC_KEY = 'STARTING_AT';

export class FreeRunStartAtManager {
    static get_starting_loc() {
        return DataStore.get_int_for_key(STARTING_LOC_KEY);
    }

    static set_starting_loc(loc) {
        DataStore.set_key_int(STARTING_LOC_KEY, loc);
    }

    static string_for_loc(loc) {
        return `START_AT_${loc}`;
    }

    static get_can_start_at(loc) {
        if (loc === FreeRunStartAt_TUTORIAL) {
            return true;
        }
        return Boolean(DataStore.get_int_for_key(FreeRunStartAtManager.string_for_loc(loc)));
    }

    static set_can_start_at(loc) {
        DataStore.set_key_int(FreeRunStartAtManager.string_for_loc(loc), 1);
    }

    static get_icon_for_loc(loc) {
        const tex = Resource.get_tex(TEX_FREERUNSTARTICONS);
        let idname = null;
        if (loc === FreeRunStartAt_TUTORIAL) {
            idname = 'icon_tutorial';
        } else if (loc === FreeRunStartAt_WORLD1) {
            idname = 'icon_world1';
        } else if (loc === FreeRunStartAt_LAB1) {
            idname = 'icon_lab1';
        } else if (loc === FreeRunStartAt_WORLD2) {
            idname = 'icon_world2';
        } else if (loc === FreeRunStartAt_LAB2) {
            idname = 'icon_lab2';
        } else if (loc === FreeRunStartAt_WORLD3) {
            idname = 'icon_world3';
        } else if (loc === FreeRunStartAt_LAB3) {
            idname = 'icon_lab3';
        }

        if (!idname) {
            console.warn('FreeRunStartAtManager.get_icon_for_loc: unknown loc', loc);
            return null;
        }
        return TexRect.cons_tex(tex, FileCache.get_cgrect_from_plist(TEX_FREERUNSTARTICONS, idname));
    }

    static name_for_loc(loc) {
        if (loc === FreeRunStartAt_WORLD1) return 'World 1';
        if (loc === FreeRunStartAt_TUTORIAL) return 'Tutorial';
        if (loc === FreeRunStartAt_LAB1) return 'Lab 1';
        if (loc === FreeRunStartAt_WORLD2) return 'World 2';
        if (loc === FreeRunStartAt_LAB2) return 'Lab 2';
        if (loc === FreeRunStartAt_WORLD3) return 'World 3';
        if (loc === FreeRunStartAt_LAB3) return 'Lab 3';
        return 'ERROR';
    }

    static get_startingat() {
        const loc = FreeRunStartAtManager.get_starting_loc();
        let world_num = WorldNum_1;
        if (loc === FreeRunStartAt_TUTORIAL || loc === FreeRunStartAt_WORLD1 || loc === FreeRunStartAt_LAB1) {
            world_num = WorldNum_1;
        } else if (loc === FreeRunStartAt_WORLD2 || loc === FreeRunStartAt_LAB2) {
            world_num = WorldNum_2;
        } else if (loc === FreeRunStartAt_WORLD3 || loc === FreeRunStartAt_LAB3) {
            world_num = WorldNum_3;
        } else {
            console.warn('FreeRunStartAtManager.get_startingat: invalid loc', loc);
        }

        const tutorial = loc === FreeRunStartAt_TUTORIAL;
        const bg_start =
            loc === FreeRunStartAt_LAB1 || loc === FreeRunStartAt_LAB2 || loc === FreeRunStartAt_LAB3
                ? BGMode_LAB
                : BGMode_NORMAL;

        return { world_num, bg_start, tutorial };
    }
}

export class GameWorldMode {
    constructor(world = WorldNum_1) {
        this.cur_world = world;
        this.cur_mode = BGMode_NORMAL;
    }

    static cons_worldnum(world) {
        return new GameWorldMode(world);
    }

    get_next_world_startat() {
        if (this.cur_world === WorldNum_1) {
            return FreeRunStartAt_WORLD2;
        } else if (this.cur_world === WorldNum_2) {
            return FreeRunStartAt_WORLD3;
        } else {
            return FreeRunStartAt_WORLD1;
        }
    }

    get_freerun_progress() {
        if (this.cur_mode === BGMode_NORMAL) {
            if (this.cur_world === WorldNum_1) return FreeRunStartAt_WORLD1;
            if (this.cur_world === WorldNum_2) return FreeRunStartAt_WORLD2;
            if (this.cur_world === WorldNum_3) return FreeRunStartAt_WORLD3;
            return 0;
        } else {
            if (this.cur_world === WorldNum_1) return FreeRunStartAt_LAB1;
            if (this.cur_world === WorldNum_2) return FreeRunStartAt_LAB2;
            if (this.cur_world === WorldNum_3) return FreeRunStartAt_LAB3;
            return 0;
        }
    }
}
