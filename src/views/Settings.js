import { Component } from '../components/Component.js';
import { showToast } from '../components/Toast.js';

export class SettingsView extends Component {
    template() {
        return `
    <div class="view-section">
      <div class="section-header">
        <h2>Configurações</h2>
      </div>

      <!-- Appearance -->
      <div class="settings-section">
        <div class="settings-section__title">Aparência</div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label">Tema Escuro</div>
            <div class="settings-row__desc">Interface com fundo escuro (recomendado)</div>
          </div>
          <div class="toggle on" data-setting="darkTheme"></div>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label">Animações</div>
            <div class="settings-row__desc">Transições suaves entre views</div>
          </div>
          <div class="toggle on" data-setting="animations"></div>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label">Densidade Compacta</div>
            <div class="settings-row__desc">Reduzir espaçamento para mais conteúdo</div>
          </div>
          <div class="toggle" data-setting="compact"></div>
        </div>
      </div>

      <!-- Directories -->
      <div class="settings-section">
        <div class="settings-section__title">Diretórios da Biblioteca</div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label text-mono" style="font-size:.8rem">D:\\Media\\Anime</div>
            <div class="settings-row__desc">1,247 arquivos • 892 GB</div>
          </div>
          <button class="btn-icon" style="font-size:.7rem">
            <i data-lucide="folder-open" class="w-4 h-4"></i>
          </button>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label text-mono" style="font-size:.8rem">D:\\Media\\Movies</div>
            <div class="settings-row__desc">386 arquivos • 468 GB</div>
          </div>
          <button class="btn-icon" style="font-size:.7rem">
            <i data-lucide="folder-open" class="w-4 h-4"></i>
          </button>
        </div>
        <div style="margin-top:var(--sp-sm)">
          <button class="btn-icon" style="font-size:.75rem;width:100%;justify-content:center">
            <i data-lucide="plus" class="w-4 h-4"></i> Adicionar Diretório
          </button>
        </div>
      </div>

      <!-- API Keys -->
      <div class="settings-section">
        <div class="settings-section__title">Chaves de API</div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label">TMDB API Key</div>
            <div class="settings-row__desc text-mono" style="font-size:.7rem">sk-****************************a4f2</div>
          </div>
          <button class="btn-icon" style="font-size:.7rem">
            <i data-lucide="eye" class="w-4 h-4"></i>
          </button>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label">AniList Token</div>
            <div class="settings-row__desc text-mono" style="font-size:.7rem">al-****************************9b1e</div>
          </div>
          <button class="btn-icon" style="font-size:.7rem">
            <i data-lucide="eye" class="w-4 h-4"></i>
          </button>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label">Gemini AI Key</div>
            <div class="settings-row__desc text-mono" style="font-size:.7rem">gm-****************************7c3d</div>
          </div>
          <button class="btn-icon" style="font-size:.7rem">
            <i data-lucide="eye" class="w-4 h-4"></i>
          </button>
        </div>
      </div>

      <!-- Scan Settings -->
      <div class="settings-section">
        <div class="settings-section__title">Scan Automático</div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label">Scan ao Iniciar</div>
            <div class="settings-row__desc">Executar scan ao abrir o aplicativo</div>
          </div>
          <div class="toggle on" data-setting="scanOnStart"></div>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label">Intervalo de Scan</div>
            <div class="settings-row__desc">Verificar novos arquivos periodicamente</div>
          </div>
          <select style="background:var(--bg-surface);color:var(--text-1);border:1px solid var(--glass);border-radius:var(--radius-sm);padding:.4rem .8rem;font-size:.8rem;font-family:inherit">
            <option>A cada 30 min</option>
            <option selected>A cada 1 hora</option>
            <option>A cada 6 horas</option>
            <option>Diariamente</option>
          </select>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label">Verificação de Hash</div>
            <div class="settings-row__desc">Validar integridade CRC32 automaticamente</div>
          </div>
          <div class="toggle" data-setting="autoHash"></div>
        </div>
      </div>
    </div>`;
    }

    onMount() {
        // Toggle logic
        this.$$('.toggle').forEach(toggle => {
            this.listen(toggle, 'click', () => {
                toggle.classList.toggle('on');
                const setting = toggle.dataset.setting;
                const state = toggle.classList.contains('on') ? 'ativado' : 'desativado';
                showToast(`${setting}: <b>${state}</b>`, 'success', 1500);
            });
        });

        this._renderIcons();
    }

    _renderIcons() {
        if (window.lucide) window.lucide.createIcons({ nodes: this.el ? [this.el] : undefined });
    }
}
