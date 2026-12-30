import { CCLayer, CCSprite, ccp, ccc3, CGPointZero } from '../cocos/index.js';
import {
    GEventDispatcher,
    GEventType_DASH,
    GEventType_JUMP,
    GEventType_GAME_TICK,
    GEventType_UIANIM_TICK
} from './GEventDispatcher.js';
import { Resource, TEX_BLANK, TEX_PARTICLES } from './Resource.js';
import { FileCache } from './FileCache.js';

const MAX_TRAIL_POINTS = 15;
const MIN_SEG_DIST = 5;

export class TouchTrackingLayer extends CCLayer {
    constructor() {
        super();
        this.isTouchEnabled = true;
        this.lasttouchbegin = ccp(CGPointZero.x, CGPointZero.y);
        this.dispdashct = 0;

        this._trailSprites = [];
        this._trailAlphas = [];
        this._trailIdx = 0;
        this._lastTrailPos = null;

        const blankTex = Resource.get_tex(TEX_BLANK);
        const partTex = Resource.get_tex(TEX_PARTICLES);
        const greyRect = FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'grey_particle');

        for (let i = 0; i < MAX_TRAIL_POINTS; i++) {
            const dot = CCSprite.spriteWithTexture(blankTex);
            dot.setColor(ccc3(255, 255, 255));
            dot.setOpacity(0);
            dot.setScale(5 / Math.max(1, dot.contentSize.width || 1));
            dot.setVisible(false);
            this.addChild(dot);
            this._trailSprites.push(dot);
            this._trailAlphas.push(0);
        }

        this.touchb = CCSprite.spriteWithTexture(partTex, greyRect);
        this.addChild(this.touchb);
        this.touchb.setOpacity(0);

        GEventDispatcher.add_listener(this);
    }

    static node() {
        return new TouchTrackingLayer();
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        if (super.onExit) super.onExit();
    }

    dispatch_event(e) {
        if (e.type === GEventType_DASH) {
            this.dispdashct = 20;
        } else if (e.type === GEventType_JUMP) {
            this.touchb.setPosition(this.lasttouchbegin);
            this.touchb.setOpacity(255);
            this.touchb.setScale(5);
        } else if (e.type === GEventType_GAME_TICK || e.type === GEventType_UIANIM_TICK) {
            this.update();
        }
    }

    update() {
        const showTrail = this.dispdashct > 0;
        if (showTrail) {
            this.dispdashct--;
        }

        for (let i = 0; i < MAX_TRAIL_POINTS; i++) {
            if (this._trailAlphas[i] > 0) {
                this._trailAlphas[i] = Math.max(0, this._trailAlphas[i] - 255 / 12);
                const spr = this._trailSprites[i];
                spr.setVisible(showTrail && this._trailAlphas[i] > 1);
                spr.setOpacity(this._trailAlphas[i]);
            } else {
                this._trailSprites[i].setVisible(false);
            }
        }

        if (this.touchb.opacity > 20) {
            this.touchb.setOpacity(this.touchb.opacity / 1.05);
        } else {
            this.touchb.setOpacity(0);
        }

        if (this.touchb.scale > 0.5) {
            this.touchb.setScale(this.touchb.scale / 1.05);
        } else {
            this.touchb.setScale(0.5);
        }
    }

    _pushTrailPoint(pt) {
        if (this._lastTrailPos) {
            const dx = pt.x - this._lastTrailPos.x;
            const dy = pt.y - this._lastTrailPos.y;
            if (dx * dx + dy * dy < MIN_SEG_DIST * MIN_SEG_DIST) {
                return;
            }
        }
        this._lastTrailPos = ccp(pt.x, pt.y);
        const spr = this._trailSprites[this._trailIdx];
        spr.setPosition(pt);
        spr.setOpacity(255);
        spr.setVisible(this.dispdashct > 0);
        this._trailAlphas[this._trailIdx] = 255;
        this._trailIdx = (this._trailIdx + 1) % MAX_TRAIL_POINTS;
    }

    ccTouchesBegan(touches, _event) {
        if (!touches || touches.length === 0) return;
        const t = touches[touches.length - 1];
        const pt = typeof this.convertTouchToNodeSpace === 'function'
            ? this.convertTouchToNodeSpace(t)
            : (t.location || t);
        if (pt) {
            this.lasttouchbegin = ccp(pt.x, pt.y);
            this._lastTrailPos = ccp(pt.x, pt.y);
        }
    }

    ccTouchesMoved(touches, _event) {
        if (!touches || touches.length === 0) return;
        const t = touches[touches.length - 1];
        const pt = typeof this.convertTouchToNodeSpace === 'function'
            ? this.convertTouchToNodeSpace(t)
            : (t.location || t);
        if (pt) {
            this._pushTrailPoint(pt);
        }
    }
}
