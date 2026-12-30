// Core Cocos2D geometry types, constants, 2D affine math, and WebGL2 2D renderer
// Coordinate system: bottom-left Y-up, logical 480x320 points, 960x640 Retina backing canvas (scale factor 2).

export const SCREEN_WIDTH = 480;
export const SCREEN_HEIGHT = 320;
export const CONTENT_SCALE_FACTOR = 2;

export function CC_CONTENT_SCALE_FACTOR() {
  return CONTENT_SCALE_FACTOR;
}

export const CCTextAlignmentLeft = 0;
export const CCTextAlignmentCenter = 1;
export const CCTextAlignmentRight = 2;
export const kCCTextAlignmentLeft = 0;
export const kCCTextAlignmentCenter = 1;
export const kCCTextAlignmentRight = 2;
export const UITextAlignmentLeft = 0;
export const UITextAlignmentCenter = 1;
export const UITextAlignmentRight = 2;

export function ccp(x, y) {
  return { x: x || 0, y: y || 0 };
}

export function CGPointMake(x, y) {
  return { x: x || 0, y: y || 0 };
}

export const CGPointZero = Object.freeze({ x: 0, y: 0 });

export function CGSizeMake(width, height) {
  return { width: width || 0, height: height || 0 };
}

export const CGSizeZero = Object.freeze({ width: 0, height: 0 });

export class CGRect {
  constructor(x = 0, y = 0, width = 0, height = 0) {
    this.origin = { x, y };
    this.size = { width, height };
  }
  get x() { return this.origin.x; }
  set x(v) { this.origin.x = v; }
  get y() { return this.origin.y; }
  set y(v) { this.origin.y = v; }
  get width() { return this.size.width; }
  set width(v) { this.size.width = v; }
  get height() { return this.size.height; }
  set height(v) { this.size.height = v; }
  clone() {
    return new CGRect(this.origin.x, this.origin.y, this.size.width, this.size.height);
  }
}

export function CGRectMake(x, y, width, height) {
  return new CGRect(x || 0, y || 0, width || 0, height || 0);
}

export const CGRectZero = Object.freeze(new CGRect(0, 0, 0, 0));

export function CGRectContainsPoint(rect, pt) {
  if (!rect || !pt) return false;
  const rx = rect.origin ? rect.origin.x : (rect.x || 0);
  const ry = rect.origin ? rect.origin.y : (rect.y || 0);
  const rw = rect.size ? rect.size.width : (rect.width || 0);
  const rh = rect.size ? rect.size.height : (rect.height || 0);
  return pt.x >= rx && pt.x <= rx + rw && pt.y >= ry && pt.y <= ry + rh;
}

export function CGRectIntersectsRect(a, b) {
  if (!a || !b) return false;
  const ax = a.origin ? a.origin.x : (a.x || 0);
  const ay = a.origin ? a.origin.y : (a.y || 0);
  const aw = a.size ? a.size.width : (a.width || 0);
  const ah = a.size ? a.size.height : (a.height || 0);
  const bx = b.origin ? b.origin.x : (b.x || 0);
  const by = b.origin ? b.origin.y : (b.y || 0);
  const bw = b.size ? b.size.width : (b.width || 0);
  const bh = b.size ? b.size.height : (b.height || 0);
  return !(ax + aw < bx || bx + bw < ax || ay + ah < by || by + bh < ay);
}

export function CC_RECT_PIXELS_TO_POINTS(rect) {
  const s = CONTENT_SCALE_FACTOR;
  const x = rect.origin ? rect.origin.x : (rect.x || 0);
  const y = rect.origin ? rect.origin.y : (rect.y || 0);
  const w = rect.size ? rect.size.width : (rect.width || 0);
  const h = rect.size ? rect.size.height : (rect.height || 0);
  return CGRectMake(x / s, y / s, w / s, h / s);
}

export function CC_RECT_POINTS_TO_PIXELS(rect) {
  const s = CONTENT_SCALE_FACTOR;
  const x = rect.origin ? rect.origin.x : (rect.x || 0);
  const y = rect.origin ? rect.origin.y : (rect.y || 0);
  const w = rect.size ? rect.size.width : (rect.width || 0);
  const h = rect.size ? rect.size.height : (rect.height || 0);
  return CGRectMake(x * s, y * s, w * s, h * s);
}

export function CC_POINT_PIXELS_TO_POINTS(pt) {
  const s = CONTENT_SCALE_FACTOR;
  return { x: pt.x / s, y: pt.y / s };
}

export function CC_SIZE_PIXELS_TO_POINTS(sz) {
  const s = CONTENT_SCALE_FACTOR;
  return { width: sz.width / s, height: sz.height / s };
}

export function ccc3(r, g, b) {
  return { r: r | 0, g: g | 0, b: b | 0 };
}

export function ccc4(r, g, b, a) {
  return { r: r | 0, g: g | 0, b: b | 0, a: a | 0 };
}

export const ccWHITE = Object.freeze({ r: 255, g: 255, b: 255 });
export const ccBLACK = Object.freeze({ r: 0, g: 0, b: 0 });
export const ccRED = Object.freeze({ r: 255, g: 0, b: 0 });
export const ccGREEN = Object.freeze({ r: 0, g: 255, b: 0 });
export const ccBLUE = Object.freeze({ r: 0, g: 0, b: 255 });
export const ccYELLOW = Object.freeze({ r: 255, g: 255, b: 0 });

export function clampf(value, minInclusive, maxInclusive) {
  if (minInclusive > maxInclusive) {
    const t = minInclusive;
    minInclusive = maxInclusive;
    maxInclusive = t;
  }
  return value < minInclusive ? minInclusive : value > maxInclusive ? maxInclusive : value;
}

// 2D 3x3 affine matrix stored as 6-element Float32Array [a, b, c, d, tx, ty]
// Represents:
//   [ a  c  tx ] [ x ]   [ a*x + c*y + tx ]
//   [ b  d  ty ] [ y ] = [ b*x + d*y + ty ]
//   [ 0  0  1  ] [ 1 ]   [       1        ]
export const Mat3 = {
  identity(out) {
    const m = out || new Float32Array(6);
    m[0] = 1; m[1] = 0;
    m[2] = 0; m[3] = 1;
    m[4] = 0; m[5] = 0;
    return m;
  },

  clone(m) {
    const out = new Float32Array(6);
    out[0] = m[0]; out[1] = m[1];
    out[2] = m[2]; out[3] = m[3];
    out[4] = m[4]; out[5] = m[5];
    return out;
  },

  // out = parent * child
  multiply(parent, child, out) {
    const m = out || new Float32Array(6);
    const pa = parent[0], pb = parent[1], pc = parent[2], pd = parent[3], ptx = parent[4], pty = parent[5];
    const ca = child[0], cb = child[1], cc = child[2], cd = child[3], ctx = child[4], cty = child[5];
    m[0] = pa * ca + pc * cb;
    m[1] = pb * ca + pd * cb;
    m[2] = pa * cc + pc * cd;
    m[3] = pb * cc + pd * cd;
    m[4] = pa * ctx + pc * cty + ptx;
    m[5] = pb * ctx + pd * cty + pty;
    return m;
  },

  translate(m, tx, ty, out) {
    const r = out || new Float32Array(6);
    const a = m[0], b = m[1], c = m[2], d = m[3];
    r[0] = a; r[1] = b; r[2] = c; r[3] = d;
    r[4] = a * tx + c * ty + m[4];
    r[5] = b * tx + d * ty + m[5];
    return r;
  },

  // Positive rotationDeg is CLOCKWISE in degrees in Cocos2D Y-up space
  rotateCW(m, rotationDeg, out) {
    const r = out || new Float32Array(6);
    const rad = -rotationDeg * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const a = m[0], b = m[1], c = m[2], d = m[3], tx = m[4], ty = m[5];
    r[0] = a * cos + c * sin;
    r[1] = b * cos + d * sin;
    r[2] = c * cos - a * sin;
    r[3] = d * cos - b * sin;
    r[4] = tx;
    r[5] = ty;
    return r;
  },

  scale(m, sx, sy, out) {
    const r = out || new Float32Array(6);
    r[0] = m[0] * sx;
    r[1] = m[1] * sx;
    r[2] = m[2] * sy;
    r[3] = m[3] * sy;
    r[4] = m[4];
    r[5] = m[5];
    return r;
  },

  invert(m, out) {
    const r = out || new Float32Array(6);
    const a = m[0], b = m[1], c = m[2], d = m[3], tx = m[4], ty = m[5];
    const det = a * d - b * c;
    if (Math.abs(det) < 1e-10) {
      return Mat3.identity(r);
    }
    const invDet = 1 / det;
    r[0] = d * invDet;
    r[1] = -b * invDet;
    r[2] = -c * invDet;
    r[3] = a * invDet;
    r[4] = (c * ty - d * tx) * invDet;
    r[5] = (b * tx - a * ty) * invDet;
    return r;
  },

  transformPoint(m, pt) {
    return {
      x: m[0] * pt.x + m[2] * pt.y + m[4],
      y: m[1] * pt.x + m[3] * pt.y + m[5],
    };
  },
};

const VERTEX_SHADER_SRC = `#version 300 es
precision highp float;

layout(location = 0) in vec2 a_pos;
layout(location = 1) in vec2 a_uv;
layout(location = 2) in vec4 a_color;

uniform vec2 u_resolution;

out vec2 v_uv;
out vec4 v_color;

void main() {
  vec2 ndc = (a_pos / u_resolution) * 2.0 - 1.0;
  gl_Position = vec4(ndc, 0.0, 1.0);
  v_uv = a_uv;
  v_color = a_color;
}
`;

const FRAGMENT_SHADER_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
in vec4 v_color;

uniform sampler2D u_tex;
uniform int u_useTex;

out vec4 outColor;

void main() {
  if (u_useTex == 1) {
    vec4 texColor = texture(u_tex, v_uv);
    outColor = texColor * v_color;
  } else {
    outColor = v_color;
  }
}
`;

// Interleaved vertex format: x, y, u, v, r, g, b, a (8 floats = 32 bytes per vertex)
const FLOATS_PER_VERTEX = 8;
const MAX_BATCH_VERTICES = 16384;

export class GLRenderer {
  static current = null;
  static currentMatrix = Mat3.identity();

  constructor(canvas) {
    this.canvas = canvas || document.getElementById('game-canvas');
    if (!this.canvas) {
      throw new Error('GLRenderer: #game-canvas not found');
    }

    this.logicalWidth = SCREEN_WIDTH;
    this.logicalHeight = SCREEN_HEIGHT;
    this.backingWidth = SCREEN_WIDTH * CONTENT_SCALE_FACTOR;
    this.backingHeight = SCREEN_HEIGHT * CONTENT_SCALE_FACTOR;

    this.canvas.width = this.backingWidth;
    this.canvas.height = this.backingHeight;

    const gl = this.canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) {
      throw new Error('GLRenderer: WebGL2 context unavailable');
    }
    this.gl = gl;

    this._initProgram();
    this._initBuffers();
    this._initGLState();

    // Dynamic batch state
    this._batchData = new Float32Array(MAX_BATCH_VERTICES * FLOATS_PER_VERTEX);
    this._batchVertexCount = 0;
    this._batchTex = null;
    this._batchUseTex = -1;
    this._batchWrapS = gl.CLAMP_TO_EDGE;
    this._batchWrapT = gl.CLAMP_TO_EDGE;

    // Scissor stack in logical points { x, y, w, h }
    this._scissorStack = [];

    // Stats
    this.drawCalls = 0;

    // Stage rotation (0, 90, -90) for mobile force-orientation
    this.stageRotationDeg = 0;

    GLRenderer.current = this;
    this._setupResize();
  }

  _compileShader(type, src) {
    const gl = this.gl;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Shader compile error: ${info}`);
    }
    return shader;
  }

  _initProgram() {
    const gl = this.gl;
    const vs = this._compileShader(gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = this._compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(prog);
      throw new Error(`Program link error: ${info}`);
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    this.program = prog;
    this.uResolution = gl.getUniformLocation(prog, 'u_resolution');
    this.uTex = gl.getUniformLocation(prog, 'u_tex');
    this.uUseTex = gl.getUniformLocation(prog, 'u_useTex');
  }

  _initBuffers() {
    const gl = this.gl;
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);

    this.vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, MAX_BATCH_VERTICES * FLOATS_PER_VERTEX * 4, gl.DYNAMIC_DRAW);

    const stride = FLOATS_PER_VERTEX * 4;
    // a_pos (vec2)
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);
    // a_uv (vec2)
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, stride, 8);
    // a_color (vec4)
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, stride, 16);

    gl.bindVertexArray(null);
  }

  _initGLState() {
    const gl = this.gl;
    gl.viewport(0, 0, this.backingWidth, this.backingHeight);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

    gl.useProgram(this.program);
    gl.uniform2f(this.uResolution, this.logicalWidth, this.logicalHeight);
    gl.uniform1i(this.uTex, 0);
  }

  setStageRotation(deg) {
    this.stageRotationDeg = deg === 90 ? 90 : deg === -90 ? -90 : 0;
    this.resize();
  }

  getStageRotation() {
    return this.stageRotationDeg;
  }

  resize() {
    if (this._onResize) {
      this._onResize();
    }
  }

  _setupResize() {
    const resize = () => {
      const container = this.canvas.parentElement || document.body;
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      const targetAspect = this.logicalWidth / this.logicalHeight; // 1.5 (3:2)
      if (Math.abs(this.stageRotationDeg) === 90) {
        let w = ch;
        let h = w / targetAspect;
        if (h > cw) {
          h = cw;
          w = h * targetAspect;
        }
        this.canvas.style.width = `${Math.floor(w)}px`;
        this.canvas.style.height = `${Math.floor(h)}px`;
        this.canvas.style.transform = `translate(-50%, -50%) rotate(${this.stageRotationDeg}deg)`;
      } else {
        let w = cw;
        let h = w / targetAspect;
        if (h > ch) {
          h = ch;
          w = h * targetAspect;
        }
        this.canvas.style.width = `${Math.floor(w)}px`;
        this.canvas.style.height = `${Math.floor(h)}px`;
        this.canvas.style.transform = 'translate(-50%, -50%)';
      }
    };
    this._onResize = resize;
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => {
      resize();
      requestAnimationFrame(resize);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', resize);
    }
    const container = this.canvas.parentElement;
    if (container && typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(resize);
      this._resizeObserver.observe(container);
    }
    resize();
  }

  beginFrame(r = 0, g = 0, b = 0, a = 1) {
    const gl = this.gl;
    GLRenderer.current = this;
    this.drawCalls = 0;
    this._batchVertexCount = 0;
    this._batchTex = null;
    this._batchUseTex = -1;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.backingWidth, this.backingHeight);
    gl.disable(gl.SCISSOR_TEST);
    this._scissorStack.length = 0;

    gl.clearColor(r, g, b, a);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);
    gl.uniform2f(this.uResolution, this.logicalWidth, this.logicalHeight);
  }

  endFrame() {
    this.flush();
    this.gl.bindVertexArray(null);
  }

  flush() {
    if (this._batchVertexCount === 0) return;
    const gl = this.gl;

    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);
    gl.uniform1i(this.uUseTex, this._batchUseTex === 1 ? 1 : 0);

    if (this._batchUseTex === 1 && this._batchTex) {
      const glTex = this._batchTex.ensureUploaded(gl);
      if (!glTex) {
        this._batchVertexCount = 0;
        return;
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, glTex);
      if (this._batchTex._boundWrapS !== this._batchWrapS) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, this._batchWrapS);
        this._batchTex._boundWrapS = this._batchWrapS;
      }
      if (this._batchTex._boundWrapT !== this._batchWrapT) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, this._batchWrapT);
        this._batchTex._boundWrapT = this._batchWrapT;
      }
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    const sub = this._batchData.subarray(0, this._batchVertexCount * FLOATS_PER_VERTEX);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, sub);
    gl.drawArrays(gl.TRIANGLES, 0, this._batchVertexCount);

    this.drawCalls++;
    this._batchVertexCount = 0;
  }

  _prepareBatch(useTex, tex, wrapS, wrapT, verticesNeeded) {
    if (
      this._batchVertexCount + verticesNeeded > MAX_BATCH_VERTICES ||
      this._batchUseTex !== useTex ||
      (useTex === 1 && (this._batchTex !== tex || this._batchWrapS !== wrapS || this._batchWrapT !== wrapT))
    ) {
      this.flush();
      this._batchUseTex = useTex;
      this._batchTex = useTex === 1 ? tex : null;
      this._batchWrapS = wrapS;
      this._batchWrapT = wrapT;
    }
  }

  _pushVertex(x, y, u, v, r, g, b, a) {
    const o = this._batchVertexCount * FLOATS_PER_VERTEX;
    const d = this._batchData;
    d[o] = x;
    d[o + 1] = y;
    d[o + 2] = u;
    d[o + 3] = v;
    d[o + 4] = r;
    d[o + 5] = g;
    d[o + 6] = b;
    d[o + 7] = a;
    this._batchVertexCount++;
  }

  // Draws a textured quad from local (offsetX, offsetY) with size (w, h) transformed by `matrix`.
  // u0,v0 = top-left in PNG UV space (v=0 is top of PNG, v=1 is bottom of PNG)
  // u1,v1 = bottom-right in PNG UV space.
  // Supports TexturePacker `rotated` (90 deg CW), `flipX`, `flipY`.
  drawSprite(tex, u0, v0, u1, v1, w, h, matrix, color = ccWHITE, opacity = 255, rotated = false, flipX = false, flipY = false, offsetX = 0, offsetY = 0) {
    if (!tex || !tex.loaded || w <= 0 || h <= 0 || opacity <= 0) return;
    const gl = this.gl;
    const wrapS = tex.wrapS || gl.CLAMP_TO_EDGE;
    const wrapT = tex.wrapT || gl.CLAMP_TO_EDGE;
    this._prepareBatch(1, tex, wrapS, wrapT, 6);

    const a = matrix[0], b = matrix[1], c = matrix[2], d = matrix[3], tx = matrix[4], ty = matrix[5];
    const x1 = offsetX;
    const y1 = offsetY;
    const x2 = offsetX + w;
    const y2 = offsetY + h;

    // 4 corners in world space
    const blx = a * x1 + c * y1 + tx;
    const bly = b * x1 + d * y1 + ty;
    const brx = a * x2 + c * y1 + tx;
    const bry = b * x2 + d * y1 + ty;
    const tlx = a * x1 + c * y2 + tx;
    const tly = b * x1 + d * y2 + ty;
    const trx = a * x2 + c * y2 + tx;
    const try_ = b * x2 + d * y2 + ty;

    let blU, blV, brU, brV, tlU, tlV, trU, trV;
    if (rotated) {
      let left = u0, right = u1, top = v0, bottom = v1;
      if (flipX) { const t = top; top = bottom; bottom = t; }
      if (flipY) { const t = left; left = right; right = t; }
      blU = left;  blV = top;
      brU = left;  brV = bottom;
      tlU = right; tlV = top;
      trU = right; trV = bottom;
    } else {
      let left = u0, right = u1, top = v0, bottom = v1;
      if (flipX) { const t = left; left = right; right = t; }
      if (flipY) { const t = top; top = bottom; bottom = t; }
      blU = left;  blV = bottom;
      brU = right; brV = bottom;
      tlU = left;  tlV = top;
      trU = right; trV = top;
    }

    const r = (color ? color.r : 255) / 255;
    const g = (color ? color.g : 255) / 255;
    const bl = (color ? color.b : 255) / 255;
    const al = clampf(opacity, 0, 255) / 255;

    // Triangle 1: bl, br, tl
    this._pushVertex(blx, bly, blU, blV, r, g, bl, al);
    this._pushVertex(brx, bry, brU, brV, r, g, bl, al);
    this._pushVertex(tlx, tly, tlU, tlV, r, g, bl, al);
    // Triangle 2: br, tr, tl
    this._pushVertex(brx, bry, brU, brV, r, g, bl, al);
    this._pushVertex(trx, try_, trU, trV, r, g, bl, al);
    this._pushVertex(tlx, tly, tlU, tlV, r, g, bl, al);
  }

  // Draws a solid colored rectangle (0,0)-(w,h) transformed by `matrix`
  drawColorRect(w, h, matrix, r = 255, g = 255, b = 255, a = 255) {
    if (w <= 0 || h <= 0 || a <= 0) return;
    const gl = this.gl;
    this._prepareBatch(0, null, gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE, 6);

    const ma = matrix[0], mb = matrix[1], mc = matrix[2], md = matrix[3], tx = matrix[4], ty = matrix[5];
    const blx = tx;
    const bly = ty;
    const brx = ma * w + tx;
    const bry = mb * w + ty;
    const tlx = mc * h + tx;
    const tly = md * h + ty;
    const trx = ma * w + mc * h + tx;
    const try_ = mb * w + md * h + ty;

    const cr = r / 255;
    const cg = g / 255;
    const cb = b / 255;
    const ca = clampf(a, 0, 255) / 255;

    this._pushVertex(blx, bly, 0, 0, cr, cg, cb, ca);
    this._pushVertex(brx, bry, 0, 0, cr, cg, cb, ca);
    this._pushVertex(tlx, tly, 0, 0, cr, cg, cb, ca);

    this._pushVertex(brx, bry, 0, 0, cr, cg, cb, ca);
    this._pushVertex(trx, try_, 0, 0, cr, cg, cb, ca);
    this._pushVertex(tlx, tly, 0, 0, cr, cg, cb, ca);
  }

  // Draws textured triangles (verticesFloat32: [x0,y0,x1,y1,...], uvsFloat32: [u0,v0,u1,v1,...])
  // Uses gl.REPEAT by default (WebGL2 supports NPOT gl.REPEAT natively).
  drawTriangles(tex, verticesFloat32, uvsFloat32, vertexCount, matrix, color = ccWHITE, opacity = 255, wrapS = null, wrapT = null) {
    if (!tex || !tex.loaded || vertexCount <= 0 || opacity <= 0) return;
    const gl = this.gl;
    const ws = wrapS !== null ? wrapS : gl.REPEAT;
    const wt = wrapT !== null ? wrapT : gl.REPEAT;

    const a = matrix[0], b = matrix[1], c = matrix[2], d = matrix[3], tx = matrix[4], ty = matrix[5];
    const cr = (color ? color.r : 255) / 255;
    const cg = (color ? color.g : 255) / 255;
    const cb = (color ? color.b : 255) / 255;
    const ca = clampf(opacity, 0, 255) / 255;

    // Emit in chunks that fit MAX_BATCH_VERTICES (always multiples of 3)
    const maxChunk = Math.floor(MAX_BATCH_VERTICES / 3) * 3;
    let offset = 0;
    while (offset < vertexCount) {
      const count = Math.min(vertexCount - offset, maxChunk);
      this._prepareBatch(1, tex, ws, wt, count);
      for (let i = 0; i < count; i++) {
        const idx = (offset + i) * 2;
        const lx = verticesFloat32[idx];
        const ly = verticesFloat32[idx + 1];
        const wx = a * lx + c * ly + tx;
        const wy = b * lx + d * ly + ty;
        this._pushVertex(wx, wy, uvsFloat32[idx], uvsFloat32[idx + 1], cr, cg, cb, ca);
      }
      offset += count;
    }
  }

  // Scissor clipping in logical points (bottom-left Y-up)
  pushScissor(x, y, w, h) {
    this.flush();
    const s = CONTENT_SCALE_FACTOR;
    let sx = Math.round(x * s);
    let sy = Math.round(y * s);
    let sw = Math.round(w * s);
    let sh = Math.round(h * s);

    if (this._scissorStack.length > 0) {
      const prev = this._scissorStack[this._scissorStack.length - 1];
      const nx = Math.max(sx, prev.sx);
      const ny = Math.max(sy, prev.sy);
      const nx2 = Math.min(sx + sw, prev.sx + prev.sw);
      const ny2 = Math.min(sy + sh, prev.sy + prev.sh);
      sx = nx;
      sy = ny;
      sw = Math.max(0, nx2 - nx);
      sh = Math.max(0, ny2 - ny);
    }

    this._scissorStack.push({ sx, sy, sw, sh });
    const gl = this.gl;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(sx, sy, sw, sh);
  }

  popScissor() {
    this.flush();
    this._scissorStack.pop();
    const gl = this.gl;
    if (this._scissorStack.length > 0) {
      const top = this._scissorStack[this._scissorStack.length - 1];
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(top.sx, top.sy, top.sw, top.sh);
    } else {
      gl.disable(gl.SCISSOR_TEST);
    }
  }
}
