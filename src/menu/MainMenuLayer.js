import { CCScene, CCLayer, CCDirector, ccp } from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { Resource } from '../util/Resource.js';
import { ObjectPool } from '../util/ObjectPool.js';
import { AudioManager, BGM_GROUP_MENU, SFX_MENU_DOWN } from '../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_MENU_TICK,
    GEventType_MENU_GOTO_PAGE,
    GEventType_MENU_PLAY_AUTOLEVEL_MODE,
    GEventType_MENU_PLAY_CHALLENGELEVEL_MODE,
    GEventType_QUIT,
    GEventType_MENU_POPUP,
} from '../util/GEventDispatcher.js';
import {
    TrackingUtil,
    TrackingEvt_PlayFreeRun,
    TrackingEvt_PlayChallenge,
} from '../util/SdkStubs.js';
import { FreeRunStartAtManager } from '../user/FreeRunStartAtManager.js';
import { DailyLoginPrizeManager } from '../user/DailyLoginPrizeManager.js';
import { ChallengeRecord } from '../game/challenge/Challenge.js';
import {
    NMenuPage,
    MenuCommon,
    MENU_SHOP_PAGE,
    MENU_DOG_MODE_PAGE_ID,
    MENU_STARTING_PAGE_ID,
    MENU_MAP_PAGE_ID,
} from './MenuCommon.js';
import { MainMenuBGLayer } from './MainMenuBGLayer.js';
import { MainMenuInventoryLayer } from './MainMenuInventoryLayer.js';
import { DailyLoginPopup } from './DailyLoginPopup.js';
import { NMenuTabShopPage } from './NMenuTabShopPage.js';
import { NMenuCharSelectPage } from './nmenu_pages/NMenuCharSelectPage.js';
import { NMenuPlayPage } from './nmenu_pages/NMenuPlayPage.js';
import { NMenuWorldSelectPage } from './nmenu_pages/NMenuWorldSelectPage.js';

export {
    NMenuPage,
    MENU_SHOP_PAGE,
    MENU_DOG_MODE_PAGE_ID,
    MENU_STARTING_PAGE_ID,
    MENU_MAP_PAGE_ID,
};

let _gameMainRef = null;

function _callGameMain(methodName, ...args) {
    if (_gameMainRef && typeof _gameMainRef[methodName] === 'function') {
        _gameMainRef[methodName](...args);
        return;
    }
    import('../GameMain.js')
        .then((mod) => {
            const gm = mod && mod.GameMain ? mod.GameMain : mod;
            if (gm && typeof gm[methodName] === 'function') {
                _gameMainRef = gm;
                gm[methodName](...args);
            }
        })
        .catch((err) => {
            console.warn(`MainMenuLayer: failed to invoke GameMain.${methodName}`, err);
        });
}

export class MainMenuLayer extends CCLayer {
    static set_game_main(gm) {
        _gameMainRef = gm;
    }

    static scene() {
        const sc = CCScene.node();
        const mm = MainMenuLayer.node();
        const mb = MainMenuBGLayer.cons();
        mm.bg = mb;
        mm.bg.move_fg(mm.get_target_bg_pt());
        mm.inventory_layer = MainMenuInventoryLayer.cons();

        sc.addChild(mb);
        sc.addChild(mm);
        sc.addChild(mm.inventory_layer);

        return sc;
    }

    constructor() {
        super();
        this.menu_pages = [];
        this.cur_page = MENU_STARTING_PAGE_ID;
        this.bg = null;
        this.inventory_layer = null;
        this.current_popup = null;
        this.popup_prev_visible = MENU_STARTING_PAGE_ID;
        this.first_update = false;

        GEventDispatcher.add_listener(this);
        AudioManager.playbgm_imm(BGM_GROUP_MENU);

        this.cur_page = MENU_STARTING_PAGE_ID;

        this.menu_pages = [];
        this.add_pages();
        for (let i = 0; i < this.menu_pages.length; i++) {
            const c = this.menu_pages[i];
            c.visible = false;
            c.setVisible(i === this.cur_page);
            this.addChild(c);
        }

        this.isTouchEnabled = true;
        this.schedule(this.update, 1.0 / 60);

        DailyLoginPrizeManager.set_popup_handler(({ h1, h2, h3, amt }) => {
            const p = DailyLoginPopup.cons();
            DailyLoginPrizeManager.basepopup_add_content(p, h1, h2, h3, amt);
            MenuCommon.popup(p);
        });
    }

    add_pages() {
        this.menu_pages.push(NMenuTabShopPage.cons());
        this.menu_pages.push(NMenuCharSelectPage.cons());
        this.menu_pages.push(NMenuPlayPage.cons());
        this.menu_pages.push(NMenuWorldSelectPage.cons());
    }

    update(dt) {
        if (!this.first_update) {
            ObjectPool.print_info();
            Resource.unload_textures();
            this.first_update = true;
            // Offline browser-safe local daily check: show daily login prize directly if due,
            // without any dead "Connecting..." or real-money Ad-Free IAP popups.
            DailyLoginPrizeManager.daily_popup_after_check_show();
        }

        if (this.current_popup != null) {
            this.current_popup.update();
        }

        const targetBg = this.get_target_bg_pt();
        let dx = targetBg.x - this.bg.get_fg_pos().x;
        dx /= 3;
        let snapto = false;
        if (Math.abs(dx) < 0.25) {
            this.bg.move_fg(targetBg);
        } else {
            this.bg.move_fg(ccp(this.bg.get_fg_pos().x + dx, this.bg.get_fg_pos().y));
            snapto = true;
        }

        this.bg.update();

        if (this.current_popup != null) return;

        for (let i = 0; i < this.menu_pages.length; i++) {
            const c = this.menu_pages[i];
            if (snapto) {
                c.setVisible(false);
                c.setOpacity(0);
            } else {
                c.setVisible(i === this.cur_page);
                if (c.visible) {
                    const nextOp = (255 - c.opacity) / 5.0 + c.opacity;
                    c.setOpacity(nextOp > 245 ? 255 : nextOp);
                }
            }
        }

        GEventDispatcher.push_event(GEvent.cons_type(GEventType_MENU_TICK).add_f1(dt, dt));
        GEventDispatcher.dispatch_events();
    }

    get_target_bg_pt() {
        return ccp(-Common.SCREEN().width * this.cur_page, 0);
    }

    dispatch_event(e) {
        if (e.type === GEventType_MENU_GOTO_PAGE) {
            this.cur_page = e.i1;
        } else if (e.type === GEventType_MENU_PLAY_AUTOLEVEL_MODE) {
            this.exit();
            TrackingUtil.track_evt(
                TrackingEvt_PlayFreeRun,
                FreeRunStartAtManager.name_for_loc(FreeRunStartAtManager.get_starting_loc())
            );
            _callGameMain('start_game_autolevel');
        } else if (e.type === GEventType_MENU_PLAY_CHALLENGELEVEL_MODE) {
            this.exit();
            TrackingUtil.track_evt(TrackingEvt_PlayChallenge, `${e.i1}`);
            _callGameMain('start_game_challengelevel', ChallengeRecord.get_challenge_number(e.i1));
        } else if (e.type === GEventType_QUIT) {
            this.exit();
            if (e.i1 === 1) {
                _callGameMain('start_introanim');
            } else {
                _callGameMain('start_menu');
            }
        } else if (e.type === GEventType_MENU_POPUP) {
            const nextPopup = e.get_value('popup');
            if (!nextPopup) {
                this.popup_close();
                return;
            }
            if (this.current_popup == null) {
                for (let i = 0; i < this.menu_pages.length; i++) {
                    if (this.menu_pages[i].visible) this.popup_prev_visible = i;
                    this.menu_pages[i].setVisible(false);
                }
                if (this.inventory_layer) this.inventory_layer.setVisible(false);
            } else {
                this.removeChild(this.current_popup, true);
                this.current_popup = null;
            }
            this.current_popup = nextPopup;
            this.current_popup.add_close_button(Common.cons_callback(this, 'popup_close'));
            this.addChild(this.current_popup);
        }
    }

    popup_close() {
        if (this.current_popup != null) {
            this.removeChild(this.current_popup, true);
            this.current_popup = null;
            if (this.menu_pages[this.popup_prev_visible]) {
                this.menu_pages[this.popup_prev_visible].setVisible(true);
            }
            AudioManager.playsfx(SFX_MENU_DOWN);
        }
        if (this.inventory_layer) this.inventory_layer.setVisible(true);
    }

    grab_gl_coord_touch(touches) {
        if (!touches || touches.length === 0) return ccp(0, 0);
        const t = touches[touches.length - 1];
        if (t && t.location) {
            return ccp(t.location.x, t.location.y);
        }
        if (t && typeof t.locationInView === 'function') {
            return CCDirector.sharedDirector().convertToGL(t.locationInView());
        }
        return ccp(t ? t.x || 0 : 0, t ? t.y || 0 : 0);
    }

    ccTouchesBegan(touches, _event) {
        if (this.current_popup != null) return;
        const touch = this.grab_gl_coord_touch(touches);
        if (!this.inventory_layer || !this.inventory_layer.window_open()) {
            for (let i = 0; i < this.menu_pages.length; i++) {
                const p = this.menu_pages[i];
                if (Common.is_visible(p)) p.touch_begin(touch);
            }
        } else {
            this.inventory_layer.touch_begin(touch);
        }
    }

    ccTouchesMoved(touches, _event) {
        if (this.current_popup != null) return;
        const touch = this.grab_gl_coord_touch(touches);
        if (!this.inventory_layer || !this.inventory_layer.window_open()) {
            for (let i = 0; i < this.menu_pages.length; i++) {
                const p = this.menu_pages[i];
                if (Common.is_visible(p)) p.touch_move(touch);
            }
        } else {
            this.inventory_layer.touch_move(touch);
        }
    }

    ccTouchesEnded(touches, _event) {
        if (this.current_popup != null) return;
        const touch = this.grab_gl_coord_touch(touches);
        if (!this.inventory_layer || !this.inventory_layer.window_open()) {
            for (let i = 0; i < this.menu_pages.length; i++) {
                const p = this.menu_pages[i];
                if (Common.is_visible(p)) p.touch_end(touch);
            }
        } else {
            this.inventory_layer.touch_end(touch);
        }
    }

    exit() {
        DailyLoginPrizeManager.set_popup_handler(null);
        GEventDispatcher.remove_all_listeners();
        this.unscheduleAllSelectors();
        this.removeAllChildrenWithCleanup(true);
        this.menu_pages.length = 0;
        if (this.parent) {
            this.parent.removeAllChildrenWithCleanup(true);
        }
    }
}
