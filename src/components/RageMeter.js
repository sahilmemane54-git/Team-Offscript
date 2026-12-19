/**
 * RageMeter.js — Rage-O-Meter with Misclick Counter & 1 Free "Easy Mode" Click
 * - Tracks misclicks, dodges, form fails, ad clicks, and popups survived.
 * - Milestones: 25%, 50%, 75%, 100% ("YOU'RE COOKED 💀").
 * - At 100%, grants ONE FREE "EASY MODE" CLICK to pause chaos and finish the task!
 */

import { store } from '../state/chaosState.js';
import { formatTime } from '../utils/dom.js';

function getLabel(rage, easyActive) {
  if (easyActive) return '✨ EASY MODE ACTIVE';
  if (rage >= 100) return "YOU'RE COOKED 💀";
  if (rage >= 75) return 'Bro is NOT okay 😭';
  if (rage >= 50) return 'Pookie is tweaking 😵‍💫';
  if (rage >= 25) return 'Mild annoyance 😐';
  return 'Chilling (for now)';
}

export function mountRageMeter(overlayRoot) {
  const widget = document.createElement('aside');
  widget.className = 'rage-widget';
  widget.setAttribute('aria-label', 'Rage-O-Meter');

  let certEl = null;

  function renderWidget() {
    const s = store.state;
    if (s.surrenderMode) {
      widget.style.display = 'none';
      return;
    }
    widget.style.display = 'block';
    widget.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span>🔥 RAGE-O-METER</span>
        <span>${s.rage}%</span>
      </div>
      <div class="rage-bar">
        <div class="rage-fill" style="width:${s.rage}%"></div>
      </div>
      <div style="font-size:0.68rem;line-height:1.2;">${getLabel(s.rage, s.easyModeActive)}</div>
      <div style="font-size:0.62rem;color:#555;margin-top:2px;">
        Misclicks: ${s.misclicks} • ${formatTime(s.timeWasted)}
      </div>
      ${
        s.easyModeAvailable && !s.easyModeUsed
          ? `<button type="button" class="easy-mode-btn" data-act="easy-mode">✨ FREE EASY MODE</button>`
          : ''
      }
    `;

    const easyBtn = widget.querySelector('[data-act="easy-mode"]');
    if (easyBtn) {
      easyBtn.addEventListener('click', () => {
        store.activateEasyMode();
      });
    }
  }

  function renderCert() {
    const s = store.state;
    if (!s.cookedShown || s.surrenderMode) {
      if (certEl) {
        certEl.remove();
        certEl = null;
      }
      return;
    }
    if (certEl) return;

    certEl = document.createElement('div');
    certEl.className = 'modal-backdrop';
    certEl.innerHTML = `
      <div class="cooked-cert" role="dialog" aria-label="You are cooked certificate">
        <div class="eyebrow" style="background:#000;color:#f5ff00;padding:0.3rem 0.8rem;">
          OFFICIAL BEAUTY &amp; THE BUG CERTIFICATE
        </div>
        <h1 style="font-family:var(--font-serif);font-size:clamp(2rem,5vw,3rem);margin:0.75rem 0 0.25rem;">
          YOU ARE COOKED 💀
        </h1>
        <p style="margin:0 0 1rem;font-weight:700;">
          This certifies that you survived RecipeHub’s psychological warfare for five-minute pancakes.
        </p>
        <div class="cooked-stats">
          <div class="cooked-stat">
            <strong>${s.rage}%</strong>
            <span>Rage Score</span>
          </div>
          <div class="cooked-stat">
            <strong>${formatTime(s.timeWasted)}</strong>
            <span>Time Wasted</span>
          </div>
          <div class="cooked-stat">
            <strong>${s.misclicks}</strong>
            <span>Misclicks</span>
          </div>
        </div>
        <p style="font-size:0.82rem;margin:0 0 1.2rem;">
          Popups survived: <strong>${s.popupsSurvived}</strong> • Dodges: <strong>${s.dodges}</strong> • Form L’s: <strong>${s.formFails}</strong>
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:0.65rem;justify-content:center;">
          ${
            !s.easyModeUsed
              ? `<button type="button" class="easy-mode-btn" style="width:auto;padding:0.75rem 1.2rem;font-size:0.95rem;" data-act="easy-mode-cert">✨ Use 1 Free EASY MODE Click</button>`
              : ''
          }
          <button type="button" class="cookie-accept" style="padding:0.7rem 1.3rem;font-size:0.95rem;" data-act="share">
            📋 Share your L
          </button>
          <button type="button" class="btn-secondary" data-act="surrender">
            🏳️ Surrender (Read Recipe)
          </button>
          <button type="button" class="sys-btn alt" data-act="continue">
            Keep suffering
          </button>
        </div>
      </div>
    `;

    certEl.querySelector('[data-act="easy-mode-cert"]')?.addEventListener('click', () => {
      store.activateEasyMode();
    });

    certEl.querySelector('[data-act="share"]').addEventListener('click', async () => {
      const shareText = `I got 100% COOKED on RecipeHub (Beauty & The Bug Ragebait UI) 💀 | Time wasted: ${formatTime(s.timeWasted)} | Misclicks: ${s.misclicks} | Popups survived: ${s.popupsSurvived}. Skill issue? No cap.`;
      try {
        await navigator.clipboard.writeText(shareText);
        store.toast('Copied your L to clipboard! Go flex the pain 📋', 'info');
      } catch {
        store.toast('Clipboard shy — take a screenshot of your L!', 'info');
      }
    });

    certEl.querySelector('[data-act="surrender"]').addEventListener('click', () => {
      store.enterSurrenderMode();
    });

    certEl.querySelector('[data-act="continue"]').addEventListener('click', () => {
      store.closeCookedAndKeepPlaying();
    });

    overlayRoot.appendChild(certEl);
  }

  store.subscribe(() => {
    renderWidget();
    renderCert();
  });

  renderWidget();
  overlayRoot.appendChild(widget);
}
