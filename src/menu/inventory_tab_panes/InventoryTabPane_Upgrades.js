import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CCLabelTTF,
    ccp,
    ccc3,
    CGPointZero,
    CGSizeMake,
    UITextAlignmentLeft,
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import {
    GameItemCommon,
    Item_NOITEM,
    Item_Magnet,
    Item_Rocket,
    Item_Clock,
    Item_Shield,
} from '../../user/GameItemCommon.js';
import { UserInventory } from '../../user/UserInventory.js';
import { InventoryTabPane, MenuCommon, AnimatedTouchButton } from '../MenuCommon.js';
import { InventoryLayerTabScrollList } from './InventoryLayerTabScrollList.js';

export class InventoryTabPane_Upgrades extends InventoryTabPane {
    constructor() {
        super();
        this.list = null;
        this.name_disp = null;
        this.desc_disp = null;
        this.upgrade_disp_bg = null;
        this.upgrade_stars = [];
        this.selected_item = Item_NOITEM;
        this.touches = [];
    }

    static cons(parent) {
        return InventoryTabPane_Upgrades.node().cons(parent);
    }

    cons(parent) {
        this.list = InventoryLayerTabScrollList.cons_parent(parent, this);

        this.name_disp = Common.cons_label_pos(
            Common.pct_of_obj(parent, 0.4, 0.88),
            ccc3(205, 51, 51),
            24,
            'Upgrades'
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.name_disp.setAnchorPoint(ccp(0, 1));
        this.addChild(this.name_disp);

        this.desc_disp = CCLabelTTF.labelWithString(
            'Keep track of your upgrades to powerups here!',
            CGSizeMake(245, 0),
            UITextAlignmentLeft,
            'Carton Six',
            13
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.desc_disp.setPosition(Common.pct_of_obj(parent, 0.4, 0.7));
        this.desc_disp.setAnchorPoint(ccp(0, 1));
        this.desc_disp.setColor(ccc3(0, 0, 0));
        this.addChild(this.desc_disp);

        this.touches = [];
        const upgrade_disp_button = AnimatedTouchButton.cons_pt(
            CGPointZero,
            Resource.get_tex(TEX_UI_INGAMEUI_SS),
            FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'menu_upgrade_bg'),
            Common.cons_callback(this, 'goto_store')
        );
        this.touches.push(upgrade_disp_button);
        this.addChild(
            MenuCommon.cons_descaler_for(upgrade_disp_button, Common.pct_of_obj(parent, 0.65, 0.35))
        );
        this.upgrade_disp_bg = upgrade_disp_button;

        this.upgrade_stars = [];
        for (let i = 0; i < 3; i++) {
            const star = CCSprite.spriteWithTexture(
                Resource.get_tex(TEX_UI_INGAMEUI_SS),
                FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'menu_upgrade_locked')
            );
            star.setPosition(Common.pct_of_obj(this.upgrade_disp_bg, 0.3 + 0.2 * i, 0.375));
            this.upgrade_stars.push(star);
            this.upgrade_disp_bg.addChild(star);
        }
        this.upgrade_disp_bg.setVisible(false);

        this.selected_item = Item_NOITEM;

        const items = [
            [Item_Magnet, 'select_magnet'],
            [Item_Rocket, 'select_rocket'],
            [Item_Clock, 'select_clock'],
            [Item_Shield, 'select_shield'],
        ];
        for (let i = 0; i < items.length; i++) {
            const [it, sel] = items[i];
            const tr = GameItemCommon.texrect_from(it);
            this.list.add_tab(
                tr.tex,
                tr.rect,
                GameItemCommon.name_from(it),
                '',
                Common.cons_callback(this, sel)
            );
        }

        return this;
    }

    goto_store() {
        MenuCommon.goto_shop();
    }

    select_magnet() {
        this.selected_item = Item_Magnet;
        this.update_labels_and_buttons();
    }

    select_rocket() {
        this.selected_item = Item_Rocket;
        this.update_labels_and_buttons();
    }

    select_clock() {
        this.selected_item = Item_Clock;
        this.update_labels_and_buttons();
    }

    select_shield() {
        this.selected_item = Item_Shield;
        this.update_labels_and_buttons();
    }

    update_labels_and_buttons() {
        if (this.selected_item !== Item_NOITEM) {
            this.name_disp.setString(GameItemCommon.name_from(this.selected_item));
            this.desc_disp.setString('Upgrade to work better!');
            this.upgrade_disp_bg.setVisible(true);
            const level = UserInventory.get_upgrade_level(this.selected_item);
            for (let i = 0; i < this.upgrade_stars.length; i++) {
                const star = this.upgrade_stars[i];
                star.setTextureRect(
                    FileCache.get_cgrect_from_plist(
                        TEX_UI_INGAMEUI_SS,
                        level > i ? 'menu_upgrade_unlocked' : 'menu_upgrade_locked'
                    )
                );
            }
        } else {
            this.upgrade_disp_bg.setVisible(false);
        }
    }

    update() {
        if (!this.visible) return;
        this.list.update();
        for (let i = 0; i < this.touches.length; i++) {
            const b = this.touches[i];
            if (typeof b.update === 'function') b.update();
        }
    }

    touch_begin(pt) {
        if (!this.visible) return;
        this.list.touch_begin(pt);
        for (let i = 0; i < this.touches.length; i++) {
            if (this.touches[i].visible) this.touches[i].touch_begin(pt);
        }
    }

    touch_move(pt) {
        if (!this.visible) return;
        this.list.touch_move(pt);
    }

    touch_end(pt) {
        if (!this.visible) return;
        this.list.touch_end(pt);
        for (let i = 0; i < this.touches.length; i++) {
            if (this.touches[i].visible) this.touches[i].touch_end(pt);
        }
    }

    set_pane_open(t) {
        if (t) this.update_labels_and_buttons();
        this.setVisible(t);
    }

    dealloc() {
        if (this.list) this.list.clear_tabs();
    }
}
