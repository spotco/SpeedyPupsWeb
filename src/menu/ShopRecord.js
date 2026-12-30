import { CGRectMake } from '../cocos/index.js';
import { streq } from '../util/Common.js';
import {
    Resource,
    TEX_ITEM_SS,
    TEX_NMENU_ITEMS,
    TEX_DOG_RUN_2,
    TEX_DOG_RUN_3,
    TEX_DOG_RUN_4,
    TEX_DOG_RUN_5,
    TEX_DOG_RUN_6,
    TEX_DOG_RUN_7,
} from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { TrackingUtil, TrackingEvt_ShopBuy, SpeedyPupsIAP } from '../util/SdkStubs.js';
import {
    GameItemCommon,
    Item_Heart,
    Item_Magnet,
    Item_Rocket,
    Item_Shield,
    Item_Clock,
} from '../user/GameItemCommon.js';
import { UserInventory } from '../user/UserInventory.js';
import {
    FreeRunStartAtManager,
    FreeRunStartAt_WORLD1,
    FreeRunStartAt_LAB1,
    FreeRunStartAt_WORLD2,
    FreeRunStartAt_LAB2,
    FreeRunStartAt_WORLD3,
    FreeRunStartAt_LAB3,
} from '../user/FreeRunStartAtManager.js';
import { ExtrasManager } from '../user/ExtrasManager.js';
import { Player } from '../game/player/Player.js';
import { MenuCommon } from './MenuCommon.js';
import { DailyLoginPopup } from './DailyLoginPopup.js';
import { ExtrasUnlockPopup } from './ExtrasUnlockPopup.js';

export const ShopTab_UPGRADE = 0;
export const ShopTab_CHARACTERS = 1;
export const ShopTab_UNLOCK = 2;
export const ShopTab_REALMONEY = 3;

export const ShopTab = {
    UPGRADE: ShopTab_UPGRADE,
    CHARACTERS: ShopTab_CHARACTERS,
    UNLOCK: ShopTab_UNLOCK,
    REALMONEY: ShopTab_REALMONEY,
};

export const SHOP_ITEM_MAGNET = 'shop_item_magnet';
export const SHOP_ITEM_ARMOR = 'shop_item_shield';
export const SHOP_ITEM_ROCKET = 'shop_item_rocket';
export const SHOP_ITEM_CLOCK = 'shop_item_clock';

export const SHOP_UPGRADE_MAGNET = 'shop_upgrade_magnet';
export const SHOP_UPGRADE_ARMOR = 'shop_upgrade_armor';
export const SHOP_UPGRADE_ROCKET = 'shop_upgrade_rocket';
export const SHOP_UPGRADE_CLOCK = 'shop_upgrade_clock';

export const SHOP_DOG_DOG2 = 'shop_dog_dog2';
export const SHOP_DOG_DOG3 = 'shop_dog_dog3';
export const SHOP_DOG_DOG4 = 'shop_dog_dog4';
export const SHOP_DOG_DOG5 = 'shop_dog_dog5';
export const SHOP_DOG_DOG6 = 'shop_dog_dog6';
export const SHOP_DOG_DOG7 = 'shop_dog_dog7';

export const SHOP_UNLOCK_WORLD2 = 'shop_unlock_world2';
export const SHOP_UNLOCK_WORLD3 = 'shop_unlock_world3';

export class ItemInfo {
    constructor() {
        this.tex = null;
        this.rect = CGRectMake(0, 0, 0, 0);
        this.price = 0;
        this.name = '';
        this.desc = '';
        this.val = '';
        this.short_name = '';
    }

    static cons_tex(texn, rectid, name, desc, price, val) {
        const i = new ItemInfo();
        if (typeof texn === 'string') {
            i.tex = Resource.get_tex(texn);
            i.rect = FileCache.get_cgrect_from_plist(texn, rectid);
        } else {
            i.tex = texn;
            i.rect = rectid;
        }
        i.name = name;
        i.desc = desc;
        i.price = price;
        i.val = val;
        i.short_name = name;
        return i;
    }
}

export class IAPItemInfo extends ItemInfo {
    constructor() {
        super();
        this.iap_price = '';
        this.iap_identifier = '';
    }

    static cons_tex(texn, rectid, name, desc, price, val) {
        const rtv = new IAPItemInfo();
        rtv.tex = Resource.get_tex(texn);
        rtv.rect = FileCache.get_cgrect_from_plist(texn, rectid);
        rtv.name = name;
        rtv.val = val;
        rtv.desc = desc;
        rtv.price = price;
        rtv.short_name = name;
        return rtv;
    }
}

export class ShopRecord {
    static get_items_for_tab(t) {
        const a = [];
        if (t === ShopTab_UPGRADE) ShopRecord.fill_items_tab(a);
        if (t === ShopTab_CHARACTERS) ShopRecord.fill_characters_tab(a);
        if (t === ShopTab_UNLOCK) ShopRecord.fill_unlock_tab(a);
        if (t === ShopTab_REALMONEY) ShopRecord.fill_realmoney_tab(a);
        return a;
    }

    static fill_items_tab(a) {
        ShopRecord.add_item(Item_Rocket, a);
        ShopRecord.add_item(Item_Shield, a);
        ShopRecord.add_item(Item_Magnet, a);
        ShopRecord.add_item(Item_Clock, a);

        ShopRecord.add_upgrade(Item_Rocket, a);
        ShopRecord.add_upgrade(Item_Shield, a);
        ShopRecord.add_upgrade(Item_Magnet, a);
        ShopRecord.add_upgrade(Item_Clock, a);
    }

    static add_upgrade(item, a) {
        if (!UserInventory.can_upgrade(item)) return;
        const shop_val =
            item === Item_Clock
                ? SHOP_UPGRADE_CLOCK
                : item === Item_Magnet
                    ? SHOP_UPGRADE_MAGNET
                    : item === Item_Rocket
                        ? SHOP_UPGRADE_ROCKET
                        : item === Item_Shield
                            ? SHOP_UPGRADE_ARMOR
                            : '';

        const ugv = UserInventory.get_upgrade_level(item);
        const vals = [5, 10, 20];
        const price = vals[ugv] !== undefined ? vals[ugv] : 20;

        const item_name = `Upgrade ${GameItemCommon.name_from(item)}`;
        const use_desc = 'Upgrade to work better.';

        const i = ItemInfo.cons_tex(
            TEX_ITEM_SS,
            ShopRecord.gameitem_to_texid(item, true),
            item_name,
            `${use_desc}\nUse: ${GameItemCommon.description_from(item)}`,
            price,
            shop_val
        );
        i.short_name = 'Upgrade';
        a.push(i);
    }

    static add_item(item, a) {
        if (UserInventory.get_item_owned(item)) return;

        const shop_val =
            item === Item_Clock
                ? SHOP_ITEM_CLOCK
                : item === Item_Magnet
                    ? SHOP_ITEM_MAGNET
                    : item === Item_Rocket
                        ? SHOP_ITEM_ROCKET
                        : item === Item_Shield
                            ? SHOP_ITEM_ARMOR
                            : '';

        const price =
            item === Item_Clock || item === Item_Magnet || item === Item_Rocket || item === Item_Shield
                ? 10
                : 1;

        const item_name = GameItemCommon.name_from(item);
        const use_desc = 'Unlock to equip in inventory.';

        const i = ItemInfo.cons_tex(
            TEX_ITEM_SS,
            ShopRecord.gameitem_to_texid(item, false),
            item_name,
            `${use_desc}\nUse: ${GameItemCommon.description_from(item)}`,
            price,
            shop_val
        );
        i.short_name = item_name;
        a.push(i);
    }

    static fill_characters_tab(a) {
        const dogs = [
            TEX_DOG_RUN_2,
            TEX_DOG_RUN_3,
            TEX_DOG_RUN_4,
            TEX_DOG_RUN_5,
            TEX_DOG_RUN_6,
            TEX_DOG_RUN_7,
        ];
        const actions = [
            SHOP_DOG_DOG2,
            SHOP_DOG_DOG3,
            SHOP_DOG_DOG4,
            SHOP_DOG_DOG5,
            SHOP_DOG_DOG6,
            SHOP_DOG_DOG7,
        ];
        const prices = [10, 15, 25, 35, 45, 60];

        for (let i = 0; i < dogs.length; i++) {
            const dog = dogs[i];
            if (!UserInventory.get_character_unlocked(dog)) {
                a.push(
                    ItemInfo.cons_tex(
                        TEX_ITEM_SS,
                        `dog_${i + 2}`,
                        Player.get_name(dog),
                        `Unlock ${Player.get_full_name(dog)}.\nAbility: ${Player.get_power_desc(dog)}`,
                        prices[i],
                        actions[i]
                    )
                );
            }
        }
    }

    static fill_unlock_tab(a) {
        if (!FreeRunStartAtManager.get_can_start_at(FreeRunStartAt_WORLD2)) {
            const freerunstarticon = FreeRunStartAtManager.get_icon_for_loc(FreeRunStartAt_WORLD2);
            a.push(
                ItemInfo.cons_tex(
                    freerunstarticon.tex,
                    freerunstarticon.rect,
                    'World 2',
                    'Unlock world 2.',
                    15,
                    SHOP_UNLOCK_WORLD2
                )
            );
        }
        if (
            FreeRunStartAtManager.get_can_start_at(FreeRunStartAt_WORLD2) &&
            !FreeRunStartAtManager.get_can_start_at(FreeRunStartAt_WORLD3)
        ) {
            const freerunstarticon = FreeRunStartAtManager.get_icon_for_loc(FreeRunStartAt_WORLD3);
            a.push(
                ItemInfo.cons_tex(
                    freerunstarticon.tex,
                    freerunstarticon.rect,
                    'World 3',
                    'Unlock world 3.',
                    25,
                    SHOP_UNLOCK_WORLD3
                )
            );
        }
        const random_extra = ExtrasManager.random_unowned_extra();
        if (random_extra != null) {
            a.push(
                ItemInfo.cons_tex(
                    Resource.get_tex(TEX_NMENU_ITEMS),
                    FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, 'extrasicon_art'),
                    'Extra',
                    'Unlock a random extra.',
                    2,
                    random_extra
                )
            );
        }
    }

    static fill_realmoney_tab(_a) {
        // Real-money IAP coin packs are unavailable in the offline HTML5 web port.
    }

    static gameitem_to_texid(i, upgrade) {
        if (!upgrade) {
            if (i === Item_Heart) return 'item_heart';
            if (i === Item_Magnet) return 'item_magnet';
            if (i === Item_Rocket) return 'item_rocket';
            if (i === Item_Shield) return 'item_shield';
            if (i === Item_Clock) return 'item_clock';
            return '';
        } else {
            if (i === Item_Heart) return 'upgrade_heart';
            if (i === Item_Magnet) return 'upgrade_magnet';
            if (i === Item_Rocket) return 'upgrade_rocket';
            if (i === Item_Shield) return 'upgrade_shield';
            if (i === Item_Clock) return 'upgrade_clock';
            return '';
        }
    }

    static buy_shop_item(val, price) {
        if (!val) return false;
        if (price > UserInventory.get_current_coins()) return false;
        TrackingUtil.track_evt(TrackingEvt_ShopBuy, val);

        const requestedIaps = SpeedyPupsIAP.get_all_requested_iaps();
        if (requestedIaps && requestedIaps.has(val)) {
            // IAP disabled in offline web port
            return false;
        } else if (streq(val, SHOP_ITEM_MAGNET)) {
            if (UserInventory.get_item_owned(Item_Magnet)) return false;
            UserInventory.set_item(Item_Magnet, true);
            UserInventory.set_current_gameitem(Item_Magnet);
            UserInventory.set_equipped_gameitem(Item_Magnet);
        } else if (streq(val, SHOP_ITEM_ARMOR)) {
            if (UserInventory.get_item_owned(Item_Shield)) return false;
            UserInventory.set_item(Item_Shield, true);
            UserInventory.set_current_gameitem(Item_Shield);
            UserInventory.set_equipped_gameitem(Item_Shield);
        } else if (streq(val, SHOP_ITEM_ROCKET)) {
            if (UserInventory.get_item_owned(Item_Rocket)) return false;
            UserInventory.set_item(Item_Rocket, true);
            UserInventory.set_current_gameitem(Item_Rocket);
            UserInventory.set_equipped_gameitem(Item_Rocket);
        } else if (streq(val, SHOP_ITEM_CLOCK)) {
            if (UserInventory.get_item_owned(Item_Clock)) return false;
            UserInventory.set_item(Item_Clock, true);
            UserInventory.set_current_gameitem(Item_Clock);
            UserInventory.set_equipped_gameitem(Item_Clock);
        } else if (streq(val, SHOP_UPGRADE_MAGNET)) {
            if (!UserInventory.can_upgrade(Item_Magnet)) return false;
            UserInventory.upgrade(Item_Magnet);
            UserInventory.set_current_gameitem(Item_Magnet);
            UserInventory.set_equipped_gameitem(Item_Magnet);
        } else if (streq(val, SHOP_UPGRADE_ARMOR)) {
            if (!UserInventory.can_upgrade(Item_Shield)) return false;
            UserInventory.upgrade(Item_Shield);
            UserInventory.set_current_gameitem(Item_Shield);
            UserInventory.set_equipped_gameitem(Item_Shield);
        } else if (streq(val, SHOP_UPGRADE_ROCKET)) {
            if (!UserInventory.can_upgrade(Item_Rocket)) return false;
            UserInventory.upgrade(Item_Rocket);
            UserInventory.set_current_gameitem(Item_Rocket);
            UserInventory.set_equipped_gameitem(Item_Rocket);
        } else if (streq(val, SHOP_UPGRADE_CLOCK)) {
            if (!UserInventory.can_upgrade(Item_Clock)) return false;
            UserInventory.upgrade(Item_Clock);
            UserInventory.set_current_gameitem(Item_Clock);
            UserInventory.set_equipped_gameitem(Item_Clock);
        } else if (streq(val, SHOP_DOG_DOG2)) {
            if (UserInventory.get_character_unlocked(TEX_DOG_RUN_2)) return false;
            UserInventory.unlock_character(TEX_DOG_RUN_2);
            MenuCommon.popup(DailyLoginPopup.character_unlock_popup(TEX_DOG_RUN_2));
        } else if (streq(val, SHOP_DOG_DOG3)) {
            if (UserInventory.get_character_unlocked(TEX_DOG_RUN_3)) return false;
            UserInventory.unlock_character(TEX_DOG_RUN_3);
            MenuCommon.popup(DailyLoginPopup.character_unlock_popup(TEX_DOG_RUN_3));
        } else if (streq(val, SHOP_DOG_DOG4)) {
            if (UserInventory.get_character_unlocked(TEX_DOG_RUN_4)) return false;
            UserInventory.unlock_character(TEX_DOG_RUN_4);
            MenuCommon.popup(DailyLoginPopup.character_unlock_popup(TEX_DOG_RUN_4));
        } else if (streq(val, SHOP_DOG_DOG5)) {
            if (UserInventory.get_character_unlocked(TEX_DOG_RUN_5)) return false;
            UserInventory.unlock_character(TEX_DOG_RUN_5);
            MenuCommon.popup(DailyLoginPopup.character_unlock_popup(TEX_DOG_RUN_5));
        } else if (streq(val, SHOP_DOG_DOG6)) {
            if (UserInventory.get_character_unlocked(TEX_DOG_RUN_6)) return false;
            UserInventory.unlock_character(TEX_DOG_RUN_6);
            MenuCommon.popup(DailyLoginPopup.character_unlock_popup(TEX_DOG_RUN_6));
        } else if (streq(val, SHOP_DOG_DOG7)) {
            if (UserInventory.get_character_unlocked(TEX_DOG_RUN_7)) return false;
            UserInventory.unlock_character(TEX_DOG_RUN_7);
            MenuCommon.popup(DailyLoginPopup.character_unlock_popup(TEX_DOG_RUN_7));
        } else if (streq(val, SHOP_UNLOCK_WORLD2)) {
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD1);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD2);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_LAB1);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_LAB2);
        } else if (streq(val, SHOP_UNLOCK_WORLD3)) {
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD1);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD2);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_WORLD3);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_LAB1);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_LAB2);
            FreeRunStartAtManager.set_can_start_at(FreeRunStartAt_LAB3);
        } else if (ExtrasManager.all_extras().includes(val)) {
            ExtrasManager.set_own_extra_for_key(val);
            MenuCommon.popup(ExtrasUnlockPopup.cons_unlocking(val));
        } else {
            console.warn('ShopRecord: unknown shop value', val);
            return false;
        }

        UserInventory.add_coins(-price);
        return true;
    }
}
