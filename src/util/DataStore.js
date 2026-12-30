const PREFIX = 'speedypups_v1_';

let _fallback = new Map();
let _useLocalStorage = true;

function _testStorage() {
    try {
        if (typeof window === 'undefined' || !window.localStorage) {
            return false;
        }
        const testKey = `${PREFIX}__test__`;
        window.localStorage.setItem(testKey, '1');
        window.localStorage.removeItem(testKey);
        return true;
    } catch (_) {
        return false;
    }
}

function _rawGet(key) {
    const fullKey = PREFIX + key;
    if (_useLocalStorage) {
        try {
            return window.localStorage.getItem(fullKey);
        } catch (_) {
            _useLocalStorage = false;
        }
    }
    return _fallback.has(fullKey) ? _fallback.get(fullKey) : null;
}

function _rawSet(key, value) {
    const fullKey = PREFIX + key;
    const strVal = String(value);
    if (_useLocalStorage) {
        try {
            window.localStorage.setItem(fullKey, strVal);
            return;
        } catch (_) {
            _useLocalStorage = false;
        }
    }
    _fallback.set(fullKey, strVal);
}

function _rawRemove(key) {
    const fullKey = PREFIX + key;
    if (_useLocalStorage) {
        try {
            window.localStorage.removeItem(fullKey);
            return;
        } catch (_) {
            _useLocalStorage = false;
        }
    }
    _fallback.delete(fullKey);
}

export class DataStore {
    static cons() {
        _useLocalStorage = _testStorage();
    }

    static reset_all() {
        if (_useLocalStorage) {
            try {
                const toRemove = [];
                for (let i = 0; i < window.localStorage.length; i++) {
                    const k = window.localStorage.key(i);
                    if (k && k.startsWith(PREFIX)) {
                        toRemove.push(k);
                    }
                }
                for (const k of toRemove) {
                    window.localStorage.removeItem(k);
                }
            } catch (_) {
                _useLocalStorage = false;
            }
        }
        _fallback.clear();
    }

    static isset_key(key) {
        return _rawGet(key) !== null;
    }

    static get_key_isset(key) {
        return DataStore.isset_key(key);
    }

    static reset_key(key) {
        _rawRemove(key);
    }

    static set_key_int(key, val) {
        const num = typeof val === 'boolean' ? (val ? 1 : 0) : (val | 0);
        _rawSet(key, num);
    }

    static get_int_for_key(key) {
        const raw = _rawGet(key);
        if (raw === null) return 0;
        const parsed = parseInt(raw, 10);
        return Number.isNaN(parsed) ? 0 : parsed;
    }

    static set_key_flt(key, val) {
        const num = typeof val === 'boolean' ? (val ? 1 : 0) : Number(val);
        _rawSet(key, Number.isNaN(num) ? 0 : num);
    }

    static get_flt_for_key(key) {
        const raw = _rawGet(key);
        if (raw === null) return 0;
        const parsed = parseFloat(raw);
        return Number.isNaN(parsed) ? 0 : parsed;
    }

    static set_key_str(key, val) {
        if (val === null || val === undefined) {
            _rawRemove(key);
            return;
        }
        _rawSet(key, String(val));
    }

    static get_str_for_key(key) {
        return _rawGet(key);
    }

    static set_long_for_key(key, val) {
        _rawSet(key, Math.trunc(Number(val) || 0));
    }

    static get_long_for_key(key) {
        const raw = _rawGet(key);
        if (raw === null) return 0;
        const parsed = parseInt(raw, 10);
        return Number.isNaN(parsed) ? 0 : parsed;
    }
}
