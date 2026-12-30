import { PlayerEffectParams } from './PlayerEffectParams.js';

export class FlashEffect extends PlayerEffectParams {
    constructor() {
        super();
        this.toggle = false;
        this.ct = 0;
    }

    static cons_from(base, time) {
        const e = new FlashEffect();
        PlayerEffectParams.copy_params_from(base, e);
        e.time_left = time;
        e.noclip = 1;
        e.cur_dash_count = 0;
        e.cur_airjump_count = 0;
        return e;
    }

    update(p, _g) {
        this.player = p;
        this.ct++;
        if (this.ct % 3 === 0) {
            this.toggle = !this.toggle;
            if (this.toggle) {
                this.player.setOpacity(140);
            } else {
                this.player.setOpacity(255);
            }
        }
    }

    effect_end() {
        if (this.player) {
            this.player.setOpacity(255);
        }
    }

    info() {
        return `FlashEffect(timeleft:${this.time_left})`;
    }
}
