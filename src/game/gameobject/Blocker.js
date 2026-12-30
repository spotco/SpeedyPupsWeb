import { ccp } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { AudioManager, SFX_HIT } from '../../util/AudioManager.js';
import { BlockerEffect } from '../playereffect/BlockerEffect.js';
import { GameObject } from './GameObject.js';

export class Blocker extends GameObject {
    constructor() {
        super();
        this.width = 0;
        this.height = 0;
    }

    static cons_x(x, y, width, height) {
        const n = Blocker.node();
        n.cons_x(x, y, width, height);
        return n;
    }

    cons_x(x, y, pwidth, pheight) {
        this.setPosition(ccp(x, y));
        this.width = pwidth;
        this.height = pheight;
        this.active = true;
    }

    update(player, _g) {
        if (!this.active) {
            return;
        }

        if (
            Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect()) &&
            player.current_island == null
        ) {
            player.add_effect(BlockerEffect.cons_from(player.get_default_params()));
            player.vy = Math.abs(player.vy) * -1;
            this.active = false;
            AudioManager.playsfx(SFX_HIT);
        }
    }

    reset() {
        this.set_active(true);
    }

    set_active(t_active) {
        this.active = Boolean(t_active);
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x, this.position.y, this.width, this.height);
    }
}
