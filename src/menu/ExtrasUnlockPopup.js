import { CCSprite, CCMenu, ccp, ccc3, CGPointZero } from '../cocos/index.js';
import { Common, CGPointAdd } from '../util/Common.js';
import { TEX_NMENU_ITEMS } from '../util/Resource.js';
import { ExtrasManager } from '../user/ExtrasManager.js';
import { BasePopup } from './BasePopup.js';
import { MenuCommon } from './MenuCommon.js';

export class ExtrasUnlockPopup extends BasePopup {
    static cons_unlocking(key) {
        return ExtrasUnlockPopup.node().cons_unlocking(key);
    }

    cons_unlocking(key) {
        super.cons();

        this.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(this, 0.5, 0.875),
                ccc3(30, 30, 30),
                35,
                'Extra Get!'
            )
        );

        const type = ExtrasManager.type_for_key(key);

        this.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(this, 0.5, 0.75),
                ccc3(20, 20, 20),
                15,
                'Unlocked an extra!'
            )
        );

        const name = Common.cons_label_pos(
            Common.pct_of_obj(this, 0.5, 0.6),
            ccc3(200, 30, 30),
            20,
            `"${ExtrasManager.name_for_key(key)}"`
        ).anchor_pt(ccp(0.5, 0.5));
        this.addChild(name);

        const tr = ExtrasManager.texrect_for_type(type);
        const halfW = name.boundingBox().size.width / 2;

        const iconl = CCSprite.spriteWithTexture(tr.tex, tr.rect);
        iconl.setScale(1);
        iconl.setPosition(CGPointAdd(name.position, ccp(-halfW - 25, 0)));

        const iconr = CCSprite.spriteWithTexture(tr.tex, tr.rect);
        iconr.setScale(1);
        iconr.setPosition(CGPointAdd(name.position, ccp(halfW + 25, 0)));

        this.addChild(iconl);
        this.addChild(iconr);

        this.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(this, 0.5, 0.45),
                ccc3(20, 20, 20),
                12,
                '(View it in your inventory extras page)'
            )
        );

        return this;
    }

    add_close_button(on_close) {
        super.add_close_button(on_close);

        const closebutton = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_okbutton',
            on_close ? on_close.target : null,
            on_close ? on_close.selector : null,
            CGPointZero
        );
        closebutton.setScale(0.8);
        closebutton.setAnchorPoint(ccp(0.5, 0));
        closebutton.setPosition(Common.pct_of_obj(this, 0.5, 0.05));
        const invmh = CCMenu.menuWithItems(closebutton);
        invmh.setPosition(CGPointZero);
        this.addChild(invmh);
    }
}
