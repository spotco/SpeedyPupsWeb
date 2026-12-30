import { Resource, TEX_LAB_BG_LAYER } from '../../util/Resource.js';
import { BGLayerSet, BackgroundObject } from './BackgroundObject.js';
import { LabBGObject } from './LabBGObject.js';

export class Lab1BGLayerSet extends BGLayerSet {
    constructor() {
        super();
        this.bg_objects = [];
    }

    static cons() {
        return Lab1BGLayerSet.node().cons();
    }

    cons() {
        this.bg_objects = [];

        this.bg_objects.push(LabBGObject.cons());
        this.bg_objects.push(
            BackgroundObject.backgroundFromTex(Resource.get_tex(TEX_LAB_BG_LAYER), 0.1, 0).set_clamp_y_min(0, -150)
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
