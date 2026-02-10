import { Component } from '../components/Component.js';
import { MediaGrid } from '../components/MediaGrid.js';
import { FilterBar } from '../components/FilterBar.js';
import { ViewToggle } from '../components/ViewToggle.js';
import { MEDIA, getStats } from '../data/mock.js';

export class LibraryView extends Component {
  template() {
    const stats = getStats();
    // Pick a random featured item for the Hero (e.g., Dune or JJK)
    const featured = MEDIA.find(m => m.title.includes('Dune')) || MEDIA[0];

    return `
    <div class="view-section">
      <!-- HERO BANNER -->
      <div class="library-hero shimmer" style="background-image: url('${featured.banner}')">
        <div class="library-hero__content">
            <div class="library-hero__badge">
                <i data-lucide="sparkles" class="w-3 h-3"></i> Destaque
            </div>
            <h1 class="library-hero__title">${featured.title}</h1>
            <div class="library-hero__meta">
                <span>${featured.year}</span>
                <span>•</span>
                <span style="color:var(--accent)">${featured.rating} ★</span>
                <span>•</span>
                <span>${featured.genres[0]}</span>
                <span>•</span>
                <span>${featured.res}</span>
            </div>
            <div class="library-hero__synopsis">${featured.synopsis}</div>
            <div class="library-hero__actions">
                <button class="btn-hero">
                    <i data-lucide="play" class="w-5 h-5" style="fill:black"></i> Assistir
                </button>
                <button class="btn-hero btn-hero--glass">
                    <i data-lucide="info" class="w-5 h-5"></i> Detalhes
                </button>
            </div>
        </div>
      </div>

      <div class="section-header" style="display:flex;justify-content:space-between;align-items:center">
        <h2>Biblioteca</h2>
        <div id="library-view-controls"></div>
      </div>

      <div class="stats-row">
        <div class="stat-card shimmer">
          <div class="stat-card__icon" style="background:rgba(255,45,70,.15)">
            <i data-lucide="film" class="w-5 h-5" style="color:var(--accent)"></i>
          </div>
          <div>
            <div class="stat-card__value">${stats.total}</div>
            <div class="stat-card__label">Mídias totais</div>
          </div>
        </div>
        <div class="stat-card shimmer">
          <div class="stat-card__icon" style="background:rgba(137,180,250,.15)">
            <i data-lucide="hard-drive" class="w-5 h-5" style="color:var(--accent-blue)"></i>
          </div>
          <div>
            <div class="stat-card__value">${stats.totalSize}</div>
            <div class="stat-card__label">Armazenamento</div>
          </div>
        </div>
        <div class="stat-card shimmer">
          <div class="stat-card__icon" style="background:rgba(166,227,161,.15)">
            <i data-lucide="languages" class="w-5 h-5" style="color:var(--accent-green)"></i>
          </div>
          <div>
            <div class="stat-card__value">${stats.langs}</div>
            <div class="stat-card__label">Idiomas</div>
          </div>
        </div>
      </div>

      <div id="library-filters"></div>
      <div id="library-grid"></div>
    </div>`;
  }

  onMount() {
    this._renderIcons();

    // View toggle + sort
    this._viewToggle = new ViewToggle();
    this._viewToggle.mount(this.$('#library-view-controls'));

    this._filterBar = new FilterBar({
      filters: ['Todos', 'Anime', 'Filme', 'Série', 'Assistindo', 'Completo'],
      onChange: (f) => this._applyFilter(f)
    });
    this._filterBar.mount(this.$('#library-filters'));

    this._currentItems = MEDIA;
    this._grid = new MediaGrid({ items: MEDIA, gridId: 'library-media-grid' });
    this._grid.mount(this.$('#library-grid'));

    // Sort handler
    this._sortHandler = (e) => {
      this._applySortAndRender(e.detail.sortBy);
    };
    window.addEventListener('akashic:sort-changed', this._sortHandler);

    // Listen for hover events from cards to update backdrop
    // This is a bit of a hack, ideally MediaCard would dispatch events, but we can delegate listener here
    this._hoverHandler = (e) => {
      const card = e.target.closest('.media-card');
      if (card) {
        const id = parseInt(card.dataset.id);
        const media = MEDIA.find(m => m.id === id);
        if (media) {
          const evt = new CustomEvent('akashic:backdrop-change', {
            detail: { url: media.banner || media.poster }
          });
          window.dispatchEvent(evt);
        }
      } else {
        // Determine if we are hovering outside any card but inside view
        // Actually relying on "mouseleave" from card might be better
      }
    };

    // Use mouseover/mouseout on the grid
    const gridEl = this.$('#library-grid');
    if (gridEl) {
      gridEl.addEventListener('mouseover', this._hoverHandler);
      gridEl.addEventListener('mouseout', (e) => {
        // If leaving the grid entirely, reset to featured? 
        // Or just leave the last one? 
        // Let's reset to Featured if leaving grid
        if (!e.relatedTarget?.closest('.media-card')) {
          // Reset to Featured?
          // const featured = MEDIA.find(m => m.title.includes('Dune')) || MEDIA[0];
          // window.dispatchEvent(new CustomEvent('akashic:backdrop-change', { detail: { url: featured.banner } }));
        }
      });
    }

    // Initial backdrop set to Featured
    const featured = MEDIA.find(m => m.title.includes('Dune')) || MEDIA[0];
    window.dispatchEvent(new CustomEvent('akashic:backdrop-change', { detail: { url: featured.banner } }));
  }

  _applyFilter(filter) {
    const f = filter.toLowerCase();
    let items = MEDIA;
    if (f === 'anime') items = MEDIA.filter(m => m.type === 'anime');
    else if (f === 'filme') items = MEDIA.filter(m => m.type === 'movie');
    else if (f === 'série') items = MEDIA.filter(m => m.type === 'series');
    else if (f === 'assistindo') items = MEDIA.filter(m => m.status === 'watching');
    else if (f === 'completo') items = MEDIA.filter(m => m.status === 'completed');

    this._currentItems = items;
    this._applySortAndRender();
  }

  _applySortAndRender(sortBy) {
    const by = sortBy || (window.__akashicSortBy || 'title');
    window.__akashicSortBy = by;

    let items = [...this._currentItems];
    if (by === 'year') items.sort((a, b) => (b.year || 0) - (a.year || 0));
    else if (by === 'rating') items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (by === 'status') items.sort((a, b) => (a.status || '').localeCompare(b.status || ''));
    else items.sort((a, b) => (a.title || '').localeCompare(b.title || ''));

    this._grid.destroy();
    this._grid = new MediaGrid({ items, gridId: 'library-media-grid' });
    this._grid.mount(this.$('#library-grid'));
  }

  destroy() {
    this._viewToggle?.destroy();
    this._filterBar?.destroy();
    this._grid?.destroy();
    if (this._sortHandler) window.removeEventListener('akashic:sort-changed', this._sortHandler);
    super.destroy();
  }

  _renderIcons() {
    if (window.lucide) window.lucide.createIcons({ nodes: this.el ? [this.el] : undefined });
  }
}
