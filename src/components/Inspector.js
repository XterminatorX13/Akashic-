import { Component } from './Component.js';
import { getState, on } from '../store.js';

export class Inspector extends Component {
  constructor() {
    super();
    this._unsub = on('selectedMedia', (media) => {
      if (media) this._updateContent(media);
    });
  }

  template() {
    const m = getState().selectedMedia;
    return `
    <aside class="inspector">
      ${m ? this._mediaTemplate(m) : this._emptyTemplate()}
    </aside>`;
  }

  _emptyTemplate() {
    return `
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;color:var(--text-3);gap:1rem;padding:2rem;text-align:center">
        <i data-lucide="mouse-pointer-click" class="w-12 h-12" style="opacity:.3"></i>
        <p style="font-size:.85rem">Selecione uma mídia<br>para ver os detalhes</p>
      </div>`;
  }

  _mediaTemplate(m) {
    return `
      <div class="inspector__hero">
        <img src="${m.poster}" alt="${m.title}">
        <div class="inspector__hero-overlay">
          <div class="inspector__title">${m.title}</div>
          <div class="inspector__tags">${m.genres.join(' · ')}</div>
          <div class="inspector__studio">${m.studio} · ${m.year}</div>
        </div>
      </div>

      <div class="inspector__body">
        <div class="inspector__section">
          <div class="inspector__section-title">
            Sinopse
            <span class="gemini-badge"><i data-lucide="sparkles" style="width:10px;height:10px"></i> Gemini AI</span>
          </div>
          <p class="inspector__synopsis">${m.synopsis}</p>
        </div>

        <div class="inspector__section">
          <div class="inspector__section-title">Dados Técnicos</div>
          <div class="inspector__tech-grid">
            <div class="inspector__tech-item">
              <div class="inspector__tech-label">Resolução</div>
              <div class="inspector__tech-value">${m.res}</div>
            </div>
            <div class="inspector__tech-item">
              <div class="inspector__tech-label">Bitrate</div>
              <div class="inspector__tech-value">${m.bitrate}</div>
            </div>
            <div class="inspector__tech-item">
              <div class="inspector__tech-label">Codec</div>
              <div class="inspector__tech-value">${m.codec}</div>
            </div>
            <div class="inspector__tech-item">
              <div class="inspector__tech-label">CRC32</div>
              <div class="inspector__tech-value">${m.hash}</div>
            </div>
            <div class="inspector__tech-item">
              <div class="inspector__tech-label">Tamanho</div>
              <div class="inspector__tech-value">${m.size}</div>
            </div>
            <div class="inspector__tech-item">
              <div class="inspector__tech-label">Áudio</div>
              <div class="inspector__tech-value">${m.audio}</div>
            </div>
          </div>
        </div>

        ${m.subs ? `
        <div class="inspector__section">
          <div class="inspector__section-title">Legendas</div>
          <div style="display:flex;gap:.4rem;flex-wrap:wrap">
            ${m.subs.map(s => `<span class="filter-pill" style="cursor:default;font-size:.65rem;padding:.3rem .7rem">${s}</span>`).join('')}
          </div>
        </div>` : ''}

        ${m.aiScore ? `
        <div class="inspector__section">
          <div class="inspector__section-title">AI Confidence</div>
          <div style="display:flex;align-items:center;gap:.8rem">
            <div class="progress-bar" style="flex:1">
              <div class="progress-fill" style="width:${m.aiScore}%;background:linear-gradient(90deg,var(--accent),var(--accent-orange))"></div>
            </div>
            <span style="font-size:.85rem;font-weight:800;font-family:'JetBrains Mono',monospace">${m.aiScore}%</span>
          </div>
        </div>` : ''}

        <div class="inspector__actions">
          <button class="btn-main">
            <i data-lucide="play" style="width:16px;height:16px"></i> ASSISTIR AGORA
          </button>
          <button class="btn-secondary">
            <i data-lucide="file-text" style="width:14px;height:14px"></i> Editar NFO
          </button>
          <button class="btn-secondary">
            <i data-lucide="shield-check" style="width:14px;height:14px"></i> Verificar
          </button>
        </div>
      </div>`;
  }

  _updateContent(m) {
    if (!this.el) return;
    this.el.innerHTML = this._mediaTemplate(m);
    this.el.classList.remove('inspector-fade');
    void this.el.offsetWidth;
    this.el.classList.add('inspector-fade');
    this._renderIcons();
  }

  onMount() {
    this._renderIcons();
  }

  destroy() {
    super.destroy();
    if (this._unsub) this._unsub();
  }

  _renderIcons() {
    if (window.lucide) window.lucide.createIcons({ nodes: this.el ? [this.el] : undefined });
  }
}
