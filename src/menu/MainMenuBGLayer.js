import { CCLayer, CCSprite, ccp, ccc3 } from '../cocos/index.js';
import { Common, pb, float_random, int_random } from '../util/Common.js';
import {
    Resource,
    TEX_BG_SKY,
    TEX_BG_LAYER_3,
    TEX_NMENU_BGS_0,
    TEX_NMENU_BGS_1,
    TEX_NMENU_BGS_2,
    TEX_NMENU_BGS_3,
} from '../util/Resource.js';
import {
    GEventDispatcher,
    GEventType_DAY_NIGHT_UPDATE,
    GEventType_MENU_MAKERUNPARTICLE,
    GEventType_MENU_SCROLLBGUP_PCT,
} from '../util/GEventDispatcher.js';
import { BackgroundObject, StarsBackgroundObject } from '../game/bglayer/BackgroundObject.js';
import { CloudGenerator } from '../game/bglayer/CloudGenerator.js';
import { BGTimeManager } from '../game/bglayer/BGTimeManager.js';
import { WaveParticle } from '../game/particle/WaveParticle.js';
import { StreamParticle } from '../game/particle/StreamParticle.js';

const ORD_SKY = 1;
const ORD_STARS = 2;
const ORD_SUNANDMOON = 3;
const ORD_CLOUDS = 4;
const ORD_HILLS = 5;
const ORD_PARTICLES = 6;
const ORD_FG = 7;

export class MainMenuBGLayer extends CCLayer {
    static cons() {
        return MainMenuBGLayer.node();
    }

    constructor() {
        super();

        GEventDispatcher.add_listener(this);

        this.sky = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG_SKY), 0, 0);
        Common.scale_to_fit_screen_y(this.sky);
        this.addChild(this.sky, ORD_SKY);

        this.starsbg = StarsBackgroundObject.cons();
        this.addChild(this.starsbg, ORD_STARS);
        this.starsbg.setOpacity(0);

        this.clouds = CloudGenerator.cons().set_speedmult(0.3).set_generate_speed(140);
        this.addChild(this.clouds, ORD_CLOUDS);

        this.hills = BackgroundObject.backgroundFromTex(
            Resource.get_tex(TEX_BG_LAYER_3),
            0.025,
            0.02
        );
        this.addChild(this.hills, ORD_HILLS);

        this.fg = CCSprite.node();
        this.fg.setAnchorPoint(ccp(0, 0));

        this.cons_fg_tex(TEX_NMENU_BGS_0, 0);
        this.cons_fg_tex(TEX_NMENU_BGS_1, 1);
        this.cons_fg_tex(TEX_NMENU_BGS_2, 2);
        this.cons_fg_tex(TEX_NMENU_BGS_3, 3);

        this.addChild(this.fg, ORD_FG);

        this.particles = [];
        this.particles_tba = [];

        this.time = BGTimeManager.cons();
        this.addChild(this.time, ORD_SUNANDMOON);
    }

    cons_fg_tex(tex_key, pctwid) {
        const fg_t = CCSprite.spriteWithTexture(Resource.get_tex(tex_key)).anchor_pt(ccp(0, 0));
        fg_t.setPosition(Common.screen_pctwid(pctwid, 0));
        Common.scale_to_fit_screen_x(fg_t);
        Common.scale_to_fit_screen_y(fg_t);
        this.fg.addChild(fg_t);
    }

    update() {
        this.clouds.update_posx(3, 0);
        this.update_particles();
        this.push_added_particles();
        this.time.update_posx(0, 0);

        if (int_random(0, 35) === 0) {
            this.add_particle(
                WaveParticle.cons_x(
                    Common.SCREEN().width,
                    float_random(200, 350),
                    float_random(-2, -5),
                    float_random(0.01, 0.075)
                )
            );
        }
    }

    dispatch_event(e) {
        if (e.type === GEventType_DAY_NIGHT_UPDATE) {
            this.set_day_night_color(e.i1);
        } else if (e.type === GEventType_MENU_MAKERUNPARTICLE) {
            this.add_particle(StreamParticle.cons_x(e.pt.x, e.pt.y, e.f1, e.f2));
        } else if (e.type === GEventType_MENU_SCROLLBGUP_PCT) {
            this.scrollup_bg_pct(e.f1);
        }
    }

    scrollup_bg_pct(pct) {
        this.clouds.setPosition(ccp(this.clouds.position.x, -400 * pct));
        this.hills.setPosition(ccp(this.hills.position.x, -400 * pct));
        this.fg.setPosition(ccp(this.fg.position.x, -400 * pct));
    }

    set_day_night_color(val) {
        const pctm = val / 100.0;
        this.sky.setColor(ccc3(pb(20, pctm), pb(20, pctm), pb(60, pctm)));
        this.clouds.setColor(ccc3(pb(150, pctm), pb(150, pctm), pb(190, pctm)));
        this.hills.setColor(ccc3(pb(50, pctm), pb(50, pctm), pb(90, pctm)));
        this.starsbg.setOpacity(255 - pctm * 255);
    }

    add_particle(p) {
        this.particles_tba.push(p);
    }

    push_added_particles() {
        for (let i = 0; i < this.particles_tba.length; i++) {
            const p = this.particles_tba[i];
            this.particles.push(p);
            const ord = p instanceof WaveParticle ? ORD_PARTICLES : ORD_FG;
            this.addChild(p, ord);
        }
        this.particles_tba.length = 0;
    }

    update_particles() {
        const toremove = [];
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            p.update(null);
            if (p.should_remove()) {
                this.removeChild(p, true);
                toremove.push(p);
                p.repool();
            }
        }
        if (toremove.length > 0) {
            this.particles = this.particles.filter((p) => !toremove.includes(p));
        }
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            this.removeChild(p, true);
            p.repool();
        }
        this.particles.length = 0;
        this.particles_tba.length = 0;
        super.onExit();
    }

    move_fg(pt) {
        this.fg.setPosition(pt);
    }

    get_fg_pos() {
        return this.fg.position;
    }
}
