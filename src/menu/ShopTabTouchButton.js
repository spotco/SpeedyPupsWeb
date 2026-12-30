import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    ccp,
    ccc3,
    CGRectMake,
    CGRectContainsPoint,
} from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { Resource, TEX_NMENU_ITEMS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { AudioManager, SFX_MENU_UP } from '../util/AudioManager.js';
import { TouchButton } from './MenuCommon.js';

export class ShopTabTouchButton extends TouchButton {
    constructor() {
        super();
        this.tar_scale_y = 0.97;
        this.tabcover = null;
    }

    static cons_pt(pt, text, tcb) {
        return ShopTabTouchButton.node().cons_pt(pt, text, tcb);
    }

    cons_pt(pt, text, tcb) {
        super.cons_pt(
            pt,
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'tshop_tabpane_tab'),
            tcb
        );
        this.setAnchorPoint(ccp(0, 0));
        this.addChild(
            Common.cons_label_pos(Common.pct_of_obj(this, 0.5, 0.5), ccc3(0, 0, 0), 17, text).set_scale(
                1 / CC_CONTENT_SCALE_FACTOR()
            )
        );

        this.tabcover = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'tshop_tabcover')
        );
        this.tabcover.setPosition(Common.pct_of_obj(this, 0.5, 0));
        this.tabcover.setVisible(false);
        this.addChild(this.tabcover);

        this.tar_scale_y = 0.97;
        this.setScale(1);

        return this;
    }

    touch_begin(pt) {
        const local = this.convertToNodeSpace(pt);
        const hitrect = this.hit_rect_local();
        if (CGRectContainsPoint(hitrect, local)) {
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

    update() {
        this.setScaleY((this.tar_scale_y - this.scaleY) / 3.0 + this.scaleY);
    }

    set_selected(t) {
        if (t) {
            this.tar_scale_y = 1.05;
            if (this.tabcover) this.tabcover.setVisible(true);
        } else {
            this.tar_scale_y = 0.95;
            if (this.tabcover) this.tabcover.setVisible(false);
        }
    }

    hit_rect_local() {
        const rect = super.hit_rect_local();
        return CGRectMake(
            rect.origin.x,
            rect.origin.y,
            rect.size.width * CC_CONTENT_SCALE_FACTOR(),
            rect.size.height + 30
        );
    }
}
