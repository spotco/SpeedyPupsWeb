import { CCSprite, ccp, CGRectZero } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { ObjectPool } from '../../util/ObjectPool.js';
import {
    Resource,
    TEX_GROUND_DETAILS,
    TEX_GROUND_DETAILS_WORLD2,
    TEX_BG3_GROUND_DETAIL_SS,
    TEX_BLANK,
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { WorldNum_2, WorldNum_3 } from '../../user/FreeRunStartAtManager.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { GameObject } from './GameObject.js';

const ABOVE = new Set([
    18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36,
]);

const IDTOKEY = [
    '',
    'fence',
    'sign_go',
    'sign_dog',
    'sign_dog2',
    'sign_noswim',
    'tree1',
    'lab_light',
    'lab_pipe',
    'lab_pipe2',
    'sign_vines', // 10
    'sign_warning',
    'sign_rocks',
    'sign_water',
    'sign_spikes',
    'dogbush',
    'dogbush2',
    'dogstatue',
    'emptybush',
    'flower0',
    'flower1', // 20
    'flower2',
    'flower3',
    'flower4',
    'flower6',
    'grass',
    'grass1',
    'grass2',
    'grass3',
    'mushroombush',
    'rock0', // 30
    'rock1',
    'rock2',
    'rock3',
    'rock4',
    'rock5',
    'rock6',
    'roundbush',
    'tallbush',
    'tree0',
    'tree1', // 40
    'tree2',
    'tree3',
    'tree4',
];

export class GroundDetail extends GameObject {
    constructor() {
        super();
        this.imgtype = 0;
        this.img = CCSprite.node();
        this.addChild(this.img);
    }

    static id_to_key(gid) {
        return IDTOKEY[gid] || '';
    }

    repool() {
        if (this.constructor === GroundDetail) {
            this.setTextureRect(CGRectZero);
            if (this.img) {
                this.img.setTexture(Resource.get_tex(TEX_BLANK));
                this.img.setTextureRect(CGRectZero);
            }
            ObjectPool.repool(this, GroundDetail);
        }
    }

    static cons_x(posx, posy, type, islands, g) {
        const d = ObjectPool.depool(GroundDetail);

        d.setPosition(ccp(posx, posy));

        const curWorld = g && g.world_mode ? g.world_mode.cur_world : 1;
        const frameKey = GroundDetail.id_to_key(type);
        const plistKey =
            curWorld === WorldNum_3 ? TEX_BG3_GROUND_DETAIL_SS : TEX_GROUND_DETAILS;
        const texrect =
            frameKey && FileCache.has_frame(plistKey, frameKey)
                ? FileCache.get_cgrect_from_plist(plistKey, frameKey)
                : CGRectZero;

        let tex;
        if (curWorld === WorldNum_2) {
            tex = Resource.get_tex(TEX_GROUND_DETAILS_WORLD2);
        } else if (curWorld === WorldNum_3) {
            tex = Resource.get_tex(TEX_BG3_GROUND_DETAIL_SS);
        } else {
            tex = Resource.get_tex(TEX_GROUND_DETAILS);
        }

        d.img.setTexture(tex);
        d.img.setTextureRect(texrect);
        d.img.setPosition(ccp(0, texrect.size.height / 2));
        d.img.setRotation(0);
        d.imgtype = type;
        d.attach_toisland(islands);

        return d;
    }

    get_render_ord() {
        if (this.is_above()) {
            return GameRenderImplementation.GET_RENDER_BTWN_PLAYER_ISLAND();
        } else {
            return super.get_render_ord();
        }
    }

    check_should_render(g) {
        if (Common.hitrect_touch(g.get_viewbox(), this.get_hit_rect())) {
            this.do_render = true;
        } else {
            this.do_render = false;
        }
        this.setVisible(this.do_render);
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x, this.position.y, 1, 1);
    }

    attach_toisland(islands) {
        const i = this.get_connecting_island(islands);
        if (i != null) {
            let tangent_vec = i.get_tangent_vec();
            tangent_vec = VecLib.scale(tangent_vec, i.ndir);
            const tar_rad = -VecLib.get_angle_in_rad(tangent_vec);
            const tar_deg = Common.rad_to_deg(tar_rad);
            this.img.setRotation(tar_deg);

            tangent_vec = VecLib.normalize(tangent_vec);
            let normal_vec = VecLib.cross(VecLib.Z_VEC(), tangent_vec);

            if (this.is_above()) {
                normal_vec = VecLib.scale(normal_vec, -10);
                this.setPosition(VecLib.transform_pt(this.position, normal_vec));
            } else {
                normal_vec = VecLib.scale(normal_vec, -5);
                this.setPosition(VecLib.transform_pt(this.position, normal_vec));
            }
        }
    }

    is_above() {
        return ABOVE.has(this.imgtype);
    }
}
