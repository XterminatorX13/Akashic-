/**
 * AKASHIC — Toast Notification System (Singleton)
 */

const ICONS = {
    success: 'check-circle',
    error: 'alert-circle',
    info: 'info'
};

/**
 * Show a toast notification.
 * @param {string} msg — HTML message
 * @param {'success'|'error'|'info'} type
 * @param {number} duration — ms
 */
export function showToast(msg, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `toast toast--${type}`;
    el.innerHTML = `<i data-lucide="${ICONS[type]}" class="w-5 h-5"></i><span>${msg}</span>`;
    container.appendChild(el);

    if (window.lucide) window.lucide.createIcons({ nodes: [el] });

    setTimeout(() => {
        el.classList.add('toast--exit');
        setTimeout(() => el.remove(), 350);
    }, duration);
}
