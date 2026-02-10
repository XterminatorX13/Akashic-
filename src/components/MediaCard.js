import { Component } from './Component.js';
import { setState, getState } from '../store.js';
import { showContextMenu } from './ContextMenu.js';

export class MediaCard extends Component {
  template() {
    const m = this.props.media;
    return `
    <div class="media-card" data-id="${m.id}">
      <div class="media-card__check" title="Selecionar">
        <i data-lucide="check" style="width:14px;height:14px"></i>
      </div>
      <div class="media-card__poster-wrap">
        <img class="media-card__poster" src="${m.poster}" alt="${m.title}" loading="lazy">
      </div>
      ${m.rating ? `<div class="media-card__badge">★ ${m.rating}</div>` : ''}
      <div class="media-card__status media-card__status--${m.status}"></div>
      <div class="media-card__body">
        <div class="media-card__title">${m.title}</div>
        <div class="media-card__meta">
          <span>${m.year} • ${m.studio}</span>
          <span class="star"><i data-lucide="star" style="width:12px;height:12px"></i> ${m.rating || '—'}</span>
        </div>
      </div>
    </div>`;
  }

  onMount() {
    const checkBtn = this.el.querySelector('.media-card__check');

    // Checkbox click → toggle bulk select
    this.listen(checkBtn, 'click', (e) => {
      e.stopPropagation();
      this._toggleBulkSelect();
    });

    // Click → single select (normal) or bulk select with Ctrl
    this.listen(this.el, 'click', (e) => {
      if (e.target.closest('.media-card__check')) return;

      if (e.ctrlKey || e.metaKey) {
        // Ctrl+Click → toggle in bulk
        e.preventDefault();
        this._toggleBulkSelect();
      } else if (e.shiftKey) {
        // Shift+Click → range select
        e.preventDefault();
        this._rangeSelect();
      } else {
        // Normal click → single select (inspector)
        document.querySelectorAll('.media-card').forEach(c => c.classList.remove('selected'));
        this.el.classList.add('selected');
        setState('selectedMedia', this.props.media);
      }
    });

    // Right-click → context menu
    this.listen(this.el, 'contextmenu', (e) => {
      e.preventDefault();
      showContextMenu(e.clientX, e.clientY, this.props.media);
    });

    // Render Lucide icons
    if (window.lucide) window.lucide.createIcons({ nodes: [this.el] });
  }

  /** Toggle this card's membership in the bulk selection */
  _toggleBulkSelect() {
    const items = [...(getState().bulkSelected || [])];
    const idx = items.findIndex(i => i.id === this.props.media.id);

    if (idx >= 0) {
      items.splice(idx, 1);
      this.el.classList.remove('bulk-selected');
    } else {
      items.push(this.props.media);
      this.el.classList.add('bulk-selected');
    }

    setState('bulkSelected', items);
    setState('lastBulkClickId', this.props.media.id);
  }

  /** Range select from last-clicked to this card */
  _rangeSelect() {
    const grid = this.el.closest('.media-grid');
    if (!grid) return;

    const allCards = [...grid.querySelectorAll('.media-card')];
    const lastId = getState().lastBulkClickId;
    const currentIdx = allCards.indexOf(this.el);
    const lastIdx = lastId
      ? allCards.findIndex(c => c.dataset.id == lastId)
      : 0;

    const [start, end] = [Math.min(lastIdx, currentIdx), Math.max(lastIdx, currentIdx)];
    const items = [];

    allCards.forEach((card, i) => {
      if (i >= start && i <= end) {
        card.classList.add('bulk-selected');
        // Find media in store or fallback
        const id = parseInt(card.dataset.id);
        const media = (getState().media || []).find(m => m.id === id) || { id };
        items.push(media);
      }
    });

    setState('bulkSelected', items);
    setState('lastBulkClickId', this.props.media.id);
  }
}
