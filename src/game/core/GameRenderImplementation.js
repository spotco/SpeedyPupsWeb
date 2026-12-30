import { CC_CONTENT_SCALE_FACTOR, ccp } from '../../cocos/index.js';
import { Common, drp } from '../../util/Common.js';
import { Island } from '../island/Island.js';
import { DogRocketEffect } from '../playereffect/DogRocketEffect.js';

export const RENDER_PLAYER_ON_FG_ORD = 9;
export const RENDER_ABOVE_FG_ORD = 8;
export const RENDER_FG_ISLAND_ORD = 7;
export const RENDER_PLAYER_ORD = 6;
export const RENDER_PLAYER_SHADOW_ORD = 5;
export const RENDER_BTWN_ISLAND_PLAYER = 4;
export const RENDER_ISLAND_ORD = 3;
export const RENDER_GAMEOBJ_ORD = 2;
export const RENDER_BEHIND_GAMEOBJ_ORD = 1;
export const VERT_CAMERA_OFFSET_SPD = 65;

const INIT_X = 120;
const INIT_Y = 110;
const INIT_Z = 160;
const ZOOMSPD = 50.0;

export class GameRenderImplementation {
    static update_render_on(layer) {
        const player = layer.player;

        GameRenderImplementation.update_zoom(layer);

        const player_on_fg_island =
            player.current_island != null && !player.current_island.can_land;
        if (player_on_fg_island) {
            if (player.zOrder !== RENDER_PLAYER_ON_FG_ORD) {
                layer.reorderChild(player, RENDER_PLAYER_ON_FG_ORD);
            }
        } else {
            if (player.zOrder !== RENDER_PLAYER_ORD) {
                layer.reorderChild(player, RENDER_PLAYER_ORD);
            }
        }
    }

    static calc_g_dist(player, islands) {
        if (player.current_island != null) {
            return 0;
        }

        let max = Infinity;
        const pos = player.position;
        const NO_VALUE = Island.NO_VALUE();
        for (let idx = 0; idx < islands.length; idx++) {
            const i = islands[idx];
            const ipos = i.get_height(pos.x);
            if (ipos !== NO_VALUE && pos.y > ipos) {
                max = Math.min(max, pos.y - ipos);
            }
        }
        return max;
    }

    static reset_camera(c) {
        const t = Common.cons_normalcoord_camera_zoom_x(INIT_X, INIT_Y, INIT_Z);
        if (c) {
            c.x = t.x;
            c.y = t.y;
            c.z = t.z;
            return c;
        }
        return t;
    }

    static update_zoom(layer) {
        const g_dist = GameRenderImplementation.calc_g_dist(layer.player, layer.islands);
        const state = {
            x: layer.camera_state.x,
            y: layer.camera_state.y,
            z: layer.camera_state.z,
        };
        let target = layer.tar_camera_state;

        if (layer.player.get_current_params() instanceof DogRocketEffect) {
            target = Common.cons_normalcoord_camera_zoom_x(50, 150, 350);
        }

        if (!Common.fuzzyeq_a(layer.camera_state.x, target.x, 0.1)) {
            state.x += (target.x - layer.camera_state.x) / ZOOMSPD;
        }

        if (!Common.fuzzyeq_a(layer.camera_state.y, target.y, 0.1)) {
            state.y += (target.y - layer.camera_state.y) / ZOOMSPD;
        }

        if (!Common.fuzzyeq_a(layer.camera_state.z, target.z, 0.1)) {
            state.z += (target.z - layer.camera_state.z) / (ZOOMSPD / 4);
        }

        const YDIR_DEFAULT = layer.tar_camera_state.y;
        const clampRange =
            typeof layer.get_follow_clamp_y_range === 'function'
                ? layer.get_follow_clamp_y_range()
                : { min: -Infinity, max: Infinity };

        if (clampRange.max === Infinity) {
            if (g_dist > 5) {
                const tmp = g_dist > 400.0 ? 400.0 : g_dist;
                const tar_yoff = 30.0 + (tmp / 400.0) * 40.0;
                state.y = drp(state.y, YDIR_DEFAULT + tar_yoff, ZOOMSPD);
            } else {
                state.y = drp(state.y, YDIR_DEFAULT, ZOOMSPD);
            }
        }

        layer.camera_state = state;
        GameRenderImplementation.update_camera_on(layer, layer.camera_state);
    }

    static update_camera_on(layer, state) {
        const scr = Common.SCREEN();
        const scfx = scr.width / 480.0;
        const scfy = scr.height / 320.0;
        const fg_offset = ccp(
            -25 * (CC_CONTENT_SCALE_FACTOR() - 1),
            -10 * (CC_CONTENT_SCALE_FACTOR() - 1)
        );
        // (160,0.6) and (300,0.4)
        layer.set_layer_camera_x(
            scfx * state.x - 480.0 / 2 + fg_offset.x,
            scfy * state.y - 320.0 / 2 + fg_offset.y,
            0.828571 - 0.00142857 * state.z
        );
    }

    static GET_RENDER_FG_ISLAND_ORD() {
        return RENDER_FG_ISLAND_ORD;
    }

    static GET_RENDER_PLAYER_ORD() {
        return RENDER_PLAYER_ORD;
    }

    static GET_RENDER_ISLAND_ORD() {
        return RENDER_ISLAND_ORD;
    }

    static GET_RENDER_GAMEOBJ_ORD() {
        return RENDER_GAMEOBJ_ORD;
    }

    static GET_RENDER_BTWN_PLAYER_ISLAND() {
        return RENDER_BTWN_ISLAND_PLAYER;
    }

    static GET_BEHIND_GAMEOBJ_ORD() {
        return RENDER_BEHIND_GAMEOBJ_ORD;
    }

    static GET_RENDER_PLAYER_ON_FG_ORD() {
        return RENDER_PLAYER_ON_FG_ORD;
    }

    static GET_RENDER_ABOVE_FG_ORD() {
        return RENDER_ABOVE_FG_ORD;
    }

    static GET_RENDER_PLAYER_SHADOW_ORD() {
        return RENDER_PLAYER_SHADOW_ORD;
    }
}
