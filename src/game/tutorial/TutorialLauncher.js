import { AudioManager, SFX_POWERUP } from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_TUTORIAL_MESSAGE,
} from '../../util/GEventDispatcher.js';
import { GameObject } from '../gameobject/GameObject.js';
import { TutorialProf } from './TutorialProf.js';

export class TutorialLauncher extends GameObject {
    constructor() {
        super();
        this.anim = '';
    }

    static cons_pos(pos, str) {
        return TutorialLauncher.node().cons(pos, str);
    }

    cons(pos, str) {
        this.setPosition(pos);
        this.active = false;
        this.anim = str;
        return this;
    }

    update(player, g) {
        if (
            !this.active &&
            player.position.x > this.position.x &&
            player.position.x - this.position.x < 1000
        ) {
            this.active = true;
            g.add_gameobject(TutorialProf.cons_msg(this.anim, this.position.y));
            AudioManager.playsfx(SFX_POWERUP);
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_TUTORIAL_MESSAGE).add_key(
                    'msg',
                    TutorialProf.msg_for_tutorial(this.anim)
                )
            );
        }
    }

    reset() {
        super.reset();
        this.active = false;
    }
}
