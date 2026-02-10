import { Component } from '../components/Component.js';
import { MediaGrid } from '../components/MediaGrid.js';
import { FilterBar } from '../components/FilterBar.js';
import { getAnimes } from '../data/mock.js';

export class AnimesView extends Component {
    template() {
        const featured = getAnimes()[3]; // Demon Slayer
        return `
    <div class="view-section">
      <div class="hero-banner">
        <img src="${featured.banner}" alt="${featured.title}">
        <div class="hero-banner__overlay">
          <div>
            <div style="display:flex;align-items:center;gap:.6rem;margin-bottom:.4rem">
              <span class="filter-pill active" style="cursor:default;font-size:.65rem;padding:.2rem .6rem">DESTAQUE</span>
            </div>
            <div class="hero-banner__title">${featured.title}</div>
            <div class="hero-banner__subtitle">${featured.genres.join(' • ')} • ${featured.studio} • ${featured.episodes} eps</div>
          </div>
        </div>
      </div>

      <div class="section-header">
        <h3>Continue Assistindo</h3>
      </div>
      <div class="scroller" id="anime-continue"></div>

      <div id="anime-filters"></div>

      <div class="section-header">
        <h3>Todos os Animes</h3>
        <span style="font-size:.75rem;color:var(--text-3)">${getAnimes().length} títulos</span>
      </div>
      <div id="anime-grid"></div>
    </div>`;
    }

    onMount() {
        const animes = getAnimes();

        // Continue watching — horizontal scroller
        const watching = animes.filter(a => a.status === 'watching');
        const scroller = this.$('#anime-continue');
        if (scroller) {
            watching.forEach(m => {
                const card = document.createElement('div');
                card.className = 'media-card';
                card.style.cssText = 'min-width:140px;flex-shrink:0;';
                card.innerHTML = `
          <img class="media-card__poster" src="${m.poster}" alt="${m.title}" loading="lazy" style="height:200px">
          <div class="media-card__body">
            <div class="media-card__title">${m.title}</div>
            <div class="media-card__meta"><span>Ep ${Math.floor(Math.random() * m.episodes) + 1}</span></div>
          </div>`;
                scroller.appendChild(card);
            });
        }

        // Filters
        const genres = [...new Set(animes.flatMap(a => a.genres))];
        this._filterBar = new FilterBar({
            filters: ['Todos', ...genres.slice(0, 6)],
            onChange: (f) => this._applyFilter(f)
        });
        this._filterBar.mount(this.$('#anime-filters'));

        // Grid
        this._grid = new MediaGrid({ items: animes, gridId: 'anime-media-grid' });
        this._grid.mount(this.$('#anime-grid'));

        this._renderIcons();
    }

    _applyFilter(genre) {
        const animes = getAnimes();
        const items = genre.toLowerCase() === 'todos'
            ? animes
            : animes.filter(a => a.genres.some(g => g.toLowerCase() === genre.toLowerCase()));
        this._grid.destroy();
        this._grid = new MediaGrid({ items, gridId: 'anime-media-grid' });
        this._grid.mount(this.$('#anime-grid'));
    }

    destroy() {
        this._filterBar?.destroy();
        this._grid?.destroy();
        super.destroy();
    }

    _renderIcons() {
        if (window.lucide) window.lucide.createIcons({ nodes: this.el ? [this.el] : undefined });
    }
}
