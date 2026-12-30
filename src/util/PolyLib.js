import { ccp } from '../cocos/index.js';

export class SATPoly {
    constructor(pts = [], length = pts.length) {
        this.pts = pts;
        this.length = length;
    }
}

export class PolyLib {
    static hitrect_to_poly(r) {
        return PolyLib.cons_SATPoly_quad(
            ccp(r.x1, r.y1),
            ccp(r.x2, r.y1),
            ccp(r.x2, r.y2),
            ccp(r.x1, r.y2)
        );
    }

    static cons_SATPoly_quad(a, b, c, d) {
        return new SATPoly([a, b, c, d], 4);
    }

    static poly_intersect_SAT(a, b) {
        const polygons = [a, b];

        for (let i = 0; i < 2; i++) {
            const polygon = polygons[i];
            for (let i1 = 0; i1 < polygon.length; i1++) {
                const i2 = (i1 + 1) % polygon.length;
                const p1 = polygon.pts[i1];
                const p2 = polygon.pts[i2];

                const normalX = p2.y - p1.y;
                const normalY = p1.x - p2.x;

                let minA = NaN;
                let maxA = NaN;

                for (let j = 0; j < a.length; j++) {
                    const projected = normalX * a.pts[j].x + normalY * a.pts[j].y;
                    if (Number.isNaN(minA) || projected < minA) {
                        minA = projected;
                    }
                    if (Number.isNaN(maxA) || projected > maxA) {
                        maxA = projected;
                    }
                }

                let minB = NaN;
                let maxB = NaN;

                for (let j = 0; j < b.length; j++) {
                    const projected = normalX * b.pts[j].x + normalY * b.pts[j].y;
                    if (Number.isNaN(minB) || projected < minB) {
                        minB = projected;
                    }
                    if (Number.isNaN(maxB) || projected > maxB) {
                        maxB = projected;
                    }
                }

                if (maxA < minB || maxB < minA) {
                    return false;
                }
            }
        }
        return true;
    }

    static satpoly_to_str(poly) {
        const p = poly.pts;
        return `{SATPoly 0:(${p[0].x},${p[0].y}) 1:(${p[1].x},${p[1].y}) 2:(${p[2].x},${p[2].y}) 3:(${p[3].x},${p[3].y})}`;
    }
}
