/**
 * ShakeController.js — Safe, Non-Stacking Earthquake Shake Controller
 *
 * ROOT CAUSE OF OLD BUG:
 * Previously, ScreenTilt.js applied `transform: rotate(...)` directly to `document.body`
 * (and chaosState.js wrote `rotate(0deg)` in Easy Mode). Any CSS transform on `body`
 * creates a new containing block for `position: fixed` descendants, breaking overlays,
 * sticky headers, buttons, and modal hit-boxes.
 *
 * FIX:
 * - Shake ONLY the inner `#shake-root` wrapper — NEVER `html` or `body`.
 * - Single controller function `triggerShake()`, time-boxed to ~1.2s, cannot stack.
 * - Cleans up classes/timers automatically when done.
 * - Buttons, clicks, and scrolling keep working completely normally DURING the shake.
 * - Respects `prefers-reduced-motion` (gentle CSS pulse instead of shake).
 * - Immediately cancels when "Stop the chaos" (calmMode) or Surrender Mode is active.
 */

import { store } from '../state/chaosState.js';
import { smartAudio } from '../utils/audio.js';

const SHAKE_DURATION_MS = 1200;

let active = false;
let timerId = null;
let shakeCount = 0;

function getShakeRoot() {
  return document.getElementById('shake-root');
}

export function isShaking() {
  return active;
}

export function getShakeCount() {
  return shakeCount;
}

export function stopShake() {
  if (timerId) {
    clearTimeout(timerId);
    timerId = null;
  }
  active = false;
  const root = getShakeRoot();
  if (root) {
    root.classList.remove('is-shaking', 'is-reduced-pulse');
  }
  store.notify('shakeEnd');
}

/**
 * Single centralized entry point for triggering the earthquake effect.
 * Returns true if a new shake started, false if ignored (already shaking or calm mode).
 */
export function triggerShake(source = 'manual') {
  if (store.state.calmMode || store.state.surrenderMode) {
    return false;
  }
  const root = getShakeRoot();
  if (!root) return false;

  // Non-stackable: ignore rapid re-triggers while an active shake is running
  if (active) {
    return false;
  }

  active = true;
  shakeCount += 1;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.remove('is-shaking', 'is-reduced-pulse');
  // Force reflow once so animation replays cleanly without stacking
  void root.offsetWidth;
  root.classList.add(reduced ? 'is-reduced-pulse' : 'is-shaking');

  // Fire earthquake sound via the single smart audio engine
  smartAudio.request('earthquake');
  store.toast(
    reduced
      ? 'Gentle vibe pulse (reduced motion respected) ~'
      : `Bhookamp alert! (#${shakeCount}) Buttons still work, promise 🫨`,
    'info'
  );
  store.notify('shakeStart');

  timerId = setTimeout(() => {
    stopShake();
  }, SHAKE_DURATION_MS);

  return true;
}

// Cancel immediately if user enables "Stop the chaos" or Surrender Mode
store.subscribe((s, reason) => {
  if ((s.calmMode || s.surrenderMode || reason === 'reset') && active) {
    stopShake();
  }
});
