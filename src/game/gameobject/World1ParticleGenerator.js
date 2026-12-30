import { ccc3 } from '../../cocos/index.js';
import { Common, float_random } from '../../util/Common.js';
import {
    GEventDispatcher,
    GEventType_ENTER_LABAREA,
} from '../../util/GEventDispatcher.js';
import { WorldNum_2, WorldNum_3 } from '../../user/FreeRunStartAtManager.js';
import { WaveParticle } from '../particle/WaveParticle.js';
import { GameObject } from './GameObject.js';

export class World1ParticleGenerator extends GameObject {
    constructor() {
        super();
        this.stop = false;
        this.ct = 0;
    }

    static cons() {
        const p = World1ParticleGenerator.node();
        GEventDispatcher.add_listener(p);
        return p;
    }

    update(player, g) {
        if (this.stop) return;

        this.ct -= Common.get_dt_Scale();

        if (this.ct <= 0) {
            const curWorld = g && g.world_mode ? g.world_mode.cur_world : 1;
            let color;
            if (curWorld === WorldNum_2) {
                color = ccc3(
                    float_random(188, 224),
                    float_random(128, 154),
                    float_random(56, 69)
                );
            } else if (curWorld === WorldNum_3) {
                color = ccc3(255, 255, 255);
            } else {
                color = ccc3(
                    float_random(197, 217),
                    float_random(225, 250),
                    float_random(128, 148)
                );
            }

            g.add_particle(
                WaveParticle.cons_x(
                    player.position.x + 900,
                    player.position.y + float_random(100, 300),
                    float_random(-2, -5),
                    float_random(0.01, 0.075)
                ).set_color(color)
            );

            if (curWorld === WorldNum_3) {
                this.ct = float_random(5, 15);
            } else {
                this.ct = float_random(15, 40);
            }
        }
    }

    dispatch_event(e) {
        if (e.type === GEventType_ENTER_LABAREA) {
            this.stop = true;
        }
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        super.onExit();
    }

    cleanup() {
        GEventDispatcher.remove_listener(this);
        super.cleanup();
    }
}
