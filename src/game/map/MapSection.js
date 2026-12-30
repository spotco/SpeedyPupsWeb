import { ccp } from '../../cocos/index.js';
import { MapLoader, MapLoaderMode_AUTO, MapLoaderMode_CHALLENGE } from './MapLoader.js';

export const MapSection_Position_PAST = 0;
export const MapSection_Position_CURRENT = 1;
export const MapSection_Position_AHEAD = 2;

export const MapSection_Position = {
    PAST: MapSection_Position_PAST,
    CURRENT: MapSection_Position_CURRENT,
    AHEAD: MapSection_Position_AHEAD,
};

let debugct = 0;

export class MapSection {
    constructor() {
        this.map = null;
        this.stop_repool = false;
        this.offset_x = 0;
        this.offset_y = 0;
        this.debugid = 0;
    }

    static cons_from_name(name, g) {
        const m = new MapSection();
        m.cons(name, g);
        return m;
    }

    cons(name, g) {
        if (g && typeof g.get_challenge === 'function' && g.get_challenge()) {
            MapLoader.set_maploader_mode(MapLoaderMode_CHALLENGE);
        }
        this.map = MapLoader.load_map(name, g);
        MapLoader.set_maploader_mode(MapLoaderMode_AUTO);

        if (this.map == null) {
            console.error(`MapSection ERROR: map is null for '${name}'`);
            return;
        }
        MapSection.transform_map(this.map, -this.map.connect_pts_x1, -this.map.connect_pts_y1);
        this.offset_x = 0;
        this.offset_y = 0;
        this.stop_repool = false;
        this.alloc_debugid();
    }

    get_position_status(p) {
        const range = this.get_range();
        const min = range.min;
        const max = range.max;

        if (p.x >= min && p.x <= max) {
            return MapSection_Position_CURRENT;
        } else if (p.x < min) {
            return MapSection_Position_AHEAD;
        } else if (p.x > max) {
            return MapSection_Position_PAST;
        } else {
            console.warn('MapSection.get_position_status error:', p);
            return MapSection_Position_CURRENT;
        }
    }

    get_offset() {
        return ccp(this.offset_x, this.offset_y);
    }

    get_range() {
        return {
            min: this.offset_x,
            max: this.offset_x + (this.map.connect_pts_x2 - this.map.connect_pts_x1),
        };
    }

    offset_x_y(x, y) {
        this.offset_x += x;
        this.offset_y += y;
        MapSection.transform_map(this.map, x, y);
    }

    static transform_map(map, tx, ty) {
        for (let idx = 0; idx < map.n_islands.length; idx++) {
            const i = map.n_islands[idx];
            i.setPosition(ccp(i.position.x + tx, i.position.y + ty));
            i.startX += tx;
            i.startY += ty;
            i.endX += tx;
            i.endY += ty;
        }
        for (let idx = 0; idx < map.game_objects.length; idx++) {
            const o = map.game_objects[idx];
            o.autolevel_set_position(ccp(o.position.x + tx, o.position.y + ty));
        }
    }

    dealloc() {
        if (!this.map) return;
        if (!this.stop_repool) {
            for (let i = 0; i < this.map.game_objects.length; i++) {
                const o = this.map.game_objects[i];
                if (typeof o.repool === 'function') o.repool();
            }
            for (let i = 0; i < this.map.n_islands.length; i++) {
                const isl = this.map.n_islands[i];
                if (typeof isl.repool === 'function') isl.repool();
            }
        }
        this.map.game_objects.length = 0;
        this.map.n_islands.length = 0;
    }

    alloc_debugid() {
        this.debugid = debugct;
        debugct++;
    }

    get_debugid() {
        return this.debugid;
    }
}
