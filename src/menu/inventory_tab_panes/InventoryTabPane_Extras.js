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
import { Common, streq } from '../../util/Common.js';
import { Resource, TEX_NMENU_ITEMS, TEX_NMENU_LEVELSELOBJ } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import {
    AudioManager,
    BGM_GROUP_MENU,
    SFX_MENU_UP,
    SFX_MENU_DOWN,
    SFX_FANFARE_WIN,
    SFX_FANFARE_LOSE,
    SFX_CHECKPOINT,
    SFX_WHIMPER,
    SFX_BARK_LOW,
    SFX_BARK_MID,
    SFX_BARK_HIGH,
    SFX_BOSS_ENTER,
    SFX_CAT_LAUGH,
    SFX_CAT_HIT,
    SFX_CHEER,
    BGMUSIC_MENU1,
    BGMUSIC_INTRO,
    BGMUSIC_GAMELOOP1,
    BGMUSIC_GAMELOOP1_NIGHT,
    BGMUSIC_LAB1,
    BGMUSIC_BOSS1,
    BGMUSIC_CAPEGAMELOOP,
    BGMUSIC_JINGLE,
    BGMUSIC_GAMELOOP2,
    BGMUSIC_GAMELOOP2_NIGHT,
    BGMUSIC_GAMELOOP3,
    BGMUSIC_GAMELOOP3_NIGHT,
    BGMUSIC_INVINCIBLE,
} from '../../util/AudioManager.js';
import {
    ExtrasManager,
    EXTRAS_ART_GOOBER,
    EXTRAS_ART_MOEMOERUSH,
    EXTRAS_ART_PENGMAKU,
    EXTRAS_ART_WINDOWCLEANER,
    EXTRAS_ART_OLDLOGO,
    EXTRAS_ART_GANG,
    EXTRAS_ART_WORLD4_EARLY,
    EXTRAS_ART_OLDDOG,
    EXTRAS_ART_WORLD1_PROGRESS,
    EXTRAS_ART_LABASSETS,
    EXTRAS_ART_LOGOHEAD,
    EXTRAS_ART_LABENTRANCE,
    EXTRAS_ART_INTRO_FRAME1,
    EXTRAS_ART_DOGS_FINAL,
    EXTRAS_ART_LAB_FINAL,
    EXTRAS_ART_WORLD3_EARLY,
    EXTRAS_ART_SUN,
    EXTRAS_ART_WORLD5_EARLY,
    EXTRAS_ART_GOSTRICH,
    EXTRAS_ART_MENU4,
    EXTRAS_ART_MENU3,
    EXTRAS_ART_MENU2,
    EXTRAS_ART_MENU1,
    EXTRAS_ART_TUTORIAL2,
    EXTRAS_ART_TUTORIAL1,
    EXTRAS_ART_WORLD2_EARLY,
    EXTRAS_ART_WORLD1_EARLY,
    EXTRAS_ART_DOG_FINAL,
    EXTRAS_ART_ROBOTS,
    EXTRAS_ART_BOSS,
    EXTRAS_ART_ITEMS,
    EXTRAS_ART_LAB,
    EXTRAS_ART_BIRTHDAY,
} from '../../user/ExtrasManager.js';
import { InventoryTabPane, MenuCommon, AnimatedTouchButton } from '../MenuCommon.js';
import { ExtrasArtPopup } from '../ExtrasArtPopup.js';
import { InventoryLayerTabScrollList } from './InventoryLayerTabScrollList.js';

const ExtrasPaneMode_NONE = 0;
const ExtrasPaneMode_ART = 1;
const ExtrasPaneMode_MUSIC = 2;
const ExtrasPaneMode_SFX = 3;

const ICON_MUSIC = 'extrasicon_music';
const ICON_ART = 'extrasicon_art';
const ICON_SFX = 'extrasicon_sfx';

const ART_ENTRIES = [
    [EXTRAS_ART_GOOBER, 'Goober'],
    [EXTRAS_ART_WINDOWCLEANER, 'Window'],
    [EXTRAS_ART_PENGMAKU, 'Pengmaku'],
    [EXTRAS_ART_MOEMOERUSH, 'MoeMoe'],
    [EXTRAS_ART_OLDLOGO, 'Old Logo'],
    [EXTRAS_ART_GANG, 'The Gang'],
    [EXTRAS_ART_WORLD4_EARLY, 'World4'],
    [EXTRAS_ART_OLDDOG, 'Old Dog'],
    [EXTRAS_ART_WORLD1_PROGRESS, 'World1Prog'],
    [EXTRAS_ART_LABASSETS, 'LabStuff'],
    [EXTRAS_ART_LOGOHEAD, 'LogoHead'],
    [EXTRAS_ART_LABENTRANCE, 'LabEntr'],
    [EXTRAS_ART_INTRO_FRAME1, 'Intro1'],
    [EXTRAS_ART_DOGS_FINAL, 'DogsFin'],
    [EXTRAS_ART_LAB_FINAL, 'LabFin'],
    [EXTRAS_ART_WORLD3_EARLY, 'World3'],
    [EXTRAS_ART_SUN, 'Sun'],
    [EXTRAS_ART_WORLD5_EARLY, 'World5'],
    [EXTRAS_ART_GOSTRICH, 'Gostrich'],
    [EXTRAS_ART_MENU4, 'Menu4'],
    [EXTRAS_ART_MENU3, 'Menu3'],
    [EXTRAS_ART_MENU2, 'Menu2'],
    [EXTRAS_ART_MENU1, 'Menu1'],
    [EXTRAS_ART_TUTORIAL2, 'Tut2'],
    [EXTRAS_ART_TUTORIAL1, 'Tut1'],
    [EXTRAS_ART_WORLD2_EARLY, 'World2'],
    [EXTRAS_ART_WORLD1_EARLY, 'World1'],
    [EXTRAS_ART_DOG_FINAL, 'OGFin'],
    [EXTRAS_ART_ROBOTS, 'Robots'],
    [EXTRAS_ART_BOSS, 'Boss'],
    [EXTRAS_ART_ITEMS, 'Items'],
    [EXTRAS_ART_LAB, 'Lab'],
    [EXTRAS_ART_BIRTHDAY, 'Cake'],
];

const MUSIC_ENTRIES = [
    [BGMUSIC_MENU1, 'Menu'],
    [BGMUSIC_INTRO, 'Intro'],
    [BGMUSIC_GAMELOOP1, 'World1-1'],
    [BGMUSIC_GAMELOOP1_NIGHT, 'World1-2'],
    [BGMUSIC_LAB1, 'Lab'],
    [BGMUSIC_BOSS1, 'Boss'],
    [BGMUSIC_CAPEGAMELOOP, 'Sky World'],
    [BGMUSIC_JINGLE, 'Jingle'],
    [BGMUSIC_GAMELOOP2, 'World2-1'],
    [BGMUSIC_GAMELOOP2_NIGHT, 'World2-2'],
    [BGMUSIC_GAMELOOP3, 'World3-1'],
    [BGMUSIC_GAMELOOP3_NIGHT, 'World3-2'],
    [BGMUSIC_INVINCIBLE, 'Invincible'],
];

const SFX_ENTRIES = [
    [SFX_FANFARE_WIN, 'Happy'],
    [SFX_FANFARE_LOSE, 'Sad'],
    [SFX_CHECKPOINT, 'Checkpt'],
    [SFX_WHIMPER, 'Whimper'],
    [SFX_BARK_HIGH, 'Bark1'],
    [SFX_BARK_MID, 'Bark2'],
    [SFX_BARK_LOW, 'Bark3'],
    [SFX_BOSS_ENTER, 'Boss'],
    [SFX_CAT_LAUGH, 'CatLaugh'],
    [SFX_CAT_HIT, 'CatHit'],
    [SFX_CHEER, 'Cheer'],
];

export class InventoryTabPane_Extras extends InventoryTabPane {
    constructor() {
        super();
        this.list = null;
        this.cur_mode = ExtrasPaneMode_NONE;
        this.selected_mode = ExtrasPaneMode_NONE;
        this.name_disp = null;
        this.desc_disp = null;
        this.categ_sel = null;
        this.categ_sel_back = null;
        this.action_button = null;
        this.action_button_label = null;
        this.action_select_id = null;
        this.touches = [];
    }

    static cons(parent) {
        return InventoryTabPane_Extras.node().cons(parent);
    }

    cons(parent) {
        this.touches = [];
        this.action_select_id = null;
        this.cur_mode = ExtrasPaneMode_NONE;
        this.selected_mode = ExtrasPaneMode_NONE;

        this.name_disp = Common.cons_label_pos(
            Common.pct_of_obj(parent, 0.4, 0.88),
            ccc3(205, 51, 51),
            24,
            ''
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.name_disp.setAnchorPoint(ccp(0, 1));
        this.addChild(this.name_disp);

        this.desc_disp = CCLabelTTF.labelWithString(
            '',
            CGSizeMake(245, 0),
            UITextAlignmentLeft,
            'Carton Six',
            13
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.desc_disp.setPosition(Common.pct_of_obj(parent, 0.4, 0.7));
        this.desc_disp.setAnchorPoint(ccp(0, 1));
        this.desc_disp.setColor(ccc3(0, 0, 0));
        this.addChild(this.desc_disp);

        this.list = InventoryLayerTabScrollList.cons_parent(parent, this);
        this.update_list();

        const arrowRect = FileCache.get_cgrect_from_plist(
            TEX_NMENU_LEVELSELOBJ,
            'challengeselectnextarrow'
        );
        this.categ_sel = AnimatedTouchButton.cons_pt(
            CGPointZero,
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            arrowRect,
            Common.cons_callback(this, 'enter_category_select')
        );
        this.addChild(
            MenuCommon.cons_descaler_for(this.categ_sel, Common.pct_of_obj(parent, 0.9, 0.15))
        );
        this.touches.push(this.categ_sel);

        this.categ_sel_back = AnimatedTouchButton.cons_pt(
            CGPointZero,
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            arrowRect,
            Common.cons_callback(this, 'back_category_select')
        );
        const reversed_arrow = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            arrowRect
        );
        reversed_arrow.setPosition(Common.pct_of_obj(this.categ_sel_back, 0.5, 0.5));
        reversed_arrow.setScaleX(-1);
        this.categ_sel_back.addChild(reversed_arrow);
        this.addChild(
            MenuCommon.cons_descaler_for(this.categ_sel_back, Common.pct_of_obj(parent, 0.4, 0.15))
        );
        this.touches.push(this.categ_sel_back);

        this.action_button = AnimatedTouchButton.cons_pt(
            CGPointZero,
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'nmenu_shoptab'),
            Common.cons_callback(this, 'action_button_press')
        );
        this.action_button_label = Common.cons_label_pos(
            Common.pct_of_obj(this.action_button, 0.5, 0.5),
            ccc3(0, 0, 0),
            16,
            ''
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.action_button.addChild(this.action_button_label);
        this.addChild(
            MenuCommon.cons_descaler_for(this.action_button, Common.pct_of_obj(parent, 0.85, 0.15))
        );
        this.touches.push(this.action_button);

        this.update_buttons();
        return this;
    }

    add_tab(text, texid, callback) {
        this.list.add_tab(
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, texid),
            text,
            '',
            callback
        );
    }

    update_list() {
        this.list.clear_tabs();
        if (this.cur_mode === ExtrasPaneMode_NONE) {
            this.add_tab('Art', ICON_ART, Common.cons_callback(this, 'category_select_art'));
            this.add_tab('Music', ICON_MUSIC, Common.cons_callback(this, 'category_select_music'));
            this.add_tab('Sfx', ICON_SFX, Common.cons_callback(this, 'category_select_sfx'));

            this.name_disp.set_label('Extras');
            this.desc_disp.set_label(
                'Unlock concept art, music and sfx from the game and view them here!'
            );
        } else if (this.cur_mode === ExtrasPaneMode_ART) {
            for (let i = 0; i < ART_ENTRIES.length; i++) {
                const [key, label] = ART_ENTRIES[i];
                if (ExtrasManager.own_extra_for_key(key)) {
                    this.add_tab(label, ICON_ART, Common.cons_callback(this, () => this.select_art(key)));
                }
            }
        } else if (this.cur_mode === ExtrasPaneMode_MUSIC) {
            for (let i = 0; i < MUSIC_ENTRIES.length; i++) {
                const [key, label] = MUSIC_ENTRIES[i];
                if (ExtrasManager.own_extra_for_key(key)) {
                    this.add_tab(label, ICON_MUSIC, Common.cons_callback(this, () => this.select_music(key)));
                }
            }
        } else if (this.cur_mode === ExtrasPaneMode_SFX) {
            for (let i = 0; i < SFX_ENTRIES.length; i++) {
                const [key, label] = SFX_ENTRIES[i];
                if (ExtrasManager.own_extra_for_key(key)) {
                    this.add_tab(label, ICON_SFX, Common.cons_callback(this, () => this.select_sfx(key)));
                }
            }
        }

        if (this.list.get_num_tabs() === 0) {
            this.desc_disp.set_label('Unlock more extras from the store and wheel of prizes!');
        }
    }

    action_button_press() {
        if (this.action_select_id == null) return;
        if (this.cur_mode === ExtrasPaneMode_MUSIC) {
            AudioManager.playbgm_file(this.action_select_id);
        } else if (this.cur_mode === ExtrasPaneMode_SFX) {
            if (
                streq(this.action_select_id, SFX_FANFARE_WIN) ||
                streq(this.action_select_id, SFX_FANFARE_LOSE)
            ) {
                AudioManager.mute_music_for(10);
            } else {
                AudioManager.mute_music_for(4);
            }
            AudioManager.playsfx(this.action_select_id);
        } else if (this.cur_mode === ExtrasPaneMode_ART) {
            MenuCommon.popup(ExtrasArtPopup.cons_key(this.action_select_id));
        }
    }

    select_art(art_id) {
        this.action_select_id = art_id;
        this.update_buttons();
    }

    select_music(music_id) {
        this.action_select_id = music_id;
        this.update_buttons();
    }

    select_sfx(sfx_id) {
        this.action_select_id = sfx_id;
        this.update_buttons();
    }

    update() {
        if (!this.visible) return;
        this.list.update();
        for (let i = 0; i < this.touches.length; i++) {
            const b = this.touches[i];
            if (typeof b.update === 'function') b.update();
        }
    }

    update_buttons() {
        this.categ_sel.setVisible(
            this.cur_mode === ExtrasPaneMode_NONE &&
                (this.selected_mode === ExtrasPaneMode_ART ||
                    this.selected_mode === ExtrasPaneMode_MUSIC ||
                    this.selected_mode === ExtrasPaneMode_SFX)
        );
        this.categ_sel_back.setVisible(
            this.cur_mode === ExtrasPaneMode_ART ||
                this.cur_mode === ExtrasPaneMode_MUSIC ||
                this.cur_mode === ExtrasPaneMode_SFX
        );
        this.action_button.setVisible(this.action_select_id != null);

        if (this.action_button.visible) {
            if (this.cur_mode === ExtrasPaneMode_ART) {
                this.action_button_label.set_label('View!');
            } else if (
                this.cur_mode === ExtrasPaneMode_MUSIC ||
                this.cur_mode === ExtrasPaneMode_SFX
            ) {
                this.action_button_label.set_label('Play!');
            }
            if (this.action_select_id != null) {
                this.name_disp.setString(ExtrasManager.name_for_key(this.action_select_id));
                this.desc_disp.setString(ExtrasManager.desc_for_key(this.action_select_id));
            }
        }
    }

    back_category_select() {
        AudioManager.playsfx(SFX_MENU_DOWN);
        if (
            this.cur_mode === ExtrasPaneMode_ART ||
            this.cur_mode === ExtrasPaneMode_MUSIC ||
            this.cur_mode === ExtrasPaneMode_SFX
        ) {
            this.cur_mode = ExtrasPaneMode_NONE;
            this.selected_mode = ExtrasPaneMode_NONE;
            this.action_select_id = null;
            this.update_list();
        }
        this.update_buttons();
    }

    enter_category_select() {
        AudioManager.playsfx(SFX_MENU_UP);
        if (
            this.selected_mode === ExtrasPaneMode_ART ||
            this.selected_mode === ExtrasPaneMode_MUSIC ||
            this.selected_mode === ExtrasPaneMode_SFX
        ) {
            this.cur_mode = this.selected_mode;
            this.selected_mode = ExtrasPaneMode_NONE;
            this.action_select_id = null;
            this.update_list();
        }
        this.update_buttons();
    }

    category_select_art() {
        this.selected_mode = ExtrasPaneMode_ART;
        this.name_disp.set_label('Art');
        this.desc_disp.set_label('View concept art!');
        this.update_buttons();
    }

    category_select_music() {
        this.selected_mode = ExtrasPaneMode_MUSIC;
        this.name_disp.set_label('Music');
        this.desc_disp.set_label('Listen to game music!');
        this.update_buttons();
    }

    category_select_sfx() {
        this.selected_mode = ExtrasPaneMode_SFX;
        this.name_disp.set_label('SFX');
        this.desc_disp.set_label('Hear game sound effects!');
        this.update_buttons();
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
        for (let i = 0; i < this.touches.length; i++) {
            this.touches[i].touch_move(pt);
        }
    }

    touch_end(pt) {
        if (!this.visible) return;
        this.list.touch_end(pt);
        for (let i = 0; i < this.touches.length; i++) {
            this.touches[i].touch_end(pt);
        }
    }

    set_pane_open(t) {
        const wasVisible = this.visible;
        if (t && this.cur_mode !== ExtrasPaneMode_NONE) {
            this.update_list();
        }
        this.setVisible(t);
        if (!t && wasVisible && AudioManager.get_cur_group() === -1 && AudioManager.get_play_bgm()) {
            AudioManager.playbgm_imm(BGM_GROUP_MENU);
        }
    }

    dealloc() {
        if (this.list) this.list.clear_tabs();
    }
}
