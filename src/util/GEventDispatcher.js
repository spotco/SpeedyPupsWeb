import { CGPointZero } from '../cocos/index.js';

export const GEventType_CHECKPOINT = 0;
export const GEventType_PAUSE = 1;
export const GEventType_UNPAUSE = 2;
export const GEventType_QUIT = 3;
export const GEventType_UIANIM_TICK = 4;

export const GEventType_GAME_TICK = 5;
export const GEventType_COLLECT_BONE = 6;
export const GEventType_PLAYER_DIE = 7;
export const GEventType_ASK_CONTINUE = 8;
export const GEventType_PLAYAGAIN_AUTOLEVEL = 9;

export const GEventType_DASH = 10;
export const GEventType_JUMP = 11;
export const GEventType_END_TUTORIAL = 12;
export const GEventType_DAY_NIGHT_UPDATE = 13;

export const GEventType_SHOW_ENEMYAPPROACH_WARNING = 14;
export const GEventType_ENTER_LABAREA = 15;
export const GEventType_START_INTIAL_ANIM = 16;
export const GEventType_START_INITIAL_ANIM = 16;
export const GEVentType_PICKUP_ITEM = 17;
export const GEventType_PICKUP_ITEM = 17;

export const GEventType_ITEM_DURATION_PCT = 18;
export const GEventType_CONTINUE_GAME = 19;
export const GEventType_GET_TREAT = 20;
export const GEventType_GET_COIN = 21;
export const GEventType_FGITEM_SHOW = 22;
export const GEventType_TUTORIAL_MESSAGE = 23;

export const GEventType_FREERUN_PROGRESS = 24;
export const GEventType_CHALLENGE = 25;
export const GEventType_CHALLENGE_COMPLETE = 26;
export const GEventType_LOAD_CHALLENGE_COMPLETE_MENU = 27;
export const GEventType_RETRY_WITH_CALLBACK = 28;

export const GEventType_BOSS1_ACTIVATE = 29;
export const GEventType_BOSS1_TICK = 30;
export const GEventType_BOSS1_DEFEATED = 31;

export const GEventType_BOSS2_ACTIVATE = 32;
export const GEventType_BOSS2_DEFEATED = 33;

export const GEventType_BOSS3_ACTIVATE = 34;
export const GEventType_BOSS3_DEFEATED = 35;
export const GEventType_BOSS3_CREDITS_END = 36;

export const GEventType_MENU_TICK = 37;
export const GEventType_MENU_MAKERUNPARTICLE = 38;

export const GEventType_MENU_SCROLLBGUP_PCT = 39;
export const GEventType_MENU_PLAY_AUTOLEVEL_MODE = 40;
export const GEventType_MENU_PLAY_TESTLEVEL_MODE = 41;
export const GEventType_MENU_PLAY_CHALLENGELEVEL_MODE = 42;
export const GEventType_SELECTED_CHALLENGELEVEL = 43;

export const GEventType_MENU_GOTO_PAGE = 44;
export const GEventType_MENU_INVENTORY = 45;
export const GeventType_MENU_UPDATE_INVENTORY = 46;
export const GEventType_MENU_UPDATE_INVENTORY = 46;
export const GEVentType_MENU_CLOSE_INVENTORY = 47;
export const GEventType_MENU_CLOSE_INVENTORY = 47;
export const GEventType_CHANGE_CURRENT_DOG = 48;

export const GEventType_BEGIN_CAPE_GAME = 49;
export const GEventType_BEGIN_BOSS_CAPE_GAME = 50;

export const GEventType_COMBO_DISP_ANIM = 51;

export const GEventType_MENU_POPUP = 52;

export const GEventType_IAP_BUY = 53;
export const GEventType_IAP_FAIL = 54;
export const GEventType_IAP_SUCCESS = 55;

export const GEventType_OPEN_IAP_TAB_AND_BUY_ADFREE = 56;

export const GEventType_FILLERPROGRESS = 57;

export const GEventType = {
    CHECKPOINT: GEventType_CHECKPOINT,
    PAUSE: GEventType_PAUSE,
    UNPAUSE: GEventType_UNPAUSE,
    QUIT: GEventType_QUIT,
    UIANIM_TICK: GEventType_UIANIM_TICK,
    GAME_TICK: GEventType_GAME_TICK,
    COLLECT_BONE: GEventType_COLLECT_BONE,
    PLAYER_DIE: GEventType_PLAYER_DIE,
    ASK_CONTINUE: GEventType_ASK_CONTINUE,
    PLAYAGAIN_AUTOLEVEL: GEventType_PLAYAGAIN_AUTOLEVEL,
    DASH: GEventType_DASH,
    JUMP: GEventType_JUMP,
    END_TUTORIAL: GEventType_END_TUTORIAL,
    DAY_NIGHT_UPDATE: GEventType_DAY_NIGHT_UPDATE,
    SHOW_ENEMYAPPROACH_WARNING: GEventType_SHOW_ENEMYAPPROACH_WARNING,
    ENTER_LABAREA: GEventType_ENTER_LABAREA,
    START_INTIAL_ANIM: GEventType_START_INTIAL_ANIM,
    PICKUP_ITEM: GEVentType_PICKUP_ITEM,
    ITEM_DURATION_PCT: GEventType_ITEM_DURATION_PCT,
    CONTINUE_GAME: GEventType_CONTINUE_GAME,
    GET_TREAT: GEventType_GET_TREAT,
    GET_COIN: GEventType_GET_COIN,
    FGITEM_SHOW: GEventType_FGITEM_SHOW,
    TUTORIAL_MESSAGE: GEventType_TUTORIAL_MESSAGE,
    FREERUN_PROGRESS: GEventType_FREERUN_PROGRESS,
    CHALLENGE: GEventType_CHALLENGE,
    CHALLENGE_COMPLETE: GEventType_CHALLENGE_COMPLETE,
    LOAD_CHALLENGE_COMPLETE_MENU: GEventType_LOAD_CHALLENGE_COMPLETE_MENU,
    RETRY_WITH_CALLBACK: GEventType_RETRY_WITH_CALLBACK,
    BOSS1_ACTIVATE: GEventType_BOSS1_ACTIVATE,
    BOSS1_TICK: GEventType_BOSS1_TICK,
    BOSS1_DEFEATED: GEventType_BOSS1_DEFEATED,
    BOSS2_ACTIVATE: GEventType_BOSS2_ACTIVATE,
    BOSS2_DEFEATED: GEventType_BOSS2_DEFEATED,
    BOSS3_ACTIVATE: GEventType_BOSS3_ACTIVATE,
    BOSS3_DEFEATED: GEventType_BOSS3_DEFEATED,
    BOSS3_CREDITS_END: GEventType_BOSS3_CREDITS_END,
    MENU_TICK: GEventType_MENU_TICK,
    MENU_MAKERUNPARTICLE: GEventType_MENU_MAKERUNPARTICLE,
    MENU_SCROLLBGUP_PCT: GEventType_MENU_SCROLLBGUP_PCT,
    MENU_PLAY_AUTOLEVEL_MODE: GEventType_MENU_PLAY_AUTOLEVEL_MODE,
    MENU_PLAY_TESTLEVEL_MODE: GEventType_MENU_PLAY_TESTLEVEL_MODE,
    MENU_PLAY_CHALLENGELEVEL_MODE: GEventType_MENU_PLAY_CHALLENGELEVEL_MODE,
    SELECTED_CHALLENGELEVEL: GEventType_SELECTED_CHALLENGELEVEL,
    MENU_GOTO_PAGE: GEventType_MENU_GOTO_PAGE,
    MENU_INVENTORY: GEventType_MENU_INVENTORY,
    MENU_UPDATE_INVENTORY: GeventType_MENU_UPDATE_INVENTORY,
    MENU_CLOSE_INVENTORY: GEVentType_MENU_CLOSE_INVENTORY,
    CHANGE_CURRENT_DOG: GEventType_CHANGE_CURRENT_DOG,
    BEGIN_CAPE_GAME: GEventType_BEGIN_CAPE_GAME,
    BEGIN_BOSS_CAPE_GAME: GEventType_BEGIN_BOSS_CAPE_GAME,
    COMBO_DISP_ANIM: GEventType_COMBO_DISP_ANIM,
    MENU_POPUP: GEventType_MENU_POPUP,
    IAP_BUY: GEventType_IAP_BUY,
    IAP_FAIL: GEventType_IAP_FAIL,
    IAP_SUCCESS: GEventType_IAP_SUCCESS,
    OPEN_IAP_TAB_AND_BUY_ADFREE: GEventType_OPEN_IAP_TAB_AND_BUY_ADFREE,
    FILLERPROGRESS: GEventType_FILLERPROGRESS
};

export class GEvent {
    constructor(type = 0) {
        this.type = type;
        this.data = null;
        this.pt = { x: CGPointZero.x, y: CGPointZero.y };
        this.i1 = 0;
        this.i2 = 0;
        this.f1 = 0;
        this.f2 = 0;
    }

    static cons_type(t) {
        return new GEvent(t);
    }

    add_key(k, v) {
        if (!this.data) {
            this.data = new Map();
        }
        this.data.set(k, v);
        return this;
    }

    add_pt(tpt) {
        this.pt = { x: tpt.x, y: tpt.y };
        return this;
    }

    add_i1(ti1, ti2 = 0) {
        this.i1 = ti1;
        this.i2 = ti2;
        return this;
    }

    add_f1(tf1, tf2 = 0) {
        this.f1 = tf1;
        this.f2 = tf2;
        return this;
    }

    get_value(key) {
        if (!this.data) return null;
        return this.data.has(key) ? this.data.get(key) : null;
    }
}

let _listeners = [];
let _eventQueue = [];

export class GEventDispatcher {
    static lazy_alloc() {
        if (!_listeners) _listeners = [];
        if (!_eventQueue) _eventQueue = [];
    }

    static add_listener(tar) {
        GEventDispatcher.lazy_alloc();
        if (tar && !_listeners.includes(tar)) {
            _listeners.push(tar);
        }
    }

    static remove_all_listeners() {
        GEventDispatcher.lazy_alloc();
        _listeners.length = 0;
    }

    static remove_listener(tar) {
        GEventDispatcher.lazy_alloc();
        const idx = _listeners.indexOf(tar);
        if (idx !== -1) {
            _listeners.splice(idx, 1);
        }
    }

    static push_event(e) {
        GEventDispatcher.lazy_alloc();
        _eventQueue.push(e);
    }

    static push_unique_event(e) {
        GEventDispatcher.lazy_alloc();
        for (let i = 0; i < _eventQueue.length; i++) {
            if (_eventQueue[i].type === e.type) {
                return;
            }
        }
        GEventDispatcher.push_event(e);
    }

    static immediate_event(e) {
        GEventDispatcher.lazy_alloc();
        const snapshot = _listeners.slice();
        for (let li = 0; li < snapshot.length; li++) {
            const l = snapshot[li];
            if (l && _listeners.includes(l) && typeof l.dispatch_event === 'function') {
                l.dispatch_event(e);
            }
        }
    }

    static dispatch_events() {
        GEventDispatcher.lazy_alloc();
        if (_eventQueue.length === 0) return;

        for (let ei = 0; ei < _eventQueue.length; ei++) {
            const e = _eventQueue[ei];
            const snapshot = _listeners.slice();
            for (let li = 0; li < snapshot.length; li++) {
                const l = snapshot[li];
                if (l && _listeners.includes(l) && typeof l.dispatch_event === 'function') {
                    l.dispatch_event(e);
                }
            }
        }

        _eventQueue.length = 0;
    }

    static print_queue_events() {
        GEventDispatcher.lazy_alloc();
        const types = _eventQueue.map((e) => e.type).join(' ');
        console.log(`events[${types}]`);
    }

    static remove_all_events() {
        GEventDispatcher.lazy_alloc();
        _eventQueue.length = 0;
    }
}
