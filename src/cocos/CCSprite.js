import {
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  CGPointZero,
  CGSizeMake,
  CGRectMake,
  CGRectZero,
  CC_RECT_POINTS_TO_PIXELS,
} from './GLRenderer.js';
import { CCTextureCache } from './CCTexture.js';
import { CCNode } from './CCNode.js';

export class CCSpriteFrame {
  static frameWithTexture(texture, rect, rotated = false, offset = CGPointZero, originalSize = null) {
    return new CCSpriteFrame(texture, rect, rotated, offset, originalSize);
  }

  static frameWithTextureFilename(filename, rect, rotated = false, offset = CGPointZero, originalSize = null) {
    const tex = CCTextureCache.sharedTextureCache().addImage(filename);
    return new CCSpriteFrame(tex, rect, rotated, offset, originalSize);
  }

  constructor(texture, rect, rotated = false, offset = CGPointZero, originalSize = null) {
    this.texture = texture || null;
    const rx = rect ? (rect.origin ? rect.origin.x : (rect.x || 0)) : 0;
    const ry = rect ? (rect.origin ? rect.origin.y : (rect.y || 0)) : 0;
    const rw = rect ? (rect.size ? rect.size.width : (rect.width || 0)) : (texture ? texture.contentSize.width : 0);
    const rh = rect ? (rect.size ? rect.size.height : (rect.height || 0)) : (texture ? texture.contentSize.height : 0);
    this.rect = CGRectMake(rx, ry, rw, rh);
    this.rotated = !!rotated;
    this.offset = offset ? { x: offset.x, y: offset.y } : { x: 0, y: 0 };
    this.originalSize = originalSize
      ? CGSizeMake(originalSize.width, originalSize.height)
      : CGSizeMake(rw, rh);
  }
}

export class CCSpriteFrameCache {
  static _instance = null;
  static sharedSpriteFrameCache() {
    if (!CCSpriteFrameCache._instance) {
      CCSpriteFrameCache._instance = new CCSpriteFrameCache();
    }
    return CCSpriteFrameCache._instance;
  }

  constructor() {
    this._frames = new Map();
  }

  addSpriteFrame(frame, name) {
    this._frames.set(name, frame);
  }

  spriteFrameByName(name) {
    return this._frames.get(name) || null;
  }

  removeSpriteFrameByName(name) {
    this._frames.delete(name);
  }

  removeSpriteFrames() {
    this._frames.clear();
  }
}

export class CCSprite extends CCNode {
  static spriteWithTexture(tex, rect = null) {
    const spr = new this();
    spr.initWithTexture(tex, rect);
    return spr;
  }

  static spriteWithFile(filename, rect = null) {
    const tex = CCTextureCache.sharedTextureCache().addImage(filename);
    return this.spriteWithTexture(tex, rect);
  }

  static spriteWithSpriteFrame(frame) {
    const spr = new this();
    if (frame) {
      spr.setDisplayFrame(frame);
    }
    return spr;
  }

  static spriteWithSpriteFrameName(name) {
    const frame = CCSpriteFrameCache.sharedSpriteFrameCache().spriteFrameByName(name);
    return this.spriteWithSpriteFrame(frame);
  }

  constructor() {
    super();
    this.setAnchorPoint(ccp(0.5, 0.5));
    this._texture = null;
    this._rect = CGRectMake(0, 0, 0, 0);
    this._rectRotated = false;
    this._hasExplicitRect = false;
    this._unflippedOffset = { x: 0, y: 0 };
    this._offsetPosition = { x: 0, y: 0 };
    this._flipX = false;
    this._flipY = false;

    this._u0 = 0;
    this._v0 = 0;
    this._u1 = 1;
    this._v1 = 1;
    this._uvDirty = true;
  }

  initWithTexture(tex, rect = null) {
    this._texture = tex || null;
    if (rect) {
      this._hasExplicitRect = true;
      this.setTextureRect(rect, false);
    } else if (tex) {
      this._hasExplicitRect = false;
      if (tex.loaded) {
        const sz = tex.contentSize;
        this.setTextureRect(CGRectMake(0, 0, sz.width, sz.height), false);
      } else {
        tex.onLoad((loadedTex) => {
          if (this._texture === loadedTex && !this._hasExplicitRect) {
            const sz = loadedTex.contentSize;
            this.setTextureRect(CGRectMake(0, 0, sz.width, sz.height), false);
          } else if (this._texture === loadedTex) {
            this._uvDirty = true;
          }
        });
      }
    }
    return this;
  }

  get texture() { return this._texture; }
  set texture(tex) { this.setTexture(tex); }

  setTexture(tex) {
    this._texture = tex || null;
    this._uvDirty = true;
    if (tex && !this._hasExplicitRect) {
      if (tex.loaded) {
        const sz = tex.contentSize;
        this.setTextureRect(CGRectMake(0, 0, sz.width, sz.height), false);
      } else {
        tex.onLoad((loadedTex) => {
          if (this._texture === loadedTex && !this._hasExplicitRect) {
            const sz = loadedTex.contentSize;
            this.setTextureRect(CGRectMake(0, 0, sz.width, sz.height), false);
          } else if (this._texture === loadedTex) {
            this._uvDirty = true;
          }
        });
      }
    } else if (tex && !tex.loaded) {
      tex.onLoad(() => {
        this._uvDirty = true;
      });
    }
  }

  get textureRect() { return this._rect; }

  setTextureRect(rect, rotated = false, untrimmedSize = null) {
    if (!rect) return;
    const rx = rect.origin ? rect.origin.x : (rect.x || 0);
    const ry = rect.origin ? rect.origin.y : (rect.y || 0);
    const rw = rect.size ? rect.size.width : (rect.width || 0);
    const rh = rect.size ? rect.size.height : (rect.height || 0);

    this._hasExplicitRect = true;
    this._rect = CGRectMake(rx, ry, rw, rh);
    this._rectRotated = !!rotated;

    const csW = untrimmedSize ? untrimmedSize.width : rw;
    const csH = untrimmedSize ? untrimmedSize.height : rh;
    this.setContentSize(csW, csH);
    this._updateOffsetPosition();
    this._uvDirty = true;
  }

  setDisplayFrame(frame) {
    if (!frame) return;
    this._unflippedOffset.x = frame.offset ? frame.offset.x : 0;
    this._unflippedOffset.y = frame.offset ? frame.offset.y : 0;
    if (frame.texture && frame.texture !== this._texture) {
      this._texture = frame.texture;
      if (!frame.texture.loaded) {
        frame.texture.onLoad(() => { this._uvDirty = true; });
      }
    }
    this.setTextureRect(frame.rect, frame.rotated, frame.originalSize);
  }

  displayedFrame() {
    return new CCSpriteFrame(
      this._texture,
      this._rect,
      this._rectRotated,
      this._unflippedOffset,
      this._contentSize
    );
  }

  get flipX() { return this._flipX; }
  set flipX(v) {
    const b = !!v;
    if (this._flipX !== b) {
      this._flipX = b;
      this._updateOffsetPosition();
    }
  }

  get flipY() { return this._flipY; }
  set flipY(v) {
    const b = !!v;
    if (this._flipY !== b) {
      this._flipY = b;
      this._updateOffsetPosition();
    }
  }

  setFlipX(v) { this.flipX = v; }
  setFlipY(v) { this.flipY = v; }

  _updateOffsetPosition() {
    let rx = this._unflippedOffset.x;
    let ry = this._unflippedOffset.y;
    if (this._flipX) rx = -rx;
    if (this._flipY) ry = -ry;
    this._offsetPosition.x = rx + (this._contentSize.width - this._rect.size.width) * 0.5;
    this._offsetPosition.y = ry + (this._contentSize.height - this._rect.size.height) * 0.5;
  }

  _updateUVs() {
    const tex = this._texture;
    if (!tex || !tex.loaded || tex.pixelsWide <= 0 || tex.pixelsHigh <= 0) return;

    const rectPx = CC_RECT_POINTS_TO_PIXELS(this._rect);
    const atlasW = tex.pixelsWide;
    const atlasH = tex.pixelsHigh;

    if (this._rectRotated) {
      this._u0 = rectPx.origin.x / atlasW;
      this._u1 = (rectPx.origin.x + rectPx.size.height) / atlasW;
      this._v0 = rectPx.origin.y / atlasH;
      this._v1 = (rectPx.origin.y + rectPx.size.width) / atlasH;
    } else {
      this._u0 = rectPx.origin.x / atlasW;
      this._u1 = (rectPx.origin.x + rectPx.size.width) / atlasW;
      this._v0 = rectPx.origin.y / atlasH;
      this._v1 = (rectPx.origin.y + rectPx.size.height) / atlasH;
    }
    this._uvDirty = false;
  }

  draw(renderer, worldMatrix) {
    const tex = this._texture;
    if (!tex || !tex.loaded) return;
    if (this._uvDirty) {
      this._updateUVs();
    }
    const w = this._rect.size.width;
    const h = this._rect.size.height;
    if (w <= 0 || h <= 0) return;

    renderer.drawSprite(
      tex,
      this._u0,
      this._v0,
      this._u1,
      this._v1,
      w,
      h,
      worldMatrix,
      this.displayedColor,
      this.displayedOpacity,
      this._rectRotated,
      this._flipX,
      this._flipY,
      this._offsetPosition.x,
      this._offsetPosition.y
    );
  }
}

// Mirrors Common.m CSF_CCSprite: multiplies underlying CCNode scale by CC_CONTENT_SCALE_FACTOR()
export class CSF_CCSprite extends CCSprite {
  constructor() {
    super();
    this._scf = { x: 1, y: 1 };
    this.csf_setScale(1);
  }

  initWithTexture(tex, rect = null) {
    super.initWithTexture(tex, rect);
    this.csf_setScale(1);
    return this;
  }

  csf_setScale(scale) {
    this._scf.x = scale;
    this._scf.y = scale;
    super.setScale(scale * CC_CONTENT_SCALE_FACTOR());
  }

  csf_scale() { return this._scf.x; }
  csf_scaleX() { return this._scf.x; }
  csf_scaleY() { return this._scf.y; }

  csf_setScaleX(s) {
    this._scf.x = s;
    super.setScaleX(this._scf.x * CC_CONTENT_SCALE_FACTOR());
  }

  csf_setScaleY(s) {
    this._scf.y = s;
    super.setScaleY(this._scf.y * CC_CONTENT_SCALE_FACTOR());
  }
}

// Mirrors RepeatFillSprite.m
export class RepeatFillSprite extends CCSprite {
  static cons_tex(tex, rect, rep) {
    const spr = new RepeatFillSprite();
    return spr.cons_tex(tex, rect, rep);
  }

  cons_tex(tex, rect, rep) {
    for (let i = 0; i < rep; i++) {
      const subspr = CCSprite.spriteWithTexture(tex, rect);
      subspr.setAnchorPoint(ccp(0, 1));
      subspr.setPosition(ccp(i * subspr.boundingBox().size.width - i, 0));
      this.addChild(subspr);
    }
    return this;
  }
}

// Lightweight CCSpriteBatchNode (WebGL2 GLRenderer batches consecutive same-texture quads automatically)
export class CCSpriteBatchNode extends CCNode {
  static batchNodeWithTexture(tex) {
    return new CCSpriteBatchNode(tex);
  }

  constructor(tex = null) {
    super();
    this.texture = tex;
  }
}

// Mirrors BatchSpriteManager.m
export class BatchSpriteManager {
  static _texResolver = null;

  static setTextureResolver(fn) {
    BatchSpriteManager._texResolver = fn;
  }

  static cons(sur) {
    return new BatchSpriteManager(sur);
  }

  constructor(sur) {
    this.tex_key_to_batch_node = new Map();
    this.sur = sur;
  }

  _isBatchable(node) {
    return node &&
      typeof node.is_batched_sprite === 'function' &&
      node.is_batched_sprite() &&
      typeof node.get_batch_sprite_tex_key === 'function' &&
      typeof node.get_render_ord === 'function';
  }

  key_from_batchable(obj) {
    return `${obj.get_batch_sprite_tex_key()}_${obj.get_render_ord()}`;
  }

  addChild(node, z = 0) {
    if (this._isBatchable(node)) {
      const key = this.key_from_batchable(node);
      if (!this.tex_key_to_batch_node.has(key)) {
        this.make_batchnode_texkey(node.get_batch_sprite_tex_key(), node.get_render_ord(), key);
      }
      const parent = this.tex_key_to_batch_node.get(key);
      parent.addChild(node);
    } else {
      this.sur.addChild(node, z);
    }
  }

  make_batchnode_texkey(texkey, ord, key) {
    const tex = BatchSpriteManager._texResolver
      ? BatchSpriteManager._texResolver(texkey)
      : CCTextureCache.sharedTextureCache().textureForKey(texkey);
    const neu = CCSpriteBatchNode.batchNodeWithTexture(tex);
    this.tex_key_to_batch_node.set(key, neu);
    this.sur.addChild(neu, ord);
  }

  removeChild(node, cleanup = false) {
    if (this._isBatchable(node)) {
      const key = this.key_from_batchable(node);
      const parent = this.tex_key_to_batch_node.get(key);
      if (!parent) {
        console.warn('[BatchSpriteManager] ERROR REMOVING FROM NONEXISTENT BATCH SPRITE:', key);
        return;
      }
      parent.removeChild(node, true);
    } else {
      this.sur.removeChild(node, cleanup);
    }
  }

  setColor(color) {
    for (let i = 0; i < this.sur.children.length; i++) {
      const child = this.sur.children[i];
      if (typeof child.setColor === 'function') {
        child.setColor(color);
      }
    }
    for (const batchnode of this.tex_key_to_batch_node.values()) {
      for (let i = 0; i < batchnode.children.length; i++) {
        const child = batchnode.children[i];
        if (typeof child.setColor === 'function') {
          child.setColor(color);
        }
      }
    }
  }
}
