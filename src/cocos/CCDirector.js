import {
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  CGSizeMake,
  Mat3,
  GLRenderer,
} from './GLRenderer.js';
import { CCNode, CCLayer, _setDirectorProvider } from './CCNode.js';
import { CCActionManager } from './CCAction.js';
import { CCMenu } from './CCMenu.js';
import { CCLabelBMFont } from './CCLabel.js';

export class CCScheduler {
  constructor() {
    this._targets = new Set();
  }

  registerTarget(node) {
    this._targets.add(node);
  }

  unregisterTarget(node) {
    this._targets.delete(node);
  }

  update(dt) {
    const list = Array.from(this._targets);
    for (let i = 0; i < list.length; i++) {
      const node = list[i];
      if (!this._targets.has(node)) continue;
      if (node.isRunning) {
        node._tickScheduled(dt);
      }
    }
  }

  clear() {
    this._targets.clear();
  }
}

const _identityMatrix = Mat3.identity();

export class CCDirector {
  static _instance = null;

  static sharedDirector() {
    if (!CCDirector._instance) {
      CCDirector._instance = new CCDirector();
    }
    return CCDirector._instance;
  }

  // Mirrors CCDirectorDisplayLink static controls
  static freeze_frame(ct) {
    CCDirector.sharedDirector().freeze_frame(ct);
  }

  static set_framemodct(n) {
    CCDirector.sharedDirector().set_framemodct(n);
  }

  static is_framemodct_modified() {
    return CCDirector.sharedDirector().is_framemodct_modified();
  }

  constructor() {
    this.renderer = null;
    this.sceneStack = [];
    this.runningScene = null;
    this.winSize = CGSizeMake(SCREEN_WIDTH, SCREEN_HEIGHT);
    this.actionManager = new CCActionManager();
    this.scheduler = new CCScheduler();

    this._freezeCt = 0;
    this._mainLoopCt = 0;
    this._modCt = 1;
    this._paused = false;

    this._rafId = null;
    this._lastTime = 0;
    this._runningLoop = false;

    // Input state
    this._activePointerMenu = new Map(); // pointerId -> CCMenu
    this._activePointerPos = new Map();  // pointerId -> { x, y }
    this._keyHandlers = new Set();
    this._audioUnlockCallbacks = new Set();
    this._updateCallbacks = new Set();
    this._audioUnlocked = false;
    this._inputBound = false;
  }

  init(canvas) {
    if (!this.renderer) {
      this.renderer = new GLRenderer(canvas);
    }
    if (!this._inputBound) {
      this._bindInput(this.renderer.canvas);
      this._inputBound = true;
    }
    CCLabelBMFont.preloadFonts();
    return this;
  }

  getWinSize() {
    return CGSizeMake(this.winSize.width, this.winSize.height);
  }

  // Cocos2D UIKit (top-left Y-down) -> OpenGL (bottom-left Y-up)
  convertToGL(uiPt) {
    return { x: uiPt.x, y: SCREEN_HEIGHT - uiPt.y };
  }

  convertToUI(glPt) {
    return { x: glPt.x, y: SCREEN_HEIGHT - glPt.y };
  }

  // --- Frame freeze & slow-mo mod count (CCDirectorDisplayLink) ---
  freeze_frame(ct) {
    this._freezeCt = ct | 0;
  }

  set_framemodct(n) {
    this._modCt = Math.max(1, n | 0);
  }

  is_framemodct_modified() {
    return this._modCt !== 1;
  }

  // --- Scene Management ---
  runWithScene(scene) {
    if (!this.renderer) this.init();
    this.sceneStack = [scene];
    this.runningScene = scene;
    scene.onEnter();
    if (!this._runningLoop) {
      this.startLoop();
    }
  }

  replaceScene(scene) {
    if (!this.renderer) this.init();
    this._cancelAllActiveMenus();
    const old = this.runningScene;
    if (old) {
      old.onExit();
      old.cleanup();
      this.sceneStack.pop();
    }
    this.sceneStack.push(scene);
    this.runningScene = scene;
    scene.onEnter();
    if (!this._runningLoop) {
      this.startLoop();
    }
  }

  pushScene(scene) {
    if (!this.renderer) this.init();
    this._cancelAllActiveMenus();
    if (this.runningScene) {
      this.runningScene.onExit();
    }
    this.sceneStack.push(scene);
    this.runningScene = scene;
    scene.onEnter();
  }

  popScene() {
    this._cancelAllActiveMenus();
    const old = this.sceneStack.pop();
    if (old) {
      old.onExit();
      old.cleanup();
    }
    const next = this.sceneStack.length > 0 ? this.sceneStack[this.sceneStack.length - 1] : null;
    this.runningScene = next;
    if (next) {
      next.onEnter();
    }
  }

  popToRootScene() {
    while (this.sceneStack.length > 1) {
      this.popScene();
    }
  }

  pause() {
    this._paused = true;
  }

  resume() {
    this._paused = false;
    this._lastTime = performance.now();
  }

  // --- Main loop ---
  startLoop() {
    if (this._runningLoop) return;
    this._runningLoop = true;
    this._lastTime = performance.now();

    const tick = (now) => {
      if (!this._runningLoop) return;
      this._rafId = requestAnimationFrame(tick);

      const rawDt = (now - this._lastTime) / 1000;
      this._lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      if (this._paused) return;

      if (this._freezeCt > 0) {
        this._freezeCt--;
        return;
      }

      this._mainLoopCt++;
      if (this._mainLoopCt % this._modCt !== 0) {
        return;
      }

      this.stepFrame(dt);
    };

    this._rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    this._runningLoop = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  stepFrame(dt = 1 / 60) {
    if (!this.renderer) return;

    this.scheduler.update(dt);
    this.actionManager.update(dt);

    if (this._updateCallbacks.size > 0) {
      for (const fn of this._updateCallbacks) {
        try { fn(dt); } catch (err) { console.warn('CCDirector update callback error:', err); }
      }
    }

    this.renderer.beginFrame(0, 0, 0, 1);
    if (this.runningScene) {
      this.runningScene.visit(this.renderer, _identityMatrix);
    }
    this.renderer.endFrame();
  }

  addUpdateCallback(fn) {
    if (typeof fn === 'function') {
      this._updateCallbacks.add(fn);
    }
  }

  removeUpdateCallback(fn) {
    this._updateCallbacks.delete(fn);
  }

  // --- AudioContext unlock on first user gesture ---
  registerAudioUnlockCallback(fn) {
    if (typeof fn !== 'function') return;
    if (this._audioUnlocked) {
      try { fn(); } catch (_) {}
    } else {
      this._audioUnlockCallbacks.add(fn);
    }
  }

  _triggerAudioUnlock() {
    if (this._audioUnlocked) return;
    this._audioUnlocked = true;
    for (const fn of this._audioUnlockCallbacks) {
      try { fn(); } catch (_) {}
    }
    this._audioUnlockCallbacks.clear();
  }

  // --- Keyboard hooks ---
  registerKeyHandler(handler) {
    if (handler) this._keyHandlers.add(handler);
  }

  unregisterKeyHandler(handler) {
    this._keyHandlers.delete(handler);
  }

  // --- Input plumbing ---
  _clientToLogical(clientX, clientY) {
    const rot =
      this.renderer && typeof this.renderer.getStageRotation === 'function'
        ? this.renderer.getStageRotation()
        : 0;
    const rect = this.renderer.canvas.getBoundingClientRect();
    const rx = rect.width > 0 ? (clientX - rect.left) / rect.width : 0;
    const ry = rect.height > 0 ? (clientY - rect.top) / rect.height : 0;
    let u;
    let v;
    if (rot === 90) {
      // CSS rotate(+90deg) CW: local +X -> screen +Y, local +Y -> screen -X
      u = ry;
      v = 1 - rx;
    } else if (rot === -90) {
      // CSS rotate(-90deg) CCW: local +X -> screen -Y, local +Y -> screen +X
      u = 1 - ry;
      v = rx;
    } else {
      u = rx;
      v = ry;
    }
    return {
      x: u * SCREEN_WIDTH,
      y: (1 - v) * SCREEN_HEIGHT, // bottom-left Y-up
    };
  }

  _makeTouch(id, pt, prevPt) {
    const p = { x: pt.x, y: pt.y };
    const prev = prevPt ? { x: prevPt.x, y: prevPt.y } : { x: pt.x, y: pt.y };
    return {
      id,
      identifier: id,
      x: p.x,
      y: p.y,
      location: p,
      previousLocation: prev,
      // Matches iOS UITouch: locationInView returns top-left Y-down, convertToGL flips back to bottom-left Y-up
      locationInView() {
        return { x: p.x, y: SCREEN_HEIGHT - p.y };
      },
      previousLocationInView() {
        return { x: prev.x, y: SCREEN_HEIGHT - prev.y };
      },
    };
  }

  // Collect visible nodes in draw order (so reversing gives topmost-rendered first)
  _collectInteractiveNodes(node, menus, layers) {
    if (!node || !node.visible) return;
    if (node.children.length > 0) {
      node.sortAllChildren();
    }

    // Visit z < 0 children
    let i = 0;
    const kids = node.children;
    for (; i < kids.length; i++) {
      if (kids[i].zOrder < 0) {
        this._collectInteractiveNodes(kids[i], menus, layers);
      } else {
        break;
      }
    }

    if (node instanceof CCMenu && node.enabled) {
      menus.push(node);
    } else if (node instanceof CCLayer && node.isTouchEnabled) {
      layers.push(node);
    }

    // Visit z >= 0 children
    for (; i < kids.length; i++) {
      this._collectInteractiveNodes(kids[i], menus, layers);
    }
  }

  _cancelAllActiveMenus() {
    for (const menu of this._activePointerMenu.values()) {
      menu.handleTouchCancelled();
    }
    this._activePointerMenu.clear();
    this._activePointerPos.clear();
  }

  _dispatchPointerDown(id, pt, rawEvent) {
    this._triggerAudioUnlock();
    if (!this.runningScene) return;

    this._activePointerPos.set(id, pt);

    const menus = [];
    const layers = [];
    this._collectInteractiveNodes(this.runningScene, menus, layers);

    // Topmost menu first
    for (let i = menus.length - 1; i >= 0; i--) {
      if (menus[i].handleTouchBegan(pt)) {
        this._activePointerMenu.set(id, menus[i]);
        return;
      }
    }

    const touch = this._makeTouch(id, pt, pt);
    const touches = [touch];
    // Topmost touch-enabled layer first
    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      if (!layer.isRunning || !layer.isTouchEnabled || !layer.isEffectivelyVisible()) continue;
      if (typeof layer.ccTouchBegan === 'function') {
        const consumed = layer.ccTouchBegan(touch, rawEvent);
        if (consumed) break;
      }
      if (typeof layer.ccTouchesBegan === 'function') {
        layer.ccTouchesBegan(touches, rawEvent);
      }
    }
  }

  _dispatchPointerMove(id, pt, rawEvent) {
    if (!this.runningScene) return;

    const prev = this._activePointerPos.get(id) || pt;
    this._activePointerPos.set(id, pt);

    const activeMenu = this._activePointerMenu.get(id);
    if (activeMenu) {
      activeMenu.handleTouchMoved(pt);
      return;
    }

    const menus = [];
    const layers = [];
    this._collectInteractiveNodes(this.runningScene, menus, layers);
    const touch = this._makeTouch(id, pt, prev);
    const touches = [touch];

    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      if (!layer.isRunning || !layer.isTouchEnabled || !layer.isEffectivelyVisible()) continue;
      if (typeof layer.ccTouchMoved === 'function') {
        layer.ccTouchMoved(touch, rawEvent);
      }
      if (typeof layer.ccTouchesMoved === 'function') {
        layer.ccTouchesMoved(touches, rawEvent);
      }
    }
  }

  _dispatchPointerUp(id, pt, rawEvent, cancelled = false) {
    const prev = this._activePointerPos.get(id) || pt;
    this._activePointerPos.delete(id);

    const activeMenu = this._activePointerMenu.get(id);
    if (activeMenu) {
      this._activePointerMenu.delete(id);
      if (cancelled) {
        activeMenu.handleTouchCancelled();
      } else {
        activeMenu.handleTouchEnded(pt);
      }
      return;
    }

    if (!this.runningScene) return;
    const menus = [];
    const layers = [];
    this._collectInteractiveNodes(this.runningScene, menus, layers);
    const touch = this._makeTouch(id, pt, prev);
    const touches = [touch];

    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      if (!layer.isRunning || !layer.isTouchEnabled || !layer.isEffectivelyVisible()) continue;
      if (cancelled) {
        if (typeof layer.ccTouchCancelled === 'function') layer.ccTouchCancelled(touch, rawEvent);
        if (typeof layer.ccTouchesCancelled === 'function') layer.ccTouchesCancelled(touches, rawEvent);
      } else {
        if (typeof layer.ccTouchEnded === 'function') layer.ccTouchEnded(touch, rawEvent);
        if (typeof layer.ccTouchesEnded === 'function') layer.ccTouchesEnded(touches, rawEvent);
      }
    }
  }

  _dispatchKey(type, e) {
    if (type === 'down') {
      this._triggerAudioUnlock();
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    }

    const method = type === 'down' ? 'onKeyDown' : 'onKeyUp';

    for (const handler of this._keyHandlers) {
      if (typeof handler === 'function') {
        handler(type, e);
      } else if (typeof handler[method] === 'function') {
        handler[method](e);
      }
    }

    // Also notify active scene and any child nodes implementing onKeyDown/onKeyUp
    const visitKey = (node) => {
      if (!node || !node.visible) return;
      if (typeof node[method] === 'function') {
        node[method](e);
      }
      const kids = node.children.slice();
      for (let i = kids.length - 1; i >= 0; i--) {
        visitKey(kids[i]);
      }
    };
    if (this.runningScene) {
      visitKey(this.runningScene);
    }
  }

  _bindInput(canvas) {
    const activeButtons = new Set();

    const preventContextMenu = (e) => e.preventDefault();
    canvas.addEventListener('contextmenu', preventContextMenu);
    if (canvas.parentElement) {
      canvas.parentElement.addEventListener('contextmenu', preventContextMenu);
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      activeButtons.add(e.pointerId);
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      const pt = this._clientToLogical(e.clientX, e.clientY);
      this._dispatchPointerDown(e.pointerId, pt, e);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!activeButtons.has(e.pointerId)) return;
      const pt = this._clientToLogical(e.clientX, e.clientY);
      this._dispatchPointerMove(e.pointerId, pt, e);
    });

    canvas.addEventListener('pointerup', (e) => {
      if (!activeButtons.has(e.pointerId)) return;
      activeButtons.delete(e.pointerId);
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      const pt = this._clientToLogical(e.clientX, e.clientY);
      this._dispatchPointerUp(e.pointerId, pt, e, false);
    });

    canvas.addEventListener('pointercancel', (e) => {
      if (!activeButtons.has(e.pointerId)) return;
      activeButtons.delete(e.pointerId);
      const pt = this._clientToLogical(e.clientX, e.clientY);
      this._dispatchPointerUp(e.pointerId, pt, e, true);
    });

    const cancelAllPointers = (e) => {
      if (activeButtons.size === 0) return;
      const ids = Array.from(activeButtons);
      activeButtons.clear();
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        const lastPt = this._activePointerPos.get(id) || { x: 0, y: 0 };
        this._dispatchPointerUp(id, lastPt, e, true);
      }
    };

    window.addEventListener('blur', cancelAllPointers);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', (e) => {
        if (document.hidden) cancelAllPointers(e);
      });
    }

    window.addEventListener('keydown', (e) => this._dispatchKey('down', e));
    window.addEventListener('keyup', (e) => this._dispatchKey('up', e));
  }
}

export const CCDirectorDisplayLink = {
  freeze_frame(ct) { CCDirector.sharedDirector().freeze_frame(ct); },
  set_framemodct(n) { CCDirector.sharedDirector().set_framemodct(n); },
  is_framemodct_modified() { return CCDirector.sharedDirector().is_framemodct_modified(); },
};

_setDirectorProvider(() => CCDirector.sharedDirector());
