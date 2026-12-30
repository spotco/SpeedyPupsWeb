import {
    CC_CONTENT_SCALE_FACTOR,
    CSF_CCSprite,
    ccp,
    CGRectMake,
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import {
    Resource,
    TEX_SWINGVINE_TEX,
    TEX_SWINGVINE_BASE,
    TEX_LABSWINGVINE_BASE,
    TEX_DOG_ARMORED,
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_SWING } from '../../util/AudioManager.js';
import { BGMode_LAB } from '../../user/FreeRunStartAtManager.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { Island } from '../island/Island.js';
import { Player, player_anim_mode_SWING } from '../player/Player.js';
import { GameObject } from './GameObject.js';

const BASEID = 9;
const GL_LINEAR = 0x2601;
const GL_CLAMP_TO_EDGE = 0x812F;
const GL_REPEAT = 0x2901;

class VineBody extends CSF_CCSprite {
    static cons_tex(tex, len) {
        if (tex && typeof tex.setTexParameters === 'function') {
            tex.setTexParameters({
                minFilter: GL_LINEAR,
                magFilter: GL_LINEAR,
                wrapS: GL_CLAMP_TO_EDGE,
                wrapT: GL_REPEAT,
            });
        }
        const v = VineBody.spriteWithTexture(tex);
        v.cons_len(len / CC_CONTENT_SCALE_FACTOR());
        return v;
    }

    cons_len(len) {
        const pw = this.texture ? this.texture.pixelsWide || 1 : 1;
        this.setTextureRect(CGRectMake(0, 0, pw, len));
        this.setScaleX((35.0 / pw) * CC_CONTENT_SCALE_FACTOR());
        this.setAnchorPoint(ccp(0.5 / CC_CONTENT_SCALE_FACTOR(), 1));
    }
}

export class SwingVine extends GameObject {
    constructor() {
        super();
        this.vine = null;
        this.headcov = null;
        this.ins_offset = ccp(0, 0);
        this.vr = 0;
        this.length = 0;
        this.cur_dist = 0;
        this.disable_timer = 0;
    }

    static cons_x(x, y, len) {
        const s = SwingVine.node();
        s.setPosition(ccp(x, y));
        s.cons_len(len);
        return s;
    }

    cons_len(len) {
        this.length = len;
        this.setScale(1);
        this.vine = VineBody.cons_tex(Resource.get_tex(TEX_SWINGVINE_TEX), len);
        this.addChild(this.vine);
        this.addChild(
            CSF_CCSprite.spriteWithTexture(Resource.get_tex(TEX_SWINGVINE_BASE)),
            0,
            BASEID
        );
        this.active = true;
        const curChar = Player.get_character();
        this.headcov = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(curChar),
            FileCache.get_cgrect_from_plist(curChar, 'swing_head')
        );
        this.headcov.setAnchorPoint(ccp(0.5, 0));
        this.headcov.setVisible(false);
        this.addChild(this.headcov);
    }

    temp_disable() {
        this.disable_timer = 50;
    }

    update(player, g) {
        const base = this.getChildByTag(BASEID);
        if (base) {
            if (g && g.world_mode && g.world_mode.cur_mode === BGMode_LAB) {
                base.setTexture(Resource.get_tex(TEX_LABSWINGVINE_BASE));
            } else {
                base.setTexture(Resource.get_tex(TEX_SWINGVINE_BASE));
            }
        }

        const dtScale = Common.get_dt_Scale();
        if (this.vine.rotation > 0) {
            this.vr -= 0.1 * dtScale;
        } else {
            this.vr += 0.1 * dtScale;
        }
        this.vine.setRotation(this.vine.rotation + this.vr * dtScale);

        if (this.disable_timer > 0) {
            this.disable_timer--;
            this.vine.setOpacity(150);
            this.headcov.setVisible(false);
            return;
        } else {
            this.vine.setOpacity(255);
        }

        if (
            player.current_swingvine == null &&
            player.current_cannon == null &&
            player.current_island == null &&
            Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())
        ) {
            const playerseg = this.get_player_mid_line_seg(player);
            const selfseg = this.get_hit_line_seg();
            const ins = Common.line_seg_intersection_a(playerseg, selfseg);
            const NO_VALUE = Island.NO_VALUE();
            if (ins.x !== NO_VALUE && ins.y !== NO_VALUE) {
                this.ins_offset = ccp(ins.x - player.position.x, ins.y - player.position.y);

                const relX = ins.x - this.position.x;
                const relY = ins.y - this.position.y;

                this.cur_dist = Math.sqrt(relX * relX + relY * relY);
                player.current_swingvine = this;
                player.vx = 0;
                player.vy = 0;
                player.remove_temp_params(g);

                this.vr = -3.5; // ~90deg
                AudioManager.playsfx(SFX_SWING);
            }
        }

        if (player.current_swingvine === this) {
            if (this.cur_dist < this.length) {
                this.cur_dist += (this.length - this.cur_dist) / 20.0;
            }

            if (Math.abs(this.vine.rotation) > 90) {
                this.vine.setRotation(90 * Common.sig(this.vine.rotation));
                this.vr = 0;
            }

            const tip = this.get_tip_relative_pos();
            let dirvec = VecLib.cons_x(tip.x, tip.y, 0);
            dirvec = VecLib.normalize(dirvec);
            let offset_v = VecLib.cross(dirvec, VecLib.Z_VEC());
            dirvec = VecLib.scale(dirvec, this.cur_dist);
            offset_v = VecLib.normalize(offset_v);
            offset_v = VecLib.scale(offset_v, 13 / CC_CONTENT_SCALE_FACTOR());

            player.setPosition(
                ccp(
                    this.position.x + dirvec.x + offset_v.x - this.ins_offset.x,
                    this.position.y + dirvec.y + offset_v.y - this.ins_offset.y
                )
            );
            this.ins_offset.x *= 0.5;
            this.ins_offset.y *= 0.5;

            dirvec = VecLib.scale(dirvec, -1);
            dirvec = VecLib.normalize(dirvec);
            player.up_vec = dirvec;

            const tangent_vec = VecLib.cross(dirvec, VecLib.Z_VEC());
            const tar_rad = -VecLib.get_angle_in_rad(tangent_vec);
            const tar_deg = Common.rad_to_deg(tar_rad);

            if (player.cur_anim_mode() === player_anim_mode_SWING) {
                player.setRotation(tar_deg);
                this.headcov.setVisible(true);
                this.headcov.setPosition(
                    ccp(player.position.x - this.position.x, player.position.y - this.position.y)
                );
                this.headcov.setRotation(player.rotation);
                if (player.is_armored()) {
                    this.headcov.setTexture(Resource.get_tex(TEX_DOG_ARMORED));
                    this.headcov.setTextureRect(
                        FileCache.get_cgrect_from_plist(TEX_DOG_ARMORED, 'swing_head')
                    );
                } else {
                    const curChar = Player.get_character();
                    this.headcov.setTexture(Resource.get_tex(curChar));
                    this.headcov.setTextureRect(
                        FileCache.get_cgrect_from_plist(curChar, 'swing_head')
                    );
                }
            } else {
                this.headcov.setVisible(false);
            }
        } else {
            this.headcov.setVisible(false);
            this.vr *= 0.95;
        }
    }

    get_player_mid_line_seg(p) {
        // 64 wid, 58 hei
        const base = ccp(p.position.x, p.position.y);
        let up;
        if (p.current_island != null) {
            const nvec = p.current_island.get_normal_vecC();
            up = VecLib.cons_x(nvec.x, nvec.y, nvec.z);
        } else {
            up = VecLib.cons_x(0, 1, 0);
        }
        up = VecLib.scale(up, 58.0 / 2.0);
        base.x += up.x;
        base.y += up.y;
        let tangent = VecLib.cross(up, VecLib.Z_VEC());
        tangent = VecLib.normalize(tangent);
        const hwid = 64.0 / 2.0;
        return Common.cons_line_seg_a(
            ccp(base.x - hwid * tangent.x, base.y - hwid * tangent.y),
            ccp(base.x + hwid * tangent.x, base.y + hwid * tangent.y)
        );
    }

    get_tip_relative_pos() {
        const calc_a = this.vine.rotation - 90;
        const calc_rad = Common.deg_to_rad(calc_a);
        return ccp(-this.length * Math.cos(calc_rad), this.length * Math.sin(calc_rad));
    }

    get_hit_line_seg() {
        const tip_rel = this.get_tip_relative_pos();
        return Common.cons_line_seg_a(
            ccp(this.position.x, this.position.y),
            ccp(this.position.x + tip_rel.x, this.position.y + tip_rel.y)
        );
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_FG_ISLAND_ORD();
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(
            this.position.x - this.length,
            this.position.y - this.length,
            this.length * 2,
            this.length * 2
        );
    }

    reset() {
        super.reset();
        this.vine.setRotation(0);
        this.vr = 0;
    }

    get_tangent_vel() {
        return ccp(10, 10);
    }

    dealloc() {
        this.removeAllChildrenWithCleanup(true);
    }
}
