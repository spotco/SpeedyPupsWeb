import { clampf } from './GLRenderer.js';

export class CCAction {
  constructor() {
    this.target = null;
    this.originalTarget = null;
    this.tag = -1;
    this._done = false;
  }

  startWithTarget(target) {
    this.target = target;
    this.originalTarget = target;
    this._done = false;
  }

  stop() {
    this.target = null;
  }

  isDone() {
    return this._done;
  }

  step(_dt) {}
  update(_t) {}
}

export class CCFiniteTimeAction extends CCAction {
  constructor(duration = 0) {
    super();
    this.duration = duration;
  }
}

export class CCActionInstant extends CCFiniteTimeAction {
  constructor() {
    super(0);
  }

  isDone() {
    return true;
  }

  step(_dt) {
    this.update(1);
    this._done = true;
  }
}

export class CCActionInterval extends CCFiniteTimeAction {
  constructor(duration = 0) {
    super(duration);
    this.elapsed = 0;
    this._firstTick = true;
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    this.elapsed = 0;
    this._firstTick = true;
  }

  isDone() {
    return this.elapsed >= this.duration;
  }

  step(dt) {
    this.elapsed += dt;
    const t = this.duration > 0 ? clampf(this.elapsed / this.duration, 0, 1) : 1;
    this.update(t);
    if (this.elapsed >= this.duration) {
      this._done = true;
    }
  }
}

export class CCAnimation {
  static animationWithFrames(frames, delay = 0.1) {
    return new CCAnimation(frames, delay);
  }

  static animationWithSpriteFrames(frames, delay = 0.1) {
    return new CCAnimation(frames, delay);
  }

  constructor(frames = [], delay = 0.1) {
    this.frames = frames ? frames.slice() : [];
    this.delayPerUnit = delay;
    this.restoreOriginalFrame = false;
    this.loops = 1;
  }

  get duration() {
    return this.frames.length * this.delayPerUnit;
  }

  addSpriteFrame(frame) {
    this.frames.push(frame);
  }
}

export class CCAnimate extends CCActionInterval {
  static actionWithAnimation(animation, restoreOriginalFrame = true) {
    return new CCAnimate(animation, restoreOriginalFrame);
  }

  constructor(animation, restoreOriginalFrame = true) {
    const dur = animation ? animation.duration : 0;
    super(dur);
    this.animation = animation;
    this.restoreOriginalFrame = restoreOriginalFrame !== undefined ? !!restoreOriginalFrame : !!(animation && animation.restoreOriginalFrame);
    this._origFrame = null;
    this._lastFrameIdx = -1;
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    this._lastFrameIdx = -1;
    if (this.restoreOriginalFrame && target && typeof target.displayedFrame === 'function') {
      this._origFrame = target.displayedFrame();
    }
    if (this.animation && this.animation.frames.length > 0 && target && typeof target.setDisplayFrame === 'function') {
      this._lastFrameIdx = 0;
      target.setDisplayFrame(this.animation.frames[0]);
    }
  }

  stop() {
    if (this.restoreOriginalFrame && this._origFrame && this.target && typeof this.target.setDisplayFrame === 'function') {
      this.target.setDisplayFrame(this._origFrame);
    }
    super.stop();
  }

  update(t) {
    if (!this.animation || !this.target || this.animation.frames.length === 0) return;
    const count = this.animation.frames.length;
    let idx = Math.floor(t * count);
    if (idx >= count) idx = count - 1;
    if (idx !== this._lastFrameIdx) {
      this._lastFrameIdx = idx;
      if (typeof this.target.setDisplayFrame === 'function') {
        this.target.setDisplayFrame(this.animation.frames[idx]);
      }
    }
  }
}

export class CCRepeatForever extends CCAction {
  static actionWithAction(innerAction) {
    return new CCRepeatForever(innerAction);
  }

  constructor(innerAction) {
    super();
    this.innerAction = innerAction;
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    if (this.innerAction) {
      this.innerAction.startWithTarget(target);
    }
  }

  isDone() {
    return false;
  }

  step(dt) {
    if (!this.innerAction) return;
    this.innerAction.step(dt);
    if (this.innerAction.isDone()) {
      const diff = this.innerAction.elapsed !== undefined && this.innerAction.duration > 0
        ? this.innerAction.elapsed - this.innerAction.duration
        : 0;
      this.innerAction.startWithTarget(this.target);
      this.innerAction.step(0);
      if (diff > 0) {
        this.innerAction.step(diff);
      }
    }
  }
}

export class CCRepeat extends CCActionInterval {
  static actionWithAction(action, times) {
    return new CCRepeat(action, times);
  }

  constructor(action, times = 1) {
    const dur = (action ? action.duration : 0) * times;
    super(dur);
    this.innerAction = action;
    this.times = times;
    this._total = 0;
    this._nextDt = times > 0 ? (action ? action.duration : 0) / (dur || 1) : 1;
    this._isInstant = action instanceof CCActionInstant;
  }

  startWithTarget(target) {
    this._total = 0;
    this._nextDt = this.times > 0 ? 1 / this.times : 1;
    super.startWithTarget(target);
    if (this.innerAction) {
      this.innerAction.startWithTarget(target);
    }
  }

  stop() {
    if (this.innerAction) this.innerAction.stop();
    super.stop();
  }

  isDone() {
    return this._total >= this.times;
  }

  update(t) {
    if (!this.innerAction) return;
    if (t >= this._nextDt) {
      while (t > this._nextDt && this._total < this.times) {
        this.innerAction.update(1);
        this._total++;
        this.innerAction.stop();
        this.innerAction.startWithTarget(this.target);
        this._nextDt = (this._total + 1) / this.times;
      }
      if (t >= 1 && this._total < this.times) {
        this._total++;
      }
      if (!this._isInstant) {
        if (this._total === this.times) {
          this.innerAction.update(1);
          this.innerAction.stop();
        } else {
          this.innerAction.update((t - this._total / this.times) * this.times);
        }
      }
    } else {
      const localT = (t * this.times) % 1;
      this.innerAction.update(localT);
    }
  }
}

export class CCSequence extends CCActionInterval {
  static actions(...args) {
    const list = args.filter((a) => a != null);
    if (list.length === 0) return new CCDelayTime(0);
    if (list.length === 1) return list[0];
    let prev = list[0];
    for (let i = 1; i < list.length; i++) {
      prev = new CCSequence(prev, list[i]);
    }
    return prev;
  }

  static actionWithArray(arr) {
    return CCSequence.actions(...arr);
  }

  static actionOneTwo(one, two) {
    return new CCSequence(one, two);
  }

  constructor(one, two) {
    const d1 = one ? (one.duration || 0) : 0;
    const d2 = two ? (two.duration || 0) : 0;
    super(d1 + d2);
    this._actions = [one, two];
    this._split = this.duration > 0 ? d1 / this.duration : 1;
    this._last = -1;
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    this._last = -1;
  }

  stop() {
    if (this._last !== -1 && this._actions[this._last]) {
      this._actions[this._last].stop();
    }
    super.stop();
  }

  update(t) {
    let found = 0;
    let newT = 0;
    if (t < this._split) {
      found = 0;
      newT = this._split !== 0 ? t / this._split : 1;
    } else {
      found = 1;
      newT = this._split === 1 ? 1 : (t - this._split) / (1 - this._split);
    }

    if (found === 1) {
      if (this._last === -1) {
        if (this._actions[0]) {
          this._actions[0].startWithTarget(this.target);
          this._actions[0].update(1);
          this._actions[0].stop();
        }
      } else if (this._last === 0) {
        if (this._actions[0]) {
          this._actions[0].update(1);
          this._actions[0].stop();
        }
      }
    }

    if (found === this._last && this._actions[found] && this._actions[found].isDone()) {
      return;
    }

    if (found !== this._last && this._actions[found]) {
      this._actions[found].startWithTarget(this.target);
    }

    if (this._actions[found]) {
      this._actions[found].update(newT);
    }
    this._last = found;
  }
}

export class CCSpawn extends CCActionInterval {
  static actions(...args) {
    const list = args.filter((a) => a != null);
    if (list.length === 0) return new CCDelayTime(0);
    if (list.length === 1) return list[0];
    let prev = list[0];
    for (let i = 1; i < list.length; i++) {
      prev = new CCSpawn(prev, list[i]);
    }
    return prev;
  }

  constructor(one, two) {
    const d1 = one ? (one.duration || 0) : 0;
    const d2 = two ? (two.duration || 0) : 0;
    super(Math.max(d1, d2));
    this._one = one;
    this._two = two;
    if (d1 > d2) {
      this._two = new CCSequence(two, new CCDelayTime(d1 - d2));
    } else if (d1 < d2) {
      this._one = new CCSequence(one, new CCDelayTime(d2 - d1));
    }
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    if (this._one) this._one.startWithTarget(target);
    if (this._two) this._two.startWithTarget(target);
  }

  stop() {
    if (this._one) this._one.stop();
    if (this._two) this._two.stop();
    super.stop();
  }

  update(t) {
    if (this._one) this._one.update(t);
    if (this._two) this._two.update(t);
  }
}

export class CCCallFunc extends CCActionInstant {
  static actionWithTarget(targetOrFn, selector) {
    return new CCCallFunc(targetOrFn, selector);
  }

  static actionWithBlock(fn) {
    return new CCCallFunc(fn);
  }

  constructor(targetOrFn, selector = null) {
    super();
    if (typeof targetOrFn === 'function') {
      this._fn = targetOrFn;
      this._ctx = null;
    } else {
      this._ctx = targetOrFn;
      this._fn = typeof selector === 'function'
        ? selector
        : (targetOrFn && selector ? targetOrFn[selector] : null);
    }
  }

  update(_t) {
    if (this._fn) {
      this._fn.call(this._ctx, this.target);
    }
  }
}

export class CCCallFuncN extends CCCallFunc {}
export class CCCallBlock extends CCCallFunc {}

export class CCDelayTime extends CCActionInterval {
  static actionWithDuration(d) {
    return new CCDelayTime(d);
  }
  update(_t) {}
}

export class CCMoveTo extends CCActionInterval {
  static actionWithDuration(duration, pos) {
    return new CCMoveTo(duration, pos);
  }

  constructor(duration, endPos) {
    super(duration);
    this._endPos = { x: endPos.x, y: endPos.y };
    this._startPos = { x: 0, y: 0 };
    this._delta = { x: 0, y: 0 };
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    this._startPos = { x: target.position.x, y: target.position.y };
    this._delta = {
      x: this._endPos.x - this._startPos.x,
      y: this._endPos.y - this._startPos.y,
    };
  }

  update(t) {
    if (!this.target) return;
    this.target.setPosition(
      this._startPos.x + this._delta.x * t,
      this._startPos.y + this._delta.y * t
    );
  }
}

export class CCMoveBy extends CCActionInterval {
  static actionWithDuration(duration, delta) {
    return new CCMoveBy(duration, delta);
  }

  constructor(duration, delta) {
    super(duration);
    this._delta = { x: delta.x, y: delta.y };
    this._startPos = { x: 0, y: 0 };
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    this._startPos = { x: target.position.x, y: target.position.y };
  }

  update(t) {
    if (!this.target) return;
    this.target.setPosition(
      this._startPos.x + this._delta.x * t,
      this._startPos.y + this._delta.y * t
    );
  }
}

export class CCScaleTo extends CCActionInterval {
  static actionWithDuration(duration, sx, sy) {
    return new CCScaleTo(duration, sx, sy);
  }

  constructor(duration, sx, sy = sx) {
    super(duration);
    this._endX = sx;
    this._endY = sy;
    this._startX = 1;
    this._startY = 1;
    this._deltaX = 0;
    this._deltaY = 0;
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    this._startX = target.scaleX;
    this._startY = target.scaleY;
    this._deltaX = this._endX - this._startX;
    this._deltaY = this._endY - this._startY;
  }

  update(t) {
    if (!this.target) return;
    this.target.setScaleX(this._startX + this._deltaX * t);
    this.target.setScaleY(this._startY + this._deltaY * t);
  }
}

export class CCScaleBy extends CCScaleTo {
  static actionWithDuration(duration, sx, sy = sx) {
    return new CCScaleBy(duration, sx, sy);
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    this._deltaX = this._startX * this._endX - this._startX;
    this._deltaY = this._startY * this._endY - this._startY;
  }
}

export class CCFadeTo extends CCActionInterval {
  static actionWithDuration(duration, opacity) {
    return new CCFadeTo(duration, opacity);
  }

  constructor(duration, toOpacity) {
    super(duration);
    this._toOpacity = toOpacity;
    this._fromOpacity = 255;
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    this._fromOpacity = target.opacity;
  }

  update(t) {
    if (!this.target) return;
    this.target.setOpacity(this._fromOpacity + (this._toOpacity - this._fromOpacity) * t);
  }
}

export class CCFadeIn extends CCFadeTo {
  static actionWithDuration(duration) {
    return new CCFadeIn(duration);
  }
  constructor(duration) {
    super(duration, 255);
  }
}

export class CCFadeOut extends CCFadeTo {
  static actionWithDuration(duration) {
    return new CCFadeOut(duration);
  }
  constructor(duration) {
    super(duration, 0);
  }
}

export class CCRotateTo extends CCActionInterval {
  static actionWithDuration(duration, angle) {
    return new CCRotateTo(duration, angle);
  }

  constructor(duration, dstAngle) {
    super(duration);
    this._dstAngle = dstAngle;
    this._startAngle = 0;
    this._diffAngle = 0;
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    this._startAngle = target.rotation % 360;
    this._diffAngle = this._dstAngle - this._startAngle;
    if (this._diffAngle > 180) this._diffAngle -= 360;
    if (this._diffAngle < -180) this._diffAngle += 360;
  }

  update(t) {
    if (!this.target) return;
    this.target.setRotation(this._startAngle + this._diffAngle * t);
  }
}

export class CCRotateBy extends CCActionInterval {
  static actionWithDuration(duration, deltaAngle) {
    return new CCRotateBy(duration, deltaAngle);
  }

  constructor(duration, deltaAngle) {
    super(duration);
    this._deltaAngle = deltaAngle;
    this._startAngle = 0;
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    this._startAngle = target.rotation;
  }

  update(t) {
    if (!this.target) return;
    this.target.setRotation(this._startAngle + this._deltaAngle * t);
  }
}

export class CCTintTo extends CCActionInterval {
  static actionWithDuration(duration, r, g, b) {
    return new CCTintTo(duration, r, g, b);
  }

  constructor(duration, r, g, b) {
    super(duration);
    this._to = { r, g, b };
    this._from = { r: 255, g: 255, b: 255 };
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    const c = target.color;
    this._from = { r: c.r, g: c.g, b: c.b };
  }

  update(t) {
    if (!this.target) return;
    this.target.setColor({
      r: Math.round(this._from.r + (this._to.r - this._from.r) * t),
      g: Math.round(this._from.g + (this._to.g - this._from.g) * t),
      b: Math.round(this._from.b + (this._to.b - this._from.b) * t),
    });
  }
}

export class CCEaseAction extends CCActionInterval {
  constructor(innerAction, rate = 2) {
    super(innerAction ? innerAction.duration : 0);
    this.innerAction = innerAction;
    this.rate = rate;
  }

  startWithTarget(target) {
    super.startWithTarget(target);
    if (this.innerAction) this.innerAction.startWithTarget(target);
  }

  stop() {
    if (this.innerAction) this.innerAction.stop();
    super.stop();
  }
}

export class CCEaseOut extends CCEaseAction {
  static actionWithAction(action, rate = 2) {
    return new CCEaseOut(action, rate);
  }
  update(t) {
    if (this.innerAction) {
      this.innerAction.update(Math.pow(t, 1 / this.rate));
    }
  }
}

export class CCEaseIn extends CCEaseAction {
  static actionWithAction(action, rate = 2) {
    return new CCEaseIn(action, rate);
  }
  update(t) {
    if (this.innerAction) {
      this.innerAction.update(Math.pow(t, this.rate));
    }
  }
}

export class CCEaseInOut extends CCEaseAction {
  static actionWithAction(action, rate = 2) {
    return new CCEaseInOut(action, rate);
  }
  update(t) {
    if (!this.innerAction) return;
    const x = t * 2;
    if (x < 1) {
      this.innerAction.update(0.5 * Math.pow(x, this.rate));
    } else {
      this.innerAction.update(1 - 0.5 * Math.pow(2 - x, this.rate));
    }
  }
}

export class CCEaseSineOut extends CCEaseAction {
  static actionWithAction(action) { return new CCEaseSineOut(action); }
  update(t) { if (this.innerAction) this.innerAction.update(Math.sin(t * Math.PI * 0.5)); }
}

export class CCEaseSineIn extends CCEaseAction {
  static actionWithAction(action) { return new CCEaseSineIn(action); }
  update(t) { if (this.innerAction) this.innerAction.update(-Math.cos(t * Math.PI * 0.5) + 1); }
}

export class CCEaseSineInOut extends CCEaseAction {
  static actionWithAction(action) { return new CCEaseSineInOut(action); }
  update(t) { if (this.innerAction) this.innerAction.update(-0.5 * (Math.cos(Math.PI * t) - 1)); }
}

export class CCActionManager {
  constructor() {
    this._targets = new Map(); // target -> { actions: [], paused: false }
  }

  addAction(action, target, paused = false) {
    if (!action || !target) return;
    let rec = this._targets.get(target);
    if (!rec) {
      rec = { actions: [], paused: !!paused };
      this._targets.set(target, rec);
    }
    rec.actions.push(action);
    action.startWithTarget(target);
  }

  removeAction(action) {
    if (!action || !action.originalTarget) return;
    const rec = this._targets.get(action.originalTarget);
    if (!rec) return;
    const idx = rec.actions.indexOf(action);
    if (idx !== -1) {
      action.stop();
      rec.actions.splice(idx, 1);
    }
  }

  removeActionByTag(tag, target) {
    const rec = this._targets.get(target);
    if (!rec) return;
    for (let i = rec.actions.length - 1; i >= 0; i--) {
      if (rec.actions[i].tag === tag) {
        rec.actions[i].stop();
        rec.actions.splice(i, 1);
        break;
      }
    }
  }

  getActionByTag(tag, target) {
    const rec = this._targets.get(target);
    if (!rec) return null;
    for (let i = 0; i < rec.actions.length; i++) {
      if (rec.actions[i].tag === tag) return rec.actions[i];
    }
    return null;
  }

  numberOfRunningActionsInTarget(target) {
    const rec = this._targets.get(target);
    return rec ? rec.actions.length : 0;
  }

  removeAllActionsFromTarget(target) {
    const rec = this._targets.get(target);
    if (!rec) return;
    for (let i = 0; i < rec.actions.length; i++) {
      rec.actions[i].stop();
    }
    rec.actions.length = 0;
    this._targets.delete(target);
  }

  removeAllActions() {
    for (const rec of this._targets.values()) {
      for (let i = 0; i < rec.actions.length; i++) {
        rec.actions[i].stop();
      }
    }
    this._targets.clear();
  }

  update(dt) {
    const entries = Array.from(this._targets.entries());
    for (let i = 0; i < entries.length; i++) {
      const [target, rec] = entries[i];
      if (!this._targets.has(target) || rec.paused) continue;

      const actions = rec.actions.slice();
      for (let j = 0; j < actions.length; j++) {
        const action = actions[j];
        if (!rec.actions.includes(action)) continue;
        action.step(dt);
        if (action.isDone()) {
          action.stop();
          const idx = rec.actions.indexOf(action);
          if (idx !== -1) rec.actions.splice(idx, 1);
        }
      }

      if (rec.actions.length === 0) {
        this._targets.delete(target);
      }
    }
  }
}
