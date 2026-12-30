import { PlayerEffectParams } from './PlayerEffectParams.js';

export class BlockerEffect extends PlayerEffectParams {
    static cons_from(base) {
        const n = new BlockerEffect();
        PlayerEffectParams.copy_params_from(base, n);
        n.time_left = -1;
        n.cur_airjump_count = 0;
        n.cur_dash_count = 0;
        return n;
    }

    update(p, _g) {
        this.player = p;
        if (p.current_island != null) {
            this.time_left = 0;
        } else {
            p.vx = 0;
        }
    }

    decrement_timer() {
        return;
    }

    info() {
        return `BlockerEffect(timeleft:${this.time_left})`;
    }
}
