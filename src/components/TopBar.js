import { Component } from './Component.js';
import { getState, setState } from '../store.js';
import { NOTIFICATIONS } from '../data/mock.js';
import { showToast } from './Toast.js';

export class TopBar extends Component {
  template() {
    const notifs = getState().notifications || NOTIFICATIONS;
    const unread = notifs.filter(n => !n.read).length;

    return `
    <header class="topbar">
      <div class="search-box">
        <i data-lucide="search" class="w-4 h-4" style="color:var(--text-3)"></i>
        <input type="text" placeholder="Buscar na biblioteca..." id="global-search">
        <kbd>Ctrl+K</kbd>
      </div>
      <div class="top-actions">
        <button class="btn-icon btn-accent" id="btn-scan">
          <i data-lucide="refresh-cw" class="w-4 h-4"></i> SCAN
        </button>
        <button class="btn-icon" id="btn-cast" title="Cast / Chromecast">
          <i data-lucide="cast" class="w-5 h-5"></i>
        </button>
        <button class="btn-icon" id="btn-bell" style="position:relative">
          <i data-lucide="bell" class="w-5 h-5"></i>
          ${unread > 0 ? `<div class="badge-count">${unread}</div>` : ''}
        </button>
        <div class="notif-panel" id="notif-panel">
          <div class="notif-panel__header">
            Notificações
            <button class="notif-panel__clear" id="btn-clear-notifs">Limpar tudo</button>
          </div>
          ${notifs.map(n => `
            <div class="notif-item">
              <div class="notif-dot ${n.read ? 'read' : ''}"></div>
              <div>
                <div class="notif-text">${n.text}</div>
                <div class="notif-time">${n.time}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </header>`;
  }

  onMount() {
    // Search
    const input = this.$('#global-search');
    if (input) {
      this.listen(input, 'input', () => {
        setState('searchQuery', input.value.toLowerCase());
      });
    }

    // Keyboard shortcut
    this._keyHandler = (e) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        input?.focus();
      }
    };
    document.addEventListener('keydown', this._keyHandler);

    // Scan button
    this.listen(this.$('#btn-scan'), 'click', () => this._mockScan());

    // Cast button
    this.listen(this.$('#btn-cast'), 'click', () => {
      showToast('📡 Buscando dispositivos...', 'info');
      setTimeout(() => showToast('📺 Sala TV — Chromecast disponível', 'success', 5000), 1200);
    });

    // Bell / notifications
    this.listen(this.$('#btn-bell'), 'click', (e) => {
      e.stopPropagation();
      this.$('#notif-panel')?.classList.toggle('show');
    });

    this.listen(this.$('#btn-clear-notifs'), 'click', () => {
      this.$$('.notif-dot').forEach(d => d.classList.add('read'));
      const badge = this.$('.badge-count');
      if (badge) badge.style.display = 'none';
      showToast('Notificações limpas', 'success');
    });

    // Close notif on outside click
    this._outsideClick = (e) => {
      if (!e.target.closest('#notif-panel') && !e.target.closest('#btn-bell')) {
        this.$('#notif-panel')?.classList.remove('show');
      }
    };
    document.addEventListener('click', this._outsideClick);

    this._renderIcons();
  }

  destroy() {
    super.destroy();
    if (this._keyHandler) document.removeEventListener('keydown', this._keyHandler);
    if (this._outsideClick) document.removeEventListener('click', this._outsideClick);
  }

  _mockScan() {
    const btn = this.$('#btn-scan');
    if (!btn || btn.dataset.scanning) return;
    btn.dataset.scanning = 'true';
    const orig = btn.innerHTML;
    btn.innerHTML = '<i data-lucide="loader" class="w-4 h-4" style="animation:spin 1s linear infinite"></i> SCANNING...';
    btn.style.opacity = '.7';
    this._renderIcons();

    showToast('Scan iniciado — analisando biblioteca...', 'info');
    setTimeout(() => showToast('12 novas mídias encontradas', 'success'), 1500);
    setTimeout(() => showToast('Metadata AI aplicado com sucesso ✓', 'success'), 2500);
    setTimeout(() => {
      btn.innerHTML = orig;
      btn.style.opacity = '1';
      delete btn.dataset.scanning;
      this._renderIcons();
      showToast('Scan completo!', 'success');
    }, 3500);
  }

  _renderIcons() {
    if (window.lucide) window.lucide.createIcons({ nodes: this.el ? [this.el] : undefined });
  }
}
