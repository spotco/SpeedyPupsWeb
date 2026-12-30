import { ccp } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Island } from '../island/Island.js';
import { Player, CharacterPower_SLOWFALL } from '../player/Player.js';

// Used in move along island
const ABS_MAX_SPEED = 20;
const SLOPE_ACCEL = 0.5;
const FRICTION = 0.96;
const TO_GROUND_ROTATION_SPEED = 0.3;

// Used in freefall
const CENTERING_UP_VEC_SPD = 0.07;
const MAX_LOSS = 0.3;

const M_PI_2 = Math.PI / 2;

export class GamePhysicsImplementation {
    static player_move(player, islands) {
        if (player.current_swingvine != null || player.current_cannon != null) {
            return;
        }

        if (player.current_island == null) {
            player.setPosition(GamePhysicsImplementation.player_free_fall(player, islands));
        } else {
            player.setPosition(GamePhysicsImplementation.player_move_along_island(player, islands));
        }
    }

    static player_move_along_island(player, _islands) {
        let MIN_SPEED = player.get_speed();
        const dtScale = Common.get_dt_Scale();
        const NO_VALUE = Island.NO_VALUE();

        let i = player.current_island;
        const tangent_vec = i.get_tangent_vec();

        player.last_ndir = i.ndir < 0 ? -1 : 1;

        if (tangent_vec.y < 0) {
            let ang = VecLib.get_angle_in_rad(tangent_vec);
            if (ang < -M_PI_2) {
                ang = ang + Math.PI;
            }
            const pct = Math.abs(ang / M_PI_2);

            player.vx += SLOPE_ACCEL * pct;
            player.vy += SLOPE_ACCEL * pct;

            MIN_SPEED += (ABS_MAX_SPEED - MIN_SPEED) * pct;
        }

        let mov_speed = Math.sqrt(player.vx * player.vx + player.vy * player.vy) * dtScale;

        if (mov_speed > ABS_MAX_SPEED * dtScale) {
            mov_speed = ABS_MAX_SPEED;
        }
        if (mov_speed > MIN_SPEED * dtScale) {
            player.vx *= FRICTION;
            player.vy *= FRICTION;
        }
        if (mov_speed < MIN_SPEED) {
            const acc = (MIN_SPEED - mov_speed) / 5;
            player.vx += acc;
            player.vy += acc;
        }

        player.up_vec = VecLib.cross(VecLib.Z_VEC(), tangent_vec);
        player.up_vec = VecLib.normalize(player.up_vec);
        player.up_vec = VecLib.scale(player.up_vec, i.ndir);

        const tar_rad = -VecLib.get_angle_in_rad(tangent_vec);
        const tar_deg = Common.rad_to_deg(tar_rad);
        const dir = Common.shortest_dist_from_cur(player.rotation, tar_deg);
        player.setRotation(player.rotation + dir * TO_GROUND_ROTATION_SPEED);

        let position_final;

        if (player.movedir > 0) {
            const t = i.get_t_given_position(player.position);
            const t_final = t + mov_speed;
            position_final = i.get_position_given_t(t_final);

            if (position_final.x === NO_VALUE || position_final.y === NO_VALUE) {
                if (i.next != null) {
                    let t_sum = mov_speed;
                    t_sum -= i.get_t_given_position(ccp(i.endX, i.endY)) - t;
                    player.current_island = i.next;
                    const nextPos = player.current_island.get_position_given_t(t_sum);
                    if (nextPos.x !== NO_VALUE && nextPos.y !== NO_VALUE) {
                        position_final = nextPos;
                    } else {
                        position_final = ccp(
                            player.current_island.endX,
                            player.current_island.endY
                        );
                    }
                } else {
                    position_final = ccp(
                        player.position.x + tangent_vec.x * mov_speed,
                        player.position.y + tangent_vec.y * mov_speed
                    );

                    player.current_island = null;
                    player.vx = (tangent_vec.x * mov_speed) / dtScale;
                    player.vy = (tangent_vec.y * mov_speed) / dtScale;
                }
            }
        } else {
            const t = i.get_t_given_position(player.position);
            const t_final = t + mov_speed * player.movedir;
            if (t_final >= 0) {
                position_final = i.get_position_given_t(t_final);
            } else {
                let remainder_t = Math.abs(t_final);
                position_final = ccp(player.position.x, player.position.y);
                while (remainder_t > 0) {
                    i = i.prev;
                    if (i != null) {
                        if (remainder_t < i.t_max) {
                            player.current_island = i;
                            position_final = i.get_position_given_t(i.t_max - remainder_t);
                            break;
                        } else {
                            remainder_t -= i.t_max;
                        }
                    } else {
                        player.current_island = null;
                        position_final = ccp(
                            player.position.x + tangent_vec.x * mov_speed * player.movedir,
                            player.position.y + tangent_vec.y * mov_speed * player.movedir
                        );
                        player.vx = tangent_vec.x * mov_speed * player.movedir;
                        player.vy = tangent_vec.y * mov_speed * player.movedir;
                        break;
                    }
                }
            }
        }

        return position_final;
    }

    static player_free_fall(player, islands) {
        const dtScale = Common.get_dt_Scale();
        const NO_VALUE = Island.NO_VALUE();

        let GRAVITY = player.get_current_params().cur_gravity;
        if (player.floating) {
            if (Player.current_character_has_power(CharacterPower_SLOWFALL)) {
                GRAVITY = GRAVITY * 0.3;
            } else {
                GRAVITY = GRAVITY * 0.4;
            }
        }
        player.up_vec = VecLib.cons_x(0, 1, 0);

        const player_pre = ccp(player.position.x, player.position.y);
        let player_post = ccp(
            player.position.x + player.vx * dtScale,
            player.position.y + player.vy * dtScale
        );
        const player_mov = Common.cons_line_seg_a(player_pre, player_post);
        const player_mov_vec = VecLib.cons_x(
            player_mov.b.x - player_mov.a.x,
            player_mov.b.y - player_mov.a.y,
            0
        );

        let contact_island = null;
        let contact_intersection = null;
        let contact_segment = null;

        for (let idx = 0; idx < islands.length; idx++) {
            const i = islands[idx];
            const island_seg = i.get_line_seg();
            const intersection = Common.line_seg_intersection_a(player_mov, island_seg);
            const inormal_vec = i.get_normal_vecC();
            if (
                i.can_land &&
                intersection.x !== NO_VALUE &&
                intersection.y !== NO_VALUE &&
                Math.abs(VecLib.rad_angle_between_a(player_mov_vec, inormal_vec)) >= M_PI_2
            ) {
                contact_island = i;
                contact_intersection = intersection;
                contact_segment = island_seg;
            }
        }

        if (contact_island != null) {
            const dx = player_post.x - contact_intersection.x;
            const dy = player_post.y - contact_intersection.y;
            const extrat = Math.sqrt(dx * dx + dy * dy) / dtScale;
            const cur_t = contact_island.get_t_given_position(contact_intersection);

            if (extrat + cur_t > contact_island.t_max) {
                player_post = ccp(contact_island.endX, contact_island.endY);
            } else {
                player_post = contact_island.get_position_given_t(cur_t + extrat);
            }
            player.current_island = contact_island;

            const a = VecLib.cons_x(
                player_mov.b.x - player_mov.a.x,
                player_mov.b.y - player_mov.a.y,
                0
            );
            const b = VecLib.cons_x(
                contact_segment.b.x - contact_segment.a.x,
                contact_segment.b.y - contact_segment.a.y,
                0
            );
            const theta = VecLib.rad_angle_between_a(a, b);
            if (theta < Math.PI) {
                const factor = Math.max((Math.PI - theta) / Math.PI, MAX_LOSS);
                player.vx *= factor;
                player.vy *= factor;
            } else {
                player.vx *= MAX_LOSS * dtScale;
                player.vy *= MAX_LOSS * dtScale;
            }
        } else {
            const grav_const = GRAVITY;
            player.vx += grav_const * player.up_vec.x * dtScale;
            player.vy += grav_const * player.up_vec.y * dtScale;
        }

        // note: rotation code for this is in Player.js
        return player_post;
    }
}

export { CENTERING_UP_VEC_SPD };
