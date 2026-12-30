export const SPEEDYPUPS_AD_FREE = 'speedypups_ccv2_adfree2';
export const SPEEDYPUPS_10_COINS = 'speedypups_ccv2_10_coins';

export class AdColony_integration {
    static preload() {}
    static is_ads_loaded() {
        return false;
    }
    static show_ad_onbegin(onbegin, onfinish) {
        if (typeof onbegin === 'function') onbegin();
        if (typeof onfinish === 'function') onfinish();
    }
}

export class IAPObject {
    constructor(identifier = '', name = '', desc = '', price = 0) {
        this.identifier = identifier;
        this.name = name;
        this.desc = desc;
        this.price = price;
        this.product = null;
    }
}

export class SpeedyPupsIAP {
    static preload() {}
    static get_all_requested_iaps() {
        return new Set([SPEEDYPUPS_AD_FREE, SPEEDYPUPS_10_COINS]);
    }
    static get_all_loaded_iaps() {
        return [];
    }
    static product_for_key(_key) {
        return null;
    }
    static content_for_key(_key) {}
    static buy_product(_product) {}
    static restore_purchases() {}
}

export class FBShare {
    static fb_log() {}
    static share() {}
}

export class TWTShare {
    static share() {}
}

export const TrackingEvt_Login = 0;
export const TrackingEvt_PlayFreeRun = 1;
export const TrackingEvt_PlayChallenge = 2;
export const TrackingEvt_ChallengeComplete = 3;
export const TrackingEvt_GameEnd = 4;
export const TrackingEvt_ShopBuy = 5;
export const TrackingEvt_SpinWheel = 6;
export const TrackingEvt_Reset = 7;

export const TrackingEvt = {
    Login: TrackingEvt_Login,
    PlayFreeRun: TrackingEvt_PlayFreeRun,
    PlayChallenge: TrackingEvt_PlayChallenge,
    ChallengeComplete: TrackingEvt_ChallengeComplete,
    GameEnd: TrackingEvt_GameEnd,
    ShopBuy: TrackingEvt_ShopBuy,
    SpinWheel: TrackingEvt_SpinWheel,
    Reset: TrackingEvt_Reset
};

export class TrackingUtil {
    static track_evt(_type, _v1 = '', _v2 = '', _v3 = '') {}
}

class _iRateInstance {
    constructor() {
        this.daysUntilPrompt = 2;
        this.usesUntilPrompt = 5;
    }
    shouldPromptForRating() {
        return false;
    }
    promptForRating() {}
    promptIfNetworkAvailable() {}
    openRatingsPageInAppStore() {}
    logEvent(_deferPrompt = false) {}
}

const _iRateSingleton = new _iRateInstance();

export class iRate {
    static sharedInstance() {
        return _iRateSingleton;
    }
}

export const WebRequestStatus_OK = 0;
export const WebRequestStatus_FAIL = 1;

export class WebRequest {
    static request_to(_url, callback = null) {
        if (typeof callback === 'function') {
            callback('', WebRequestStatus_FAIL);
        }
    }
    static post_request_to(_url, _vals, callback = null) {
        if (typeof callback === 'function') {
            callback('', WebRequestStatus_FAIL);
        }
    }
}
