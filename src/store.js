/**
 * AKASHIC — Reactive Store (Proxy-based)
 * Global state management with event subscriptions.
 */

const _listeners = {};
let _state = {};

/**
 * Create (or reset) the global store.
 * @param {Object} initial — initial state
 */
export function createStore(initial = {}) {
    _state = new Proxy({ ...initial }, {
        set(target, key, value) {
            const old = target[key];
            target[key] = value;
            if (old !== value) emit(key, value, old);
            return true;
        }
    });
    return _state;
}

/** Get current state (read-only snapshot or live proxy) */
export function getState() { return _state; }

/** Set a key */
export function setState(key, value) { _state[key] = value; }

/** Set multiple keys */
export function setMulti(updates) {
    Object.entries(updates).forEach(([k, v]) => { _state[k] = v; });
}

/**
 * Subscribe to state changes.
 * @param {string} key — state key to watch
 * @param {Function} fn — callback(newValue, oldValue)
 * @returns {Function} unsubscribe
 */
export function on(key, fn) {
    if (!_listeners[key]) _listeners[key] = [];
    _listeners[key].push(fn);
    return () => {
        _listeners[key] = _listeners[key].filter(f => f !== fn);
    };
}

/** Emit change event */
function emit(key, value, old) {
    (_listeners[key] || []).forEach(fn => fn(value, old));
    (_listeners['*'] || []).forEach(fn => fn(key, value, old));
}

/** Subscribe to ALL changes */
export function onAny(fn) {
    if (!_listeners['*']) _listeners['*'] = [];
    _listeners['*'].push(fn);
    return () => {
        _listeners['*'] = _listeners['*'].filter(f => f !== fn);
    };
}

/**
 * Persist a key to localStorage on changes.
 * @param {string} key
 */
export function persist(key) {
    // Load from localStorage if exists
    const saved = localStorage.getItem('akashic_' + key);
    if (saved !== null) {
        try { _state[key] = JSON.parse(saved); } catch { }
    }
    // Save on changes
    on(key, (value) => {
        localStorage.setItem('akashic_' + key, JSON.stringify(value));
    });
}
