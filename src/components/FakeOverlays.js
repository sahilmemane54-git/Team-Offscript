/**
 * FakeOverlays.js — Toasts, Fake System Alerts & Notification Prompts
 *
 * SAFETY NOTE:
 * - Every notification prompt is a harmless in-page <div>.
 * - NEVER calls browser Notification.requestPermission(), never triggers downloads,
 *   never fakes OS locking.
 */

import { SOCIAL_PROOF_TOASTS } from '../data/trollData.js';
import { store } from '../state/chaosState.js';
import { pick } from '../utils/dom.js';
import { chaosAudio } from '../utils/audio.js';

export function mountFakeOverlays(overlayRoot, toastRoot) {
  let updateEl = null;
  let batteryEl = null;
  let notifEl = null;
  let toastIdx = 0;

  function showToast(message, variant = 'default') {
    const el = document.createElement('div');
    el.className = `toast ${variant}`;
    el.textContent = message;
    toastRoot.appendChild(el);

    // Keep max 4 toasts stacked so screen remains usable
    while (toastRoot.children.length > 4) {
      toastRoot.firstChild.remove();
    }

    setTimeout(() => {
      el.remove();
    }, 4500);
  }

  store.setToastHandler(showToast);

  function spawnUpdateOverlay() {
    if (updateEl || store.state.surrenderMode) return;
    updateEl = document.createElement('div');
    updateEl.className = 'sys-overlay update';
    updateEl.innerHTML = `
      <div class="sys-title">🔄 PancakeOS Update Available</div>
      <p class="sys-body">RecipeHub v9.4.2 adds 14 more cookies and removes your patience. Restart now?</p>
      <div class="sys-actions">
        <button class="sys-btn alt" data-act="later" type="button">Remind me in 3s</button>
        <button class="sys-btn" data-act="now" type="button">Restart Now</button>
      </div>
    `;
    const close = (msg) => {
      if (updateEl) {
        updateEl.remove();
        updateEl = null;
      }
      store.recordPopupSurvived();
      showToast(msg, 'info');
    };
    updateEl.querySelector('[data-act="later"]').addEventListener('click', () => {
      close('Reminder set for 3 seconds (bestie we’re busy).');
      setTimeout(() => {
        if (store.state.stage >= 3 && !store.state.surrenderMode) spawnUpdateOverlay();
      }, 15000);
    });
    updateEl.querySelector('[data-act="now"]').addEventListener('click', () => {
      chaosAudio.playGlitch();
      close('Fake restart complete. Nothing improved 💀');
    });
    chaosAudio.playPop();
    overlayRoot.appendChild(updateEl);
  }

  function spawnBatteryOverlay() {
    if (batteryEl || store.state.surrenderMode) return;
    batteryEl = document.createElement('div');
    batteryEl.className = 'sys-overlay battery';
    batteryEl.innerHTML = `
      <div class="sys-title">🪫 Battery Low: 3% (Totally Real)</div>
      <p class="sys-body">Your aura battery is critically low. Plug in a pancake immediately or enter low-flavor mode.</p>
      <div class="sys-actions">
        <button class="sys-btn alt" data-act="dismiss" type="button">Ignore my fate</button>
        <button class="sys-btn" data-act="charge" type="button">Plug in Syrup</button>
      </div>
    `;
    const close = (msg) => {
      if (batteryEl) {
        batteryEl.remove();
        batteryEl = null;
      }
      store.recordPopupSurvived();
      showToast(msg, 'info');
    };
    batteryEl.querySelector('[data-act="dismiss"]').addEventListener('click', () =>
      close('Bold choice. Battery is now at 2% (still fake).')
    );
    batteryEl.querySelector('[data-act="charge"]').addEventListener('click', () => {
      chaosAudio.playPop();
      close('Syrup plugged in! Aura +2, battery still fake.');
    });
    chaosAudio.playDing();
    overlayRoot.appendChild(batteryEl);
  }

  function spawnFakeNotificationPrompt() {
    if (notifEl || store.state.surrenderMode) return;
    notifEl = document.createElement('div');
    notifEl.className = 'sys-overlay notif-prompt';
    notifEl.innerHTML = `
      <div class="sys-title">🔔 RecipeHub.fake wants to send notifications</div>
      <p class="sys-body">Allow us to yell "HOT SINGLE PANCAKES" at 3:14 AM? (In-page parody only — zero real permissions.)</p>
      <div class="sys-actions">
        <button class="sys-btn alt" data-act="block" type="button">Block (we’ll pretend)</button>
        <button class="sys-btn" data-act="allow" type="button">Allow Chaos</button>
      </div>
    `;
    const close = (msg) => {
      if (notifEl) {
        notifEl.remove();
        notifEl = null;
      }
      store.recordPopupSurvived();
      showToast(msg, 'info');
    };
    notifEl.querySelector('[data-act="block"]').addEventListener('click', () =>
      close('Blocked? No problem, we’ll just use in-page toasts anyway.')
    );
    notifEl.querySelector('[data-act="allow"]').addEventListener('click', () =>
      close('Toast notifications enthusiastically unlocked! 🥞')
    );
    chaosAudio.playPop();
    overlayRoot.appendChild(notifEl);
  }

  // Periodic social-proof toast spam starting at Stage 1
  setInterval(() => {
    if (store.state.surrenderMode || store.state.calmMode || store.state.stage < 1) return;
    const msg = SOCIAL_PROOF_TOASTS[toastIdx % SOCIAL_PROOF_TOASTS.length] || pick(SOCIAL_PROOF_TOASTS);
    toastIdx += 1;
    showToast(msg, 'default');
  }, 9500);

  // Escalate fake system overlays
  store.subscribe((s, reason) => {
    if (s.surrenderMode || s.calmMode || reason === 'reset') {
      [updateEl, batteryEl, notifEl].forEach((el) => el?.remove());
      updateEl = null;
      batteryEl = null;
      notifEl = null;
      return;
    }

    if (reason === 'stage' && s.stage === 2) {
      setTimeout(spawnFakeNotificationPrompt, 3200);
    }
    if (reason === 'stage' && s.stage === 3) {
      setTimeout(spawnUpdateOverlay, 1200);
      setTimeout(spawnBatteryOverlay, 5500);
    }
  });
}
