import { float_random } from '../../util/Common.js';
import {
    Resource,
    TEX_ELECTRIC_BASE,
    TEX_ELECTRIC_BODY,
} from '../../util/Resource.js';
import { AudioManager, SFX_ELECTRIC } from '../../util/AudioManager.js';
import { FlashHitEffect } from '../playereffect/HitEffect.js';
import { SpikeVine } from './SpikeVine.js';

export class ElectricWall extends SpikeVine {
    constructor() {
        super();
        this.animct = 0;
    }

    static cons_x(x, y, x2, y2) {
        const n = ElectricWall.node();
        n.cons_x(x, y, x2, y2);
        return n;
    }

    cons_x(x, y, x2, y2) {
        super.cons_x(x, y, x2, y2);
    }

    update(player, g) {
        super.update(player, g);
        this.animct++;
        if (this.animct % 5 === 0) {
            const r = float_random(-1, 1);
            for (let i = 0; i < 4; i++) {
                this.center.tex_pts[i].y += r;
            }
        }
    }

    hit(player, g) {
        if (player.is_armored()) {
            player.end_armored();
        }

        player.reset_params();
        this.activated = true;
        player.add_effect(FlashHitEffect.cons_from(player.get_default_params(), 40));
        AudioManager.playsfx(SFX_ELECTRIC);
        g.shake_for(15, 6);
        g.freeze_frame(6);
    }

    get_base_tex() {
        return Resource.get_tex(TEX_ELECTRIC_BASE);
    }

    get_section_tex() {
        return Resource.get_tex(TEX_ELECTRIC_BODY);
    }
}
