/**
 * AKASHIC — Dynamic Backdrop
 * Manages full-screen blurred background transitions based on hover/active state.
 */

export function initBackdrop() {
    const backdrop = document.createElement('div');
    backdrop.id = 'app-backdrop';
    backdrop.className = 'app-backdrop';
    document.body.prepend(backdrop);

    let currentUrl = '';
    let timeout;

    window.addEventListener('akashic:backdrop-change', (e) => {
        const url = e.detail.url;
        if (url === currentUrl) return;
        currentUrl = url;

        // Debounce to prevent flickering on rapid hover
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            updateBackdrop(url);
        }, 50);
    });
}

function updateBackdrop(url) {
    const container = document.getElementById('app-backdrop');
    if (!container) return;

    const layer = document.createElement('div');
    layer.className = 'backdrop-layer';

    if (url) {
        layer.style.backgroundImage = `url('${url}')`;
        layer.style.opacity = '0';
    } else {
        // Fallback to default gradient if no URL
        layer.style.background = 'transparent';
    }

    container.appendChild(layer);

    // Trigger reflow
    layer.offsetHeight;

    // Fade in
    requestAnimationFrame(() => {
        layer.style.opacity = '1';
    });

    // Remove old layers
    const oldLayers = container.querySelectorAll('.backdrop-layer:not(:last-child)');
    if (oldLayers.length > 0) {
        oldLayers.forEach(l => {
            l.style.opacity = '0';
            setTimeout(() => l.remove(), 800);
        });
    }
}
