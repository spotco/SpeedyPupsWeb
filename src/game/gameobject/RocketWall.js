import { Common } from '../../util/Common.js';
import { ExplosionParticle } from '../particle/ExplosionParticle.js';
import { DogRocketEffect } from '../playereffect/DogRocketEffect.js';
import { Blocker } from './Blocker.js';
import { LauncherRocket } from './LauncherRocket.js';

export class RocketWall extends Blocker {
    constructor() {
        super();
        this.to_remove = null;
    }

    static cons_x(x, y, width, height) {
        const w = RocketWall.node();
        w.cons_x(x, y, width, height);
        return w;
    }

    update(player, g) {
        if (player.position.x - 3000 > this.position.x) {
            return;
        }
        if (this.to_remove == null) {
            this.to_remove = [];
        }
        const hr = this.get_hit_rect();
        for (let i = 0; i < g.game_objects.length; i++) {
            const o = g.game_objects[i];
            if (o instanceof LauncherRocket && Common.hitrect_touch(hr, o.get_hit_rect())) {
                g.add_particle(ExplosionParticle.cons_x(o.position.x, o.position.y));
                this.to_remove.push(o);
            }
        }
        for (let i = 0; i < this.to_remove.length; i++) {
            g.remove_gameobject(this.to_remove[i]);
        }
        this.to_remove.length = 0;
    }
}

export class DogRocketWall extends Blocker {
    static cons_x(x, y, width, height) {
        const w = DogRocketWall.node();
        w.cons_x(x, y, width, height);
        return w;
    }

    update(player, g) {
        if (
            player.get_current_params() instanceof DogRocketEffect &&
            Common.hitrect_touch(player.get_hit_rect(), this.get_hit_rect())
        ) {
            player.remove_temp_params(g);
        }
        if (
            player.is_armored() &&
            Common.hitrect_touch(player.get_hit_rect(), this.get_hit_rect())
        ) {
            player.end_armored();
        }
    }
}
