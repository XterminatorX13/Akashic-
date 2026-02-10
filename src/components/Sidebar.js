import { Component } from './Component.js';
import { navigate, currentRoute } from '../router.js';

const NAV_ITEMS = [
  { id: 'library', icon: 'library', label: 'Biblioteca' },
  { id: 'animes', icon: 'tv', label: 'Animes' },
  { id: 'movies', icon: 'film', label: 'Filmes' },
];

const MGMT_ITEMS = [
  { id: 'ai-metadata', icon: 'brain', label: 'AI Metadata' },
  { id: 'hash', icon: 'shield-check', label: 'Hash Validator' },
  { id: 'settings', icon: 'settings', label: 'Configurações' },
];

export class Sidebar extends Component {
  template() {
    const cur = currentRoute();
    const renderLink = (item) => `
      <button class="nav-link ${cur === item.id ? 'active' : ''}" data-route="${item.id}" title="${item.label}">
        <i data-lucide="${item.icon}" class="w-5 h-5"></i>
        <span class="nav-link__label">${item.label}</span>
      </button>`;

    return `
    <aside class="sidebar sidebar--collapsed">
      <div class="sidebar__logo" title="Akashic">
        <i data-lucide="database" class="w-6 h-6 sidebar__logo-icon" style="color:var(--accent)"></i>
        <span class="sidebar__logo-text">Akashic</span>
      </div>

      <div class="sidebar__section-title">Biblioteca</div>
      ${NAV_ITEMS.map(renderLink).join('')}

      <div class="sidebar__section-title">Gerenciamento</div>
      ${MGMT_ITEMS.map(renderLink).join('')}

      <div class="sidebar__storage">
        <div class="sidebar__storage-info">
          <span style="color:var(--text-3)">Armazenamento</span>
          <span style="color:var(--text-2)">1.36 TB / 2 TB</span>
        </div>
        <div class="sidebar__storage-bar">
          <div class="sidebar__storage-fill"></div>
        </div>
      </div>

      <div class="sidebar__profile" title="Usuário">
        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=akashic" alt="avatar">
        <div class="sidebar__profile-info">
          <div class="sidebar__profile-name">Usuário</div>
          <div class="sidebar__profile-role">Administrador</div>
        </div>
      </div>
    </aside>`;
  }

  onMount() {
    // Nav link clicks
    this.$$('.nav-link').forEach(link => {
      this.listen(link, 'click', () => {
        const route = link.dataset.route;
        navigate(route);
      });
    });

    // Listen for route changes to sync active state
    this._routeHandler = (e) => {
      const path = e.detail.path;
      this.$$('.nav-link').forEach(l => {
        l.classList.toggle('active', l.dataset.route === path);
      });
    };
    window.addEventListener('route-changed', this._routeHandler);

    this._renderIcons();
  }

  destroy() {
    super.destroy();
    if (this._routeHandler) {
      window.removeEventListener('route-changed', this._routeHandler);
    }
  }

  _renderIcons() {
    if (window.lucide) window.lucide.createIcons({ nodes: this.el ? [this.el] : undefined });
  }
}
