/**
 * AudioDebugPanel.js — Live Smart Sound Engine Debug Overlay
 * - Hidden by default in production!
 * - Enabled via URL flag `?debug=1` OR the tiny "Audio Debug" toggle in the footer.
 * - Shows: last clip, spam level, current gap, next sound in, played/dropped count,
 *   MP3 load state, and last 6 decisions.
 */

import { smartAudio } from '../utils/audio.js';

export function mountAudioDebugPanel(overlayRoot) {
  const params = new URLSearchParams(window.location.search);
  let visible = params.get('debug') === '1';

  const panel = document.createElement('aside');
  panel.className = 'audio-debug-panel';
  panel.setAttribute('aria-label', 'Smart Audio Debug Panel');
  panel.style.display = visible ? 'block' : 'none';
  overlayRoot.appendChild(panel);

  function render() {
    if (!visible) {
      panel.style.display = 'none';
      return;
    }
    panel.style.display = 'block';
    const d = smartAudio.getDebugSnapshot();
    const mp3Count = Object.values(d.mp3Status).filter((v) => v === true).length;

    panel.innerHTML = `
      <div class="adp-head">
        <span>🔊 Audio Debug (dev)</span>
        <button type="button" data-adp-close style="background:#000;color:#fff;border:none;cursor:pointer;font-weight:900;">×</button>
      </div>
      <div class="adp-grid">
        <div><span>Unlocked:</span> <strong>${d.unlocked ? 'YES' : 'NO'}</strong></div>
        <div><span>Muted:</span> <strong>${d.muted ? 'YES' : 'NO'}</strong></div>
        <div><span>Calm:</span> <strong>${d.calmMode ? 'ON' : 'OFF'}</strong></div>
        <div><span>Source:</span> <strong>${mp3Count}/4 MP3 (synth fallback)</strong></div>
        <div><span>Last clip:</span> <strong>${d.lastClip}</strong></div>
        <div><span>Spam lvl:</span> <strong>${d.spamLevel} / 8</strong></div>
        <div><span>Current gap:</span> <strong>${d.gapMs}ms</strong></div>
        <div><span>Next sound in:</span> <strong>${d.nextInMs === -1 ? 'PLAYING' : `${d.nextInMs}ms`}</strong></div>
        <div><span>Played:</span> <strong style="color:#00a152;">${d.playedCount}</strong></div>
        <div><span>Dropped:</span> <strong style="color:#d90429;">${d.droppedCount}</strong></div>
      </div>
      <div class="adp-log-title">Last 6 decisions</div>
      <ul class="adp-log">
        ${
          d.decisions.length === 0
            ? '<li>(no requests yet)</li>'
            : d.decisions
                .map(
                  (x) =>
                    `<li class="${x.outcome === 'played' ? 'ok' : 'drop'}">[${x.time}] ${x.eventName} → ${x.clip} (${x.outcome}: ${x.reason})</li>`
                )
                .join('')
        }
      </ul>
    `;

    panel.querySelector('[data-adp-close]')?.addEventListener('click', () => {
      visible = false;
      render();
    });
  }

  smartAudio.subscribe(render);
  setInterval(() => {
    if (visible) render();
  }, 250);

  render();

  return {
    toggle() {
      visible = !visible;
      render();
    },
  };
}
