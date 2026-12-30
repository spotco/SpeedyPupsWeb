import { CCSprite, CSF_CCSprite, CCSpriteFrame, ccp } from '../../cocos/index.js';
import { Common, int_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_FISH_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';

const SPAWN_MARGIN = 25;
const SPAWN_WAIT_BASE = 100;

const FISH_GRAVITY = 0.1;
const FISH_VEL_VARIANCE = 5;
const FISH_XVEL_OFFSET = -2;
const FISH_YVEL_OFFSET = 3;

class Fish extends CSF_CCSprite {
    constructor() {
        super();
        this.vx = 0;
        this.vy = 0;
        this.wait = int_random(0, SPAWN_MARGIN * 5);
    }

    update(bwidth, hei, numactive) {
        if (this.wait > 0) {
            this.wait--;
            if (this.wait === 0 && numactive >= 2) {
                this.wait = 1;
                return;
            }
            if (this.wait === 0) {
                const span = Math.max(1, Math.trunc(bwidth - SPAWN_MARGIN * 2));
                const npos = int_random(0, span) + SPAWN_MARGIN;
                this.setVisible(true);
                this.setPosition(ccp(npos, hei));
                this.vx = int_random(0, FISH_VEL_VARIANCE) + FISH_XVEL_OFFSET;
                this.vy = int_random(0, FISH_VEL_VARIANCE) + FISH_YVEL_OFFSET;
            }
            return;
        }

        this.setPosition(ccp(this.position.x + this.vx, this.position.y + this.vy));
        this.vy -= FISH_GRAVITY;

        if (this.position.y < hei) {
            this.setPosition(ccp(0, 0));
            this.setVisible(false);
            this.wait = SPAWN_WAIT_BASE;
        }

        let dv = VecLib.cons_x(this.vx, this.vy, 0);
        dv = VecLib.normalize(dv);
        const rot = -Common.rad_to_deg(VecLib.get_angle_in_rad(dv));
        this.setRotation(rot);
    }

    dealloc() {
        this.stopAllActions();
    }
}

export class FishGenerator extends CCSprite {
    constructor() {
        super();
        this.bwidth = 0;
        this.bheight = 0;
        this.fishes = [];
    }

    static cons_ofwidth(wid, hei) {
        const n = FishGenerator.node();
        n.setAnchorPoint(ccp(0, 0));
        n.cons_given_width(wid, hei);
        return n;
    }

    cons_given_width(wid, hei) {
        this.bwidth = wid;
        this.bheight = hei;
        this.setScale(1);

        const tex = Resource.get_tex(TEX_FISH_SS);
        const names = ['green_', 'purple_', 'red_', 'yellow_'];
        this.fishes = [];

        for (let i = 0; i < names.length; i++) {
            const f = this.fish_from_prefix(names[i], tex);
            this.addChild(f);
            this.fishes.push(f);
        }
    }

    fish_from_prefix(prefix, tex) {
        const n = Fish.node();
        const animFrames = [];
        for (let i = 1; i <= 3; i++) {
            const c = CCSpriteFrame.frameWithTexture(
                tex,
                FishGenerator.fish_ss_spritesheet_rect_tar(`${prefix}${i}`)
            );
            animFrames.push(c);
        }
        n.runAction(Common.make_anim_frames(animFrames, 0.1));
        n.csf_setScale(0.5);
        n.setPosition(ccp(0, -100));
        return n;
    }

    update() {
        let activect = 0;
        for (let idx = 0; idx < this.fishes.length; idx++) {
            if (this.fishes[idx].wait === 0) {
                activect++;
            }
        }
        for (let idx = 0; idx < this.fishes.length; idx++) {
            this.fishes[idx].update(this.bwidth, this.bheight, activect);
        }
    }

    static fish_ss_spritesheet_rect_tar(tar) {
        return FileCache.get_cgrect_from_plist(TEX_FISH_SS, tar);
    }

    dealloc() {
        this.fishes.length = 0;
        this.removeAllChildrenWithCleanup(true);
    }
}
