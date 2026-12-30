import { ccp, CGSizeMake } from '../../cocos/index.js';
import { Common, fccp } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { PolyLib, SATPoly } from '../../util/PolyLib.js';
import { Resource, TEX_SPIKE_VINE_BOTTOM, TEX_SPIKE_VINE_SECTION } from '../../util/Resource.js';
import { AudioManager, SFX_HIT } from '../../util/AudioManager.js';
import { CapeGameObject } from './CapeGameObject.js';

const BASE_IMG_WID = 64.0;
const BASE_IMG_HEI = 16.0;
const CENTER_IMG_WID = 56.0;
const CENTER_IMG_HEI = 128.0;

export class CapeGameSpikeVine extends CapeGameObject {
  static cons_pt1(pt1, pt2) {
    return CapeGameSpikeVine.node().cons_pt1(pt1, pt2);
  }

  constructor() {
    super();
    this.top = null;
    this.bottom = null;
    this.center = null;
    this.r_hitbox = new SATPoly([], 0);
    this.dir_vec = VecLib.cons_x(0, 0, 0);
    this.active = false;
  }

  cons_pt1(pt1, pt2) {
    this.setPosition(pt1);
    this.dir_vec = VecLib.cons_x(pt2.x - pt1.x, pt2.y - pt1.y, 0);
    this.cons_img();
    this.active = true;
    this.setScale(1);
    return this;
  }

  update(g) {
    if (!this.active) return;

    const p = g.player;
    const dist = Common.distanceBetween(this.position, p.position);
    if (dist > 2000) {
      this.setVisible(false);
    } else {
      this.setVisible(true);
    }

    const r_vine = this.get_hitpoly();
    let min_x = Infinity;
    let max_x = -Infinity;
    for (let i = 0; i < r_vine.length; i++) {
      min_x = Math.min(min_x, r_vine.pts[i].x);
      max_x = Math.max(max_x, r_vine.pts[i].x);
    }
    if (p.position.x < min_x || p.position.x > max_x) return;

    const r_playerhit = PolyLib.hitrect_to_poly(p.get_hitrect());
    if (PolyLib.poly_intersect_SAT(r_vine, r_playerhit)) {
      this.active = false;
      AudioManager.playsfx(SFX_HIT);
      g.do_get_hit();
      g.shake_for(15, 6);
      g.freeze_frame(6);
    }
  }

  get_hitpoly() {
    const pts = [];
    for (let i = 0; i < this.r_hitbox.length; i++) {
      pts.push(ccp(this.r_hitbox.pts[i].x + this.position.x, this.r_hitbox.pts[i].y + this.position.y));
    }
    return new SATPoly(pts, pts.length);
  }

  draw(renderer, worldMatrix) {
    super.draw(renderer, worldMatrix);
    Common.draw_renderobj(this.top, 4);
    Common.draw_renderobj(this.bottom, 4);
    Common.draw_renderobj(this.center, 4);
  }

  get_base_tex() {
    return Resource.get_tex(TEX_SPIKE_VINE_BOTTOM);
  }

  get_section_tex() {
    return Resource.get_tex(TEX_SPIKE_VINE_SECTION);
  }

  get_base_size() {
    return CGSizeMake(BASE_IMG_WID, BASE_IMG_HEI);
  }

  get_section_size() {
    return CGSizeMake(CENTER_IMG_WID, CENTER_IMG_HEI);
  }

  cons_img() {
    let tex = this.get_base_tex();
    let s = this.get_base_size();

    let normal = VecLib.cross(this.dir_vec, VecLib.Z_VEC());
    normal = VecLib.normalize(normal);
    normal = VecLib.scale(normal, s.width / 2);

    let r_dirv = VecLib.cons_x(this.dir_vec.x, this.dir_vec.y, 0);
    r_dirv = VecLib.normalize(r_dirv);
    r_dirv = VecLib.scale(r_dirv, -s.height);

    this.bottom = Common.neu_cons_render_obj(tex, 4);
    this.bottom.tri_pts[0] = fccp(-normal.x, -normal.y);
    this.bottom.tri_pts[1] = fccp(normal.x, normal.y);
    this.bottom.tri_pts[2] = fccp(-normal.x + r_dirv.x, -normal.y + r_dirv.y);
    this.bottom.tri_pts[3] = fccp(normal.x + r_dirv.x, normal.y + r_dirv.y);

    this.bottom.tex_pts[0] = fccp(0, 0);
    this.bottom.tex_pts[1] = fccp(1, 0);
    this.bottom.tex_pts[2] = fccp(0, 1);
    this.bottom.tex_pts[3] = fccp(1, 1);

    this.top = Common.neu_cons_render_obj(tex, 4);
    this.top.tri_pts[0] = fccp(-normal.x + this.dir_vec.x - r_dirv.x, -normal.y + this.dir_vec.y - r_dirv.y);
    this.top.tri_pts[1] = fccp(normal.x + this.dir_vec.x - r_dirv.x, normal.y + this.dir_vec.y - r_dirv.y);
    this.top.tri_pts[2] = fccp(-normal.x + this.dir_vec.x, -normal.y + this.dir_vec.y);
    this.top.tri_pts[3] = fccp(normal.x + this.dir_vec.x, normal.y + this.dir_vec.y);

    this.top.tex_pts[2] = fccp(0, 0);
    this.top.tex_pts[3] = fccp(0.95, 0);
    this.top.tex_pts[0] = fccp(0, 0.95);
    this.top.tex_pts[1] = fccp(0.95, 0.95);

    tex = this.get_section_tex();
    s = this.get_section_size();
    const bwid = (tex && tex.pixelsWide) || CENTER_IMG_WID;
    const bhei = (tex && tex.pixelsHigh) || CENTER_IMG_HEI;
    normal = VecLib.normalize(normal);
    normal = VecLib.scale(normal, bwid / 2);

    this.center = Common.neu_cons_render_obj(tex, 4);
    this.center.tri_pts[0] = fccp(-normal.x, -normal.y);
    this.center.tri_pts[1] = fccp(normal.x, normal.y);
    this.center.tri_pts[2] = fccp(-normal.x + this.dir_vec.x, -normal.y + this.dir_vec.y);
    this.center.tri_pts[3] = fccp(normal.x + this.dir_vec.x, normal.y + this.dir_vec.y);

    const len = VecLib.length(this.dir_vec);
    this.center.tex_pts[0] = fccp(0, 0);
    this.center.tex_pts[1] = fccp(s.width / bwid, 0);
    this.center.tex_pts[2] = fccp(0, (len / s.height) * (s.height / bhei));
    this.center.tex_pts[3] = fccp(s.width / bwid, (len / s.height) * (s.height / bhei));

    this.r_hitbox = PolyLib.cons_SATPoly_quad(
      ccp(this.center.tri_pts[0].x, this.center.tri_pts[0].y),
      ccp(this.center.tri_pts[1].x, this.center.tri_pts[1].y),
      ccp(this.center.tri_pts[3].x, this.center.tri_pts[3].y),
      ccp(this.center.tri_pts[2].x, this.center.tri_pts[2].y)
    );
  }
}
