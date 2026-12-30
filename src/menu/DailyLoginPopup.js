import { CCSprite, CCMenu, ccp, ccc3, CGPointZero } from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { Resource, TEX_NMENU_ITEMS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { Player } from '../game/player/Player.js';
import { BasePopup } from './BasePopup.js';
import { MenuCommon } from './MenuCommon.js';

export class DailyLoginPopup extends BasePopup {
    static cons() {
        return DailyLoginPopup.node().i_cons();
    }

    i_cons() {
        super.cons();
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

    static character_unlock_popup(key) {
        const p = DailyLoginPopup.cons();
        p.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(p, 0.5, 0.85),
                ccc3(30, 30, 30),
                32,
                'Character Unlocked!'
            )
        );
        p.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(p, 0.5, 0.72),
                ccc3(200, 30, 30),
                16,
                `Unlocked ${Player.get_full_name(key)}!`
            )
        );
        p.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(p, 0.65, 0.6),
                ccc3(200, 30, 30),
                16,
                'Special Power:'
            )
        );
        p.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(p, 0.65, 0.5),
                ccc3(30, 30, 30),
                14,
                `${Player.get_power_desc(key)}`
            )
        );
        const dogSpr = CCSprite.spriteWithTexture(
            Resource.get_tex(key),
            FileCache.get_cgrect_from_plist(key, 'run_0')
        );
        dogSpr.setPosition(Common.pct_of_obj(p, 0.3, 0.45));
        p.addChild(dogSpr);
        return p;
    }
}
