/**
 * ExitPopup.js — The "WAIT! DON'T GO!" Popup
 * - Appears after load (when chaos wakes up), again after scrolling, and when
 *   the cursor nears the top edge of the window.
 * - Close "X" is 6px, grey, and teleports to a random corner on hover.
 * - Big "YES, I LOVE SPAM" vs tiny guilt-tripping shame button.
 * - 5 confirmshaming layers deep before it finally closes!
 * - Fake countdown timer ("Offer expires in 00:09") always resets back to 09.
 */

import { EXIT_POPUP_LAYERS } from '../data/trollData.js';
import { store } from '../state/chaosState.js';
import { pick } from '../utils/dom.js';
import { chaosAudio } from '../utils/audio.js';

const CORNERS = [
  { top: '8px', right: '8px', left: 'auto', bottom: 'auto' },
  { top: '8px', left: '8px', right: 'auto', bottom: 'auto' },
  { bottom: '8px', right: '8px', top: 'auto', left: 'auto' },
  { bottom: '8px', left: '8px', top: 'auto', right: 'auto' },
];

export function mountExitPopup(overlayRoot) {
  let modal = null;
  let open = false;
  let layerIdx = 0;
  let countdown = 9;
  let countdownInterval = null;
  let lastClosedAt = 0;
  let scrollTriggered = false;
  let loadTriggered = false;
  let cornerIdx = 0;

  function openPopup(reason = 'manual') {
    if (open || store.state.surrenderMode || store.state.calmMode) return;
    const now = Date.now();
    if (now - lastClosedAt < 5500 && reason !== 'manual') return;

    open = true;
    layerIdx = 0;
    countdown = 9;
    chaosAudio.playPop();

    modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    overlayRoot.appendChild(modal);

    renderLayer();

    clearInterval(countdownInterval);
    countdownInterval = setInterval(() => {
      countdown -= 1;
      if (countdown <= 0) countdown = 9; // Forever resetting 00:09!
      const timerEl = modal?.querySelector('.exit-countdown');
      if (timerEl) {
        timerEl.textContent = `Offer expires in 00:0${countdown}`;
      }
    }, 1000);
  }

  function closePopup() {
    open = false;
    lastClosedAt = Date.now();
    clearInterval(countdownInterval);
    if (modal) {
      modal.remove();
      modal = null;
    }
    store.recordPopupSurvived();
  }

  function renderLayer() {
    if (!modal) return;
    const layer = EXIT_POPUP_LAYERS[layerIdx];
    const corner = CORNERS[cornerIdx % CORNERS.length];

    modal.innerHTML = `
      <div class="exit-modal-card" role="dialog" aria-label="${layer.badge}">
        <button
          type="button"
          class="tiny-flee-x"
          aria-label="Close popup"
          style="top:${corner.top};right:${corner.right};bottom:${corner.bottom};left:${corner.left};"
        >X</button>
        <div class="eyebrow" style="margin-bottom:0.5rem;background:#ff2e93;color:#fff;border:2px solid #000;padding:0.2rem 0.6rem;">
          ${layer.badge} (${layerIdx + 1}/${EXIT_POPUP_LAYERS.length})
        </div>
        <h2 style="margin:0.25rem 0 0.5rem;font-family:var(--font-serif);font-size:1.65rem;">
          ${layer.title}
        </h2>
        <div class="exit-countdown">Offer expires in 00:0${countdown}</div>
        <p style="font-size:0.94rem;margin:0 0 1.2rem;">${layer.body}</p>
        <button type="button" class="exit-yes-btn">${layer.yesText}</button>
        <button type="button" class="exit-no-btn">${layer.noText}</button>
      </div>
    `;

    // 6px fleeing close "X"
    const xBtn = modal.querySelector('.tiny-flee-x');
    xBtn.addEventListener('mouseenter', () => {
      const otherCorners = CORNERS.filter((_, idx) => idx !== cornerIdx % CORNERS.length);
      const next = pick(otherCorners);
      cornerIdx = CORNERS.indexOf(next);
      xBtn.style.top = next.top;
      xBtn.style.right = next.right;
      xBtn.style.bottom = next.bottom;
      xBtn.style.left = next.left;
      chaosAudio.playDodge();
      store.recordDodge();
    });
    xBtn.addEventListener('click', () => {
      // Clicking the tiny X still escalates one confirmshaming layer!
      if (layerIdx < EXIT_POPUP_LAYERS.length - 1) {
        layerIdx += 1;
        store.toast('You caught the 6px X?! Impressive. Still no.', 'milestone');
        renderLayer();
      } else {
        closePopup();
      }
    });

    // Big YES spam button
    modal.querySelector('.exit-yes-btn').addEventListener('click', () => {
      store.toast('Spam Cannon armed (just kidding, zero emails sent) 📧', 'info');
      chaosAudio.playVineBoom();
      closePopup();
    });

    // Shame button -> loops through all 5 layers before closing!
    modal.querySelector('.exit-no-btn').addEventListener('click', () => {
      chaosAudio.playDing();
      if (layerIdx < EXIT_POPUP_LAYERS.length - 1) {
        layerIdx += 1;
        store.addRage(4, 'confirmshame');
        renderLayer();
      } else {
        store.toast('Fine, go eat your sad pancake-less breakfast 😤', 'info');
        closePopup();
      }
    });
  }

  // Exit-intent trigger: mouse nears top edge of window (after Stage 1 begins)
  document.addEventListener('mousemove', (e) => {
    if (e.clientY <= 14 && store.state.stage >= 1 && !store.state.surrenderMode && !store.state.calmMode) {
      openPopup('exit-intent');
    }
  });

  // Scroll trigger once user scrolls past 350px
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTriggered && window.scrollY > 360 && store.state.stage >= 1 && !store.state.surrenderMode) {
        scrollTriggered = true;
        setTimeout(() => openPopup('scroll'), 700);
      }
    },
    { passive: true }
  );

  // "On load" appearance right as Stage 2 begins (~25s) so the first 10s remain pristine
  store.subscribe((s, reason) => {
    if ((s.surrenderMode || s.calmMode) && open) {
      clearInterval(countdownInterval);
      if (modal) modal.remove();
      modal = null;
      open = false;
      return;
    }
    if (reason === 'stage' && s.stage >= 2 && !loadTriggered) {
      loadTriggered = true;
      setTimeout(() => openPopup('load'), 600);
    }
    if (reason === 'reset') {
      scrollTriggered = false;
      loadTriggered = false;
      lastClosedAt = 0;
      if (modal) modal.remove();
      modal = null;
      open = false;
      clearInterval(countdownInterval);
    }
  });

  return { openPopup };
}
