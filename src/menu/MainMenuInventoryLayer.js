import {
    CC_CONTENT_SCALE_FACTOR,
    CCLayer,
    CSF_CCSprite,
    CCMenu,
    ccp,
    CGPointZero,
} from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { Resource, TEX_NMENU_ITEMS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { AudioManager, BGM_GROUP_MENU, SFX_MENU_UP, SFX_MENU_DOWN } from '../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_MENU_INVENTORY,
    GeventType_MENU_UPDATE_INVENTORY,
    GEventType_MENU_TICK,
    GEVentType_MENU_CLOSE_INVENTORY,
} from '../util/GEventDispatcher.js';
import {
    MenuCommon,
    InventoryTabPane,
    InventoryLayerTab_Index,
    InventoryLayerTab_Index_Inventory,
    InventoryLayerTab_Index_Upgrades,
    InventoryLayerTab_Index_Settings,
    InventoryLayerTab_Index_Prizes,
    InventoryLayerTab_Index_Extras,
} from './MenuCommon.js';
import { InventoryLayerTab } from './InventoryLayerTab.js';
import { InventoryTabPane_Inventory } from './inventory_tab_panes/InventoryTabPane_Inventory.js';
import { InventoryTabPane_Upgrades } from './inventory_tab_panes/InventoryTabPane_Upgrades.js';
import { InventoryTabPane_Settings } from './inventory_tab_panes/InventoryTabPane_Settings.js';
import { InventoryTabPane_Prizes } from './inventory_tab_panes/InventoryTabPane_Prizes.js';
import { InventoryTabPane_Extras } from './inventory_tab_panes/InventoryTabPane_Extras.js';

export {
    InventoryTabPane,
    InventoryLayerTab_Index,
    InventoryLayerTab_Index_Inventory,
    InventoryLayerTab_Index_Upgrades,
    InventoryLayerTab_Index_Settings,
    InventoryLayerTab_Index_Prizes,
    InventoryLayerTab_Index_Extras,
};

export class MainMenuInventoryLayer extends CCLayer {
    static cons() {
        return MainMenuInventoryLayer.node();
    }

    constructor() {
        super();
        this.inventory_window = null;
        this.tabs = [];
        this.tab_inventory_btn = null;
        this.tab_upgrades_btn = null;
        this.tab_settings_btn = null;
        this.tab_prizes_btn = null;
        this.tab_extras_btn = null;

        this.tabpanes = [];
        this.tabpane_inventory = null;
        this.tabpane_upgrades = null;
        this.tabpane_settings = null;
        this.tabpane_prizes = null;
        this.tabpane_extras = null;

        GEventDispatcher.add_listener(this);

        this.inventory_window = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'nmenu_inventorypane')
        );
        this.inventory_window.setPosition(Common.screen_pctwid(0.5, 0.55));
        this.addChild(this.inventory_window);

        const closebutton = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_closebutton',
            this,
            'close',
            CGPointZero
        );
        closebutton.setScale(1);
        closebutton.setPosition(Common.pct_of_obj(this.inventory_window, 0.975, 0.95));
        const invmh = CCMenu.menuWithItems(closebutton);
        invmh.setPosition(CGPointZero);
        this.inventory_window.addChild(invmh);
        this.inventory_window.setVisible(false);

        this.cons_panes();
        this.cons_tabs();
    }

    cons_panes() {
        this.tabpanes = [];

        this.tabpane_inventory = InventoryTabPane_Inventory.cons(this.inventory_window);
        this.tabpane_upgrades = InventoryTabPane_Upgrades.cons(this.inventory_window);
        this.tabpane_settings = InventoryTabPane_Settings.cons(this.inventory_window);
        this.tabpane_prizes = InventoryTabPane_Prizes.cons(this.inventory_window);
        this.tabpane_extras = InventoryTabPane_Extras.cons(this.inventory_window);

        this.inventory_window.addChild(this.tabpane_inventory);
        this.inventory_window.addChild(this.tabpane_upgrades);
        this.inventory_window.addChild(this.tabpane_settings);
        this.inventory_window.addChild(this.tabpane_prizes);
        this.inventory_window.addChild(this.tabpane_extras);

        this.tabpanes.push(
            this.tabpane_inventory,
            this.tabpane_upgrades,
            this.tabpane_settings,
            this.tabpane_prizes,
            this.tabpane_extras
        );

        for (let i = 0; i < this.tabpanes.length; i++) {
            this.tabpanes[i].set_pane_open(false);
        }
        this.tabpane_inventory.set_pane_open(true);
    }

    cons_tabs() {
        this.tabs = [];
        const lefttab_pos = Common.pct_of_obj(this.inventory_window, 0, 0.985);
        this.tab_inventory_btn = InventoryLayerTab.cons_pt(
            ccp(lefttab_pos.x + 1, lefttab_pos.y),
            'Inventory',
            Common.cons_callback(this, 'tab_inventory')
        );

        const tabWidth = this.tab_inventory_btn.boundingBox().size.width / CC_CONTENT_SCALE_FACTOR();
        const baseX = this.tab_inventory_btn.position.x;
        const baseY = this.tab_inventory_btn.position.y;

        this.tab_upgrades_btn = InventoryLayerTab.cons_pt(
            ccp(baseX + tabWidth, baseY),
            'Upgrades',
            Common.cons_callback(this, 'tab_upgrades')
        );

        this.tab_settings_btn = InventoryLayerTab.cons_pt(
            ccp(baseX + tabWidth * 2, baseY),
            'Settings',
            Common.cons_callback(this, 'tab_settings')
        );

        this.tab_prizes_btn = InventoryLayerTab.cons_pt(
            ccp(baseX + tabWidth * 3, baseY),
            'Prizes ',
            Common.cons_callback(this, 'tab_prizes')
        );

        this.tab_extras_btn = InventoryLayerTab.cons_pt(
            ccp(baseX + tabWidth * 4, baseY),
            'Extras',
            Common.cons_callback(this, 'tab_extras')
        );

        this.inventory_window.addChild(this.tab_inventory_btn);
        this.inventory_window.addChild(this.tab_upgrades_btn);
        this.inventory_window.addChild(this.tab_settings_btn);
        this.inventory_window.addChild(this.tab_prizes_btn);
        this.inventory_window.addChild(this.tab_extras_btn);

        this.tabs.push(
            this.tab_inventory_btn,
            this.tab_upgrades_btn,
            this.tab_settings_btn,
            this.tab_prizes_btn,
            this.tab_extras_btn
        );

        for (let i = 0; i < this.tabs.length; i++) {
            this.tabs[i].set_selected(false);
        }
        this.tab_inventory_btn.set_selected(true);
    }

    unselect_all() {
        for (let i = 0; i < this.tabs.length; i++) {
            this.tabs[i].set_selected(false);
        }
        for (let i = 0; i < this.tabpanes.length; i++) {
            this.tabpanes[i].set_pane_open(false);
        }
    }

    tab_inventory() {
        this.unselect_all();
        this.tab_inventory_btn.set_selected(true);
        this.tabpane_inventory.set_pane_open(true);
        AudioManager.playsfx(SFX_MENU_UP);
    }

    tab_settings() {
        this.unselect_all();
        this.tab_settings_btn.set_selected(true);
        this.tabpane_settings.set_pane_open(true);
        AudioManager.playsfx(SFX_MENU_UP);
    }

    tab_upgrades() {
        this.unselect_all();
        this.tab_upgrades_btn.set_selected(true);
        this.tabpane_upgrades.set_pane_open(true);
        AudioManager.playsfx(SFX_MENU_UP);
    }

    tab_extras() {
        this.unselect_all();
        this.tab_extras_btn.set_selected(true);
        this.tabpane_extras.set_pane_open(true);
        AudioManager.playsfx(SFX_MENU_UP);
    }

    tab_prizes() {
        this.unselect_all();
        this.tab_prizes_btn.set_selected(true);
        this.tabpane_prizes.set_pane_open(true);
        AudioManager.playsfx(SFX_MENU_UP);
    }

    update() {
        for (let i = 0; i < this.tabs.length; i++) {
            this.tabs[i].update();
        }
        for (let i = 0; i < this.tabpanes.length; i++) {
            this.tabpanes[i].update();
        }
    }

    open(page) {
        this.inventory_window.setVisible(true);
        AudioManager.playsfx(SFX_MENU_UP);
        if (page === InventoryLayerTab_Index_Inventory) {
            this.tab_inventory();
        } else if (page === InventoryLayerTab_Index_Upgrades) {
            this.tab_upgrades();
        } else if (page === InventoryLayerTab_Index_Settings) {
            this.tab_settings();
        } else if (page === InventoryLayerTab_Index_Prizes) {
            this.tab_prizes();
        } else if (page === InventoryLayerTab_Index_Extras) {
            this.tab_extras();
        }
    }

    close() {
        GEventDispatcher.push_event(GEvent.cons_type(GEVentType_MENU_CLOSE_INVENTORY));
        AudioManager.playsfx(SFX_MENU_DOWN);
    }

    dispatch_event(e) {
        if (e.type === GEventType_MENU_INVENTORY) {
            this.open(e.i1);
        } else if (e.type === GeventType_MENU_UPDATE_INVENTORY) {
            this.tabpane_inventory.update_available_items();
            this.tabpane_upgrades.update_labels_and_buttons();
        } else if (e.type === GEventType_MENU_TICK) {
            this.update();
        } else if (e.type === GEVentType_MENU_CLOSE_INVENTORY) {
            const wasOpen = this.window_open();
            this.inventory_window.setVisible(false);
            if (wasOpen && AudioManager.get_cur_group() === -1 && AudioManager.get_play_bgm()) {
                AudioManager.playbgm_imm(BGM_GROUP_MENU);
            }
        }
    }

    window_open() {
        return Boolean(this.inventory_window && this.inventory_window.visible);
    }

    touch_begin(pt) {
        if (!this.window_open()) return;
        for (let i = 0; i < this.tabs.length; i++) {
            if (Common.is_visible(this.tabs[i])) this.tabs[i].touch_begin(pt);
        }
        for (let i = 0; i < this.tabpanes.length; i++) {
            if (Common.is_visible(this.tabpanes[i])) this.tabpanes[i].touch_begin(pt);
        }
    }

    touch_move(pt) {
        if (!this.window_open()) return;
        for (let i = 0; i < this.tabs.length; i++) {
            if (Common.is_visible(this.tabs[i])) this.tabs[i].touch_move(pt);
        }
        for (let i = 0; i < this.tabpanes.length; i++) {
            if (Common.is_visible(this.tabpanes[i])) this.tabpanes[i].touch_move(pt);
        }
    }

    touch_end(pt) {
        if (!this.window_open()) return;
        for (let i = 0; i < this.tabs.length; i++) {
            if (Common.is_visible(this.tabs[i])) this.tabs[i].touch_end(pt);
        }
        for (let i = 0; i < this.tabpanes.length; i++) {
            if (Common.is_visible(this.tabpanes[i])) this.tabpanes[i].touch_end(pt);
        }
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        super.onExit();
    }

    dealloc() {
        this.tabs.length = 0;
        this.tabpanes.length = 0;
        this.removeAllChildrenWithCleanup(true);
    }
}
