import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    ccc3,
    CGPointZero,
    CGRectMake,
    CGRectContainsPoint,
} from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS, TEX_ITEM_SS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { TouchButton, MenuCommon } from './MenuCommon.js';

const SpinButtonMode_OK = 0;
const SpinButtonMode_LOCKED_TIME = 1;
const SpinButtonMode_LOCKED_BONES = 2;

export class SpinButton extends TouchButton {
    constructor() {
        super();
        this.mode = SpinButtonMode_LOCKED_TIME;
        this.pressed = false;
        this.time_disp = null;
        this.cost_disp = null;
        this.locked_icon = null;
    }

    static cons_pt(pos, cb) {
        return SpinButton.node().cons_pt(pos, cb);
    }

    cons_pt(pos, cb) {
        super.cons_pt(
            pos,
            Resource.get_tex(TEX_UI_INGAMEUI_SS),
            FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'spinbutton'),
            cb
        );

        this.locked_icon = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ITEM_SS),
            FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'item_clock')
        );
        this.locked_icon.setPosition(Common.pct_of_obj(this, 0.295, 0.58));
        this.addChild(this.locked_icon);

        this.time_disp = Common.cons_label_pos(
            Common.pct_of_obj(this, 0.6, 0.575),
            ccc3(200, 30, 30),
            17,
            ''
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.addChild(this.time_disp);

        this.cost_disp = Common.cons_label_pos(CGPointZero, ccc3(200, 30, 30), 20, '').set_scale(
            1 / CC_CONTENT_SCALE_FACTOR()
        );
        this.addChild(this.cost_disp);

        this.setScale(0.8);

        this.mode = SpinButtonMode_LOCKED_TIME;
        this.pressed = false;
        this.update_image();
        return this;
    }

    lock_time(time) {
        this.mode = SpinButtonMode_LOCKED_TIME;
        this.time_disp.set_label(MenuCommon.secs_to_prettystr(time));
        this.update_image();
    }

    lock_time_string(msg) {
        this.mode = SpinButtonMode_LOCKED_TIME;
        this.time_disp.set_label(msg);
        this.update_image();
    }

    lock_bones(cost) {
        this.mode = SpinButtonMode_LOCKED_BONES;
        this.time_disp.set_label(`${cost}`);
        this.update_image();
    }

    unlock_cost(cost) {
        this.mode = SpinButtonMode_OK;
        this.cost_disp.set_label(`${cost}`);
        this.update_image();
    }

    start_spin() {
        Common.run_callback(this.cb);
        this.mode = SpinButtonMode_LOCKED_TIME;
        this.update_image();
    }

    update_image() {
        if (this.mode === SpinButtonMode_LOCKED_BONES) {
            this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'spinbutton_locked'));
            this.time_disp.setVisible(true);
            this.cost_disp.setVisible(false);
            this.locked_icon.setVisible(true);
            this.locked_icon.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'goldenbone'));
            this.locked_icon.setScale(1.05);
        } else if (this.mode === SpinButtonMode_LOCKED_TIME) {
            this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'spinbutton_locked'));
            this.time_disp.setVisible(true);
            this.cost_disp.setVisible(false);
            this.locked_icon.setVisible(true);
            this.locked_icon.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'item_clock'));
            this.locked_icon.setScale(0.58);
        } else if (this.mode === SpinButtonMode_OK) {
            this.time_disp.setVisible(false);
            this.cost_disp.setVisible(true);
            this.locked_icon.setVisible(false);
            if (this.pressed) {
                this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'spinbutton_pressed'));
                this.cost_disp.setPosition(Common.pct_of_obj(this, 0.5, 0.265));
            } else {
                this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'spinbutton'));
                this.cost_disp.setPosition(Common.pct_of_obj(this, 0.5, 0.365));
            }
        }
    }

    on_touch() {
        if (!this.visible || this.locked()) return;
        this.pressed = true;
        this.update_image();
    }

    touch_move(pt) {
        if (!this.visible || this.locked()) return;
        const local = this.convertToNodeSpace(pt);
        const hitrect = this.hit_rect_local();
        this.pressed = CGRectContainsPoint(hitrect, local);
        this.update_image();
    }

    touch_end(pt) {
        if (!this.visible || this.locked()) return;
        const local = this.convertToNodeSpace(pt);
        const hitrect = this.hit_rect_local();
        if (this.pressed && CGRectContainsPoint(hitrect, local)) {
            this.start_spin();
        }
        this.pressed = false;
        this.update_image();
    }

    hit_rect_local() {
        const sto_sc = this.scale;
        this.setScale(1);
        const bb = this.boundingBox();
        this.setScale(sto_sc);
        return CGRectMake(0, 0, bb.size.width, bb.size.height);
    }

    locked() {
        return this.mode === SpinButtonMode_LOCKED_BONES || this.mode === SpinButtonMode_LOCKED_TIME;
    }
}
