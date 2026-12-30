import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    ccp,
    ccc3,
    CGRectMake,
    CGRectZero,
} from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { Resource, TEX_NMENU_ITEMS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { TouchButton } from './MenuCommon.js';

export class InventoryLayerTab extends TouchButton {
    constructor() {
        super();
        this.tar_scale_y = 0.97;
        this.tabcover = null;
    }

    static cons_pt(pt, str, cb) {
        return InventoryLayerTab.node().cons_pt(pt, str, cb);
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
            Common.cons_label_pos(
                Common.pct_of_obj(this, 0.5 / CC_CONTENT_SCALE_FACTOR(), 0.25),
                ccc3(0, 0, 0),
                14,
                text
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );

        this.tar_scale_y = 0.97;

        this.tabcover = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'tshop_tabcover')
        );
        this.tabcover.setPosition(
            Common.pct_of_obj(this, 0.5 / CC_CONTENT_SCALE_FACTOR(), 0)
        );
        this.tabcover.setVisible(false);
        this.addChild(this.tabcover);

        this.setScale(1);
        return this;
    }

    set_selected(t) {
        this.tar_scale_y = t ? 1.1 : 0.95;
        if (this.tabcover) this.tabcover.setVisible(t);
    }

    update() {
        this.setScaleY((this.tar_scale_y - this.scaleY) / 3.0 + this.scaleY);
    }

    boundingBox() {
        const rtv = super.boundingBox();
        return CGRectMake(
            rtv.origin.x,
            rtv.origin.y,
            rtv.size.width * CC_CONTENT_SCALE_FACTOR(),
            rtv.size.height + 30
        );
    }
}

export class PollingButton extends TouchButton {
    constructor() {
        super();
        this.poll = null;
        this.yes = CGRectZero;
        this.no = CGRectZero;
    }

    static cons_pt(pt, texkey, yeskey, nokey, poll, click) {
        return PollingButton.node().cons_pt(pt, texkey, yeskey, nokey, poll, click);
    }

    cons_pt(_pt, _texkey, _yeskey, _nokey, _poll, _click) {
        this.yes = FileCache.get_cgrect_from_plist(_texkey, _yeskey);
        this.no = FileCache.get_cgrect_from_plist(_texkey, _nokey);
        this.poll = _poll;

        super.cons_pt(_pt, Resource.get_tex(_texkey), CGRectZero, _click);
        this.setTextureRect(this._eval_poll() ? this.yes : this.no);
        return this;
    }

    _eval_poll() {
        if (!this.poll) return false;
        if (typeof this.poll === 'function') return Boolean(this.poll());
        if (this.poll.target) {
            if (typeof this.poll.selector === 'function') {
                return Boolean(this.poll.selector.call(this.poll.target));
            }
            if (typeof this.poll.target[this.poll.selector] === 'function') {
                return Boolean(this.poll.target[this.poll.selector]());
            }
        }
        return false;
    }

    on_touch() {
        super.on_touch();
        this.setTextureRect(this._eval_poll() ? this.yes : this.no);
    }
}
