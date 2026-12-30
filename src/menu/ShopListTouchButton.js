import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    ccp,
    ccc3,
    CGPointZero,
    CGRectMake,
    CGRectContainsPoint,
} from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { ObjectPool } from '../util/ObjectPool.js';
import { Resource, TEX_NMENU_ITEMS, TEX_BLANK } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { AudioManager, SFX_MENU_UP } from '../util/AudioManager.js';
import { TouchButton } from './MenuCommon.js';
import { IAPItemInfo } from './ShopRecord.js';

export class ShopListTouchButton extends TouchButton {
    constructor() {
        super();
        this.has_clipping_area = false;
        this.clipping_area = CGRectMake(0, 0, 0, 0);
        this.tar_scale = 0.85;
        this.sto_info = null;
        this.name_disp = null;
        this.price_disp = null;
        this.disp_sprite = null;

        if (this.constructor === ShopListTouchButton) {
            super.cons_pt(
                CGPointZero,
                Resource.get_tex(TEX_NMENU_ITEMS),
                FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'tshop_vscrolltab'),
                null
            );

            this.setAnchorPoint(ccp(0.5, 0.5));
            this.csf_setScale(0.95);

            this.name_disp = Common.cons_label_pos(
                Common.pct_of_obj(this, 0.9, 0.9),
                ccc3(0, 0, 0),
                16,
                ''
            )
                .anchor_pt(ccp(1, 1))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
            this.addChild(this.name_disp);

            this.price_disp = Common.cons_label_pos(
                Common.pct_of_obj(this, 0.9, 0.5),
                ccc3(200, 30, 30),
                13,
                ''
            )
                .anchor_pt(ccp(1, 1))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
            this.addChild(this.price_disp);

            this.disp_sprite = CCSprite.node().pos(Common.pct_of_obj(this, 0.25, 0.5));
            this.addChild(this.disp_sprite);
        }
    }

    static cons_pt(pt, info, tcb) {
        return ObjectPool.depool(ShopListTouchButton).cons_pt(pt, info, tcb);
    }

    repool() {
        if (this.constructor === ShopListTouchButton) {
            this.set_selected(false);
            this.sto_info = null;
            this.cb = null;
            this.setTexture(Resource.get_tex(TEX_BLANK));
            ObjectPool.repool(this, ShopListTouchButton);
        }
    }

    cons_pt(pt, info, tcb) {
        const bbox = FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'tshop_vscrolltab');
        this.setTexture(Resource.get_tex(TEX_NMENU_ITEMS));
        this.setTextureRect(bbox);
        this.setPosition(
            ccp(
                pt.x + (bbox.size.width / 2.0) * CC_CONTENT_SCALE_FACTOR(),
                pt.y - (bbox.size.height / 2.0) * CC_CONTENT_SCALE_FACTOR()
            )
        );
        this.sto_info = info;
        this.cb = tcb;
        this.set_selected(false);

        if (info instanceof IAPItemInfo) {
            this.name_disp.set_label(info.short_name);
            this.price_disp.set_label(info.iap_price);
            this.disp_sprite.setTexture(info.tex);
            this.disp_sprite.setTextureRect(info.rect);
        } else if (info) {
            this.name_disp.set_label(info.short_name);
            this.price_disp.set_label(`${info.price}`);
            this.disp_sprite.setTexture(info.tex);
            this.disp_sprite.setTextureRect(info.rect);
        }

        return this;
    }

    set_screen_clipping_area(clippingrect) {
        this.has_clipping_area = true;
        this.clipping_area = clippingrect;
        return this;
    }

    touch_begin(pt) {
        const scrn_pt = pt;
        const local = this.convertToNodeSpace(pt);
        const hitrect = this.hit_rect_local();
        if (CGRectContainsPoint(hitrect, local)) {
            if (this.has_clipping_area && !CGRectContainsPoint(this.clipping_area, scrn_pt)) {
                return;
            }
            if (this.cb && this.cb.target) {
                if (typeof this.cb.selector === 'function') {
                    this.cb.selector.call(this.cb.target, this);
                } else if (typeof this.cb.target[this.cb.selector] === 'function') {
                    this.cb.target[this.cb.selector](this);
                }
            }
            AudioManager.playsfx(SFX_MENU_UP);
        }
    }

    hit_rect_local() {
        const bb = this.boundingBox();
        const sc = Math.abs(this.scale) || 1;
        return CGRectMake(0, 0, bb.size.width / sc, bb.size.height / sc);
    }

    update() {
        this.csf_setScale((this.tar_scale - this.csf_scale()) / 3.0 + this.csf_scale());
    }

    set_selected(t) {
        if (t) {
            this.tar_scale = 1;
            if (this.parent) this.parent.reorderChild(this, 5);
        } else {
            this.tar_scale = 0.85;
            if (this.parent) this.parent.reorderChild(this, 2);
        }
    }
}
