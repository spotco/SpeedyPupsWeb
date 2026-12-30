import { CCDirector, clampf } from '../cocos/index.js';
import { Common } from './Common.js';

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

// Fade timing constants (gain units per second)
const BGM_FADE_DURATION = 0.30;         // ~300ms smooth track fade-in / fade-out
const BGM_FADE_RATE = 1 / BGM_FADE_DURATION;
const DAY_NIGHT_FADE_DURATION = 1.8;    // smooth Day <-> Night crossfade
const DAY_NIGHT_FADE_RATE = 1 / DAY_NIGHT_FADE_DURATION;
const SILENT_EPSILON = 0.001;
const TICK_UNIT_SEC = 0.2;              // original AudioManager tick duration for mute/invincible counters

let _audioCtx = null;
let _musicMasterGain = null;
let _sfxMasterGain = null;
let _unlocked = false;
let _unlockListenersAttached = false;
let _visibilityListenersAttached = false;
let _hidden = false;
let _suspendedByVisibility = false;
let _paused = false;

let _playsfx = true;
let _playbgm = true;

let _curgroup = -1;
let _prevgroup = BGM_GROUP_MENU;

// Active Web Audio BGM track wrappers:
// { url, filename, role, source, gainNode, gain, targetGain, fadeRate, playing, stopped }
let _bgm1 = null;
let _bgm2 = null;
let _bgmInvincible = null;
const _fadingOutTracks = [];

let _bgm1GainTar = 1;
let _bgm2GainTar = 0;
let _bgm1FadeRate = BGM_FADE_RATE;
let _bgm2FadeRate = BGM_FADE_RATE;

// Counters stored in original 0.2s tick units (decremented continuously per frame by dt / 0.2)
let _muteMusicCt = 0;
let _playInvincible = 0;

// Generation tokens to invalidate stale async fetch/decode operations on rapid switches
let _bgmGeneration = 0;
let _invGeneration = 0;
let _bgmLoadingGroup = -1;
let _bgmLoadingGen = -1;
let _invLoadingGen = -1;

// Fallback pending BGM spec if AudioContext could not be constructed before first gesture
let _pendingBgmAction = null;

// Caches keyed by filename so each asset is fetched & decoded at most once
const _sfxRawBuffers = new Map();
const _sfxDecodedBuffers = new Map();
const _sfxDecodingPromises = new Map();
const _sfxActiveCounts = new Map();

const _bgmRawBuffers = new Map();
const _bgmDecodedBuffers = new Map();
const _bgmDecodingPromises = new Map();

let _queuedCallbacks = [];
let _updateScheduled = false;
let _rafFallbackId = null;
let _rafLastTime = 0;

let _bgTimeGetter = null;

function _ensureAudioContext() {
    if (_audioCtx) return _audioCtx;
    if (typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
        _audioCtx = new Ctx();
        _musicMasterGain = _audioCtx.createGain();
        _musicMasterGain.gain.value = 1;
        _musicMasterGain.connect(_audioCtx.destination);

        _sfxMasterGain = _audioCtx.createGain();
        _sfxMasterGain.gain.value = 1;
        _sfxMasterGain.connect(_audioCtx.destination);

        if (_audioCtx.state === 'running') {
            _unlocked = true;
        }
    } catch (_) {
        _audioCtx = null;
        _musicMasterGain = null;
        _sfxMasterGain = null;
    }
    return _audioCtx;
}

function _isNightTime() {
    if (typeof _bgTimeGetter !== 'function') return false;
    try {
        const t = _bgTimeGetter();
        return t === BG_MODE_NIGHT || t === BG_MODE_DAY_TO_NIGHT;
    } catch (_) {
        return false;
    }
}

function _applyTrackGain(track, value) {
    if (!track || track.stopped) return;
    const clamped = clampf(value, 0, 1);
    track.gain = clamped;
    if (track.gainNode && _audioCtx) {
        try {
            const now = _audioCtx.currentTime;
            track.gainNode.gain.cancelScheduledValues(now);
            track.gainNode.gain.setValueAtTime(clamped, now);
            track.gainNode.gain.value = clamped;
        } catch (_) {
            try {
                track.gainNode.gain.value = clamped;
            } catch (__) {}
        }
    }
}

function _stopAndDisconnectTrack(track) {
    if (!track || track.stopped) return;
    track.stopped = true;
    track.playing = false;
    track.gain = 0;
    track.targetGain = 0;

    if (track.source) {
        try {
            track.source.onended = null;
        } catch (_) {}
        try {
            track.source.stop(0);
        } catch (_) {}
        try {
            track.source.disconnect();
        } catch (_) {}
        track.source = null;
    }

    if (track.gainNode) {
        try {
            track.gainNode.gain.value = 0;
        } catch (_) {}
        try {
            track.gainNode.disconnect();
        } catch (_) {}
        track.gainNode = null;
    }
}

function _retireTrack(track) {
    if (!track || track.stopped) return;
    if (track.gain <= SILENT_EPSILON) {
        _stopAndDisconnectTrack(track);
        return;
    }
    track.role = 'fadingOut';
    track.targetGain = 0;
    track.fadeRate = BGM_FADE_RATE;
    _fadingOutTracks.push(track);
}

function _retireBgmPair() {
    if (_bgm1) {
        const t1 = _bgm1;
        _bgm1 = null;
        _retireTrack(t1);
    }
    if (_bgm2) {
        const t2 = _bgm2;
        _bgm2 = null;
        _retireTrack(t2);
    }
}

function _retireInvincible() {
    if (_bgmInvincible) {
        const inv = _bgmInvincible;
        _bgmInvincible = null;
        _retireTrack(inv);
    }
}

function _retireAllActive() {
    _retireBgmPair();
    _retireInvincible();
}

function _createStartedTrack(ctx, buffer, filename, role, startTime, initialGain, targetGain, fadeRate) {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gainNode = ctx.createGain();
    const g0 = clampf(initialGain, 0, 1);
    try {
        gainNode.gain.setValueAtTime(g0, startTime);
        gainNode.gain.value = g0;
    } catch (_) {
        gainNode.gain.value = g0;
    }

    source.connect(gainNode);
    gainNode.connect(_musicMasterGain || ctx.destination);

    const track = {
        url: MUSIC_BASE_PATH + filename,
        filename,
        role,
        source,
        gainNode,
        gain: g0,
        targetGain: clampf(targetGain, 0, 1),
        fadeRate: fadeRate || BGM_FADE_RATE,
        playing: true,
        stopped: false
    };

    source.start(startTime);
    return track;
}

function _primeIOSAudio(ctx) {
    if (!ctx) return;
    try {
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ctx.destination);
        src.start(0);
    } catch (_) {}
}

function _attachUnlockListeners() {
    if (_unlockListenersAttached || typeof window === 'undefined') return;
    _unlockListenersAttached = true;

    const events = ['touchstart', 'touchend', 'pointerdown', 'click', 'keydown'];

    const removeAll = () => {
        for (let i = 0; i < events.length; i++) {
            window.removeEventListener(events[i], unlock, true);
        }
    };

    const unlock = () => {
        const ctx = _ensureAudioContext();
        if (!ctx) return;

        const wasSuspended = ctx.state !== 'running';

        _primeIOSAudio(ctx);

        if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
            try {
                // Brief anti-click ramp on music master gain when unlocking suspended audio
                if (_musicMasterGain && wasSuspended) {
                    const now = ctx.currentTime;
                    _musicMasterGain.gain.cancelScheduledValues(now);
                    _musicMasterGain.gain.setValueAtTime(0.001, now);
                    _musicMasterGain.gain.linearRampToValueAtTime(1, now + 0.04);
                }
                const p = ctx.resume();
                if (p && typeof p.then === 'function') {
                    p.then(() => {
                        if (_audioCtx && _audioCtx.state === 'running') {
                            _unlocked = true;
                            removeAll();
                        }
                    }).catch(() => {});
                }
            } catch (_) {}
        }

        if (ctx.state === 'running') {
            _unlocked = true;
            removeAll();
        }

        // Only run fallback pending action if AudioContext was unavailable when playbgm was called
        if (_pendingBgmAction) {
            const pending = _pendingBgmAction;
            _pendingBgmAction = null;
            if (pending.gen === _bgmGeneration) {
                pending.run();
            }
        }
    };

    for (let i = 0; i < events.length; i++) {
        window.addEventListener(events[i], unlock, true);
    }
}

function _attachVisibilityListeners() {
    if (_visibilityListenersAttached || typeof window === 'undefined') return;
    _visibilityListenersAttached = true;

    const suspendForBackground = () => {
        _hidden = true;
        if (_audioCtx && _audioCtx.state === 'running') {
            _suspendedByVisibility = true;
            try {
                const p = _audioCtx.suspend();
                if (p && typeof p.catch === 'function') p.catch(() => {});
            } catch (_) {}
        }
    };

    const resumeFromBackground = () => {
        _hidden = false;
        if (_suspendedByVisibility && _audioCtx) {
            _suspendedByVisibility = false;
            if (_audioCtx.state === 'suspended' || _audioCtx.state === 'interrupted') {
                try {
                    const p = _audioCtx.resume();
                    if (p && typeof p.catch === 'function') p.catch(() => {});
                } catch (_) {}
            }
        }
    };

    if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                suspendForBackground();
            } else {
                resumeFromBackground();
            }
        });
    }

    window.addEventListener('pagehide', suspendForBackground);
    window.addEventListener('pageshow', () => {
        if (typeof document === 'undefined' || !document.hidden) {
            resumeFromBackground();
        }
    });
}

async function _fetchRawBuffer(cache, basePath, filename) {
    if (cache.has(filename)) {
        return cache.get(filename);
    }
    try {
        const resp = await fetch(basePath + filename);
        if (!resp.ok) return null;
        const buf = await resp.arrayBuffer();
        cache.set(filename, buf);
        return buf;
    } catch (_) {
        return null;
    }
}

async function _getDecodedBuffer(rawCache, decodedCache, promiseCache, basePath, filename) {
    if (decodedCache.has(filename)) {
        return decodedCache.get(filename);
    }
    if (promiseCache.has(filename)) {
        return promiseCache.get(filename);
    }

    const promise = (async () => {
        const ctx = _ensureAudioContext();
        if (!ctx) return null;
        const raw = await _fetchRawBuffer(rawCache, basePath, filename);
        if (!raw) return null;
        try {
            const copy = raw.slice(0);
            const decoded = await ctx.decodeAudioData(copy);
            decodedCache.set(filename, decoded);
            return decoded;
        } catch (_) {
            return null;
        } finally {
            promiseCache.delete(filename);
        }
    })();

    promiseCache.set(filename, promise);
    return promise;
}

function _getDecodedSfx(filename) {
    return _getDecodedBuffer(_sfxRawBuffers, _sfxDecodedBuffers, _sfxDecodingPromises, SFX_BASE_PATH, filename);
}

function _getDecodedBgm(filename) {
    return _getDecodedBuffer(_bgmRawBuffers, _bgmDecodedBuffers, _bgmDecodingPromises, MUSIC_BASE_PATH, filename);
}

function _playDecodedSfxBuffer(filename, buffer) {
    if (!_playsfx || !buffer || _hidden) return 0;
    const ctx = _ensureAudioContext();
    if (!ctx) return 0;
    if (ctx.state === 'suspended' && !_suspendedByVisibility && _unlocked) {
        try {
            const p = ctx.resume();
            if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
    }

    const active = _sfxActiveCounts.get(filename) || 0;
    if (active >= MAX_POLYPHONY) {
        return buffer.duration || 0;
    }

    try {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(_sfxMasterGain || ctx.destination);
        _sfxActiveCounts.set(filename, active + 1);
        source.onended = () => {
            const cur = _sfxActiveCounts.get(filename) || 1;
            _sfxActiveCounts.set(filename, Math.max(0, cur - 1));
            try { source.disconnect(); } catch (_) {}
        };
        source.start(0);
        return buffer.duration || 0;
    } catch (_) {
        return 0;
    }
}

function _stepGainToward(current, target, rate, dt) {
    if (Math.abs(target - current) <= SILENT_EPSILON) {
        return target;
    }
    const delta = rate * dt;
    if (target > current) {
        return Math.min(target, current + delta);
    }
    return Math.max(target, current - delta);
}

function _ensureInvinciblePlaying() {
    if (!_playbgm) return;
    if (_bgmInvincible && !_bgmInvincible.stopped) return;
    if (_invLoadingGen === _invGeneration) return;

    const gen = _invGeneration;
    _invLoadingGen = gen;

    const ctx = _ensureAudioContext();
    if (!ctx) return;

    const startInv = (buf) => {
        if (_invLoadingGen === gen) _invLoadingGen = -1;
        if (!buf || gen !== _invGeneration || !_playbgm || _playInvincible <= 0) return;
        const activeCtx = _ensureAudioContext();
        if (!activeCtx) return;
        if (_bgmInvincible && !_bgmInvincible.stopped) return;
        const startTime = activeCtx.currentTime;
        _bgmInvincible = _createStartedTrack(
            activeCtx,
            buf,
            BGMUSIC_INVINCIBLE,
            'invincible',
            startTime,
            0,
            1,
            BGM_FADE_RATE
        );
    };

    const cached = _bgmDecodedBuffers.get(BGMUSIC_INVINCIBLE);
    if (cached) {
        startInv(cached);
    } else {
        _getDecodedBgm(BGMUSIC_INVINCIBLE).then(startInv);
    }
}

function _startBgmTracksForGroup(tar, gen) {
    const tracks = BGM_GROUPS[tar];
    if (!tracks || tracks.length === 0) return;

    const ctx = _ensureAudioContext();
    if (!ctx) {
        _pendingBgmAction = {
            gen,
            run: () => _startBgmTracksForGroup(tar, gen)
        };
        return;
    }

    _bgmLoadingGroup = tar;
    _bgmLoadingGen = gen;

    const startDecoded = (buffers) => {
        if (_bgmLoadingGen === gen) {
            _bgmLoadingGroup = -1;
            _bgmLoadingGen = -1;
        }
        if (gen !== _bgmGeneration || !_playbgm) {
            return;
        }
        const activeCtx = _ensureAudioContext();
        if (!activeCtx) return;

        // Retire any lingering active pair before attaching the newly decoded pair
        _retireBgmPair();

        const buf1 = buffers[0] || null;
        const buf2 = buffers.length >= 2 ? (buffers[1] || null) : null;

        // Exact same currentTime guarantees 0.00ms sample-accurate Day/Night sync
        const startTime = activeCtx.currentTime;
        const effTar1 = _muteMusicCt > 0 || _playInvincible > 0 ? 0 : _bgm1GainTar;
        const effTar2 = _muteMusicCt > 0 || _playInvincible > 0 ? 0 : _bgm2GainTar;

        if (buf1) {
            _bgm1 = _createStartedTrack(
                activeCtx,
                buf1,
                tracks[0],
                'bgm1',
                startTime,
                0,
                effTar1,
                _bgm1FadeRate
            );
        }
        if (buf2) {
            _bgm2 = _createStartedTrack(
                activeCtx,
                buf2,
                tracks[1],
                'bgm2',
                startTime,
                0,
                effTar2,
                _bgm2FadeRate
            );
        }
    };

    const allCached = tracks.every((f) => _bgmDecodedBuffers.has(f));
    if (allCached) {
        startDecoded(tracks.map((f) => _bgmDecodedBuffers.get(f)));
    } else {
        Promise.all(tracks.map((f) => _getDecodedBgm(f))).then(startDecoded);
    }
}

function _startBgmTrackForFile(file, gen) {
    if (!file) return;

    const ctx = _ensureAudioContext();
    if (!ctx) {
        _pendingBgmAction = {
            gen,
            run: () => _startBgmTrackForFile(file, gen)
        };
        return;
    }

    _bgmLoadingGroup = -1;
    _bgmLoadingGen = gen;

    const startDecoded = (buf) => {
        if (_bgmLoadingGen === gen) {
            _bgmLoadingGen = -1;
        }
        if (gen !== _bgmGeneration || !_playbgm || !buf) {
            return;
        }
        const activeCtx = _ensureAudioContext();
        if (!activeCtx) return;

        _retireBgmPair();

        const startTime = activeCtx.currentTime;
        const effTar1 = _muteMusicCt > 0 ? 0 : 1;
        _bgm1 = _createStartedTrack(
            activeCtx,
            buf,
            file,
            'bgm1',
            startTime,
            0,
            effTar1,
            BGM_FADE_RATE
        );
        _bgm2 = null;
    };

    const cached = _bgmDecodedBuffers.get(file);
    if (cached) {
        startDecoded(cached);
    } else {
        _getDecodedBgm(file).then(startDecoded);
    }
}

export class AudioManager {
    static set_bg_time_getter(fn) {
        _bgTimeGetter = fn;
    }

    static set_paused(paused) {
        _paused = Boolean(paused);
    }

    static is_paused() {
        return _paused;
    }

    static async begin_load(onProgress = null) {
        _attachUnlockListeners();
        _attachVisibilityListeners();
        _ensureAudioContext();

        const total = ALL_SFX.length;
        let loaded = 0;
        const concurrency = 8;
        let cursor = 0;

        const worker = async () => {
            while (cursor < total) {
                const idx = cursor++;
                const file = ALL_SFX[idx];
                await _fetchRawBuffer(_sfxRawBuffers, SFX_BASE_PATH, file);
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

        // Non-blocking warm-cache of small invincible track (193 KB) so shield/rocket starts instantly
        _getDecodedBgm(BGMUSIC_INVINCIBLE).catch(() => {});
    }

    static schedule_update() {
        _attachUnlockListeners();
        _attachVisibilityListeners();
        if (_updateScheduled) return;
        _updateScheduled = true;

        try {
            const dir = CCDirector.sharedDirector();
            if (dir && typeof dir.addUpdateCallback === 'function') {
                dir.addUpdateCallback((dt) => AudioManager.update(dt));
                return;
            }
        } catch (_) {}

        // Clean requestAnimationFrame fallback if CCDirector is unavailable
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function' && !_rafFallbackId) {
            _rafLastTime = performance.now();
            const tick = (now) => {
                _rafFallbackId = window.requestAnimationFrame(tick);
                const dt = Math.min(Math.max((now - _rafLastTime) / 1000, 0), 0.05);
                _rafLastTime = now;
                AudioManager.update(dt);
            };
            _rafFallbackId = window.requestAnimationFrame(tick);
        }
    }

    static set_play_bgm(t) {
        const next = Boolean(t);
        if (_playbgm === next) {
            if (!_playbgm) {
                AudioManager.stop_bgm();
            }
            return;
        }
        _playbgm = next;
        if (!_playbgm) {
            AudioManager.stop_bgm();
        } else if (_curgroup !== -1) {
            const grp = _curgroup;
            AudioManager.playbgm_imm(grp);
        }
    }

    static stop_bgm() {
        _bgmGeneration++;
        _invGeneration++;
        _bgmLoadingGroup = -1;
        _bgmLoadingGen = -1;
        _invLoadingGen = -1;
        _pendingBgmAction = null;
        _retireAllActive();
    }

    static bgm_stop() {
        AudioManager.todos_remove_all();
        _curgroup = -1;
        _muteMusicCt = 0;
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
        _attachVisibilityListeners();
        if (!_updateScheduled) AudioManager.schedule_update();

        AudioManager.todos_remove_all();
        _muteMusicCt = 0;

        const tracks = BGM_GROUPS[tar];

        // Same-group guard: if already playing or loading this group, do not destroy/restart from 0
        const hasActiveTrack = Boolean(_bgm1 && !_bgm1.stopped);
        const isLoadingSame = _bgmLoadingGroup === tar && _bgmLoadingGen === _bgmGeneration;
        if (_playbgm && _curgroup === tar && (hasActiveTrack || isLoadingSame)) {
            _bgm1FadeRate = BGM_FADE_RATE;
            _bgm2FadeRate = BGM_FADE_RATE;
            if (_playInvincible > 0) {
                _playInvincible = 0;
                _invGeneration++;
                _invLoadingGen = -1;
                _retireInvincible();
            }
            return;
        }

        _curgroup = tar;
        _playInvincible = 0;
        _invGeneration++;
        _invLoadingGen = -1;
        _bgmGeneration++;
        _bgmLoadingGroup = -1;
        _bgmLoadingGen = -1;
        _pendingBgmAction = null;

        _retireAllActive();

        if (!_playbgm) {
            return;
        }

        if (!tracks || tracks.length === 0) {
            return;
        }

        // Query BGTimeManager immediately for dual-track World 1/2/3 groups (Night-start fix)
        const startNight = tracks.length >= 2 && _isNightTime();
        if (startNight) {
            _bgm1GainTar = 0;
            _bgm2GainTar = 1;
        } else {
            _bgm1GainTar = 1;
            _bgm2GainTar = 0;
        }
        _bgm1FadeRate = BGM_FADE_RATE;
        _bgm2FadeRate = BGM_FADE_RATE;

        _startBgmTracksForGroup(tar, _bgmGeneration);
    }

    static playbgm_file(file) {
        _attachUnlockListeners();
        _attachVisibilityListeners();
        if (!_updateScheduled) AudioManager.schedule_update();

        AudioManager.todos_remove_all();
        _curgroup = -1;
        _muteMusicCt = 0;
        _playInvincible = 0;
        _invGeneration++;
        _invLoadingGen = -1;
        _bgmGeneration++;
        _bgmLoadingGroup = -1;
        _bgmLoadingGen = -1;
        _pendingBgmAction = null;

        _retireAllActive();

        if (!_playbgm || !file) {
            return;
        }

        _bgm1GainTar = 1;
        _bgm2GainTar = 0;
        _bgm1FadeRate = BGM_FADE_RATE;
        _bgm2FadeRate = BGM_FADE_RATE;

        _startBgmTrackForFile(file, _bgmGeneration);
    }

    static transition_mode1() {
        const val = BGM_GROUPS[_curgroup];
        if (val && val.length >= 1) {
            if (_bgm1GainTar !== 1 || _bgm2GainTar !== 0) {
                _bgm1GainTar = 1;
                _bgm2GainTar = 0;
                _bgm1FadeRate = DAY_NIGHT_FADE_RATE;
                _bgm2FadeRate = DAY_NIGHT_FADE_RATE;
            }
        }
    }

    static transition_mode2() {
        const val = BGM_GROUPS[_curgroup];
        if (val && val.length >= 2) {
            if (_bgm1GainTar !== 0 || _bgm2GainTar !== 1) {
                _bgm1GainTar = 0;
                _bgm2GainTar = 1;
                _bgm1FadeRate = DAY_NIGHT_FADE_RATE;
                _bgm2FadeRate = DAY_NIGHT_FADE_RATE;
            }
        }
    }

    static playsfx(tar) {
        if (!_playsfx || !tar) return;
        _attachUnlockListeners();
        _attachVisibilityListeners();
        const decoded = _sfxDecodedBuffers.get(tar);
        if (decoded) {
            _playDecodedSfxBuffer(tar, decoded);
            return;
        }
        _getDecodedSfx(tar).then((buf) => {
            if (buf && _playsfx) {
                _playDecodedSfxBuffer(tar, buf);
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
        if (!Number.isFinite(ct) || ct <= 0) return;
        if (!_updateScheduled) AudioManager.schedule_update();
        // Extend duck duration without clobbering _bgm1GainTar / _bgm2GainTar
        _muteMusicCt = Math.max(_muteMusicCt, ct);
        _bgm1FadeRate = BGM_FADE_RATE;
        _bgm2FadeRate = BGM_FADE_RATE;
    }

    static play_invincible_for(t) {
        if (!_playbgm) return;
        if (!Number.isFinite(t) || t <= 0) return;
        if (!_updateScheduled) AudioManager.schedule_update();

        // Extend/refresh invincible timer without clobbering _bgm1GainTar / _bgm2GainTar
        _playInvincible = Math.max(_playInvincible, t);
        _bgm1FadeRate = BGM_FADE_RATE;
        _bgm2FadeRate = BGM_FADE_RATE;
        _ensureInvinciblePlaying();
    }

    static update(dt = 1 / 60) {
        if (_hidden) return;
        const safeDt = Math.min(Math.max(Number.isFinite(dt) ? dt : 1 / 60, 0), 0.1);
        if (safeDt <= 0) return;

        // 1. Process queued SFX completion callbacks smoothly every frame
        if (_queuedCallbacks.length > 0) {
            const toRun = [];
            const remaining = [];
            for (let i = 0; i < _queuedCallbacks.length; i++) {
                const item = _queuedCallbacks[i];
                item.remaining -= safeDt;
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

        // 2. Advance mute & invincible timers continuously (in 0.2s tick units)
        if (_muteMusicCt > 0) {
            _muteMusicCt = Math.max(0, _muteMusicCt - safeDt / TICK_UNIT_SEC);
            if (_muteMusicCt <= 0) {
                _bgm1FadeRate = BGM_FADE_RATE;
                _bgm2FadeRate = BGM_FADE_RATE;
            }
        }

        // Pause invincible countdown while gameplay is paused
        if (_playInvincible > 0 && !_paused) {
            _playInvincible = Math.max(0, _playInvincible - safeDt / TICK_UNIT_SEC);
            if (_playInvincible <= 0) {
                _bgm1FadeRate = BGM_FADE_RATE;
                _bgm2FadeRate = BGM_FADE_RATE;
            }
        }

        // 3. Compute effective target gains without clobbering underlying Day/Night targets
        let effBgm1Tar = _bgm1GainTar;
        let effBgm2Tar = _bgm2GainTar;
        let effInvTar = 0;

        if (!_playbgm) {
            effBgm1Tar = 0;
            effBgm2Tar = 0;
            effInvTar = 0;
        } else if (_muteMusicCt > 0) {
            effBgm1Tar = 0;
            effBgm2Tar = 0;
            effInvTar = 0;
        } else if (_playInvincible > 0) {
            effBgm1Tar = 0;
            effBgm2Tar = 0;
            effInvTar = 1;
        }

        // 4. Smoothly step active BGM tracks
        if (_bgm1 && !_bgm1.stopped) {
            _bgm1.targetGain = effBgm1Tar;
            const nextGain = _stepGainToward(_bgm1.gain, effBgm1Tar, _bgm1FadeRate, safeDt);
            _applyTrackGain(_bgm1, nextGain);
        }

        if (_bgm2 && !_bgm2.stopped) {
            _bgm2.targetGain = effBgm2Tar;
            const nextGain = _stepGainToward(_bgm2.gain, effBgm2Tar, _bgm2FadeRate, safeDt);
            _applyTrackGain(_bgm2, nextGain);
        }

        if (_bgmInvincible && !_bgmInvincible.stopped) {
            _bgmInvincible.targetGain = effInvTar;
            const nextGain = _stepGainToward(_bgmInvincible.gain, effInvTar, BGM_FADE_RATE, safeDt);
            _applyTrackGain(_bgmInvincible, nextGain);
            if (effInvTar <= 0 && _playInvincible <= 0 && _bgmInvincible.gain <= SILENT_EPSILON) {
                const done = _bgmInvincible;
                _bgmInvincible = null;
                _stopAndDisconnectTrack(done);
            }
        }

        // 5. Smoothly fade out retiring tracks and stop/disconnect immediately at <= 0.001
        for (let i = _fadingOutTracks.length - 1; i >= 0; i--) {
            const tr = _fadingOutTracks[i];
            if (!tr || tr.stopped) {
                _fadingOutTracks.splice(i, 1);
                continue;
            }
            const nextGain = _stepGainToward(tr.gain, 0, tr.fadeRate || BGM_FADE_RATE, safeDt);
            _applyTrackGain(tr, nextGain);
            if (tr.gain <= SILENT_EPSILON) {
                _stopAndDisconnectTrack(tr);
                _fadingOutTracks.splice(i, 1);
            }
        }
    }

    static play_jingle() {
        AudioManager.playbgm_imm(BGM_GROUP_JINGLE);
    }

    static todos_remove_all() {
        _queuedCallbacks.length = 0;
    }

    static sto_prev_group() {
        const cur = AudioManager.get_cur_group();
        if (cur !== -1) {
            _prevgroup = cur;
        }
    }

    static play_prev_group() {
        if (_prevgroup === -1) return;
        AudioManager.playbgm_imm(_prevgroup);
        if (_isNightTime()) {
            AudioManager.transition_mode2();
        }
    }

    static getDebugAudioState() {
        const activeTracks = [];
        const pushTrack = (tr) => {
            if (!tr || tr.stopped) return;
            const liveGain =
                tr.gainNode && Number.isFinite(tr.gainNode.gain.value)
                    ? tr.gainNode.gain.value
                    : tr.gain;
            activeTracks.push({
                url: tr.url,
                role: tr.role,
                gain: Math.round(liveGain * 10000) / 10000,
                targetGain: Math.round(tr.targetGain * 10000) / 10000,
                playing: Boolean(tr.playing && !tr.stopped)
            });
        };

        pushTrack(_bgm1);
        pushTrack(_bgm2);
        pushTrack(_bgmInvincible);
        for (let i = 0; i < _fadingOutTracks.length; i++) {
            pushTrack(_fadingOutTracks[i]);
        }

        let audibleCount = 0;
        for (let i = 0; i < activeTracks.length; i++) {
            if (activeTracks[i].playing && activeTracks[i].gain > SILENT_EPSILON) {
                audibleCount++;
            }
        }

        return {
            activeTracks,
            audibleCount,
            curGroup: _curgroup,
            prevGroup: _prevgroup,
            playBgm: _playbgm,
            playSfx: _playsfx,
            muteMusicCt: Math.round(_muteMusicCt * 1000) / 1000,
            playInvincible: Math.round(_playInvincible * 1000) / 1000,
            paused: _paused,
            hidden: _hidden,
            ctxState: _audioCtx ? _audioCtx.state : 'uninitialized',
            cachedBgmCount: _bgmDecodedBuffers.size,
            fadingOutCount: _fadingOutTracks.length
        };
    }
}
