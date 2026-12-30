import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    ccp,
    ccc3,
    CGPointZero,
    CGRectMake,
    clampf,
} from '../../cocos/index.js';
import { Common, CGPointAdd, TexRect } from '../../util/Common.js';
import { ObjectPool } from '../../util/ObjectPool.js';
import { Resource, TEX_NMENU_ITEMS, TEX_UI_INGAMEUI_SS, TEX_BLANK } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { MenuCommon, ClippingNode, TouchButton } from '../MenuCommon.js';
import { ShopListTouchButton } from '../ShopListTouchButton.js';

export class GenericListTouchButton extends ShopListTouchButton {
    constructor() {
        super();
        this.val = null;
        this.main_text = null;
        this.sub_text = null;
        this.disp_sprite = null;

        if (this.constructor === GenericListTouchButton) {
            TouchButton.prototype.cons_pt.call(
                this,
                CGPointZero,
                Resource.get_tex(TEX_NMENU_ITEMS),
                FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'tshop_vscrolltab'),
                null
            );
            this.setAnchorPoint(ccp(0.5, 0.5));

            this.main_text = Common.cons_label_pos(
                Common.pct_of_obj(this, 0.9, 0.9),
                ccc3(0, 0, 0),
                16,
                ''
            )
                .anchor_pt(ccp(1, 1))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
            this.addChild(this.main_text);

            this.sub_text = Common.cons_label_pos(
                Common.pct_of_obj(this, 0.9, 0.5),
                ccc3(200, 30, 30),
                13,
                ''
            )
                .anchor_pt(ccp(1, 1))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
            this.addChild(this.sub_text);

            this.disp_sprite = CCSprite.node().pos(Common.pct_of_obj(this, 0.25, 0.5));
            this.addChild(this.disp_sprite);

            this.csf_setScale(0.95);
            this.set_selected(false);
        }
    }

    static cons_pt(pt, texrect, val, tcb) {
        return ObjectPool.depool(GenericListTouchButton).cons_pt(pt, texrect, val, tcb);
    }

    repool() {
        if (this.constructor === GenericListTouchButton) {
            this.set_selected(false);
            this.val = null;
            this.cb = null;
            this.setTexture(Resource.get_tex(TEX_BLANK));
            ObjectPool.repool(this, GenericListTouchButton);
        }
    }

    cons_pt(pt, texrect, _val, tcb) {
        const rawBbox = FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'tshop_vscrolltab');
        const w = rawBbox.size.width * CC_CONTENT_SCALE_FACTOR();
        const h = rawBbox.size.height * CC_CONTENT_SCALE_FACTOR();

        this.setTexture(Resource.get_tex(TEX_NMENU_ITEMS));
        this.setTextureRect(rawBbox);
        this.setPosition(ccp(pt.x + w / 2.0, pt.y - h / 2.0));

        this.val = _val;
        this.cb = tcb;

        this.csf_setScale(0.95);

        this.disp_sprite.setTexture(texrect.tex);
        this.disp_sprite.setTextureRect(texrect.rect);
        this.set_selected(false);
        return this;
    }

    set_main_text(s) {
        this.main_text.set_label(s);
    }

    set_sub_text(s) {
        this.sub_text.set_label(s);
    }
}

export class InventoryLayerTabScrollList {
    constructor() {
        this.clipperholder = null;
        this.clipper = null;
        this.clipper_anchor = ccp(0, 0);
        this.clippedholder_y_min = 0;
        this.clippedholder_y_max = 0;
        this.can_scroll_down = null;
        this.can_scroll_up = null;

        this.is_scroll = false;
        this.last_scroll_pt = ccp(0, 0);
        this.scroll_move_ct = 0;
        this.vy = 0;

        this.touches = [];
        this.mult = 0;
    }

    static cons_parent(parent, add_to) {
        return new InventoryLayerTabScrollList().cons_parent(parent, add_to);
    }

    cons_parent(parent, add_to) {
        const divider = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'inventorydivider')
        );
        divider.setRotation(90);
        divider.setScale(0.475);
        divider.setPosition(Common.pct_of_obj(parent, 0.31, 0.5));
        add_to.addChild(divider);

        this.clipper = ClippingNode.node();

        const pbb = parent.boundingBox();
        const clipper_l_anchor = ccp(
            parent.position.x - pbb.size.width / 2.0,
            parent.position.y - pbb.size.height / 2.0
        );

        this.clipper.setClippingRegion(
            CGRectMake(
                clipper_l_anchor.x + 10,
                clipper_l_anchor.y + 13,
                pbb.size.width * 0.4 - 20,
                pbb.size.height * 0.96 - 20
            )
        );
        this.clipperholder = CCSprite.node();

        this.clipper_anchor = ccp(10, this.clipper.clippingRegion.size.height + 10);
        this.clippedholder_y_min = 0;
        this.clipper.addChild(this.clipperholder);

        this.can_scroll_down = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_UI_INGAMEUI_SS),
            FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'scroll_arrow')
        );
        this.can_scroll_down.setScaleY(-1);
        this.can_scroll_up = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_UI_INGAMEUI_SS),
            FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'scroll_arrow')
        );
        this.can_scroll_down.setPosition(Common.pct_of_obj(parent, 0.16, 0.035));
        this.can_scroll_up.setPosition(Common.pct_of_obj(parent, 0.16, 0.95));

        add_to.addChild(MenuCommon.cons_descaler_for(this.clipper, CGPointZero));
        add_to.addChild(this.can_scroll_down);
        add_to.addChild(this.can_scroll_up);

        this.is_scroll = false;
        this.touches = [];
        this.mult = 0;

        return this;
    }

    add_tab(tex, rect, main_text, sub_text, cb) {
        const rawBbox = FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'tshop_vscrolltab');
        const h = rawBbox.size.height * CC_CONTENT_SCALE_FACTOR();

        const tmp = GenericListTouchButton.cons_pt(
            ccp(this.clipper_anchor.x, this.clipper_anchor.y - h * this.mult),
            TexRect.cons_tex(tex, rect),
            cb,
            Common.cons_callback(this, 'sellist')
        ).set_screen_clipping_area(this.clipper.clippingRegion);

        tmp.set_main_text(main_text);
        tmp.set_sub_text(sub_text);

        if (h * (this.mult + 1) + 15 > this.clipper.clippingRegion.size.height) {
            this.clippedholder_y_max = Math.max(
                this.clippedholder_y_max,
                h * (this.mult + 1) + 15 - this.clipper.clippingRegion.size.height
            );
        }

        this.touches.push(tmp);
        this.clipperholder.addChild(tmp);
        this.mult++;

        return tmp;
    }

    get_num_tabs() {
        return this.touches.length;
    }

    clear_tabs() {
        for (let i = 0; i < this.touches.length; i++) {
            const btn = this.touches[i];
            this.clipperholder.removeChild(btn, true);
            btn.repool();
        }
        this.touches.length = 0;
        this.mult = 0;
        this.clippedholder_y_max = 0;
        this.clipperholder.setPosition(ccp(0, 0));
        this.vy = 0;
    }

    sellist(btn) {
        for (let i = 0; i < this.touches.length; i++) {
            const t = this.touches[i];
            if (t instanceof GenericListTouchButton) {
                t.set_selected(false);
            }
        }
        if (btn) {
            btn.set_selected(true);
            Common.run_callback(btn.val);
        }
    }

    update() {
        const neupos = CGPointAdd(ccp(0, this.vy), this.clipperholder.position);
        neupos.y = clampf(neupos.y, this.clippedholder_y_min, this.clippedholder_y_max);
        this.clipperholder.setPosition(neupos);
        this.vy *= 0.8;
        this.can_scroll_up.setVisible(neupos.y !== this.clippedholder_y_min);
        this.can_scroll_down.setVisible(neupos.y !== this.clippedholder_y_max);

        for (let i = 0; i < this.touches.length; i++) {
            const t = this.touches[i];
            if (t instanceof GenericListTouchButton) {
                t.update();
            }
        }
    }

    touch_begin(pt) {
        for (let i = this.touches.length - 1; i >= 0; i--) {
            this.touches[i].touch_begin(pt);
        }
        this.is_scroll = true;
        this.last_scroll_pt = pt;
        this.scroll_move_ct = 0;
    }

    touch_move(pt) {
        if (!this.is_scroll) return;
        const ydelta = ccp(0, -this.last_scroll_pt.y + pt.y);
        this.last_scroll_pt = pt;

        const sign = Common.sig(ydelta.y);
        let av = (15.0 * Math.min(Math.abs(ydelta.y), 30)) / 30.0;
        av /= Math.max(1, 8.0 - this.scroll_move_ct);
        this.vy += sign * av;
        this.scroll_move_ct++;
    }

    touch_end(_pt) {
        this.is_scroll = false;
    }

    dealloc() {
        this.clear_tabs();
    }
}
