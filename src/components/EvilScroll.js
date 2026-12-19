/**
 * EvilScroll.js — Scroll That Fights Back
 * - Reverses wheel direction (scrolls OPPOSITE to the user's wheel) using
 *   e.preventDefault() and setting scrollTop manually.
 * - Every 5 seconds, jumps UP a little like the page has hiccups.
 * - Disabled cleanly in Surrender Mode, Easy Mode, and prefers-reduced-motion.
 */

import { store } from '../state/chaosState.js';

export function mountEvilScroll() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  const scrollingEl = () => document.scrollingElement || document.documentElement;

  window.addEventListener(
    'wheel',
    (e) => {
      if (store.state.calmMode || store.state.surrenderMode || store.state.easyModeActive || store.state.stage < 2) return;

      // Keep modals, chat logs, dropdowns, and the horizontal scroll trap usable
      if (e.target.closest?.('.modal-scroll, .bot-messages, .hscroll-track, select')) return;

      e.preventDefault();
      const doc = scrollingEl();
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      // Scroll directly in the OPPOSITE direction by updating scrollTop manually
      const nextTop = Math.min(maxScroll, Math.max(0, doc.scrollTop - e.deltaY * 1.1));
      doc.scrollTop = nextTop;

      if (Math.random() < 0.08 && Math.abs(e.deltaY) > 10) {
        store.toast('Opposite scroll engaged — down is up now bestie 🙃', 'info');
      }
    },
    { passive: false }
  );

  // Every 5 seconds, jump UP slightly like the page has hiccups!
  setInterval(() => {
    if (store.state.calmMode || store.state.surrenderMode || store.state.easyModeActive || store.state.stage < 1) return;
    const doc = scrollingEl();
    if (doc.scrollTop > 40) {
      doc.scrollTop = Math.max(0, doc.scrollTop - 75);
      store.toast('*hiccup* ⬆️', 'info');
    }
  }, 5000);
}
