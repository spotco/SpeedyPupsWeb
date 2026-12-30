import { CCSprite, ccp } from '../../cocos/index.js';
import { Common, CGPointAdd, float_random, int_random } from '../../util/Common.js';
import { Resource, TEX_ENEMY_ROBOT } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_BOP, SFX_ROCKBREAK, SFX_HIT } from '../../util/AudioManager.js';
import { GEStat_ROBOT } from '../../user/GameEngineStats.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { Island } from '../island/Island.js';
import { HitEffect } from '../playereffect/HitEffect.js';
import { DazedParticle } from '../particle/DazedParticle.js';
import { BrokenMachineParticle } from '../particle/BrokenMachineParticle.js';
import { JumpParticle } from '../particle/JumpParticle.js';
import { GameObject } from './GameObject.js';
import { ObjectShadow } from './DogShadow.js';

export class MinionRobot extends GameObject {
    constructor() {
        super();
        this.busted = false;
        this.has_shadow = false;
        this.starting_pos = ccp(0, 0);
        this.vx = 0;
        this.vy = 0;
        this.current_island = null;
        this.body = null;
        this.bodyimg = null;
    }

    static cons_x(x, y) {
        return MinionRobot.node().cons_x(x, y);
    }

    autolevel_set_position(pt) {
        this.starting_pos = ccp(pt.x, pt.y);
        this.setPosition(pt);
    }

    cons_x(x, y) {
        this.body = CCSprite.node();
        this.bodyimg = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ENEMY_ROBOT),
            FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOT, 'robot')
        );

        this.bodyimg.setScale(0.83);
        this.body.setPosition(Common.pct_of_obj(this.bodyimg, 0, 0.5));
        this.body.addChild(this.bodyimg);
        this.addChild(this.body);

        this.setPosition(ccp(x, y));
        this.autolevel_set_position(ccp(x, y));
        this.active = true;
        this.setVisible(true);

        this.vx = 0;
        this.vy = 0;
        this.current_island = null;

        this.animmode_angry();

        return this;
    }

    update(player, g) {
        if (!this.has_shadow) {
            g.add_gameobject(ObjectShadow.cons_tar(this));
            this.has_shadow = true;
        }

        const dtScale = Common.get_dt_Scale();

        if (this.current_island == null) {
            const hit = this.has_hit_ground(g);
            if (hit) {
                this.current_island = hit.island;
                this.setPosition(hit.ins);
                this.vx = 0;
                this.vy = 0;
            } else {
                this.setPosition(CGPointAdd(this.position, ccp(this.vx, this.vy)));
                this.vx = 0;
                this.vy -= 0.5 * dtScale;
            }
        } else if (player.position.x < this.position.x && this.current_island != null && !this.busted) {
            this.vx = 0;
            this.vy = float_random(10, 11);
            this.current_island = null;
            this.setPosition(CGPointAdd(this.position, ccp(this.vx * dtScale, this.vy * dtScale)));
        }

        if (this.busted) {
            if (this.current_island == null) {
                this.bodyimg.setRotation(this.bodyimg.rotation + 25);
            }
            return;
        }

        if (
            player.current_island == null &&
            player.vy <= 0 &&
            Common.hitrect_touch(this.get_hit_rect(), player.get_jump_rect()) &&
            !player.dead
        ) {
            if (g.score) {
                g.score.increment_multiplier(0.01);
                g.score.increment_score(20);
            }

            this.busted = true;
            this.vy = -Math.abs(this.vy);
            this.animmode_dead();

            const ptcnt = int_random(4, 4);
            for (let i = 0; i < ptcnt; i++) {
                g.add_particle(
                    BrokenMachineParticle.cons_x(
                        this.position.x,
                        this.position.y,
                        float_random(-5, 5),
                        float_random(-3, 10)
                    )
                );
            }

            AudioManager.playsfx(SFX_BOP);

            MinionRobot.player_do_bop(player, g);
            g.add_particle(
                JumpParticle.cons_pt(
                    player.position,
                    ccp(player.vx, player.vy),
                    ccp(player.up_vec.x, player.up_vec.y)
                )
            );
            g.shake_for(7, 2);
            g.freeze_frame(6);
        } else if (
            (player.dashing || player.is_armored()) &&
            Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect()) &&
            !player.dead
        ) {
            this.busted = true;
            this.vy = -Math.abs(this.vy);
            this.animmode_dead();

            if (g.score) {
                g.score.increment_multiplier(0.01);
                g.score.increment_score(20);
            }

            const ptcnt = int_random(4, 4);
            for (let i = 0; i < ptcnt; i++) {
                g.add_particle(
                    BrokenMachineParticle.cons_x(
                        this.position.x,
                        this.position.y,
                        float_random(-5, 5),
                        float_random(-3, 10)
                    )
                );
            }
            AudioManager.playsfx(SFX_ROCKBREAK);
            MinionRobot.player_do_bop(player, g);

            g.shake_for(7, 2);
            g.freeze_frame(6);
        } else if (!player.dead && Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())) {
            player.add_effect(HitEffect.cons_from(player.get_default_params(), 40));
            DazedParticle.cons_effect(g, player, 40);
            AudioManager.playsfx(SFX_HIT);
            if (typeof g.get_stats === 'function' && g.get_stats()) {
                g.get_stats().increment(GEStat_ROBOT);
            }

            g.shake_for(15, 6);
            g.freeze_frame(6);
        }

        if (this.position.y < this.starting_pos.y - 4000) {
            this.setPosition(ccp(this.position.x, this.starting_pos.y));
            this.vy = 0;
        }
    }

    has_hit_ground(g) {
        const mv = Common.cons_line_seg_a(this.position, CGPointAdd(this.position, ccp(this.vx, this.vy)));
        const noVal = Island.NO_VALUE();
        for (let idx = 0; idx < g.islands.length; idx++) {
            const i = g.islands[idx];
            const li = i.get_line_seg();
            const ins = Common.line_seg_intersection_a(li, mv);
            if (ins.x !== noVal) {
                return { ins, island: i };
            }
        }
        return null;
    }

    static player_do_bop(player, g) {
        player.vy = 8;
        player.remove_temp_params(g);
        player.get_current_params().add_airjump_count();
        player.dashing = false;
    }

    reset() {
        super.reset();
        this.setPosition(this.starting_pos);
        this.animmode_angry();
        this.busted = false;
        this.bodyimg.setRotation(0);
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 20, this.position.y, 50, 80);
    }

    animmode_normal() {
        this.bodyimg.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOT, 'robot'));
    }

    animmode_angry() {
        this.bodyimg.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOT, 'robot_angry'));
    }

    animmode_dead() {
        this.bodyimg.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOT, 'robot_dead'));
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_BTWN_PLAYER_ISLAND();
    }
}
