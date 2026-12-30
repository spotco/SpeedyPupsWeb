import { ccp } from '../../cocos/index.js';
import { AudioManager, BGM_GROUP_BOSS1 } from '../../util/AudioManager.js';
import { GEventDispatcher, GEvent, GEventType_BOSS1_ACTIVATE } from '../../util/GEventDispatcher.js';
import { GameObject } from './GameObject.js';
import { CopterRobot } from './CopterRobot.js';

export class CopterRobotLoader extends GameObject {
    static cons_x(x, y) {
        return CopterRobotLoader.node().cons_at(ccp(x, y));
    }

    cons_at(pos) {
        this.setPosition(pos);
        this.active = false;
        return this;
    }

    update(player, g) {
        if (!this.active && player.position.x > this.position.x) {
            this.active = true;
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_BOSS1_ACTIVATE).add_pt(player.position)
            );
            g.add_gameobject(CopterRobot.cons_with_g(g));
            if (AudioManager.get_cur_group() !== BGM_GROUP_BOSS1) {
                AudioManager.playbgm_imm(BGM_GROUP_BOSS1);
            }
        }
    }

    reset() {
        super.reset();
        this.active = false;
    }
}
