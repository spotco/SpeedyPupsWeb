import {
    CC_CONTENT_SCALE_FACTOR,
    ccp,
    CGSizeMake,
    clampf,
} from '../../cocos/index.js';
import { Common, CGPointAdd, CGPointDist } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import {
    Resource,
    TEX_CANNON_SS,
    TEX_CANNONMOVETRACK_EDGE,
    TEX_CANNONMOVETRACK_BODY,
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_POWERUP } from '../../util/AudioManager.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { GameObject } from './GameObject.js';
import { SpikeVine } from './SpikeVine.js';

export class CannonMoveTrack extends SpikeVine {
    constructor() {
        super();
        this.pt1 = ccp(0, 0);
        this.pt2 = ccp(0, 0);
    }

    static cons_pt1(pt1, pt2) {
        return CannonMoveTrack.node().cons_pt1(pt1, pt2);
    }

    cons_pt1(_pt1, _pt2) {
        this.pt1 = ccp(_pt1.x, _pt1.y);
        this.pt2 = ccp(_pt2.x, _pt2.y);
        super.cons_x(this.pt1.x, this.pt1.y, this.pt2.x, this.pt2.y);
        return this;
    }

    hit(_player, _g) {}

    get_base_tex() {
        return Resource.get_tex(TEX_CANNONMOVETRACK_EDGE);
    }

    get_section_tex() {
        return Resource.get_tex(TEX_CANNONMOVETRACK_BODY);
    }

    get_pt1() {
        return ccp(this.position.x, this.position.y);
    }

    get_pt2() {
        const delta = ccp(this.pt2.x - this.pt1.x, this.pt2.y - this.pt1.y);
        return CGPointAdd(this.position, delta);
    }

    get_base_size() {
        return CGSizeMake(10, 10);
    }

    get_section_size() {
        return CGSizeMake(4, 32);
    }

    get_render_ord() {
        return GameRenderImplementation.GET_BEHIND_GAMEOBJ_ORD();
    }
}

export class CannonRotationPoint extends CannonMoveTrack {
    static cons_pt1(pt1, pt2) {
        return CannonRotationPoint.node().cons_pt1(pt1, pt2);
    }

    cons_pt1(_pt1, _pt2) {
        super.cons_pt1(_pt1, _pt2);
        return this;
    }
}

export class Cannon extends GameObject {
    constructor() {
        super();
        this.dir = ccp(1, 0);
        this.player_loaded = false;
        this.player_head_out = false;
        this.deactivate_ct = 0;
        this.head_out_ct = 0;

        this.has_param_checked = false;
        this.has_rotation_all = false;
        this.has_rotation_twopt = false;
        this.has_move = false;
        this.rotation_angle1 = 0;
        this.rotation_angle2 = 0;
        this.move_pt1 = ccp(0, 0);
        this.move_pt2 = ccp(0, 0);
        this.rotate_theta = 0;
        this.move_theta = 0;
    }

    static cons_pt(pos, dir) {
        return Cannon.node().cons_pt(pos, dir);
    }

    cons_pt(_pos, _dir) {
        this.setTexture(Resource.get_tex(TEX_CANNON_SS));
        this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_CANNON_SS, 'cannon_normal'));

        this.setPosition(_pos);
        this.dir = ccp(_dir.x, _dir.y);

        const rectW = this.textureRect.size.width || 1;
        this.setAnchorPoint(ccp(43.0 / rectW / CC_CONTENT_SCALE_FACTOR(), 0.5));
        this.active = true;
        this.player_loaded = false;

        this.has_param_checked = false;
        this.has_rotation_all = false;
        this.has_rotation_twopt = false;
        this.has_move = false;

        return this;
    }

    update(player, g) {
        if (!this.has_param_checked) {
            this.param_check(g);
            this.has_param_checked = true;
        } else {
            this.move();
        }
        this.setRotation(this.ptdir_to_actual_angle(this.dir));

        this.deactivate_ct = this.deactivate_ct > 0 ? this.deactivate_ct - 1 : this.deactivate_ct;
        if (this.deactivate_ct > 0) {
            this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_CANNON_SS, 'cannon_normal'));
            this.setOpacity(180);
            return;
        } else {
            this.setOpacity(255);
        }

        if (
            !this.player_loaded &&
            player.current_cannon == null &&
            !player.dead &&
            Common.hitrect_touch(player.get_hit_rect(), this.get_hit_rect())
        ) {
            AudioManager.playsfx(SFX_POWERUP);
            player.current_cannon = this;
            player.current_island = null;
            player.current_swingvine = null;
            this.player_loaded = true;
            this.player_head_out = false;
            this.head_out_ct = 10;

            player.vx = 0;
            player.vy = 0;

            player.remove_temp_params(g);
            player.get_current_params().add_airjump_count();
            player.dashing = false;
        }

        if (this.player_loaded) {
            this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_CANNON_SS, 'cannon_loaded'));

            player.vx = 0;
            player.vy = 0;

            if (!this.player_head_out) {
                this.head_out_ct -= Common.get_dt_Scale();
                if (this.head_out_ct < 0) this.head_out_ct = 0;
                const pct = 1 - this.head_out_ct / 10;

                const tarp = this.get_nozzel_position(player);
                const neup = ccp(
                    player.position.x + (tarp.x - player.position.x) * pct,
                    player.position.y + (tarp.y - player.position.y) * pct
                );
                player.setPosition(neup);
            } else {
                player.setPosition(this.get_nozzel_position(player));
            }
            this.player_head_out = this.cannon_show_head(player);

            player.setRotation(this.ptdir_to_actual_angle(this.dir));
        } else {
            this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_CANNON_SS, 'cannon_normal'));
        }
    }

    param_check(g) {
        const objs = g.game_objects;
        for (let i = 0; i < objs.length; i++) {
            const o = objs[i];
            if (o.constructor === CannonMoveTrack && CGPointDist(this.position, o.position) < 60) {
                this.has_move = true;
                this.move_pt1 = o.get_pt1();
                this.move_pt2 = o.get_pt2();
                this.setPosition(this.move_pt1);
                break;
            }
        }

        let first_r_pt = null;
        for (let i = 0; i < objs.length; i++) {
            const o = objs[i];
            if (
                o.constructor === CannonRotationPoint &&
                CGPointDist(this.position, o.position) < 60
            ) {
                first_r_pt = o;
                this.has_rotation_all = true;
                const tpt = first_r_pt.get_pt2();
                this.rotation_angle1 = this.ptdir_to_actual_angle(
                    ccp(tpt.x - this.position.x, tpt.y - this.position.y)
                );
                break;
            }
        }

        for (let i = 0; i < objs.length; i++) {
            const o = objs[i];
            if (
                o.constructor === CannonRotationPoint &&
                CGPointDist(this.position, o.position) < 60 &&
                o !== first_r_pt
            ) {
                this.has_rotation_all = false;
                this.has_rotation_twopt = true;
                const tpt = o.get_pt2();
                this.rotation_angle2 = this.ptdir_to_actual_angle(
                    ccp(tpt.x - this.position.x, tpt.y - this.position.y)
                );
                break;
            }
        }
    }

    move() {
        const dtScale = Common.get_dt_Scale();
        if (this.has_move) {
            const dist = CGPointDist(this.move_pt1, this.move_pt2);
            if (dist > 0) {
                this.move_theta += (10 / dist) * dtScale;
            }
            const midpt = ccp(
                this.move_pt1.x + (this.move_pt2.x - this.move_pt1.x) / 2,
                this.move_pt1.y + (this.move_pt2.y - this.move_pt1.y) / 2
            );
            this.setPosition(
                ccp(
                    midpt.x + (Math.sin(this.move_theta) * (this.move_pt2.x - this.move_pt1.x)) / 2,
                    midpt.y + (Math.sin(this.move_theta) * (this.move_pt2.y - this.move_pt1.y)) / 2
                )
            );
        }

        if (this.has_rotation_all) {
            let cur_dir = VecLib.cons_x(this.dir.x, this.dir.y, 0);
            const spd = Math.abs(this.rotation_angle1) > 90 ? -1.5 : 1.5;
            cur_dir = VecLib.normalize(
                VecLib.rotate(cur_dir, Common.deg_to_rad(spd * dtScale))
            );
            this.dir.x = cur_dir.x;
            this.dir.y = cur_dir.y;
        } else if (this.has_rotation_twopt) {
            const r1 = Common.deg_to_rad(this.rotation_angle1);
            const r2 = Common.deg_to_rad(this.rotation_angle2);
            const pt1_vec = VecLib.cons_x(Math.cos(r1), Math.sin(r1), 0);
            const pt2_vec = VecLib.cons_x(Math.cos(r2), Math.sin(r2), 0);
            let angle = Common.rad_to_deg(
                Math.acos(clampf(VecLib.dot(pt1_vec, pt2_vec), -1, 1))
            );

            if (angle !== 0) {
                this.rotate_theta += Common.deg_to_rad((1 / angle) * 180);
            }

            const cross = VecLib.cross(pt1_vec, pt2_vec);
            angle *= Common.sig(VecLib.dot(cross, VecLib.Z_VEC()));
            angle *= (Math.sin(this.rotate_theta) + 1) / 2;
            const targetRad = Common.deg_to_rad(angle + this.rotation_angle1);
            const target = VecLib.cons_x(Math.cos(targetRad), Math.sin(targetRad), 0);
            this.dir.x = target.x;
            this.dir.y = -target.y;
        }
    }

    cannon_show_head(p) {
        return this.player_head_out || CGPointDist(this.get_nozzel_position(p), p.position) < 1;
    }

    detach_player() {
        this.player_loaded = false;
    }

    deactivate_for(time) {
        this.deactivate_ct = time;
    }

    get_nozzel_position(p) {
        const nozzel = VecLib.scale(VecLib.cons_x(this.dir.x, this.dir.y, 0), 83);
        let down;
        if (p.is_armored()) {
            down = VecLib.scale(VecLib.normalize(VecLib.cross(nozzel, VecLib.Z_VEC())), 20);
        } else {
            down = VecLib.scale(VecLib.normalize(VecLib.cross(nozzel, VecLib.Z_VEC())), 7);
        }

        nozzel.x += down.x;
        nozzel.y += down.y;

        return CGPointAdd(this.position, ccp(nozzel.x, nozzel.y));
    }

    reset() {
        this.player_loaded = false;
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 60, this.position.y - 60, 120, 120);
    }

    ptdir_to_actual_angle(_dir) {
        const tangent = VecLib.cross(VecLib.cons_x(_dir.x, _dir.y, 0), VecLib.Z_VEC());
        const tar_rad = -VecLib.get_angle_in_rad(tangent) - Math.PI / 2;
        return Common.rad_to_deg(tar_rad);
    }
}
