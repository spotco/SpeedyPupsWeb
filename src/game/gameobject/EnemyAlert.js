import { ccp } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_SHOW_ENEMYAPPROACH_WARNING,
} from '../../util/GEventDispatcher.js';
import { GameObject } from './GameObject.js';

export class EnemyAlert extends GameObject {
    constructor() {
        super();
        this.size = ccp(0, 0);
        this.activated = false;
    }

    static cons_p1(p1, size) {
        return EnemyAlert.node().cons_p1(p1, size);
    }

    cons_p1(p1, tsize) {
        this.setPosition(p1);
        this.size = ccp(tsize.x, tsize.y);
        return this;
    }

    update(player, _g) {
        if (!this.activated && Common.hitrect_touch(player.get_hit_rect(), this.get_hit_rect())) {
            this.activated = true;
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_SHOW_ENEMYAPPROACH_WARNING)
            );
        }
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x, this.position.y, this.size.x, this.size.y);
    }

    reset() {
        super.reset();
        this.activated = false;
    }

    draw(_renderer, _worldMatrix) {
        return;
    }
}
