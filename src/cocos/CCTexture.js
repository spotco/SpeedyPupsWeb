import { CC_CONTENT_SCALE_FACTOR, CGSizeMake, GLRenderer } from './GLRenderer.js';

let _nextTextureName = 1;
const _texturesByName = new Map();

export class CCTexture2D {
  constructor() {
    this.name = _nextTextureName++;
    this._glTexture = null;
    this._source = null; // HTMLImageElement or HTMLCanvasElement waiting for upload or uploaded
    this._needsUpload = false;
    this.loaded = false;

    this.pixelsWide = 0;
    this.pixelsHigh = 0;
    this._contentSize = CGSizeMake(0, 0);

    // GL constants (WebGL2 standard numeric values so they work even before gl exists)
    this.minFilter = 0x2601; // GL_LINEAR
    this.magFilter = 0x2601; // GL_LINEAR
    this.wrapS = 0x812F;     // GL_CLAMP_TO_EDGE
    this.wrapT = 0x812F;     // GL_CLAMP_TO_EDGE
    this._boundWrapS = -1;
    this._boundWrapT = -1;
    this._paramsDirty = true;

    this._onLoadCallbacks = [];
    this.key = '';

    _texturesByName.set(this.name, this);
  }

  static getByName(name) {
    return _texturesByName.get(name) || null;
  }

  get contentSize() {
    return this._contentSize;
  }

  getContentSize() {
    return this._contentSize;
  }

  getContentSizeInPixels() {
    return CGSizeMake(this.pixelsWide, this.pixelsHigh);
  }

  onLoad(cb) {
    if (this.loaded) {
      cb(this);
    } else {
      this._onLoadCallbacks.push(cb);
    }
  }

  setImageSource(img) {
    this._source = img;
    this.pixelsWide = img.naturalWidth || img.width || 0;
    this.pixelsHigh = img.naturalHeight || img.height || 0;
    const s = CC_CONTENT_SCALE_FACTOR();
    this._contentSize = CGSizeMake(this.pixelsWide / s, this.pixelsHigh / s);
    this.loaded = this.pixelsWide > 0 && this.pixelsHigh > 0;
    this._needsUpload = this.loaded;
    this._paramsDirty = true;

    if (this.loaded && GLRenderer.current) {
      this.ensureUploaded(GLRenderer.current.gl);
    }

    if (this.loaded && this._onLoadCallbacks.length > 0) {
      const cbs = this._onLoadCallbacks.splice(0, this._onLoadCallbacks.length);
      for (let i = 0; i < cbs.length; i++) {
        cbs[i](this);
      }
    }
  }

  setCanvasSource(canvas) {
    this._source = canvas;
    this.pixelsWide = canvas.width || 0;
    this.pixelsHigh = canvas.height || 0;
    const s = CC_CONTENT_SCALE_FACTOR();
    this._contentSize = CGSizeMake(this.pixelsWide / s, this.pixelsHigh / s);
    this.loaded = this.pixelsWide > 0 && this.pixelsHigh > 0;
    this._needsUpload = this.loaded;
    this._paramsDirty = true;

    if (this.loaded && GLRenderer.current) {
      this.ensureUploaded(GLRenderer.current.gl);
    }
  }

  static fromCanvas(canvas) {
    const tex = new CCTexture2D();
    tex.setCanvasSource(canvas);
    return tex;
  }

  setTexParameters(params) {
    if (!params) return;
    if (params.minFilter !== undefined) this.minFilter = params.minFilter;
    if (params.magFilter !== undefined) this.magFilter = params.magFilter;
    if (params.wrapS !== undefined) this.wrapS = params.wrapS;
    if (params.wrapT !== undefined) this.wrapT = params.wrapT;
    this._paramsDirty = true;
  }

  setAntiAliasTexParameters() {
    this.minFilter = 0x2601; // GL_LINEAR
    this.magFilter = 0x2601; // GL_LINEAR
    this._paramsDirty = true;
  }

  setAliasTexParameters() {
    this.minFilter = 0x2600; // GL_NEAREST
    this.magFilter = 0x2600; // GL_NEAREST
    this._paramsDirty = true;
  }

  ensureUploaded(gl) {
    if (!this.loaded || !this._source) return null;
    if (!gl) {
      if (!GLRenderer.current) return null;
      gl = GLRenderer.current.gl;
    }

    if (!this._glTexture) {
      this._glTexture = gl.createTexture();
      this._needsUpload = true;
      this._paramsDirty = true;
    }

    if (this._needsUpload) {
      gl.bindTexture(gl.TEXTURE_2D, this._glTexture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this._source);
      this._needsUpload = false;
      this._paramsDirty = true;
    }

    if (this._paramsDirty) {
      gl.bindTexture(gl.TEXTURE_2D, this._glTexture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, this.minFilter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, this.magFilter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, this.wrapS);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, this.wrapT);
      this._boundWrapS = this.wrapS;
      this._boundWrapT = this.wrapT;
      this._paramsDirty = false;
    }

    return this._glTexture;
  }

  dispose() {
    if (this._glTexture && GLRenderer.current) {
      GLRenderer.current.gl.deleteTexture(this._glTexture);
    }
    this._glTexture = null;
    this._source = null;
    this.loaded = false;
    _texturesByName.delete(this.name);
  }
}

export class CCTextureCache {
  static _instance = null;

  static sharedTextureCache() {
    if (!CCTextureCache._instance) {
      CCTextureCache._instance = new CCTextureCache();
    }
    return CCTextureCache._instance;
  }

  constructor() {
    this._textures = new Map();
    this._promises = new Map();
  }

  resolvePath(filename) {
    if (!filename) return '';
    if (filename.startsWith('assets/') || filename.startsWith('/') || filename.startsWith('http://') || filename.startsWith('https://') || filename.startsWith('data:')) {
      return filename;
    }
    return `assets/img/${filename}`;
  }

  _normalizeKey(filename) {
    return filename || '';
  }

  addImage(filename) {
    const key = this._normalizeKey(filename);
    if (!key) return null;

    if (this._textures.has(key)) {
      return this._textures.get(key);
    }

    const url = this.resolvePath(key);
    const tex = new CCTexture2D();
    tex.key = key;
    this._textures.set(key, tex);

    const promise = new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        tex.setImageSource(img);
        resolve(tex);
      };
      img.onerror = (err) => {
        console.warn(`[CCTextureCache] Failed to load texture: ${url}`, err);
        reject(new Error(`Failed to load texture: ${url}`));
      };
      img.src = url;
    });

    this._promises.set(key, promise);
    // Avoid unhandled rejection if caller used sync addImage
    promise.catch(() => {});
    return tex;
  }

  addImageAsync(filename) {
    const key = this._normalizeKey(filename);
    if (!key) return Promise.resolve(null);

    if (this._textures.has(key)) {
      const existing = this._textures.get(key);
      if (existing.loaded) return Promise.resolve(existing);
      if (this._promises.has(key)) return this._promises.get(key);
    }

    this.addImage(key);
    return this._promises.get(key);
  }

  textureForKey(key) {
    return this._textures.get(this._normalizeKey(key)) || null;
  }

  removeTexture(tex) {
    if (!tex) return;
    for (const [k, v] of this._textures.entries()) {
      if (v === tex) {
        this._textures.delete(k);
        this._promises.delete(k);
        tex.dispose();
        break;
      }
    }
  }

  removeTextureForKey(key) {
    const k = this._normalizeKey(key);
    const tex = this._textures.get(k);
    if (tex) {
      this._textures.delete(k);
      this._promises.delete(k);
      tex.dispose();
    }
  }

  removeAllTextures() {
    for (const tex of this._textures.values()) {
      tex.dispose();
    }
    this._textures.clear();
    this._promises.clear();
  }

  getAllKeys() {
    return Array.from(this._textures.keys());
  }
}
