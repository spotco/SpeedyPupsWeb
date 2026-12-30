import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CSF_CCSprite,
    CCSpriteFrame,
    CCMenu,
    ccp,
    ccc3,
    CGPointZero,
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import {
    Resource,
    TEX_NMENU_ITEMS,
    TEX_DOG_RUN_1,
    TEX_DOG_RUN_2,
    TEX_DOG_RUN_3,
    TEX_DOG_RUN_4,
    TEX_DOG_RUN_5,
    TEX_DOG_RUN_6,
    TEX_DOG_RUN_7,
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_MENU_UP } from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_MENU_INVENTORY,
    GEVentType_MENU_CLOSE_INVENTORY,
    GEventType_MENU_TICK,
    GEventType_CHANGE_CURRENT_DOG,
} from '../../util/GEventDispatcher.js';
import { UserInventory } from '../../user/UserInventory.js';
import { Player } from '../../game/player/Player.js';
import { NMenuPage, MenuCommon } from '../MenuCommon.js';

const ANIM_TABLE = [
    '',
    TEX_DOG_RUN_1,
    TEX_DOG_RUN_2,
    TEX_DOG_RUN_3,
    TEX_DOG_RUN_4,
    TEX_DOG_RUN_5,
    TEX_DOG_RUN_6,
    TEX_DOG_RUN_7,
];

const t_CHARSELMENU = 123901;
const t_CURTAINS = 12345;

export class NMenuCharSelectPage extends NMenuPage {
    static cons() {
        return NMenuCharSelectPage.node();
    }

    constructor() {
        super();
        this.dog_spr = null;
        this.spotlight = null;
        this.controlm = null;
        this.select = null;
        this.cur_dog = 1;
        this.available_disp = null;
        this.name_disp = null;
        this.power_disp = null;
        this.locked_disp = null;
        this.nav_menu = null;
        this.charselfbutton_anim_scale = 1;

        GEventDispatcher.add_listener(this);

        this.cur_dog = 1;

        this.dog_spr = CSF_CCSprite.node();
        this.dog_spr_anim();
        this.dog_spr.setPosition(Common.screen_pctwid(0.5, 0.35));
        this.addChild(this.dog_spr);

        const charselmenu = MenuCommon.menu_item(
            TEX_NMENU_ITEMS,
            'nmenu_charselmenu',
            Common.screen_pctwid(0.5, 0.75)
        );
        this.addChild(charselmenu, 10, t_CHARSELMENU);

        const leftarrow = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_arrow_left',
            this,
            'arrow_left',
            Common.pct_of_obj(charselmenu, 0, -0.5)
        );
        leftarrow.setScale(1);

        const rightarrow = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_arrow_right',
            this,
            'arrow_right',
            Common.pct_of_obj(charselmenu, 1, -0.5)
        );
        rightarrow.setScale(1);

        this.select = MenuCommon.item_from(
            TEX_NMENU_ITEMS,
            'nmenu_checkbutton',
            this,
            'select_char',
            Common.pct_of_obj(charselmenu, 1, 0)
        );
        this.select.setScale(1);

        this.controlm = CCMenu.menuWithItems(leftarrow, rightarrow, this.select);
        this.controlm.setPosition(CGPointZero);
        charselmenu.addChild(this.controlm, 1);

        this.spotlight = MenuCommon.menu_item(
            TEX_NMENU_ITEMS,
            'nmenu_spotlight',
            Common.screen_pctwid(0.5, 0.55)
        );
        this.addChild(this.spotlight);

        const curtains = MenuCommon.menu_item(
            TEX_NMENU_ITEMS,
            'nmenu_curtains',
            Common.screen_pctwid(0.5, 0.95)
        );
        curtains.setScaleX(Common.scale_from_default().x);
        this.addChild(curtains, 0, t_CURTAINS);

        this.nav_menu = MenuCommon.cons_common_nav_menu();
        this.addChild(this.nav_menu);

        this.available_disp = CCSprite.node();
        charselmenu.addChild(this.available_disp);

        this.available_disp.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(charselmenu, 0.08, 0.6),
                ccc3(200, 20, 20),
                13,
                'Name:'
            )
                .anchor_pt(ccp(0, 0.5))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );

        this.available_disp.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(charselmenu, 0.08, 0.35),
                ccc3(200, 20, 20),
                13,
                'Ability:'
            )
                .anchor_pt(ccp(0, 0.5))
                .set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );

        this.name_disp = Common.cons_label_pos(
            Common.pct_of_obj(charselmenu, 0.225, 0.55),
            ccc3(0, 0, 0),
            20,
            'nom'
        )
            .anchor_pt(ccp(0, 0.5))
            .set_scale(1 / CC_CONTENT_SCALE_FACTOR());

        this.power_disp = Common.cons_label_pos(
            Common.pct_of_obj(charselmenu, 0.275, 0.3),
            ccc3(0, 0, 0),
            20,
            'power'
        )
            .anchor_pt(ccp(0, 0.5))
            .set_scale(1 / CC_CONTENT_SCALE_FACTOR());

        this.available_disp.addChild(this.name_disp);
        this.available_disp.addChild(this.power_disp);

        this.locked_disp = CCSprite.node();
        charselmenu.addChild(this.locked_disp);
        this.locked_disp.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(charselmenu, 0.5, 0.4),
                ccc3(0, 0, 0),
                19,
                'unlock me at the store!'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );

        const curChar = Player.get_character();
        for (let i = 1; i < ANIM_TABLE.length; i++) {
            if (ANIM_TABLE[i] === curChar) {
                this.cur_dog = i;
                break;
            }
        }
        this.refresh();

        this.charselfbutton_anim_scale = 1;
    }

    setVisible(visible) {
        if (visible && !this.visible) {
            this.refresh();
        }
        super.setVisible(visible);
    }

    cons_anim(tar) {
        const frames = [
            'sit_0', 'sit_1', 'sit_2',
            'sit_0', 'sit_1', 'sit_2',
            'sit_0', 'sit_1', 'sit_2',
            'sit_0', 'sit_1_blink', 'sit_2',
        ];
        const texture = Resource.get_tex(tar);
        const animFrames = [];
        for (let i = 0; i < frames.length; i++) {
            animFrames.push(
                CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, frames[i]))
            );
        }
        return Common.make_anim_frames(animFrames, 0.2);
    }

    dog_spr_anim() {
        this.dog_spr.stopAllActions();
        this.dog_spr.runAction(this.cons_anim(ANIM_TABLE[this.cur_dog]));
    }

    dispatch_event(e) {
        if (e.type === GEventType_MENU_INVENTORY) {
            this.controlm.setVisible(false);
        } else if (e.type === GEVentType_MENU_CLOSE_INVENTORY) {
            this.controlm.setVisible(true);
        } else if (e.type === GEventType_MENU_TICK) {
            this.charselfbutton_anim_scale =
                this.charselfbutton_anim_scale - (this.charselfbutton_anim_scale - 1) / 3;
            const charbtn = MenuCommon.nav_menu_get_charselbutton(this.nav_menu);
            if (charbtn) {
                charbtn.setScale(this.charselfbutton_anim_scale * CC_CONTENT_SCALE_FACTOR());
            }
        }
    }

    refresh() {
        const dogKey = ANIM_TABLE[this.cur_dog];
        this.dog_spr_anim();
        if (dogKey === Player.get_character()) {
            this.spotlight.setVisible(true);
            this.select.setVisible(false);
        } else {
            this.spotlight.setVisible(false);
            this.select.setVisible(true);
        }

        if (UserInventory.get_character_unlocked(dogKey)) {
            this.available_disp.setVisible(true);
            this.locked_disp.setVisible(false);
            this.name_disp.setString(Player.get_full_name(dogKey));
            this.power_disp.setString(Player.get_power_desc(dogKey));
            this.dog_spr.setColor(ccc3(255, 255, 255));
        } else {
            this.available_disp.setVisible(false);
            this.locked_disp.setVisible(true);
            this.dog_spr.setColor(ccc3(0, 0, 0));
            this.select.setVisible(false);
        }
    }

    select_char() {
        Player.set_character(ANIM_TABLE[this.cur_dog]);
        GEventDispatcher.push_event(GEvent.cons_type(GEventType_CHANGE_CURRENT_DOG));
        this.refresh();
        this.charselfbutton_anim_scale = 3;
        Player.character_bark();
    }

    arrow_left() {
        this.cur_dog--;
        if (this.cur_dog <= 0) {
            this.cur_dog = ANIM_TABLE.length - 1;
        }
        AudioManager.playsfx(SFX_MENU_UP);
        this.refresh();
    }

    arrow_right() {
        this.cur_dog++;
        if (this.cur_dog >= ANIM_TABLE.length) {
            this.cur_dog = 1;
        }
        AudioManager.playsfx(SFX_MENU_UP);
        this.refresh();
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        super.onExit();
    }

    dealloc() {
        this.removeAllChildrenWithCleanup(true);
    }
}
