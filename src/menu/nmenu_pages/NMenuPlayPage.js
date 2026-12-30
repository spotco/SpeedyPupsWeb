import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CSF_CCSprite,
    CCSpriteFrame,
    CCAnimation,
    CCAnimate,
    CCSequence,
    CCCallFunc,
    CCMenu,
    CCMenuItemSprite,
    ccp,
    ccc3,
    CGPointZero,
} from '../../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { DataStore } from '../../util/DataStore.js';
import {
    Resource,
    TEX_GOAL_SS,
    TEX_NMENU_ITEMS,
    TEX_NMENU_LEVELSELOBJ,
    TEX_UI_INGAMEUI_SS,
    TEX_DOG_SHADOW,
    TEX_NMENU_DOGHOUSEMASK,
    TEX_INTRO_ANIM_SS,
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_MENU_UP, SFX_CHECKPOINT } from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_MENU_TICK,
    GEventType_MENU_GOTO_PAGE,
    GEventType_MENU_INVENTORY,
    GEVentType_MENU_CLOSE_INVENTORY,
    GEventType_SELECTED_CHALLENGELEVEL,
    GEventType_MENU_PLAY_AUTOLEVEL_MODE,
    GEventType_MENU_PLAY_CHALLENGELEVEL_MODE,
    GEventType_MENU_MAKERUNPARTICLE,
    GEventType_MENU_SCROLLBGUP_PCT,
} from '../../util/GEventDispatcher.js';
import { FBShare, TWTShare } from '../../util/SdkStubs.js';
import {
    FreeRunStartAtManager,
    FreeRunStartAt_TUTORIAL,
    FreeRunStartAt_WORLD1,
    WorldNum_1,
    WorldNum_2,
    WorldNum_3,
} from '../../user/FreeRunStartAtManager.js';
import { ScoreManager } from '../../user/ScoreManager.js';
import { UserInventory } from '../../user/UserInventory.js';
import { Player } from '../../game/player/Player.js';
import { ChallengeRecord } from '../../game/challenge/Challenge.js';
import { BirdFlock } from '../../game/gameobject/BirdFlock.js';
import {
    NMenuPage,
    MenuCommon,
    LabelGroup,
    SpriteGroup,
    MENU_STARTING_PAGE_ID,
    InventoryLayerTab_Index_Prizes,
    t_SHOPBUTTON,
    FTUE_HAS_PRESSED_MAP,
    FTUE_HAS_PRESSED_SHOP,
} from '../MenuCommon.js';
import { Flowers } from '../details/Flowers.js';
import { ChallengeModeSelect } from '../ChallengeModeSelect.js';
import { InventoryTabPane_Prizes } from '../inventory_tab_panes/InventoryTabPane_Prizes.js';

export const PlayPageMode_WAIT = 0;
export const PlayPageMode_DOGRUN = 1;
export const PlayPageMode_SCROLLUP = 2;
export const PlayPageMode_EXIT = 3;
export const PlayPageMode_MODE_CHOOSE = 4;
export const PlayPageMode_CHALLENGE_SELECT = 5;
export const PlayPageMode_CHALLENGE_VIEW = 6;

const tDHMASK = 1;
const tFLOWER = 2;
const DOG_START = ccp(0, 80);
const DOG_END_X = 600;

export class NMenuPlayPage extends NMenuPage {
    static cons() {
        return NMenuPlayPage.node();
    }

    constructor() {
        super();
        this.cur_mode = PlayPageMode_WAIT;
        this.birds = null;
        this.playbutton = null;
        this.logo = null;
        this.logo_base = null;
        this.nav_menu = null;
        this.mode_choose_menu = null;
        this.challengeselect = null;
        this.rundog = null;

        this.ct = 0;
        this.scrollup_pct = 0;
        this.kill = false;
        this.play_mode_type = null;

        this.startworld_disp = null;
        this.startworld_disp_icon = null;
        this.challenges_completed_disps = [];

        this.first_time_popup = null;
        this.shop_popup = null;
        this.map_popup = null;

        this.highscore_sign_base = null;
        this.highscore_val_labels = [];
        this.wheel_ad_button = null;
        this.share_buttons = null;

        GEventDispatcher.add_listener(this);

        this.cons_highscore_sign();

        this.logo_base = CCSprite.node();
        this.logo_base.setPosition(Common.screen_pctwid(0.5, 0.68));
        this.addChild(this.logo_base);

        const logo_bg = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_GOAL_SS),
            FileCache.get_cgrect_from_plist(TEX_GOAL_SS, 'logo_base_retina')
        );
        logo_bg.setScale(1 / (3 - CC_CONTENT_SCALE_FACTOR()));
        this.logo_base.addChild(logo_bg);

        const logo_circle = CSF_CCSprite.node();
        this.logo = logo_circle;
        logo_circle.setPosition(ccp(20, 50));
        const reptrig = CCCallFunc.actionWithTarget(this, 'repeatbounce');
        this.logo.runAction(CCSequence.actions(this.cons_logojump_anim(), reptrig));
        this.logo_base.addChild(logo_circle);

        const logo_pups = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_GOAL_SS),
            FileCache.get_cgrect_from_plist(TEX_GOAL_SS, 'logo_text_retina')
        );
        logo_pups.setScale(1 / (3 - CC_CONTENT_SCALE_FACTOR()));
        this.logo_base.addChild(logo_pups);

        this.playbutton = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_runbutton',
            this,
            'run_button_pressed',
            Common.screen_pctwid(0.5, 0.34)
        );
        this.playbutton.setScale(1 / (3 - CC_CONTENT_SCALE_FACTOR()));

        this.nav_menu = MenuCommon.cons_common_nav_menu();
        this.addChild(this.nav_menu, 5);

        this.addChild(Flowers.cons_pt(Common.screen_pctwid(0.275, 0.35)), 0, tFLOWER);

        const scr = Common.SCREEN();
        this.birds = BirdFlock.cons_x(scr.width * 0.8, scr.height * 0.25);
        this.birds.csf_setScale(0.75);
        this.addChild(this.birds);

        const m = CCMenu.menuWithItems(this.playbutton);
        m.setPosition(CGPointZero);
        this.cons_wheel_button(m);
        this.addChild(m);

        this.share_buttons = CCMenu.menuWithItems();
        this.share_buttons.setPosition(CGPointZero);
        this.addChild(this.share_buttons);

        const fb_button = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'facebook',
            FBShare,
            'share',
            Common.screen_pctwid(0.01, 0.99)
        );
        fb_button.setScale(0.6 * CC_CONTENT_SCALE_FACTOR());
        fb_button.setAnchorPoint(ccp(0, 1));
        this.share_buttons.addChild(fb_button);

        const twt_button = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'twitter',
            TWTShare,
            'share',
            CGPointAdd(fb_button.position, ccp(fb_button.boundingBox().size.width + 5, 0))
        );
        twt_button.setScale(0.6 * CC_CONTENT_SCALE_FACTOR());
        twt_button.setAnchorPoint(ccp(0, 1));
        this.share_buttons.addChild(twt_button);

        const yt_button = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'youtube',
            NMenuPlayPage,
            'yt_share',
            CGPointAdd(twt_button.position, ccp(twt_button.boundingBox().size.width + 5, 0))
        );
        yt_button.setScale(0.6 * CC_CONTENT_SCALE_FACTOR());
        yt_button.setAnchorPoint(ccp(0, 1));
        this.share_buttons.addChild(yt_button);

        this.rundog = CSF_CCSprite.node();

        const freerunmodebutton = MenuCommon.item_from(
            TEX_NMENU_LEVELSELOBJ,
            'infinitemode',
            this,
            'freerun_button_pressed',
            Common.screen_pctwid(0.35, 0.35)
        );
        const frNormalPos = Common.pct_of_obj(freerunmodebutton.normalImage, 0.5, 0.28);
        freerunmodebutton.normalImage.addChild(
            Common.cons_label_pos(frNormalPos, ccc3(240, 10, 10), 15, 'Free Run').set_scale(
                1 / CC_CONTENT_SCALE_FACTOR()
            )
        );
        freerunmodebutton.selectedImage.addChild(
            Common.cons_label_pos(frNormalPos, ccc3(240, 10, 10), 15, 'Free Run').set_scale(
                1 / CC_CONTENT_SCALE_FACTOR()
            )
        );

        const challengemodebutton = MenuCommon.item_from(
            TEX_NMENU_LEVELSELOBJ,
            'challengemodebutton',
            this,
            'challengemode_button_button_pressed',
            Common.screen_pctwid(0.65, 0.35)
        );
        const chNormalPos = Common.pct_of_obj(challengemodebutton.normalImage, 0.5, 0.28);
        challengemodebutton.normalImage.addChild(
            Common.cons_label_pos(chNormalPos, ccc3(240, 10, 10), 15, 'Challenge').set_scale(
                1 / CC_CONTENT_SCALE_FACTOR()
            )
        );
        challengemodebutton.selectedImage.addChild(
            Common.cons_label_pos(chNormalPos, ccc3(240, 10, 10), 15, 'Challenge').set_scale(
                1 / CC_CONTENT_SCALE_FACTOR()
            )
        );

        const startworlddisp = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'playpage_infoside',
            this,
            'startworlddispbutton_pressed',
            CGPointZero
        );
        startworlddisp.setAnchorPoint(ccp(1, 0.5));
        startworlddisp.setPosition(
            ccp(
                freerunmodebutton.position.x - freerunmodebutton.boundingBox().size.width / 2.0 + 10,
                freerunmodebutton.position.y
            )
        );

        const makeTopLeftLabel = (str) =>
            Common.cons_label_pos(
                Common.pct_of_obj(startworlddisp, 0.085, 0.93),
                ccc3(200, 30, 30),
                9,
                str
            )
                .anchor_pt(ccp(0, 1))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        startworlddisp.normalImage.addChild(makeTopLeftLabel('starting at:'));
        startworlddisp.selectedImage.addChild(makeTopLeftLabel('starting at'));

        const makeTopRightLabel = (str) =>
            Common.cons_label_pos(
                Common.pct_of_obj(startworlddisp, 0.5, 0.78),
                ccc3(0, 0, 0),
                12,
                str
            )
                .anchor_pt(ccp(0.5, 1))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        const startworlddisp_a = makeTopRightLabel('');
        const startworlddisp_b = makeTopRightLabel('');
        startworlddisp.normalImage.addChild(startworlddisp_a);
        startworlddisp.selectedImage.addChild(startworlddisp_b);
        this.startworld_disp = new LabelGroup()
            .add_label(startworlddisp_a)
            .add_label(startworlddisp_b);
        this.startworld_disp.set_string('');

        const iconPos = Common.pct_of_obj(startworlddisp, 0.5, 0.33);
        const initIcon = FreeRunStartAtManager.get_icon_for_loc(
            FreeRunStartAtManager.get_starting_loc()
        );
        const swdispicon_a = CCSprite.spriteWithTexture(initIcon.tex, initIcon.rect).pos(iconPos);
        const swdispicon_b = CCSprite.spriteWithTexture(initIcon.tex, initIcon.rect).pos(iconPos);
        swdispicon_a.setScale(0.7);
        swdispicon_b.setScale(0.7);
        this.startworld_disp_icon = new SpriteGroup()
            .add_sprite(swdispicon_a)
            .add_sprite(swdispicon_b);
        startworlddisp.normalImage.addChild(swdispicon_a);
        startworlddisp.selectedImage.addChild(swdispicon_b);

        const challengecompletedisp_wrapper = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'playpage_infoside_flipped',
            this,
            'challengecompletedisp_pressed',
            CGPointZero
        );
        challengecompletedisp_wrapper.setAnchorPoint(ccp(0, 0.5));
        challengecompletedisp_wrapper.setPosition(
            ccp(
                challengemodebutton.position.x +
                    challengemodebutton.boundingBox().size.width / 2.0 -
                    10,
                challengemodebutton.position.y
            )
        );
        this.challengescompleteddisp_pane_add(challengecompletedisp_wrapper.normalImage);
        this.challengescompleteddisp_pane_add(challengecompletedisp_wrapper.selectedImage);

        this.mode_choose_menu = CCMenu.menuWithItems(
            startworlddisp,
            challengecompletedisp_wrapper,
            freerunmodebutton,
            challengemodebutton
        );
        this.mode_choose_menu.setPosition(ccp(0, 0));
        this.addChild(this.mode_choose_menu);
        this.mode_choose_menu.setVisible(false);

        this.challengeselect = ChallengeModeSelect.cons();
        this.challengeselect.setVisible(false);
        this.addChild(this.challengeselect);

        const ftueRect = FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'first_time_popup');
        const menuTex = Resource.get_tex(TEX_NMENU_ITEMS);

        this.first_time_popup = CCSprite.spriteWithTexture(menuTex, ftueRect);
        this.first_time_popup.setAnchorPoint(ccp(1, 0));
        this.first_time_popup.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(this.first_time_popup, 0.5, 0.8),
                ccc3(10, 10, 10),
                11,
                'First time?'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );
        this.first_time_popup.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(this.first_time_popup, 0.5, 0.5),
                ccc3(10, 10, 10),
                16,
                'Click me!'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );
        freerunmodebutton.addChild(this.first_time_popup);
        this.first_time_popup.setPosition(Common.pct_of_obj(freerunmodebutton, 0.25, 0.9));

        const shopBtn = this.nav_menu.getChildByTag(t_SHOPBUTTON);
        this.shop_popup = CCSprite.spriteWithTexture(menuTex, ftueRect);
        this.shop_popup.setAnchorPoint(ccp(1, 0));
        this.shop_popup.setScaleX(-1);
        this.shop_popup.setPosition(Common.pct_of_obj(shopBtn, 0.4, 0.8));
        this.shop_popup.addChild(
            MenuCommon.cons_flipper_for(
                Common.cons_label_pos(
                    Common.pct_of_obj(this.first_time_popup, -0.5, 0.8),
                    ccc3(10, 10, 10),
                    10,
                    'Coins to spend?'
                ).set_scale(1 / CC_CONTENT_SCALE_FACTOR()),
                -1,
                1
            )
        );
        this.shop_popup.addChild(
            MenuCommon.cons_flipper_for(
                Common.cons_label_pos(
                    Common.pct_of_obj(this.first_time_popup, -0.5, 0.5),
                    ccc3(10, 10, 10),
                    13,
                    'Go to the shop!'
                ).set_scale(1 / CC_CONTENT_SCALE_FACTOR()),
                -1,
                1
            )
        );
        shopBtn.addChild(this.shop_popup);

        this.map_popup = CCSprite.spriteWithTexture(menuTex, ftueRect);
        this.map_popup.setAnchorPoint(ccp(1, 0));
        this.map_popup.setPosition(Common.pct_of_obj(startworlddisp, 0.3, 0.925));
        this.map_popup.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(this.first_time_popup, 0.5, 0.8),
                ccc3(10, 10, 10),
                8,
                'Start from elsewhere?'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );
        this.map_popup.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(this.first_time_popup, 0.5, 0.5),
                ccc3(10, 10, 10),
                11,
                'Click to change!'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );
        startworlddisp.addChild(this.map_popup);

        this.first_time_popup.setVisible(false);
        this.shop_popup.setVisible(false);
        this.map_popup.setVisible(false);
    }

    challengescompleteddisp_pane_add(challengescompleteddisp) {
        challengescompleteddisp.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(challengescompleteddisp, 0.9, 0.93),
                ccc3(200, 30, 30),
                9,
                'Completed:'
            )
                .anchor_pt(ccp(1, 1))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );
        const disp = Common.cons_label_pos(
            Common.pct_of_obj(challengescompleteddisp, 0.55, 0.5),
            ccc3(0, 0, 0),
            20,
            '00/00'
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.challenges_completed_disps.push(disp);
        challengescompleteddisp.addChild(disp);
    }

    static yt_share() {
        if (typeof window !== 'undefined' && typeof window.open === 'function') {
            window.open('https://www.youtube.com/watch?v=8nMZSDR0zcQ', '_blank', 'noopener,noreferrer');
        }
    }

    cons_wheel_button(menu) {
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
        this.wheel_ad_button.setScale(0.6 * CC_CONTENT_SCALE_FACTOR());
        this.wheel_ad_button.setAnchorPoint(ccp(1, 1));
        this.wheel_ad_button.setPosition(CGPointAdd(Common.screen_pctwid(1, 1), ccp(-5, -5)));
        menu.addChild(this.wheel_ad_button);
        this.wheel_ad_button.setVisible(false);
    }

    wheel_ad_button_conditional_setVisible(tar) {
        this.share_buttons.setVisible(tar);
        if (UserInventory.get_current_bones() >= InventoryTabPane_Prizes.get_spin_cost()) {
            this.wheel_ad_button.setVisible(tar);
        } else {
            this.wheel_ad_button.setVisible(false);
        }
    }

    open_wheel() {
        GEventDispatcher.push_event(
            GEvent.cons_type(GEventType_MENU_INVENTORY).add_i1(InventoryLayerTab_Index_Prizes, 0)
        );
    }

    cons_highscore_sign() {
        this.highscore_sign_base = CSF_CCSprite.node();
        this.highscore_sign_base.setContentSize(
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'playpage_highscore_sign').size
        );
        this.highscore_sign_base.setPosition(Common.screen_pctwid(0.87, 0.51));
        this.highscore_sign_base.csf_setScale(0.9);
        this.addChild(this.highscore_sign_base);

        this.highscore_sign_base.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(this.highscore_sign_base, 0.5, 0.825),
                ccc3(20, 20, 20),
                16,
                'High Scores'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );

        const worlds = [
            ['World 1:', WorldNum_1, 0.6],
            ['World 2:', WorldNum_2, 0.45],
            ['World 3:', WorldNum_3, 0.3],
        ];
        for (let i = 0; i < worlds.length; i++) {
            const [title, wnum, py] = worlds[i];
            const lbl = Common.cons_label_pos(
                Common.pct_of_obj(this.highscore_sign_base, 0.0525, py),
                ccc3(20, 20, 20),
                12,
                title
            )
                .anchor_pt(ccp(0, 0.5))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
            this.highscore_sign_base.addChild(lbl);

            const valLbl = Common.cons_label_pos(
                CGPointAdd(lbl.position, ccp(lbl.boundingBox().size.width + 5, 0)),
                ccc3(255, 30, 30),
                12,
                `${ScoreManager.get_world_highscore(wnum)}`
            )
                .anchor_pt(ccp(0, 0.5))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
            this.highscore_sign_base.addChild(valLbl);
            this.highscore_val_labels.push([wnum, valLbl]);
        }
    }

    startworlddispbutton_pressed() {
        MenuCommon.goto_map();
    }

    startbonusdispbutton_pressed() {
        MenuCommon.goto_shop();
    }

    challengecompletedisp_pressed() {
        AudioManager.playsfx(SFX_MENU_UP);
        this.cur_mode = PlayPageMode_CHALLENGE_SELECT;
        this.challengeselect.set_to_highest_unlocked_page();
    }

    challengemode_button_button_pressed() {
        AudioManager.playsfx(SFX_MENU_UP);
        this.cur_mode = PlayPageMode_CHALLENGE_SELECT;
        this.challengeselect.set_to_first_page();
    }

    setVisible(visible) {
        if (visible && !this.visible) {
            const loc = FreeRunStartAtManager.get_starting_loc();
            this.startworld_disp.set_string(FreeRunStartAtManager.name_for_loc(loc));
            const tr = FreeRunStartAtManager.get_icon_for_loc(loc);
            this.startworld_disp_icon.set_texture(tr.tex);
            this.startworld_disp_icon.set_texturerect(tr.rect);

            this.first_time_popup.setVisible(false);
            this.shop_popup.setVisible(false);
            this.map_popup.setVisible(false);

            if (loc === FreeRunStartAt_TUTORIAL) {
                this.first_time_popup.setVisible(true);
            } else {
                if (
                    DataStore.get_int_for_key(FTUE_HAS_PRESSED_MAP) < 1 &&
                    FreeRunStartAtManager.get_can_start_at(FreeRunStartAt_WORLD1)
                ) {
                    this.map_popup.setVisible(true);
                }
                if (
                    DataStore.get_int_for_key(FTUE_HAS_PRESSED_SHOP) < 1 &&
                    UserInventory.get_current_coins() > 0
                ) {
                    this.shop_popup.setVisible(true);
                }
            }

            const chalStr = `${ChallengeRecord.get_highest_available_challenge()}/${ChallengeRecord.get_num_challenges()}`;
            for (let i = 0; i < this.challenges_completed_disps.length; i++) {
                this.challenges_completed_disps[i].setString(chalStr);
            }

            for (let i = 0; i < this.highscore_val_labels.length; i++) {
                const [wnum, valLbl] = this.highscore_val_labels[i];
                valLbl.setString(`${ScoreManager.get_world_highscore(wnum)}`);
            }
        }
        super.setVisible(visible);
    }

    repeatbounce() {
        this.logo.stopAllActions();
        this.logo.runAction(this.cons_logobounce_anim());
    }

    dispatch_event(e) {
        if (e.type === GEventType_MENU_TICK && this.visible) {
            this.update(e.f1);
        } else if (e.type === GEventType_MENU_GOTO_PAGE && e.i1 === MENU_STARTING_PAGE_ID) {
            this.cur_mode = PlayPageMode_WAIT;
        } else if (e.type === GEventType_MENU_INVENTORY) {
            this.kill = true;
        } else if (e.type === GEVentType_MENU_CLOSE_INVENTORY) {
            this.kill = false;
        } else if (e.type === GEventType_SELECTED_CHALLENGELEVEL) {
            this.play_mode_type = GEvent.cons_type(GEventType_MENU_PLAY_CHALLENGELEVEL_MODE).add_i1(
                e.i1,
                0
            );
            this.prep_runout_anim();
        } else if (e.type === GEventType_MENU_SCROLLBGUP_PCT) {
            this.highscore_sign_base.setPosition(
                ccp(this.highscore_sign_base.position.x, -500 * e.f1)
            );
        }
    }

    update(dt) {
        Common.set_dt(dt);
        if (this.kill) {
            this.logo_base.setVisible(false);
            this.playbutton.setVisible(false);
            this.nav_menu.setVisible(true);
            this.mode_choose_menu.setVisible(false);
            this.challengeselect.setVisible(false);
            this.wheel_ad_button_conditional_setVisible(false);
        } else if (this.cur_mode === PlayPageMode_WAIT) {
            this.logo_base.setVisible(true);
            this.playbutton.setVisible(true);
            this.nav_menu.setVisible(true);
            this.mode_choose_menu.setVisible(false);
            this.challengeselect.setVisible(false);
            this.wheel_ad_button_conditional_setVisible(true);
        } else if (this.cur_mode === PlayPageMode_DOGRUN) {
            this.logo_base.setVisible(false);
            this.playbutton.setVisible(false);
            this.nav_menu.setVisible(false);
            this.mode_choose_menu.setVisible(false);
            this.challengeselect.setVisible(false);
            this.wheel_ad_button_conditional_setVisible(false);

            if (this.rundog.position.x > 200 && !this.birds.get_activated()) {
                this.birds.activate_birds();
            }
            this.birds.update(null, null);
            this.rundog.setPosition(ccp(this.rundog.position.x + 15, this.rundog.position.y));

            this.ct++;
            if (this.ct % 3 === 0) {
                const dv = VecLib.cons_x(-5 + float_random(-3, 3), float_random(0, 5), 0);
                GEventDispatcher.push_event(
                    GEvent.cons_type(GEventType_MENU_MAKERUNPARTICLE)
                        .add_pt(ccp(this.rundog.position.x - 20, this.rundog.position.y))
                        .add_f1(dv.x, dv.y)
                );
            }

            if (this.rundog.position.x > DOG_END_X) {
                this.cur_mode = PlayPageMode_SCROLLUP;
                this.removeChildByTag(tDHMASK, true);
                this.removeChildByTag(tFLOWER, true);
            }
        } else if (this.cur_mode === PlayPageMode_SCROLLUP) {
            this.logo_base.setVisible(false);
            this.playbutton.setVisible(false);
            this.nav_menu.setVisible(false);
            this.mode_choose_menu.setVisible(false);
            this.birds.setVisible(false);
            this.challengeselect.setVisible(false);
            this.wheel_ad_button_conditional_setVisible(false);
            this.rundog.setVisible(false);

            this.scrollup_pct += 0.04;
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_MENU_SCROLLBGUP_PCT).add_f1(this.scrollup_pct, 0)
            );

            if (this.scrollup_pct >= 1) {
                if (this.play_mode_type) {
                    GEventDispatcher.push_event(this.play_mode_type);
                } else {
                    console.warn('NMenuPlayPage: play_mode_type is null at end of runout anim');
                }
            }
        } else if (this.cur_mode === PlayPageMode_MODE_CHOOSE) {
            this.playbutton.setVisible(false);
            this.nav_menu.setVisible(true);
            this.logo_base.setVisible(true);
            this.mode_choose_menu.setVisible(true);
            this.challengeselect.setVisible(false);
            this.wheel_ad_button_conditional_setVisible(true);
        } else if (this.cur_mode === PlayPageMode_CHALLENGE_SELECT) {
            this.playbutton.setVisible(false);
            this.nav_menu.setVisible(true);
            this.logo_base.setVisible(false);
            this.mode_choose_menu.setVisible(false);
            this.challengeselect.setVisible(true);
            this.wheel_ad_button_conditional_setVisible(false);
        }
    }

    run_button_pressed() {
        AudioManager.playsfx(SFX_MENU_UP);
        this.cur_mode = PlayPageMode_MODE_CHOOSE;
        this.shop_popup.setVisible(false);
    }

    freerun_button_pressed() {
        this.play_mode_type = GEvent.cons_type(GEventType_MENU_PLAY_AUTOLEVEL_MODE);
        this.prep_runout_anim();
    }

    prep_runout_anim() {
        this.cur_mode = PlayPageMode_DOGRUN;
        this.logo.setVisible(false);
        this.playbutton.setVisible(false);
        this.nav_menu.setVisible(false);
        this.mode_choose_menu.setVisible(false);

        const body = CCSprite.node();
        body.runAction(this.cons_anim(Player.get_character()));
        body.setAnchorPoint(ccp(0.5, 0));

        this.rundog.setPosition(DOG_START);
        this.rundog.setAnchorPoint(ccp(0.2, 0.2));

        const shad = CCSprite.spriteWithTexture(Resource.get_tex(TEX_DOG_SHADOW));
        shad.setOpacity(70);
        shad.setPosition(ccp(0, 0));
        shad.setScale(1.25);

        this.rundog.addChild(shad);
        this.rundog.addChild(body);
        this.addChild(this.rundog);

        const dhmask = CCSprite.spriteWithTexture(Resource.get_tex(TEX_NMENU_DOGHOUSEMASK));
        dhmask.setAnchorPoint(ccp(0, 0));
        dhmask.setScaleX((Common.SCREEN().width / 960) * CC_CONTENT_SCALE_FACTOR());
        Common.scale_to_fit_screen_y(dhmask);
        this.addChild(dhmask, 1, tDHMASK);

        Player.character_bark();
        AudioManager.playsfx(SFX_CHECKPOINT);
    }

    cons_anim(tar) {
        const texture = Resource.get_tex(tar);
        const animFrames = [
            CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'run_0')),
            CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'run_1')),
            CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'run_2')),
            CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'run_3')),
        ];
        return Common.make_anim_frames(animFrames, 0.025);
    }

    cons_logojump_anim() {
        const tar = TEX_INTRO_ANIM_SS;
        const texture = Resource.get_tex(tar);
        const animFrames = [];
        for (let i = 0; i <= 4; i++) {
            animFrames.push(
                CCSpriteFrame.frameWithTexture(
                    texture,
                    FileCache.get_cgrect_from_plist(tar, `logo_headcircle_${i}`)
                )
            );
        }
        return CCAnimate.actionWithAnimation(CCAnimation.animationWithFrames(animFrames, 0.1), false);
    }

    cons_logobounce_anim() {
        const tar = TEX_INTRO_ANIM_SS;
        const texture = Resource.get_tex(tar);
        const animFrames = [];
        for (let i = 0; i < 5; i++) {
            animFrames.push(
                CCSpriteFrame.frameWithTexture(
                    texture,
                    FileCache.get_cgrect_from_plist(tar, 'logo_headcircle_5')
                ),
                CCSpriteFrame.frameWithTexture(
                    texture,
                    FileCache.get_cgrect_from_plist(tar, 'logo_headcircle_6')
                ),
                CCSpriteFrame.frameWithTexture(
                    texture,
                    FileCache.get_cgrect_from_plist(tar, 'logo_headcircle_7')
                )
            );
        }
        animFrames.push(
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(tar, 'logo_headcircle_8')
            )
        );
        return Common.make_anim_frames(animFrames, 0.15);
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        super.onExit();
    }

    dealloc() {
        this.removeAllChildrenWithCleanup(true);
    }
}
