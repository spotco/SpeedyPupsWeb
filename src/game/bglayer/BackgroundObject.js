import {
    CCNode,
    CSF_CCSprite,
    CGPointZero,
    CGRectMake,
    ccp,
    clampf
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_BG_STARS } from '../../util/Resource.js';

const GL_LINEAR = 0x2601;
const GL_REPEAT = 0x2901;
const GL_CLAMP_TO_EDGE = 0x812F;

export class BGLayerSet extends CCNode {
    constructor() {
        super();
        this.fadein_ct = 0;
        this.fadeout_ct = 0;
        this.ct = 0;
    }

    set_scrollup_pct(_pct) {}

    set_day_night_color(_pct) {}

    update(_g, _curx, _cury) {}

    fadeout_in(ticks) {
        this.fadein_ct = 0;
        this.fadeout_ct = ticks;
        this.ct = ticks;
        this.setVisible(true);
        this.set_opacity(1);
    }

    fadein_in(ticks) {
        this.fadein_ct = ticks;
        this.fadeout_ct = 0;
        this.ct = ticks;
        this.setVisible(true);
        this.set_opacity(0);
    }

    update_fadeout() {
        if (this.fadein_ct > 0) {
            this.ct--;
            this.set_opacity(1 - this.ct / this.fadein_ct);
            if (this.ct === 0) {
                this.fadein_ct = 0;
            }
        } else if (this.fadeout_ct > 0) {
            this.ct--;
            this.set_opacity(this.ct / this.fadeout_ct);
            if (this.ct === 0) {
                this.setVisible(false);
                this.fadeout_ct = 0;
            }
        }
    }

    set_opacity(pct) {
        for (let i = 0; i < this.children.length; i++) {
            const c = this.children[i];
            if (c && typeof c.setOpacity === 'function') {
                c.setOpacity(pct * 255);
            }
        }
    }
}

export class BackgroundObject extends CSF_CCSprite {
    constructor() {
        super();
        this.scrollspd_x = 0;
        this.scrollspd_y = 0;
        this.clamp_y_min = -600;
        this.clamp_y_max = 0;
    }

    static backgroundFromTex(tex, spdx, spdy) {
        if (tex && typeof tex.setTexParameters === 'function') {
            tex.setTexParameters({
                minFilter: GL_LINEAR,
                magFilter: GL_LINEAR,
                wrapS: GL_REPEAT,
                wrapT: GL_CLAMP_TO_EDGE
            });
        }

        const bg = BackgroundObject.spriteWithTexture(tex).cons();
        bg.scrollspd_x = spdx;
        bg.scrollspd_y = spdy;

        bg.setPosition(CGPointZero);
        bg.setAnchorPoint(CGPointZero);
        const sc = Common.scale_from_default();
        bg.setScaleX(sc.x);
        bg.setScaleY(sc.y);

        return bg;
    }

    cons() {
        this.clamp_y_min = -600;
        this.clamp_y_max = 0;
        return this;
    }

    set_clamp_y_min(min, max) {
        this.clamp_y_min = min;
        this.clamp_y_max = max;
        return this;
    }

    update_posx(posx, posy) {
        const tex = this.texture;
        let xpos = 0;
        if (tex && tex.pixelsWide > 0) {
            const scaled = posx * this.scrollspd_x;
            const truncated = Math.trunc(scaled);
            xpos = (truncated % tex.pixelsWide) + (scaled - truncated);
        }

        const curHeight = this.textureRect.size.height || (tex ? tex.contentSize.height : 0);
        this.setTextureRect(CGRectMake(xpos, 0, Common.SCREEN().width, curHeight));
        this.setPosition(ccp(0, clampf(-posy * this.scrollspd_y, this.clamp_y_min, this.clamp_y_max)));
    }
}

export class StarsBackgroundObject extends BackgroundObject {
    static cons() {
        return StarsBackgroundObject.node();
    }

    constructor() {
        super();
        const tex = Resource.get_tex(TEX_BG_STARS);
        this.setTexture(tex);
        if (tex && tex.loaded) {
            this.setTextureRect(CGRectMake(0, 0, tex.contentSize.width, tex.contentSize.height));
        }
        this.setScale(Common.scale_from_default().x);
        this.setAnchorPoint(ccp(0, 1));
        this.setPosition(Common.screen_pctwid(0, 1));
    }

    update_posx(_posx, _posy) {}
}
