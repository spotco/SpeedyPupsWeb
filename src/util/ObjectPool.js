const DO_DEBUG_INFO = false;

const _classPool = new Map();
const _infoPool = new Map();

function _getPool(cls) {
    let arr = _classPool.get(cls);
    if (!arr) {
        arr = [];
        _classPool.set(cls, arr);
    }
    return arr;
}

function _track(cls, dTotal, dUsed) {
    if (!DO_DEBUG_INFO) return;
    let info = _infoPool.get(cls);
    if (!info) {
        info = { total: 0, used: 0 };
        _infoPool.set(cls, info);
    }
    info.total += dTotal;
    info.used += dUsed;
    if (info.used < 0) {
        console.warn(`ObjectPool double repool of (${cls.name}) at (${info.used},${info.total})`);
    }
}

export class ObjectPool {
    static prepool(cls = null, count = 0) {
        if (!cls || count <= 0) return;
        const pool = _getPool(cls);
        for (let i = 0; i < count; i++) {
            pool.push(new cls());
        }
        _track(cls, count, 0);
    }

    static depool(cls) {
        const pool = _getPool(cls);
        if (pool.length === 0) {
            _track(cls, 1, 1);
            return new cls();
        }
        _track(cls, 0, 1);
        return pool.pop();
    }

    static repool(obj, cls = null) {
        if (!obj) return;
        const targetClass = cls || obj.constructor;
        const pool = _getPool(targetClass);
        _track(targetClass, 0, -1);
        pool.push(obj);
    }

    static clear() {
        _classPool.clear();
        _infoPool.clear();
    }

    static print_info() {
        if (!DO_DEBUG_INFO) return;
        console.log('--Begin [ObjectPool print_info]--');
        for (const [cls, info] of _infoPool.entries()) {
            console.log(`   {${cls.name} -- (${info.used}/${info.total})}`);
        }
        console.log('--End [ObjectPool print_info]--');
    }
}
