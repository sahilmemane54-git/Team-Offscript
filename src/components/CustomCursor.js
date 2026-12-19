/**
 * CustomCursor.js — Cursor Moving Opposite to Mouse Movement
 * - Mirrors the custom cursor continuously opposite to real pointer movement
 *   (move right -> cursor goes left, move down -> cursor goes up!).
 * - Keeps a subtle ~120ms lag, 🥞/🤡 shape swap, and random 🚫 over buttons.
 * - Disabled cleanly on touch devices, prefers-reduced-motion, Surrender Mode, and Easy Mode.
 */

import { store } from '../state/chaosState.js';

export function mountCustomCursor(cursorRoot) {
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isTouch || reducedMotion) return;

  const cursor = document.createElement('div');
  cursor.className = 'custom-cursor';
  cursor.textContent = '🥞';
  cursorRoot.appendChild(cursor);

  const statusBanner = document.createElement('div');
  statusBanner.className = 'cursor-invert-banner';
  statusBanner.style.display = 'none';
  statusBanner.textContent = '🙃 Opposite cursor active (move left → goes right)';
  cursorRoot.appendChild(statusBanner);

  let curX = window.innerWidth / 2;
  let curY = window.innerHeight / 2;
  let blockedIcon = false;
  let emojiTick = 0;
  const trail = [];

  document.addEventListener('mousemove', (e) => {
    trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (trail.length > 60) trail.shift();

    const isInteractive = Boolean(
      e.target?.closest?.('button, a, input, select, .captcha-tile, .step-trigger')
    );
    blockedIcon = isInteractive ? Math.random() < 0.4 : false;
  });

  function updateCursor() {
    const active =
      store.state.stage >= 1 &&
      !store.state.calmMode &&
      !store.state.surrenderMode &&
      !store.state.easyModeActive;
    document.body.classList.toggle('cursor-chaos-active', active);
    statusBanner.style.display = active ? 'block' : 'none';

    if (active && trail.length > 0) {
      const targetTime = performance.now() - 120;
      let sample = trail[0];
      for (let i = trail.length - 1; i >= 0; i--) {
        if (trail[i].t <= targetTime) {
          sample = trail[i];
          break;
        }
      }

      // Mirror cursor directly opposite to real pointer movement relative to viewport!
      const targetX = Math.max(8, Math.min(window.innerWidth - 28, window.innerWidth - sample.x));
      const targetY = Math.max(8, Math.min(window.innerHeight - 28, window.innerHeight - sample.y));

      curX += (targetX - curX) * 0.35;
      curY += (targetY - curY) * 0.35;

      cursor.style.transform = `translate(${curX}px, ${curY}px)`;

      emojiTick += 1;
      if (blockedIcon) {
        cursor.textContent = '🚫';
      } else if (emojiTick % 120 < 60) {
        cursor.textContent = '🥞';
      } else {
        cursor.textContent = '🤡';
      }
    }

    requestAnimationFrame(updateCursor);
  }

  requestAnimationFrame(updateCursor);
}
