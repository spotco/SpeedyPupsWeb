import { Common } from '../../util/Common.js';
import {
    Resource,
    TEX_LAB3_BGBACK,
    TEX_LAB3_BGWALL,
    TEX_LAB3_BGFRONT
} from '../../util/Resource.js';
import { BGLayerSet, BackgroundObject } from './BackgroundObject.js';

export class Lab3BGLayerSet extends BGLayerSet {
    constructor() {
        super();
        this.bg_objects = [];
    }

    static cons() {
        return Lab3BGLayerSet.node().cons();
    }

    cons() {
        this.bg_objects = [];

        const bgback = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_LAB3_BGBACK), 0.05, 0);
        Common.scale_to_fit_screen_y(bgback);
        this.bg_objects.push(bgback);

        const bgwall = BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_LAB3_BGWALL), 0.07, 0);
        Common.scale_to_fit_screen_y(bgwall);
        this.bg_objects.push(bgwall);

        this.bg_objects.push(
            BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_LAB3_BGFRONT), 0.1, 0).set_clamp_y_min(0, -50)
        );

        for (let i = 0; i < this.bg_objects.length; i++) {
            this.addChild(this.bg_objects[i]);
        }

        return this;
    }

    update(_g, curx, cury) {
        for (let i = 0; i < this.bg_objects.length; i++) {
            this.bg_objects[i].update_posx(curx, cury);
        }
    }
}
