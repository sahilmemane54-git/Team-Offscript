/**
 * Navbar.js — Navigation Trolls
 * - Looks sleek and legit in Stage 0.
 * - Menu items reshuffle on every hover (Stage 1+).
 * - Logo opens a fake 404 page ("This page is cooked").
 * - "Back" button actually goes forward through fake lore pages.
 * - Sticky header switches position (top/bottom) and covers content (Stage 2+).
 * - Dark/light mode triggers a safe single white-flash gag ("Your eyes needed this").
 * - Audio button enables optional synthesized WebAudio chaos (muted by default).
 */

import { NAV_ITEMS, FAKE_PAGES } from '../data/trollData.js';
import { store } from '../state/chaosState.js';
import { shuffle } from '../utils/dom.js';
import { chaosAudio } from '../utils/audio.js';

export function mountNavbar(container) {
  let items = [...NAV_ITEMS];
  let backStep = 0;

  const nav = document.createElement('header');
  nav.className = 'navbar';

  function render() {
    const s = store.state;
    const calm = s.calmMode || s.surrenderMode;
    nav.classList.toggle('sticky-bottom', s.stage >= 2 && s.stickyPos === 'bottom' && !calm);
    nav.classList.toggle('sticky-obstruct', s.stage >= 3 && s.stickyPos === 'top' && !calm);

    const tagline = s.stage >= 1 ? 'garam single pancakes aapke area mein' : 'Bharosemand desi-style pancake recipe';

    nav.innerHTML = `
      <div class="navbar-inner">
        <button class="brand-btn" data-action="logo" title="Definitely goes home">
          <span class="brand-logo" aria-hidden="true">🥞</span>
          <span>
            <span class="brand-name">RecipeHub</span>
            <span class="brand-tag">${tagline}</span>
          </span>
        </button>

        <nav class="nav-links" aria-label="Main navigation">
          ${items
            .map(
              (item) =>
                `<button class="nav-link" data-nav="${item.id}" type="button">${item.label}</button>`
            )
            .join('')}
        </nav>

        <div class="nav-controls">
          <button class="chip-btn fixed-chip back-btn" data-action="back" type="button" title="Go back (definitely)">
            ← Back
          </button>
          <button class="chip-btn fixed-chip" data-action="theme" type="button" title="Toggle theme">
            ${s.theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <button class="chip-btn fixed-audio-chip ${s.audioEnabled ? 'audio-on' : ''}" data-action="audio" type="button">
            ${s.audioEnabled ? '🔊 Sound ON' : '🔇 Muted'}
          </button>
        </div>
      </div>
    `;

    // Wire logo -> fake 404 page
    nav.querySelector('[data-action="logo"]').addEventListener('click', () => {
      if (store.state.surrenderMode) return;
      store.setStage(Math.max(store.state.stage, 1));
      store.setRoute('404');
      store.addRage(6, 'nav404');
      chaosAudio.playVineBoom();
    });

    // Wire fake Back -> moves FORWARD through fake lore pages
    nav.querySelector('[data-action="back"]').addEventListener('click', () => {
      store.setStage(Math.max(store.state.stage, 1));
      const idx = backStep % FAKE_PAGES.length;
      backStep += 1;
      store.setRoute('fakePage', idx);
      store.toast('Nice try — Back goes FORWARD here bestie ⏪', 'info');
      store.addRage(5, 'fakeBack');
      chaosAudio.playDing();
    });

    // Wire theme toggle (dark mode white-flash gag)
    nav.querySelector('[data-action="theme"]').addEventListener('click', () => {
      store.toggleTheme();
    });

    // Wire optional chaos audio
    nav.querySelector('[data-action="audio"]').addEventListener('click', () => {
      store.toggleAudio();
    });

    // Wire menu item shuffle on hover + smooth scroll
    nav.querySelectorAll('.nav-link').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        if (store.state.stage >= 1 && !store.state.surrenderMode && !store.state.calmMode) {
          items = shuffle(items);
          chaosAudio.playDodge();
          store.recordDodge();
          render();
        }
      });

      btn.addEventListener('click', () => {
        const targetId = btn.dataset.nav;
        store.setRoute('home');
        setTimeout(() => {
          const el = document.getElementById(`section-${targetId}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 40);
      });
    });
  }

  // Periodically flip sticky header top/bottom in Stage 2+
  setInterval(() => {
    if (store.state.stage >= 2 && !store.state.surrenderMode) {
      store.flipStickyHeader();
    }
  }, 11000);

  store.subscribe((_state, reason) => {
    if (['stage', 'theme', 'audio', 'sticky', 'surrender', 'calmMode', 'route', 'reset'].includes(reason)) {
      render();
    }
  });

  render();
  container.appendChild(nav);
  return nav;
}
