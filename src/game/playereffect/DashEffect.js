import { Common } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Player } from '../player/Player.js';
import { GameControlImplementation } from '../core/GameControlImplementation.js';
import {
    PlayerEffectParams,
    player_anim_mode_DASH,
    CharacterPower_LONGDASH,
} from './PlayerEffectParams.js';

export class DashEffect extends PlayerEffectParams {
    constructor() {
        super();
        this.vx = 0;
        this.vy = 0;
        this.no_post_track = false;
    }

    static cons_from(base, vx, vy) {
        const n = new DashEffect();
        PlayerEffectParams.copy_params_from(base, n);

        n.vx = vx;
        n.vy = vy;

        n.time_left = DashEffect.dash_effect_length();
        n.cur_gravity = 0;
        return n;
    }

    static dash_effect_length() {
        const dtScale = Common.get_dt_Scale();
        if (Player.current_character_has_power(CharacterPower_LONGDASH)) {
            return Math.trunc(45 * (1 / dtScale));
        } else {
            return Math.trunc(30 * (1 / dtScale));
        }
    }

    set_no_post_track() {
        this.no_post_track = true;
        return this;
    }

    update(p, _g) {
        this.player = p;
        if (p.current_island != null) {
            const t = p.current_island.get_tangent_vec();
            this.vx = t.x;
            this.vy = t.y;
        } else {
            if (!this.no_post_track) {
                const postSwipe = GameControlImplementation.get_post_swipe_drag();
                if (postSwipe.x !== 0 && postSwipe.y !== 0) {
                    const post_dir = VecLib.normalize(
                        VecLib.cons_x(Math.max(0, postSwipe.x), postSwipe.y, 0)
                    );
                    const cur_dir = VecLib.cons_x(this.vx, this.vy, 0);

                    const final_dir = VecLib.normalized_x(
                        cur_dir.x + post_dir.x * 0.2,
                        cur_dir.y + post_dir.y * 0.2,
                        0
                    );
                    this.vx = final_dir.x;
                    this.vy = final_dir.y;
                }
            }
            p.vx = this.vx * 12;
            p.vy = this.vy * 12;
        }
    }

    get_anim() {
        return player_anim_mode_DASH;
    }

    info() {
        return `DashEffect(timeleft:${this.time_left})`;
    }
}
