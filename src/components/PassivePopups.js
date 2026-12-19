/**
 * PassivePopups.js — Passive-Aggressive Modal Queue
 * - Maintains a queue of sassy roast modals attacking your choices
 *   (e.g., "Are you SURE you want to delete 'buy milk'? Milk is important.").
 * - Every popup has BOTH a working Cancel and a working Confirm button.
 */

import { PASSIVE_AGGRESSIVE_POPUPS } from '../data/trollData.js';
import { store } from '../state/chaosState.js';
import { escapeHtml, pick } from '../utils/dom.js';
import { chaosAudio } from '../utils/audio.js';

let globalEnqueue = null;

export function enqueueRoastPopup(customItem = null) {
  if (globalEnqueue) globalEnqueue(customItem);
}

export function mountPassivePopups(overlayRoot) {
  const queue = [];
  let activeModal = null;

  function showNext() {
    if (activeModal || queue.length === 0 || store.state.surrenderMode || store.state.easyModeActive) {
      return;
    }

    const item = queue.shift();
    activeModal = document.createElement('div');
    activeModal.className = 'modal-backdrop';
    activeModal.style.zIndex = '1260';

    activeModal.innerHTML = `
      <div class="exit-modal-card" role="dialog" aria-label="${escapeHtml(item.title)}" style="box-shadow:12px 12px 0 #00e5ff;">
        <div class="eyebrow" style="background:#f5ff00;color:#000;border:2px solid #000;padding:0.2rem 0.6rem;margin-bottom:0.5rem;">
          😒 PASSIVE-AGGRESSIVE CHECK ${queue.length > 0 ? `(+${queue.length} queued)` : ''}
        </div>
        <h2 style="font-family:var(--font-serif);margin:0.25rem 0 0.5rem;font-size:1.5rem;">
          ${escapeHtml(item.title)}
        </h2>
        <p style="font-size:0.95rem;margin:0 0 1.25rem;">
          ${escapeHtml(item.body)}
        </p>
        <div style="display:flex;gap:0.65rem;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="btn-secondary" data-act="cancel">${escapeHtml(item.cancelText)}</button>
          <button type="button" class="btn-primary" data-act="confirm">${escapeHtml(item.confirmText)}</button>
        </div>
      </div>
    `;

    const finish = (toastMsg, isConfirm) => {
      if (activeModal) {
        activeModal.remove();
        activeModal = null;
      }
      store.recordPopupSurvived();
      store.toast(toastMsg, 'info');
      chaosAudio[isConfirm ? 'playVineBoom' : 'playPop']();
      if (queue.length > 0) setTimeout(showNext, 260);
    };

    activeModal.querySelector('[data-act="cancel"]').addEventListener('click', () => {
      finish(item.cancelToast, false);
    });
    activeModal.querySelector('[data-act="confirm"]').addEventListener('click', () => {
      finish(item.confirmToast, true);
    });

    chaosAudio.playDing();
    overlayRoot.appendChild(activeModal);
  }

  globalEnqueue = (customItem = null) => {
    if (store.state.surrenderMode || store.state.easyModeActive) return;
    queue.push(customItem || pick(PASSIVE_AGGRESSIVE_POPUPS));
    showNext();
  };

  // Occasionally queue a random passive-aggressive popup in Stage 2+
  setInterval(() => {
    if (
      store.state.stage >= 2 &&
      !store.state.calmMode &&
      !store.state.surrenderMode &&
      !store.state.easyModeActive &&
      !activeModal &&
      Math.random() < 0.35
    ) {
      globalEnqueue();
    }
  }, 28000);

  store.subscribe((s, reason) => {
    if (s.surrenderMode || s.calmMode || s.easyModeActive || reason === 'reset') {
      queue.length = 0;
      if (activeModal) {
        activeModal.remove();
        activeModal = null;
      }
    }
  });
}
