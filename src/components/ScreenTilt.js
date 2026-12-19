/**
 * ScreenTilt.js — Inner-Wrapper Mouse-Velocity Tilt (NEVER transforms html/body!)
 *
 * FIX:
 * - Previously set `document.body.style.transform = rotate(...)`, which broke
 *   `position: fixed` elements and click coordinates across the entire page.
 * - Now tilts ONLY `#tilt-inner` (nested inside `#shake-root`), leaving `html`,
 *   `body`, and all fixed overlays untouched and 100% clickable!
 * - Straightens smoothly back to 0deg when pointer stops.
 * - Completely disabled when "Stop the chaos" (calmMode), Easy Mode,
 *   Surrender Mode, or `prefers-reduced-motion` is active.
 */

import { store } from '../state/chaosState.js';
import { clamp } from '../utils/dom.js';

export function mountScreenTilt() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  let lastX = null;
  let lastY = null;
  let lastTime = performance.now();
  let targetAngle = 0;
  let currentAngle = 0;
  let calmTimer = null;

  document.addEventListener('mousemove', (e) => {
    if (
      store.state.calmMode ||
      store.state.surrenderMode ||
      store.state.easyModeActive ||
      store.state.stage < 2
    ) {
      targetAngle = 0;
      return;
    }

    const now = performance.now();
    const dt = Math.max(12, now - lastTime);
    if (lastX !== null && lastY !== null) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const speed = Math.hypot(dx, dy) / dt;
      const direction = dx >= 0 ? 1 : -1;
      // Gentle cap (±3.5deg) so UI stays fun AND effortlessly readable/clickable
      targetAngle = clamp(direction * speed * 1.8, -3.5, 3.5);
    }

    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = now;

    clearTimeout(calmTimer);
    calmTimer = setTimeout(() => {
      targetAngle = 0;
    }, 240);
  });

  function animate() {
    const inner = document.getElementById('tilt-inner');
    const shouldDisable =
      store.state.calmMode ||
      store.state.surrenderMode ||
      store.state.easyModeActive;

    // Guarantee html & body NEVER carry a transform
    if (document.documentElement.style.transform) document.documentElement.style.transform = '';
    if (document.body.style.transform) document.body.style.transform = '';

    if (inner) {
      if (shouldDisable) {
        targetAngle = 0;
        currentAngle = 0;
        inner.style.transform = '';
      } else {
        currentAngle += (targetAngle - currentAngle) * 0.14;
        if (Math.abs(currentAngle) < 0.04) {
          currentAngle = 0;
          inner.style.transform = '';
        } else {
          inner.style.transform = `rotate(${currentAngle.toFixed(2)}deg)`;
        }
      }
    }

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}
