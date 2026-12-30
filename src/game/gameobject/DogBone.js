import { CCSprite, ccp } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { ObjectPool } from '../../util/ObjectPool.js';
import { Resource, TEX_ITEM_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import {
    AudioManager,
    SFX_BONE,
    SFX_BONE_2,
    SFX_BONE_3,
    SFX_BONE_4,
} from '../../util/AudioManager.js';
import { GEventDispatcher, GEvent, GEventType_COLLECT_BONE } from '../../util/GEventDispatcher.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { GameObject } from './GameObject.js';

let last_collect_time = 0;
const snds = [SFX_BONE, SFX_BONE_2, SFX_BONE_3, SFX_BONE_4];
let current_sound = 0;

export class DogBone extends GameObject {
    constructor() {
        super();
        this.anim_toggle = false;
        this.challenge_mode_respawn = false;
        this.bid = 0;

        this.refresh_cached_hitbox = true;
        this.cached_hitbox = Common.hitrect_cons_wh(0, 0, 0, 0);

        this.vx = 0;
        this.vy = 0;
        this.follow = false;
        this.initial_pos = ccp(0, 0);

        this.gameengine = null;
        this.img = null;

        if (this.constructor === DogBone) {
            this.img = CCSprite.spriteWithTexture(
                Resource.get_tex(TEX_ITEM_SS),
                FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'goldenbone')
            );
            this.addChild(this.img);
        }
    }

    static cons_x(posx, posy, bid) {
        const new_coin = ObjectPool.depool(DogBone);
        new_coin.active = true;
        new_coin.cons(ccp(posx, posy));
        new_coin.bid = bid;
        return new_coin;
    }

    repool() {
        this.gameengine = null;
        if (this.constructor === DogBone) {
            ObjectPool.repool(this, DogBone);
        }
    }

    cons(start) {
        this.setPosition(start);
        this.initial_pos = ccp(start.x, start.y);
        this.follow = false;
        this.refresh_cached_hitbox = true;
        this.active = true;
        this.vx = 0;
        this.vy = 0;
        this.challenge_mode_respawn = false;
        this.anim_toggle = false;
    }

    setPosition(xOrPt, y) {
        super.setPosition(xOrPt, y);
        this.initial_pos = ccp(this.position.x, this.position.y);
        this.refresh_cached_hitbox = true;
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_BTWN_PLAYER_ISLAND();
    }

    get_hit_rect() {
        if (this.refresh_cached_hitbox) {
            this.refresh_cached_hitbox = false;
            this.cached_hitbox = Common.hitrect_cons_wh(
                this.position.x - 10,
                this.position.y - 10,
                20,
                20
            );
        }
        return this.cached_hitbox;
    }

    update(player, g) {
        this.gameengine = g;
        super.update(player, g);
        if (!this.active || player.dead) {
            return;
        }

        const dist = Common.distanceBetween(this.position, player.position);
        if (dist > 500) {
            return;
        }

        let rot = this.rotation;
        if (this.anim_toggle) {
            rot += 0.5;
            if (rot > 10) {
                this.anim_toggle = !this.anim_toggle;
            }
        } else {
            rot -= 0.5;
            if (rot < -10) {
                this.anim_toggle = !this.anim_toggle;
            }
        }
        this.setRotation(rot);

        const maxdist = player.get_magnet_rad();
        super.setPosition(
            ccp(
                this.position.x + this.vx * Common.get_dt_Scale(),
                this.position.y + this.vy * Common.get_dt_Scale()
            )
        );
        if (!this.follow && dist < maxdist) {
            this.follow = true;
        }

        if (this.follow) {
            this.refresh_cached_hitbox = true;
            let vel = VecLib.cons_x(
                player.position.x - this.position.x,
                player.position.y - this.position.y,
                0
            );
            vel = VecLib.normalize(vel);
            vel = VecLib.scale(
                vel,
                Math.max(12, Math.sqrt(player.vx * player.vx + player.vy * player.vy) * 1.2)
            );
            this.vx = vel.x;
            this.vy = vel.y;
        } else {
            this.vx = 0;
            this.vy = 0;
        }

        if (Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())) {
            this.hit();
        }
    }

    static play_collect_sound(gameengine) {
        if (gameengine == null) {
            console.log('dogbone play_collect_sound gameengine is null');
            return;
        }
        const curTime = gameengine.get_time();
        if (curTime - last_collect_time < 5) {
            current_sound = current_sound;
        } else if (curTime - last_collect_time < 30) {
            current_sound = Math.min(current_sound + 1, 3);
        } else {
            current_sound = 0;
        }
        AudioManager.playsfx(snds[current_sound]);
        last_collect_time = curTime;
    }

    static reset_play_collect_sound() {
        last_collect_time = 0;
    }

    hit() {
        DogBone.play_collect_sound(this.gameengine);
        if (this.gameengine && this.gameengine.score) {
            this.gameengine.score.increment_multiplier(0.005);
            this.gameengine.score.increment_score(10);
        }
        GEventDispatcher.push_event(GEvent.cons_type(GEventType_COLLECT_BONE));
        this.active = false;
    }

    notify_challenge_mode(_c) {
        this.challenge_mode_respawn = true;
    }

    reset() {
        this.setPosition(this.initial_pos);
        this.follow = false;
        this.vx = 0;
        this.vy = 0;
        this.active = true;
        DogBone.reset_play_collect_sound();
    }
}
