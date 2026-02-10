/**
 * AKASHIC — Base Component Class
 * All components extend this for consistent lifecycle.
 */
export class Component {
    constructor(props = {}) {
        this.props = props;
        this.el = null;
        this._listeners = [];
        this._subscriptions = [];
    }

    /** Override in subclass. Return HTML string. */
    template() { return ''; }

    /**
     * Create element and insert into DOM.
     * @param {HTMLElement|string} target — parent element or selector
     * @param {'append'|'prepend'|'replace'} mode
     */
    mount(target, mode = 'append') {
        const parent = typeof target === 'string'
            ? document.querySelector(target)
            : target;
        if (!parent) return this;

        const html = this.template();
        const temp = document.createElement('div');
        temp.innerHTML = html;
        this.el = temp.firstElementChild;

        if (mode === 'replace') {
            parent.innerHTML = '';
            parent.appendChild(this.el);
        } else if (mode === 'prepend') {
            parent.prepend(this.el);
        } else {
            parent.appendChild(this.el);
        }

        this.onMount();
        return this;
    }

    /** Called after mount. Override to bind events. */
    onMount() { }

    /** Re-render with new props */
    update(newProps = {}) {
        Object.assign(this.props, newProps);
        if (!this.el || !this.el.parentNode) return;
        const parent = this.el.parentNode;
        const html = this.template();
        const temp = document.createElement('div');
        temp.innerHTML = html;
        const newEl = temp.firstElementChild;
        parent.replaceChild(newEl, this.el);
        this.el = newEl;
        this.onMount();
    }

    /** Cleanup */
    destroy() {
        this._listeners.forEach(({ el, event, fn }) => el.removeEventListener(event, fn));
        this._listeners = [];
        this._subscriptions.forEach(unsub => unsub());
        this._subscriptions = [];
        if (this.el && this.el.parentNode) this.el.parentNode.removeChild(this.el);
        this.el = null;
    }

    /** Helper: addEventListener with auto-cleanup */
    listen(el, event, fn) {
        const target = typeof el === 'string' ? this.el?.querySelector(el) : el;
        if (!target) return;
        target.addEventListener(event, fn);
        this._listeners.push({ el: target, event, fn });
    }

    /** Helper: subscribe to store with auto-cleanup */
    subscribe(store, key, fn) {
        const unsub = store.on(key, fn);
        this._subscriptions.push(unsub);
    }

    /** Helper: query inside this component */
    $(selector) { return this.el?.querySelector(selector); }
    $$(selector) { return this.el?.querySelectorAll(selector) || []; }
}
