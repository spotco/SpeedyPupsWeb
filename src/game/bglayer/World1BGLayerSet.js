import { ccp, ccc3 } from '../../cocos/index.js';
import { Common, pb } from '../../util/Common.js';
import {
    Resource,
    TEX_BG_SKY,
    TEX_BG_LAYER_3,
    TEX_BG_LAYER_1
} from '../../util/Resource.js';
import { BGLayerSet, BackgroundObject, StarsBackgroundObject } from './BackgroundObject.js';
import { BGTimeManager } from './BGTimeManager.js';
import { CloudGenerator } from './CloudGenerator.js';

export class World1BGLayerSet extends BGLayerSet {
    constructor() {
        super();
        this.bg_objects = [];
        this.sky = null;
        this.starsbg = null;
        this.time = null;
        this.backhills = null;
        this.clouds = null;
        this.fronthills = null;
    }

    static cons() {
        return World1BGLayerSet.node().cons();
    }

    cons() {
        this.bg_objects = [];

        this.sky = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG_SKY), 0, 0);
        Common.scale_to_fit_screen_y(this.sky);

        this.starsbg = StarsBackgroundObject.cons();
        this.starsbg.setOpacity(0);

        this.time = BGTimeManager.cons();
        this.backhills = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG_LAYER_3), 0.025, 0.005);
        Common.scale_to_screen_expected(this.backhills);

        this.clouds = CloudGenerator.cons().set_speedmult(0.3).set_generate_speed(140);
        this.fronthills = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG_LAYER_1), 0.05, 0.03);
        Common.scale_to_screen_expected(this.fronthills);

        this.bg_objects.push(this.sky);
        this.bg_objects.push(this.starsbg);
        this.bg_objects.push(this.time);
        this.bg_objects.push(this.clouds);
        this.bg_objects.push(this.backhills);
        this.bg_objects.push(this.fronthills);

        for (let i = 0; i < this.bg_objects.length; i++) {
            this.addChild(this.bg_objects[i]);
        }

        return this;
    }

    set_scrollup_pct(pct) {
        this.clouds.setPosition(ccp(this.clouds.position.x, -400 * pct));
        this.backhills.setPosition(ccp(this.backhills.position.x, this.backhills.position.y - 400 * pct));
        this.fronthills.setPosition(ccp(this.fronthills.position.x, this.fronthills.position.y - 400 * pct));
    }

    set_day_night_color(val) {
        const pctm = val / 100;
        this.sky.setColor(ccc3(pb(20, pctm), pb(20, pctm), pb(60, pctm)));
        this.clouds.setColor(ccc3(pb(150, pctm), pb(150, pctm), pb(190, pctm)));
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
