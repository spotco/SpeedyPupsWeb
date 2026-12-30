import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../cocos/GLRenderer.js';

const STORAGE_KEY = 'speedypups_v1_orientation_mode';
const VALID_MODES = new Set(['auto', 'landscape', 'portrait']);

function _readSavedMode() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = window.localStorage.getItem(STORAGE_KEY);
      if (VALID_MODES.has(val)) return val;
    }
  } catch (_) {}
  return 'auto';
}

function _writeSavedMode(mode) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, mode);
    }
  } catch (_) {}
}

function _detectTouch() {
  if (typeof window === 'undefined') return false;
  try {
    if (
      window.matchMedia &&
      (window.matchMedia('(pointer: coarse)').matches ||
        window.matchMedia('(hover: none)').matches)
    ) {
      return true;
    }
  } catch (_) {}
  if ('ontouchstart' in window) return true;
  if (typeof navigator !== 'undefined' && (navigator.maxTouchPoints || 0) > 0) return true;
  return false;
}

function _getViewportSize() {
  if (typeof window === 'undefined') return { vw: SCREEN_WIDTH, vh: SCREEN_HEIGHT };
  const vv = window.visualViewport;
  const vw = (vv && vv.width > 0 ? vv.width : window.innerWidth) || SCREEN_WIDTH;
  const vh = (vv && vv.height > 0 ? vv.height : window.innerHeight) || SCREEN_HEIGHT;
  return { vw, vh };
}

class OrientationControllerImpl {
  constructor() {
    this._renderer = null;
    this._mode = 'auto';
    this._rotationDeg = 0;
    this._isTouch = false;
    this._initialized = false;
    this._rafPending = false;
    this._barEl = null;
    this._buttons = [];
  }

  init(renderer) {
    this._renderer = renderer || this._renderer;
    if (this._initialized) {
      this._apply(false);
      return this;
    }
    this._initialized = true;

    this._mode = _readSavedMode();
    this._isTouch = _detectTouch();

    if (typeof document !== 'undefined') {
      this._bindUI();
    }

    if (typeof window !== 'undefined') {
      const onViewportChange = () => {
        this._apply(false);
        this._scheduleRafApply();
      };

      window.addEventListener('resize', onViewportChange);
      window.addEventListener('orientationchange', onViewportChange);

      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', onViewportChange);
      }

      if (typeof screen !== 'undefined' && screen.orientation && typeof screen.orientation.addEventListener === 'function') {
        try {
          screen.orientation.addEventListener('change', onViewportChange);
        } catch (_) {}
      }

      // Detect touch dynamically if a touch pointerdown occurs on hybrid devices
      window.addEventListener(
        'pointerdown',
        (e) => {
          if (e && e.pointerType === 'touch' && !this._isTouch) {
            this._isTouch = true;
            this._apply(false);
            this._scheduleRafApply();
          }
        },
        { passive: true, capture: true }
      );
    }

    this._apply(false);
    this._scheduleRafApply();
    return this;
  }

  _bindUI() {
    this._barEl = document.getElementById('mobile-orientation-bar');
    if (!this._barEl) return;

    const stopLeak = (e) => {
      e.stopPropagation();
    };
    this._barEl.addEventListener('pointerdown', stopLeak);
    this._barEl.addEventListener('touchstart', stopLeak, { passive: true });
    this._barEl.addEventListener('click', stopLeak);

    this._buttons = Array.from(this._barEl.querySelectorAll('[data-orientation-mode]'));
    for (let i = 0; i < this._buttons.length; i++) {
      const btn = this._buttons[i];
      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const mode = btn.getAttribute('data-orientation-mode');
        this.setMode(mode);
      });
    }
  }

  _scheduleRafApply() {
    if (this._rafPending || typeof requestAnimationFrame !== 'function') return;
    this._rafPending = true;
    requestAnimationFrame(() => {
      this._rafPending = false;
      this._apply(false);
    });
  }

  _tryNativeLock(mode) {
    try {
      const orient = typeof screen !== 'undefined' ? screen.orientation : null;
      if (!orient) return;
      if (mode === 'landscape' && typeof orient.lock === 'function') {
        const res = orient.lock('landscape');
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } else if (mode === 'portrait' && typeof orient.lock === 'function') {
        const res = orient.lock('portrait');
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } else if (mode === 'auto' && typeof orient.unlock === 'function') {
        orient.unlock();
      }
    } catch (_) {}
  }

  _computeRotation(mode, vw, vh) {
    if (mode === 'landscape' && vw < vh) return 90;
    if (mode === 'portrait' && vw > vh) return -90;
    return 0;
  }

  _syncButtons() {
    for (let i = 0; i < this._buttons.length; i++) {
      const btn = this._buttons[i];
      const active = btn.getAttribute('data-orientation-mode') === this._mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  _apply(triggerNativeLock = false) {
    const { vw, vh } = _getViewportSize();
    const isPortrait = vw <= vh;
    this._rotationDeg = this._computeRotation(this._mode, vw, vh);

    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('is-touch', this._isTouch);
      document.body.classList.toggle('vp-portrait', isPortrait);
      document.body.classList.toggle('vp-landscape', !isPortrait);
      document.body.dataset.orientationMode = this._mode;
      document.body.dataset.stageRotation = String(this._rotationDeg);
    }

    this._syncButtons();

    if (triggerNativeLock) {
      this._tryNativeLock(this._mode);
    }

    if (this._renderer && typeof this._renderer.setStageRotation === 'function') {
      this._renderer.setStageRotation(this._rotationDeg);
    }
  }

  setMode(mode) {
    const next = VALID_MODES.has(mode) ? mode : 'auto';
    this._mode = next;
    _writeSavedMode(next);
    this._apply(true);
    this._scheduleRafApply();
    return this.getState();
  }

  getMode() {
    return this._mode;
  }

  getRotationDeg() {
    return this._rotationDeg;
  }

  isTouchDevice() {
    return this._isTouch;
  }

  getState() {
    const { vw, vh } = _getViewportSize();
    const isPortrait = vw <= vh;
    return {
      mode: this._mode,
      rotationDeg: this._rotationDeg,
      isTouch: this._isTouch,
      physicalOrientation: isPortrait ? 'portrait' : 'landscape',
      viewportWidth: vw,
      viewportHeight: vh,
    };
  }

  // Exact inverse of CCDirector._clientToLogical(clientX, clientY)
  logicalToClient(glX, glY, canvas = null) {
    const targetCanvas =
      canvas ||
      (this._renderer ? this._renderer.canvas : null) ||
      (typeof document !== 'undefined' ? document.getElementById('game-canvas') : null);
    if (!targetCanvas) {
      return { x: 0, y: 0 };
    }

    const rect = targetCanvas.getBoundingClientRect();
    const rot =
      this._renderer && typeof this._renderer.getStageRotation === 'function'
        ? this._renderer.getStageRotation()
        : this._rotationDeg;

    const u = glX / SCREEN_WIDTH;
    const v = 1 - glY / SCREEN_HEIGHT;

    let rx;
    let ry;
    if (rot === 90) {
      rx = 1 - v;
      ry = u;
    } else if (rot === -90) {
      rx = v;
      ry = 1 - u;
    } else {
      rx = u;
      ry = v;
    }

    return {
      x: rect.left + rx * rect.width,
      y: rect.top + ry * rect.height,
    };
  }
}

export const OrientationController = new OrientationControllerImpl();
