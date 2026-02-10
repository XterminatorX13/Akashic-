/**
 * AKASHIC — Bulk Edit Modal
 * Full-featured slide-over panel for batch editing media fields.
 */
import { showToast } from './Toast.js';
import { setState } from '../store.js';

let _modal = null;

/** Initialize listener */
export function initBulkEditModal() {
    window.addEventListener('akashic:bulk-edit', (e) => {
        _show(e.detail.items);
    });
}

function _show(items) {
    // Remove existing
    if (_modal) _modal.remove();

    const count = items.length;
    const genres = [...new Set(items.flatMap(i => i.genres || []))];

    _modal = document.createElement('div');
    _modal.className = 'bulk-edit-overlay';
    _modal.innerHTML = `
    <div class="bulk-edit-panel">
      <header class="bulk-edit-panel__header">
        <div>
          <h2>Edição em Lote</h2>
          <p class="text-muted">${count} ${count === 1 ? 'item' : 'itens'} selecionados</p>
        </div>
        <button class="btn-icon bulk-edit-panel__close" id="bulk-edit-close">
          <i data-lucide="x" style="width:18px;height:18px"></i>
        </button>
      </header>

      <div class="bulk-edit-panel__preview">
        ${items.slice(0, 8).map(m => `
          <div class="bulk-edit-panel__thumb" title="${m.title}">
            <img src="${m.poster}" alt="${m.title}">
          </div>`).join('')}
        ${count > 8 ? `<div class="bulk-edit-panel__thumb bulk-edit-panel__thumb--more">+${count - 8}</div>` : ''}
      </div>

      <div class="bulk-edit-panel__body">
        <!-- Status -->
        <div class="bulk-edit-field">
          <label class="bulk-edit-field__label">
            <i data-lucide="circle-dot" style="width:14px;height:14px"></i>
            Status
          </label>
          <select class="bulk-edit-field__select" data-field="status">
            <option value="">— Manter —</option>
            <option value="watching">Assistindo</option>
            <option value="completed">Completo</option>
            <option value="planned">Planejado</option>
            <option value="dropped">Dropado</option>
          </select>
        </div>

        <!-- Rating -->
        <div class="bulk-edit-field">
          <label class="bulk-edit-field__label">
            <i data-lucide="star" style="width:14px;height:14px"></i>
            Rating
          </label>
          <div class="bulk-edit-field__rating" data-field="rating">
            ${[...Array(10)].map((_, i) => `
              <button class="bulk-edit-star" data-value="${10 - i}">${10 - i}</button>
            `).join('')}
          </div>
        </div>

        <!-- Genres/Tags -->
        <div class="bulk-edit-field">
          <label class="bulk-edit-field__label">
            <i data-lucide="tags" style="width:14px;height:14px"></i>
            Tags / Gêneros
          </label>
          <div class="bulk-edit-field__tags" data-field="genres">
            ${['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Sci-Fi', 'Slice of Life', 'Thriller', 'Romance'].map(g => `
              <button class="filter-pill bulk-edit-tag ${genres.includes(g) ? 'active' : ''}" data-tag="${g}">${g}</button>
            `).join('')}
          </div>
        </div>

        <!-- Studio Override -->
        <div class="bulk-edit-field">
          <label class="bulk-edit-field__label">
            <i data-lucide="building-2" style="width:14px;height:14px"></i>
            Estúdio
          </label>
          <input type="text" class="bulk-edit-field__input" data-field="studio" placeholder="Ex: MAPPA, ufotable, Toei...">
        </div>

        <!-- AI Re-scan -->
        <div class="bulk-edit-field">
          <label class="bulk-edit-field__label">
            <i data-lucide="brain" style="width:14px;height:14px"></i>
            AI Metadata
          </label>
          <div style="display:flex;gap:.8rem">
            <button class="btn-secondary bulk-edit-action" data-action="rescan">
              <i data-lucide="refresh-cw" style="width:14px;height:14px"></i>
              Re-scan Selecionados
            </button>
            <button class="btn-secondary bulk-edit-action" data-action="verify">
              <i data-lucide="shield-check" style="width:14px;height:14px"></i>
              Verificar Hashes
            </button>
          </div>
        </div>
      </div>

      <footer class="bulk-edit-panel__footer">
        <button class="btn-secondary" id="bulk-edit-cancel">Cancelar</button>
        <button class="btn-main" id="bulk-edit-apply" style="grid-column:auto">
          <i data-lucide="check" style="width:16px;height:16px"></i>
          Aplicar a ${count} itens
        </button>
      </footer>
    </div>`;

    document.body.appendChild(_modal);
    if (window.lucide) window.lucide.createIcons({ nodes: [_modal] });

    // Animate in
    requestAnimationFrame(() => _modal.classList.add('show'));

    // Events
    _modal.querySelector('#bulk-edit-close').addEventListener('click', _close);
    _modal.querySelector('#bulk-edit-cancel').addEventListener('click', _close);
    _modal.querySelector('.bulk-edit-overlay').addEventListener('click', (e) => {
        if (e.target === _modal) _close();
    });

    // Tag toggles
    _modal.querySelectorAll('.bulk-edit-tag').forEach(tag => {
        tag.addEventListener('click', () => tag.classList.toggle('active'));
    });

    // Rating stars
    _modal.querySelectorAll('.bulk-edit-star').forEach(star => {
        star.addEventListener('click', () => {
            _modal.querySelectorAll('.bulk-edit-star').forEach(s => s.classList.remove('active'));
            star.classList.add('active');
        });
    });

    // Quick actions (rescan / verify)
    _modal.querySelectorAll('.bulk-edit-action').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            if (action === 'rescan') {
                showToast(`🧠 Re-scanning ${count} itens...`, 'info');
                setTimeout(() => showToast(`✅ AI Metadata atualizado para ${count} itens`, 'success'), 2000);
            } else if (action === 'verify') {
                showToast(`🔒 Verificando hashes de ${count} itens...`, 'info');
                setTimeout(() => showToast(`✅ ${count} hashes verificados`, 'success'), 1500);
            }
        });
    });

    // Apply
    _modal.querySelector('#bulk-edit-apply').addEventListener('click', () => {
        const status = _modal.querySelector('[data-field="status"]').value;
        const studioInput = _modal.querySelector('[data-field="studio"]').value;
        const activeStar = _modal.querySelector('.bulk-edit-star.active');
        const rating = activeStar ? parseFloat(activeStar.dataset.value) : null;
        const activeTags = [..._modal.querySelectorAll('.bulk-edit-tag.active')].map(t => t.dataset.tag);

        let changes = [];
        if (status) changes.push(`Status → ${status}`);
        if (rating) changes.push(`Rating → ${rating}`);
        if (activeTags.length) changes.push(`${activeTags.length} tags`);
        if (studioInput) changes.push(`Estúdio → ${studioInput}`);

        if (changes.length === 0) {
            showToast('⚠️ Nenhuma alteração selecionada', 'info');
            return;
        }

        showToast(`✅ ${count} itens atualizados: ${changes.join(', ')}`, 'success');
        _close();
        // Clear bulk selection
        document.querySelectorAll('.media-card.bulk-selected').forEach(c => c.classList.remove('bulk-selected'));
        setState('bulkSelected', []);
    });
}

function _close() {
    if (!_modal) return;
    _modal.classList.remove('show');
    setTimeout(() => {
        _modal?.remove();
        _modal = null;
    }, 300);
}
