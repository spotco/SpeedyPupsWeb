import { Common, arr_random } from '../../util/Common.js';
import { AudioManager, SFX_POWERUP } from '../../util/AudioManager.js';
import { GEventDispatcher, GEvent, GEVentType_PICKUP_ITEM } from '../../util/GEventDispatcher.js';
import { UserInventory } from '../../user/UserInventory.js';
import {
    GameItemCommon,
    Item_Clock,
    Item_Magnet,
    Item_Rocket,
    Item_Shield,
} from '../../user/GameItemCommon.js';
import { DogBone } from './DogBone.js';

export class ItemGen extends DogBone {
    constructor() {
        super();
        this.item = 0;
        this.immediate = false;
    }

    static cons_pt(pt, imm_item = undefined) {
        if (imm_item !== undefined) {
            return ItemGen.node().cons_pt(pt, true, imm_item);
        }
        return ItemGen.node().cons_pt(pt, false, 0);
    }

    cons_pt(pt, imm, imm_item) {
        this.immediate = imm;
        if (this.immediate) {
            this.item = imm_item;
        } else {
            this.item = arr_random([Item_Clock, Item_Magnet, Item_Rocket, Item_Shield]);
        }

        const img = GameItemCommon.object_textrect_from(this.item);
        this.setTexture(img.tex);
        this.setTextureRect(img.rect);
        this.setPosition(pt);
        this.initial_pos = { x: pt.x, y: pt.y };
        this.active = true;
        this.csf_setScale(1.5);

        return this;
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 15, this.position.y - 15, 30, 30);
    }

    hit() {
        if (this.immediate) {
            GameItemCommon.use_item(this.item, this.gameengine, false);
        } else {
            UserInventory.set_current_gameitem(this.item);
            GEventDispatcher.push_event(GEvent.cons_type(GEVentType_PICKUP_ITEM));
        }

        AudioManager.playsfx(SFX_POWERUP);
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
