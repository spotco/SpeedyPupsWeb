import { CGSizeMake } from '../../cocos/index.js';
import { Common, float_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import {
    Resource,
    TEX_CAVE_ROCKWALL_BASE,
    TEX_CAVE_ROCKWALL_SECTION,
    TEX_LAB_ROCKWALL_BASE,
    TEX_LAB_ROCKWALL_SECTION,
} from '../../util/Resource.js';
import { AudioManager, SFX_ROCKBREAK, SFX_HIT } from '../../util/AudioManager.js';
import { BGMode_LAB } from '../../user/FreeRunStartAtManager.js';
import { HitEffect } from '../playereffect/HitEffect.js';
import { DazedParticle } from '../particle/DazedParticle.js';
import { BreakableWallRockParticle } from '../particle/BreakableWallRockParticle.js';
import { SpikeVine } from './SpikeVine.js';

const BASE_IMG_WID = 82.0;
const BASE_IMG_HEI = 32.0;
const CENTER_IMG_WID = 82.0;
const CENTER_IMG_HEI = 128.0;

export class BreakableWall extends SpikeVine {
    constructor() {
        super();
        this.broken = false;
    }

    static cons_x(x, y, x2, y2) {
        const n = BreakableWall.node();
        n.cons_x(x, y, x2, y2);
        return n;
    }

    cons_x(x, y, x2, y2) {
        super.cons_x(x, y, x2, y2);
        this.broken = false;
    }

    update(player, g) {
        if (g && g.world_mode && g.world_mode.cur_mode === BGMode_LAB) {
            this.top.texture = Resource.get_tex(TEX_LAB_ROCKWALL_BASE);
            this.bottom.texture = Resource.get_tex(TEX_LAB_ROCKWALL_BASE);
            this.center.texture = Resource.get_tex(TEX_LAB_ROCKWALL_SECTION);
        } else {
            this.top.texture = Resource.get_tex(TEX_CAVE_ROCKWALL_BASE);
            this.bottom.texture = Resource.get_tex(TEX_CAVE_ROCKWALL_BASE);
            this.center.texture = Resource.get_tex(TEX_CAVE_ROCKWALL_SECTION);
        }

        super.update(player, g);
    }

    hit(player, g) {
        if (player.dashing || player.is_armored()) {
            if (g.score) {
                g.score.increment_multiplier(0.01);
                g.score.increment_score(20);
            }
            this.activated = true;
            this.broken = true;

            const isLab = g && g.world_mode && g.world_mode.cur_mode === BGMode_LAB;
            const len = VecLib.length(this.dir_vec);
            for (let i = 0; i < len; i += float_random(8, 30)) {
                const px = this.position.x + (i / len) * this.dir_vec.x;
                const py = this.position.y + (i / len) * this.dir_vec.y;
                if (isLab) {
                    g.add_particle(
                        BreakableWallRockParticle.cons_lab_x(
                            px,
                            py,
                            float_random(-5, 5),
                            float_random(-5, 5)
                        )
                    );
                } else {
                    g.add_particle(
                        BreakableWallRockParticle.cons_x(
                            px,
                            py,
                            float_random(-5, 5),
                            float_random(-5, 5)
                        )
                    );
                }
            }
            AudioManager.playsfx(SFX_ROCKBREAK);
            g.shake_for(7, 2);
        } else {
            player.reset_params();
            player.current_swingvine = null;
            this.activated = true;
            player.add_effect(HitEffect.cons_from(player.get_default_params(), 40));
            DazedParticle.cons_effect(g, player, 40);
            AudioManager.playsfx(SFX_HIT);
            g.shake_for(15, 6);
        }

        g.freeze_frame(6);
    }

    reset() {
        super.reset();
        this.broken = false;
    }

    draw_o() {
        Common.draw_renderobj(this.top, 4);
        Common.draw_renderobj(this.bottom, 4);
        if (!this.broken) {
            Common.draw_renderobj(this.center, 4);
        }
    }

    get_base_tex() {
        return Resource.get_tex(TEX_CAVE_ROCKWALL_BASE);
    }

    get_section_tex() {
        return Resource.get_tex(TEX_CAVE_ROCKWALL_SECTION);
    }

    get_base_size() {
        return CGSizeMake(BASE_IMG_WID, BASE_IMG_HEI);
    }

    get_section_size() {
        return CGSizeMake(CENTER_IMG_WID, CENTER_IMG_HEI);
    }
}
