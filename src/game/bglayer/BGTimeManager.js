import { CSF_CCSprite, CGPointZero } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_BG_SUN, TEX_BG_MOON } from '../../util/Resource.js';
import {
    GEvent,
    GEventDispatcher,
    GEventType_DAY_NIGHT_UPDATE
} from '../../util/GEventDispatcher.js';
import { AudioManager } from '../../util/AudioManager.js';
import { BackgroundObject } from './BackgroundObject.js';

export const MODE_DAY = 0;
export const MODE_NIGHT = 1;
export const MODE_DAY_TO_NIGHT = 2;
export const MODE_NIGHT_TO_DAY = 3;

export const BGTimeManagerMode = {
    MODE_DAY,
    MODE_NIGHT,
    MODE_DAY_TO_NIGHT,
    MODE_NIGHT_TO_DAY
};

const SUN_X_PCT = 0.77;
const SUN_Y_PCT = 0.81;

// 0 night, 100 day
const DAYNIGHT_LENGTH = 10000;
const TRANSITION_LENGTH = 600;

let bgtime_delayct = DAYNIGHT_LENGTH;
let bgtime_curmode = MODE_DAY;

function cons_daynight_event(x) {
    GEventDispatcher.push_event(GEvent.cons_type(GEventType_DAY_NIGHT_UPDATE).add_i1(x, 0));
}

export class BGTimeManager extends BackgroundObject {
    constructor() {
        super();
        this.sun = null;
        this.moon = null;
    }

    static cons() {
        const b = BGTimeManager.node();
        b.cons();
        return b;
    }

    static get_global_time() {
        return bgtime_curmode;
    }

    cons() {
        this.setPosition(CGPointZero);
        this.setAnchorPoint(CGPointZero);
        this.setScale(1);

        this.sun = CSF_CCSprite.spriteWithTexture(Resource.get_tex(TEX_BG_SUN));
        this.sun.setPosition(Common.screen_pctwid(SUN_X_PCT, SUN_Y_PCT));

        this.moon = CSF_CCSprite.spriteWithTexture(Resource.get_tex(TEX_BG_MOON));
        this.moon.setPosition(Common.screen_pctwid(SUN_X_PCT, SUN_Y_PCT + 1));

        this.update_posx(0, 0);

        if (bgtime_curmode === MODE_DAY) {
            cons_daynight_event(100);
        } else if (bgtime_curmode === MODE_NIGHT) {
            cons_daynight_event(0);
            AudioManager.transition_mode2();
        } else if (bgtime_curmode === MODE_DAY_TO_NIGHT) {
            const pctval = Math.trunc((bgtime_delayct / TRANSITION_LENGTH) * 100);
            cons_daynight_event(pctval);
        } else if (bgtime_curmode === MODE_NIGHT_TO_DAY) {
            const pctval = Math.trunc((1 - bgtime_delayct / TRANSITION_LENGTH) * 100);
            cons_daynight_event(pctval);
        }

        this.addChild(this.sun);
        this.addChild(this.moon);
        return this;
    }

    // 0 night, 100 day
    update_posx(_posx, _posy) {
        bgtime_delayct--;
        if (bgtime_curmode === MODE_DAY) {
            this.sun.setPosition(Common.screen_pctwid(SUN_X_PCT, SUN_Y_PCT));
            this.moon.setPosition(Common.screen_pctwid(SUN_X_PCT, SUN_Y_PCT + 1));
            this.sun.setVisible(true);
            this.moon.setVisible(false);

            cons_daynight_event(100);

            if (bgtime_delayct <= 0) {
                bgtime_curmode = MODE_DAY_TO_NIGHT;
                bgtime_delayct = TRANSITION_LENGTH;
            }
            AudioManager.transition_mode1();
        } else if (bgtime_curmode === MODE_DAY_TO_NIGHT) {
            const fpctval = (bgtime_delayct / TRANSITION_LENGTH) * 100;
            const pctval = Math.trunc(fpctval);
            this.sun.setVisible(true);
            this.moon.setVisible(true);

            cons_daynight_event(pctval);

            this.sun.setPosition(Common.screen_pctwid(SUN_X_PCT, SUN_Y_PCT - (100 - fpctval) / 100.0));
            this.moon.setPosition(Common.screen_pctwid(SUN_X_PCT, SUN_Y_PCT + fpctval / 100.0));

            if (bgtime_delayct === TRANSITION_LENGTH / 2) {
                AudioManager.transition_mode2();
            }

            if (bgtime_delayct <= 0) {
                bgtime_curmode = MODE_NIGHT;
                bgtime_delayct = DAYNIGHT_LENGTH;
            }
        } else if (bgtime_curmode === MODE_NIGHT) {
            this.sun.setPosition(Common.screen_pctwid(SUN_X_PCT, SUN_Y_PCT - 1));
            this.moon.setPosition(Common.screen_pctwid(SUN_X_PCT, SUN_Y_PCT));
            this.sun.setVisible(false);
            this.moon.setVisible(true);

            cons_daynight_event(0);

            if (bgtime_delayct <= 0) {
                bgtime_curmode = MODE_NIGHT_TO_DAY;
                bgtime_delayct = TRANSITION_LENGTH;
            }
            AudioManager.transition_mode2();
        } else if (bgtime_curmode === MODE_NIGHT_TO_DAY) {
            const fpctval = (1 - bgtime_delayct / TRANSITION_LENGTH) * 100;
            const pctval = Math.trunc(fpctval);
            this.sun.setVisible(true);
            this.moon.setVisible(true);

            cons_daynight_event(pctval);

            if (bgtime_delayct === TRANSITION_LENGTH / 2) {
                AudioManager.transition_mode1();
            }

            this.sun.setPosition(Common.screen_pctwid(SUN_X_PCT, (fpctval / 100.0) * SUN_Y_PCT));
            this.moon.setPosition(Common.screen_pctwid(SUN_X_PCT, SUN_Y_PCT + fpctval / 100.0));

            if (bgtime_delayct <= 0) {
                bgtime_curmode = MODE_DAY;
                bgtime_delayct = DAYNIGHT_LENGTH;
            }
        }
    }
}

AudioManager.set_bg_time_getter(() => BGTimeManager.get_global_time());
