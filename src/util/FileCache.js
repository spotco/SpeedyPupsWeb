import {
    CC_CONTENT_SCALE_FACTOR,
    CC_RECT_PIXELS_TO_POINTS,
    CGPointZero,
    CGSizeMake,
    CGRectMake,
    CGRectZero,
    ccp
} from '../cocos/index.js';
import {
    TEX_INTRO_ANIM_SS,
    TEX_GROUND_DETAILS,
    TEX_GROUND_DETAILS_WORLD2,
    TEX_DOG_RUN_1,
    TEX_DOG_RUN_2,
    TEX_DOG_RUN_3,
    TEX_DOG_RUN_4,
    TEX_DOG_RUN_5,
    TEX_DOG_RUN_6,
    TEX_DOG_RUN_7,
    TEX_DOG_SPLASH,
    TEX_DOG_ARMORED,
    TEX_SWEATANIM_SS,
    TEX_DASHJUMPPARTICLES_SS,
    TEX_GOAL_SS,
    TEX_BG2_CLOUDS_SS,
    TEX_BG3_GROUND_DETAIL_SS,
    TEX_FISH_SS,
    TEX_BIRD_SS,
    TEX_JUMPPAD,
    TEX_SPEEDUP,
    TEX_CANNON_SS,
    TEX_ITEM_SS,
    TEX_PARTICLES,
    TEX_ENEMY_ROBOT,
    TEX_ENEMY_LAUNCHER,
    TEX_ENEMY_COPTER,
    TEX_EXPLOSION,
    TEX_ENEMY_SUBBOSS,
    TEX_ENEMY_ROBOTBOSS,
    TEX_CANNONFIRE_PARTICLE,
    TEX_CANNONTRAIL,
    TEX_UI_INGAMEUI_SS,
    TEX_TUTORIAL_OBJ,
    TEX_TUTORIAL_ANIM_1,
    TEX_TUTORIAL_ANIM_2,
    TEX_NMENU_ITEMS,
    TEX_NMENU_LEVELSELOBJ,
    TEX_FREERUNSTARTICONS,
    TEX_SPOTCOS_LOGO_SS
} from './Resource.js';

const PLIST_BASE_PATH = 'assets/plist/';

const PRECACHE_LIST = [
    TEX_INTRO_ANIM_SS,
    TEX_GROUND_DETAILS,
    TEX_DOG_RUN_1,
    TEX_DOG_RUN_2,
    TEX_DOG_RUN_3,
    TEX_DOG_RUN_4,
    TEX_DOG_RUN_5,
    TEX_DOG_RUN_6,
    TEX_DOG_RUN_7,
    TEX_DOG_SPLASH,
    TEX_DOG_ARMORED,
    TEX_SWEATANIM_SS,
    TEX_DASHJUMPPARTICLES_SS,
    TEX_GOAL_SS,
    TEX_BG2_CLOUDS_SS,
    TEX_BG3_GROUND_DETAIL_SS,
    TEX_FISH_SS,
    TEX_BIRD_SS,
    TEX_JUMPPAD,
    TEX_SPEEDUP,
    TEX_CANNON_SS,
    TEX_ITEM_SS,
    TEX_PARTICLES,
    TEX_ENEMY_ROBOT,
    TEX_ENEMY_LAUNCHER,
    TEX_ENEMY_COPTER,
    TEX_EXPLOSION,
    TEX_ENEMY_SUBBOSS,
    TEX_ENEMY_ROBOTBOSS,
    TEX_CANNONFIRE_PARTICLE,
    TEX_CANNONTRAIL,
    TEX_UI_INGAMEUI_SS,
    TEX_TUTORIAL_OBJ,
    TEX_TUTORIAL_ANIM_1,
    TEX_TUTORIAL_ANIM_2,
    TEX_NMENU_ITEMS,
    TEX_NMENU_LEVELSELOBJ,
    TEX_FREERUNSTARTICONS,
    TEX_SPOTCOS_LOGO_SS,
    'cloud_ss',
    'loadinganim'
];

const _files = new Map();

function _normalizeKey(file) {
    if (!file) return '';
    let k = String(file);
    if (k.endsWith('.plist')) {
        k = k.slice(0, -6);
    }
    if (k === TEX_GROUND_DETAILS_WORLD2) {
        return TEX_GROUND_DETAILS;
    }
    return k;
}

function _parseNumbers(str) {
    if (!str) return [];
    const matches = String(str).match(/-?\d+(?:\.\d+)?/g);
    return matches ? matches.map(Number) : [];
}

function _parseRect(str) {
    const n = _parseNumbers(str);
    if (n.length >= 4) {
        return CGRectMake(n[0], n[1], n[2], n[3]);
    }
    return CGRectMake(0, 0, 0, 0);
}

function _parsePoint(str) {
    const n = _parseNumbers(str);
    if (n.length >= 2) {
        return ccp(n[0], n[1]);
    }
    return ccp(0, 0);
}

function _parseSize(str) {
    const n = _parseNumbers(str);
    if (n.length >= 2) {
        return CGSizeMake(n[0], n[1]);
    }
    return CGSizeMake(0, 0);
}

function _parseValueNode(node) {
    const tag = node.tagName ? node.tagName.toLowerCase() : '';
    switch (tag) {
        case 'dict':
            return _parseDictNode(node);
        case 'string':
            return node.textContent || '';
        case 'true':
            return true;
        case 'false':
            return false;
        case 'integer':
            return parseInt(node.textContent || '0', 10);
        case 'real':
            return parseFloat(node.textContent || '0');
        case 'array': {
            const arr = [];
            for (let i = 0; i < node.children.length; i++) {
                arr.push(_parseValueNode(node.children[i]));
            }
            return arr;
        }
        default:
            return node.textContent || '';
    }
}

function _parseDictNode(dictNode) {
    const result = {};
    const children = dictNode.children;
    for (let i = 0; i < children.length; i++) {
        const el = children[i];
        if (el.tagName && el.tagName.toLowerCase() === 'key') {
            const key = el.textContent.trim();
            const valEl = children[i + 1];
            if (valEl) {
                result[key] = _parseValueNode(valEl);
                i++;
            }
        }
    }
    return result;
}

function _parsePlistXml(xmlText, file) {
    if (typeof DOMParser === 'undefined') {
        throw new Error('DOMParser is not available in this environment');
    }
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'application/xml');
    const plistRoot = doc.querySelector('plist > dict');
    if (!plistRoot) {
        console.warn(`FileCache: invalid plist XML for ${file}`);
        return new Map();
    }
    const parsed = _parseDictNode(plistRoot);
    const framesObj = parsed.frames || {};
    const framesMap = new Map();

    for (const [idname, info] of Object.entries(framesObj)) {
        const rectStr = info.textureRect || info.frame || '{{0,0},{0,0}}';
        const offsetStr = info.spriteOffset || info.offset || '{0,0}';
        const sizeStr = info.spriteSize || info.sourceSize || '{0,0}';
        const sourceSizeStr = info.spriteSourceSize || info.sourceSize || sizeStr;
        const rotated = Boolean(info.textureRotated || info.rotated || false);

        const rectPx = _parseRect(rectStr);
        const offsetPx = _parsePoint(offsetStr);
        const sizePx = _parseSize(sizeStr);
        const originalSizePx = _parseSize(sourceSizeStr);

        framesMap.set(idname, {
            rectPx,
            rotated,
            offsetPx,
            sizePx,
            originalSizePx
        });
    }

    return framesMap;
}

export class FileCache {
    static async precache_files(onProgress = null) {
        const total = PRECACHE_LIST.length;
        let loaded = 0;
        const concurrency = 12;
        let cursor = 0;

        const worker = async () => {
            while (cursor < total) {
                const idx = cursor++;
                const file = PRECACHE_LIST[idx];
                await FileCache.cache_file(file);
                loaded++;
                if (typeof onProgress === 'function') {
                    onProgress(loaded, total, file);
                }
            }
        };

        const workers = [];
        for (let i = 0; i < Math.min(concurrency, total); i++) {
            workers.push(worker());
        }
        await Promise.all(workers);
    }

    static async cache_file(file) {
        const key = _normalizeKey(file);
        if (!key) return null;
        if (_files.has(key)) {
            return _files.get(key);
        }

        const url = `${PLIST_BASE_PATH}${key}.plist`;
        try {
            const resp = await fetch(url);
            if (!resp.ok) {
                console.warn(`FileCache: failed to fetch ${url} (${resp.status})`);
                const empty = new Map();
                _files.set(key, empty);
                return empty;
            }
            const xmlText = await resp.text();
            const framesMap = _parsePlistXml(xmlText, key);
            _files.set(key, framesMap);
            return framesMap;
        } catch (err) {
            console.warn(`FileCache: error loading ${url}:`, err);
            const empty = new Map();
            _files.set(key, empty);
            return empty;
        }
    }

    static has_file(file) {
        return _files.has(_normalizeKey(file));
    }

    static has_frame(file, idname) {
        if (!idname) return false;
        const sto = _files.get(_normalizeKey(file));
        return Boolean(sto && sto.has(idname));
    }

    static get_frame_info(file, idname) {
        if (!idname) {
            return {
                rect: CGRectMake(CGRectZero.origin.x, CGRectZero.origin.y, CGRectZero.size.width, CGRectZero.size.height),
                rotated: false,
                offset: ccp(CGPointZero.x, CGPointZero.y),
                originalSize: CGSizeMake(0, 0)
            };
        }
        const key = _normalizeKey(file);
        const sto = _files.get(key);
        if (!sto) {
            console.warn(`FileCache: plist not cached for '${key}' (requested '${idname}')`);
            return {
                rect: CGRectMake(CGRectZero.origin.x, CGRectZero.origin.y, CGRectZero.size.width, CGRectZero.size.height),
                rotated: false,
                offset: ccp(CGPointZero.x, CGPointZero.y),
                originalSize: CGSizeMake(0, 0)
            };
        }
        const entry = sto.get(idname);
        if (!entry) {
            console.warn(`FileCache: frame '${idname}' not found in '${key}'`);
            return {
                rect: CGRectMake(CGRectZero.origin.x, CGRectZero.origin.y, CGRectZero.size.width, CGRectZero.size.height),
                rotated: false,
                offset: ccp(CGPointZero.x, CGPointZero.y),
                originalSize: CGSizeMake(0, 0)
            };
        }

        const csf = CC_CONTENT_SCALE_FACTOR();
        const rect = CC_RECT_PIXELS_TO_POINTS(
            CGRectMake(
                entry.rectPx.origin.x,
                entry.rectPx.origin.y,
                entry.rectPx.size.width,
                entry.rectPx.size.height
            )
        );
        return {
            rect,
            rotated: entry.rotated,
            offset: ccp(entry.offsetPx.x / csf, entry.offsetPx.y / csf),
            originalSize: CGSizeMake(entry.originalSizePx.width / csf, entry.originalSizePx.height / csf)
        };
    }

    static get_cgrect_from_plist(file, idname) {
        if (!idname) {
            return CGRectMake(0, 0, 0, 0);
        }
        const key = _normalizeKey(file);
        const sto = _files.get(key);
        if (!sto) {
            console.warn(`FileCache: plist not cached for '${key}' (requested '${idname}')`);
            return CGRectMake(0, 0, 0, 0);
        }
        const entry = sto.get(idname);
        if (!entry) {
            console.warn(`FileCache: frame '${idname}' not found in '${key}'`);
            return CGRectMake(0, 0, 0, 0);
        }
        return CC_RECT_PIXELS_TO_POINTS(
            CGRectMake(
                entry.rectPx.origin.x,
                entry.rectPx.origin.y,
                entry.rectPx.size.width,
                entry.rectPx.size.height
            )
        );
    }
}
