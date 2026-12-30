import { DataStore } from '../util/DataStore.js';
import {
    TEX_DOG_RUN_1,
    TEX_DOG_RUN_2,
    TEX_DOG_RUN_3,
    TEX_DOG_RUN_4,
    TEX_DOG_RUN_5,
    TEX_DOG_RUN_6,
    TEX_DOG_RUN_7
} from '../util/Resource.js';
import { Item_NOITEM } from './GameItemCommon.js';

const STO_CURRENT_BONES = 'current_bones';
const STO_CURRENT_COINS = 'current_coins';
const STO_EQUIPPED = 'equipped_item';
const KEY_SFX_MUTED = 'KEY_SFX_MUTED';
const KEY_BGM_MUTED = 'KEY_BGM_MUTED';
const KEY_ADS_DISABLED = 'KEY_ADS_DISABLED';

const VALID_CHARACTERS = [
    TEX_DOG_RUN_1,
    TEX_DOG_RUN_2,
    TEX_DOG_RUN_3,
    TEX_DOG_RUN_4,
    TEX_DOG_RUN_5,
    TEX_DOG_RUN_6,
    TEX_DOG_RUN_7
];

let _currentItem = Item_NOITEM;

export class UserInventory {
    static get VALID_CHARACTERS() {
        return VALID_CHARACTERS;
    }

    static gameitem_to_string(t) {
        return `inventory_${t}`;
    }

    static get_current_bones() {
        return DataStore.get_int_for_key(STO_CURRENT_BONES);
    }

    static add_bones(ct) {
        DataStore.set_key_int(STO_CURRENT_BONES, UserInventory.get_current_bones() + ct);
    }

    static get_current_coins() {
        return DataStore.get_int_for_key(STO_CURRENT_COINS);
    }

    static add_coins(ct) {
        DataStore.set_key_int(STO_CURRENT_COINS, UserInventory.get_current_coins() + ct);
    }

    static get_current_gameitem() {
        return _currentItem;
    }

    static set_current_gameitem(g) {
        _currentItem = g;
    }

    static set_equipped_gameitem(g) {
        DataStore.set_key_int(STO_EQUIPPED, g);
    }

    static get_equipped_gameitem() {
        return DataStore.get_int_for_key(STO_EQUIPPED);
    }

    static reset_to_equipped_gameitem() {
        UserInventory.set_current_gameitem(DataStore.get_int_for_key(STO_EQUIPPED));
    }

    static gameitem_to_upgrade_level_string(gi) {
        return `upgrade_${gi}`;
    }

    static key_gameitem_owned(g) {
        return `owned_item_${g}`;
    }

    static get_item_owned(g) {
        return Boolean(DataStore.get_int_for_key(UserInventory.key_gameitem_owned(g)));
    }

    static set_item_owned(g, owned) {
        DataStore.set_key_int(UserInventory.key_gameitem_owned(g), owned ? 1 : 0);
    }

    static set_item(g, owned) {
        UserInventory.set_item_owned(g, owned);
    }

    static get_upgrade_level(gi) {
        return DataStore.get_int_for_key(UserInventory.gameitem_to_upgrade_level_string(gi));
    }

    static upgrade(gi) {
        const key = UserInventory.gameitem_to_upgrade_level_string(gi);
        DataStore.set_key_int(key, UserInventory.get_upgrade_level(gi) + 1);
    }

    static can_upgrade(g) {
        return UserInventory.get_upgrade_level(g) < 3;
    }

    static assert_valid_character(character) {
        if (!VALID_CHARACTERS.includes(character)) {
            throw new Error(`UserInventory: invalid character '${character}'`);
        }
    }

    static get_character_unlocked(character) {
        UserInventory.assert_valid_character(character);
        UserInventory.unlock_character(TEX_DOG_RUN_1);
        return Boolean(DataStore.get_int_for_key(character));
    }

    static unlock_character(character) {
        UserInventory.assert_valid_character(character);
        DataStore.set_key_int(character, 1);
    }

    static get_sfx_muted() {
        return Boolean(DataStore.get_int_for_key(KEY_SFX_MUTED));
    }

    static get_bgm_muted() {
        return Boolean(DataStore.get_int_for_key(KEY_BGM_MUTED));
    }

    static set_sfx_muted(t) {
        DataStore.set_key_int(KEY_SFX_MUTED, t ? 1 : 0);
    }

    static set_bgm_muted(t) {
        DataStore.set_key_int(KEY_BGM_MUTED, t ? 1 : 0);
    }

    static set_ads_disabled(_t) {
        DataStore.set_key_int(KEY_ADS_DISABLED, 1);
    }

    static get_ads_disabled() {
        // Ads are always disabled in the HTML5 web port.
        return true;
    }
}
