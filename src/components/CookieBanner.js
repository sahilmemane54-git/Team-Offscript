/**
 * CookieBanner.js — Cookie Banner From Hell
 * - Huge green "ACCEPT ALL" button.
 * - Tiny, low-contrast "Reject" button that runs away when the pointer gets within 80px.
 * - "Manage preferences" modal with 47 toggles, ALL ON by default.
 *   Turning one OFF turns two others back ON (Hydra consent!).
 * - Reappears every 20 seconds with "We care about your privacy (we don't)".
 */

import { COOKIE_TOGGLES } from '../data/trollData.js';
import { store } from '../state/chaosState.js';
import { escapeHtml, randInt, shuffle } from '../utils/dom.js';
import { chaosAudio } from '../utils/audio.js';

export function mountCookieBanner(overlayRoot) {
  let bannerEl = null;
  let modalEl = null;
  let rejectBtn = null;
  let visible = false;
  let reopenTimer = null;
  let lastDodge = 0;

  // 47 toggles — ALL ON by default
  const toggleStates = COOKIE_TOGGLES.map(() => true);

  function scheduleReappear(ms = 20000) {
    clearTimeout(reopenTimer);
    reopenTimer = setTimeout(() => {
      if (!store.state.surrenderMode && store.state.stage >= 1) {
        showBanner(true);
      } else {
        scheduleReappear(6000);
      }
    }, ms);
  }

  function hideBanner() {
    visible = false;
    if (bannerEl) {
      bannerEl.remove();
      bannerEl = null;
      rejectBtn = null;
    }
    scheduleReappear(20000);
  }

  function dodgeReject(e) {
    if (!rejectBtn || !visible || store.state.surrenderMode || store.state.calmMode) return;
    const now = Date.now();
    if (now - lastDodge < 110) return;

    const rect = rejectBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);

    // Dodge whenever pointer gets within 80px
    if (dist < 80) {
      lastDodge = now;
      rejectBtn.classList.add('fleeing');
      const pad = 40;
      const maxX = Math.max(pad, window.innerWidth - 90);
      const maxY = Math.max(pad, window.innerHeight - 60);
      const nextX = randInt(pad, maxX);
      const nextY = randInt(pad, maxY);
      rejectBtn.style.left = `${nextX}px`;
      rejectBtn.style.top = `${nextY}px`;
      chaosAudio.playDodge();
      store.recordDodge();
    }
  }

  function showBanner(isRepeat = false) {
    if (store.state.surrenderMode || store.state.calmMode || visible) return;
    visible = true;
    chaosAudio.playPop();

    bannerEl = document.createElement('div');
    bannerEl.className = 'cookie-banner';
    bannerEl.setAttribute('role', 'dialog');
    bannerEl.setAttribute('aria-label', 'Cookie consent');
    bannerEl.innerHTML = `
      <div class="cookie-title">
        🍪 ${isRepeat ? 'We care about your privacy (we don’t)' : 'We value your privacy (mostly for vibes)'}
      </div>
      <p class="cookie-body">
        ${
          isRepeat
            ? 'Oops, we forgot your choice on purpose. Again. Please accept our 47 completely reasonable tracking cookies.'
            : 'By blinking near this website you agree to let 47 imaginary cookies judge your pancake flipping technique. Zero real data is collected — this is pure UI theater.'
        }
      </p>
      <div class="cookie-actions">
        <button class="cookie-accept" type="button" data-action="accept">ACCEPT ALL ✓</button>
        <button class="cookie-manage" type="button" data-action="manage">Manage preferences (47)</button>
        <button class="cookie-reject" type="button" data-action="reject">reject</button>
      </div>
    `;

    bannerEl.querySelector('[data-action="accept"]').addEventListener('click', () => {
      store.recordPopupSurvived();
      store.toast('Soul & cookies accepted! See you in 20 seconds 🍪', 'info');
      chaosAudio.playVineBoom();
      hideBanner();
    });

    bannerEl.querySelector('[data-action="manage"]').addEventListener('click', () => {
      openPreferencesModal();
    });

    rejectBtn = bannerEl.querySelector('[data-action="reject"]');
    rejectBtn.addEventListener('click', () => {
      store.toast('HOW DID YOU CATCH THAT?? Denied anyway 💀', 'milestone');
      store.addRage(9, 'caughtReject');
      chaosAudio.playDing();
      hideBanner();
    });

    overlayRoot.appendChild(bannerEl);
  }

  function openPreferencesModal() {
    if (modalEl) modalEl.remove();

    modalEl = document.createElement('div');
    modalEl.className = 'modal-backdrop';

    const renderList = () => {
      const enabledCount = toggleStates.filter(Boolean).length;
      modalEl.innerHTML = `
        <div class="modal-card" role="dialog" aria-label="Manage 47 cookie preferences">
          <div class="modal-head">
            <div>
              <strong>Manage Cookie Preferences</strong>
              <div style="font-size:0.75rem;">${enabledCount} / ${COOKIE_TOGGLES.length} enabled (Hydra Mode active)</div>
            </div>
            <button class="sys-btn alt" data-action="close-modal" type="button">Close</button>
          </div>
          <div class="modal-scroll">
            <p style="font-size:0.8rem;margin-top:0;">
              Tip: Turning off any toggle activates two others for your "convenience".
            </p>
            ${COOKIE_TOGGLES.map(
              (c, i) => `
              <label class="toggle-row">
                <div>
                  <div class="toggle-name">${i + 1}. ${escapeHtml(c.name)}</div>
                  <div class="toggle-desc">${escapeHtml(c.desc)}</div>
                </div>
                <input
                  type="checkbox"
                  class="toggle-switch"
                  data-idx="${i}"
                  ${toggleStates[i] ? 'checked' : ''}
                />
              </label>
            `
            ).join('')}
          </div>
          <div class="modal-foot">
            <button class="sys-btn alt" data-action="save-prefs" type="button">Save fake preferences</button>
            <button class="cookie-accept" style="padding:0.55rem 1.2rem;font-size:0.9rem;" data-action="accept-all" type="button">ACCEPT ALL</button>
          </div>
        </div>
      `;

      // Wire Hydra toggles: turning 1 OFF turns 2 others back ON!
      modalEl.querySelectorAll('.toggle-switch').forEach((input) => {
        input.addEventListener('change', () => {
          const idx = Number(input.dataset.idx);
          toggleStates[idx] = input.checked;

          if (!input.checked) {
            const offCandidates = shuffle(
              toggleStates.map((val, i) => (!val && i !== idx ? i : -1)).filter((i) => i >= 0)
            );
            // If fewer than 2 are currently off, force two random ON toggles to flash/stay strong
            const turnedBackOn = offCandidates.slice(0, 2);
            turnedBackOn.forEach((i) => {
              toggleStates[i] = true;
            });
            chaosAudio.playDing();
            store.addRage(4, 'cookieHydra');
            store.toast(
              turnedBackOn.length > 0
                ? `Nice try! Turning that off flipped ${turnedBackOn.length} more back ON 😈`
                : 'Consent declined? Not in this economy — others stayed ON.',
              'info'
            );
          }
          renderList();
        });
      });

      modalEl.querySelector('[data-action="close-modal"]').addEventListener('click', closePrefs);
      modalEl.querySelector('[data-action="save-prefs"]').addEventListener('click', () => {
        store.toast('Preferences saved straight into /dev/null 🗑️', 'info');
        closePrefs();
        hideBanner();
      });
      modalEl.querySelector('[data-action="accept-all"]').addEventListener('click', () => {
        toggleStates.fill(true);
        store.toast('All 47 cookies enabled! Maximum aura.', 'info');
        closePrefs();
        hideBanner();
      });
    };

    const closePrefs = () => {
      if (modalEl) {
        modalEl.remove();
        modalEl = null;
      }
      store.recordPopupSurvived();
    };

    renderList();
    overlayRoot.appendChild(modalEl);
  }

  document.addEventListener('mousemove', dodgeReject);

  // Trigger initial appearance when crossing into Stage 1 (10s mark)
  store.subscribe((s, reason) => {
    if (s.surrenderMode || s.calmMode) {
      if (bannerEl) bannerEl.remove();
      if (modalEl) modalEl.remove();
      bannerEl = null;
      modalEl = null;
      visible = false;
      clearTimeout(reopenTimer);
      return;
    }
    if (reason === 'stage' && s.stage === 1 && !visible) {
      showBanner(false);
    }
    if (reason === 'reset') {
      if (bannerEl) bannerEl.remove();
      if (modalEl) modalEl.remove();
      bannerEl = null;
      modalEl = null;
      visible = false;
      toggleStates.fill(true);
      clearTimeout(reopenTimer);
    }
  });
}
