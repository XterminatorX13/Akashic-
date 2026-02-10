/**
 * AKASHIC — Hash Router
 * Simple SPA router driven by window.location.hash.
 */

const _routes = {};
let _currentView = null;
let _viewContainer = null;

/**
 * Register a route.
 * @param {string} path — e.g. 'library', 'animes'
 * @param {Function} factory — () => Component instance (lazy)
 */
export function route(path, factory) {
    _routes[path] = { factory, instance: null };
}

/**
 * Initialize the router.
 * @param {HTMLElement|string} container — where views are mounted
 * @param {string} defaultRoute — fallback route
 */
export function initRouter(container, defaultRoute = 'library') {
    _viewContainer = typeof container === 'string'
        ? document.querySelector(container)
        : container;

    window.addEventListener('hashchange', () => handleRoute());

    // Initial route
    if (!window.location.hash) {
        window.location.hash = '#/' + defaultRoute;
    } else {
        handleRoute();
    }
}

/** Navigate programmatically */
export function navigate(path) {
    window.location.hash = '#/' + path;
}

/** Get current route path */
export function currentRoute() {
    return window.location.hash.replace('#/', '') || 'library';
}

/** Handle route change */
function handleRoute() {
    const path = currentRoute();
    const routeConfig = _routes[path];
    if (!routeConfig) return;

    // Destroy current view
    if (_currentView) {
        _currentView.destroy();
    }

    // Create and mount new view
    if (!routeConfig.instance) {
        routeConfig.instance = routeConfig.factory();
    } else {
        // Re-create for fresh state
        routeConfig.instance = routeConfig.factory();
    }

    _viewContainer.innerHTML = '';
    routeConfig.instance.mount(_viewContainer);
    _currentView = routeConfig.instance;

    // Dispatch event for sidebar sync
    window.dispatchEvent(new CustomEvent('route-changed', { detail: { path } }));
}

/** Get all registered route paths */
export function getRoutes() {
    return Object.keys(_routes);
}
