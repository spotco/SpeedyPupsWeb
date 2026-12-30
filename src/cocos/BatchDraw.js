import { ccWHITE, GLRenderer } from './GLRenderer.js';
import { CCTexture2D } from './CCTexture.js';
import { CCNode } from './CCNode.js';

export class GLRenderObject {
  constructor(texture = null, pts = 4) {
    this.texture = texture;
    this.isalloc = texture ? 1 : 0;
    this.pts = pts;
    this.tri_pts = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];
    this.tex_pts = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];
  }
}

class BatchJob {
  static cons_tex(tex) {
    return new BatchJob(tex);
  }

  constructor(tex) {
    this.tex = tex;
    this.dord = 0;
    this.batch_ct = 0;
    this.cursize = 36;
    this.pvtx = new Float32Array(this.cursize * 2);
    this.ptex = new Float32Array(this.cursize * 2);
  }

  _growTo(newSize) {
    const nv = new Float32Array(newSize * 2);
    const nt = new Float32Array(newSize * 2);
    nv.set(this.pvtx);
    nt.set(this.ptex);
    this.pvtx = nv;
    this.ptex = nt;
    this.cursize = newSize;
  }

  add_obj(glObj) {
    const lim = glObj.pts === 4 ? 6 : 3;
    while (this.cursize < this.batch_ct + lim) {
      this._growTo(this.cursize * 2);
    }

    const tri = glObj.tri_pts;
    const tex = glObj.tex_pts;
    for (let i = 0; i < lim; i++) {
      const t = (i % 3) + ((i / 3) | 0);
      const idx = (this.batch_ct + i) * 2;
      this.pvtx[idx] = tri[t].x;
      this.pvtx[idx + 1] = tri[t].y;
      this.ptex[idx] = tex[t].x;
      this.ptex[idx + 1] = tex[t].y;
    }
    this.batch_ct += lim;
  }

  clear() {
    this.batch_ct = 0;
  }

  draw(renderer, worldMatrix) {
    if (this.batch_ct <= 0 || !this.tex) return;
    const gl = renderer.gl;
    renderer.drawTriangles(
      this.tex,
      this.pvtx,
      this.ptex,
      this.batch_ct,
      worldMatrix,
      ccWHITE,
      255,
      gl.REPEAT,
      gl.REPEAT
    );
  }
}

// Scratch buffers for drawRenderObj (max 6 vertices for a 4-point quad strip)
const _singleVtx = new Float32Array(12);
const _singleTex = new Float32Array(12);

export function drawRenderObj(obj, n_vtx, renderer = null, worldMatrix = null) {
  if (!obj || !obj.texture || !obj.isalloc) return;
  const ren = renderer || GLRenderer.current;
  const mat = worldMatrix || GLRenderer.currentMatrix;
  if (!ren || !mat) return;

  const count = n_vtx === 4 ? 6 : 3;
  const tri = obj.tri_pts;
  const tex = obj.tex_pts;
  for (let i = 0; i < count; i++) {
    const t = (i % 3) + ((i / 3) | 0);
    const idx = i * 2;
    _singleVtx[idx] = tri[t].x;
    _singleVtx[idx + 1] = tri[t].y;
    _singleTex[idx] = tex[t].x;
    _singleTex[idx + 1] = tex[t].y;
  }

  const gl = ren.gl;
  ren.drawTriangles(obj.texture, _singleVtx, _singleTex, count, mat, ccWHITE, 255, gl.REPEAT, gl.REPEAT);
}

// Mirrors BatchDraw.m
export class BatchDraw extends CCNode {
  static z_bucket = null;

  static cons() {
    if (!BatchDraw.z_bucket) {
      BatchDraw.z_bucket = [];
      for (let i = 0; i < 8; i++) {
        BatchDraw.z_bucket.push([]);
      }
    }
  }

  static add(glObj, texKey, zOrd, dOrd) {
    if (!BatchDraw.z_bucket) BatchDraw.cons();
    while (BatchDraw.z_bucket.length <= zOrd) {
      BatchDraw.z_bucket.push([]);
    }
    if (!BatchDraw.z_bucket[zOrd]) {
      BatchDraw.z_bucket[zOrd] = [];
    }

    const tex = typeof texKey === 'number'
      ? (CCTexture2D.getByName(texKey) || glObj.texture)
      : (texKey || glObj.texture);

    if (!tex) return;

    const zordList = BatchDraw.z_bucket[zOrd];
    for (let i = 0; i < zordList.length; i++) {
      const b = zordList[i];
      if (b.tex === tex && b.dord === dOrd) {
        b.add_obj(glObj);
        return;
      }
    }

    const nb = BatchJob.cons_tex(tex);
    nb.dord = dOrd;
    nb.add_obj(glObj);
    zordList.push(nb);
  }

  static sort_jobs() {
    if (!BatchDraw.z_bucket) return;
    for (let i = 0; i < BatchDraw.z_bucket.length; i++) {
      const list = BatchDraw.z_bucket[i];
      if (list) {
        list.sort((a, b) => a.dord - b.dord);
      }
    }
  }

  static clear() {
    if (!BatchDraw.z_bucket) return;
    for (let i = 0; i < BatchDraw.z_bucket.length; i++) {
      const jobs = BatchDraw.z_bucket[i];
      if (!jobs) continue;
      for (let j = 0; j < jobs.length; j++) {
        jobs[j].clear();
      }
    }
  }

  draw(renderer, worldMatrix) {
    if (!BatchDraw.z_bucket) return;
    const jobs = BatchDraw.z_bucket[this.zOrder];
    if (!jobs) return;
    for (let i = 0; i < jobs.length; i++) {
      jobs[i].draw(renderer, worldMatrix);
    }
  }
}
