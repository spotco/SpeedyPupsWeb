import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CSF_CCSprite,
    ccp,
    ccc3,
    CGRectMake,
    CGRectContainsPoint,
    clampf,
} from '../../cocos/index.js';
import { Common, CGPointAdd } from '../../util/Common.js';
import {
    Resource,
    TEX_NMENU_ITEMS,
    TEX_NMENU_LEVELSELOBJ,
    TEX_FREERUNSTARTICONS,
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_MENU_UP } from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEventType_MENU_INVENTORY,
    GEVentType_MENU_CLOSE_INVENTORY,
    GEventType_MENU_TICK,
} from '../../util/GEventDispatcher.js';
import {
    FreeRunStartAtManager,
    FreeRunStartAt_TUTORIAL,
    FreeRunStartAt_WORLD1,
    FreeRunStartAt_LAB1,
    FreeRunStartAt_WORLD2,
    FreeRunStartAt_LAB2,
    FreeRunStartAt_WORLD3,
    FreeRunStartAt_LAB3,
} from '../../user/FreeRunStartAtManager.js';
import { Player } from '../../game/player/Player.js';
import {
    NMenuPage,
    MenuCommon,
    TouchButton,
    HoldTouchButton,
    ClippingNode,
} from '../MenuCommon.js';

class MapIconTouchButton extends TouchButton {
    constructor() {
        super();
        this.starting_loc = FreeRunStartAt_TUTORIAL;
        this.clipping_area = CGRectMake(0, 0, 0, 0);
        this.disp_text = null;
    }

    static cons_loc(loc, pos, clip, tcb) {
        return MapIconTouchButton.node().cons_loc(loc, pos, clip, tcb);
    }

    cons_loc(loc, pos, clip, tcb) {
        this.setPosition(pos);
        this.starting_loc = loc;
        this.clipping_area = clip;
        this.cb = tcb;

        const iconRect = FreeRunStartAtManager.get_icon_for_loc(loc).rect;
        this.disp_text = Common.cons_label_pos(
            ccp(iconRect.size.width / 2.0, -7),
            ccc3(0, 0, 0),
            13,
            FreeRunStartAtManager.name_for_loc(loc)
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.addChild(this.disp_text);
        this.set_icon_and_text();

        return this;
    }

    set_icon_and_text() {
        const tr = FreeRunStartAtManager.get_icon_for_loc(this.starting_loc);
        this.setTexture(tr.tex);
        if (FreeRunStartAtManager.get_can_start_at(this.starting_loc)) {
            this.setTextureRect(tr.rect);
            this.disp_text.setColor(ccc3(0, 0, 0));
            this.disp_text.setString(FreeRunStartAtManager.name_for_loc(this.starting_loc));
        } else {
            this.setTextureRect(
                FileCache.get_cgrect_from_plist(TEX_FREERUNSTARTICONS, 'icon_question')
            );
            this.disp_text.setColor(ccc3(80, 80, 80));
            this.disp_text.setString('Locked');
        }
    }

    update() {
        this.csf_setScale((1 - this.csf_scale()) / 5.0 + this.csf_scale());
    }

    touch_begin(pt) {
        if (!FreeRunStartAtManager.get_can_start_at(this.starting_loc)) return;
        const scrn_pt = pt;
        const local = this.convertToNodeSpace(pt);
        const hitrect = this.hit_rect_local();
        if (CGRectContainsPoint(hitrect, local)) {
            if (!CGRectContainsPoint(this.clipping_area, scrn_pt)) {
                return;
            }
            this.csf_setScale(1.4);
            if (this.cb && this.cb.target) {
                if (typeof this.cb.selector === 'function') {
                    this.cb.selector.call(this.cb.target, this);
                } else if (typeof this.cb.target[this.cb.selector] === 'function') {
                    this.cb.target[this.cb.selector](this);
                }
            }
        }
    }

    hit_rect_local() {
        const hr = super.hit_rect_local();
        return CGRectMake(
            hr.origin.x - 10,
            hr.origin.y - 10,
            hr.size.width + 20,
            hr.size.height + 20
        );
    }
}

export class NMenuWorldSelectPage extends NMenuPage {
    static cons() {
        return NMenuWorldSelectPage.node();
    }

    constructor() {
        super();
        this.clipper_anchor = null;
        this.scroll_left_arrow = null;
        this.scroll_right_arrow = null;
        this.selector_icon = null;
        this.selector_icon_target_pos = ccp(0, 0);

        this.is_scroll = false;
        this.last_scroll_pt = ccp(0, 0);
        this.scroll_move_ct = 0;
        this.vx = 0;
        this.clippedholder_x_min = 0;
        this.clippedholder_x_max = 0;
        this.touches = [];

        GEventDispatcher.add_listener(this);

        this.addChild(
            Common.cons_label_pos(Common.screen_pctwid(0.5, 0.85), ccc3(0, 0, 0), 18, 'World Start')
        );

        const scr = Common.SCREEN();
        const clipper = ClippingNode.node();
        clipper.setClippingRegion(
            CGRectMake(scr.width * 0.2, scr.height * 0.4, scr.width * 0.6, scr.height * 0.45)
        );
        this.addChild(clipper);

        this.clipper_anchor = CCSprite.node();
        const zero_anchor = CCSprite.node().pos(ccp(scr.width * 0.175, scr.height * 0.44));
        zero_anchor.addChild(this.clipper_anchor);
        clipper.addChild(zero_anchor);

        this.clipper_anchor.addChild(
            CSF_CCSprite.spriteWithTexture(
                Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
                FileCache.get_cgrect_from_plist(TEX_NMENU_LEVELSELOBJ, 'world_select_map')
            )
                .anchor_pt(ccp(0, 0))
                .pos(ccp(0, -12.5))
        );

        const locs = [
            FreeRunStartAt_TUTORIAL,
            FreeRunStartAt_WORLD1,
            FreeRunStartAt_LAB1,
            FreeRunStartAt_WORLD2,
            FreeRunStartAt_LAB2,
            FreeRunStartAt_WORLD3,
            FreeRunStartAt_LAB3,
        ];
        const locpos = [
            ccp(77, 47),
            ccp(175, 85),
            ccp(275, 49),
            ccp(377, 28),
            ccp(487, 40),
            ccp(597, 75),
            ccp(702, 67),
        ];

        let selector_icon_position = ccp(50, 70);
        const curStart = FreeRunStartAtManager.get_starting_loc();
        for (let i = 0; i < locs.length; i++) {
            const b = MapIconTouchButton.cons_loc(
                locs[i],
                locpos[i],
                clipper.clippingRegion,
                Common.cons_callback(this, 'mapicontouch')
            );
            this.clipper_anchor.addChild(b);
            this.touches.push(b);
            this.clippedholder_x_min = -locpos[i].x + scr.width * 0.475;

            if (locs[i] === curStart) {
                selector_icon_position = CGPointAdd(b.position, ccp(0, 20));
                b.setOpacity(255);
            } else {
                b.setOpacity(150);
            }
        }

        this.selector_icon = CSF_CCSprite.node();
        this.selector_icon.runAction(
            Common.cons_anim(['dog_selector_0', 'dog_selector_1'], 0.2, TEX_NMENU_ITEMS)
        );
        this.selector_icon.csf_setScale(0.6);
        this.selector_icon.setAnchorPoint(ccp(0.44, 0.5));
        this.selector_icon.setPosition(selector_icon_position);
        this.selector_icon_target_pos = ccp(selector_icon_position.x, selector_icon_position.y);
        this.clipper_anchor.addChild(this.selector_icon);

        this.clippedholder_x_max = 0;
        const neupos = ccp(
            clampf(
                -(selector_icon_position.x - clipper.clippingRegion.size.width / 2.0),
                this.clippedholder_x_min,
                this.clippedholder_x_max
            ),
            this.clipper_anchor.position.y
        );
        this.clipper_anchor.setPosition(neupos);

        const scrollArrowRect = FileCache.get_cgrect_from_plist(
            TEX_NMENU_ITEMS,
            'settingspage_scrollright'
        );
        this.scroll_right_arrow = HoldTouchButton.cons_pt(
            Common.screen_pctwid(0.83, 0.615),
            Resource.get_tex(TEX_NMENU_ITEMS),
            scrollArrowRect
        );
        this.scroll_right_arrow.setScaleX(1.5);
        this.addChild(this.scroll_right_arrow);
        this.touches.push(this.scroll_right_arrow);

        this.scroll_left_arrow = HoldTouchButton.cons_pt(
            Common.screen_pctwid(0.17, 0.615),
            Resource.get_tex(TEX_NMENU_ITEMS),
            scrollArrowRect
        );
        this.scroll_left_arrow.setScaleX(-1.5);
        this.addChild(this.scroll_left_arrow);
        this.touches.push(this.scroll_left_arrow);

        this.addChild(MenuCommon.cons_common_nav_menu());
    }

    mapicontouch(button) {
        if (FreeRunStartAtManager.get_can_start_at(button.starting_loc)) {
            FreeRunStartAtManager.set_starting_loc(button.starting_loc);
            this.selector_icon_target_pos = CGPointAdd(button.position, ccp(0, 20));

            for (let i = 0; i < this.touches.length; i++) {
                const b = this.touches[i];
                if (b instanceof MapIconTouchButton) b.setOpacity(150);
            }
            button.setOpacity(255);

            Player.character_bark();
            AudioManager.playsfx(SFX_MENU_UP);
        }
    }

    dispatch_event(e) {
        if (e.type === GEventType_MENU_INVENTORY) {
            // no-op
        } else if (e.type === GEVentType_MENU_CLOSE_INVENTORY) {
            // no-op
        } else if (e.type === GEventType_MENU_TICK && this.visible) {
            this.update();
        }
    }

    setVisible(visible) {
        if (visible) {
            const curStart = FreeRunStartAtManager.get_starting_loc();
            for (let i = 0; i < this.touches.length; i++) {
                const b = this.touches[i];
                if (typeof b.set_icon_and_text === 'function') {
                    b.set_icon_and_text();
                    if (b.starting_loc === curStart) {
                        this.selector_icon_target_pos = CGPointAdd(b.position, ccp(0, 20));
                        b.setOpacity(255);
                    } else {
                        b.setOpacity(150);
                    }
                }
            }
        }
        super.setVisible(visible);
    }

    update() {
        if (!this.visible) return;
        let neupos;
        if (this.scroll_left_arrow.pressed) {
            neupos = CGPointAdd(ccp(7.5, 0), this.clipper_anchor.position);
        } else if (this.scroll_right_arrow.pressed) {
            neupos = CGPointAdd(ccp(-7.5, 0), this.clipper_anchor.position);
        } else {
            neupos = CGPointAdd(ccp(this.vx, 0), this.clipper_anchor.position);
        }

        neupos.x = clampf(neupos.x, this.clippedholder_x_min, this.clippedholder_x_max);
        this.clipper_anchor.setPosition(neupos);
        this.vx *= 0.8;
        this.scroll_right_arrow.setVisible(neupos.x > this.clippedholder_x_min);
        this.scroll_left_arrow.setVisible(neupos.x < this.clippedholder_x_max);

        this.selector_icon.setPosition(
            ccp(
                (this.selector_icon_target_pos.x - this.selector_icon.position.x) / 5.0 +
                    this.selector_icon.position.x,
                (this.selector_icon_target_pos.y - this.selector_icon.position.y) / 5.0 +
                    this.selector_icon.position.y
            )
        );

        for (let i = 0; i < this.touches.length; i++) {
            const btn = this.touches[i];
            if (typeof btn.update === 'function') btn.update();
        }
    }

    touch_begin(pt) {
        this.is_scroll = true;
        this.last_scroll_pt = pt;
        this.scroll_move_ct = 0;
        for (let i = 0; i < this.touches.length; i++) {
            if (this.touches[i] instanceof HoldTouchButton) {
                this.touches[i].touch_begin(pt);
            }
        }
    }

    touch_move(pt) {
        if (!this.visible || !this.is_scroll) return;
        const xdelta = ccp(-this.last_scroll_pt.x + pt.x, 0);
        this.last_scroll_pt = pt;

        const sign = Common.sig(xdelta.x);
        let av = (10.0 * Math.min(Math.abs(xdelta.x), 30)) / 30.0;
        av /= Math.max(1, 8.0 - this.scroll_move_ct);
        this.vx += sign * av;
        this.scroll_move_ct++;

        for (let i = 0; i < this.touches.length; i++) {
            if (this.touches[i] instanceof HoldTouchButton) {
                this.touches[i].touch_move(pt);
            }
        }
    }

    touch_end(pt) {
        if (!this.visible) return;
        if (this.scroll_move_ct < 5) {
            for (let i = this.touches.length - 1; i >= 0; i--) {
                this.touches[i].touch_begin(pt);
            }
        }
        this.is_scroll = false;

        for (let i = 0; i < this.touches.length; i++) {
            if (this.touches[i] instanceof HoldTouchButton) {
                this.touches[i].touch_end(pt);
            }
        }
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        super.onExit();
    }

    dealloc() {
        this.touches.length = 0;
        this.removeAllChildrenWithCleanup(true);
    }
}
