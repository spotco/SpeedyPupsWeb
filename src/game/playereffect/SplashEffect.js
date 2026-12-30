import { PlayerEffectParams, player_anim_mode_SPLASH } from './PlayerEffectParams.js';
import { HitEffect } from './HitEffect.js';

export class SplashEffect extends HitEffect {
    static cons_from(base, time) {
        const e = new SplashEffect();
        PlayerEffectParams.copy_params_from(base, e);
        e.time_left = time;
        e.noclip = 2;
        return e;
    }

    get_anim() {
        return player_anim_mode_SPLASH;
    }

    update(p, g) {
        super.update(p, g);
        p.rotation = 0;
        p.dead = true;
        p.vy = 0;
        this.player = p;
    }

    effect_begin(p) {
        p.dead = true;
    }

    info() {
        return `SplashEffect(timeleft:${this.time_left})`;
    }
}
