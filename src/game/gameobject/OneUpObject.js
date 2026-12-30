import { Common } from '../../util/Common.js';
import { Resource, TEX_ITEM_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_1UP } from '../../util/AudioManager.js';
import { DogBone } from './DogBone.js';

export class OneUpObject extends DogBone {
    constructor() {
        super();
        this._g = null;
        this.only_appear_if_below_threshold = false;
    }

    static cons_pt(pt) {
        return OneUpObject.spriteWithTexture(
            Resource.get_tex(TEX_ITEM_SS),
            FileCache.get_cgrect_from_plist(TEX_ITEM_SS, '1upobject')
        ).cons_pt(pt);
    }

    set_only_appear_if_below_threshold() {
        this.only_appear_if_below_threshold = true;
    }

    cons_pt(pt) {
        this.setPosition(pt);
        this.active = true;
        this.csf_setScale(0.75);
        this.only_appear_if_below_threshold = false;
        return this;
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 30, this.position.y - 30, 60, 60);
    }

    update(player, g) {
        this._g = g;
        if (this.only_appear_if_below_threshold) {
            if (this.active && g.get_lives() >= 10) {
                this.active = false;
            }
        }
        super.update(player, g);
    }

    hit() {
        if (this._g) {
            if (this._g.score) {
                this._g.score.increment_multiplier(0.1);
                this._g.score.increment_score(50);
            }
            if (typeof this._g.incr_lives === 'function') {
                this._g.incr_lives();
            }
            const ui = typeof this._g.get_ui_layer === 'function' ? this._g.get_ui_layer() : null;
            if (ui && typeof ui.start_oneup_anim === 'function') {
                ui.start_oneup_anim();
            }
        }
        AudioManager.playsfx(SFX_1UP);
        this.active = false;
    }

    reset() {
        this.setPosition(this.initial_pos);
        this.follow = false;
        this.vx = 0;
        this.vy = 0;
        this.active = true;
    }
}
