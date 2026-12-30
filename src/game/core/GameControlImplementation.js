import { ccp, clampf } from '../../cocos/index.js';
import { Common, SIG } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import {
    AudioManager,
    SFX_POWERUP,
    SFX_POWERDOWN,
    SFX_ROCKET_LAUNCH,
    SFX_SPIN,
    SFX_JUMP,
} from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_JUMP,
    GEventType_DASH,
} from '../../util/GEventDispatcher.js';
import { UserInventory } from '../../user/UserInventory.js';
import { GameItemCommon, Item_NOITEM, Item_Heart } from '../../user/GameItemCommon.js';
import { GEStat_DASHED, GEStat_JUMPED } from '../../user/GameEngineStats.js';
import { Player, CharacterPower_HIGHERJUMP } from '../player/Player.js';
import { DashEffect } from '../playereffect/DashEffect.js';
import { DogRocketEffect } from '../playereffect/DogRocketEffect.js';
import { JumpParticle } from '../particle/JumpParticle.js';

const JUMP_HOLD_TIME = 15;
const JUMP_POWER = 9;
const HIGHER_JUMP_POWER = 10.5;
const JUMP_FLOAT_SCALE = 1;

let itembutton_hold = false;

let queue_swipe = false;
let swipe_dir = ccp(1, 0);
let queue_jump = false;
let jump_hold_timer = 0;

let is_touch_down = false;
let is_jump_key_down = false;
let is_item_key_down = false;

let touch_timer = 0;
let touch_move_counter = 0;
let touch_dist_sum = 0;
let prev = ccp(0, 0);

let avg_x = 0;
let avg_y = 0;

let post_swipe_drag = ccp(0, 0);
let last_jump = 0;
let this_swipe_dashed = false;

let nodash_time = 0;

let _cannonExplosionHandler = null;

function _triggerCannonExplosion(g, pos) {
    if (_cannonExplosionHandler) {
        _cannonExplosionHandler(g, pos);
    } else if (g && typeof g.spawn_explosion_at === 'function') {
        g.spawn_explosion_at(pos);
    } else {
        import('../gameobject/LauncherRobot.js')
            .then((mod) => {
                if (mod && mod.LauncherRobot && typeof mod.LauncherRobot.explosion === 'function') {
                    mod.LauncherRobot.explosion(g, pos);
                }
            })
            .catch(() => {});
    }
}

export class GameControlImplementation {
    static register_cannon_explosion_handler(fn) {
        _cannonExplosionHandler = fn;
    }

    static get_clockbutton_hold() {
        return itembutton_hold;
    }

    static set_clockbutton_hold(hold) {
        const next = Boolean(hold);
        if (next) {
            AudioManager.playsfx(SFX_POWERUP);
        } else {
            AudioManager.playsfx(SFX_POWERDOWN);
        }
        itembutton_hold = next;
    }

    static get_post_swipe_drag() {
        return post_swipe_drag;
    }

    static touch_begin(pt) {
        is_touch_down = true;
        touch_move_counter = 0;
        touch_dist_sum = 0;
        touch_timer = 0;
        prev = ccp(pt.x, pt.y);

        queue_jump = true;

        post_swipe_drag = ccp(0, 0);
        this_swipe_dashed = false;
    }

    static touch_move(pt) {
        touch_move_counter++;
        touch_dist_sum += Common.distanceBetween(prev, pt);

        avg_x += pt.x - prev.x;
        avg_y -= pt.y - prev.y;
        post_swipe_drag.x += pt.x - prev.x;
        post_swipe_drag.y -= pt.y - prev.y;

        if (touch_move_counter === 3) {
            const avg = touch_dist_sum / touch_move_counter;
            if (avg > 6) {
                let v = VecLib.cons_x(avg_x, avg_y, 0);
                v = VecLib.normalize(v);

                if (
                    Math.abs(VecLib.get_angle_in_rad(v)) < Math.PI * (3.0 / 4.0) &&
                    !this_swipe_dashed
                ) {
                    queue_swipe = true;
                    swipe_dir = ccp(Math.abs(v.x), v.y);
                    post_swipe_drag = ccp(0, 0);
                }
            }

            touch_move_counter = 0;
            touch_dist_sum = 0;
            avg_x = 0;
            avg_y = 0;
        }
        prev = ccp(pt.x, pt.y);
    }

    static touch_end(_pt) {
        is_touch_down = false;
        if (!is_jump_key_down) {
            touch_timer = 0;
        }
        post_swipe_drag = ccp(0, 0);
    }

    // Desktop keyboard controls
    static key_jump_down() {
        if (is_jump_key_down) return;
        is_jump_key_down = true;
        touch_timer = 0;
        queue_jump = true;
    }

    static key_jump_up() {
        is_jump_key_down = false;
        if (!is_touch_down) {
            touch_timer = 0;
        }
    }

    static key_dash(dx = 1, dy = 0) {
        let dirX = dx;
        let dirY = dy;
        if (dirX === 0 && dirY === 0) {
            dirX = 1;
            dirY = 0;
        }
        const v = VecLib.normalize(VecLib.cons_x(Math.abs(dirX), dirY, 0));
        queue_swipe = true;
        swipe_dir = ccp(Math.abs(v.x), v.y);
        post_swipe_drag = ccp(0, 0);
    }

    static key_item_down(g) {
        if (is_item_key_down) return;
        is_item_key_down = true;
        if (!g || !g.player || g.player.dead) return;

        if (g.player.is_clockeffect()) {
            if (!itembutton_hold) {
                GameControlImplementation.set_clockbutton_hold(true);
            }
            return;
        }

        const curItem = UserInventory.get_current_gameitem();
        if (curItem !== Item_NOITEM && curItem !== Item_Heart) {
            GameItemCommon.use_item(curItem, g);
        }
    }

    static key_item_up(g) {
        is_item_key_down = false;
        if (g && g.player && g.player.is_clockeffect() && itembutton_hold) {
            GameControlImplementation.set_clockbutton_hold(false);
        }
    }

    static set_nodash_time(t) {
        nodash_time = t;
    }

    static control_update_player(g) {
        const player = g.player;
        const dtScale = Common.get_dt_Scale();
        const is_holding = is_touch_down || is_jump_key_down;

        nodash_time = nodash_time <= 0 ? 0 : nodash_time - dtScale;

        if (player.dead) {
            return;
        }

        const curParams = player.get_current_params();

        if (curParams instanceof DogRocketEffect) {
            if (is_holding && player.current_island == null) {
                player.vy = clampf(player.vy + 1 * dtScale, player.vy, 9);
            } else if (is_holding && player.current_island != null) {
                GameControlImplementation.player_jump_from_island(player, true, 3);
            }
        }

        if (player.current_cannon != null && queue_jump) {
            if (g.score) {
                g.score.increment_multiplier(0.001);
                g.score.increment_score(5);
            }

            AudioManager.playsfx(SFX_ROCKET_LAUNCH);
            let dir = VecLib.cons_x(player.current_cannon.dir.x, player.current_cannon.dir.y, 0);
            dir = VecLib.scale(dir, 25);
            player.vx = dir.x;
            player.vy = dir.y;
            _triggerCannonExplosion(g, player.current_cannon.get_nozzel_position(player));
            player.current_cannon.detach_player();
            player.current_cannon.deactivate_for(20);
            player.current_cannon = null;
            player.up_vec = VecLib.cons_x(0, 1, 0);
            player.remove_temp_params(g);
            player.add_effect(
                DashEffect.cons_from(
                    player.get_default_params(),
                    dir.x / 12.0,
                    dir.y / 12.0
                ).set_no_post_track()
            );
            queue_jump = false;
            queue_swipe = false;
            GEventDispatcher.push_event(GEvent.cons_type(GEventType_JUMP));
            return;
        }
        if (player.current_cannon != null) return;

        if (player.current_swingvine != null && (queue_jump || queue_swipe)) {
            const t_vel = player.current_swingvine.get_tangent_vel();
            player.current_swingvine.temp_disable();
            player.current_swingvine = null;
            player.up_vec = VecLib.cons_x(0, 1, 0);

            player.vx = t_vel.x;
            player.vy = t_vel.y;

            player.get_current_params().add_airjump_count();

            queue_jump = false;
            queue_swipe = false;
        }

        if (player.current_island != null) {
            player.get_current_params().add_airjump_count();
        }

        if (
            queue_swipe &&
            player.current_island == null &&
            player.get_current_params().cur_dash_count > 0 &&
            !player.dashing &&
            nodash_time <= 0
        ) {
            if (last_jump < 10) {
                player.get_current_params().decr_airjump_count();
                const cp = player.get_current_params();
                const dp = player.get_default_params();
                if (cp != null && cp !== dp) {
                    cp.cur_airjump_count++;
                } else if (dp != null) {
                    dp.cur_airjump_count++;
                }
            }

            GameControlImplementation.player_dash(player);
            GEventDispatcher.push_event(GEvent.cons_type(GEventType_DASH));
            if (typeof g.get_stats === 'function' && g.get_stats()) {
                g.get_stats().increment(GEStat_DASHED);
            }
            this_swipe_dashed = true;
        }
        queue_swipe = false;

        if (
            queue_jump &&
            !(player.get_current_params() instanceof DashEffect) &&
            !(player.get_current_params() instanceof DogRocketEffect)
        ) {
            if (player.current_island != null) {
                const tan = player.current_island.get_tangent_vec();
                const norm = player.current_island.get_normal_vecC();
                if (typeof g.add_particle === 'function') {
                    g.add_particle(
                        JumpParticle.cons_pt(
                            player.position,
                            ccp(tan.x, tan.y),
                            ccp(norm.x, norm.y)
                        )
                    );
                }

                GameControlImplementation.player_jump_from_island(player);

                jump_hold_timer = JUMP_HOLD_TIME;

                player.get_current_params().decr_airjump_count();
                GEventDispatcher.push_event(GEvent.cons_type(GEventType_JUMP));
                if (typeof g.get_stats === 'function' && g.get_stats()) {
                    g.get_stats().increment(GEStat_JUMPED);
                }

                last_jump = 0;
            } else if (player.get_current_params().cur_airjump_count > 0) {
                GameControlImplementation.player_double_jump(player);

                jump_hold_timer = JUMP_HOLD_TIME;

                player.get_current_params().decr_airjump_count();
                GEventDispatcher.push_event(GEvent.cons_type(GEventType_JUMP));
                if (typeof g.add_particle === 'function') {
                    g.add_particle(
                        JumpParticle.cons_pt(
                            player.position,
                            ccp(player.vx, player.vy),
                            ccp(player.up_vec.x, player.up_vec.y)
                        )
                    );
                }
                if (typeof g.get_stats === 'function' && g.get_stats()) {
                    g.get_stats().increment(GEStat_JUMPED);
                }

                last_jump = 0;
            }
        }
        last_jump++;

        queue_jump = false;

        if (is_holding && jump_hold_timer > 0) {
            // hold to jump higher
            jump_hold_timer--;
            const pct_left = jump_hold_timer / JUMP_HOLD_TIME;
            const scale = JUMP_FLOAT_SCALE;
            player.vx += player.up_vec.x * pct_left * scale;
            player.vy += player.up_vec.y * pct_left * scale;
            player.floating = false;
        }

        if (player.current_island != null) {
            touch_timer = 0;
        } else if (is_holding) {
            touch_timer++;
        }

        if (is_holding && touch_timer > 23 / dtScale && player.current_island == null) {
            // hold to float
            player.floating = true;
        } else {
            player.floating = false;
        }
    }

    static player_dash(player) {
        AudioManager.playsfx(SFX_SPIN);
        player.get_current_params().decr_dash_count();
        player.add_effect(
            DashEffect.cons_from(player.get_default_params(), swipe_dir.x, swipe_dir.y)
        );
    }

    static player_double_jump(player) {
        AudioManager.playsfx(SFX_JUMP);

        if (Player.current_character_has_power(CharacterPower_HIGHERJUMP)) {
            player.vx += player.up_vec.x * JUMP_POWER;
            player.vy = player.up_vec.y * HIGHER_JUMP_POWER;
        } else {
            player.vx += player.up_vec.x * JUMP_POWER;
            player.vy = player.up_vec.y * JUMP_POWER;
        }
        player.current_swingvine = null;
    }

    static reset_control_state() {
        queue_swipe = false;
        queue_jump = false;
        jump_hold_timer = 0;

        is_touch_down = false;
        is_jump_key_down = false;
        is_item_key_down = false;

        touch_timer = 0;
        touch_move_counter = 0;
        touch_dist_sum = 0;
        avg_x = 0;
        avg_y = 0;
        post_swipe_drag = ccp(0, 0);
        this_swipe_dashed = false;
    }

    static player_jump_from_island(player, override = false, override_power = 0) {
        AudioManager.playsfx(SFX_JUMP);

        const mov_speed = Math.sqrt(player.vx * player.vx + player.vy * player.vy);

        let tangent = player.current_island.get_tangent_vec();
        let up = VecLib.cross(VecLib.Z_VEC(), tangent);
        tangent = VecLib.normalize(tangent);
        up = VecLib.normalize(up);
        if (player.current_island.ndir === -1) {
            up = VecLib.scale(up, -1);
        }

        tangent = VecLib.scale(tangent, mov_speed);
        if (override) {
            up = VecLib.scale(up, override_power);
        } else if (Player.current_character_has_power(CharacterPower_HIGHERJUMP)) {
            up = VecLib.scale(up, HIGHER_JUMP_POWER);
        } else {
            up = VecLib.scale(up, JUMP_POWER);
        }

        const combined = VecLib.add(up, tangent);
        const cur_tangent_vec = player.current_island.get_tangent_vec();
        let calc_up = VecLib.cross(VecLib.Z_VEC(), cur_tangent_vec);
        calc_up = VecLib.scale(calc_up, 2);
        player.setPosition(VecLib.transform_pt(player.position, calc_up));

        combined.x = SIG(combined.x) * Math.min(14, Math.abs(combined.x));
        combined.y = SIG(combined.y) * Math.min(14, Math.abs(combined.y));

        player.vx = combined.x;
        player.vy = combined.y;
        player.current_island = null;
        player.current_swingvine = null;
    }
}

GameItemCommon.register_handlers({
    setClockButtonHold: (hold) => GameControlImplementation.set_clockbutton_hold(hold),
});
