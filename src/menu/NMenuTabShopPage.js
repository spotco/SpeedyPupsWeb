import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CSF_CCSprite,
    CCLabelTTF,
    ccp,
    ccc3,
    CGPointZero,
    CGSizeMake,
    CGRectMake,
    clampf,
    UITextAlignmentLeft,
} from '../cocos/index.js';
import { Common, CGPointAdd } from '../util/Common.js';
import { Resource, TEX_NMENU_ITEMS, TEX_UI_INGAMEUI_SS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { AudioManager, SFX_BUY, SFX_BARK_MID } from '../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_MENU_INVENTORY,
    GEVentType_MENU_CLOSE_INVENTORY,
    GEventType_MENU_TICK,
    GeventType_MENU_UPDATE_INVENTORY,
    GEventType_IAP_BUY,
    GEventType_IAP_SUCCESS,
    GEventType_IAP_FAIL,
    GEventType_OPEN_IAP_TAB_AND_BUY_ADFREE,
} from '../util/GEventDispatcher.js';
import { UserInventory } from '../user/UserInventory.js';
import {
    NMenuPage,
    MenuCommon,
    AnimatedTouchButton,
    ClippingNode,
} from './MenuCommon.js';
import {
    ShopRecord,
    ShopTab_UPGRADE,
    ShopTab_CHARACTERS,
    ShopTab_UNLOCK,
    IAPItemInfo,
} from './ShopRecord.js';
import { ShopListTouchButton } from './ShopListTouchButton.js';
import { ShopTabTouchButton } from './ShopTabTouchButton.js';
import { Shopkeeper } from './details/Shopkeeper.js';
import { ShopBuyFlyoffTextParticle } from './ShopBuyFlyoffTextParticle.js';

const t_SHOPKEEPER = 0;
const t_SHOPSIGN = 1;
const t_TOTALBONESPANE = 2;

export class NMenuTabShopPage extends NMenuPage {
    static cons() {
        return NMenuTabShopPage.node();
    }

    constructor() {
        super();
        this.tabbedpane = null;
        this.itemname = null;
        this.itemdesc = null;
        this.itemprice = null;
        this.itemprice_x = null;
        this.itemprice_icon = null;
        this.price_disp = null;
        this.buy_button_pane = null;
        this.loading_button_pane = null;
        this.buybutton = null;
        this.notenoughdisp = null;
        this.total_disp = null;

        this.sto_val = '';
        this.sto_price = 0;

        this.touches = [];
        this.is_scroll = false;
        this.last_scroll_pt = ccp(0, 0);
        this.scroll_move_ct = 0;
        this.vy = 0;
        this.clippedholder_y_min = 0;
        this.clippedholder_y_max = 0;

        this.clipperholder = null;
        this.clipper = null;
        this.clipper_anchor = ccp(0, 0);

        this.current_tab = ShopTab_UPGRADE;
        this.current_tab_index = 0;
        this.current_scroll_index = 0;
        this.scroll_items = [];

        this.can_scroll_up = null;
        this.can_scroll_down = null;

        this.cur_selected_list_button = null;
        this.cur_selected_tab = null;

        this.particles = [];
        this.particleholder = null;

        GEventDispatcher.add_listener(this);

        this.addChild(Shopkeeper.cons_pt(Common.screen_pctwid(0.1, 0.45)), 0, t_SHOPKEEPER);
        this.addChild(
            MenuCommon.menu_item(TEX_NMENU_ITEMS, 'nmenu_shopsign', Common.screen_pctwid(0.1, 0.88)),
            0,
            t_SHOPSIGN
        );
        this.addChild(MenuCommon.cons_common_nav_menu());

        this.tabbedpane = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'tshop_tabbedshoppane')
        ).pos(Common.screen_pctwid(0.615, 0.55));

        const tabanchor = Common.pct_of_obj(this.tabbedpane, 0, 0.99);
        const tabsize = FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'tshop_tabpane_tab').size;

        const first_tab = this.cons_tab_pos(tabanchor, 'tab0', 'Items', this.tabbedpane);
        first_tab.set_selected(true);
        this.cur_selected_tab = first_tab;

        this.cons_tab_pos(
            ccp(tabanchor.x + tabsize.width, tabanchor.y),
            'tab1',
            'Dogs',
            this.tabbedpane
        );
        this.cons_tab_pos(
            ccp(tabanchor.x + tabsize.width * 2, tabanchor.y),
            'tab2',
            'Extras',
            this.tabbedpane
        );
        // Real-money IAP ("$$$") tab is intentionally omitted in the offline HTML5 web port.

        this.clipper = ClippingNode.node();
        const tpbb = this.tabbedpane.boundingBox();
        const clipper_l_anchor = ccp(
            this.tabbedpane.position.x - tpbb.size.width / 2.0,
            this.tabbedpane.position.y - tpbb.size.height / 2.0
        );

        this.clipper.setClippingRegion(
            CGRectMake(
                clipper_l_anchor.x + 10,
                clipper_l_anchor.y + 13,
                tpbb.size.width * 0.4 - 20,
                tpbb.size.height * 0.96 - 20
            )
        );
        this.clipperholder = CCSprite.node();

        this.clipper_anchor = ccp(10, this.clipper.clippingRegion.size.height + 10);
        this.clippedholder_y_min = 0;
        this.clipper.addChild(this.clipperholder);

        this.tabbedpane.addChild(MenuCommon.cons_descaler_for(this.clipper, CGPointZero));

        const arrowRect = FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'scroll_arrow');
        this.can_scroll_down = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_UI_INGAMEUI_SS),
            arrowRect
        );
        this.can_scroll_down.setScaleY(-1);
        this.can_scroll_up = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_UI_INGAMEUI_SS),
            arrowRect
        );
        this.can_scroll_down.setPosition(Common.pct_of_obj(this.tabbedpane, 0.2, 0.035));
        this.can_scroll_up.setPosition(Common.pct_of_obj(this.tabbedpane, 0.2, 0.95));
        this.tabbedpane.addChild(this.can_scroll_down);
        this.tabbedpane.addChild(this.can_scroll_up);

        this.itemname = Common.cons_label_pos(
            Common.pct_of_obj(this.tabbedpane, 0.43, 0.935),
            ccc3(200, 30, 30),
            24,
            'Item Name'
        )
            .anchor_pt(ccp(0, 1))
            .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.tabbedpane.addChild(this.itemname);

        this.price_disp = CCSprite.node();
        this.price_disp.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(this.tabbedpane, 0.43, 0.51),
                ccc3(200, 30, 30),
                16,
                'Price'
            )
                .anchor_pt(ccp(0, 0.5))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );

        this.itemprice = Common.cons_label_pos(
            Common.pct_of_obj(this.tabbedpane, 0.555, 0.385),
            ccc3(0, 0, 0),
            30,
            '99999'
        )
            .anchor_pt(ccp(0, 0.5))
            .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.price_disp.addChild(this.itemprice);

        this.itemprice_x = Common.cons_label_pos(
            Common.pct_of_obj(this.tabbedpane, 0.535, 0.385),
            ccc3(0, 0, 0),
            12,
            'x'
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.price_disp.addChild(this.itemprice_x);

        this.itemprice_icon = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'coin')
        ).pos(Common.pct_of_obj(this.tabbedpane, 0.47, 0.385));
        this.price_disp.addChild(this.itemprice_icon);

        this.tabbedpane.addChild(this.price_disp);

        this.buy_button_pane = CCSprite.node();
        this.tabbedpane.addChild(this.buy_button_pane);

        this.buybutton = AnimatedTouchButton.cons_pt(
            CGPointZero,
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'buybutton'),
            Common.cons_callback(this, 'on_buy_button')
        );
        const buyBB = this.buybutton.boundingBox();
        this.buybutton.setPosition(
            ccp(
                this.buybutton.position.x - buyBB.size.width / 2.0,
                this.buybutton.position.y + buyBB.size.height / 2.0
            )
        );
        this.touches.push(this.buybutton);

        const buybutton_reverse_scale = CCSprite.node();
        buybutton_reverse_scale.setScale(1 / CC_CONTENT_SCALE_FACTOR());
        buybutton_reverse_scale.addChild(this.buybutton);
        buybutton_reverse_scale.setPosition(Common.pct_of_obj(this.tabbedpane, 0.975, 0.025));
        this.buy_button_pane.addChild(buybutton_reverse_scale);

        this.notenoughdisp = Common.cons_label_pos(
            Common.pct_of_obj(this.tabbedpane, 0.69, 0.15),
            ccc3(200, 30, 30),
            23,
            'Not enough coins!'
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.buy_button_pane.addChild(this.notenoughdisp);

        this.loading_button_pane = CCSprite.node();
        this.loading_button_pane.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(this.tabbedpane, 0.69, 0.15),
                ccc3(200, 30, 30),
                23,
                'Loading...'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );
        this.tabbedpane.addChild(this.loading_button_pane);
        this.buy_button_pane.setVisible(true);
        this.loading_button_pane.setVisible(false);

        this.itemdesc = CCLabelTTF.labelWithString(
            '',
            CGSizeMake(185, 0),
            UITextAlignmentLeft,
            'Carton Six',
            13
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.itemdesc.setAnchorPoint(ccp(0, 1));
        this.itemdesc.setColor(ccc3(0, 0, 0));
        this.itemdesc.setPosition(Common.pct_of_obj(this.tabbedpane, 0.44, 0.79));
        this.tabbedpane.addChild(this.itemdesc);
        this.addChild(this.tabbedpane);

        const total_bones_pane = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_UI_INGAMEUI_SS),
            FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'continue_total_bg')
        ).pos(Common.screen_pctwid(0.13, 0.3));

        total_bones_pane.addChild(
            CCSprite.spriteWithTexture(
                Resource.get_tex(TEX_NMENU_ITEMS),
                FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'coin')
            )
                .pos(Common.pct_of_obj(total_bones_pane, 0.15, 0.3))
                .set_scale(0.6)
        );
        total_bones_pane.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(total_bones_pane, 0.365, 0.75),
                ccc3(0, 0, 0),
                10,
                'Total Coins'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );
        total_bones_pane.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(total_bones_pane, 0.32, 0.325),
                ccc3(200, 30, 30),
                10,
                'x'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );

        this.total_disp = Common.cons_label_pos(
            Common.pct_of_obj(total_bones_pane, 0.38, 0.325),
            ccc3(200, 30, 30),
            20,
            `${UserInventory.get_current_coins()}`
        )
            .anchor_pt(ccp(0, 0.5))
            .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        total_bones_pane.addChild(this.total_disp);
        this.addChild(total_bones_pane, 0, t_TOTALBONESPANE);

        this.particles = [];
        this.particleholder = CCSprite.node();
        this.addChild(this.particleholder);

        this.make_scroll_items();
    }

    setVisible(visible) {
        if (visible && !this.visible) {
            this.make_scroll_items();
        }
        super.setVisible(visible);
    }

    remove_all_scroll_items() {
        for (let i = 0; i < this.scroll_items.length; i++) {
            const btn = this.scroll_items[i];
            btn.repool();
            if (btn.parent) btn.parent.removeChild(btn, true);
            const idx = this.touches.indexOf(btn);
            if (idx !== -1) this.touches.splice(idx, 1);
        }
        this.scroll_items.length = 0;
        this.cur_selected_list_button = null;
        this.clippedholder_y_min = 0;
        this.clippedholder_y_max = 0;
        this.clipperholder.setPosition(ccp(0, 0));
        this.vy = 0;
    }

    make_scroll_items() {
        this.remove_all_scroll_items();

        const items = ShopRecord.get_items_for_tab(this.current_tab);
        for (let i = 0; i < items.length; i++) {
            const neu = this.cons_scrollitem_anchor(
                this.clipper_anchor,
                i,
                items[i],
                this.clipperholder,
                this.clipper.clippingRegion
            );
            this.scroll_items.push(neu);
        }

        if (items.length > 0) {
            this.itemdesc.setVisible(true);
            this.price_disp.setVisible(true);
            this.buybutton.setVisible(true);
            this.current_scroll_index =
                this.current_scroll_index < this.scroll_items.length
                    ? this.current_scroll_index
                    : this.scroll_items.length - 1;
            if (this.current_scroll_index < 0) this.current_scroll_index = 0;
            this.sellist(this.scroll_items[this.current_scroll_index]);
        } else {
            this.itemname.setString('More Coming Soon!');
            this.itemdesc.setVisible(false);
            this.price_disp.setVisible(false);
            this.buybutton.setVisible(false);
            this.notenoughdisp.setVisible(false);
            this.sto_val = '';
            this.sto_price = 0;
        }
    }

    cons_scrollitem_anchor(anchor, mult, info, parent, clip) {
        const rawBbox = FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'tshop_vscrolltab');
        const h = rawBbox.size.height * CC_CONTENT_SCALE_FACTOR();

        const tmp = ShopListTouchButton.cons_pt(
            ccp(anchor.x, anchor.y - h * mult),
            info,
            Common.cons_callback(this, 'sellist')
        ).set_screen_clipping_area(clip);

        if (h * (mult + 1) + 15 > clip.size.height) {
            this.clippedholder_y_max = Math.max(
                this.clippedholder_y_max,
                h * (mult + 1) + 15 - clip.size.height
            );
        }

        this.touches.push(tmp);
        parent.addChild(tmp);
        return tmp;
    }

    cons_tab_pos(pt, sel, str, parent) {
        const tab1 = ShopTabTouchButton.cons_pt(pt, str, Common.cons_callback(this, sel));
        this.touches.push(tab1);
        parent.addChild(tab1, 0);
        return tab1;
    }

    sellist(tar) {
        if (!tar || !tar.sto_info) return;
        if (this.cur_selected_list_button != null) {
            this.cur_selected_list_button.set_selected(false);
        }
        for (let i = 0; i < this.scroll_items.length; i++) {
            if (this.scroll_items[i] === tar) {
                this.current_scroll_index = i;
                break;
            }
        }
        this.cur_selected_list_button = tar;
        tar.set_selected(true);

        this.itemname.setString(tar.sto_info.name);
        this.itemdesc.setString(tar.sto_info.desc);
        this.itemprice.setString(`${tar.sto_info.price}`);

        this.sto_val = tar.sto_info.val;
        this.sto_price = tar.sto_info.price;

        if (tar.sto_info instanceof IAPItemInfo) {
            this.itemprice_x.setVisible(false);
            this.itemprice_icon.setTextureRect(
                FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'money_icon')
            );
            this.itemprice.setString(tar.sto_info.iap_price);
            this.itemprice.setPosition(Common.pct_of_obj(this.tabbedpane, 0.51, 0.385));
        } else {
            this.itemprice_x.setVisible(true);
            this.itemprice_icon.setTextureRect(
                FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'coin')
            );
            this.itemprice.setPosition(Common.pct_of_obj(this.tabbedpane, 0.555, 0.385));
        }

        if (this.sto_price > UserInventory.get_current_coins()) {
            this.buybutton.setVisible(false);
            this.notenoughdisp.setVisible(true);
        } else {
            this.buybutton.setVisible(true);
            this.notenoughdisp.setVisible(false);
        }
    }

    seltab(t, tab) {
        if (this.cur_selected_tab != null) {
            this.cur_selected_tab.set_selected(false);
        }
        this.cur_selected_tab = tab;
        if (tab) tab.set_selected(true);

        this.current_tab =
            t === 0 ? ShopTab_UPGRADE : t === 1 ? ShopTab_CHARACTERS : ShopTab_UNLOCK;
        this.current_tab_index = t;
        this.make_scroll_items();
    }

    tab0(tab) {
        this.current_scroll_index = 0;
        this.seltab(0, tab);
    }

    tab1(tab) {
        this.current_scroll_index = 0;
        this.seltab(1, tab);
    }

    tab2(tab) {
        this.current_scroll_index = 0;
        this.seltab(2, tab);
    }

    dispatch_event(e) {
        if (e.type === GEventType_OPEN_IAP_TAB_AND_BUY_ADFREE) {
            // No-op in offline web port
        } else if (e.type === GEventType_MENU_INVENTORY) {
            this.tabbedpane.setVisible(false);
            const sk = this.getChildByTag(t_SHOPKEEPER);
            const ss = this.getChildByTag(t_SHOPSIGN);
            const tb = this.getChildByTag(t_TOTALBONESPANE);
            if (sk) sk.setVisible(false);
            if (ss) ss.setVisible(false);
            if (tb) tb.setVisible(false);
        } else if (e.type === GEVentType_MENU_CLOSE_INVENTORY) {
            this.tabbedpane.setVisible(true);
            const sk = this.getChildByTag(t_SHOPKEEPER);
            const ss = this.getChildByTag(t_SHOPSIGN);
            const tb = this.getChildByTag(t_TOTALBONESPANE);
            if (sk) sk.setVisible(true);
            if (ss) ss.setVisible(true);
            if (tb) tb.setVisible(true);
        } else if (e.type === GEventType_MENU_TICK && this.visible) {
            this.update();
        } else if (e.type === GEventType_IAP_BUY) {
            this.buy_button_pane.setVisible(false);
            this.loading_button_pane.setVisible(true);
            this.make_scroll_items();
        } else if (e.type === GEventType_IAP_SUCCESS || e.type === GEventType_IAP_FAIL) {
            this.buy_button_pane.setVisible(true);
            this.loading_button_pane.setVisible(false);
            this.make_scroll_items();
        }
    }

    update() {
        if (!this.visible) return;

        for (let i = 0; i < this.touches.length; i++) {
            const obj = this.touches[i];
            if (typeof obj.update === 'function') obj.update();
        }

        const neupos = CGPointAdd(ccp(0, this.vy), this.clipperholder.position);
        neupos.y = clampf(neupos.y, this.clippedholder_y_min, this.clippedholder_y_max);
        this.clipperholder.setPosition(neupos);
        this.vy *= 0.8;
        this.can_scroll_up.setVisible(neupos.y !== this.clippedholder_y_min);
        this.can_scroll_down.setVisible(neupos.y !== this.clippedholder_y_max);

        this.buybutton.csf_setScale((1 - this.buybutton.csf_scale()) / 5.0 + this.buybutton.csf_scale());

        const toremove = [];
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            p.update(this);
            if (p.should_remove()) {
                this.particleholder.removeChild(p, true);
                toremove.push(p);
            }
        }
        if (toremove.length > 0) {
            this.particles = this.particles.filter((p) => !toremove.includes(p));
        }

        let curdispval = parseInt(this.total_disp.string, 10) || 0;
        const tardispval = UserInventory.get_current_coins();
        if (curdispval !== tardispval) {
            if (Math.abs(curdispval - tardispval) > 200) {
                curdispval = Math.trunc(curdispval + (tardispval - curdispval) / 10.0);
            } else {
                curdispval = tardispval;
            }
            this.total_disp.setString(`${curdispval}`);
        }
    }

    add_particle(p) {
        this.particleholder.addChild(p);
        this.particles.push(p);
    }

    on_buy_button() {
        if (ShopRecord.buy_shop_item(this.sto_val, this.sto_price)) {
            if (this.sto_price !== 0) {
                const centre = this.total_disp.convertToWorldSpace(CGPointZero);
                this.add_particle(
                    ShopBuyFlyoffTextParticle.cons_pt(
                        ccp(centre.x + this.total_disp.boundingBox().size.width / 2.0, centre.y + 15),
                        `-${this.sto_price}`
                    )
                );
            }
            this.seltab(this.current_tab_index, this.cur_selected_tab);
            AudioManager.playsfx(SFX_BUY);
            AudioManager.playsfx(SFX_BARK_MID);

            GEventDispatcher.push_event(GEvent.cons_type(GeventType_MENU_UPDATE_INVENTORY));
        }
    }

    touch_begin(pt) {
        if (!this.visible) return;
        for (let i = this.touches.length - 1; i >= 0; i--) {
            this.touches[i].touch_begin(pt);
        }
        this.is_scroll = true;
        this.last_scroll_pt = pt;
        this.scroll_move_ct = 0;
    }

    touch_move(pt) {
        if (!this.visible || !this.is_scroll) return;
        const ydelta = ccp(0, -this.last_scroll_pt.y + pt.y);
        this.last_scroll_pt = pt;

        const sign = Common.sig(ydelta.y);
        let av = (15.0 * Math.min(Math.abs(ydelta.y), 30)) / 30.0;
        av /= Math.max(1, 8.0 - this.scroll_move_ct);
        this.vy += sign * av;
        this.scroll_move_ct++;
    }

    touch_end(pt) {
        if (!this.visible) return;
        for (let i = this.touches.length - 1; i >= 0; i--) {
            this.touches[i].touch_end(pt);
        }
        this.is_scroll = false;
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        super.onExit();
    }

    dealloc() {
        this.remove_all_scroll_items();
        this.touches.length = 0;
        this.particles.length = 0;
        this.scroll_items.length = 0;
        this.removeAllChildrenWithCleanup(true);
    }
}
