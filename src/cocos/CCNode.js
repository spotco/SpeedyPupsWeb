import {
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  ccp,
  CGSizeMake,
  CGRectMake,
  ccc3,
  ccWHITE,
  Mat3,
  GLRenderer,
} from './GLRenderer.js';

let _directorProvider = null;
export function _setDirectorProvider(fn) {
  _directorProvider = fn;
}

function getDirector() {
  return _directorProvider ? _directorProvider() : null;
}

let _orderOfArrivalCounter = 1;

export class CCNode {
  static node() {
    return new this();
  }

  constructor() {
    this._position = { x: 0, y: 0 };
    this._anchorPoint = { x: 0, y: 0 };
    this._anchorPointInPoints = { x: 0, y: 0 };
    this._contentSize = { width: 0, height: 0 };
    this.ignoreAnchorPointForPosition = false;

    this._scaleX = 1;
    this._scaleY = 1;
    this._rotation = 0; // Clockwise degrees (Cocos2D convention)

    this.visible = true;
    this._realOpacity = 255;
    this._displayedOpacity = 255;
    this._realColor = { r: 255, g: 255, b: 255 };
    this._displayedColor = { r: 255, g: 255, b: 255 };
    this.cascadeOpacityEnabled = false;
    this.cascadeColorEnabled = false;

    this.zOrder = 0;
    this._orderOfArrival = 0;
    this.tag = -1;
    this.userData = null;

    this.parent = null;
    this.children = [];
    this._childrenOrderDirty = false;
    this.isRunning = false;
    this.isTouchEnabled = false;

    this._transform = Mat3.identity();
    this._transformDirty = true;

    this._scheduledCallbacks = [];
    this._updateScheduled = false;
  }

  // --- Position ---
  get position() {
    return this._position;
  }
  set position(pt) {
    this._position.x = pt ? pt.x : 0;
    this._position.y = pt ? pt.y : 0;
    this._transformDirty = true;
  }
  setPosition(xOrPt, y) {
    if (typeof xOrPt === 'object' && xOrPt !== null) {
      this._position.x = xOrPt.x;
      this._position.y = xOrPt.y;
    } else {
      this._position.x = xOrPt || 0;
      this._position.y = y || 0;
    }
    this._transformDirty = true;
  }
  getPosition() {
    return { x: this._position.x, y: this._position.y };
  }
  get positionX() { return this._position.x; }
  set positionX(v) { this._position.x = v; this._transformDirty = true; }
  get positionY() { return this._position.y; }
  set positionY(v) { this._position.y = v; this._transformDirty = true; }

  // --- Anchor point ---
  get anchorPoint() {
    return this._anchorPoint;
  }
  set anchorPoint(pt) {
    this.setAnchorPoint(pt);
  }
  setAnchorPoint(xOrPt, y) {
    const ax = typeof xOrPt === 'object' && xOrPt !== null ? xOrPt.x : (xOrPt || 0);
    const ay = typeof xOrPt === 'object' && xOrPt !== null ? xOrPt.y : (y || 0);
    this._anchorPoint.x = ax;
    this._anchorPoint.y = ay;
    this._anchorPointInPoints.x = this._contentSize.width * ax;
    this._anchorPointInPoints.y = this._contentSize.height * ay;
    this._transformDirty = true;
  }
  getAnchorPoint() {
    return { x: this._anchorPoint.x, y: this._anchorPoint.y };
  }
  get anchorPointInPoints() {
    return this._anchorPointInPoints;
  }

  // --- Content size ---
  get contentSize() {
    return this._contentSize;
  }
  set contentSize(sz) {
    this.setContentSize(sz);
  }
  setContentSize(wOrSize, h) {
    if (typeof wOrSize === 'object' && wOrSize !== null) {
      this._contentSize.width = wOrSize.width || 0;
      this._contentSize.height = wOrSize.height || 0;
    } else {
      this._contentSize.width = wOrSize || 0;
      this._contentSize.height = h || 0;
    }
    this._anchorPointInPoints.x = this._contentSize.width * this._anchorPoint.x;
    this._anchorPointInPoints.y = this._contentSize.height * this._anchorPoint.y;
    this._transformDirty = true;
  }
  getContentSize() {
    return CGSizeMake(this._contentSize.width, this._contentSize.height);
  }

  // --- Scale ---
  get scaleX() { return this._scaleX; }
  set scaleX(v) { this.setScaleX(v); }
  setScaleX(v) {
    this._scaleX = v;
    this._transformDirty = true;
  }

  get scaleY() { return this._scaleY; }
  set scaleY(v) { this.setScaleY(v); }
  setScaleY(v) {
    this._scaleY = v;
    this._transformDirty = true;
  }

  get scale() { return this._scaleX; }
  set scale(v) { this.setScale(v); }
  setScale(v) {
    this._scaleX = v;
    this._scaleY = v;
    this._transformDirty = true;
  }

  // --- Rotation (CW degrees) ---
  get rotation() { return this._rotation; }
  set rotation(deg) { this.setRotation(deg); }
  setRotation(deg) {
    this._rotation = deg;
    this._transformDirty = true;
  }

  // --- Visibility ---
  setVisible(v) {
    this.visible = !!v;
  }
  isVisible() {
    return this.visible;
  }
  isEffectivelyVisible() {
    let cur = this;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return true;
  }

  // --- Color & Opacity (CCNodeRGBA semantics) ---
  get opacity() { return this._realOpacity; }
  set opacity(val) { this.setOpacity(val); }
  get displayedOpacity() { return this._displayedOpacity; }

  setOpacity(opacity) {
    const o = Math.max(0, Math.min(255, Math.round(opacity)));
    this._realOpacity = o;
    this._displayedOpacity = o;
    if (this.cascadeOpacityEnabled) {
      let parentOpacity = 255;
      if (this.parent && this.parent.cascadeOpacityEnabled) {
        parentOpacity = this.parent.displayedOpacity;
      }
      this.updateDisplayedOpacity(parentOpacity);
    }
  }

  updateDisplayedOpacity(parentOpacity) {
    this._displayedOpacity = Math.round(this._realOpacity * parentOpacity / 255);
    if (this.cascadeOpacityEnabled) {
      for (let i = 0; i < this.children.length; i++) {
        this.children[i].updateDisplayedOpacity(this._displayedOpacity);
      }
    }
  }

  get color() { return this._realColor; }
  set color(c) { this.setColor(c); }
  get displayedColor() { return this._displayedColor; }

  setColor(c) {
    if (!c) return;
    this._realColor = { r: c.r, g: c.g, b: c.b };
    this._displayedColor = { r: c.r, g: c.g, b: c.b };
    if (this.cascadeColorEnabled) {
      let parentColor = ccWHITE;
      if (this.parent && this.parent.cascadeColorEnabled) {
        parentColor = this.parent.displayedColor;
      }
      this.updateDisplayedColor(parentColor);
    }
  }

  updateDisplayedColor(parentColor) {
    this._displayedColor = {
      r: Math.round(this._realColor.r * parentColor.r / 255),
      g: Math.round(this._realColor.g * parentColor.g / 255),
      b: Math.round(this._realColor.b * parentColor.b / 255),
    };
    if (this.cascadeColorEnabled) {
      for (let i = 0; i < this.children.length; i++) {
        this.children[i].updateDisplayedColor(this._displayedColor);
      }
    }
  }

  // --- Chainable Spotco helpers ---
  anchor_pt(pt) {
    this.setAnchorPoint(pt);
    return this;
  }
  set_scale(sc) {
    this.setScale(sc);
    return this;
  }
  pos(pt) {
    this.setPosition(pt);
    return this;
  }
  set_color(c) {
    this.setColor(c);
    return this;
  }
  set_opacity(o) {
    this.setOpacity(o);
    return this;
  }
  set_visible(v) {
    this.setVisible(v);
    return this;
  }

  // --- Scene graph hierarchy ---
  addChild(child, z, tag) {
    if (!child) return;
    if (child.parent) {
      child.removeFromParentAndCleanup(false);
    }
    child.zOrder = z !== undefined ? z : child.zOrder;
    if (tag !== undefined) child.tag = tag;
    child._orderOfArrival = _orderOfArrivalCounter++;
    child.parent = this;
    this.children.push(child);
    this._childrenOrderDirty = true;

    if (this.cascadeOpacityEnabled) {
      child.updateDisplayedOpacity(this._displayedOpacity);
    }
    if (this.cascadeColorEnabled) {
      child.updateDisplayedColor(this._displayedColor);
    }

    if (this.isRunning) {
      child.onEnter();
    }
  }

  reorderChild(child, z) {
    if (!child) return;
    child.zOrder = z;
    child._orderOfArrival = _orderOfArrivalCounter++;
    this._childrenOrderDirty = true;
  }

  removeChild(child, cleanup = true) {
    if (!child) return;
    const idx = this.children.indexOf(child);
    if (idx === -1) return;
    if (this.isRunning) {
      child.onExit();
    }
    if (cleanup) {
      child.cleanup();
    }
    child.parent = null;
    this.children.splice(idx, 1);
  }

  removeChildByTag(tag, cleanup = true) {
    const child = this.getChildByTag(tag);
    if (child) {
      this.removeChild(child, cleanup);
    }
  }

  removeFromParentAndCleanup(cleanup = true) {
    if (this.parent) {
      this.parent.removeChild(this, cleanup);
    }
  }

  removeAllChildrenWithCleanup(cleanup = true) {
    const kids = this.children.slice();
    this.children.length = 0;
    for (let i = 0; i < kids.length; i++) {
      const child = kids[i];
      if (this.isRunning) {
        child.onExit();
      }
      if (cleanup) {
        child.cleanup();
      }
      child.parent = null;
    }
  }

  getChildByTag(tag) {
    for (let i = 0; i < this.children.length; i++) {
      if (this.children[i].tag === tag) return this.children[i];
    }
    return null;
  }

  sortAllChildren() {
    if (!this._childrenOrderDirty) return;
    this.children.sort((a, b) => {
      if (a.zOrder !== b.zOrder) return a.zOrder - b.zOrder;
      return a._orderOfArrival - b._orderOfArrival;
    });
    this._childrenOrderDirty = false;
  }

  // --- Lifecycle ---
  onEnter() {
    this.isRunning = true;
    const kids = this.children.slice();
    for (let i = 0; i < kids.length; i++) {
      if (!kids[i].isRunning) {
        kids[i].onEnter();
      }
    }
  }

  onExit() {
    this.isRunning = false;
    const kids = this.children.slice();
    for (let i = 0; i < kids.length; i++) {
      if (kids[i].isRunning) {
        kids[i].onExit();
      }
    }
  }

  cleanup() {
    this.stopAllActions();
    this.unscheduleAllSelectors();
    const kids = this.children.slice();
    for (let i = 0; i < kids.length; i++) {
      kids[i].cleanup();
    }
  }

  // --- Transforms ---
  nodeToParentTransform() {
    if (!this._transformDirty) return this._transform;

    let x = this._position.x;
    let y = this._position.y;
    const ax = this._anchorPointInPoints.x;
    const ay = this._anchorPointInPoints.y;

    if (this.ignoreAnchorPointForPosition) {
      x += ax;
      y += ay;
    }

    let c = 1;
    let s = 0;
    if (this._rotation !== 0) {
      const rad = -this._rotation * Math.PI / 180;
      c = Math.cos(rad);
      s = Math.sin(rad);
    }

    const a = c * this._scaleX;
    const b = s * this._scaleX;
    const cm = -s * this._scaleY;
    const d = c * this._scaleY;

    let tx = x;
    let ty = y;
    if (ax !== 0 || ay !== 0) {
      tx += a * (-ax) + cm * (-ay);
      ty += b * (-ax) + d * (-ay);
    }

    const m = this._transform;
    m[0] = a;
    m[1] = b;
    m[2] = cm;
    m[3] = d;
    m[4] = tx;
    m[5] = ty;
    this._transformDirty = false;
    return m;
  }

  parentToNodeTransform() {
    return Mat3.invert(this.nodeToParentTransform());
  }

  nodeToWorldTransform() {
    let t = Mat3.clone(this.nodeToParentTransform());
    let p = this.parent;
    while (p) {
      t = Mat3.multiply(p.nodeToParentTransform(), t);
      p = p.parent;
    }
    return t;
  }

  worldToNodeTransform() {
    return Mat3.invert(this.nodeToWorldTransform());
  }

  convertToNodeSpace(worldPt) {
    return Mat3.transformPoint(this.worldToNodeTransform(), worldPt);
  }

  convertToWorldSpace(nodePt) {
    return Mat3.transformPoint(this.nodeToWorldTransform(), nodePt);
  }

  convertToNodeSpaceAR(worldPt) {
    const pt = this.convertToNodeSpace(worldPt);
    return {
      x: pt.x - this._anchorPointInPoints.x,
      y: pt.y - this._anchorPointInPoints.y,
    };
  }

  convertToWorldSpaceAR(nodePt) {
    return this.convertToWorldSpace({
      x: nodePt.x + this._anchorPointInPoints.x,
      y: nodePt.y + this._anchorPointInPoints.y,
    });
  }

  boundingBox() {
    const w = this._contentSize.width;
    const h = this._contentSize.height;
    const m = this.nodeToParentTransform();

    const x0 = m[4];
    const y0 = m[5];
    const x1 = m[0] * w + m[4];
    const y1 = m[1] * w + m[5];
    const x2 = m[2] * h + m[4];
    const y2 = m[3] * h + m[5];
    const x3 = m[0] * w + m[2] * h + m[4];
    const y3 = m[1] * w + m[3] * h + m[5];

    const minX = Math.min(x0, x1, x2, x3);
    const maxX = Math.max(x0, x1, x2, x3);
    const minY = Math.min(y0, y1, y2, y3);
    const maxY = Math.max(y0, y1, y2, y3);

    return CGRectMake(minX, minY, maxX - minX, maxY - minY);
  }

  // --- Actions ---
  runAction(action) {
    if (!action) return null;
    const dir = getDirector();
    if (dir && dir.actionManager) {
      dir.actionManager.addAction(action, this, false);
    }
    return action;
  }

  stopAction(action) {
    if (!action) return;
    const dir = getDirector();
    if (dir && dir.actionManager) {
      dir.actionManager.removeAction(action);
    }
  }

  stopActionByTag(tag) {
    const dir = getDirector();
    if (dir && dir.actionManager) {
      dir.actionManager.removeActionByTag(tag, this);
    }
  }

  getActionByTag(tag) {
    const dir = getDirector();
    if (dir && dir.actionManager) {
      return dir.actionManager.getActionByTag(tag, this);
    }
    return null;
  }

  numberOfRunningActions() {
    const dir = getDirector();
    if (dir && dir.actionManager) {
      return dir.actionManager.numberOfRunningActionsInTarget(this);
    }
    return 0;
  }

  stopAllActions() {
    const dir = getDirector();
    if (dir && dir.actionManager) {
      dir.actionManager.removeAllActionsFromTarget(this);
    }
  }

  // --- Scheduler ---
  schedule(fn, interval = 0) {
    if (!fn) return;
    const cb = typeof fn === 'string' ? this[fn] : fn;
    if (typeof cb !== 'function') return;
    for (let i = 0; i < this._scheduledCallbacks.length; i++) {
      if (this._scheduledCallbacks[i].fn === cb) {
        this._scheduledCallbacks[i].interval = interval;
        return;
      }
    }
    this._scheduledCallbacks.push({ fn: cb, interval, elapsed: 0 });
    const dir = getDirector();
    if (dir && dir.scheduler) {
      dir.scheduler.registerTarget(this);
    }
  }

  scheduleUpdate() {
    this._updateScheduled = true;
    if (typeof this.update === 'function') {
      this.schedule(this.update, 0);
    }
  }

  unschedule(fn) {
    const cb = typeof fn === 'string' ? this[fn] : fn;
    for (let i = this._scheduledCallbacks.length - 1; i >= 0; i--) {
      if (this._scheduledCallbacks[i].fn === cb) {
        this._scheduledCallbacks.splice(i, 1);
      }
    }
  }

  unscheduleUpdate() {
    this._updateScheduled = false;
    if (typeof this.update === 'function') {
      this.unschedule(this.update);
    }
  }

  unscheduleAllSelectors() {
    this._scheduledCallbacks.length = 0;
    this._updateScheduled = false;
    const dir = getDirector();
    if (dir && dir.scheduler) {
      dir.scheduler.unregisterTarget(this);
    }
  }

  _tickScheduled(dt) {
    if (!this.isRunning || this._scheduledCallbacks.length === 0) return;
    const list = this._scheduledCallbacks.slice();
    for (let i = 0; i < list.length; i++) {
      const entry = list[i];
      if (!this._scheduledCallbacks.includes(entry)) continue;
      if (entry.interval <= 0) {
        entry.fn.call(this, dt);
      } else {
        entry.elapsed += dt;
        if (entry.elapsed >= entry.interval) {
          const callDt = entry.elapsed;
          entry.elapsed = 0;
          entry.fn.call(this, callDt);
        }
      }
    }
  }

  // --- Rendering ---
  draw(_renderer, _worldMatrix) {
    // Override in subclasses
  }

  visit(renderer, parentMatrix) {
    if (!this.visible) return;

    const worldMatrix = Mat3.multiply(parentMatrix, this.nodeToParentTransform());
    GLRenderer.currentMatrix = worldMatrix;

    if (this.children.length > 0) {
      this.sortAllChildren();
      let i = 0;
      const len = this.children.length;
      for (; i < len; i++) {
        const child = this.children[i];
        if (child.zOrder < 0) {
          child.visit(renderer, worldMatrix);
        } else {
          break;
        }
      }

      GLRenderer.currentMatrix = worldMatrix;
      this.draw(renderer, worldMatrix);

      for (; i < len; i++) {
        this.children[i].visit(renderer, worldMatrix);
      }
    } else {
      this.draw(renderer, worldMatrix);
    }
  }
}

export class CCScene extends CCNode {
  constructor() {
    super();
    this.ignoreAnchorPointForPosition = true;
    this.setContentSize(SCREEN_WIDTH, SCREEN_HEIGHT);
    this.setAnchorPoint(ccp(0.5, 0.5));
  }
}

export class CCLayer extends CCNode {
  constructor() {
    super();
    this.ignoreAnchorPointForPosition = true;
    this.setContentSize(SCREEN_WIDTH, SCREEN_HEIGHT);
    this.setAnchorPoint(ccp(0.5, 0.5));
    this.isTouchEnabled = false;
    this.touchPriority = 0;
  }

  setTouchEnabled(enabled) {
    this.isTouchEnabled = !!enabled;
  }

  ccTouchesBegan(_touches, _event) {}
  ccTouchesMoved(_touches, _event) {}
  ccTouchesEnded(_touches, _event) {}
  ccTouchesCancelled(_touches, _event) {}
}

export class CCLayerColor extends CCLayer {
  static layerWithColor(color4, width = SCREEN_WIDTH, height = SCREEN_HEIGHT) {
    return new CCLayerColor(color4, width, height);
  }

  static layerWithColorWidthHeight(color4, width, height) {
    return new CCLayerColor(color4, width, height);
  }

  constructor(color4 = { r: 0, g: 0, b: 0, a: 255 }, width = SCREEN_WIDTH, height = SCREEN_HEIGHT) {
    super();
    this.setContentSize(width, height);
    if (color4) {
      this.setColor(ccc3(color4.r || 0, color4.g || 0, color4.b || 0));
      this.setOpacity(color4.a !== undefined ? color4.a : 255);
    }
  }

  draw(renderer, worldMatrix) {
    const c = this.displayedColor;
    renderer.drawColorRect(
      this._contentSize.width,
      this._contentSize.height,
      worldMatrix,
      c.r,
      c.g,
      c.b,
      this.displayedOpacity
    );
  }
}
