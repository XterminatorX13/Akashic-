/**
 * AKASHIC — Modal (reusable)
 */

/**
 * Show a modal dialog.
 * @param {Object} opts
 * @param {string} opts.title
 * @param {string} opts.body — HTML
 * @param {string} [opts.confirmText='Confirmar']
 * @param {string} [opts.cancelText='Cancelar']
 * @param {Function} [opts.onConfirm]
 * @param {boolean} [opts.danger=false]
 * @param {Function} [opts.customHandler] — receives the backdrop element
 */
export function showModal(opts) {
  const root = document.getElementById('modal-root');
  if (!root) return;

  const showConfirm = opts.confirmText !== '';

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal">
      <div class="modal__header">
        <span>${opts.title}</span>
        <button class="btn-icon" id="modal-close" style="padding:.3rem">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div class="modal__body">${opts.body}</div>
      <div class="modal__footer">
        <button class="btn-icon" id="modal-cancel">${opts.cancelText || 'Cancelar'}</button>
        ${showConfirm ? `
        <button class="btn-icon ${opts.danger ? '' : 'btn-accent'}" id="modal-confirm" style="${opts.danger ? 'color:var(--accent)' : ''}">
          ${opts.confirmText || 'Confirmar'}
        </button>` : ''}
      </div>
    </div>`;

  root.appendChild(backdrop);
  if (window.lucide) window.lucide.createIcons({ nodes: [backdrop] });

  const close = () => {
    backdrop.style.opacity = '0';
    setTimeout(() => backdrop.remove(), 200);
  };

  backdrop.querySelector('#modal-close').addEventListener('click', close);
  backdrop.querySelector('#modal-cancel').addEventListener('click', close);

  const confirmBtn = backdrop.querySelector('#modal-confirm');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      if (opts.onConfirm) opts.onConfirm();
      close();
    });
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  // Custom handler for special modals (pickers etc.)
  if (opts.customHandler) {
    opts.customHandler(backdrop);
  }
}
