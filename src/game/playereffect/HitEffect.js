import { GEventDispatcher, GEvent, GEventType_PLAYER_DIE } from '../../util/GEventDispatcher.js';
import {
    PlayerEffectParams,
    player_anim_mode_HIT,
    player_anim_mode_FLASH,
} from './PlayerEffectParams.js';

export class HitEffect extends PlayerEffectParams {
    constructor() {
        super();
        this.tmode = player_anim_mode_HIT;
        this.nograv = false;
    }

    static cons_from(base, time, nograv = false) {
        const e = new HitEffect();
        PlayerEffectParams.copy_params_from(base, e);
        e.time_left = time;
        e.noclip = 1;
        e.tmode = player_anim_mode_HIT;
        e.nograv = Boolean(nograv);
        return e;
    }

    static cons_from_nograv(base, time, nograv) {
        return HitEffect.cons_from(base, time, nograv);
    }

    get_anim() {
        return this.tmode;
    }

    update(p, _g) {
        p.dead = true;
        p.vx = 0;
        if (this.nograv || p.current_island != null) {
            p.vy = 0;
        }
        this.player = p;
    }

    effect_end() {
        GEventDispatcher.push_unique_event(GEvent.cons_type(GEventType_PLAYER_DIE));
    }

    effect_begin(p) {
        p.dead = true;
    }

    info() {
        return `HitEffect(timeleft:${this.time_left})`;
    }
}

export class FlashHitEffect extends HitEffect {
    static cons_from(base, time) {
        const e = new FlashHitEffect();
        PlayerEffectParams.copy_params_from(base, e);
        e.time_left = time;
        e.noclip = 1;
        e.tmode = player_anim_mode_FLASH;
        return e;
    }

    update(p, _g) {
        p.dead = true;
        p.vx = 0;
        p.vy = 0;
        this.player = p;
    }
}
