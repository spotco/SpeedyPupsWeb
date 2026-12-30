import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CCLabelTTF,
    CCMenu,
    ccp,
    ccc3,
    CGPointZero,
    CGSizeMake,
    UITextAlignmentCenter,
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { DataStore } from '../../util/DataStore.js';
import {
    Resource,
    TEX_NMENU_ITEMS,
    TEX_SPOTCOS_LOGO_SS,
    TEX_DOG_RUN_1,
    TEX_DOG_RUN_2,
    TEX_DOG_RUN_3,
    TEX_DOG_RUN_4,
    TEX_DOG_RUN_5,
    TEX_DOG_RUN_6,
    TEX_DOG_RUN_7,
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, BGM_GROUP_MENU, SFX_MENU_UP } from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_QUIT,
    GEventType_IAP_SUCCESS,
} from '../../util/GEventDispatcher.js';
import { TrackingUtil, TrackingEvt_Reset } from '../../util/SdkStubs.js';
import { UserInventory } from '../../user/UserInventory.js';
import {
    FreeRunStartAtManager,
    FreeRunStartAt_WORLD1,
    FreeRunStartAt_LAB1,
    FreeRunStartAt_WORLD2,
    FreeRunStartAt_LAB2,
    FreeRunStartAt_WORLD3,
    FreeRunStartAt_LAB3,
} from '../../user/FreeRunStartAtManager.js';
import { Player } from '../../game/player/Player.js';
import { ChallengeRecord } from '../../game/challenge/Challenge.js';
import { InventoryTabPane, MenuCommon, AnimatedTouchButton } from '../MenuCommon.js';
import { PollingButton } from '../InventoryLayerTab.js';
import { BasePopup } from '../BasePopup.js';

const VERSION_STRING = 'SpeedyPups RC4.11 - October 2014';

export class InventoryTabPane_Settings extends InventoryTabPane {
    constructor() {
        super();
        this.touches = [];
        this.version = null;
    }

    static cons(parent) {
        return InventoryTabPane_Settings.node().cons(parent);
    }

    cons(parent) {
        this.touches = [];
        GEventDispatcher.add_listener(this);

        const playbgmb = PollingButton.cons_pt(
            CGPointZero,
            TEX_NMENU_ITEMS,
            'nmenu_checkbutton',
            'nmenu_xbutton',
            Common.cons_callback(AudioManager, 'get_play_bgm'),
            Common.cons_callback(this, 'toggle_play_bgm')
        );
        this.addChild(
            MenuCommon.cons_descaler_for(playbgmb, Common.pct_of_obj(parent, 0.125, 0.8))
        );
        this.touches.push(playbgmb);

        this.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(parent, 0.2, 0.8),
                ccc3(0, 0, 0),
                16,
                'play music'
            )
                .anchor_pt(ccp(0, 0.5))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );

        const playsfxb = PollingButton.cons_pt(
            CGPointZero,
            TEX_NMENU_ITEMS,
            'nmenu_checkbutton',
            'nmenu_xbutton',
            Common.cons_callback(AudioManager, 'get_play_sfx'),
            Common.cons_callback(this, 'toggle_play_sfx')
        );
        this.addChild(
            MenuCommon.cons_descaler_for(playsfxb, Common.pct_of_obj(parent, 0.125, 0.55))
        );
        this.touches.push(playsfxb);

        this.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(parent, 0.2, 0.55),
                ccc3(0, 0, 0),
                16,
                'play sfx'
            )
                .anchor_pt(ccp(0, 0.5))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );

        const shoptabRect = FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'nmenu_shoptab');

        const cleardata = AnimatedTouchButton.cons_pt(
            CGPointZero,
            Resource.get_tex(TEX_NMENU_ITEMS),
            shoptabRect,
            Common.cons_callback(this, 'clear_data')
        );
        cleardata.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(cleardata, 0.5, 0.5),
                ccc3(0, 0, 0),
                13,
                'Reset Data'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );
        this.addChild(
            MenuCommon.cons_descaler_for(cleardata, Common.pct_of_obj(parent, 0.4, 0.25))
        );
        this.touches.push(cleardata);

        const replay_intro_btn = AnimatedTouchButton.cons_pt(
            CGPointZero,
            Resource.get_tex(TEX_NMENU_ITEMS),
            shoptabRect,
            Common.cons_callback(this, 'replay_intro')
        );
        replay_intro_btn.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(replay_intro_btn, 0.5, 0.5),
                ccc3(0, 0, 0),
                13,
                'Replay Intro'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );
        this.addChild(
            MenuCommon.cons_descaler_for(replay_intro_btn, Common.pct_of_obj(parent, 0.16, 0.25))
        );
        this.touches.push(replay_intro_btn);

        const spotcos_website = AnimatedTouchButton.cons_pt(
            CGPointZero,
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'tshop_itemdisppane'),
            Common.cons_callback(this, 'open_spotcos_website')
        );
        this.addChild(
            MenuCommon.cons_descaler_for(spotcos_website, Common.pct_of_obj(parent, 0.875, 0.2))
        );
        this.touches.push(spotcos_website);

        const goober = CCSprite.node();
        goober.runAction(Common.cons_anim(['goober1', 'goober2'], 0.3, TEX_SPOTCOS_LOGO_SS));
        goober.setPosition(Common.pct_of_obj(spotcos_website, 0.5, 0.65));
        goober.setScale(0.5);
        spotcos_website.addChild(goober);

        const spotcos_logo = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_SPOTCOS_LOGO_SS),
            FileCache.get_cgrect_from_plist(TEX_SPOTCOS_LOGO_SS, 'spotcos')
        );
        spotcos_logo.setScale(0.3);
        spotcos_logo.setPosition(Common.pct_of_obj(spotcos_website, 0.5, 0.05));
        spotcos_website.addChild(spotcos_logo);

        this.version = CCLabelTTF.labelWithString(
            '',
            CGSizeMake(230, 0),
            UITextAlignmentCenter,
            'Carton Six',
            13
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.version.setColor(ccc3(20, 20, 20));
        this.version.setPosition(Common.pct_of_obj(parent, 0.7, 0.725));

        this.setVisible(true);
        this.addChild(this.version);
        this.update_version_string();

        return this;
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        super.onExit();
    }

    dispatch_event(e) {
        if (e.type === GEventType_IAP_SUCCESS) {
            this.update_version_string();
        }
    }

    open_spotcos_website() {
        if (typeof window !== 'undefined' && typeof window.open === 'function') {
            window.open('http://www.spotcos.com', '_blank', 'noopener,noreferrer');
        }
    }

    set_pane_open(t) {
        this.setVisible(t);
        this.update_version_string();
    }

    update_version_string() {
        this.version.setString(
            `${VERSION_STRING}\nOnline at (speedypups.com)\nHTML5 Web Port (Ad Free!)\n\nUUID:\n${Common.unique_id()}`
        );
    }

    toggle_play_bgm() {
        const nextPlay = !AudioManager.get_play_bgm();
        AudioManager.set_play_bgm(nextPlay);
        if (nextPlay && AudioManager.get_cur_group() === -1) {
            AudioManager.playbgm_imm(BGM_GROUP_MENU);
        }
        UserInventory.set_bgm_muted(!nextPlay);
    }

    toggle_play_sfx() {
        AudioManager.set_play_sfx(!AudioManager.get_play_sfx());
        AudioManager.playsfx(SFX_MENU_UP);
        UserInventory.set_sfx_muted(!AudioManager.get_play_sfx());
    }

    clear_data() {
        const p = BasePopup.cons();
        p.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(p, 0.5, 0.8),
                ccc3(30, 30, 30),
                28,
                'Reset Data?'
            )
        );
        p.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(p, 0.5, 0.6),
                ccc3(200, 30, 30),
                15,
                'Are you sure you want to erase all progress?'
            )
        );

        const yesBtn = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_checkbutton',
            this,
            'confirm_clear_data',
            Common.pct_of_obj(p, 0.35, 0.25)
        );
        yesBtn.setScale(1);

        const noBtn = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_xbutton',
            MenuCommon,
            'close_popup',
            Common.pct_of_obj(p, 0.65, 0.25)
        );
        noBtn.setScale(1);

        const menu = CCMenu.menuWithItems(yesBtn, noBtn);
        menu.setPosition(CGPointZero);
        p.addChild(menu);

        MenuCommon.popup(p);
    }

    confirm_clear_data() {
        DataStore.reset_all();
        UserInventory.set_bgm_muted(!AudioManager.get_play_bgm());
        UserInventory.set_sfx_muted(!AudioManager.get_play_sfx());
        Player.set_character(TEX_DOG_RUN_1);
        TrackingUtil.track_evt(TrackingEvt_Reset);
        MenuCommon.close_popup();
        GEventDispatcher.immediate_event(GEvent.cons_type(GEventType_QUIT).add_i1(0, 0));
    }

    debug_unlock_all() {
        FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD1);
        FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_LAB1);
        FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD2);
        FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_LAB2);
        FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD3);
        FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_LAB3);

        UserInventory.unlock_character(TEX_DOG_RUN_2);
        UserInventory.unlock_character(TEX_DOG_RUN_3);
        UserInventory.unlock_character(TEX_DOG_RUN_4);
        UserInventory.unlock_character(TEX_DOG_RUN_5);
        UserInventory.unlock_character(TEX_DOG_RUN_6);
        UserInventory.unlock_character(TEX_DOG_RUN_7);
        ChallengeRecord.set_beaten_challenge(19, true);

        UserInventory.add_bones(5000);
        UserInventory.add_coins(100);
    }

    replay_intro() {
        GEventDispatcher.immediate_event(GEvent.cons_type(GEventType_QUIT).add_i1(1, 0));
    }

    update() {
        if (!this.visible) return;
        for (let i = 0; i < this.touches.length; i++) {
            const obj = this.touches[i];
            if (typeof obj.update === 'function') obj.update();
        }
    }

    touch_begin(pt) {
        if (!this.visible) return;
        for (let i = 0; i < this.touches.length; i++) {
            this.touches[i].touch_begin(pt);
        }
    }

    touch_end(pt) {
        if (!this.visible) return;
        for (let i = 0; i < this.touches.length; i++) {
            this.touches[i].touch_end(pt);
        }
    }
}
