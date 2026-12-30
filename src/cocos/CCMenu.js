import {
  ccp,
  CGRectMake,
  CGRectContainsPoint,
  ccc3,
  ccWHITE,
} from './GLRenderer.js';
import { CCNode, CCLayer } from './CCNode.js';
import { CCSprite } from './CCSprite.js';
import { CCScaleTo } from './CCAction.js';

const kCCZoomActionTag = 0xc0c05002;

export class CCMenuItem extends CCNode {
  static itemWithTarget(target, selector) {
    return new this(target, selector);
  }

  static itemWithBlock(block) {
    return new this(block);
  }

  constructor(targetOrBlock = null, selector = null) {
    super();
    this.setAnchorPoint(ccp(0.5, 0.5));
    this._isEnabled = true;
    this._isSelected = false;
    this._activeArea = CGRectMake(0, 0, 0, 0);
    this._callback = null;

    if (targetOrBlock && selector !== undefined && selector !== null) {
      this.setTarget(targetOrBlock, selector);
    } else if (typeof targetOrBlock === 'function') {
      this._callback = targetOrBlock;
    }
  }

  get isEnabled() { return this._isEnabled; }
  set isEnabled(v) { this.setIsEnabled(v); }
  setIsEnabled(enabled) {
    this._isEnabled = !!enabled;
  }

  get isSelected() { return this._isSelected; }

  get activeArea() { return this._activeArea; }
  set activeArea(r) { this._activeArea = r; }

  setContentSize(wOrSize, h) {
    super.setContentSize(wOrSize, h);
    this._activeArea = CGRectMake(0, 0, this._contentSize.width, this._contentSize.height);
  }

  // Cocos2D parent-space rect (subclasses like MRectCCMenuItemImage may override to expand hit area)
  rect() {
    const w = this._contentSize.width;
    const h = this._contentSize.height;
    return CGRectMake(
      this._position.x - w * this._anchorPoint.x,
      this._position.y - h * this._anchorPoint.y,
      w,
      h
    );
  }

  getHitAreaLocal() {
    const base = this._activeArea;
    if (this.rect !== CCMenuItem.prototype.rect) {
      const baseParent = CCMenuItem.prototype.rect.call(this);
      const customParent = this.rect();
      const dw = customParent.size.width - baseParent.size.width;
      const dh = customParent.size.height - baseParent.size.height;
      const dx = customParent.origin.x - baseParent.origin.x;
      const dy = customParent.origin.y - baseParent.origin.y;
      return CGRectMake(
        base.origin.x + dx,
        base.origin.y + dy,
        base.size.width + dw,
        base.size.height + dh
      );
    }
    return base;
  }

  setBlock(fn) {
    this._callback = fn;
  }

  setTarget(target, selector) {
    if (!target || !selector) {
      this._callback = null;
      return;
    }
    this._callback = (sender) => {
      if (typeof selector === 'function') {
        selector.call(target, sender);
      } else if (typeof target[selector] === 'function') {
        target[selector].call(target, sender);
      }
    };
  }

  selected() {
    this._isSelected = true;
  }

  unselected() {
    this._isSelected = false;
  }

  activate() {
    if (this._isEnabled && this._callback) {
      this._callback(this);
    }
  }
}

export class CCMenuItemSprite extends CCMenuItem {
  static itemWithNormalSprite(normalSprite, selectedSprite, disabledSpriteOrTarget = null, targetOrSelector = null, selector = null) {
    return this._createFromSprites(normalSprite, selectedSprite, disabledSpriteOrTarget, targetOrSelector, selector);
  }

  static itemFromNormalSprite(normalSprite, selectedSprite, disabledSpriteOrTarget = null, targetOrSelector = null, selector = null) {
    return this._createFromSprites(normalSprite, selectedSprite, disabledSpriteOrTarget, targetOrSelector, selector);
  }

  static _createFromSprites(normalSprite, selectedSprite, arg3, arg4, arg5) {
    let disabledSprite = null;
    let target = null;
    let sel = null;

    if (arg5 !== undefined && arg5 !== null) {
      // 5 args: (normal, selected, disabledSprite, target, selector)
      disabledSprite = arg3;
      target = arg4;
      sel = arg5;
    } else if (typeof arg3 === 'function' && (arg4 === undefined || arg4 === null)) {
      // 3 args: (normal, selected, block)
      target = arg3;
    } else if (arg3 instanceof CCNode && (arg4 === undefined || arg4 === null)) {
      // 3 args: (normal, selected, disabledSprite)
      disabledSprite = arg3;
    } else {
      // 4 args: (normal, selected, target, selector) — target may be a CCNode or ES6 class
      target = arg3;
      sel = arg4;
    }

    const item = new this(target, sel);
    item.initWithNormalSprite(normalSprite, selectedSprite, disabledSprite);
    return item;
  }

  constructor(targetOrBlock = null, selector = null) {
    super(targetOrBlock, selector);
    this._normalImage = null;
    this._selectedImage = null;
    this._disabledImage = null;
    this.cascadeColorEnabled = true;
    this.cascadeOpacityEnabled = true;
  }

  initWithNormalSprite(normalSprite, selectedSprite = null, disabledSprite = null) {
    this.normalImage = normalSprite;
    this.selectedImage = selectedSprite;
    this.disabledImage = disabledSprite;
    if (this._normalImage) {
      this.setContentSize(this._normalImage.contentSize);
    }
    this._updateImagesVisibility();
    return this;
  }

  get normalImage() { return this._normalImage; }
  set normalImage(img) {
    if (img === this._normalImage) return;
    if (this._normalImage) this.removeChild(this._normalImage, true);
    this._normalImage = img || null;
    if (this._normalImage) {
      this._normalImage.setAnchorPoint(ccp(0, 0));
      this.addChild(this._normalImage);
      this.setContentSize(this._normalImage.contentSize);
    }
    this._updateImagesVisibility();
  }

  get selectedImage() { return this._selectedImage; }
  set selectedImage(img) {
    if (img === this._selectedImage) return;
    if (this._selectedImage) this.removeChild(this._selectedImage, true);
    this._selectedImage = img || null;
    if (this._selectedImage) {
      this._selectedImage.setAnchorPoint(ccp(0, 0));
      this.addChild(this._selectedImage);
    }
    this._updateImagesVisibility();
  }

  get disabledImage() { return this._disabledImage; }
  set disabledImage(img) {
    if (img === this._disabledImage) return;
    if (this._disabledImage) this.removeChild(this._disabledImage, true);
    this._disabledImage = img || null;
    if (this._disabledImage) {
      this._disabledImage.setAnchorPoint(ccp(0, 0));
      this.addChild(this._disabledImage);
    }
    this._updateImagesVisibility();
  }

  _updateImagesVisibility() {
    if (this._isEnabled) {
      if (this._normalImage) this._normalImage.visible = !(this._isSelected && this._selectedImage);
      if (this._selectedImage) this._selectedImage.visible = !!(this._isSelected);
      if (this._disabledImage) this._disabledImage.visible = false;
    } else {
      if (this._disabledImage) {
        if (this._normalImage) this._normalImage.visible = false;
        if (this._selectedImage) this._selectedImage.visible = false;
        this._disabledImage.visible = true;
      } else {
        if (this._normalImage) this._normalImage.visible = true;
        if (this._selectedImage) this._selectedImage.visible = false;
      }
    }
  }

  selected() {
    super.selected();
    this._updateImagesVisibility();
  }

  unselected() {
    super.unselected();
    this._updateImagesVisibility();
  }

  setIsEnabled(enabled) {
    super.setIsEnabled(enabled);
    this._updateImagesVisibility();
  }
}

export class CCMenuItemImage extends CCMenuItemSprite {
  static itemWithNormalImage(normalFile, selectedFile = null, disabledFileOrTarget = null, targetOrSel = null, sel = null) {
    const normalSpr = normalFile ? CCSprite.spriteWithFile(normalFile) : null;
    const selectedSpr = selectedFile ? CCSprite.spriteWithFile(selectedFile) : null;
    let disabledSpr = null;
    let target = null;
    let selector = null;
    if (typeof disabledFileOrTarget === 'string') {
      disabledSpr = CCSprite.spriteWithFile(disabledFileOrTarget);
      target = targetOrSel;
      selector = sel;
    } else {
      target = disabledFileOrTarget;
      selector = targetOrSel;
    }
    const item = new this(target, selector);
    item.initWithNormalSprite(normalSpr, selectedSpr, disabledSpr);
    return item;
  }

  static itemFromNormalImage(normalFile, selectedFile = null, disabledFileOrTarget = null, targetOrSel = null, sel = null) {
    return this.itemWithNormalImage(normalFile, selectedFile, disabledFileOrTarget, targetOrSel, sel);
  }
}

export class CCMenuItemLabel extends CCMenuItem {
  static itemWithLabel(label, targetOrBlock = null, selector = null) {
    const item = new this(targetOrBlock, selector);
    item.label = label;
    return item;
  }

  constructor(targetOrBlock = null, selector = null) {
    super(targetOrBlock, selector);
    this._label = null;
    this._originalScale = 1;
    this._colorBackup = ccWHITE;
    this.disabledColor = ccc3(126, 126, 126);
    this.cascadeColorEnabled = true;
    this.cascadeOpacityEnabled = true;
  }

  get label() { return this._label; }
  set label(lbl) {
    if (lbl === this._label) return;
    if (this._label) this.removeChild(this._label, true);
    this._label = lbl || null;
    if (this._label) {
      this._label.setAnchorPoint(ccp(0, 0));
      this.addChild(this._label);
      this.setContentSize(this._label.contentSize);
    }
  }

  setString(str) {
    if (this._label && typeof this._label.setString === 'function') {
      this._label.setString(str);
      this.setContentSize(this._label.contentSize);
    }
  }

  activate() {
    if (this._isEnabled) {
      this.stopAllActions();
      this.setScale(this._originalScale);
      super.activate();
    }
  }

  selected() {
    if (!this._isEnabled) return;
    super.selected();
    const action = this.getActionByTag(kCCZoomActionTag);
    if (action) {
      this.stopAction(action);
    } else {
      this._originalScale = this.scale;
    }
    const zoom = CCScaleTo.actionWithDuration(0.1, this._originalScale * 1.2);
    zoom.tag = kCCZoomActionTag;
    this.runAction(zoom);
  }

  unselected() {
    if (!this._isEnabled) return;
    super.unselected();
    this.stopActionByTag(kCCZoomActionTag);
    const zoom = CCScaleTo.actionWithDuration(0.1, this._originalScale);
    zoom.tag = kCCZoomActionTag;
    this.runAction(zoom);
  }

  setIsEnabled(enabled) {
    if (this._isEnabled !== !!enabled && this._label) {
      if (!enabled) {
        this._colorBackup = this._label.color;
        this._label.setColor(this.disabledColor);
      } else {
        this._label.setColor(this._colorBackup);
      }
    }
    super.setIsEnabled(enabled);
  }
}

const kCCMenuStateWaiting = 0;
const kCCMenuStateTrackingTouch = 1;

export class CCMenu extends CCLayer {
  static menuWithItems(...items) {
    const menu = new CCMenu();
    for (let i = 0; i < items.length; i++) {
      if (items[i]) {
        menu.addChild(items[i]);
      }
    }
    return menu;
  }

  constructor() {
    super();
    this.isTouchEnabled = true;
    this.enabled = true;
    this.touchPriority = -128; // Cocos2D kCCMenuHandlerPriority
    this._state = kCCMenuStateWaiting;
    this._selectedItem = null;
    this.cascadeColorEnabled = true;
    this.cascadeOpacityEnabled = true;
  }

  onExit() {
    if (this._state === kCCMenuStateTrackingTouch) {
      if (this._selectedItem) this._selectedItem.unselected();
      this._state = kCCMenuStateWaiting;
      this._selectedItem = null;
    }
    super.onExit();
  }

  itemForPoint(worldPt) {
    this.sortAllChildren();
    // Iterate topmost child first
    for (let i = this.children.length - 1; i >= 0; i--) {
      const item = this.children[i];
      if (!(item instanceof CCMenuItem)) continue;
      if (!item.visible || !item.isEnabled) continue;

      const local = item.convertToNodeSpace(worldPt);
      const area = item.getHitAreaLocal();
      if (CGRectContainsPoint(area, local)) {
        return item;
      }
    }
    return null;
  }

  handleTouchBegan(worldPt) {
    if (this._state !== kCCMenuStateWaiting || !this.enabled || !this.isEffectivelyVisible()) {
      return false;
    }
    const item = this.itemForPoint(worldPt);
    if (item) {
      this._selectedItem = item;
      item.selected();
      this._state = kCCMenuStateTrackingTouch;
      return true;
    }
    return false;
  }

  handleTouchMoved(worldPt) {
    if (this._state !== kCCMenuStateTrackingTouch) return;
    const currentItem = this.itemForPoint(worldPt);
    if (currentItem !== this._selectedItem) {
      if (this._selectedItem) this._selectedItem.unselected();
      this._selectedItem = currentItem;
      if (this._selectedItem) this._selectedItem.selected();
    }
  }

  handleTouchEnded(worldPt) {
    if (this._state !== kCCMenuStateTrackingTouch) return;
    const item = this._selectedItem;
    this._selectedItem = null;
    this._state = kCCMenuStateWaiting;
    if (item) {
      item.unselected();
      const over = this.itemForPoint(worldPt);
      if (over === item) {
        item.activate();
      }
    }
  }

  handleTouchCancelled() {
    if (this._state !== kCCMenuStateTrackingTouch) return;
    if (this._selectedItem) this._selectedItem.unselected();
    this._selectedItem = null;
    this._state = kCCMenuStateWaiting;
  }
}
