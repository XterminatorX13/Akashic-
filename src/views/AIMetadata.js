import { Component } from '../components/Component.js';
import { SCAN_RESULTS, MEDIA } from '../data/mock.js';
import { showToast } from '../components/Toast.js';

export class AIMetadataView extends Component {
    template() {
        const scanned = MEDIA.filter(m => m.aiScore).length;
        const pending = 3;
        const errors = 1;
        const apiQuota = 64;

        return `
    <div class="view-section">
      <div class="section-header">
        <h2>AI Metadata Engine</h2>
        <button class="btn-icon btn-accent" id="btn-full-scan">
          <i data-lucide="brain" class="w-4 h-4"></i> FULL SCAN
        </button>
      </div>

      <div class="dash-grid">
        <div class="dash-card shimmer">
          <div class="dash-card__title">Escaneados</div>
          <div class="dash-card__value" style="color:var(--accent-green)">${scanned}</div>
          <div class="progress-bar mt-md">
            <div class="progress-fill" style="width:${(scanned / MEDIA.length * 100)}%;background:var(--accent-green)"></div>
          </div>
        </div>
        <div class="dash-card shimmer">
          <div class="dash-card__title">Pendentes</div>
          <div class="dash-card__value" style="color:var(--accent-yellow)">${pending}</div>
        </div>
        <div class="dash-card shimmer">
          <div class="dash-card__title">Erros</div>
          <div class="dash-card__value" style="color:var(--accent)">${errors}</div>
        </div>
        <div class="dash-card shimmer">
          <div class="dash-card__title">API Quota</div>
          <div class="dash-card__value" style="color:var(--accent-blue)">${apiQuota}%</div>
          <div class="progress-bar mt-md">
            <div class="progress-fill" style="width:${apiQuota}%;background:linear-gradient(90deg,var(--accent-blue),var(--accent-purple))"></div>
          </div>
        </div>
      </div>

      <div class="section-header mt-lg">
        <h3>Scans Recentes</h3>
      </div>
      <div style="background:var(--bg-card);border:1px solid var(--glass);border-radius:var(--radius);overflow:hidden">
        <table class="data-table">
          <thead>
            <tr>
              <th>Arquivo</th>
              <th>Status</th>
              <th>Confiança</th>
              <th>Tempo</th>
            </tr>
          </thead>
          <tbody>
            ${SCAN_RESULTS.map(s => `
              <tr>
                <td class="text-mono" style="font-size:.75rem">${s.file}</td>
                <td><span class="status-badge status-badge--${s.status}">${s.status.toUpperCase()}</span></td>
                <td>${s.confidence}</td>
                <td>${s.time}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
    }

    onMount() {
        this.listen(this.$('#btn-full-scan'), 'click', () => this._runScan());
        this._renderIcons();
    }

    _runScan() {
        const btn = this.$('#btn-full-scan');
        if (!btn || btn.dataset.scanning) return;
        btn.dataset.scanning = 'true';
        const orig = btn.innerHTML;
        btn.innerHTML = '<i data-lucide="loader" class="w-4 h-4" style="animation:spin 1s linear infinite"></i> SCANNING...';
        btn.style.opacity = '.7';
        this._renderIcons();

        this.$$('.progress-fill').forEach(p => p.classList.add('animated'));
        showToast('AI Scan iniciado...', 'info');
        setTimeout(() => showToast('Analisando 15 mídias com Gemini AI...', 'info'), 1200);
        setTimeout(() => showToast('12 metadatas atualizados ✓', 'success'), 2800);
        setTimeout(() => {
            btn.innerHTML = orig;
            btn.style.opacity = '1';
            delete btn.dataset.scanning;
            this._renderIcons();
            this.$$('.progress-fill').forEach(p => p.classList.remove('animated'));
            showToast('Full scan completo!', 'success');
        }, 3500);
    }

    _renderIcons() {
        if (window.lucide) window.lucide.createIcons({ nodes: this.el ? [this.el] : undefined });
    }
}
