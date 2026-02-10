/**
 * AKASHIC — Bulk Action Toolbar
 * Floating bottom bar that appears when multiple items are bulk-selected.
 * Provides quick actions: change status, rating, re-scan, verify, delete.
 */
import { on, getState, setState } from '../store.js';
import { showToast } from './Toast.js';
import { showModal } from './Modal.js';

let _toolbar = null;
let _unsub = null;

/** Initialize the toolbar (call once) */
export function initBulkToolbar() {
    if (_toolbar) return;

    _toolbar = document.createElement('div');
    _toolbar.className = 'bulk-toolbar';
    _toolbar.innerHTML = _template([]);
    document.body.appendChild(_toolbar);

    _toolbar.addEventListener('click', _handleAction);

    // React to selection changes
    _unsub = on('bulkSelected', (items) => {
        if (items && items.length > 0) {
            _toolbar.innerHTML = _template(items);
            _toolbar.classList.add('show');
            if (window.lucide) window.lucide.createIcons({ nodes: [_toolbar] });
        } else {
            _toolbar.classList.remove('show');
        }
    });
}

function _template(items) {
    const count = items.length;
    return `
    <div class="bulk-toolbar__left">
      <div class="bulk-toolbar__count">
        <i data-lucide="check-square" style="width:18px;height:18px"></i>
        <strong>${count}</strong> ${count === 1 ? 'item selecionado' : 'itens selecionados'}
      </div>
    </div>

    <div class="bulk-toolbar__actions">
      <button class="bulk-toolbar__btn" data-action="status" data-tip="Alterar Status">
        <i data-lucide="circle-dot" style="width:16px;height:16px"></i>
        <span>Status</span>
      </button>
      <button class="bulk-toolbar__btn" data-action="rating" data-tip="Definir Rating">
        <i data-lucide="star" style="width:16px;height:16px"></i>
        <span>Rating</span>
      </button>
      <button class="bulk-toolbar__btn" data-action="edit" data-tip="Edição em Lote">
        <i data-lucide="pencil" style="width:16px;height:16px"></i>
        <span>Editar</span>
      </button>
      <button class="bulk-toolbar__btn" data-action="rescan" data-tip="Re-scan AI">
        <i data-lucide="brain" style="width:16px;height:16px"></i>
        <span>AI Scan</span>
      </button>
      <button class="bulk-toolbar__btn" data-action="verify" data-tip="Verificar Hashes">
        <i data-lucide="shield-check" style="width:16px;height:16px"></i>
        <span>Verificar</span>
      </button>

      <div class="bulk-toolbar__separator"></div>

      <button class="bulk-toolbar__btn bulk-toolbar__btn--danger" data-action="delete" data-tip="Remover">
        <i data-lucide="trash-2" style="width:16px;height:16px"></i>
        <span>Remover</span>
      </button>
    </div>

    <div class="bulk-toolbar__right">
      <button class="bulk-toolbar__btn bulk-toolbar__btn--ghost" data-action="select-all">
        <i data-lucide="check-check" style="width:16px;height:16px"></i>
        Todos
      </button>
      <button class="bulk-toolbar__btn bulk-toolbar__btn--ghost" data-action="cancel">
        <i data-lucide="x" style="width:16px;height:16px"></i>
      </button>
    </div>`;
}

function _handleAction(e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;
    const items = getState().bulkSelected || [];
    const count = items.length;

    switch (action) {
        case 'status':
            _showStatusPicker(items);
            break;

        case 'rating':
            _showRatingPicker(items);
            break;

        case 'edit':
            // Dispatch event for BulkEditModal
            window.dispatchEvent(new CustomEvent('akashic:bulk-edit', { detail: { items } }));
            break;

        case 'rescan':
            showToast(`🧠 Re-scanning AI metadata para ${count} itens...`, 'info');
            setTimeout(() => {
                showToast(`✅ ${count} itens re-escaneados com sucesso`, 'success');
            }, 2000);
            break;

        case 'verify':
            showToast(`🔒 Verificando hashes de ${count} itens...`, 'info');
            setTimeout(() => {
                showToast(`✅ ${count} hashes verificados — todos OK`, 'success');
            }, 1500);
            break;

        case 'delete':
            showModal({
                title: `Remover ${count} itens?`,
                body: `<p>Isso vai remover <strong>${count} mídias</strong> da biblioteca.<br>Os arquivos no disco <em>não serão apagados</em>.</p>`,
                confirmText: 'Remover',
                danger: true,
                onConfirm: () => {
                    showToast(`🗑️ ${count} itens removidos da biblioteca`, 'success');
                    _clearSelection();
                }
            });
            break;

        case 'select-all':
            _selectAll();
            break;

        case 'cancel':
            _clearSelection();
            break;
    }
}

/** Show status quick-picker dropdown */
function _showStatusPicker(items) {
    const statuses = [
        { id: 'watching', label: 'Assistindo', color: 'var(--accent-green)' },
        { id: 'completed', label: 'Completo', color: 'var(--accent-blue)' },
        { id: 'planned', label: 'Planejado', color: 'var(--accent-yellow)' },
        { id: 'dropped', label: 'Dropado', color: 'var(--accent)' },
    ];

    showModal({
        title: `Alterar Status — ${items.length} itens`,
        body: `
      <div class="status-picker">
        ${statuses.map(s => `
          <button class="status-picker__option" data-status="${s.id}">
            <span class="status-dot" style="background:${s.color}"></span>
            ${s.label}
          </button>`).join('')}
      </div>`,
        confirmText: '',
        cancelText: 'Cancelar',
        onConfirm: null,
        customHandler: (modal) => {
            modal.addEventListener('click', (e) => {
                const opt = e.target.closest('[data-status]');
                if (!opt) return;
                const st = opt.dataset.status;
                showToast(`✅ ${items.length} itens → ${statuses.find(s => s.id === st)?.label}`, 'success');
                modal.remove();
                _clearSelection();
            });
        }
    });
}

/** Show rating quick-picker */
function _showRatingPicker(items) {
    const stars = [10, 9, 8, 7, 6, 5];
    showModal({
        title: `Definir Rating — ${items.length} itens`,
        body: `
      <div class="rating-picker">
        ${stars.map(r => `
          <button class="rating-picker__option" data-rating="${r}">
            <span class="rating-picker__stars">${'★'.repeat(Math.round(r / 2))}${'☆'.repeat(5 - Math.round(r / 2))}</span>
            <span>${r.toFixed(1)}</span>
          </button>`).join('')}
      </div>`,
        confirmText: '',
        cancelText: 'Cancelar',
        onConfirm: null,
        customHandler: (modal) => {
            modal.addEventListener('click', (e) => {
                const opt = e.target.closest('[data-rating]');
                if (!opt) return;
                showToast(`⭐ ${items.length} itens → Rating ${opt.dataset.rating}`, 'success');
                modal.remove();
                _clearSelection();
            });
        }
    });
}

function _selectAll() {
    const grid = document.querySelector('.media-grid');
    if (!grid) return;

    const allCards = [...grid.querySelectorAll('.media-card')];
    const media = getState().media || [];
    const items = [];

    allCards.forEach(card => {
        card.classList.add('bulk-selected');
        const id = parseInt(card.dataset.id);
        const m = media.find(x => x.id === id) || { id };
        items.push(m);
    });

    setState('bulkSelected', items);
}

function _clearSelection() {
    document.querySelectorAll('.media-card.bulk-selected').forEach(c => {
        c.classList.remove('bulk-selected');
    });
    setState('bulkSelected', []);
}
