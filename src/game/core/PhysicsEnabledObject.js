import { ccp } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_ENEMY_ROBOT } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { GameObject } from '../gameobject/GameObject.js';
import { PlayerEffectParams } from '../playereffect/PlayerEffectParams.js';
import { GamePhysicsImplementation } from './GamePhysicsImplementation.js';

const DEFAULT_GRAVITY = -0.5;
const DEFAULT_HITBOX_RESCALE = 0.3;

export class PhysicsEnabledObject extends GameObject {
    constructor() {
        super();
        this.active = true;
        this.refresh_hitrect = true;
        this.cached_rect = Common.hitrect_cons_wh(0, 0, 0, 0);

        this.up_vec = VecLib.cons_x(0, 1, 0);
        this.current_swingvine = null;
        this.current_cannon = null;
        this.floating = false;
        this.current_island = null;
        this.last_ndir = 1;
        this.movedir = 1;
        this.vx = 0;
        this.vy = 0;
        this.params = null;
        this.IMGWID = 0;
        this.IMGHEI = 0;
        this.movex = 0;
        this.starting_position = ccp(0, 0);

        this.reset_physics_params();
    }

    static cons_x(x, y) {
        const rect = FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOT, 'robot');
        const r = PhysicsEnabledObject.spriteWithTexture(Resource.get_tex(TEX_ENEMY_ROBOT), rect);
        r.setPosition(ccp(x, y));
        r.starting_position = ccp(x, y);
        r.IMGWID = rect.size.width;
        r.IMGHEI = rect.size.height;
        return r;
    }

    update(player, g) {
        super.update(player, g);
        GamePhysicsImplementation.player_move(this, g.islands);
        if (!Common.hitrect_touch(this.get_hit_rect(), g.get_world_bounds())) {
            this.fall_out();
        }
        this.refresh_hitrect = true;
        this.move();
    }

    move() {
        if (this.current_island != null) {
            this.vx = this.movex;
            this.vy = 0;
            this.movedir = Common.sig(this.movex);
        }
    }

    fall_out() {
        this.setPosition(this.starting_position);
        this.reset_physics_params();
    }

    get_current_params() {
        return this.params;
    }

    get_speed() {
        return 7;
    }

    reset_physics_params() {
        this.up_vec = VecLib.cons_x(0, 1, 0);
        if (this.params) {
            this.params.effect_end();
        }

        this.params = new PlayerEffectParams();
        this.params.cur_gravity = DEFAULT_GRAVITY;
        this.params.cur_airjump_count = 1;
        this.params.cur_dash_count = 1;
        this.params.time_left = -1;

        this.setRotation(0);
        this.movedir = 1;
        this.current_swingvine = null;
        this.current_cannon = null;
        this.floating = false;
        this.current_island = null;
        this.last_ndir = 1;
        this.vx = 0;
        this.vy = 0;
    }

    get_hit_rect() {
        return this.get_hit_rect_rescale(DEFAULT_HITBOX_RESCALE);
    }

    get_hit_rect_rescale(rsc) {
        if (this.get_current_params().noclip) {
            return Common.hitrect_cons_wh(0, 0, 0, 0);
        } else if (!this.refresh_hitrect) {
            return this.cached_rect;
        }

        let v = VecLib.cons_x(this.up_vec.x, this.up_vec.y, 0);
        let h = VecLib.cross(v, VecLib.Z_VEC());
        const x = this.position.x;
        const y = this.position.y;
        h = VecLib.normalize(h);
        v = VecLib.normalize(v);
        h = VecLib.scale(h, (this.IMGWID / 2) * rsc);
        v = VecLib.scale(v, this.IMGHEI * rsc);

        const pts = [
            ccp(x - h.x, y - h.y),
            ccp(x + h.x, y + h.y),
            ccp(x - h.x + v.x, y - h.y + v.y),
            ccp(x + h.x + v.x, y + h.y + v.y),
        ];

        let x1 = pts[0].x;
        let y1 = pts[0].y;
        let x2 = pts[0].x;
        let y2 = pts[0].y;

        for (let i = 0; i < 4; i++) {
            x1 = Math.min(pts[i].x, x1);
            y1 = Math.min(pts[i].y, y1);
            x2 = Math.max(pts[i].x, x2);
            y2 = Math.max(pts[i].y, y2);
        }

        this.refresh_hitrect = false;
        this.cached_rect = Common.hitrect_cons_x1(x1, y1, x2, y2);
        return this.cached_rect;
    }

    print(r) {
        console.log(`viewbox:(${r.x1},${r.y1}) (${r.x2},${r.y2})`);
    }
}
