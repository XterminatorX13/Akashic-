/**
 * AKASHIC — View Toggle + Sort
 * Switches between grid, list, and compact views.
 * Also handles sort dropdown.
 */
import { Component } from './Component.js';
import { setState, getState, on } from '../store.js';

const VIEWS = [
    { id: 'grid', icon: 'layout-grid', label: 'Grid' },
    { id: 'list', icon: 'list', label: 'Lista' },
    { id: 'compact', icon: 'rows-3', label: 'Compacto' },
];

const SORTS = [
    { id: 'title', label: 'Nome' },
    { id: 'year', label: 'Ano' },
    { id: 'rating', label: 'Rating' },
    { id: 'status', label: 'Status' },
];

export class ViewToggle extends Component {
    template() {
        const currentView = getState().viewMode || 'grid';
        const currentSort = getState().sortBy || 'title';

        return `
    <div class="view-controls">
      <div class="view-toggle">
        ${VIEWS.map(v => `
          <button class="view-toggle__btn ${v.id === currentView ? 'active' : ''}" data-view="${v.id}" title="${v.label}">
            <i data-lucide="${v.icon}" style="width:16px;height:16px"></i>
          </button>`).join('')}
      </div>

      <div class="sort-control">
        <i data-lucide="arrow-up-down" style="width:14px;height:14px;color:var(--text-3)"></i>
        <select class="sort-control__select" id="sort-select">
          ${SORTS.map(s => `
            <option value="${s.id}" ${s.id === currentSort ? 'selected' : ''}>${s.label}</option>
          `).join('')}
        </select>
      </div>
    </div>`;
    }

    onMount() {
        if (window.lucide) window.lucide.createIcons({ nodes: [this.el] });

        // View toggle buttons
        this.el.querySelectorAll('.view-toggle__btn').forEach(btn => {
            this.listen(btn, 'click', () => {
                const mode = btn.dataset.view;
                setState('viewMode', mode);
                this.el.querySelectorAll('.view-toggle__btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                _applyViewMode(mode);
            });
        });

        // Sort select
        const sortSelect = this.el.querySelector('#sort-select');
        this.listen(sortSelect, 'change', () => {
            setState('sortBy', sortSelect.value);
            window.dispatchEvent(new CustomEvent('akashic:sort-changed', {
                detail: { sortBy: sortSelect.value }
            }));
        });
    }
}

/** Apply view mode class to the nearest media grid */
function _applyViewMode(mode) {
    document.querySelectorAll('.media-grid').forEach(grid => {
        grid.classList.remove('media-grid--list', 'media-grid--compact');
        if (mode === 'list') grid.classList.add('media-grid--list');
        else if (mode === 'compact') grid.classList.add('media-grid--compact');
    });
}

// Apply on store change (for route transitions)
on('viewMode', (mode) => _applyViewMode(mode));
