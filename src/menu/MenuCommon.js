import {
    CC_CONTENT_SCALE_FACTOR,
    CCNode,
    CCSprite,
    CSF_CCSprite,
    CCMenu,
    CCMenuItemSprite,
    ccp,
    CGPointZero,
    CGRectMake,
    CGRectZero,
    CGRectContainsPoint,
} from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { Resource, TEX_NMENU_ITEMS, TEX_UI_INGAMEUI_SS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { DataStore } from '../util/DataStore.js';
import { AudioManager, SFX_MENU_UP } from '../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_MENU_GOTO_PAGE,
    GEventType_MENU_INVENTORY,
    GEVentType_MENU_CLOSE_INVENTORY,
    GEventType_MENU_POPUP,
} from '../util/GEventDispatcher.js';
import { FreeRunStartAtManager, FreeRunStartAt_TUTORIAL, FreeRunStartAt_WORLD1 } from '../user/FreeRunStartAtManager.js';
import { UserInventory } from '../user/UserInventory.js';
import { CharSelAnim } from './details/CharSelAnim.js';

export const t_SHOPBUTTON = 1;
export const t_SETTINGSBUTTON = 2;
export const t_CHARSELBUTTON = 3;
export const t_HOMEBUTTON = 4;
export const t_INVBUTTON = 5;

export const FTUE_HAS_PRESSED_MAP = 'ftue_has_pressed_map';
export const FTUE_HAS_PRESSED_SHOP = 'ftue_has_pressed_shop';

export const MENU_SHOP_PAGE = 0;
export const MENU_DOG_MODE_PAGE_ID = 1;
export const MENU_STARTING_PAGE_ID = 2;
export const MENU_MAP_PAGE_ID = 3;

export const InventoryLayerTab_Index_Inventory = 0;
export const InventoryLayerTab_Index_Upgrades = 1;
export const InventoryLayerTab_Index_Settings = 2;
export const InventoryLayerTab_Index_Prizes = 3;
export const InventoryLayerTab_Index_Extras = 4;

export const InventoryLayerTab_Index = {
    Inventory: InventoryLayerTab_Index_Inventory,
    Upgrades: InventoryLayerTab_Index_Upgrades,
    Settings: InventoryLayerTab_Index_Settings,
    Prizes: InventoryLayerTab_Index_Prizes,
    Extras: InventoryLayerTab_Index_Extras,
};

export class ClippingNode extends CCNode {
    constructor() {
        super();
        this._clippingRegion = CGRectMake(0, 0, 0, 0);
    }

    get clippingRegion() {
        return this._clippingRegion;
    }

    setClippingRegion(region) {
        this._clippingRegion = region
            ? CGRectMake(
                region.origin ? region.origin.x : (region.x || 0),
                region.origin ? region.origin.y : (region.y || 0),
                region.size ? region.size.width : (region.width || 0),
                region.size ? region.size.height : (region.height || 0)
            )
            : CGRectMake(0, 0, 0, 0);
        this.setContentSize(this._clippingRegion.size);
    }

    visit(renderer, parentMatrix) {
        if (!this.visible) return;
        const r = this._clippingRegion;
        const sx = Math.abs(this._scaleX) || 1;
        const sy = Math.abs(this._scaleY) || 1;
        renderer.pushScissor(r.origin.x * sx, r.origin.y * sy, r.size.width * sx, r.size.height * sy);
        super.visit(renderer, parentMatrix);
        renderer.popScissor();
    }
}

export class NMenuPage extends CCSprite {
    constructor() {
        super();
        this.cascadeOpacityEnabled = true;
    }

    _cascadeDisplayedOpacity(node, parentOpacity) {
        const kids = node.children;
        for (let i = 0; i < kids.length; i++) {
            const child = kids[i];
            if (!child) continue;
            const displayed = Math.round((child._realOpacity * parentOpacity) / 255);
            child._displayedOpacity = displayed;
            if (child.children && child.children.length > 0) {
                this._cascadeDisplayedOpacity(child, displayed);
            }
        }
    }

    setOpacity(opacity) {
        const prevDisplayed = this._displayedOpacity;
        super.setOpacity(opacity);
        if (this._displayedOpacity < 255 || this._displayedOpacity !== prevDisplayed) {
            this._cascadeDisplayedOpacity(this, this._displayedOpacity);
        }
    }

    touch_begin(_pt) {}
    touch_move(_pt) {}
    touch_end(_pt) {}
}

export class InventoryTabPane extends CCSprite {
    set_pane_open(_t) {}
    update() {}
    touch_begin(_pt) {}
    touch_move(_pt) {}
    touch_end(_pt) {}
}

export class TouchButton extends CSF_CCSprite {
    constructor() {
        super();
        this.cb = null;
    }

    static cons_pt(pt, tex, texrect, tcb) {
        return TouchButton.node().cons_pt(pt, tex, texrect, tcb);
    }

    cons_pt(pt, tex, texrect, tcb) {
        this.setPosition(pt);
        this.setTexture(tex);
        this.setTextureRect(texrect);
        this.cb = tcb;
        return this;
    }

    touch_begin(pt) {
        const local = this.convertToNodeSpace(pt);
        const hitrect = this.hit_rect_local();
        if (CGRectContainsPoint(hitrect, local)) {
            this.on_touch();
        }
    }

    on_touch() {
        Common.run_callback(this.cb);
    }

    touch_move(_pt) {}
    touch_end(_pt) {}

    hit_rect_local() {
        if (!this.visible) return CGRectZero;
        const bb = this.boundingBox();
        return CGRectMake(
            0,
            0,
            bb.size.width / CC_CONTENT_SCALE_FACTOR(),
            bb.size.height / CC_CONTENT_SCALE_FACTOR()
        );
    }
}

export class HoldTouchButton extends TouchButton {
    constructor() {
        super();
        this.pressed = false;
        this.zoom_scale = 1;
        this.default_scale_x = 1;
        this.default_scale_y = 1;
    }

    static cons_pt(pt, tex, texrect) {
        return HoldTouchButton.node().cons_pt(pt, tex, texrect);
    }

    cons_pt(pt, tex, texrect) {
        this.setPosition(pt);
        this.setTexture(tex);
        this.setTextureRect(texrect);
        this.cb = null;
        this.pressed = false;
        this.zoom_scale = 1;
        this.default_scale_x = 1;
        this.default_scale_y = 1;
        return this;
    }

    touch_begin(pt) {
        if (!this.visible) return;
        const local = this.convertToNodeSpace(pt);
        const hitrect = this.hit_rect_local();
        if (CGRectContainsPoint(hitrect, local)) {
            this.pressed = true;
            this.set_zoom_scale(1.5);
        } else {
            this.pressed = false;
        }
    }

    touch_move(pt) {
        if (!this.visible) return;
        const local = this.convertToNodeSpace(pt);
        const hitrect = this.hit_rect_local();
        if (!CGRectContainsPoint(hitrect, local)) {
            this.pressed = false;
        }
    }

    touch_end(_pt) {
        this.pressed = false;
        if (!this.visible) return;
    }

    update() {
        if (!this.pressed) {
            this.set_zoom_scale(this.get_zoom_scale() + (1 - this.get_zoom_scale()) / 4.0);
        }
    }

    set_zoom_scale(sc) {
        this.zoom_scale = sc;
        super.csf_setScaleX(this.default_scale_x * this.zoom_scale);
        super.csf_setScaleY(this.default_scale_y * this.zoom_scale);
    }

    get_zoom_scale() {
        return this.zoom_scale;
    }

    setScaleX(scaleX) {
        this.default_scale_x = scaleX;
        super.csf_setScaleX(this.default_scale_x * this.zoom_scale);
    }

    setScaleY(scaleY) {
        this.default_scale_y = scaleY;
        super.csf_setScaleY(this.default_scale_y * this.zoom_scale);
    }
}

export class AnimatedTouchButton extends TouchButton {
    constructor() {
        super();
        this.target_scale = 1;
        this.started_on = false;
    }

    static cons_pt(pt, tex, texrect, tcb) {
        return AnimatedTouchButton.node().cons_pt(pt, tex, texrect, tcb);
    }

    cons_pt(pt, tex, texrect, tcb) {
        super.cons_pt(pt, tex, texrect, tcb);
        this.target_scale = 1;
        this.started_on = false;
        return this;
    }

    update() {
        this.csf_setScale((this.target_scale - this.csf_scale()) / 3.0 + this.csf_scale());
    }

    on_touch() {
        this.started_on = true;
        this.target_scale = 1.2;
    }

    touch_end(pt) {
        if (!this.visible) return;
        const local = this.convertToNodeSpace(pt);
        const hitrect = this.hit_rect_local();
        if (this.started_on && CGRectContainsPoint(hitrect, local)) {
            super.on_touch();
            this.csf_setScale(1.2);
        }
        this.started_on = false;
        this.target_scale = 1;
    }

    hit_rect_local() {
        const sto_sc = this.scale;
        this.setScale(1);
        const bb = this.boundingBox();
        this.setScale(sto_sc);
        return CGRectMake(0, 0, bb.size.width, bb.size.height);
    }
}

export class LabelGroup {
    constructor() {
        this.labels = [];
    }

    add_label(l) {
        this.labels.push(l);
        return this;
    }

    set_string(str) {
        for (let i = 0; i < this.labels.length; i++) {
            this.labels[i].setString(str);
        }
    }
}

export class SpriteGroup {
    constructor() {
        this.sprites = [];
    }

    add_sprite(spr) {
        this.sprites.push(spr);
        return this;
    }

    set_texture(tex) {
        for (let i = 0; i < this.sprites.length; i++) {
            this.sprites[i].setTexture(tex);
        }
    }

    set_texturerect(rect) {
        for (let i = 0; i < this.sprites.length; i++) {
            this.sprites[i].setTextureRect(rect);
        }
    }
}

export class MenuCommon {
    static cons_descaler_for(item, pos) {
        const descaler = CCSprite.node();
        descaler.setScale(1 / CC_CONTENT_SCALE_FACTOR());
        descaler.setPosition(pos);
        descaler.addChild(item);
        return descaler;
    }

    static cons_flipper_for(item, scx, scy) {
        const flipper = CCSprite.node();
        flipper.setScaleX(scx);
        flipper.setScaleY(scy);
        flipper.addChild(item);
        return flipper;
    }

    static menu_item(tex, tid, pos) {
        const s = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(tex),
            FileCache.get_cgrect_from_plist(tex, tid)
        );
        s.setPosition(pos);
        return s;
    }

    static cons_common_nav_menu() {
        const shopbutton = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_shopbutton',
            MenuCommon,
            'goto_shop',
            Common.screen_pctwid(0.05, 0.09)
        );

        const charselbutton = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_blankbutton',
            MenuCommon,
            'goto_charsel',
            Common.screen_pctwid(0.175, 0.09)
        );

        const settingsbutton = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_mapbutton',
            MenuCommon,
            'goto_map',
            Common.screen_pctwid(0.95, 0.09)
        );

        const homebutton = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_homebutton',
            MenuCommon,
            'goto_home',
            Common.screen_pctwid(0.5, 0.09)
        );

        const invbutton = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_inventorybutton',
            MenuCommon,
            'inventory',
            Common.screen_pctwid(0.825, 0.09)
        );

        const m = CCMenu.menuWithItems();
        m.addChild(shopbutton, 0, t_SHOPBUTTON);
        m.addChild(charselbutton, 0, t_CHARSELBUTTON);
        m.addChild(invbutton, 0, t_INVBUTTON);
        m.addChild(settingsbutton, 0, t_SETTINGSBUTTON);
        m.addChild(homebutton, 0, t_HOMEBUTTON);
        m.setPosition(ccp(0, 0));
        return m;
    }

    static nav_menu_get_charselbutton(menu) {
        return menu.getChildByTag(t_CHARSELBUTTON);
    }

    static item_from(tex, rect, tar, sel, pos) {
        const frameRect = FileCache.get_cgrect_from_plist(tex, rect);
        const p_a = CCSprite.spriteWithTexture(Resource.get_tex(tex), frameRect);
        const p_b = CCSprite.spriteWithTexture(Resource.get_tex(tex), frameRect);

        if (rect === 'nmenu_blankbutton') {
            p_a.addChild(
                CharSelAnim.cons_pos(
                    ccp(18 / CC_CONTENT_SCALE_FACTOR(), 20 / CC_CONTENT_SCALE_FACTOR()),
                    0.2
                )
            );
            p_b.addChild(
                CharSelAnim.cons_pos(
                    ccp(18 / CC_CONTENT_SCALE_FACTOR(), 20 / CC_CONTENT_SCALE_FACTOR()),
                    0.1
                )
            );
        }

        Common.set_zoom_pos_align(p_a, p_b, 1.2);

        const p = CCMenuItemSprite.itemFromNormalSprite(p_a, p_b, tar, sel);
        p.setScale(CC_CONTENT_SCALE_FACTOR());
        p.setPosition(pos);
        return p;
    }

    static inventory() {
        MenuCommon.close_inventory();
        GEventDispatcher.push_event(
            GEvent.cons_type(GEventType_MENU_INVENTORY).add_i1(InventoryLayerTab_Index_Inventory, 0)
        );
    }

    static goto_shop() {
        MenuCommon.close_inventory();
        GEventDispatcher.push_event(
            GEvent.cons_type(GEventType_MENU_GOTO_PAGE).add_i1(MENU_SHOP_PAGE, 0)
        );
        AudioManager.playsfx(SFX_MENU_UP);
        if (
            FreeRunStartAtManager.get_starting_loc() !== FreeRunStartAt_TUTORIAL &&
            UserInventory.get_current_coins() > 0
        ) {
            DataStore.set_key_int(FTUE_HAS_PRESSED_SHOP, 1);
        }
    }

    static goto_charsel() {
        MenuCommon.close_inventory();
        GEventDispatcher.push_event(
            GEvent.cons_type(GEventType_MENU_GOTO_PAGE).add_i1(MENU_DOG_MODE_PAGE_ID, 0)
        );
        AudioManager.playsfx(SFX_MENU_UP);
    }

    static goto_home() {
        MenuCommon.close_inventory();
        GEventDispatcher.push_event(
            GEvent.cons_type(GEventType_MENU_GOTO_PAGE).add_i1(MENU_STARTING_PAGE_ID, 0)
        );
        AudioManager.playsfx(SFX_MENU_UP);
    }

    static goto_map() {
        MenuCommon.close_inventory();
        GEventDispatcher.push_event(
            GEvent.cons_type(GEventType_MENU_GOTO_PAGE).add_i1(MENU_MAP_PAGE_ID, 0)
        );
        AudioManager.playsfx(SFX_MENU_UP);
        if (
            FreeRunStartAtManager.get_starting_loc() !== FreeRunStartAt_TUTORIAL &&
            FreeRunStartAtManager.get_can_start_at(FreeRunStartAt_WORLD1)
        ) {
            DataStore.set_key_int(FTUE_HAS_PRESSED_MAP, 1);
        }
    }

    static close_inventory() {
        GEventDispatcher.push_event(GEvent.cons_type(GEVentType_MENU_CLOSE_INVENTORY));
    }

    static secs_to_prettystr(secs) {
        if (secs <= 0) return '???';
        const h = Math.floor(secs / 3600) % 60;
        const m = Math.floor(secs / 60) % 60;
        const s = Math.floor(secs) % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    static wheel_of_prizes_button_sprite() {
        const rtv = CCSprite.node();
        rtv.runAction(Common.cons_anim(['spinbutton_0', 'spinbutton_1', 'spinbutton_2'], 0.5, TEX_UI_INGAMEUI_SS));
        return rtv;
    }

    static popup(p) {
        GEventDispatcher.immediate_event(
            GEvent.cons_type(GEventType_MENU_POPUP).add_key('popup', p)
        );
    }

    static close_popup() {
        GEventDispatcher.immediate_event(GEvent.cons_type(GEventType_MENU_POPUP));
    }
}
