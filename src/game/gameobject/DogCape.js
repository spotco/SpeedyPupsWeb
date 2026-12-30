import { ccp } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_ITEM_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_POWERUP } from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_BEGIN_CAPE_GAME,
} from '../../util/GEventDispatcher.js';
import { DogBone } from './DogBone.js';

export class DogCape extends DogBone {
    constructor() {
        super();
        this._map = null;
    }

    static cons_x(x, y, map = null) {
        return DogCape.node().cons_pt(ccp(x, y), map);
    }

    cons_pt(pt, map) {
        this.setPosition(pt);
        this.setTexture(Resource.get_tex(TEX_ITEM_SS));
        this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'pickup_dogcape'));
        this.active = true;
        this.csf_setScale(1.5);
        this._map = map;

        return this;
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 15, this.position.y - 15, 30, 30);
    }

    hit() {
        AudioManager.playsfx(SFX_POWERUP);
        if (this._map) {
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_BEGIN_CAPE_GAME).add_key('map', this._map)
            );
        } else {
            GEventDispatcher.push_event(GEvent.cons_type(GEventType_BEGIN_CAPE_GAME));
        }
        this.active = false;
    }

    reset() {
        this.setPosition(this.initial_pos);
        this.follow = false;
        this.vx = 0;
        this.vy = 0;
        this.active = true;
    }
}
