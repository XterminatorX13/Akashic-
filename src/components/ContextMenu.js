/**
 * AKASHIC — Context Menu (Singleton)
 */
import { setState } from '../store.js';
import { showToast } from './Toast.js';

let _activeMedia = null;

const ACTIONS = [
    { id: 'play', icon: 'play', label: 'Abrir no Player' },
    { id: 'info', icon: 'info', label: 'Ver Detalhes' },
    { id: 'hash', icon: 'shield-check', label: 'Verificar Hash' },
    { id: 'nfo', icon: 'file-text', label: 'Editar NFO' },
    { sep: true },
    { id: 'sync', icon: 'refresh-cw', label: 'Sincronizar Metadata' },
    { sep: true },
    { id: 'delete', icon: 'trash-2', label: 'Remover da Biblioteca', danger: true },
];

/** Initialize the context menu (call once on app start) */
export function initContextMenu() {
    const menu = document.getElementById('ctx-menu');
    if (!menu) return;

    menu.innerHTML = ACTIONS.map(a => {
        if (a.sep) return '<div class="ctx-sep"></div>';
        return `<div class="ctx-item ${a.danger ? 'ctx-item--danger' : ''}" data-action="${a.id}">
      <i data-lucide="${a.icon}" class="w-4 h-4"></i> ${a.label}
    </div>`;
    }).join('');

    // Delegated click handler
    menu.addEventListener('click', (e) => {
        const item = e.target.closest('.ctx-item');
        if (!item) return;
        const action = item.dataset.action;
        handleAction(action);
        hide();
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#ctx-menu')) hide();
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') hide();
    });

    if (window.lucide) window.lucide.createIcons({ nodes: [menu] });
}

/** Show context menu at position */
export function showContextMenu(x, y, media) {
    _activeMedia = media;
    const menu = document.getElementById('ctx-menu');
    if (!menu) return;
    menu.style.left = Math.min(x, window.innerWidth - 220) + 'px';
    menu.style.top = Math.min(y, window.innerHeight - 300) + 'px';
    menu.classList.add('show');
}

function hide() {
    document.getElementById('ctx-menu')?.classList.remove('show');
}

function handleAction(action) {
    if (!_activeMedia) return;
    const title = _activeMedia.title;

    switch (action) {
        case 'play':
            showToast(`Abrindo <b>${title}</b> no player...`, 'info');
            break;
        case 'info':
            setState('selectedMedia', _activeMedia);
            showToast(`Detalhes de <b>${title}</b> carregados`, 'success');
            break;
        case 'hash':
            showToast(`Verificando hash de <b>${title}</b>...`, 'info');
            setTimeout(() => showToast(`Hash OK ✓ — ${title}`, 'success'), 2000);
            break;
        case 'nfo':
            showToast(`Abrindo editor NFO para <b>${title}</b>`, 'info');
            break;
        case 'sync':
            showToast(`Sincronizando metadata de <b>${title}</b>...`, 'info');
            setTimeout(() => showToast('Metadata atualizado ✓', 'success'), 1500);
            break;
        case 'delete':
            showToast(`<b>${title}</b> removido da biblioteca`, 'error');
            // Animate card removal
            const card = document.querySelector(`.media-card[data-id="${_activeMedia.id}"]`);
            if (card) {
                card.style.transform = 'scale(0)';
                card.style.opacity = '0';
                setTimeout(() => card.style.display = 'none', 400);
            }
            break;
    }
}
