import { Common } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { GEventDispatcher, GEvent, GEventType_ITEM_DURATION_PCT } from '../../util/GEventDispatcher.js';
import { AudioManager, SFX_ROCKET, SFX_POWERDOWN } from '../../util/AudioManager.js';
import { GameItemCommon, Item_Rocket } from '../../user/GameItemCommon.js';
import { PlayerEffectParams, player_anim_mode_ROCKET } from './PlayerEffectParams.js';

export class DogRocketEffect extends PlayerEffectParams {
    constructor() {
        super();
        this.fulltime = 1;
        this.sound_ct = 0;
    }

    static cons_from(base, time) {
        const n = new DogRocketEffect();
        PlayerEffectParams.copy_params_from(base, n);
        n.time_left = time;
        n.recft();
        n.cur_airjump_count = 2;
        n.cur_dash_count = 2;
        n.cur_gravity = -0.5;
        return n;
    }

    recft() {
        this.fulltime = this.time_left || 1;
    }

    update(p, _g) {
        this.player = p;

        AudioManager.play_invincible_for(2);

        const vdir_vec = VecLib.cons_x(30, p.vy, 0);
        if (p.current_island == null) {
            p.setRotation(VecLib.get_rotation(vdir_vec, 0) + 180);
        }

        if (p.vx < 20) {
            p.vx += 1 * Common.get_dt_Scale();
        } else if (p.vx > 20) {
            p.vx -= (p.vx - 20) / 10.0;
        }

        this.sound_ct -= Common.get_dt_Scale();
        if (this.sound_ct <= 0) {
            AudioManager.playsfx(SFX_ROCKET);
            this.sound_ct = 20;
        }

        GEventDispatcher.push_event(
            GEvent.cons_type(GEventType_ITEM_DURATION_PCT)
                .add_f1(this.time_left / (this.fulltime || 1), 0)
                .add_i1(Item_Rocket, 0)
        );
    }

    effect_end() {
        GEventDispatcher.push_event(
            GEvent.cons_type(GEventType_ITEM_DURATION_PCT)
                .add_f1(0, 0)
                .add_i1(Item_Rocket, 0)
        );
        AudioManager.playsfx(SFX_POWERDOWN);
    }

    get_anim() {
        return player_anim_mode_ROCKET;
    }

    info() {
        return `DogRocketEffect(timeleft:${this.time_left})`;
    }

    is_also_dashing() {
        return true;
    }
}

GameItemCommon.register_handlers({
    createRocketEffect: (base, duration) => DogRocketEffect.cons_from(base, duration),
});
