import { ccp } from '../../cocos/index.js';
import { Common, PCT_CCC3 } from '../../util/Common.js';
import {
    Resource,
    TEX_BG2_SKY,
    TEX_BG2_BACKHILLS,
    TEX_BG2_WATER,
    TEX_BG2_FRONTHILLS,
    TEX_BG2_FRONTISLANDS_1,
    TEX_BG2_FRONTISLANDS_0
} from '../../util/Resource.js';
import { BGLayerSet, BackgroundObject, StarsBackgroundObject } from './BackgroundObject.js';
import { BGTimeManager } from './BGTimeManager.js';
import { CloudGenerator } from './CloudGenerator.js';

export class World2BGLayerSet extends BGLayerSet {
    constructor() {
        super();
        this.bg_objects = [];
        this.sky = null;
        this.starsbg = null;
        this.time = null;
        this.clouds = null;
        this.backhills = null;
        this.fronthills = null;
        this.water = null;
        this.backislands = null;
        this.frontislands = null;
    }

    static cons() {
        return World2BGLayerSet.node().cons();
    }

    cons() {
        this.bg_objects = [];

        this.sky = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG2_SKY), 0, 0);
        Common.scale_to_fit_screen_y(this.sky);

        this.starsbg = StarsBackgroundObject.cons();
        this.starsbg.setOpacity(0);

        this.time = BGTimeManager.cons();
        this.clouds = CloudGenerator.cons().set_speedmult(0.3).set_generate_speed(140);
        this.backhills = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG2_BACKHILLS), 0.005, 0.003);
        this.water = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG2_WATER), 0.03, 0.007);
        this.fronthills = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG2_FRONTHILLS), 0.01, 0.003);
        this.backislands = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG2_FRONTISLANDS_1), 0.03, 0.006);
        this.frontislands = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_BG2_FRONTISLANDS_0), 0.04, 0.007);

        this.bg_objects.push(this.sky);
        this.bg_objects.push(this.starsbg);
        this.bg_objects.push(this.time);
        this.bg_objects.push(this.clouds);
        this.bg_objects.push(this.backhills);
        this.bg_objects.push(this.water);
        this.bg_objects.push(this.fronthills);
        this.bg_objects.push(this.backislands);
        this.bg_objects.push(this.frontislands);

        for (let i = 0; i < this.bg_objects.length; i++) {
            this.addChild(this.bg_objects[i]);
        }

        return this;
    }

    set_scrollup_pct(pct) {
        this.clouds.setPosition(ccp(this.clouds.position.x, -400 * pct));
        this.backhills.setPosition(ccp(this.backhills.position.x, this.backhills.position.y - 400 * pct));
        this.fronthills.setPosition(ccp(this.fronthills.position.x, this.fronthills.position.y - 400 * pct));
        this.water.setPosition(ccp(this.water.position.x, this.water.position.y - 400 * pct));
        this.backislands.setPosition(ccp(this.backislands.position.x, this.backislands.position.y - 400 * pct));
        this.frontislands.setPosition(ccp(this.frontislands.position.x, this.frontislands.position.y - 400 * pct));
    }

    set_day_night_color(val) {
        const pctm = val / 100;
        this.sky.setColor(PCT_CCC3(50, 50, 90, pctm));
        this.clouds.setColor(PCT_CCC3(80, 80, 130, pctm));
        this.backhills.setColor(PCT_CCC3(80, 80, 130, pctm));
        this.fronthills.setColor(PCT_CCC3(100, 100, 150, pctm));
        this.water.setColor(PCT_CCC3(80, 80, 130, pctm));
        this.backislands.setColor(PCT_CCC3(140, 140, 180, pctm));
        this.frontislands.setColor(PCT_CCC3(140, 140, 180, pctm));
        this.starsbg.setOpacity(255 - pctm * 255);
    }

    update(_g, curx, cury) {
        for (let i = 0; i < this.bg_objects.length; i++) {
            this.bg_objects[i].update_posx(curx, cury);
        }
    }
}
