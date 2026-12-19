/**
 * FakeVideoPlayer.js — Fake Autoplay Video Player
 * - Looks like an autoplay pancake tutorial video.
 * - Shows an ad immediately and loops "Buffering..." forever.
 * - "Skip Ad" is a decoy button that opens another ad inside the player.
 */

import { store } from '../state/chaosState.js';
import { chaosAudio } from '../utils/audio.js';

const FAKE_VIDEO_ADS = [
  { brand: 'SYRUPCOIN™', pitch: 'Decentralized Maple Syrup on the Blockchain — Buy the Dip (literally)' },
  { brand: 'BUTTER VPN', pitch: 'Encrypt your toast from nosy roommates. 99% off for 0.2 seconds.' },
  { brand: 'FLOURFLIX', pitch: 'Watch dry ingredients stare at each other in 8K HDR.' },
  { brand: 'RIZZ SPATULA PRO', pitch: 'Bluetooth-enabled spatula that judges your flip angle.' },
];

export function createFakeVideoSection() {
  let adCount = 0;

  const section = document.createElement('section');
  section.className = 'card';
  section.id = 'section-video';

  function render() {
    const ad = FAKE_VIDEO_ADS[adCount % FAKE_VIDEO_ADS.length];
    section.innerHTML = `
      <div class="section-head">
        <h2 class="section-title">Watch: 5-Min Pancake Masterclass</h2>
        <span class="section-kicker">Autoplay HD • Definitely Works</span>
      </div>
      <div class="video-shell">
        <div class="video-badge">AD ${adCount + 1} of ∞ • ${ad.brand}</div>
        <div class="video-spinner" aria-hidden="true"></div>
        <div style="font-weight:900;font-size:1.15rem;max-width:40ch;margin-bottom:0.35rem;">
          ${ad.pitch}
        </div>
        <div style="font-size:0.84rem;color:#cfcfcf;font-family:var(--font-mono);">
          Buffering your patience… 0:00 / 5:00
        </div>
        <button type="button" class="video-skip-btn" data-action="skip-ad">
          Skip Ad ▶|
        </button>
        <div class="video-controls">
          <span>▶</span>
          <div class="video-scrubber"><div class="video-scrubber-fill" style="width:${Math.min(18, 3 + adCount * 2)}%"></div></div>
          <span>00:00 / ∞:∞</span>
          <span>🔊 (muted)</span>
        </div>
      </div>
      <p style="font-size:0.78rem;color:var(--muted);margin:0.65rem 0 0;">
        * Pro tip: The real video has been buffering since 2022.
      </p>
    `;

    section.querySelector('[data-action="skip-ad"]').addEventListener('click', () => {
      adCount += 1;
      store.recordAdClick();
      store.toast(`Ad skipped! Here’s Ad #${adCount + 1} instead 💀`, 'info');
      chaosAudio.playDing();
      render();
    });
  }

  render();
  return section;
}
