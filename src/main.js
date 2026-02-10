/**
 * AKASHIC MEDIA MANAGER — Alpha v0.1.0
 * Entry point. Bootstraps store, app shell, and global features.
 */

// Styles
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';

// Core
import { createStore, persist, setState } from './store.js';
import { App } from './app.js';
import { initContextMenu } from './components/ContextMenu.js';
import { initBulkToolbar } from './components/BulkToolbar.js';
import { initBulkEditModal } from './components/BulkEditModal.js';
import { initSplashScreen } from './components/SplashScreen.js';
import { initBackdrop } from './components/Backdrop.js';
import { showToast } from './components/Toast.js';
import { MEDIA, NOTIFICATIONS } from './data/mock.js';

// Icons (loaded via CDN in index.html, but we load from npm for Vite)
import { createIcons, icons } from 'lucide';

// ===== INIT ICONS =====
window.lucide = { createIcons: (opts) => createIcons({ ...opts, icons }) };

// ===== INIT STORE =====
createStore({
    currentView: 'library',
    selectedMedia: null,
    searchQuery: '',
    media: MEDIA,
    mediaLibrary: MEDIA,
    notifications: NOTIFICATIONS,
    bulkSelected: [],
    viewMode: 'grid',
    sortBy: 'title',
    lastBulkClickId: null,
    settings: {
        theme: 'dark',
        animations: true,
        compact: false,
        scanOnStart: true,
        autoHash: false,
    }
});

// Persist settings
persist('settings');

// ===== MOUNT APP =====
const app = new App();
app.mount('#app');

// ===== INIT GLOBAL FEATURES =====
initContextMenu();
initBulkToolbar();
initBulkEditModal();
initSplashScreen();
initBackdrop();

// Global lucide render
window.lucide.createIcons();

// Welcome toast
setTimeout(() => showToast('Bem-vindo ao Akashic! 🎬', 'info', 4000), 800);

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.getElementById('ctx-menu')?.classList.remove('show');
        document.querySelector('.notif-panel')?.classList.remove('show');
        // Clear bulk selection on Escape
        document.querySelectorAll('.media-card.bulk-selected').forEach(c => c.classList.remove('bulk-selected'));
        setState('bulkSelected', []);
    }
});

console.log(
    '%c AKASHIC %c Media Manager Alpha v0.1.0 ',
    'background:#ff2d46;color:white;font-weight:bold;padding:4px 8px;border-radius:4px 0 0 4px',
    'background:#1a1a22;color:#f8f8f2;padding:4px 8px;border-radius:0 4px 4px 0'
);
