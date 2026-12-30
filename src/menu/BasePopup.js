import {
    CC_CONTENT_SCALE_FACTOR,
    CSF_CCSprite,
    CCLabelTTF,
    CCMenu,
    CGPointZero,
} from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS, TEX_NMENU_ITEMS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { MenuCommon } from './MenuCommon.js';

export class BasePopup extends CSF_CCSprite {
    static cons() {
        return BasePopup.node().cons();
    }

    cons() {
        this.setTexture(Resource.get_tex(TEX_UI_INGAMEUI_SS));
        this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'popup_back'));
        this.setPosition(Common.screen_pctwid(0.5, 0.5));
        return this;
    }

    add_close_button(on_close) {
        const closebutton = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_closebutton',
            on_close ? on_close.target : null,
            on_close ? on_close.selector : null,
            CGPointZero
        );
        closebutton.setScale(1);
        closebutton.setPosition(Common.pct_of_obj(this, 0.975, 0.95));
        const invmh = CCMenu.menuWithItems(closebutton);
        invmh.setPosition(CGPointZero);
        this.addChild(invmh);
    }

    addChild(node, z, tag) {
        if (node && node.constructor === CCLabelTTF) {
            node.setScale(1 / CC_CONTENT_SCALE_FACTOR());
        }
        super.addChild(node, z, tag);
    }

    update() {}

    dealloc() {
        this.removeAllChildrenWithCleanup(true);
    }
}
