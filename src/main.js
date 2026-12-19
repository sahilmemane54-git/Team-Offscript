/**
 * main.js — RecipeHub Entry Point
 * Orchestrates the calm 10-second opening, gradual chaos escalation,
 * Shift+Esc x3 escape hatch, marquees, views, and persistent troll layers.
 */

import { store } from './state/chaosState.js';
import { mountNavbar } from './components/Navbar.js';
import { mountCookieBanner } from './components/CookieBanner.js';
import { mountExitPopup } from './components/ExitPopup.js';
import { mountCustomCursor } from './components/CustomCursor.js';
import { mountFakeOverlays } from './components/FakeOverlays.js';
import { mountPancakeBot } from './components/PancakeBot.js';
import { mountRageMeter } from './components/RageMeter.js';
import { mountEvilScroll } from './components/EvilScroll.js';
import { mountScreenTilt } from './components/ScreenTilt.js';
import { mountPassivePopups } from './components/PassivePopups.js';
import { mountAudioDebugPanel } from './components/AudioDebugPanel.js';
import { triggerShake } from './components/ShakeController.js';
import { createRecipeHomeView } from './components/RecipeContent.js';
import { createFake404View, createFakeLoreView } from './components/Fake404Page.js';
import { createSurrenderView } from './components/SurrenderMode.js';
import { smartAudio } from './utils/audio.js';

const appRoot = document.getElementById('app');
const overlayRoot = document.getElementById('overlay-root');
const toastRoot = document.getElementById('toast-root');
const cursorRoot = document.getElementById('cursor-root');

// 1. Marquee banner (hidden automatically during Stage 0, Calm Mode & Surrender Mode via CSS)
const marquee = document.createElement('div');
marquee.className = 'marquee-strip';
marquee.innerHTML = `
  <div class="marquee-track">
    🚨 BHAI PANCAKE GARAM HAI &nbsp;•&nbsp; SCROLL SLOWER, DEADLINE NAHI HAI &nbsp;•&nbsp; AURA -1000 FOR REJECTING COOKIES &nbsp;•&nbsp; BEAUTY &amp; THE BUG 2026 &nbsp;•&nbsp; SHIFT+ESC ×3 = MERCY &nbsp;•&nbsp;
    🚨 BHAI PANCAKE GARAM HAI &nbsp;•&nbsp; SCROLL SLOWER, DEADLINE NAHI HAI &nbsp;•&nbsp; AURA -1000 FOR REJECTING COOKIES &nbsp;•&nbsp; BEAUTY &amp; THE BUG 2026 &nbsp;•&nbsp; SHIFT+ESC ×3 = MERCY &nbsp;•&nbsp;
  </div>
`;
appRoot.appendChild(marquee);

// 2. Persistent navbar (mounted outside #shake-root? No, keep inside appRoot so normal flow stays clean; fixed calm bar lives in overlayRoot!)
const navEl = mountNavbar(appRoot);

// Always-visible "Stop the chaos" + quick Shake bar in fixed corner (outside #shake-root!)
const calmBar = document.createElement('div');
calmBar.className = 'calm-float-bar';
overlayRoot.appendChild(calmBar);

function renderCalmBar() {
  const s = store.state;
  if (s.surrenderMode) {
    calmBar.style.display = 'none';
    return;
  }
  calmBar.style.display = 'inline-flex';
  calmBar.innerHTML = `
    <button type="button" class="calm-toggle-btn ${s.calmMode ? 'is-calm' : ''}" data-act="calm-toggle" aria-pressed="${s.calmMode}">
      ${s.calmMode ? '▶ Resume chaos' : '🛑 Stop the chaos'}
    </button>
    <button type="button" class="calm-shake-btn" data-act="quick-shake" title="Trigger safe 1.2s shake">
      🫨 Shake
    </button>
  `;
  calmBar.querySelector('[data-act="calm-toggle"]').addEventListener('click', () => {
    store.toggleCalmMode();
  });
  calmBar.querySelector('[data-act="quick-shake"]').addEventListener('click', () => {
    const ok = triggerShake('bar');
    if (!ok && store.state.calmMode) {
      store.toast('Calm mode ON hai bhai! Pehle Resume chaos dabao.', 'info');
    }
  });
}
renderCalmBar();
store.subscribe((_s, reason) => {
  if (['calmMode', 'easyMode', 'surrender', 'reset'].includes(reason)) renderCalmBar();
});

// 3. Secondary pink marquee in Stage 2+
const marquee2 = document.createElement('div');
marquee2.className = 'marquee-strip pink';
marquee2.innerHTML = `
  <div class="marquee-track" style="animation-direction:reverse;">
    ONLY 2 PANCAKES LEFT (SCAM) &nbsp;•&nbsp; SHARMA JI KE BETE NE FIRST TRY MEIN PASS KIYA &nbsp;•&nbsp; BHAI DHEERE SCROLL KAR &nbsp;•&nbsp; HODL SYRUPCOIN 🚀 &nbsp;•&nbsp;
    ONLY 2 PANCAKES LEFT (SCAM) &nbsp;•&nbsp; SHARMA JI KE BETE NE FIRST TRY MEIN PASS KIYA &nbsp;•&nbsp; BHAI DHEERE SCROLL KAR &nbsp;•&nbsp; HODL SYRUPCOIN 🚀 &nbsp;•&nbsp;
  </div>
`;
appRoot.appendChild(marquee2);

// 4. Main view slot
const mainSlot = document.createElement('main');
mainSlot.className = 'page-shell';
appRoot.appendChild(mainSlot);

function renderMainView() {
  const s = store.state;
  mainSlot.innerHTML = '';

  if (s.surrenderMode) {
    navEl.style.display = 'none';
    mainSlot.className = '';
    mainSlot.appendChild(createSurrenderView());
    return;
  }

  navEl.style.display = '';
  mainSlot.className = 'page-shell';

  if (s.route === '404') {
    mainSlot.appendChild(createFake404View());
  } else if (s.route === 'fakePage') {
    mainSlot.appendChild(createFakeLoreView(s.fakePageIndex));
  } else {
    mainSlot.appendChild(createRecipeHomeView());
  }
}

// Initial render (Stage 0 — calm, gorgeous editorial look)
renderMainView();

// Re-render main slot ONLY when route, surrender, or reset changes
store.subscribe((_s, reason) => {
  if (['route', 'surrender', 'reset'].includes(reason)) {
    renderMainView();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
});

// 5. Mount global troll engines
mountFakeOverlays(overlayRoot, toastRoot);
mountCookieBanner(overlayRoot);
mountExitPopup(overlayRoot);
mountPancakeBot(overlayRoot);
mountRageMeter(overlayRoot);
mountCustomCursor(cursorRoot);
mountEvilScroll();
mountScreenTilt();
mountPassivePopups(overlayRoot);
const audioDebug = mountAudioDebugPanel(overlayRoot);
window.__toggleAudioDebug = () => audioDebug.toggle();

// Track misclicks globally & play light tap reaction cleanly via smartAudio
document.addEventListener('click', (e) => {
  if (store.state.surrenderMode) return;
  const hitInteractive = e.target.closest?.(
    'button, a, input, select, textarea, label, .captcha-tile, .step-trigger, .bot-window, .modal-card, .exit-modal-card, .cookie-banner, .calm-float-bar'
  );
  if (hitInteractive) {
    // Only send generic tap if not handled by a specialized sound event button
    if (!e.target.closest?.('[data-act="do-not-click"], [data-act="earthquake"], [data-finish-btn], [data-runaway-btn], [data-action="audio"], [data-act="quick-shake"]')) {
      smartAudio.request('tap');
    }
    return;
  }
  if (!store.state.calmMode && !store.state.easyModeActive && store.state.stage >= 1) {
    store.recordMisclick();
  }
});

// Dynamic tab title when user switches tabs!
const BASE_TITLE = document.title;
document.addEventListener('visibilitychange', () => {
  document.title = document.hidden ? 'Come back, I was talking to you' : BASE_TITLE;
});

// 6. Escalation clock (Stage 0: 0-10s calm -> Stage 1: 10s -> Stage 2: 25s -> Stage 3: 45s)
setInterval(() => {
  store.tickTime();
}, 1000);

// 7. Escape Hatch hotkey: Shift + Esc three times -> Surrender Mode
document.addEventListener('keydown', (e) => {
  if (e.shiftKey && e.key === 'Escape') {
    e.preventDefault();
    store.handleShiftEsc();
  }
});

// Helpful console Easter egg for curious judges inspecting DevTools
console.log(
  '%c🥞 RecipeHub — Beauty & The Bug (Ragebait UI)%c\nNo real tracking, no data sent, zero malice.\nSecret Escape Hatch: press Shift + Esc 3 times for Surrender Mode & Behind the Bugs!',
  'background:#ff2e93;color:#fff;font-size:16px;font-weight:bold;padding:6px 12px;',
  'font-size:12px;color:#333;'
);
