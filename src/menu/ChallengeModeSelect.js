import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CSF_CCSprite,
    CCLabelTTF,
    CCMenu,
    CCMenuItemSprite,
    ccp,
    ccc3,
    CGPointZero,
    CGSizeMake,
    CGRectZero,
    UITextAlignmentLeft,
} from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { Resource, TEX_NMENU_LEVELSELOBJ, TEX_NMENU_ITEMS, TEX_ITEM_SS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { AudioManager, SFX_MENU_UP, SFX_MENU_DOWN } from '../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_MENU_GOTO_PAGE,
    GEventType_SELECTED_CHALLENGELEVEL,
} from '../util/GEventDispatcher.js';
import { ChallengeRecord } from '../game/challenge/Challenge.js';
import { MenuCommon, MENU_STARTING_PAGE_ID } from './MenuCommon.js';

const PANES_PER_PAGE = 8;

class ChallengeButtonIcon extends CCSprite {
    constructor() {
        super();
        this.setTexture(Resource.get_tex(TEX_NMENU_LEVELSELOBJ));
        this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_NMENU_LEVELSELOBJ, 'panelbutton'));

        this.locked = CCSprite.node();
        const lockSpr = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            FileCache.get_cgrect_from_plist(TEX_NMENU_LEVELSELOBJ, 'lock')
        ).pos(ccp(30 / CC_CONTENT_SCALE_FACTOR(), 46 / CC_CONTENT_SCALE_FACTOR()));
        this.locked.addChild(lockSpr);

        this.locked_text = Common.cons_label_pos(
            ccp(55 / CC_CONTENT_SCALE_FACTOR(), 60 / CC_CONTENT_SCALE_FACTOR()),
            ccc3(100, 100, 100),
            24,
            '-1'
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.locked.addChild(this.locked_text);
        this.addChild(this.locked);

        this.unlocked = CCSprite.node();
        this.unlocked_text = Common.cons_label_pos(
            Common.pct_of_obj(this, 0.7, 0.27),
            ccc3(153, 0, 0),
            24,
            '-1'
        )
            .anchor_pt(ccp(0.5, 0.5))
            .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.unlocked.addChild(this.unlocked_text);
        this.addChild(this.unlocked);

        this.disp_type_icon = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            CGRectZero
        );
        this.disp_type_icon.setPosition(Common.pct_of_obj(this, 0.5, 0.7));
        this.addChild(this.disp_type_icon);

        this.status_star = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            FileCache.get_cgrect_from_plist(TEX_NMENU_LEVELSELOBJ, 'levelstar_hr')
        ).pos(Common.pct_of_obj(this, 0.355, 0.27));
        this.status_star.setScale(0.8);
        this.addChild(this.status_star);

        this.locked.setVisible(false);
        this.unlocked.setVisible(false);
    }

    set_num(i, l) {
        this.locked.setVisible(l);
        this.unlocked.setVisible(!l);
        if (l) {
            this.locked_text.setString(`${i + 1}`);
            this.status_star.setVisible(false);
            this.disp_type_icon.setVisible(false);
        } else {
            this.unlocked_text.setString(`${i + 1}`);
            this.status_star.setVisible(true);
            this.status_star.setTextureRect(
                FileCache.get_cgrect_from_plist(
                    TEX_NMENU_LEVELSELOBJ,
                    ChallengeRecord.get_beaten_challenge(i) ? 'levelstar_hr' : 'levelstar_locked_hr'
                )
            );
            this.disp_type_icon.setVisible(true);

            const tr = ChallengeRecord.get_small_preview_for(
                ChallengeRecord.get_challenge_number(i).type
            );
            this.disp_type_icon.setTexture(tr.tex);
            this.disp_type_icon.setTextureRect(tr.rect);
        }
    }
}

class ChallengeButton extends CCMenuItemSprite {
    static cons_pos(pos, tar, sel) {
        const p_a = ChallengeButtonIcon.node();
        const p_b = ChallengeButtonIcon.node();
        Common.set_zoom_pos_align(p_a, p_b, 1.2);
        const p = ChallengeButton.itemFromNormalSprite(p_a, p_b, tar, sel);
        p.setPosition(pos);
        p.p_a = p_a;
        p.p_b = p_b;
        return p;
    }

    set_num(i, l) {
        this.p_a.set_num(i, l);
        this.p_b.set_num(i, l);
        this.setIsEnabled(!l);
    }
}

export class ChallengeModeSelect extends CCSprite {
    static cons() {
        return ChallengeModeSelect.node();
    }

    constructor() {
        super();
        this.panes = [];
        this.pagewindow = null;
        this.leftarrow = null;
        this.rightarrow = null;
        this.page_offset = 0;

        this.selectmenu = null;
        this.chosenmenu = null;

        this.reward_amount = null;
        this.chosen_mapname = null;
        this.chosen_name = null;
        this.chosen_goal = null;

        this.chosen_preview = null;
        this.show_reward = null;
        this.show_already_beaten = null;
        this.chosen_level = 0;

        this.setAnchorPoint(ccp(0, 0));

        this.pagewindow = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            FileCache.get_cgrect_from_plist(TEX_NMENU_LEVELSELOBJ, 'challengeselectwindow')
        ).pos(Common.screen_pctwid(0.5, 0.525));
        this.addChild(this.pagewindow);

        const windowsize = FileCache.get_cgrect_from_plist(
            TEX_NMENU_LEVELSELOBJ,
            'challengeselectwindow'
        );
        const closebutton = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_closebutton',
            this,
            'close',
            ccp(windowsize.size.width * 0.955, windowsize.size.height * 0.96)
        );
        closebutton.setScale(1);
        const m = CCMenu.menuWithItems(closebutton);
        m.setPosition(CGPointZero);
        this.pagewindow.addChild(m);
        this.pagewindow.setVisible(true);

        this.cons_selectmenu();
        this.cons_chosenmenu();

        this.chosenmenu.setVisible(false);
        this.selectmenu.setVisible(true);

        this.page_offset = 0;
        this.update_selectmenu();
    }

    cons_selectmenu() {
        this.selectmenu = CCSprite.node();
        this.pagewindow.addChild(this.selectmenu);

        this.leftarrow = MenuCommon.item_from(
            TEX_NMENU_LEVELSELOBJ,
            'challengeselectnextarrow',
            this,
            'arrow_left',
            Common.pct_of_obj(this.pagewindow, 0.025, 0.5)
        );
        this.leftarrow.setScale(1);
        this.leftarrow.setScaleX(-1);

        this.rightarrow = MenuCommon.item_from(
            TEX_NMENU_LEVELSELOBJ,
            'challengeselectnextarrow',
            this,
            'arrow_right',
            Common.pct_of_obj(this.pagewindow, 0.975, 0.5)
        );
        this.rightarrow.setScale(1);

        const selmenu = CCMenu.menuWithItems(this.leftarrow, this.rightarrow);
        selmenu.setPosition(ccp(0, 0));
        this.selectmenu.addChild(selmenu);

        this.panes = [];
        const clk = ['click0', 'click1', 'click2', 'click3', 'click4', 'click5', 'click6', 'click7'];

        for (let i = 0; i < PANES_PER_PAGE; i++) {
            const wid = (i % 4) * 0.2 + 0.2;
            const hei = -Math.floor(i / 4) * 0.4 + 0.7;
            this.panes.push(
                ChallengeButton.cons_pos(
                    Common.pct_of_obj(this.pagewindow, wid, hei),
                    this,
                    clk[i]
                )
            );
        }

        const lvls = CCMenu.menuWithItems();
        for (let i = 0; i < this.panes.length; i++) {
            lvls.addChild(this.panes[i]);
        }
        lvls.setPosition(CGPointZero);
        this.selectmenu.addChild(lvls);

        const titlebarback = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            FileCache.get_cgrect_from_plist(TEX_NMENU_LEVELSELOBJ, 'challengeselecttitlebar')
        );
        titlebarback.setPosition(Common.pct_of_obj(this.pagewindow, 0.5, 0.985));
        this.pagewindow.addChild(titlebarback);

        titlebarback.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(titlebarback, 0.5, 0.5),
                ccc3(0, 0, 0),
                20,
                'Challenge Select'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );
    }

    cons_chosenmenu() {
        this.chosenmenu = CCSprite.node();
        this.addChild(this.chosenmenu);

        const chosen_window = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            FileCache.get_cgrect_from_plist(TEX_NMENU_LEVELSELOBJ, 'leveldescriptionpanel')
        ).pos(Common.screen_pctwid(0.5, 0.57));

        const offset = 0.06;

        this.chosen_name = Common.cons_label_pos(
            Common.pct_of_obj(chosen_window, 0.8, 0.775 + offset),
            ccc3(200, 30, 30),
            17,
            ''
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        chosen_window.addChild(this.chosen_name);

        this.chosen_mapname = Common.cons_label_pos(
            Common.pct_of_obj(chosen_window, 0.8, 0.69 + offset),
            ccc3(200, 30, 30),
            9,
            ''
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        chosen_window.addChild(this.chosen_mapname);

        this.chosen_goal = CCLabelTTF.labelWithString(
            '',
            CGSizeMake(112, 64),
            UITextAlignmentLeft,
            'Carton Six',
            12
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.chosen_goal.setColor(ccc3(0, 0, 0));
        this.chosen_goal.setPosition(Common.pct_of_obj(chosen_window, 0.815, 0.47 + offset));
        chosen_window.addChild(this.chosen_goal);

        this.show_reward = CCSprite.node();
        chosen_window.addChild(this.show_reward);

        this.show_reward.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(chosen_window, 0.74, 0.3 + offset),
                ccc3(200, 0, 0),
                11,
                'Reward:'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );

        this.reward_amount = Common.cons_label_pos(
            Common.pct_of_obj(chosen_window, 0.79, 0.17 + offset),
            ccc3(0, 0, 0),
            19,
            '000000'
        )
            .anchor_pt(ccp(0, 0.5))
            .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.show_reward.addChild(this.reward_amount);

        const coinIcon = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ITEM_SS),
            FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'star_coin')
        )
            .pos(Common.pct_of_obj(chosen_window, 0.7275, 0.17 + offset))
            .set_scale(0.6);
        this.show_reward.addChild(coinIcon);

        this.show_already_beaten = CCSprite.node();
        this.show_already_beaten.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(chosen_window, 0.8, 0.27 + offset),
                ccc3(110, 110, 110),
                17,
                'Completed!'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );
        chosen_window.addChild(this.show_already_beaten);

        const closebutton = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_closebutton',
            this,
            'close',
            Common.pct_of_obj(chosen_window, 0.975, 0.95)
        );
        closebutton.setScale(1);
        const m = CCMenu.menuWithItems(closebutton);
        m.setPosition(CGPointZero);
        chosen_window.addChild(m);

        this.chosen_preview = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            CGRectZero
        ).pos(Common.pct_of_obj(chosen_window, 0.3, 0.51));
        chosen_window.addChild(this.chosen_preview);

        const back = MenuCommon.item_from(
            TEX_NMENU_LEVELSELOBJ,
            'gobackbutton',
            this,
            'back_to_select',
            Common.pct_of_obj(chosen_window, 0.05, 0)
        );
        back.setScale(1);

        const play = MenuCommon.item_from(
            TEX_NMENU_LEVELSELOBJ,
            'runbutton',
            this,
            'play',
            Common.pct_of_obj(chosen_window, 0.97, 0)
        );
        play.setScale(1);

        const but = CCMenu.menuWithItems(back, play);
        but.setPosition(CGPointZero);
        chosen_window.addChild(but);

        this.chosen_name.setString('');
        this.chosen_goal.setString('');

        this.chosenmenu.addChild(chosen_window);
    }

    close() {
        AudioManager.playsfx(SFX_MENU_DOWN);
        GEventDispatcher.push_event(
            GEvent.cons_type(GEventType_MENU_GOTO_PAGE).add_i1(MENU_STARTING_PAGE_ID, 0)
        );
    }

    arrow_left() {
        if (this.page_offset > 0) {
            this.page_offset -= PANES_PER_PAGE;
            AudioManager.playsfx(SFX_MENU_UP);
        }
        this.update_selectmenu();
    }

    arrow_right() {
        if (this.page_offset + PANES_PER_PAGE < ChallengeRecord.get_num_challenges()) {
            this.page_offset += PANES_PER_PAGE;
            AudioManager.playsfx(SFX_MENU_UP);
        }
        this.update_selectmenu();
    }

    set_to_highest_unlocked_page() {
        const highest = Math.min(
            ChallengeRecord.get_highest_available_challenge(),
            ChallengeRecord.get_num_challenges() - 1
        );
        this.page_offset = Math.floor(highest / PANES_PER_PAGE) * PANES_PER_PAGE;
        this.update_selectmenu();
        this.pagewindow.setVisible(true);
        this.selectmenu.setVisible(true);
        this.chosenmenu.setVisible(false);
    }

    set_to_first_page() {
        this.page_offset = 0;
        this.update_selectmenu();
        this.pagewindow.setVisible(true);
        this.selectmenu.setVisible(true);
        this.chosenmenu.setVisible(false);
    }

    update_selectmenu() {
        const max_chal = ChallengeRecord.get_num_challenges();
        const max_avail = ChallengeRecord.get_highest_available_challenge();

        for (let i = 0; i < PANES_PER_PAGE; i++) {
            const pind = i + this.page_offset;
            if (pind < max_chal) {
                this.panes[i].set_num(pind, pind > max_avail);
                this.panes[i].setVisible(true);
            } else {
                this.panes[i].setVisible(false);
            }
        }
        this.leftarrow.setVisible(this.page_offset > 0);
        this.rightarrow.setVisible(this.page_offset + PANES_PER_PAGE < max_chal);
    }

    update_chosenmenu() {
        const cc = ChallengeRecord.get_challenge_number(this.chosen_level);
        this.chosen_name.setString(`Challenge ${this.chosen_level + 1}:`);
        this.chosen_mapname.setString(cc.map_name);
        this.chosen_goal.setString(cc.to_string());
        this.reward_amount.setString(`${cc.reward}`);

        this.chosen_preview.setTextureRect(ChallengeRecord.get_preview_for(cc.type).rect);

        if (ChallengeRecord.get_beaten_challenge(this.chosen_level)) {
            this.show_reward.setVisible(false);
            this.show_already_beaten.setVisible(true);
        } else {
            this.show_reward.setVisible(true);
            this.show_already_beaten.setVisible(false);
        }
    }

    clicked(i) {
        AudioManager.playsfx(SFX_MENU_UP);
        this.choose_challenge(i);
    }

    back_to_select() {
        this.pagewindow.setVisible(true);
        this.selectmenu.setVisible(true);
        this.chosenmenu.setVisible(false);
        AudioManager.playsfx(SFX_MENU_DOWN);
    }

    play() {
        GEventDispatcher.push_event(
            GEvent.cons_type(GEventType_SELECTED_CHALLENGELEVEL).add_i1(this.chosen_level, 0)
        );
    }

    choose_challenge(i) {
        this.pagewindow.setVisible(false);
        this.chosen_level = i + this.page_offset;
        this.update_chosenmenu();
        this.selectmenu.setVisible(false);
        this.chosenmenu.setVisible(true);
    }

    click0() { this.clicked(0); }
    click1() { this.clicked(1); }
    click2() { this.clicked(2); }
    click3() { this.clicked(3); }
    click4() { this.clicked(4); }
    click5() { this.clicked(5); }
    click6() { this.clicked(6); }
    click7() { this.clicked(7); }

    dealloc() {
        this.selectmenu.removeAllChildrenWithCleanup(true);
        this.chosenmenu.removeAllChildrenWithCleanup(true);
        this.removeAllChildrenWithCleanup(true);
    }
}
