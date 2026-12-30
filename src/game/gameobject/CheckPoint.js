import { CCSprite, ccp } from '../../cocos/index.js';
import { Common, float_random, int_random } from '../../util/Common.js';
import { Resource, TEX_CHECKPOINT_1, TEX_CHECKPOINT_2 } from '../../util/Resource.js';
import { AudioManager, SFX_CHECKPOINT } from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_CHECKPOINT,
    GEventType_FILLERPROGRESS,
} from '../../util/GEventDispatcher.js';
import { FireworksParticleA } from '../particle/FireworksParticleA.js';
import { AutoLevelState } from '../map/AutoLevelState.js';
import { GameObject } from './GameObject.js';

export class CheckPoint extends GameObject {
    constructor() {
        super();
        this.inactive_img = null;
        this.active_img = null;
        this.activated = false;
        this.texwid = 0;
        this.texhei = 0;
        this.show_filler_progress = false;
    }

    static cons_x(x, y) {
        const p = CheckPoint.node();
        p.setPosition(ccp(x, y));
        p.cons_img();
        p.active = true;
        return p;
    }

    static makeimg(tex) {
        const i = CCSprite.spriteWithTexture(tex);
        i.setPosition(ccp(0, i.boundingBox().size.height / 2.0));
        return i;
    }

    get_center() {
        const r = Common.hitrect_cons_wh(
            this.position.x - this.texwid / 2,
            this.position.y,
            this.texwid,
            this.texhei
        );
        return ccp((r.x2 - r.x1) / 2 + r.x1, (r.y2 - r.y1) / 2 + r.y1);
    }

    cons_img() {
        const tex1 = Resource.get_tex(TEX_CHECKPOINT_1);
        const tex2 = Resource.get_tex(TEX_CHECKPOINT_2);
        this.inactive_img = CheckPoint.makeimg(tex1);
        this.active_img = CheckPoint.makeimg(tex2);
        this.addChild(this.inactive_img);
        this.addChild(this.active_img);
        this.inactive_img.setVisible(true);
        this.active_img.setVisible(false);
        this.texwid = tex1.pixelsWide;
        this.texhei = tex1.pixelsHigh;
        this.show_filler_progress = false;
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(
            this.position.x - this.texwid / 2,
            this.position.y,
            this.texwid,
            this.texhei + 500
        );
    }

    update(player, g) {
        super.update(player, g);
        if (!this.activated && Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())) {
            if (g.score) {
                g.score.increment_multiplier(0.05);
                g.score.increment_score(100);
            }

            this.activated = true;
            this.inactive_img.setVisible(false);
            this.active_img.setVisible(true);

            const center = this.get_center();
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_CHECKPOINT).add_pt(center)
            );
            for (let i = 0; i < 5; i++) {
                g.add_particle(
                    FireworksParticleA.cons_x(
                        center.x,
                        center.y,
                        float_random(-3, 3),
                        float_random(9, 14),
                        int_random(0, 20) + 10
                    )
                );
            }
            AudioManager.playsfx(SFX_CHECKPOINT);

            if (this.show_filler_progress) {
                GEventDispatcher.push_event(
                    GEvent.cons_type(GEventType_FILLERPROGRESS).add_i1(
                        g.world_mode.get_freerun_progress(),
                        AutoLevelState.get_filler_progress()
                    )
                );
            }
        }
    }

    set_show_filler_progress() {
        this.show_filler_progress = true;
    }
}
