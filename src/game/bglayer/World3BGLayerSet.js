import { ccp, ccc3 } from '../../cocos/index.js';
import { Common, pb } from '../../util/Common.js';
import {
    Resource,
    TEX_BG3_SKY,
    TEX_BG3_BACKMOUNTAINS,
    TEX_BG3_CASTLE,
    TEX_BG3_BACKHILLS,
    TEX_BG3_FRONTHILLS
} from '../../util/Resource.js';
import { BGLayerSet, BackgroundObject, StarsBackgroundObject } from './BackgroundObject.js';
import { BGTimeManager } from './BGTimeManager.js';
import { CloudGenerator } from './CloudGenerator.js';

export class World3BGLayerSet extends BGLayerSet {
    constructor() {
        super();
        this.bg_objects = [];
        this.sky = null;
        this.starsbg = null;
        this.time = null;
        this.clouds = null;
        this.backmountains = null;
        this.castle = null;
        this.backhills = null;
        this.fronthills = null;
    }

    static cons() {
        return World3BGLayerSet.node().cons();
    }

    cons() {
        this.bg_objects = [];

        this.sky = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG3_SKY), 0, 0);
        Common.scale_to_fit_screen_y(this.sky);

        this.starsbg = StarsBackgroundObject.cons();
        this.starsbg.setOpacity(0);

        this.time = BGTimeManager.cons();
        this.clouds = CloudGenerator.cons().set_speedmult(0.3).set_generate_speed(140);
        this.backmountains = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG3_BACKMOUNTAINS), 0.025, 0.005);
        this.castle = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG3_CASTLE), 0.03, 0.0075);
        this.backhills = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG3_BACKHILLS), 0.05, 0.015);
        this.fronthills = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG3_FRONTHILLS), 0.1, 0.03);

        this.bg_objects.push(this.sky);
        this.bg_objects.push(this.starsbg);
        this.bg_objects.push(this.time);
        this.bg_objects.push(this.clouds);
        this.bg_objects.push(this.backmountains);
        this.bg_objects.push(this.castle);
        this.bg_objects.push(this.backhills);
        this.bg_objects.push(this.fronthills);

        for (let i = 0; i < this.bg_objects.length; i++) {
            this.addChild(this.bg_objects[i]);
        }

        return this;
    }

    set_scrollup_pct(pct) {
        this.clouds.setPosition(ccp(this.clouds.position.x, -400 * pct));
        this.backmountains.setPosition(ccp(this.backmountains.position.x, this.backmountains.position.y - 400 * pct));
        this.castle.setPosition(ccp(this.castle.position.x, this.castle.position.y - 400 * pct));
        this.backhills.setPosition(ccp(this.backhills.position.x, this.backhills.position.y - 400 * pct));
        this.fronthills.setPosition(ccp(this.fronthills.position.x, this.fronthills.position.y - 400 * pct));
    }

    set_day_night_color(val) {
        const pctm = val / 100;
        this.sky.setColor(ccc3(pb(20, pctm), pb(20, pctm), pb(60, pctm)));
        this.clouds.setColor(ccc3(pb(150, pctm), pb(150, pctm), pb(190, pctm)));
        this.backmountains.setColor(ccc3(pb(50, pctm), pb(50, pctm), pb(90, pctm)));
        this.castle.setColor(ccc3(pb(50, pctm), pb(50, pctm), pb(90, pctm)));
        this.backhills.setColor(ccc3(pb(50, pctm), pb(50, pctm), pb(90, pctm)));
        this.fronthills.setColor(ccc3(pb(140, pctm), pb(140, pctm), pb(180, pctm)));
        this.starsbg.setOpacity(255 - pctm * 255);
    }

    update(_g, curx, cury) {
        for (let i = 0; i < this.bg_objects.length; i++) {
            this.bg_objects[i].update_posx(curx, cury);
        }
    }
}
