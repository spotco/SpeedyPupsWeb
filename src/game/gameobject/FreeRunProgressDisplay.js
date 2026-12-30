import {
    GEventDispatcher,
    GEvent,
    GEventType_FREERUN_PROGRESS,
} from '../../util/GEventDispatcher.js';
import {
    FreeRunStartAt_WORLD1,
    FreeRunStartAt_WORLD2,
    FreeRunStartAt_WORLD3,
    FreeRunStartAt_LAB1,
    FreeRunStartAt_LAB2,
    FreeRunStartAt_LAB3,
} from '../../user/FreeRunStartAtManager.js';
import { GameObject } from './GameObject.js';

export class FreeRunProgressDisplay extends GameObject {
    constructor() {
        super();
        this.lab = false;
    }

    static cons_pt(pt, lab) {
        return FreeRunProgressDisplay.node().cons(pt, lab);
    }

    cons(pos, _lab) {
        this.setPosition(pos);
        this.lab = Boolean(_lab);
        this.active = false;
        return this;
    }

    update(player, g) {
        if (
            !this.active &&
            player.position.x > this.position.x &&
            player.position.x - this.position.x < 1000
        ) {
            this.active = true;
            let progress = g.world_mode.get_freerun_progress();
            if (this.lab) {
                if (progress === FreeRunStartAt_WORLD1) {
                    progress = FreeRunStartAt_LAB1;
                } else if (progress === FreeRunStartAt_WORLD2) {
                    progress = FreeRunStartAt_LAB2;
                } else if (progress === FreeRunStartAt_WORLD3) {
                    progress = FreeRunStartAt_LAB3;
                }
            }
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_FREERUN_PROGRESS).add_i1(progress, this.lab ? 1 : 0)
            );
        }
    }

    reset() {
        this.active = false;
    }
}
