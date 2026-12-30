import {
    PlayerEffectParams,
    player_anim_mode_CAPE,
} from '../playereffect/PlayerEffectParams.js';

export class DogCapeEffect extends PlayerEffectParams {
    static cons_from(base) {
        const n = new DogCapeEffect();
        PlayerEffectParams.copy_params_from(base, n);
        n.time_left = 300;
        n.cur_airjump_count = 1;
        return n;
    }

    update(p, _g) {
        this.player = p;
        if (p.vx < 13) {
            p.vx = 13;
        }
    }

    get_anim() {
        return player_anim_mode_CAPE;
    }

    decr_airjump_count() {}

    info() {
        return `DogCapeEffect(timeleft:${this.time_left})`;
    }
}
