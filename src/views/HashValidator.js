import { Component } from '../components/Component.js';
import { HASH_RESULTS } from '../data/mock.js';

export class HashValidatorView extends Component {
    template() {
        const ok = HASH_RESULTS.filter(h => h.status === 'ok').length;
        const mismatch = HASH_RESULTS.filter(h => h.status === 'mismatch').length;
        const pending = HASH_RESULTS.filter(h => h.status === 'pending').length;

        return `
    <div class="view-section">
      <div class="section-header">
        <h2>Hash Validator</h2>
        <button class="btn-icon" id="btn-verify-all">
          <i data-lucide="shield-check" class="w-4 h-4"></i> Verificar Todos
        </button>
      </div>

      <div class="dash-grid">
        <div class="dash-card shimmer">
          <div class="dash-card__title">Verificados OK</div>
          <div class="dash-card__value" style="color:var(--accent-green)">${ok}</div>
        </div>
        <div class="dash-card shimmer">
          <div class="dash-card__title">Mismatch</div>
          <div class="dash-card__value" style="color:var(--accent)">${mismatch}</div>
        </div>
        <div class="dash-card shimmer">
          <div class="dash-card__title">Pendentes</div>
          <div class="dash-card__value" style="color:var(--accent-yellow)">${pending}</div>
        </div>
      </div>

      <div class="section-header mt-lg">
        <h3>Verificações</h3>
      </div>
      <div style="background:var(--bg-card);border:1px solid var(--glass);border-radius:var(--radius);overflow:hidden">
        <table class="data-table">
          <thead>
            <tr>
              <th>Arquivo</th>
              <th>CRC32</th>
              <th>Status</th>
              <th>Tamanho</th>
            </tr>
          </thead>
          <tbody>
            ${HASH_RESULTS.map(h => `
              <tr>
                <td class="text-mono" style="font-size:.75rem">${h.file}</td>
                <td class="text-mono" style="color:var(--accent-blue)">${h.crc}</td>
                <td><span class="status-badge status-badge--${h.status}">${h.status.toUpperCase()}</span></td>
                <td>${h.size}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
    }

    onMount() {
        const btn = this.$('#btn-verify-all');
        if (btn) {
            this.listen(btn, 'click', () => {
                import('../components/Toast.js').then(({ showToast }) => {
                    showToast('Verificação de hash iniciada...', 'info');
                    setTimeout(() => showToast('4/6 arquivos verificados ✓', 'success'), 2000);
                    setTimeout(() => showToast('1 mismatch detectado!', 'error'), 2500);
                });
            });
        }
        this._renderIcons();
    }

    _renderIcons() {
        if (window.lucide) window.lucide.createIcons({ nodes: this.el ? [this.el] : undefined });
    }
}
