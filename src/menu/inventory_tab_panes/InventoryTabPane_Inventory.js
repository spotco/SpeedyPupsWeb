import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CCLabelTTF,
    CCMenu,
    CCMenuItemSprite,
    ccp,
    ccc3,
    CGPointZero,
    CGSizeMake,
    UITextAlignmentLeft,
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_NMENU_ITEMS, TEX_ITEM_SS, TEX_UI_INGAMEUI_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_MENU_UP } from '../../util/AudioManager.js';
import { GEventDispatcher, GEvent, GEventType_MENU_INVENTORY } from '../../util/GEventDispatcher.js';
import {
    GameItemCommon,
    Item_NOITEM,
    Item_Magnet,
    Item_Rocket,
    Item_Clock,
    Item_Shield,
} from '../../user/GameItemCommon.js';
import { UserInventory } from '../../user/UserInventory.js';
import {
    InventoryTabPane,
    InventoryLayerTab_Index_Prizes,
    MenuCommon,
    AnimatedTouchButton,
} from '../MenuCommon.js';
import { InventoryLayerTabScrollList } from './InventoryLayerTabScrollList.js';

export class InventoryTabPane_Inventory extends InventoryTabPane {
    constructor() {
        super();
        this.list = null;
        this.touches = [];
        this.equip_button = null;
        this.equipped_label = null;
        this.name_disp = null;
        this.desc_disp = null;
        this.selected_item = Item_NOITEM;
        this.added_items = new Set();
        this.bones_button = null;
        this.coins_button = null;
        this.wheel_ad_button = null;
    }

    static cons(parent) {
        return InventoryTabPane_Inventory.node().cons(parent);
    }

    cons(parent) {
        this.list = InventoryLayerTabScrollList.cons_parent(parent, this);
        this.touches = [];
        this.added_items = new Set();

        this.name_disp = Common.cons_label_pos(
            Common.pct_of_obj(parent, 0.4, 0.88),
            ccc3(205, 51, 51),
            24,
            'Inventory'
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.name_disp.setAnchorPoint(ccp(0, 1));
        this.addChild(this.name_disp);

        this.desc_disp = CCLabelTTF.labelWithString(
            "You'll find items you collect here.\nCheck out the store to buy stuff!",
            CGSizeMake(245, 0),
            UITextAlignmentLeft,
            'Carton Six',
            13
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.desc_disp.setPosition(Common.pct_of_obj(parent, 0.4, 0.7));
        this.desc_disp.setAnchorPoint(ccp(0, 1));
        this.desc_disp.setColor(ccc3(0, 0, 0));
        this.addChild(this.desc_disp);

        this.equip_button = AnimatedTouchButton.cons_pt(
            CGPointZero,
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'nmenu_shoptab'),
            Common.cons_callback(this, 'equip_button_press')
        );
        this.equip_button.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(this.equip_button, 0.5, 0.5),
                ccc3(0, 0, 0),
                18,
                'Equip'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );
        this.addChild(
            MenuCommon.cons_descaler_for(this.equip_button, Common.pct_of_obj(parent, 0.875, 0.125))
        );
        this.touches.push(this.equip_button);
        this.equip_button.setVisible(false);

        this.equipped_label = Common.cons_label_pos(
            Common.pct_of_obj(parent, 0.875, 0.125),
            ccc3(205, 51, 51),
            18,
            'Equipped'
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.addChild(this.equipped_label);
        this.equipped_label.setVisible(false);

        this.selected_item = Item_NOITEM;

        this.cons_wheel_button(parent);
        this.update_available_items();

        return this;
    }

    update_available_items() {
        const bones = 'Bones';
        if (!this.added_items.has(bones)) {
            this.bones_button = this.list.add_tab(
                Resource.get_tex(TEX_ITEM_SS),
                FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'goldenbone'),
                bones,
                '',
                Common.cons_callback(this, 'select_bones')
            );
            this.added_items.add(bones);
        }

        const coins = 'Coins';
        if (!this.added_items.has(coins)) {
            this.coins_button = this.list.add_tab(
                Resource.get_tex(TEX_ITEM_SS),
                FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'star_coin'),
                coins,
                '',
                Common.cons_callback(this, 'select_coins')
            );
            this.added_items.add(coins);
        }

        const items = [
            [Item_Magnet, 'select_magnet'],
            [Item_Rocket, 'select_rocket'],
            [Item_Clock, 'select_clock'],
            [Item_Shield, 'select_shield'],
        ];
        for (let i = 0; i < items.length; i++) {
            const [itemType, cbName] = items[i];
            const itemName = GameItemCommon.name_from(itemType);
            if (!this.added_items.has(itemName) && UserInventory.get_item_owned(itemType)) {
                const tr = GameItemCommon.texrect_from(itemType);
                this.list.add_tab(
                    tr.tex,
                    tr.rect,
                    itemName,
                    '',
                    Common.cons_callback(this, cbName)
                );
                this.added_items.add(itemName);
            }
        }

        this.update_labels_and_buttons();
    }

    equip_button_press() {
        if (this.selected_item !== Item_NOITEM) {
            UserInventory.set_equipped_gameitem(this.selected_item);
            AudioManager.playsfx(SFX_MENU_UP);
        }
        this.update_labels_and_buttons();
    }

    select_bones() {
        this.selected_item = Item_NOITEM;
        this.update_labels_and_buttons();
        this.name_disp.setString('Bones');
        this.desc_disp.setString(
            "You'll find these in game everywhere. Spend 'em on the Wheel of Prizes for a chance at something great!"
        );
        this.wheel_ad_button.setVisible(true);
    }

    select_coins() {
        this.selected_item = Item_NOITEM;
        this.update_labels_and_buttons();
        this.name_disp.setString('Coins');
        this.desc_disp.setString(
            "Use these to continue after a game over, or to buy goodies from the store. Find 'em in game or win 'em from the Wheel of Prizes!"
        );
        this.wheel_ad_button.setVisible(true);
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
            if (this.wheel_ad_button) this.wheel_ad_button.setVisible(false);
            if (this.selected_item === UserInventory.get_equipped_gameitem()) {
                this.equip_button.setVisible(false);
                this.equipped_label.setVisible(true);
            } else {
                this.equip_button.setVisible(true);
                this.equipped_label.setVisible(false);
            }
            this.name_disp.setString(GameItemCommon.name_from(this.selected_item));
            this.desc_disp.setString(
                `Equip to use at start. Power: ${GameItemCommon.description_from(this.selected_item)}`
            );
        } else {
            if (this.equip_button) this.equip_button.setVisible(false);
            if (this.equipped_label) this.equipped_label.setVisible(false);
        }

        if (this.bones_button) {
            this.bones_button.set_sub_text(`${UserInventory.get_current_bones()}`);
        }
        if (this.coins_button) {
            this.coins_button.set_sub_text(`${UserInventory.get_current_coins()}`);
        }
    }

    setVisible(visible) {
        if (visible) {
            this.update_available_items();
        }
        super.setVisible(visible);
    }

    update() {
        if (!this.visible) return;
        this.list.update();
        for (let i = 0; i < this.touches.length; i++) {
            const obj = this.touches[i];
            if (typeof obj.update === 'function') obj.update();
        }
    }

    touch_begin(pt) {
        if (!this.visible) return;
        this.list.touch_begin(pt);
        for (let i = 0; i < this.touches.length; i++) {
            this.touches[i].touch_begin(pt);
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
            this.touches[i].touch_end(pt);
        }
    }

    set_pane_open(t) {
        this.setVisible(t);
    }

    cons_wheel_button(parent) {
        const spinRect = FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'spinbutton_0');
        const normal = CCSprite.spriteWithTexture(Resource.get_tex(TEX_UI_INGAMEUI_SS), spinRect);
        normal.addChild(MenuCommon.wheel_of_prizes_button_sprite().anchor_pt(ccp(0, 0)));

        const selected = CCSprite.spriteWithTexture(Resource.get_tex(TEX_UI_INGAMEUI_SS), spinRect);
        selected.addChild(MenuCommon.wheel_of_prizes_button_sprite().anchor_pt(ccp(0, 0)));

        Common.set_zoom_pos_align(normal, selected, 1.2);

        this.wheel_ad_button = CCMenuItemSprite.itemFromNormalSprite(
            normal,
            selected,
            this,
            'open_wheel'
        );
        this.wheel_ad_button.setScale(0.6);
        this.wheel_ad_button.setAnchorPoint(ccp(0.5, 0.5));
        this.wheel_ad_button.setPosition(Common.pct_of_obj(parent, 0.825, 0.2));

        const menu = CCMenu.menuWithItems(this.wheel_ad_button);
        menu.setPosition(CGPointZero);
        this.addChild(menu);
        this.wheel_ad_button.setVisible(false);
    }

    open_wheel() {
        GEventDispatcher.push_event(
            GEvent.cons_type(GEventType_MENU_INVENTORY).add_i1(InventoryLayerTab_Index_Prizes, 0)
        );
    }

    dealloc() {
        this.coins_button = null;
        this.bones_button = null;
        if (this.list) this.list.clear_tabs();
    }
}
