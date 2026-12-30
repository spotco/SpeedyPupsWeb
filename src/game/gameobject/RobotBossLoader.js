import { AudioManager, BGM_GROUP_BOSS1 } from '../../util/AudioManager.js';
import { GEventDispatcher, GEvent, GEventType_BOSS3_ACTIVATE } from '../../util/GEventDispatcher.js';
import { GameObject } from './GameObject.js';
import { NRobotBoss } from './NRobotBoss.js';

export class RobotBossLoader extends GameObject {
    static cons_pt(pt) {
        return RobotBossLoader.node().cons_at(pt);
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
                GEvent.cons_type(GEventType_BOSS3_ACTIVATE).add_pt(player.position)
            );
            g.add_gameobject(NRobotBoss.cons_with(g));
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
