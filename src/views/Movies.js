import { Component } from '../components/Component.js';
import { MediaGrid } from '../components/MediaGrid.js';
import { FilterBar } from '../components/FilterBar.js';
import { getMovies } from '../data/mock.js';

export class MoviesView extends Component {
    template() {
        const movies = getMovies();
        const totalWatch = movies.length * 2.2; // avg 2.2h per movie
        return `
    <div class="view-section">
      <div class="section-header">
        <h2>Filmes</h2>
        <span style="font-size:.75rem;color:var(--text-3)">${movies.length} filmes • ~${totalWatch.toFixed(0)}h de conteúdo</span>
      </div>

      <div class="stats-row">
        <div class="stat-card shimmer">
          <div class="stat-card__icon" style="background:rgba(203,166,247,.15)">
            <i data-lucide="film" class="w-5 h-5" style="color:var(--accent-purple)"></i>
          </div>
          <div>
            <div class="stat-card__value">${movies.length}</div>
            <div class="stat-card__label">Total de filmes</div>
          </div>
        </div>
        <div class="stat-card shimmer">
          <div class="stat-card__icon" style="background:rgba(137,180,250,.15)">
            <i data-lucide="clock" class="w-5 h-5" style="color:var(--accent-blue)"></i>
          </div>
          <div>
            <div class="stat-card__value">${totalWatch.toFixed(0)}h</div>
            <div class="stat-card__label">Tempo total</div>
          </div>
        </div>
        <div class="stat-card shimmer">
          <div class="stat-card__icon" style="background:rgba(249,226,175,.15)">
            <i data-lucide="star" class="w-5 h-5" style="color:var(--accent-yellow)"></i>
          </div>
          <div>
            <div class="stat-card__value">${(movies.reduce((a, m) => a + m.rating, 0) / movies.length).toFixed(1)}</div>
            <div class="stat-card__label">Nota média</div>
          </div>
        </div>
      </div>

      <div class="section-header mt-lg">
        <h3>Coleção Nolan</h3>
      </div>
      <div class="scroller" id="movies-collection"></div>

      <div id="movies-filters"></div>

      <div class="section-header">
        <h3>Todos os Filmes</h3>
      </div>
      <div id="movies-grid"></div>
    </div>`;
    }

    onMount() {
        const movies = getMovies();

        // Collection scroller (Nolan films)
        const nolan = movies.filter(m => ['Inception', 'Interstellar', 'Dune: Part Two'].includes(m.title));
        const scroller = this.$('#movies-collection');
        if (scroller) {
            nolan.forEach(m => {
                const card = document.createElement('div');
                card.className = 'media-card';
                card.style.cssText = 'min-width:140px;flex-shrink:0;';
                card.innerHTML = `
          <img class="media-card__poster" src="${m.poster}" alt="${m.title}" loading="lazy" style="height:200px">
          <div class="media-card__body">
            <div class="media-card__title">${m.title}</div>
            <div class="media-card__meta"><span>${m.year}</span><span>${m.res.includes('3840') ? '4K' : 'HD'}</span></div>
          </div>`;
                scroller.appendChild(card);
            });
        }

        // Filters
        const genres = [...new Set(movies.flatMap(m => m.genres))];
        this._filterBar = new FilterBar({
            filters: ['Todos', ...genres.slice(0, 5)],
            onChange: (f) => this._applyFilter(f)
        });
        this._filterBar.mount(this.$('#movies-filters'));

        // Grid
        this._grid = new MediaGrid({ items: movies, gridId: 'movies-media-grid' });
        this._grid.mount(this.$('#movies-grid'));

        this._renderIcons();
    }

    _applyFilter(genre) {
        const movies = getMovies();
        const items = genre.toLowerCase() === 'todos'
            ? movies
            : movies.filter(m => m.genres.some(g => g.toLowerCase() === genre.toLowerCase()));
        this._grid.destroy();
        this._grid = new MediaGrid({ items, gridId: 'movies-media-grid' });
        this._grid.mount(this.$('#movies-grid'));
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
