import { ccp, CGPointZero, CGRectZero } from '../../cocos/index.js';
import { CGPointAdd, CGPointDist } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_ITEM_SS } from '../../util/Resource.js';
import { GameObject } from '../gameobject/GameObject.js';

export class UsedItem extends GameObject {
    constructor() {
        super();
        this.cur_offset = ccp(0, 0);
    }

    static cons() {
        return UsedItem.spriteWithTexture(Resource.get_tex(TEX_ITEM_SS), CGRectZero);
    }

    check_should_render(_g) {
        this.do_render = true;
    }

    update(player, _g) {
        let pv;
        if (player.current_island == null) {
            pv = VecLib.cons_x(-player.vx, -player.vy, 0);
        } else {
            pv = player.current_island.get_tangent_vec();
            pv = VecLib.scale(pv, -CGPointDist(ccp(player.vx, player.vy), CGPointZero));
        }
        pv = VecLib.scale(pv, 5);
        const tar_offset = ccp(pv.x, pv.y);

        this.cur_offset.x += (tar_offset.x - this.cur_offset.x) / 10;
        this.cur_offset.y += (tar_offset.y - this.cur_offset.y) / 10;

        const base = CGPointAdd(
            player.position,
            ccp(player.up_vec.x * 30, player.up_vec.y * 30)
        );
        let ntan = VecLib.cross(VecLib.Z_VEC(), player.up_vec);
        ntan = VecLib.scale(ntan, player.up_vec.y < 0 ? -10 : 10);
        base.x += ntan.x;
        base.y += ntan.y;

        this.setPosition(CGPointAdd(base, ccp(this.cur_offset.x, this.cur_offset.y)));
    }
}
