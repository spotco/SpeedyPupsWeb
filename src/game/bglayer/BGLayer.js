import { CCLayer } from '../../cocos/index.js';
import {
    GEventDispatcher,
    GEventType_GAME_TICK,
    GEventType_ENTER_LABAREA,
    GEventType_DAY_NIGHT_UPDATE,
    GEventType_MENU_SCROLLBGUP_PCT,
    GEventType_BOSS2_ACTIVATE,
    GEventType_PLAYER_DIE
} from '../../util/GEventDispatcher.js';
import { WorldNum_1, WorldNum_2, WorldNum_3 } from '../../user/FreeRunStartAtManager.js';
import { BGLayerSet } from './BackgroundObject.js';
import { World1BGLayerSet } from './World1BGLayerSet.js';
import { Lab1BGLayerSet } from './Lab1BGLayerSet.js';
import { World2BGLayerSet } from './World2BGLayerSet.js';
import { Lab2BGLayerSet } from './Lab2BGLayerSet.js';
import { World3BGLayerSet } from './World3BGLayerSet.js';
import { Lab3BGLayerSet } from './Lab3BGLayerSet.js';

export { BGLayerSet };

export class BGLayer extends CCLayer {
    constructor() {
        super();
        this.normal_set = null;
        this.lab_set = null;
        this.game_engine_layer = null;
        this.lastx = 0;
        this.lasty = 0;
        this.curx = 0;
        this.cury = 0;
    }

    static cons_with_gamelayer(g) {
        const l = BGLayer.node().cons_with(g);
        GEventDispatcher.add_listener(l);
        l.update();
        return l;
    }

    bglayer_addChild(node) {
        this.addChild(node);
    }

    cons_with(ref) {
        this.game_engine_layer = ref;

        const world = this.game_engine_layer && this.game_engine_layer.world_mode
            ? this.game_engine_layer.world_mode.cur_world
            : WorldNum_1;

        if (world === WorldNum_1) {
            this.normal_set = World1BGLayerSet.cons();
            this.lab_set = Lab1BGLayerSet.cons();
        } else if (world === WorldNum_2) {
            this.normal_set = World2BGLayerSet.cons();
            this.lab_set = Lab2BGLayerSet.cons();
        } else if (world === WorldNum_3) {
            this.normal_set = World3BGLayerSet.cons();
            this.lab_set = Lab3BGLayerSet.cons();
        } else {
            console.warn('BGLayer cons world error:', world);
        }

        if (this.normal_set) {
            this.normal_set.setVisible(true);
            this.bglayer_addChild(this.normal_set);
        }
        if (this.lab_set) {
            this.lab_set.setVisible(false);
            this.bglayer_addChild(this.lab_set);
        }

        return this;
    }

    dispatch_event(e) {
        if (e.type === GEventType_GAME_TICK) {
            this.update();
        } else if (e.type === GEventType_ENTER_LABAREA) {
            if (this.normal_set) this.normal_set.fadeout_in(10);
            if (this.lab_set) this.lab_set.fadein_in(10);
        } else if (e.type === GEventType_DAY_NIGHT_UPDATE) {
            if (this.normal_set) this.normal_set.set_day_night_color(e.i1);
            if (this.lab_set) this.lab_set.set_day_night_color(e.i1);
        } else if (e.type === GEventType_MENU_SCROLLBGUP_PCT) {
            if (this.normal_set) this.normal_set.set_scrollup_pct(e.f1);
            if (this.lab_set) this.lab_set.set_scrollup_pct(e.f1);
        } else if (e.type === GEventType_BOSS2_ACTIVATE) {
            const lab2 = this.labset_as_lab2set();
            if (lab2) lab2.do_sink_anim();
        } else if (e.type === GEventType_PLAYER_DIE) {
            if (this.lab_set instanceof Lab2BGLayerSet) {
                this.lab_set.reset();
            }
        }
    }

    get_subboss_bgobject() {
        const lab2 = this.labset_as_lab2set();
        return lab2 ? lab2.get_subboss_bgobject() : null;
    }

    labset_as_lab2set() {
        if (this.lab_set instanceof Lab2BGLayerSet) {
            return this.lab_set;
        }
        console.warn('ERROR ATTEMPTING TO USE AS LAB2 SET:', this.lab_set);
        return null;
    }

    update() {
        if (!this.game_engine_layer || !this.game_engine_layer.player) return;
        const posx = this.game_engine_layer.player.position.x;
        const posy = this.game_engine_layer.player.position.y;

        const dx = posx - this.lastx;
        const dy = posy - this.lasty;

        this.curx += dx;
        this.cury = Math.max(0, Math.min(3000, this.cury + dy)); // SCROLL_LIMIT

        this.lastx = posx;
        this.lasty = posy;

        if (this.normal_set) {
            this.normal_set.update(this.game_engine_layer, this.curx, this.cury);
            this.normal_set.update_fadeout();
        }
        if (this.lab_set) {
            this.lab_set.update(this.game_engine_layer, this.curx, this.cury);
            this.lab_set.update_fadeout();
        }
    }

    dealloc() {
        this.removeAllChildrenWithCleanup(true);
    }
}
