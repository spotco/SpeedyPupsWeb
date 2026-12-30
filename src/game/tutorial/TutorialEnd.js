import {
    GEventDispatcher,
    GEvent,
    GEventType_END_TUTORIAL,
} from '../../util/GEventDispatcher.js';
import { GameObject } from '../gameobject/GameObject.js';

export class TutorialEnd extends GameObject {
    static cons_pos(pos) {
        return TutorialEnd.node().cons(pos);
    }

    cons(pos) {
        this.setPosition(pos);
        this.active = false;
        return this;
    }

    update(player, _g) {
        if (!this.active && player.position.x > this.position.x) {
            this.active = true;
            GEventDispatcher.push_event(GEvent.cons_type(GEventType_END_TUTORIAL));
        }
    }

    reset() {
        super.reset();
        this.active = false;
    }
}
