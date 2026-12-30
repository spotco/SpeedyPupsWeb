import {
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  CGSizeMake,
  CGSizeZero,
  CGRectMake,
  CC_RECT_PIXELS_TO_POINTS,
  CC_POINT_PIXELS_TO_POINTS,
  CC_SIZE_PIXELS_TO_POINTS,
  ccWHITE,
  CCTextAlignmentLeft,
  CCTextAlignmentCenter,
  CCTextAlignmentRight,
} from './GLRenderer.js';
import { CCTexture2D, CCTextureCache } from './CCTexture.js';
import { CCNode } from './CCNode.js';
import { CCSprite } from './CCSprite.js';

// Track live CCLabelTTF instances so they re-rasterize once 'Carton Six' webfont finishes loading
const _liveTTFLabels = new Set();
let _fontsReadyHooked = false;

function hookFontsReady() {
  if (_fontsReadyHooked) return;
  _fontsReadyHooked = true;
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      for (const lbl of _liveTTFLabels) {
        lbl._dirty = true;
        lbl._updateTexture();
      }
    });
  }
}

export class CCLabelTTF extends CCSprite {
  static labelWithString(str, arg2 = 'Carton Six', arg3 = 16, arg4 = CGSizeZero, arg5 = CCTextAlignmentLeft) {
    // Support both (str, fontName, fontSize, dimensions, hAlignment)
    // and Obj-C (str, dimensions, hAlignment, fontName, fontSize)
    if (typeof arg2 === 'object' && arg2 !== null && 'width' in arg2) {
      return new this(str, arg4 || 'Carton Six', arg5 || 16, arg2, arg3 || CCTextAlignmentLeft);
    }
    return new this(str, arg2, arg3, arg4, arg5);
  }

  constructor(str = '', fontName = 'Carton Six', fontSize = 16, dimensions = CGSizeZero, hAlignment = CCTextAlignmentLeft) {
    super();
    hookFontsReady();

    this._string = str != null ? String(str) : '';
    this._fontName = fontName || 'Carton Six';
    this._fontSize = fontSize || 16;
    this._dimensions = dimensions
      ? CGSizeMake(dimensions.width || 0, dimensions.height || 0)
      : CGSizeMake(0, 0);
    this._hAlignment = hAlignment || CCTextAlignmentLeft;
    this._canvas = null;
    this._ctx = null;
    this._ownTexture = null;
    this._dirty = true;

    _liveTTFLabels.add(this);
    this._updateTexture();
  }

  cleanup() {
    _liveTTFLabels.delete(this);
    if (this._ownTexture) {
      this._ownTexture.dispose();
      this._ownTexture = null;
    }
    this._texture = null;
    this._dirty = true;
    super.cleanup();
  }

  onEnter() {
    super.onEnter();
    _liveTTFLabels.add(this);
    if (this._dirty || ((!this._ownTexture || !this._ownTexture.loaded) && this._string && this._string.length > 0)) {
      this._dirty = true;
      this._updateTexture();
    }
  }

  draw(renderer, worldMatrix) {
    if (this._dirty || ((!this._ownTexture || !this._ownTexture.loaded) && this._string && this._string.length > 0)) {
      this._dirty = true;
      this._updateTexture();
    }
    super.draw(renderer, worldMatrix);
  }

  get string() { return this._string; }
  set string(val) { this.setString(val); }

  setString(str) {
    const s = str != null ? String(str) : '';
    if (this._string === s && !this._dirty && this._ownTexture && this._ownTexture.loaded) return;
    this._string = s;
    this._dirty = true;
    this._updateTexture();
  }

  set_label(str) {
    this.setString(str);
  }

  setFontName(name) {
    if (this._fontName === name) return;
    this._fontName = name || 'Carton Six';
    this._dirty = true;
    this._updateTexture();
  }

  setFontSize(size) {
    if (this._fontSize === size) return;
    this._fontSize = size || 16;
    this._dirty = true;
    this._updateTexture();
  }

  setDimensions(dim) {
    const w = dim ? (dim.width || 0) : 0;
    const h = dim ? (dim.height || 0) : 0;
    if (this._dimensions.width === w && this._dimensions.height === h) return;
    this._dimensions = CGSizeMake(w, h);
    this._dirty = true;
    this._updateTexture();
  }

  setHorizontalAlignment(align) {
    if (this._hAlignment === align) return;
    this._hAlignment = align;
    this._dirty = true;
    this._updateTexture();
  }

  // Spotco CCLabelTTF chainable helpers
  set_scale(sc) {
    this.setScale(sc);
    return this;
  }

  anchor_pt(pt) {
    this.setAnchorPoint(pt);
    return this;
  }

  set_dimensions(dim) {
    this.setDimensions(dim);
    return this;
  }

  set_textalign(align) {
    this.setHorizontalAlignment(align);
    return this;
  }

  set_fontname(fontname, size) {
    this._fontName = fontname || 'Carton Six';
    this._fontSize = size || 16;
    this._dirty = true;
    this._updateTexture();
    return this;
  }

  _wrapLines(ctx, text, maxWidthPx) {
    const paragraphs = text.split('\n');
    const lines = [];
    for (let p = 0; p < paragraphs.length; p++) {
      const para = paragraphs[p];
      if (!maxWidthPx || maxWidthPx <= 0) {
        lines.push(para);
        continue;
      }
      const words = para.split(' ');
      let current = '';
      for (let i = 0; i < words.length; i++) {
        const word = words[i];
        const test = current ? `${current} ${word}` : word;
        if (current && ctx.measureText(test).width > maxWidthPx) {
          lines.push(current);
          current = word;
        } else {
          current = test;
        }
      }
      lines.push(current);
    }
    return lines;
  }

  _updateTexture() {
    if (!this._dirty && this._ownTexture && this._ownTexture.loaded) return;
    this._dirty = false;

    if (typeof document === 'undefined') return;
    _liveTTFLabels.add(this);
    const scale = CC_CONTENT_SCALE_FACTOR();
    const fontPx = Math.max(1, Math.round(this._fontSize * scale));
    const fontSpec = `${fontPx}px '${this._fontName}', sans-serif`;

    if (!this._canvas) {
      this._canvas = document.createElement('canvas');
      this._ctx = this._canvas.getContext('2d');
    }
    const ctx = this._ctx;
    ctx.font = fontSpec;

    const str = this._string;
    if (!str) {
      this._canvas.width = 2;
      this._canvas.height = 2;
      ctx.clearRect(0, 0, 2, 2);
      if (!this._ownTexture) {
        this._ownTexture = CCTexture2D.fromCanvas(this._canvas);
      } else {
        this._ownTexture.setCanvasSource(this._canvas);
      }
      this.setTexture(this._ownTexture);
      this.setTextureRect(CGRectMake(0, 0, 0, 0), false);
      return;
    }

    const dimWPx = this._dimensions.width > 0 ? Math.round(this._dimensions.width * scale) : 0;
    const dimHPx = this._dimensions.height > 0 ? Math.round(this._dimensions.height * scale) : 0;
    const lines = this._wrapLines(ctx, str, dimWPx);

    const lineHeight = Math.ceil(fontPx * 1.2);
    const padX = Math.ceil(scale * 2);
    const padY = Math.ceil(scale * 2);

    let maxLineW = 0;
    for (let i = 0; i < lines.length; i++) {
      const m = ctx.measureText(lines[i]);
      if (m.width > maxLineW) maxLineW = m.width;
    }

    const canvasW = Math.max(2, dimWPx > 0 ? dimWPx : Math.ceil(maxLineW) + padX * 2);
    const canvasH = Math.max(2, dimHPx > 0 ? dimHPx : Math.ceil(lines.length * lineHeight) + padY * 2);

    if (this._canvas.width !== canvasW || this._canvas.height !== canvasH) {
      this._canvas.width = canvasW;
      this._canvas.height = canvasH;
    } else {
      ctx.clearRect(0, 0, canvasW, canvasH);
    }

    ctx.font = fontSpec;
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'top';

    if (this._hAlignment === CCTextAlignmentCenter) {
      ctx.textAlign = 'center';
    } else if (this._hAlignment === CCTextAlignmentRight) {
      ctx.textAlign = 'right';
    } else {
      ctx.textAlign = 'left';
    }

    const drawX = this._hAlignment === CCTextAlignmentCenter
      ? canvasW * 0.5
      : this._hAlignment === CCTextAlignmentRight
        ? canvasW - padX
        : padX;

    const totalTextH = lines.length * lineHeight;
    const startY = dimHPx > 0 ? Math.max(padY, (canvasH - totalTextH) * 0.5) : padY;

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], drawX, startY + i * lineHeight);
    }

    if (!this._ownTexture) {
      this._ownTexture = CCTexture2D.fromCanvas(this._canvas);
    } else {
      this._ownTexture.setCanvasSource(this._canvas);
    }
    this._texture = this._ownTexture;
    this.setTextureRect(CGRectMake(0, 0, canvasW / scale, canvasH / scale), false);
  }
}

export class CCLabelTTF_Pooled extends CCLabelTTF {
  static _repoolHandler = null;

  static setRepoolHandler(fn) {
    CCLabelTTF_Pooled._repoolHandler = fn;
  }

  repool() {
    if (CCLabelTTF_Pooled._repoolHandler) {
      CCLabelTTF_Pooled._repoolHandler(this);
    } else if (this.parent) {
      this.removeFromParentAndCleanup(false);
    }
  }
}

// ============================================================================
// AngelCode BMFont parser & CCLabelBMFont
// ============================================================================

const _bmFontConfigs = new Map();
const _bmFontPromises = new Map();

function resolveFontPath(fntFile) {
  if (!fntFile) return '';
  if (fntFile.startsWith('assets/') || fntFile.startsWith('/')) return fntFile;
  return `assets/fonts/${fntFile}`;
}

function parseBMFontText(text) {
  const config = {
    lineHeight: 15,
    base: 12,
    size: 13,
    atlasFile: '',
    chars: new Map(),
    kernings: new Map(),
  };

  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (line.startsWith('info ')) {
      const mSize = /size=(\d+)/.exec(line);
      if (mSize) config.size = parseInt(mSize[1], 10);
    } else if (line.startsWith('common ')) {
      const mLH = /lineHeight=(\d+)/.exec(line);
      const mBase = /base=(\d+)/.exec(line);
      if (mLH) config.lineHeight = parseInt(mLH[1], 10);
      if (mBase) config.base = parseInt(mBase[1], 10);
    } else if (line.startsWith('page ')) {
      const mFile = /file="([^"]+)"/.exec(line);
      if (mFile) config.atlasFile = mFile[1];
    } else if (line.startsWith('char ')) {
      const id = /id=(-?\d+)/.exec(line);
      if (!id) continue;
      const x = /x=(-?\d+)/.exec(line);
      const y = /y=(-?\d+)/.exec(line);
      const w = /width=(-?\d+)/.exec(line);
      const h = /height=(-?\d+)/.exec(line);
      const xoff = /xoffset=(-?\d+)/.exec(line);
      const yoff = /yoffset=(-?\d+)/.exec(line);
      const xadv = /xadvance=(-?\d+)/.exec(line);
      config.chars.set(parseInt(id[1], 10), {
        x: x ? parseInt(x[1], 10) : 0,
        y: y ? parseInt(y[1], 10) : 0,
        width: w ? parseInt(w[1], 10) : 0,
        height: h ? parseInt(h[1], 10) : 0,
        xoffset: xoff ? parseInt(xoff[1], 10) : 0,
        yoffset: yoff ? parseInt(yoff[1], 10) : 0,
        xadvance: xadv ? parseInt(xadv[1], 10) : 0,
      });
    } else if (line.startsWith('kerning ')) {
      const first = /first=(-?\d+)/.exec(line);
      const second = /second=(-?\d+)/.exec(line);
      const amount = /amount=(-?\d+)/.exec(line);
      if (first && second && amount) {
        const key = (parseInt(first[1], 10) << 16) | (parseInt(second[1], 10) & 0xffff);
        config.kernings.set(key, parseInt(amount[1], 10));
      }
    }
  }
  return config;
}

function loadBMFontConfig(fntFile) {
  const key = fntFile;
  if (_bmFontConfigs.has(key)) {
    return Promise.resolve(_bmFontConfigs.get(key));
  }
  if (_bmFontPromises.has(key)) {
    return _bmFontPromises.get(key);
  }

  const url = resolveFontPath(fntFile);
  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
      return res.text();
    })
    .then((txt) => {
      const cfg = parseBMFontText(txt);
      cfg.texture = CCTextureCache.sharedTextureCache().addImage(cfg.atlasFile);
      _bmFontConfigs.set(key, cfg);
      return cfg;
    })
    .catch((err) => {
      console.warn(`[CCLabelBMFont] Failed to load ${url}:`, err);
      return null;
    });

  _bmFontPromises.set(key, promise);
  return promise;
}

export class CCLabelBMFont extends CCNode {
  static preloadFonts() {
    return Promise.all([
      loadBMFontConfig('carton_six_13.fnt'),
      loadBMFontConfig('carton_six_30.fnt'),
    ]);
  }

  static labelWithString(str, fntFile = 'carton_six_13.fnt', width = -1, alignment = CCTextAlignmentLeft) {
    return new CCLabelBMFont(str, fntFile, width, alignment);
  }

  constructor(str = '', fntFile = 'carton_six_13.fnt', width = -1, alignment = CCTextAlignmentLeft) {
    super();
    this.setAnchorPoint(ccp(0.5, 0.5));
    this.cascadeColorEnabled = true;
    this.cascadeOpacityEnabled = true;

    this._initialString = str != null ? String(str) : '';
    this._string = this._initialString;
    this._fntFile = fntFile || 'carton_six_13.fnt';
    this._width = width !== undefined ? width : -1;
    this._alignment = alignment || CCTextAlignmentLeft;

    this._config = _bmFontConfigs.get(this._fntFile) || null;
    this._glyphSprites = [];
    this._fallbackLabel = null;

    if (this._config && this._config.texture && this._config.texture.loaded) {
      this._rebuild();
    } else {
      this._setupFallback();
      loadBMFontConfig(this._fntFile).then((cfg) => {
        if (!cfg) return;
        this._config = cfg;
        const onTexReady = () => {
          this._removeFallback();
          this._rebuild();
        };
        if (cfg.texture && cfg.texture.loaded) {
          onTexReady();
        } else if (cfg.texture) {
          cfg.texture.onLoad(onTexReady);
        }
      });
    }
  }

  get string() { return this._initialString; }
  set string(val) { this.setString(val); }

  setString(str) {
    const s = str != null ? String(str) : '';
    this._initialString = s;
    this._string = s;
    if (this._config && this._config.texture && this._config.texture.loaded) {
      this._rebuild();
    } else {
      this._updateFallback();
    }
  }

  set_label(str) {
    if (this._initialString !== String(str)) {
      this.setString(str);
    }
  }

  setWidth(width) {
    this._width = width;
    if (this._config && this._config.texture && this._config.texture.loaded) {
      this._rebuild();
    } else {
      this._updateFallback();
    }
  }

  setAlignment(alignment) {
    this._alignment = alignment;
    if (this._config && this._config.texture && this._config.texture.loaded) {
      this._rebuild();
    } else {
      this._updateFallback();
    }
  }

  _approxFontSize() {
    if (this._fntFile && this._fntFile.includes('30')) return 15;
    return 6.5;
  }

  _setupFallback() {
    if (this._fallbackLabel) return;
    const dim = this._width > 0 ? CGSizeMake(this._width, 0) : CGSizeZero;
    this._fallbackLabel = CCLabelTTF.labelWithString(
      this._initialString,
      'Carton Six',
      this._approxFontSize(),
      dim,
      this._alignment
    );
    this._fallbackLabel.setAnchorPoint(ccp(0, 0));
    this.addChild(this._fallbackLabel);
    this.setContentSize(this._fallbackLabel.contentSize);
  }

  _updateFallback() {
    if (!this._fallbackLabel) {
      this._setupFallback();
      return;
    }
    if (this._width > 0) {
      this._fallbackLabel.setDimensions(CGSizeMake(this._width, 0));
    }
    this._fallbackLabel.setHorizontalAlignment(this._alignment);
    this._fallbackLabel.setString(this._initialString);
    this.setContentSize(this._fallbackLabel.contentSize);
  }

  _removeFallback() {
    if (this._fallbackLabel) {
      this.removeChild(this._fallbackLabel, true);
      this._fallbackLabel = null;
    }
  }

  _kerning(first, second) {
    if (!this._config || !this._config.kernings.size) return 0;
    const key = (first << 16) | (second & 0xffff);
    return this._config.kernings.get(key) || 0;
  }

  _wrapBMString(str, maxWidthPts) {
    if (!maxWidthPts || maxWidthPts <= 0) return str;
    const scale = CC_CONTENT_SCALE_FACTOR();
    const maxWidthPx = maxWidthPts * scale;
    const cfg = this._config;

    const measureWordPx = (word) => {
      let w = 0;
      let prev = -1;
      for (let i = 0; i < word.length; i++) {
        const code = word.charCodeAt(i);
        const def = cfg.chars.get(code);
        if (!def) continue;
        w += def.xadvance + this._kerning(prev, code);
        prev = code;
      }
      return w;
    };

    const spaceDef = cfg.chars.get(32);
    const spaceAdv = spaceDef ? spaceDef.xadvance : 4;

    const paragraphs = str.split('\n');
    const outLines = [];
    for (let p = 0; p < paragraphs.length; p++) {
      const words = paragraphs[p].split(' ');
      let curLine = '';
      let curWidthPx = 0;
      for (let i = 0; i < words.length; i++) {
        const word = words[i];
        const wordPx = measureWordPx(word);
        if (curLine && curWidthPx + spaceAdv + wordPx > maxWidthPx) {
          outLines.push(curLine);
          curLine = word;
          curWidthPx = wordPx;
        } else {
          if (curLine) {
            curLine += ' ' + word;
            curWidthPx += spaceAdv + wordPx;
          } else {
            curLine = word;
            curWidthPx = wordPx;
          }
        }
      }
      outLines.push(curLine);
    }
    return outLines.join('\n');
  }

  _rebuild() {
    const cfg = this._config;
    if (!cfg || !cfg.texture) return;

    this._string = this._width > 0
      ? this._wrapBMString(this._initialString, this._width)
      : this._initialString;

    // Hide existing glyph sprites for reuse
    for (let i = 0; i < this._glyphSprites.length; i++) {
      this._glyphSprites[i].visible = false;
    }

    const str = this._string;
    if (!str.length) {
      this.setContentSize(0, 0);
      return;
    }

    const lines = str.split('\n');
    const quantityOfLines = lines.length;
    const totalHeightPx = cfg.lineHeight * quantityOfLines;

    let longestLinePx = 0;
    let lastFontDef = null;
    const lineGlyphs = [];
    const lineWidthsPx = [];

    let spritePoolIdx = 0;
    let nextY = -(cfg.lineHeight - cfg.lineHeight * quantityOfLines);

    for (let li = 0; li < lines.length; li++) {
      const lineStr = lines[li];
      let nextX = 0;
      let prev = -1;
      const glyphsOnLine = [];

      for (let ci = 0; ci < lineStr.length; ci++) {
        const code = lineStr.charCodeAt(ci);
        const def = cfg.chars.get(code);
        if (!def) continue;

        const kern = this._kerning(prev, code);
        lastFontDef = def;

        if (def.width > 0 && def.height > 0) {
          const rectPts = CC_RECT_PIXELS_TO_POINTS(CGRectMake(def.x, def.y, def.width, def.height));
          let spr = this._glyphSprites[spritePoolIdx];
          if (!spr) {
            spr = CCSprite.spriteWithTexture(cfg.texture, rectPts);
            this._glyphSprites.push(spr);
            this.addChild(spr, spritePoolIdx, spritePoolIdx);
          } else {
            spr.visible = true;
            spr.setTexture(cfg.texture);
            spr.setTextureRect(rectPts, false);
          }
          spritePoolIdx++;

          const yOff = cfg.lineHeight - def.yoffset;
          const posPx = {
            x: nextX + def.xoffset + def.width * 0.5 + kern,
            y: nextY + yOff - def.height * 0.5,
          };
          spr.setPosition(CC_POINT_PIXELS_TO_POINTS(posPx));
          spr.updateDisplayedColor(this.displayedColor);
          spr.updateDisplayedOpacity(this.displayedOpacity);
          glyphsOnLine.push(spr);
        }

        nextX += def.xadvance + kern;
        prev = code;
      }

      if (nextX > longestLinePx) longestLinePx = nextX;
      lineGlyphs.push(glyphsOnLine);
      lineWidthsPx.push(nextX);
      nextY -= cfg.lineHeight;
    }

    let finalW = longestLinePx;
    if (lastFontDef && lastFontDef.xadvance < lastFontDef.width) {
      finalW = longestLinePx + (lastFontDef.width - lastFontDef.xadvance);
    }

    const contentSizePts = CC_SIZE_PIXELS_TO_POINTS(CGSizeMake(finalW, totalHeightPx));
    this.setContentSize(contentSizePts);

    // Apply horizontal alignment across lines
    if (this._alignment !== CCTextAlignmentLeft) {
      const scale = CC_CONTENT_SCALE_FACTOR();
      for (let li = 0; li < lineGlyphs.length; li++) {
        const lineWPts = lineWidthsPx[li] / scale;
        let shift = 0;
        if (this._alignment === CCTextAlignmentCenter) {
          shift = (contentSizePts.width - lineWPts) * 0.5;
        } else if (this._alignment === CCTextAlignmentRight) {
          shift = contentSizePts.width - lineWPts;
        }
        if (shift !== 0) {
          const glyphs = lineGlyphs[li];
          for (let g = 0; g < glyphs.length; g++) {
            glyphs[g].setPosition(glyphs[g].position.x + shift, glyphs[g].position.y);
          }
        }
      }
    }
  }
}
