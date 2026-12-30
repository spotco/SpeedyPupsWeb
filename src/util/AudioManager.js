import { CCDirector, clampf } from '../cocos/index.js';
import { Common, SIG } from './Common.js';

export const BGM_GROUP_WORLD1 = 0;
export const BGM_GROUP_LAB = 1;
export const BGM_GROUP_MENU = 2;
export const BGM_GROUP_BOSS1 = 3;
export const BGM_GROUP_JINGLE = 4;
export const BGM_GROUP_WORLD2 = 5;
export const BGM_GROUP_WORLD3 = 6;
export const BGM_GROUP_CAPEGAME = 7;
export const BGM_GROUP_INTRO = 8;

export const BGM_GROUP = {
    WORLD1: BGM_GROUP_WORLD1,
    LAB: BGM_GROUP_LAB,
    MENU: BGM_GROUP_MENU,
    BOSS1: BGM_GROUP_BOSS1,
    JINGLE: BGM_GROUP_JINGLE,
    WORLD2: BGM_GROUP_WORLD2,
    WORLD3: BGM_GROUP_WORLD3,
    CAPEGAME: BGM_GROUP_CAPEGAME,
    INTRO: BGM_GROUP_INTRO
};

// bgm_1
export const BGMUSIC_MENU1 = 'menu1.mp3';
export const BGMUSIC_BOSS1 = 'boss1.mp3';
export const BGMUSIC_LAB1 = 'lab1.mp3';
export const BGMUSIC_JINGLE = 'jingle.mp3';
export const BGMUSIC_CAPEGAMELOOP = 'capegameloop.mp3';
export const BGMUSIC_INTRO = 'intro.mp3';

export const BGMUSIC_GAMELOOP1 = 'gameloop1.mp3';
export const BGMUSIC_GAMELOOP2 = 'gameloop2.mp3';
export const BGMUSIC_GAMELOOP3 = 'gameloop3.mp3';

// bgm_2
export const BGMUSIC_GAMELOOP1_NIGHT = 'gameloop1_night.mp3';
export const BGMUSIC_GAMELOOP2_NIGHT = 'gameloop2_night.mp3';
export const BGMUSIC_GAMELOOP3_NIGHT = 'gameloop3_night.mp3';

export const BGMUSIC_INVINCIBLE = 'invincible.mp3';

// SFX
export const SFX_BONE = 'sfx_bone_1.wav';
export const SFX_BONE_2 = 'sfx_bone_2.wav';
export const SFX_BONE_3 = 'sfx_bone_3.wav';
export const SFX_BONE_4 = 'sfx_bone_4.wav';

export const SFX_EXPLOSION = 'sfx_explosion.wav';
export const SFX_HIT = 'sfx_hit.wav';
export const SFX_JUMP = 'sfx_jump.wav';
export const SFX_SPIN = 'sfx_spin.wav';
export const SFX_SPLASH = 'sfx_splash.wav';
export const SFX_BIRD_FLY = 'sfx_bird_fly.wav';
export const SFX_ROCKBREAK = 'sfx_rockbreak.wav';
export const SFX_ELECTRIC = 'sfx_electric.wav';
export const SFX_JUMPPAD = 'sfx_jumppad.wav';
export const SFX_ROCKET_SPIN = 'sfx_rocket_spin.wav';
export const SFX_SPEEDUP = 'sfx_speedup.wav';
export const SFX_BOP = 'sfx_bop.wav';
export const SFX_CHECKPOINT = 'sfx_checkpoint.wav';
export const SFX_SWING = 'sfx_swing.wav';
export const SFX_POWERUP = 'sfx_powerup.wav';
export const SFX_POWERDOWN = 'sfx_powerdown.wav';
export const SFX_1UP = 'sfx_1up.wav';
export const SFX_BIG_EXPLOSION = 'sfx_big_explosion.wav';
export const SFX_FAIL = 'sfx_fail.wav';

export const SFX_WHIMPER = 'sfx_whimper.wav';
export const SFX_ROCKET_LAUNCH = 'sfx_rocket_launch.wav';
export const SFX_GOAL = 'sfx_goal.wav';
export const SFX_ROCKET = 'sfx_rocket.wav';
export const SFX_SPIKEBREAK = 'sfx_spikebreak.wav';
export const SFX_BUY = 'sfx_buy.wav';

export const SFX_BARK_LOW = 'bark_low.wav';
export const SFX_BARK_MID = 'bark_mid.wav';
export const SFX_BARK_HIGH = 'bark_high.wav';

export const SFX_READY = 'sfx_ready.wav';
export const SFX_GO = 'sfx_go.wav';

export const SFX_BOSS_ENTER = 'sfx_boss_enter.wav';
export const SFX_COPTER_FLYBY = 'sfx_copter_flyby.wav';

export const SFX_MENU_UP = 'sfx_menu_up.wav';
export const SFX_MENU_DOWN = 'sfx_menu_down.wav';

export const SFX_FANFARE_WIN = 'sfx_fanfare_win.wav';
export const SFX_FANFARE_LOSE = 'sfx_fanfare_lose.wav';

export const SFX_INTRO_NIGHT = 'sfx_intro_night.wav';
export const SFX_INTRO_SNORE = 'sfx_intro_snore.wav';
export const SFX_INTRO_SURPRISE = 'sfx_intro_surprise.wav';

export const SFX_CAT_LAUGH = 'sfx_cat_laugh.wav';
export const SFX_CAT_HIT = 'sfx_cat_hit.wav';
export const SFX_CAPE_UP = 'sfx_cape_up.wav';
export const SFX_HOMING_BEEP = 'sfx_homing_beep.wav';
export const SFX_THUNDER = 'sfx_thunder.wav';
export const SFX_FIREWORKS = 'sfx_fireworks.wav';

export const SFX_CHEER = 'sfx_cheer.wav';

const ALL_SFX = [
    SFX_BONE, SFX_BONE_2, SFX_BONE_3, SFX_BONE_4,
    SFX_EXPLOSION, SFX_HIT, SFX_JUMP, SFX_SPIN, SFX_SPLASH,
    SFX_BIRD_FLY, SFX_ROCKBREAK, SFX_ELECTRIC, SFX_JUMPPAD,
    SFX_ROCKET_SPIN, SFX_SPEEDUP, SFX_BOP, SFX_CHECKPOINT,
    SFX_SWING, SFX_POWERUP, SFX_POWERDOWN, SFX_WHIMPER,
    SFX_ROCKET_LAUNCH, SFX_GOAL, SFX_ROCKET, SFX_SPIKEBREAK,
    SFX_BUY, SFX_1UP, SFX_BIG_EXPLOSION, SFX_FAIL,
    SFX_BARK_LOW, SFX_BARK_MID, SFX_BARK_HIGH,
    SFX_READY, SFX_GO,
    SFX_BOSS_ENTER, SFX_COPTER_FLYBY,
    SFX_MENU_DOWN, SFX_MENU_UP,
    SFX_FANFARE_WIN, SFX_FANFARE_LOSE,
    SFX_INTRO_NIGHT, SFX_INTRO_SNORE, SFX_INTRO_SURPRISE,
    SFX_CAT_LAUGH, SFX_CAT_HIT, SFX_CAPE_UP, SFX_HOMING_BEEP,
    SFX_THUNDER, SFX_FIREWORKS, SFX_CHEER
];

const BGM_GROUPS = {
    [BGM_GROUP_WORLD1]: [BGMUSIC_GAMELOOP1, BGMUSIC_GAMELOOP1_NIGHT],
    [BGM_GROUP_LAB]: [BGMUSIC_LAB1],
    [BGM_GROUP_MENU]: [BGMUSIC_MENU1],
    [BGM_GROUP_BOSS1]: [BGMUSIC_BOSS1],
    [BGM_GROUP_JINGLE]: [BGMUSIC_JINGLE],
    [BGM_GROUP_WORLD2]: [BGMUSIC_GAMELOOP2, BGMUSIC_GAMELOOP2_NIGHT],
    [BGM_GROUP_WORLD3]: [BGMUSIC_GAMELOOP3, BGMUSIC_GAMELOOP3_NIGHT],
    [BGM_GROUP_CAPEGAME]: [BGMUSIC_CAPEGAMELOOP],
    [BGM_GROUP_INTRO]: [BGMUSIC_INTRO]
};

const SFX_BASE_PATH = 'assets/sfx/';
const MUSIC_BASE_PATH = 'assets/music/';
const MAX_POLYPHONY = 4;

// BGTimeManagerMode constants (mirrors BGTimeManager.h)
const BG_MODE_NIGHT = 1;
const BG_MODE_DAY_TO_NIGHT = 2;

let _audioCtx = null;
let _unlocked = false;
let _unlockListenersAttached = false;

let _playsfx = true;
let _playbgm = true;

let _curgroup = -1;
let _prevgroup = BGM_GROUP_MENU;

let _bgm1 = null;
let _bgm2 = null;
let _bgmInvincible = null;

let _bgm1Gain = 1;
let _bgm2Gain = 0;
let _bgm1GainTar = 1;
let _bgm2GainTar = 0;

let _muteMusicCt = 0;
let _stoBgm1Gain = 1;
let _stoBgm2Gain = 0;

let _playInvincible = 0;
let _invStartBgm1Gain = 1;
let _invStartBgm2Gain = 0;

let _pendingBgmAction = null;

const _sfxRawBuffers = new Map();
const _sfxDecodedBuffers = new Map();
const _sfxDecodingPromises = new Map();
const _sfxActiveCounts = new Map();

let _queuedCallbacks = [];
let _updateAccum = 0;
let _updateScheduled = false;
let _fallbackTimer = null;

let _bgTimeGetter = null;

function _ensureAudioContext() {
    if (_audioCtx) return _audioCtx;
    if (typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
        _audioCtx = new Ctx();
        if (_audioCtx.state === 'running') {
            _unlocked = true;
        }
    } catch (_) {
        _audioCtx = null;
    }
    return _audioCtx;
}

function _safeSetVolume(audioEl, vol) {
    if (!audioEl) return;
    try {
        audioEl.volume = clampf(vol, 0, 1);
    } catch (_) {
        // Ignore in restricted environments
    }
}

function _safePlayAudio(audioEl) {
    if (!audioEl) return;
    try {
        const p = audioEl.play();
        if (p && typeof p.catch === 'function') {
            p.catch(() => {
                // Autoplay blocked before gesture; will start on unlock
            });
        }
    } catch (_) {
        // Ignore autoplay errors
    }
}

function _safeStopAudio(audioEl) {
    if (!audioEl) return;
    try {
        audioEl.pause();
        audioEl.currentTime = 0;
    } catch (_) {
        // Ignore
    }
}

function _createMusicElement(filename) {
    if (typeof Audio === 'undefined') return null;
    try {
        const el = new Audio(MUSIC_BASE_PATH + filename);
        el.loop = true;
        el.preload = 'auto';
        return el;
    } catch (_) {
        return null;
    }
}

function _attachUnlockListeners() {
    if (_unlockListenersAttached || typeof window === 'undefined') return;
    _unlockListenersAttached = true;

    const unlock = () => {
        _unlocked = true;
        const ctx = _ensureAudioContext();
        if (ctx && ctx.state === 'suspended') {
            try {
                ctx.resume().catch(() => {});
            } catch (_) {}
        }

        if (_pendingBgmAction) {
            const action = _pendingBgmAction;
            _pendingBgmAction = null;
            action();
        } else if (_playbgm) {
            if (_bgm1 && _bgm1.paused) _safePlayAudio(_bgm1);
            if (_bgm2 && _bgm2.paused) _safePlayAudio(_bgm2);
            if (_playInvincible > 0 && _bgmInvincible && _bgmInvincible.paused) {
                _safePlayAudio(_bgmInvincible);
            }
        }

        window.removeEventListener('pointerdown', unlock, true);
        window.removeEventListener('touchstart', unlock, true);
        window.removeEventListener('mousedown', unlock, true);
        window.removeEventListener('keydown', unlock, true);
    };

    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('touchstart', unlock, true);
    window.addEventListener('mousedown', unlock, true);
    window.addEventListener('keydown', unlock, true);
}

async function _fetchSfxRaw(filename) {
    if (_sfxRawBuffers.has(filename)) {
        return _sfxRawBuffers.get(filename);
    }
    try {
        const resp = await fetch(SFX_BASE_PATH + filename);
        if (!resp.ok) return null;
        const buf = await resp.arrayBuffer();
        _sfxRawBuffers.set(filename, buf);
        return buf;
    } catch (_) {
        return null;
    }
}

async function _getDecodedSfx(filename) {
    if (_sfxDecodedBuffers.has(filename)) {
        return _sfxDecodedBuffers.get(filename);
    }
    if (_sfxDecodingPromises.has(filename)) {
        return _sfxDecodingPromises.get(filename);
    }

    const promise = (async () => {
        const ctx = _ensureAudioContext();
        if (!ctx) return null;
        const raw = await _fetchSfxRaw(filename);
        if (!raw) return null;
        try {
            const copy = raw.slice(0);
            const decoded = await ctx.decodeAudioData(copy);
            _sfxDecodedBuffers.set(filename, decoded);
            return decoded;
        } catch (_) {
            return null;
        } finally {
            _sfxDecodingPromises.delete(filename);
        }
    })();

    _sfxDecodingPromises.set(filename, promise);
    return promise;
}

function _playDecodedBuffer(filename, buffer) {
    if (!_playsfx || !buffer) return 0;
    const ctx = _ensureAudioContext();
    if (!ctx) return 0;
    if (ctx.state === 'suspended') {
        try {
            ctx.resume().catch(() => {});
        } catch (_) {}
    }

    const active = _sfxActiveCounts.get(filename) || 0;
    if (active >= MAX_POLYPHONY) {
        return buffer.duration || 0;
    }

    try {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        _sfxActiveCounts.set(filename, active + 1);
        source.onended = () => {
            const cur = _sfxActiveCounts.get(filename) || 1;
            _sfxActiveCounts.set(filename, Math.max(0, cur - 1));
        };
        source.start(0);
        return buffer.duration || 0;
    } catch (_) {
        return 0;
    }
}

export class AudioManager {
    static set_bg_time_getter(fn) {
        _bgTimeGetter = fn;
    }

    static async begin_load(onProgress = null) {
        _attachUnlockListeners();
        _ensureAudioContext();

        const total = ALL_SFX.length;
        let loaded = 0;
        const concurrency = 8;
        let cursor = 0;

        const worker = async () => {
            while (cursor < total) {
                const idx = cursor++;
                const file = ALL_SFX[idx];
                await _fetchSfxRaw(file);
                if (_audioCtx) {
                    await _getDecodedSfx(file);
                }
                loaded++;
                if (typeof onProgress === 'function') {
                    onProgress(loaded, total, file);
                }
            }
        };

        const workers = [];
        for (let i = 0; i < Math.min(concurrency, total); i++) {
            workers.push(worker());
        }
        await Promise.all(workers);

        if (!_bgmInvincible) {
            _bgmInvincible = _createMusicElement(BGMUSIC_INVINCIBLE);
        }
    }

    static schedule_update() {
        _attachUnlockListeners();
        if (_updateScheduled) return;
        _updateScheduled = true;

        try {
            const dir = CCDirector.sharedDirector();
            if (dir && dir.scheduler && typeof dir.scheduler.schedule === 'function') {
                dir.scheduler.schedule((dt) => AudioManager.update(dt), AudioManager, 0.2, false);
                return;
            }
            if (dir && typeof dir.addUpdateCallback === 'function') {
                dir.addUpdateCallback((dt) => AudioManager.update(dt));
                return;
            }
        } catch (_) {
            // Fall through to interval timer
        }

        if (typeof window !== 'undefined' && !_fallbackTimer) {
            _fallbackTimer = window.setInterval(() => {
                AudioManager.update(0.2);
            }, 200);
        }
    }

    static set_play_bgm(t) {
        _playbgm = Boolean(t);
        if (!_playbgm) {
            AudioManager.stop_bgm();
        } else if (_curgroup !== -1) {
            const grp = _curgroup;
            _curgroup = -1;
            AudioManager.playbgm_imm(grp);
        }
    }

    static stop_bgm() {
        _safeStopAudio(_bgm1);
        _safeStopAudio(_bgm2);
        _safeStopAudio(_bgmInvincible);
    }

    static bgm_stop() {
        _curgroup = -1;
        _pendingBgmAction = null;
        _playInvincible = 0;
        AudioManager.stop_bgm();
    }

    static set_play_sfx(t) {
        _playsfx = Boolean(t);
    }

    static get_play_bgm() {
        return _playbgm;
    }

    static get_play_sfx() {
        return _playsfx;
    }

    static get_cur_group() {
        return _curgroup;
    }

    static playbgm_imm(tar) {
        _attachUnlockListeners();
        AudioManager.todos_remove_all();
        _curgroup = tar;

        if (!_playbgm) {
            AudioManager.stop_bgm();
            return;
        }

        _safeStopAudio(_bgm1);
        _safeStopAudio(_bgm2);

        _bgm1GainTar = 1;
        _bgm2GainTar = 0;

        if (_playInvincible <= 0) {
            _bgm1Gain = _bgm1GainTar;
            _bgm2Gain = _bgm2GainTar;
        } else {
            _bgm1Gain = 0;
            _bgm2Gain = 0;
        }

        const tracks = BGM_GROUPS[tar];
        if (!tracks || tracks.length === 0) {
            _bgm1 = null;
            _bgm2 = null;
            return;
        }

        _bgm1 = _createMusicElement(tracks[0]);
        _bgm2 = tracks.length >= 2 ? _createMusicElement(tracks[1]) : null;

        _safeSetVolume(_bgm1, _bgm1Gain);
        _safeSetVolume(_bgm2, _bgm2Gain);

        const startTracks = () => {
            if (!_playbgm) return;
            _safeSetVolume(_bgm1, _bgm1Gain);
            _safeSetVolume(_bgm2, _bgm2Gain);
            if (_bgm1) _safePlayAudio(_bgm1);
            if (_bgm2) _safePlayAudio(_bgm2);
        };

        if (_unlocked) {
            startTracks();
        } else {
            _pendingBgmAction = startTracks;
            startTracks();
        }
    }

    static playbgm_file(file) {
        _attachUnlockListeners();
        AudioManager.todos_remove_all();
        _curgroup = -1;

        if (!_playbgm) {
            AudioManager.stop_bgm();
            return;
        }

        _safeStopAudio(_bgm1);
        _safeStopAudio(_bgm2);
        _safeStopAudio(_bgmInvincible);

        _bgm1GainTar = 1;
        _bgm2GainTar = 0;
        _bgm1Gain = 1;
        _bgm2Gain = 0;
        _playInvincible = 0;

        _bgm1 = _createMusicElement(file);
        _bgm2 = null;
        _safeSetVolume(_bgm1, 1);

        const startFile = () => {
            if (!_playbgm) return;
            if (_bgm1) _safePlayAudio(_bgm1);
        };

        if (_unlocked) {
            startFile();
        } else {
            _pendingBgmAction = startFile;
            startFile();
        }
    }

    static transition_mode1() {
        const val = BGM_GROUPS[_curgroup];
        if (val && val.length >= 1) {
            _bgm1GainTar = 1;
            _bgm2GainTar = 0;
        }
    }

    static transition_mode2() {
        const val = BGM_GROUPS[_curgroup];
        if (val && val.length >= 2) {
            _bgm1GainTar = 0;
            _bgm2GainTar = 1;
        }
    }

    static playsfx(tar) {
        if (!_playsfx || !tar) return;
        _attachUnlockListeners();
        const decoded = _sfxDecodedBuffers.get(tar);
        if (decoded) {
            _playDecodedBuffer(tar, decoded);
            return;
        }
        _getDecodedSfx(tar).then((buf) => {
            if (buf && _playsfx) {
                _playDecodedBuffer(tar, buf);
            }
        });
    }

    static playsfx_after_do(tar, cb) {
        AudioManager.playsfx(tar);
        const decoded = _sfxDecodedBuffers.get(tar);
        const duration = decoded && decoded.duration ? decoded.duration : 0.6;
        if (cb) {
            _queuedCallbacks.push({ remaining: duration, callback: cb });
        }
    }

    static playsfx_after(tar, cb) {
        AudioManager.playsfx_after_do(tar, cb);
    }

    static mute_music_for(ct) {
        _muteMusicCt = ct;
        _stoBgm1Gain = _bgm1Gain;
        _stoBgm2Gain = _bgm2Gain;
    }

    static play_invincible_for(t) {
        if (!_playbgm) return;
        const prev = _playInvincible;
        _playInvincible = t;
        _invStartBgm1Gain = _bgm1Gain;
        _invStartBgm2Gain = _bgm2Gain;
        if (prev <= 0) {
            _bgm1Gain = 0;
            _bgm2Gain = 0;
            _safeSetVolume(_bgm1, 0);
            _safeSetVolume(_bgm2, 0);
            if (!_bgmInvincible) {
                _bgmInvincible = _createMusicElement(BGMUSIC_INVINCIBLE);
            }
            _safeSetVolume(_bgmInvincible, 1);
            _safePlayAudio(_bgmInvincible);
        }
    }

    static update(dt = 0.2) {
        // Process queued SFX completion callbacks smoothly on every frame/tick
        if (_queuedCallbacks.length > 0) {
            const toRun = [];
            const remaining = [];
            for (let i = 0; i < _queuedCallbacks.length; i++) {
                const item = _queuedCallbacks[i];
                item.remaining -= dt;
                if (item.remaining <= 0) {
                    toRun.push(item.callback);
                } else {
                    remaining.push(item);
                }
            }
            _queuedCallbacks = remaining;
            for (let i = 0; i < toRun.length; i++) {
                Common.run_callback(toRun[i]);
            }
        }

        // Original AudioManager steps gain / counters at 0.2s ticks
        _updateAccum += dt;
        if (_updateAccum < 0.19) return;
        const steps = Math.min(5, Math.floor(_updateAccum / 0.2));
        _updateAccum -= steps * 0.2;

        for (let s = 0; s < steps; s++) {
            AudioManager._stepTick();
        }
    }

    static _stepTick() {
        // Keep dual-track day/night BGM synchronized
        if (_bgm1 && _bgm2 && !_bgm1.paused && !_bgm2.paused) {
            try {
                if (
                    Number.isFinite(_bgm1.currentTime) &&
                    Number.isFinite(_bgm2.currentTime) &&
                    Math.abs(_bgm2.currentTime - _bgm1.currentTime) > 0.12
                ) {
                    _bgm2.currentTime = _bgm1.currentTime;
                }
            } catch (_) {}
        }

        if (_muteMusicCt > 0) {
            _muteMusicCt--;
            if (_muteMusicCt > 0) {
                _bgm1Gain = 0;
                _bgm2Gain = 0;
            } else {
                _bgm1Gain = _stoBgm1Gain;
                _bgm2Gain = _stoBgm2Gain;
            }
            _safeSetVolume(_bgm1, _playbgm ? _bgm1Gain : 0);
            _safeSetVolume(_bgm2, _playbgm ? _bgm2Gain : 0);
        }

        if (_playInvincible > 0) {
            _playInvincible--;
            if (_playInvincible <= 0) {
                _safeStopAudio(_bgmInvincible);
                _bgm1Gain = _invStartBgm1Gain;
                _bgm2Gain = _invStartBgm2Gain;
                _safeSetVolume(_bgm1, _playbgm ? _bgm1Gain : 0);
                _safeSetVolume(_bgm2, _playbgm ? _bgm2Gain : 0);
            } else {
                return;
            }
        }

        if (Math.abs(_bgm1Gain - _bgm1GainTar) >= 0.01) {
            const sign = SIG(_bgm1GainTar - _bgm1Gain);
            _bgm1Gain = clampf(_bgm1Gain + sign * 0.1, 0, 1);
        } else {
            _bgm1Gain = _bgm1GainTar;
        }

        if (Math.abs(_bgm2Gain - _bgm2GainTar) >= 0.01) {
            const sign = SIG(_bgm2GainTar - _bgm2Gain);
            _bgm2Gain = clampf(_bgm2Gain + sign * 0.1, 0, 1);
        } else {
            _bgm2Gain = _bgm2GainTar;
        }

        _safeSetVolume(_bgm1, _playbgm ? _bgm1Gain : 0);
        _safeSetVolume(_bgm2, _playbgm ? _bgm2Gain : 0);
    }

    static play_jingle() {
        AudioManager.playbgm_imm(BGM_GROUP_JINGLE);
    }

    static todos_remove_all() {
        _queuedCallbacks.length = 0;
    }

    static sto_prev_group() {
        _prevgroup = AudioManager.get_cur_group();
    }

    static play_prev_group() {
        AudioManager.playbgm_imm(_prevgroup);
        if (_bgTimeGetter) {
            const t = _bgTimeGetter();
            if (t === BG_MODE_NIGHT || t === BG_MODE_DAY_TO_NIGHT) {
                AudioManager.transition_mode2();
            }
        }
    }
}
