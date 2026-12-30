import { CCSprite, ccp, ccc3 } from '../cocos/index.js';
import { Common, int_random } from '../util/Common.js';
import { DataStore } from '../util/DataStore.js';
import { Resource, TEX_ITEM_SS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { UserInventory } from './UserInventory.js';

const KEY_TODAY = 'key_today';
const KEY_FIRST_LOGIN_PRIZE_TAKEN = 'key_first_login_prize_taken';
const KEY_DAILY_WHEEL_RESET_TAKEN = 'key_daily_wheel_reset_taken';
const KEY_COINS_SPAWNED_TODAY = 'key_coins_spawned_today';
const KEY_DAILY_TIP = 'key_daily_tip';
const KEY_LOGIN_STREAK = 'key_login_streak';

const DAILY_TIPS = [
    'Play every day for some great prizes!',
    'Use coins to unlock characters from the store!',
    "You'll find the most coins on your first run of the day!",
    'Use coins to continue after a game over!',
    'Need more coins? Try doing some challenges!',
    'Need more coins? Spend your bones on the Wheel of Prizes!'
];

let _localToday = null;
let _popupHandler = null;

function _getLocalDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function _getYesterdayDateKey(date = new Date()) {
    const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
    return _getLocalDateKey(prev);
}

function _secondsUntilLocalMidnight(now = new Date()) {
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    return Math.max(0, Math.floor((nextMidnight.getTime() - now.getTime()) / 1000));
}

export class DailyLoginPrizeManager {
    static set_popup_handler(fn) {
        _popupHandler = fn;
    }

    static daily_wheel_reset_open() {
        return DataStore.get_int_for_key(KEY_DAILY_WHEEL_RESET_TAKEN) === 0;
    }

    static take_daily_wheel_reset() {
        DataStore.set_key_int(KEY_DAILY_WHEEL_RESET_TAKEN, 1);
    }

    static get_login_streak() {
        return Math.max(1, DataStore.get_int_for_key(KEY_LOGIN_STREAK));
    }

    static daily_popup_web_check(ready, _fail = null) {
        // Offline browser-safe local calendar check — no remote HTTP calls.
        _localToday = _getLocalDateKey();
        if (ready) {
            Common.run_callback(ready);
        }
    }

    static get_time_until_new_day() {
        return _secondsUntilLocalMidnight();
    }

    static daily_popup_after_check_show() {
        const today = _localToday || _getLocalDateKey();

        if (DataStore.get_int_for_key(KEY_FIRST_LOGIN_PRIZE_TAKEN) === 0) {
            DataStore.set_key_int(KEY_FIRST_LOGIN_PRIZE_TAKEN, 1);
            DataStore.set_key_str(KEY_TODAY, today);
            DataStore.set_key_int(KEY_LOGIN_STREAK, 1);
            DailyLoginPrizeManager.first_login_prize_popup();
            return true;
        }

        const storedToday = DataStore.get_str_for_key(KEY_TODAY);
        if (!storedToday) {
            DataStore.set_key_str(KEY_TODAY, today);
            return false;
        }

        if (storedToday !== today) {
            const yesterday = _getYesterdayDateKey();
            const prevStreak = DataStore.get_int_for_key(KEY_LOGIN_STREAK);
            const nextStreak = storedToday === yesterday ? prevStreak + 1 : 1;

            DataStore.set_key_str(KEY_TODAY, today);
            DataStore.set_key_int(KEY_LOGIN_STREAK, nextStreak);
            DataStore.set_key_int(KEY_DAILY_WHEEL_RESET_TAKEN, 0);
            DataStore.set_key_int(KEY_COINS_SPAWNED_TODAY, 0);
            DailyLoginPrizeManager.daily_prize_popup();
            return true;
        }

        return false;
    }

    static first_login_prize_popup() {
        const h1 = 'Welcome!';
        const h2 = "To celebrate your first day, here's 3 coins!";
        const h3 = DailyLoginPrizeManager.get_daily_tip();
        const amt = 3;
        UserInventory.add_coins(amt);
        DailyLoginPrizeManager._show_popup(h1, h2, h3, amt);
    }

    static daily_prize_popup() {
        const h1 = 'Welcome back!';
        const h2 = "For playing today, here's a coin!";
        const h3 = DailyLoginPrizeManager.get_daily_tip();
        const amt = 1;
        UserInventory.add_coins(amt);
        DailyLoginPrizeManager._show_popup(h1, h2, h3, amt);
    }

    static _show_popup(h1, h2, h3, amt) {
        if (typeof _popupHandler === 'function') {
            _popupHandler({ h1, h2, h3, amt });
            return;
        }
        Promise.all([
            import('../menu/DailyLoginPopup.js'),
            import('../menu/MenuCommon.js')
        ])
            .then(([popupMod, menuMod]) => {
                if (popupMod && popupMod.DailyLoginPopup && menuMod && menuMod.MenuCommon) {
                    const p = popupMod.DailyLoginPopup.cons();
                    DailyLoginPrizeManager.basepopup_add_content(p, h1, h2, h3, amt);
                    menuMod.MenuCommon.popup(p);
                }
            })
            .catch(() => {
                // Menu modules not yet loaded or absent in standalone unit test
            });
    }

    static get_daily_tip() {
        const tip = DataStore.get_int_for_key(KEY_DAILY_TIP);
        DataStore.set_key_int(KEY_DAILY_TIP, (tip + 1) % DAILY_TIPS.length);
        const rtv = DAILY_TIPS[tip % DAILY_TIPS.length] || '???';
        return `Tip: ${rtv}`;
    }

    static basepopup_add_content(p, h1, h2, h3, amt) {
        p.addChild(Common.cons_label_pos(Common.pct_of_obj(p, 0.5, 0.875), ccc3(20, 20, 20), 35, h1));
        p.addChild(Common.cons_label_pos(Common.pct_of_obj(p, 0.5, 0.75), ccc3(20, 20, 20), 15, h2));
        p.addChild(Common.cons_label_pos(Common.pct_of_obj(p, 0.5, 0.675), ccc3(200, 30, 30), 10, h3));

        const coin = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ITEM_SS),
            FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'star_coin')
        );
        coin.setPosition(Common.pct_of_obj(p, 0.425, 0.5));
        p.addChild(coin);

        p.addChild(Common.cons_label_pos(Common.pct_of_obj(p, 0.5325, 0.5), ccc3(200, 30, 30), 12, 'x'));

        const amtLbl = Common.cons_label_pos(Common.pct_of_obj(p, 0.575, 0.5), ccc3(200, 30, 30), 25, String(amt));
        amtLbl.setAnchorPoint(ccp(0, 0.5));
        p.addChild(amtLbl);
    }

    static coins_spawned_today() {
        return DataStore.get_int_for_key(KEY_COINS_SPAWNED_TODAY);
    }

    static increment_coins_spawned_today() {
        DataStore.set_key_int(KEY_COINS_SPAWNED_TODAY, DailyLoginPrizeManager.coins_spawned_today() + 1);
    }

    static conditional_do_coin_level() {
        const som = DailyLoginPrizeManager.coins_spawned_today() + 2;
        return int_random(0, som) === 0;
    }
}
