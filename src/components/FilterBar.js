import { Component } from './Component.js';

export class FilterBar extends Component {
    template() {
        const pills = this.props.filters || ['Todos'];
        return `
    <div class="filter-bar">
      ${pills.map((f, i) => `
        <button class="filter-pill ${i === 0 ? 'active' : ''}" data-filter="${f}">${f}</button>
      `).join('')}
    </div>`;
    }

    onMount() {
        this.$$('.filter-pill').forEach(pill => {
            this.listen(pill, 'click', () => {
                this.$$('.filter-pill').forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                if (this.props.onChange) {
                    this.props.onChange(pill.dataset.filter);
                }
            });
        });
    }
}
