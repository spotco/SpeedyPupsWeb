import { CGRectZero } from '../cocos/index.js';
import { TexRect } from '../util/Common.js';
import { Resource, TEX_ITEM_SS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { AudioManager, SFX_POWERUP } from '../util/AudioManager.js';
import { GEventDispatcher, GEvent, GEventType_ITEM_DURATION_PCT } from '../util/GEventDispatcher.js';
import { UserInventory } from './UserInventory.js';

export const Item_NOITEM = 0;
export const Item_Magnet = 1;
export const Item_Rocket = 2;
export const Item_Shield = 3;
export const Item_Heart = 4;
export const Item_Clock = 5;

export const GameItem = {
    NOITEM: Item_NOITEM,
    Magnet: Item_Magnet,
    Rocket: Item_Rocket,
    Shield: Item_Shield,
    Heart: Item_Heart,
    Clock: Item_Clock
};

const NAMES = {
    [Item_Heart]: 'Heart',
    [Item_Magnet]: 'Magnet',
    [Item_Rocket]: 'Rocket',
    [Item_Shield]: 'Shield',
    [Item_Clock]: 'Clock'
};

const DESCRIPTIONS = {
    [Item_Heart]: 'Carry it to take an extra hit from any obstable.',
    [Item_Magnet]: 'Bones and other goodies will fly your way!',
    [Item_Rocket]: 'Zoom past your troubles!',
    [Item_Shield]: 'Brief invincibility. Break past anything!',
    [Item_Clock]: 'Slow down time.'
};

let _texrects = null;
let _createRocketEffect = null;
let _setClockButtonHold = null;

export class GameItemCommon {
    static register_handlers({ createRocketEffect = null, setClockButtonHold = null } = {}) {
        if (createRocketEffect) _createRocketEffect = createRocketEffect;
        if (setClockButtonHold) _setClockButtonHold = setClockButtonHold;
    }

    static cons_after_textures_loaded() {
        const tex = Resource.get_tex(TEX_ITEM_SS);
        _texrects = {
            [Item_Heart]: TexRect.cons_tex(tex, FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'item_heart')),
            [Item_Magnet]: TexRect.cons_tex(tex, FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'item_magnet')),
            [Item_Rocket]: TexRect.cons_tex(tex, FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'item_rocket')),
            [Item_Shield]: TexRect.cons_tex(tex, FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'item_shield')),
            [Item_Clock]: TexRect.cons_tex(tex, FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'item_clock'))
        };
    }

    static texrect_from(gameitem) {
        if (gameitem === Item_NOITEM) {
            return TexRect.cons_tex(Resource.get_tex(TEX_ITEM_SS), CGRectZero);
        }
        if (!_texrects) {
            GameItemCommon.cons_after_textures_loaded();
        }
        const rtv = _texrects[gameitem];
        if (!rtv) {
            throw new Error(`GameItemCommon.texrect_from: unknown gameitem ${gameitem}`);
        }
        return rtv;
    }

    static object_textrect_from(type) {
        const tex = Resource.get_tex(TEX_ITEM_SS);
        let tar = '';
        if (type === Item_Magnet) {
            tar = 'pickup_magnet';
        } else if (type === Item_Clock) {
            tar = 'pickup_clock';
        } else if (type === Item_Rocket) {
            tar = 'pickup_rocket';
        } else if (type === Item_Shield) {
            tar = 'pickup_shield';
        }
        return TexRect.cons_tex(tex, FileCache.get_cgrect_from_plist(TEX_ITEM_SS, tar));
    }

    static name_from(gameitem) {
        if (gameitem === Item_NOITEM) return 'None';
        return NAMES[gameitem] || 'None';
    }

    static description_from(gameitem) {
        return DESCRIPTIONS[gameitem] || '';
    }

    static use_item(it, g, clearitem = true) {
        if (!g || !g.player || g.player.dead) return;
        AudioManager.playsfx(SFX_POWERUP);

        if (g.score) {
            g.score.increment_multiplier(0.1);
            g.score.increment_score(50);
        }

        if (it === Item_Rocket) {
            const duration = GameItemCommon.get_uselength_for(it, g);
            if (_createRocketEffect) {
                g.player.add_effect(_createRocketEffect(g.player.get_current_params(), duration));
            } else if (typeof g.player.start_rocket_effect === 'function') {
                g.player.start_rocket_effect(duration);
            } else {
                import('../game/playereffect/DogRocketEffect.js')
                    .then((mod) => {
                        if (mod && mod.DogRocketEffect && g.player && !g.player.dead) {
                            g.player.add_effect(mod.DogRocketEffect.cons_from(g.player.get_current_params(), duration));
                        }
                    })
                    .catch((err) => console.warn('GameItemCommon: failed to load DogRocketEffect', err));
            }
        } else if (it === Item_Magnet) {
            g.player.set_magnet_rad(250, GameItemCommon.get_uselength_for(Item_Magnet, g));
        } else if (it === Item_Shield) {
            g.player.set_armored(GameItemCommon.get_uselength_for(Item_Shield, g));
        } else if (it === Item_Heart) {
            // Heart is passive (extra hit)
        } else if (it === Item_Clock) {
            g.player.set_clockeffect(GameItemCommon.get_uselength_for(Item_Clock, g));
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_ITEM_DURATION_PCT).add_f1(1, 0).add_i1(Item_Clock, 0)
            );
            if (_setClockButtonHold) {
                _setClockButtonHold(true);
            } else if (typeof g.set_clockbutton_hold === 'function') {
                g.set_clockbutton_hold(true);
            } else {
                import('../game/core/GameControlImplementation.js')
                    .then((mod) => {
                        if (mod && mod.GameControlImplementation) {
                            mod.GameControlImplementation.set_clockbutton_hold(true);
                        }
                    })
                    .catch(() => {});
            }
        }

        if (clearitem) {
            UserInventory.set_current_gameitem(Item_NOITEM);
        }
    }

    static get_uselength_for(gi, g) {
        let uglvl = UserInventory.get_upgrade_level(gi);
        if (uglvl >= 4) {
            console.warn('GameItemCommon: upgrade level too high:', uglvl);
            uglvl = 3;
        }
        if (uglvl < 0) uglvl = 0;

        const isChallenge = g && typeof g.get_challenge === 'function' && g.get_challenge() != null;
        if (isChallenge) {
            if (gi === Item_Clock) {
                return [75, 150, 250, 350][uglvl];
            }
            return [100, 200, 300, 500][uglvl];
        } else {
            if (gi === Item_Clock) {
                return [100, 200, 300, 400][uglvl];
            }
            return [500, 900, 1500, 2000][uglvl];
        }
    }

    static stars_for_level(i) {
        const whitestar = '\u2606';
        const blackstar = '\u2605';
        return `${i >= 1 ? blackstar : whitestar}${i >= 2 ? blackstar : whitestar}${i >= 3 ? blackstar : whitestar}`;
    }
}
