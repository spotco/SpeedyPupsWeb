import { CCSpriteFrame, ccp, ccc3 } from '../../cocos/index.js';
import { Common, float_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { ObjectPool } from '../../util/ObjectPool.js';
import { Resource, TEX_PARTICLES } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { Particle } from './Particle.js';

export class StreamParticle extends Particle {
    constructor() {
        super();
        this.ct = 0;
        this.STREAMPARTICLE_CT_DEFAULT = 40;
        this.has_set_gravity = false;
        this.has_set_final_color = false;
        this.has_set_render_ord = false;
        this.gravity = ccp(0, 0);
        this.final_color = ccc3(255, 255, 255);
        this.initial_color = ccc3(255, 255, 255);
        this.render_ord = 0;
        this.rel_pos = ccp(0, 0);
        this.is_relpos = false;
        this.is_vel_rotation_facing = false;
    }

    is_batched_sprite() {
        return true;
    }

    get_batch_sprite_tex_key() {
        return TEX_PARTICLES;
    }

    static cons_x(x, y, vx = undefined, vy = undefined) {
        const p = ObjectPool.depool(StreamParticle);
        p.setDisplayFrame(
            CCSpriteFrame.frameWithTexture(
                Resource.get_tex(TEX_PARTICLES),
                FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle')
            )
        );
        if (vx !== undefined && vy !== undefined) {
            p.setPosition(ccp(x, y));
            p.cons_vx(vx, vy);
        } else {
            p.cons();
            p.setPosition(ccp(x, y));
        }
        return p;
    }

    repool() {
        if (this.constructor === StreamParticle) {
            ObjectPool.repool(this, StreamParticle);
        }
    }

    cons_vx(tvx, tvy) {
        this.csf_setScale(1);
        this.setRotation(0);
        this.setOpacity(255);
        this.STREAMPARTICLE_CT_DEFAULT = 40;
        this.vx = tvx;
        this.vy = tvy;
        this.csf_setScale(float_random(0.5, 2));
        this.ct = Math.trunc(this.STREAMPARTICLE_CT_DEFAULT);
        this.setColor(ccc3(200, 200, 200));
        this.is_relpos = false;
        this.is_vel_rotation_facing = false;
        this.has_set_gravity = false;
        this.has_set_final_color = false;
        this.has_set_render_ord = false;
    }

    cons() {
        this.csf_setScale(1);
        this.setRotation(0);
        this.setOpacity(255);
        this.STREAMPARTICLE_CT_DEFAULT = 40;
        this.vx = float_random(-2, -4);
        this.vy = float_random(0, 2);
        this.csf_setScale(float_random(0.5, 2));
        this.ct = Math.trunc(this.STREAMPARTICLE_CT_DEFAULT);
        this.is_relpos = false;
        this.is_vel_rotation_facing = false;
        this.has_set_gravity = false;
        this.has_set_final_color = false;
        this.has_set_render_ord = false;
    }

    set_relpos(player) {
        this.is_relpos = true;
        this.rel_pos = ccp(this.position.x - player.x, this.position.y - player.y);
        return this;
    }

    set_color(c) {
        this.setColor(c);
        this.set_final_color(c);
        return this;
    }

    set_scale_x(x, y) {
        this.csf_setScaleX(x);
        this.csf_setScaleY(y);
        return this;
    }

    set_vel_rotation_facing() {
        this.is_vel_rotation_facing = true;
        this.setRotation(VecLib.get_rotation(VecLib.cons_x(this.vx, this.vy, 0), -90));
        return this;
    }

    update(g) {
        const dts = Common.get_dt_Scale();
        if (this.is_relpos && g && g.player) {
            this.setPosition(ccp(g.player.position.x + this.rel_pos.x, this.position.y + this.vy * dts));
            this.rel_pos.x += this.vx * dts;
        } else {
            this.setPosition(ccp(this.position.x + this.vx * dts, this.position.y + this.vy * dts));
        }

        if (this.is_vel_rotation_facing) {
            this.setRotation(VecLib.get_rotation(VecLib.cons_x(this.vx, this.vy, 0), -90));
        }

        this.setOpacity(Math.trunc((this.ct / this.STREAMPARTICLE_CT_DEFAULT) * 255));
        if (this.has_set_gravity) {
            this.vx += this.gravity.x * dts;
            this.vy += this.gravity.y * dts;
        }
        if (this.has_set_final_color) {
            const pct = this.ct / this.STREAMPARTICLE_CT_DEFAULT;
            this.setColor(
                ccc3(
                    pct * (this.initial_color.r - this.final_color.r) + this.final_color.r,
                    pct * (this.initial_color.g - this.final_color.g) + this.final_color.g,
                    pct * (this.initial_color.b - this.final_color.b) + this.final_color.b
                )
            );
        }
        this.ct -= dts;
    }

    should_remove() {
        return this.ct <= 0;
    }

    set_scale(scale) {
        this.csf_setScale(scale);
        return this;
    }

    set_ctmax(ctmax) {
        this.STREAMPARTICLE_CT_DEFAULT = ctmax;
        this.ct = ctmax;
        return this;
    }

    set_gravity(g) {
        this.has_set_gravity = true;
        this.gravity = ccp(g.x, g.y);
        return this;
    }

    set_final_color(color) {
        this.has_set_final_color = true;
        this.final_color = ccc3(color.r, color.g, color.b);
        const cur = this.color;
        this.initial_color = ccc3(cur.r, cur.g, cur.b);
        return this;
    }

    set_render_ord(ord) {
        this.has_set_render_ord = true;
        this.render_ord = ord;
        return this;
    }

    get_render_ord() {
        if (this.has_set_render_ord) return this.render_ord;
        return super.get_render_ord();
    }
}
