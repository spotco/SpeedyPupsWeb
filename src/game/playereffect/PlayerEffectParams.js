let _powerChecker = () => false;

export const player_anim_mode_RUN_SLOW = 2;
export const player_anim_mode_RUN_MED = 3;
export const player_anim_mode_RUN_FAST = 4;
export const player_anim_mode_RUN_NONE = 5;
export const player_anim_mode_CAPE = 6;
export const player_anim_mode_ROCKET = 7;
export const player_anim_mode_HIT = 8;
export const player_anim_mode_SPLASH = 9;
export const player_anim_mode_DASH = 10;
export const player_anim_mode_SWING = 11;
export const player_anim_mode_FLASH = 12;
export const player_anim_mode_FLIP = 13;
export const player_anim_mode_HEAD = 14;

export const player_anim_mode = {
    RUN_SLOW: player_anim_mode_RUN_SLOW,
    RUN_MED: player_anim_mode_RUN_MED,
    RUN_FAST: player_anim_mode_RUN_FAST,
    RUN_NONE: player_anim_mode_RUN_NONE,
    CAPE: player_anim_mode_CAPE,
    ROCKET: player_anim_mode_ROCKET,
    HIT: player_anim_mode_HIT,
    SPLASH: player_anim_mode_SPLASH,
    DASH: player_anim_mode_DASH,
    SWING: player_anim_mode_SWING,
    FLASH: player_anim_mode_FLASH,
    FLIP: player_anim_mode_FLIP,
    HEAD: player_anim_mode_HEAD,
};

export const CharacterPower_DOUBLELIVES = 0;
export const CharacterPower_AUTOMAGNET = 1;
export const CharacterPower_HIGHERJUMP = 2;
export const CharacterPower_SLOWFALL = 3;
export const CharacterPower_TRIPLEJUMP = 4;
export const CharacterPower_LONGDASH = 5;
export const CharacterPower_DOUBLEDASH = 6;

export const CharacterPower = {
    DOUBLELIVES: CharacterPower_DOUBLELIVES,
    AUTOMAGNET: CharacterPower_AUTOMAGNET,
    HIGHERJUMP: CharacterPower_HIGHERJUMP,
    SLOWFALL: CharacterPower_SLOWFALL,
    TRIPLEJUMP: CharacterPower_TRIPLEJUMP,
    LONGDASH: CharacterPower_LONGDASH,
    DOUBLEDASH: CharacterPower_DOUBLEDASH,
};

export class PlayerEffectParams {
    static setPowerChecker(fn) {
        if (typeof fn === 'function') {
            _powerChecker = fn;
        }
    }

    static currentCharacterHasPower(power) {
        return _powerChecker(power);
    }

    constructor() {
        this.cur_gravity = -0.5;
        this.time_left = 0;
        this.cur_airjump_count = 0;
        this.cur_dash_count = 0;
        this.noclip = 0;
        this.player = null;
    }

    static cons_copy(p) {
        const n = new PlayerEffectParams();
        PlayerEffectParams.copy_params_from(p, n);
        return n;
    }

    static copy_params_from(a, b) {
        b.cur_gravity = -0.5;
        b.cur_airjump_count = a ? a.cur_airjump_count : 0;
        b.cur_dash_count = a ? a.cur_dash_count : 0;
        b.player = a ? a.player : null;
    }

    decrement_timer() {
        if (this.time_left > 0) {
            this.time_left--;
        }
    }

    add_airjump_count() {
        if (PlayerEffectParams.currentCharacterHasPower(CharacterPower_TRIPLEJUMP)) {
            this.cur_airjump_count = 3;
        } else {
            this.cur_airjump_count = 2;
        }
        if (PlayerEffectParams.currentCharacterHasPower(CharacterPower_DOUBLEDASH)) {
            this.cur_dash_count = 2;
        } else {
            this.cur_dash_count = 1;
        }
    }

    decr_dash_count() {
        if (this.player != null) {
            const cur = this.player.get_current_params();
            const def = this.player.get_default_params();
            if (cur != null && cur !== def) {
                if (cur.cur_dash_count > 0) cur.cur_dash_count--;
            }
            if (def != null) {
                if (def.cur_dash_count > 0) def.cur_dash_count--;
            }
        } else {
            console.warn('decr_dash_count player null please set it in update');
        }
    }

    decr_airjump_count() {
        if (this.player != null) {
            const cur = this.player.get_current_params();
            const def = this.player.get_default_params();
            if (cur != null && cur !== def) {
                if (cur.cur_airjump_count > 0) cur.cur_airjump_count--;
            }
            if (def != null) {
                if (def.cur_airjump_count > 0) def.cur_airjump_count--;
            } else {
                console.warn('decr_airjump_count player please set it in update');
            }
        } else {
            console.warn('decr_airjump_count player null please set it in update');
        }
    }

    get_anim() {
        return player_anim_mode_RUN_FAST;
    }

    update(p, _g) {
        this.player = p;
    }

    info() {
        return `DefaultEffect(timeleft:${this.time_left})`;
    }

    effect_end() {}

    is_also_dashing() {
        return false;
    }

    effect_begin(_p) {}
}
