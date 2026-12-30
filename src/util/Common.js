import {
    CC_CONTENT_SCALE_FACTOR,
    SCREEN_WIDTH,
    SCREEN_HEIGHT,
    ccp,
    CGSizeMake,
    CGRectMake,
    ccc3,
    clampf,
    CCTextAlignmentLeft,
    CCDirector,
    CCSprite,
    CCSpriteFrame,
    CCAnimation,
    CCAnimate,
    CCRepeatForever,
    CCLabelTTF,
    CCLabelTTF_Pooled,
    CCLabelBMFont,
    CCMenuItemImage,
    GLRenderObject,
    BatchDraw,
    drawRenderObj
} from '../cocos/index.js';
import { VecLib } from './Vec3D.js';
import { DataStore } from './DataStore.js';
import { ObjectPool } from './ObjectPool.js';
import { Resource } from './Resource.js';
import { FileCache } from './FileCache.js';

const ISLAND_NO_VALUE = -99999.0;
const KEY_UUID = 'key_uuid';

export function drp(a, b, div) {
    return a + (b - a) / div;
}

export function lerp(a, b, t) {
    return a + (b - a) * t;
}

export function sys_time() {
    return Math.floor(Date.now() / 1000);
}

export function SIG(n) {
    if (n > 0) return 1;
    if (n < 0) return -1;
    return 0;
}

export function pb(base, pctm) {
    return Math.floor(base + (255 - base) * pctm);
}

export function PCT_CCC3(R, G, B, PCTM) {
    return ccc3(pb(R, PCTM), pb(G, PCTM), pb(B, PCTM));
}

export function CGPointAdd(a, b) {
    return ccp(a.x + b.x, a.y + b.y);
}

export function CGPointDist(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
}

export function fCGPointMake(x, y) {
    return { x, y };
}

export function fccp(x, y) {
    return { x, y };
}

export function float_random(smallNumber, bigNumber) {
    return Math.random() * (bigNumber - smallNumber) + smallNumber;
}

export function int_random(s, l) {
    if (l <= 0) return s;
    return Math.floor(Math.random() * l) + s;
}

export function arr_random(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(Math.random() * arr.length)];
}

export function arr_shuffle(arr) {
    if (!arr || arr.length <= 1) return arr;
    for (let i = arr.length - 1; i >= 1; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = arr[j];
        arr[j] = arr[i];
        arr[i] = tmp;
    }
    return arr;
}

export function streq(a, b) {
    return a === b;
}

export class CallBack {
    constructor(target = null, selector = null) {
        this.target = target;
        this.selector = selector;
    }
}

export class TexRect {
    constructor(tex = null, rect = CGRectMake(0, 0, 0, 0)) {
        this.tex = tex;
        this.rect = rect;
    }

    static cons_tex(tex, rect) {
        return new TexRect(tex, rect);
    }
}

let _hasSetSdt = false;
let _sdt = 1 / 60.0;
let _lastSdt = 1 / 60.0;
let _doConstantDt = false;

function _fm_a_gt_b(a, b, delta) {
    return a - b > delta;
}

function _isFramemodctModified() {
    try {
        if (typeof CCDirector.is_framemodct_modified === 'function') {
            return CCDirector.is_framemodct_modified();
        }
        const dir = CCDirector.sharedDirector();
        if (dir && typeof dir.is_framemodct_modified === 'function') {
            return dir.is_framemodct_modified();
        }
    } catch (_) {}
    return false;
}

export class Common {
    static set_constant_dt(v) {
        _doConstantDt = Boolean(v);
    }

    static set_dt(dt) {
        if (!_hasSetSdt) {
            _hasSetSdt = true;
            _sdt = dt;
            _lastSdt = dt;
            return;
        }
        _lastSdt = _sdt;
        _sdt = dt;
        if (Math.abs(_sdt - _lastSdt) > 0.01) {
            _sdt = _lastSdt + 0.01 * SIG(_sdt - _lastSdt);
        }
    }

    static unset_dt() {
        _hasSetSdt = false;
    }

    static get_dt_Scale() {
        if (_doConstantDt || _isFramemodctModified()) return 1;
        return clampf(_sdt / (1 / 60.0), 0.25, 3);
    }

    static SCREEN() {
        return CGSizeMake(SCREEN_WIDTH, SCREEN_HEIGHT);
    }

    static screen_pctwid(pctwid, pcthei) {
        const scr = Common.SCREEN();
        return ccp(scr.width * pctwid, scr.height * pcthei);
    }

    static run_callback(c) {
        if (!c) return;
        if (typeof c === 'function') {
            c();
            return;
        }
        if (c.target != null) {
            if (typeof c.selector === 'function') {
                c.selector.call(c.target);
            } else if (typeof c.selector === 'string' && typeof c.target[c.selector] === 'function') {
                c.target[c.selector]();
            }
        } else if (typeof c.selector === 'function') {
            c.selector();
        } else {
            console.warn('Common.run_callback: callback target is null');
        }
    }

    static cons_callback(tar, sel) {
        return new CallBack(tar, sel);
    }

    static hitrect_cons_x1(x1, y1, x2, y2) {
        return { x1, y1, x2, y2 };
    }

    static hitrect_cons_wh(x1, y1, wid, hei) {
        return Common.hitrect_cons_x1(x1, y1, x1 + wid, y1 + hei);
    }

    static hitrect_to_cgrect(rect) {
        return CGRectMake(rect.x1, rect.y1, rect.x2 - rect.x1, rect.y2 - rect.y1);
    }

    static hitrect_get_pts(rect) {
        return [
            ccp(rect.x1, rect.y1),
            ccp(rect.x2, rect.y1),
            ccp(rect.x2, rect.y2),
            ccp(rect.x1, rect.y2)
        ];
    }

    static hitrect_touch(r1, r2) {
        return !(
            r1.x1 > r2.x2 ||
            r2.x1 > r1.x2 ||
            r1.y1 > r2.y2 ||
            r2.y1 > r1.y2
        );
    }

    static hitrect_to_string(r) {
        const cr = Common.hitrect_to_cgrect(r);
        return `{{${cr.origin.x}, ${cr.origin.y}}, {${cr.size.width}, ${cr.size.height}}}`;
    }

    static print_hitrect(l, msg = '') {
        console.log(`${msg} hitrect (${l.x1},${l.y1}) to (${l.x2},${l.y2})`);
    }

    static line_seg_intersection_a1(a1, a2, b1, b2) {
        const null_point = ccp(ISLAND_NO_VALUE, ISLAND_NO_VALUE);
        const Ax = a1.x;
        const Ay = a1.y;
        let Bx = a2.x;
        let By = a2.y;
        let Cx = b1.x;
        let Cy = b1.y;
        let Dx = b2.x;
        let Dy = b2.y;

        if ((Ax === Bx && Ay === By) || (Cx === Dx && Cy === Dy)) {
            return null_point;
        }

        Bx -= Ax;
        By -= Ay;
        Cx -= Ax;
        Cy -= Ay;
        Dx -= Ax;
        Dy -= Ay;

        const distAB = Math.sqrt(Bx * Bx + By * By);
        const theCos = Bx / distAB;
        const theSin = By / distAB;

        let newX = Cx * theCos + Cy * theSin;
        Cy = Cy * theCos - Cx * theSin;
        Cx = newX;

        newX = Dx * theCos + Dy * theSin;
        Dy = Dy * theCos - Dx * theSin;
        Dx = newX;

        if ((Cy < 0.0 && Dy < 0.0) || (Cy >= 0.0 && Dy >= 0.0)) {
            return null_point;
        }

        const ABpos = Dx + ((Cx - Dx) * Dy) / (Dy - Cy);
        if (ABpos < 0.0 || _fm_a_gt_b(ABpos, distAB, 0.001)) {
            return null_point;
        }

        const X = Ax + ABpos * theCos;
        const Y = Ay + ABpos * theSin;
        return ccp(X, Y);
    }

    static line_seg_intersection_a(a, b) {
        return Common.line_seg_intersection_a1(a.a, a.b, b.a, b.b);
    }

    static cons_line_seg_a(a, b) {
        return { a, b };
    }

    static print_line_seg(l, msg = '') {
        console.log(`${msg} line segment (${l.a.x},${l.a.y}) to (${l.b.x},${l.b.y})`);
    }

    static point_fuzzy_on_line_seg(seg, pt) {
        const b_m_a = VecLib.cons_x(seg.b.x - seg.a.x, seg.b.y - seg.a.y, 0);
        const c_m_a = VecLib.cons_x(pt.x - seg.a.x, pt.y - seg.a.y, 0);
        const ab_c_ac = VecLib.cross(b_m_a, c_m_a);
        const len = VecLib.length(b_m_a);
        if (len === 0) return false;
        const val = VecLib.length(ab_c_ac) / len;
        return val <= 0.1;
    }

    static pt_fuzzy_eq(a, b) {
        return Common.fuzzyeq_a(a.x, b.x, 0.1) && Common.fuzzyeq_a(a.y, b.y, 0.1);
    }

    static fuzzyeq_a(a, b, delta) {
        return Math.abs(a - b) <= delta;
    }

    static deg_to_rad(degrees) {
        return (degrees * Math.PI) / 180.0;
    }

    static rad_to_deg(rad) {
        return (rad * 180.0) / Math.PI;
    }

    static shortest_dist_from_cur(a1, a2) {
        const r1 = Common.deg_to_rad(a1);
        const r2 = Common.deg_to_rad(a2);
        const res = Math.atan2(
            Math.cos(r1) * Math.sin(r2) - Math.sin(r1) * Math.cos(r2),
            Math.sin(r1) * Math.sin(r2) + Math.cos(r1) * Math.cos(r2)
        );
        return Common.rad_to_deg(res);
    }

    static sig(n) {
        return SIG(n);
    }

    static neu_cons_render_obj(tex, npts) {
        const n = new GLRenderObject();
        n.texture = tex;
        n.isalloc = 1;
        n.pts = npts;
        return n;
    }

    static cons_render_obj(tex, npts, obj) {
        obj.texture = tex;
        obj.isalloc = 1;
        obj.pts = npts;
        return obj;
    }

    static draw_renderobj(obj, n_vtx) {
        if (!obj || !obj.texture) return;
        const count = n_vtx != null ? n_vtx : obj.pts;
        if (typeof drawRenderObj === 'function') {
            drawRenderObj(obj, count);
            return;
        }
        if (typeof obj.draw === 'function') {
            obj.draw(count);
            return;
        }
        if (BatchDraw && typeof BatchDraw.draw_renderobj === 'function') {
            BatchDraw.draw_renderobj(obj, count);
            return;
        }
    }

    static transform_obj(o, position) {
        const tri = typeof o.tri_pts === 'function' ? o.tri_pts() : o.tri_pts;
        for (let i = 0; i < 4; i++) {
            tri[i] = fccp(position.x + tri[i].x, position.y + tri[i].y);
        }
    }

    static tex_map_to_tri_loc(o, len) {
        const tri = typeof o.tri_pts === 'function' ? o.tri_pts() : o.tri_pts;
        const tex = typeof o.tex_pts === 'function' ? o.tex_pts() : o.tex_pts;
        const pw = o.texture.pixelsWide || 1;
        const ph = o.texture.pixelsHigh || 1;
        for (let i = 0; i < len; i++) {
            tex[i] = fccp(tri[i].x / pw, tri[i].y / ph);
        }
    }

    static ssrect_from_dict(dict, tar) {
        const frames_dict = dict.frames || {};
        const obj_info = frames_dict[tar];
        if (!obj_info || !obj_info.textureRect) return CGRectMake(0, 0, 0, 0);
        const nums = String(obj_info.textureRect).match(/-?\d+(?:\.\d+)?/g);
        if (!nums || nums.length < 4) return CGRectMake(0, 0, 0, 0);
        return CGRectMake(Number(nums[0]), Number(nums[1]), Number(nums[2]), Number(nums[3]));
    }

    static make_anim_frames(animFrames, speed) {
        const animation = CCAnimation.animationWithFrames(animFrames, speed);
        const animate = CCAnimate.actionWithAnimation(animation, true);
        return CCRepeatForever.actionWithAction(animate);
    }

    static cons_anim(a, speed, tex_key) {
        const texture = Resource.get_tex(tex_key);
        const animFrames = [];
        for (let i = 0; i < a.length; i++) {
            const k = a[i];
            const rect = k ? FileCache.get_cgrect_from_plist(tex_key, k) : CGRectMake(0, 0, 0, 0);
            animFrames.push(CCSpriteFrame.frameWithTexture(texture, rect));
        }
        return Common.make_anim_frames(animFrames, speed);
    }

    static cons_nonrepeating_anim(a, speed, tex_key) {
        const texture = Resource.get_tex(tex_key);
        const animFrames = [];
        for (let i = 0; i < a.length; i++) {
            const k = a[i];
            const rect = k ? FileCache.get_cgrect_from_plist(tex_key, k) : CGRectMake(0, 0, 0, 0);
            animFrames.push(CCSpriteFrame.frameWithTexture(texture, rect));
        }
        const animation = CCAnimation.animationWithFrames(animFrames, speed);
        return CCAnimate.actionWithAnimation(animation, false);
    }

    static distanceBetween(point1, point2) {
        const dx = point2.x - point1.x;
        const dy = point2.y - point1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    static make_button_tex(tex, seltex, zscale, cb, pos) {
        const img = CCSprite.spriteWithTexture(tex);
        const img_zoom = CCSprite.spriteWithTexture(seltex);
        Common.set_zoom_pos_align(img, img_zoom, zscale);
        const item = CCMenuItemImage.itemFromNormalSprite(
            img,
            img_zoom,
            cb ? cb.target : null,
            cb ? cb.selector : null
        );
        item.setPosition(pos);
        return item;
    }

    static set_zoom_pos_align(_normal, zoomed, scale) {
        zoomed.setScale(scale);
        const cs = zoomed.contentSize;
        zoomed.setPosition(
            ccp(
                (-cs.width * zoomed.scale + cs.width) / 2,
                (-cs.height * zoomed.scale + cs.height) / 2
            )
        );
    }

    static cons_label_pos(pos, color, fontsize, str) {
        const l = CCLabelTTF.labelWithString(str, 'Carton Six', fontsize);
        l.setColor(color);
        l.setPosition(pos);
        return l;
    }

    static cons_bmlabel_pos(pos, color, fontsize, str) {
        let rtv;
        if (fontsize >= 22) {
            rtv = CCLabelBMFont.labelWithString(str, 'carton_six_30.fnt');
            rtv.setScale(fontsize / 30.0);
        } else {
            rtv = CCLabelBMFont.labelWithString(str, 'carton_six_13.fnt');
            rtv.setScale(fontsize / 13.0);
        }
        rtv.setColor(color);
        rtv.setPosition(pos);
        return rtv;
    }

    static cons_bm_multiline_label_str(str, width, alignment, fontsize) {
        const rtv = CCLabelBMFont.labelWithString(str, 'carton_six_13.fnt', width, alignment);
        rtv.setScale(fontsize / 13.0);
        return rtv;
    }

    static cons_pooled_label_pos(pos, color, fontsize, str) {
        const l = ObjectPool.depool(CCLabelTTF_Pooled);
        if (typeof l.set_dimensions === 'function') l.set_dimensions(CGSizeMake(0, 0));
        else if (typeof l.setDimensions === 'function') l.setDimensions(CGSizeMake(0, 0));

        l.setAnchorPoint(ccp(0.5, 0.5));

        if (typeof l.set_textalign === 'function') l.set_textalign(CCTextAlignmentLeft);
        else if (typeof l.setHorizontalAlignment === 'function') l.setHorizontalAlignment(CCTextAlignmentLeft);

        if (typeof l.set_fontname === 'function') l.set_fontname('Carton Six', fontsize);
        else {
            if (typeof l.setFontName === 'function') l.setFontName('Carton Six');
            if (typeof l.setFontSize === 'function') l.setFontSize(fontsize);
        }

        l.setString(str);
        l.setColor(color);
        l.setPosition(pos);
        l.setOpacity(255);
        l.setScale(1);
        l.setRotation(0);
        return l;
    }

    static cons_normalcoord_camera_zoom_x(x, y, z) {
        return { x, y, z };
    }

    static scale_from_default() {
        const scr = Common.SCREEN();
        const csf = CC_CONTENT_SCALE_FACTOR();
        return ccp((scr.width / 480.0) * csf, (scr.height / 320.0) * csf);
    }

    static content_scale(n) {
        n.setScale(CC_CONTENT_SCALE_FACTOR());
    }

    static pct_of_obj(obj, pctx, pcty) {
        const rct = obj.boundingBox();
        const sx = Math.abs(obj.scaleX) || 1;
        const sy = Math.abs(obj.scaleY) || 1;
        return ccp((rct.size.width * pctx) / sx, (rct.size.height * pcty) / sy);
    }

    static color_from(a, b, pct) {
        return ccc3(
            Math.round(a.r + (b.r - a.r) * pct),
            Math.round(a.g + (b.g - a.g) * pct),
            Math.round(a.b + (b.b - a.b) * pct)
        );
    }

    static force_compress_textures() {
        return false;
    }

    static is_visible(tar) {
        let cur = tar;
        while (cur != null) {
            if (!cur.visible) return false;
            cur = cur.parent;
        }
        return true;
    }

    static scale_to_screen_expected(spr) {
        const sc = Common.scale_from_default();
        spr.setScaleX(sc.x);
        spr.setScaleY(sc.y);
    }

    static scale_to_fit_screen_x(spr) {
        const w = spr.texture && spr.texture.contentSize ? spr.texture.contentSize.width : 1;
        spr.setScaleX(Common.SCREEN().width / (w || 1));
    }

    static scale_to_fit_screen_y(spr) {
        const h = spr.texture && spr.texture.contentSize ? spr.texture.contentSize.height : 1;
        spr.setScaleY(Common.SCREEN().height / (h || 1));
    }

    static unique_id() {
        let uid = DataStore.get_str_for_key(KEY_UUID);
        if (!uid) {
            if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
                uid = crypto.randomUUID();
            } else {
                uid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
                    const r = (Math.random() * 16) | 0;
                    const v = c === 'x' ? r : (r & 0x3) | 0x8;
                    return v.toString(16);
                });
            }
            DataStore.set_key_str(KEY_UUID, uid);
        }
        return uid;
    }
}
