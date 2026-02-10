import { Component } from './Component.js';
import { MediaCard } from './MediaCard.js';
import { on, getState } from '../store.js';

export class MediaGrid extends Component {
    constructor(props = {}) {
        super(props);
        this._cards = [];
    }

    template() {
        return `<div class="media-grid" id="${this.props.gridId || 'grid'}"></div>`;
    }

    onMount() {
        this._renderCards(this.props.items || []);

        // Subscribe to search query
        this._unsub = on('searchQuery', (q) => {
            this._filterCards(q);
        });
    }

    _renderCards(items) {
        const grid = this.el;
        if (!grid) return;
        grid.innerHTML = '';
        this._cards = [];

        items.forEach(media => {
            const card = new MediaCard({ media });
            card.mount(grid);
            this._cards.push(card);
        });
    }

    _filterCards(query) {
        this._cards.forEach(card => {
            const title = card.props.media.title.toLowerCase();
            card.el.style.display = title.includes(query) ? '' : 'none';
        });
    }

    destroy() {
        this._cards.forEach(c => c.destroy());
        this._cards = [];
        if (this._unsub) this._unsub();
        super.destroy();
    }
}
