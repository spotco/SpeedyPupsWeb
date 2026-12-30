import { ccp, clampf } from '../cocos/index.js';

export class Vec3D {
    constructor(x = 0, y = 0, z = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
    }
}

export class VecLib {
    static Z_VEC() {
        return VecLib.cons_x(0, 0, 1);
    }

    static cons_x(x, y, z = 0) {
        return new Vec3D(x, y, z);
    }

    static rad_angle_between_a(a, b) {
        const denom = VecLib.length(a) * VecLib.length(b);
        if (denom === 0) return 0;
        return Math.acos(clampf(VecLib.dot(a, b) / denom, -1, 1));
    }

    static add(v1, v2) {
        return VecLib.cons_x(v1.x + v2.x, v1.y + v2.y, v1.z + v2.z);
    }

    static sub(v1, v2) {
        return VecLib.cons_x(v2.x - v1.x, v2.y - v1.y, v2.z - v1.z);
    }

    static scale(v, sf) {
        return VecLib.cons_x(v.x * sf, v.y * sf, v.z * sf);
    }

    static eq(v1, v2) {
        return v1.x === v2.x && v1.y === v2.y && v1.z === v2.z;
    }

    static negate(v) {
        return VecLib.cons_x(-v.x, -v.y, -v.z);
    }

    static length(v) {
        return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    }

    static normalize(v) {
        let len = VecLib.length(v);
        if (len === 0) len = 0.0001;
        return VecLib.cons_x(v.x / len, v.y / len, v.z / len);
    }

    static cross(v1, a) {
        const x1 = v1.y * a.z - a.y * v1.z;
        const y1 = -(v1.x * a.z - v1.z * a.x);
        const z1 = v1.x * a.y - a.x * v1.y;
        return VecLib.cons_x(x1, y1, z1);
    }

    static dot(v1, a) {
        return v1.x * a.x + v1.y * a.y + v1.z * a.z;
    }

    static transform_pt(p, v) {
        return ccp(p.x + v.x, p.y + v.y);
    }

    static ftransform_pt(p, v) {
        return { x: p.x + v.x, y: p.y + v.y };
    }

    static rotate(v, rad) {
        const mag = VecLib.length(v);
        const ang = Math.atan2(v.y, v.x) + rad;
        return VecLib.cons_x(mag * Math.cos(ang), mag * Math.sin(ang), v.z);
    }

    static rotate_vec_by_rad(v, rad) {
        return VecLib.rotate(v, rad);
    }

    static get_angle_in_rad(v) {
        return Math.atan2(v.y, v.x);
    }

    static print(v) {
        console.log(`<${v.x},${v.y},${v.z}>`);
    }

    static normalized_x(x, y, z = 0) {
        let len = Math.sqrt(x * x + y * y + z * z);
        if (len === 0) len = 0.0001;
        return VecLib.cons_x(x / len, y / len, z / len);
    }

    static get_rotation(dirvec, offset = 0) {
        const ccwt = (VecLib.get_angle_in_rad(dirvec) + offset) * (180.0 / Math.PI);
        return ccwt > 0 ? 180 - ccwt : -(180 - Math.abs(ccwt));
    }
}
