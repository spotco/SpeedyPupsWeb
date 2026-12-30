import { CCSprite, ccp } from '../../cocos/index.js';
import { Common, streq } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_DOG_SHADOW, TEX_DOG_RUN_6 } from '../../util/Resource.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { Island } from '../island/Island.js';
import { Player } from '../player/Player.js';
import { GameObject } from './GameObject.js';

export class DogShadow extends GameObject {
    constructor() {
        super();
        this.surfg = false;
        this.addChild(CCSprite.spriteWithTexture(Resource.get_tex(TEX_DOG_SHADOW)));
        this.setOpacity(120);
    }

    static cons() {
        return DogShadow.node();
    }

    check_should_render(_g) {}

    get_render_ord() {
        return this.surfg
            ? GameRenderImplementation.GET_RENDER_ABOVE_FG_ORD()
            : GameRenderImplementation.GET_RENDER_PLAYER_SHADOW_ORD();
    }

    update(player, g) {
        this.surfg = Boolean(player.current_island && !player.current_island.can_land);
        if (this.parent) {
            this.parent.reorderChild(this, this.get_render_ord());
        }

        if (player.current_island != null) {
            if (player.last_ndir < 0) {
                this.setVisible(false);
                this.setPosition(player.position);
            } else {
                this.setVisible(true);
                this.setPosition(player.position);
                const tv = player.current_island.get_tangent_vec();
                this.setRotation(-Common.rad_to_deg(VecLib.get_angle_in_rad(tv)));
                this.csf_setScale(1);

                if (player.is_armored() || streq(Player.get_character(), TEX_DOG_RUN_6)) {
                    this.csf_setScale(this.csf_scale() * 1.2);
                }
            }
        } else {
            const v = DogShadow.calc_g_dist(player, g.islands);
            if (v.dist === Infinity) {
                this.setVisible(false);
            } else {
                this.setVisible(true);
            }
            this.setPosition(ccp(player.position.x, v.y));
            this.setRotation(v.rotation);
            this.csf_setScale(Math.max(0, (300 - v.dist) / 300));

            if (player.is_armored() || streq(Player.get_character(), TEX_DOG_RUN_6)) {
                this.csf_setScale(this.csf_scale() * 1.2);
            }
        }
    }

    static calc_g_dist(player, islands) {
        const n = { y: 0, dist: Infinity, rotation: 0 };
        if (player.current_island != null) {
            return n;
        }

        let dist = Infinity;
        const pos = player.position;
        const NO_VALUE = Island.NO_VALUE();
        for (let idx = 0; idx < islands.length; idx++) {
            const i = islands[idx];
            if (pos.x > i.endX || pos.x < i.startX) continue;
            const ipos = i.get_height(pos.x);
            if (ipos !== NO_VALUE && pos.y > ipos && pos.y - ipos < dist) {
                dist = pos.y - ipos;
                n.y = ipos;
                const tv = i.get_tangent_vec();
                n.rotation = -Common.rad_to_deg(VecLib.get_angle_in_rad(tv));
            }
        }

        n.dist = dist;
        return n;
    }
}

export class ObjectShadow extends GameObject {
    constructor() {
        super();
        this.tar = null;
        this._last_gameobjects_count = 0;
    }

    static cons_tar(o) {
        return ObjectShadow.node().cons_tar(o);
    }

    check_should_render(_g) {
        this.do_render = this.tar ? this.tar.do_render : false;
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_FG_ISLAND_ORD();
    }

    cons_tar(o) {
        this.tar = o;
        this.cons_body();
        return this;
    }

    cons_body() {
        this.addChild(CCSprite.spriteWithTexture(Resource.get_tex(TEX_DOG_SHADOW)));
        this.setOpacity(120);
    }

    update(_player, g) {
        if (!this.do_render || !this.tar) return;

        const v = ObjectShadow.calc_g_dist(this.tar, g.islands);
        if (v.dist === Infinity) {
            this.setVisible(false);
        } else {
            this.setVisible(true);
        }
        this.setPosition(ccp(this.tar.position.x, v.y));

        this.setRotation(v.rotation);
        this.update_scale(v);

        if (g.game_objects.length !== this._last_gameobjects_count) {
            if (!g.game_objects.includes(this.tar)) {
                this.tar = null;
                g.remove_gameobject(this);
            }
        }
        this._last_gameobjects_count = g.game_objects.length;
    }

    update_scale(v) {
        this.csf_setScale(Math.max(0, (300 - v.dist) / 300));
    }

    static calc_g_dist(tar, islands) {
        const n = { y: 0, dist: Infinity, rotation: 0 };
        let dist = Infinity;
        const pos = ccp(tar.position.x, tar.position.y + 5);
        const NO_VALUE = Island.NO_VALUE();
        for (let idx = 0; idx < islands.length; idx++) {
            const i = islands[idx];
            if (pos.x > i.endX || pos.x < i.startX) continue;
            const ipos = i.get_height(pos.x);
            if (ipos !== NO_VALUE && pos.y > ipos && pos.y - ipos < dist) {
                dist = pos.y - ipos;
                n.y = ipos;
                const tv = i.get_tangent_vec();
                n.rotation = -Common.rad_to_deg(VecLib.get_angle_in_rad(tv));
            }
        }
        n.dist = dist;
        return n;
    }
}
