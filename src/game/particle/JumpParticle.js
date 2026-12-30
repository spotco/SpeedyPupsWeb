import { ccp } from '../../cocos/index.js';
import { Common, CGPointAdd } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { ObjectPool } from '../../util/ObjectPool.js';
import { Resource, TEX_DASHJUMPPARTICLES_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { RENDER_FG_ISLAND_ORD } from '../island/Island.js';
import { Particle } from './Particle.js';

const TIME = 10.0;
const MINSCALE = 1;
const MAXSCALE = 2;

export class JumpParticle extends Particle {
    constructor() {
        super();
        this.ct = 0;
        this.scale_val = 1;
        this.scx = 1;
        this.rel_pos = ccp(0, 0);
        this.is_relpos = false;
        this.set_relpos = false;
    }

    static cons_pt(pt, vel, up, tex = undefined, rect = undefined, relpos = false) {
        if (tex === undefined) {
            return JumpParticle.cons_pt(
                pt,
                vel,
                up,
                Resource.get_tex(TEX_DASHJUMPPARTICLES_SS),
                FileCache.get_cgrect_from_plist(TEX_DASHJUMPPARTICLES_SS, 'jumpparticle'),
                false
            );
        }
        const rtv = ObjectPool.depool(JumpParticle);
        rtv.cons_pt(pt, vel, up, tex, rect, relpos);
        return rtv;
    }

    repool() {
        if (this.constructor === JumpParticle) {
            ObjectPool.repool(this, JumpParticle);
        }
    }

    cons_pt(pt, vel, up, tex, rect, _relpos) {
        this.setTexture(tex);
        this.setTextureRect(rect);

        this.setPosition(pt);
        this.csf_setScale(MINSCALE);
        this.setOpacity(200);

        let velvec = VecLib.cons_x(vel.x, vel.y, 0);
        velvec = VecLib.negate(velvec);
        const dirvec = VecLib.normalize(
            VecLib.add(
                VecLib.normalize(velvec),
                VecLib.scale(VecLib.normalize(VecLib.cons_x(up.x, up.y, 0)), 0.75)
            )
        );

        const ccwt = Common.rad_to_deg(VecLib.get_angle_in_rad(dirvec) + 45);
        this.setRotation(ccwt > 0 ? 180 - ccwt : -(180 - Math.abs(ccwt)));

        this.ct = TIME;
        this.scx = 1;
        this.scale_val = 1;
        this.is_relpos = Boolean(_relpos);
        this.set_relpos = false;

        return this;
    }

    set_scale(s) {
        this.scale_val = s;
        const tar_sc = ((1 - this.ct / TIME) * (MAXSCALE - MINSCALE) + MINSCALE) * this.scale_val;
        this.csf_setScaleX(tar_sc * this.scx);
        this.csf_setScaleY(tar_sc);
        return this;
    }

    set_scx(_scx) {
        this.scx = _scx;
        return this;
    }

    update(g) {
        this.ct--;
        if (this.is_relpos && g && g.player) {
            if (!this.set_relpos) {
                this.rel_pos = ccp(
                    this.position.x - g.player.position.x,
                    this.position.y - g.player.position.y
                );
                this.set_relpos = true;
            }
            this.setPosition(CGPointAdd(g.player.position, this.rel_pos));
        }

        const tar_sc = ((1 - this.ct / TIME) * (MAXSCALE - MINSCALE) + MINSCALE) * this.scale_val;
        this.csf_setScaleX(tar_sc * this.scx);
        this.csf_setScaleY(tar_sc);
        this.setOpacity(Math.trunc(200 * (this.ct / TIME)));
    }

    should_remove() {
        return this.ct <= 0;
    }

    get_render_ord() {
        return RENDER_FG_ISLAND_ORD;
    }
}
