import { Common } from '../../util/Common.js';
import { Blocker } from './Blocker.js';

export class CameraArea extends Blocker {
    constructor() {
        super();
        this.tar = Common.cons_normalcoord_camera_zoom_x(0, 0, 0);
    }

    static cons_x(x, y, wid, hei, czoom) {
        const a = CameraArea.node();
        a.cons_x(x, y, wid, hei);
        a.set_tar(czoom);
        return a;
    }

    set_tar(c) {
        this.tar = { x: c.x, y: c.y, z: c.z };
    }

    update(player, g) {
        if (!this.active) {
            return;
        }

        if (Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())) {
            g.set_target_camera(this.tar);
        }
    }
}
