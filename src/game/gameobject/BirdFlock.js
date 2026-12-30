import { CC_CONTENT_SCALE_FACTOR, CCSprite, CCSpriteFrame, ccp } from '../../cocos/index.js';
import { Common, float_random } from '../../util/Common.js';
import { Resource, TEX_BIRD_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_BIRD_FLY } from '../../util/AudioManager.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { GameObject } from './GameObject.js';

class Bird extends CCSprite {
    constructor() {
        super();
        this.vx = 0;
        this.vy = 0;
        this.initial_pos = ccp(0, 0);
        this.flying = false;
        this._STANDANIM = null;
        this._FLYANIM = null;
        this.current_anim = null;
        this.fly_ct = 0;
    }

    set_stand(standanim, flyanim) {
        this._STANDANIM = standanim;
        this._FLYANIM = flyanim;
        this.current_anim = this._STANDANIM;
        this.runAction(this._STANDANIM);
        this.initial_pos = ccp(this.position.x, this.position.y);
    }

    update() {
        this.anim_update();
        if (this.flying) {
            this.setPosition(ccp(this.position.x + this.vx, this.position.y + this.vy));
            this.fly_ct--;
            if (this.fly_ct <= 0) {
                this.reset();
            }
        }
    }

    anim_update() {
        if (this.flying && this.current_anim !== this._FLYANIM) {
            this.stopAllActions();
            this.current_anim = this._FLYANIM;
            this.runAction(this._FLYANIM);
        } else if (!this.flying && this.current_anim !== this._STANDANIM) {
            this.stopAllActions();
            this.current_anim = this._STANDANIM;
            this.runAction(this._STANDANIM);
        }
    }

    reset() {
        this.setPosition(this.initial_pos);
        this.flying = false;
        this.stopAllActions();
        this.current_anim = this._STANDANIM;
        this.runAction(this._STANDANIM);
        this.setVisible(false);
    }

    dealloc() {
        this.stopAllActions();
    }
}

export class BirdFlock extends GameObject {
    constructor() {
        super();
        this.birds = [];
        this.activated = false;
    }

    static cons_x(x, y) {
        const b = BirdFlock.node();
        b.setPosition(ccp(x, y));
        b.cons_birds();
        b.active = true;
        return b;
    }

    get_activated() {
        return this.activated;
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_FG_ISLAND_ORD();
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 200, this.position.y - 30, 400, 200);
    }

    update(player, _g) {
        for (let i = 0; i < this.birds.length; i++) {
            this.birds[i].update();
        }

        if (this.activated || !player) {
            return;
        }
        if (Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())) {
            this.activate_birds();
        }
    }

    activate_birds() {
        this.activated = true;
        AudioManager.playsfx(SFX_BIRD_FLY);
        for (let i = 0; i < this.birds.length; i++) {
            this.birds[i].flying = true;
            this.birds[i].fly_ct = 400;
        }
    }

    cons_birds() {
        this.birds = [];
        const csf = CC_CONTENT_SCALE_FACTOR();

        for (let i = 0; i < 5; i++) {
            const b = Bird.node();
            b.setPosition(ccp(float_random(-100, 100), float_random(-5, 5)));
            b.vx = float_random(-9, 9) / csf;
            b.vy = float_random(5, 15) / csf;

            const _STAND_ANIM = this.cons_stand_anim(float_random(0.1, 0.3));
            const _FLY_ANIM = this.cons_fly_anim(float_random(0.1, 0.3));

            b.set_stand(_STAND_ANIM, _FLY_ANIM);
            if (b.vx > 0) {
                b.setScaleX(-1);
            }
            this.birds.push(b);
        }

        this.birds.sort((a, b) => b.position.y - a.position.y);

        for (let i = 0; i < this.birds.length; i++) {
            this.addChild(this.birds[i]);
        }
    }

    set_active(t_active) {
        this.active = Boolean(t_active);
    }

    reset() {
        super.reset();
        this.activated = false;
        for (let i = 0; i < this.birds.length; i++) {
            this.birds[i].reset();
            this.birds[i].setVisible(true);
        }
    }

    cons_stand_anim(speed) {
        const tex = Resource.get_tex(TEX_BIRD_SS);
        const animFrames = [
            CCSpriteFrame.frameWithTexture(tex, BirdFlock.bird_ss_rect_tar('sit1')),
            CCSpriteFrame.frameWithTexture(tex, BirdFlock.bird_ss_rect_tar('sit2')),
            CCSpriteFrame.frameWithTexture(tex, BirdFlock.bird_ss_rect_tar('sit3')),
        ];
        return Common.make_anim_frames(animFrames, speed);
    }

    cons_fly_anim(speed) {
        const tex = Resource.get_tex(TEX_BIRD_SS);
        const animFrames = [
            CCSpriteFrame.frameWithTexture(tex, BirdFlock.bird_ss_rect_tar('fly1')),
            CCSpriteFrame.frameWithTexture(tex, BirdFlock.bird_ss_rect_tar('fly2')),
            CCSpriteFrame.frameWithTexture(tex, BirdFlock.bird_ss_rect_tar('fly3')),
            CCSpriteFrame.frameWithTexture(tex, BirdFlock.bird_ss_rect_tar('fly4')),
        ];
        return Common.make_anim_frames(animFrames, speed);
    }

    static bird_ss_rect_tar(tar) {
        return FileCache.get_cgrect_from_plist(TEX_BIRD_SS, tar);
    }

    dealloc() {
        this.birds.length = 0;
        this.removeAllChildrenWithCleanup(true);
    }
}
