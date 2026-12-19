/**
 * RunawayFinishZone.js — Interactive Comedy Lab
 * Contains:
 * 1. Runaway "Subscribe" button (110px flee radius, farthest corner inside container,
 *    0.2s bounce transition, 160ms throttle, 6 escapes mercy -> re-arms 2.6s after click,
 *    touch tap slip, full keyboard Tab/Enter/Space accessibility).
 * 2. Shrinking "Finish" button (scale = min + (1 - min) * clamp(dist/260),
 *    min 0.28 mouse / 0.5 touch, center origin, close-call counter, mercy after 5,
 *    keyboard focus = full size, confetti + "Finish ho gaya" + win sound).
 * 3. Sarcastic cycling button, "Do not click" roast button, & Earthquake Shake trigger.
 */

import { store } from '../state/chaosState.js';
import { clamp, pick } from '../utils/dom.js';
import { smartAudio } from '../utils/audio.js';
import { triggerShake } from './ShakeController.js';

const RUNAWAY_LABELS = [
  'Subscribe',
  'Nope',
  'Too slow',
  'Missed me',
  'Bhai seriously?',
  'Last chance',
];
const MERCY_ESCAPE_COUNT = 6;
const RUNAWAY_TRIGGER_PX = 110;
const RUNAWAY_THROTTLE_MS = 160;
const RUNAWAY_REARM_MS = 2600;

const FINISH_RADIUS_PX = 260;
const FINISH_INNER_ZONE_PX = 95;
const FINISH_MERCY_CALLS = 5;

const SARCASTIC_CYCLE = [
  'Click me',
  'Wow, that took you long',
  'Fine, you win',
  'Loading your regrets... 69%',
];

const DO_NOT_CLICK_ROASTS = [
  'Sarcastic Uncle: Beta, "mat chhoona" padha nahi tha kya?',
  'Over-hyped Influencer: OMG guys, they LITERALLY clicked the red button, iconic!',
  'Broke College Student: Bro trusts buttons more than mess food.',
  'Crypto Bro: Bold move. Zero ROI, maximum vibes. To the moon!',
  'Sarcastic Uncle: Yehi speed exam mein hoti toh rank 1 hoti.',
  'Over-hyped Influencer: Bestie, boundaries?? Never heard of her!',
  'Broke College Student: Mera assignment bhi itni jaldi click nahi hota.',
  'Crypto Bro: Classic rug-pull click. DYOR next time, bro.',
];

function launchConfetti(reduced) {
  if (reduced) return;
  const host = document.createElement('div');
  host.className = 'confetti-host';
  host.setAttribute('aria-hidden', 'true');
  const colors = ['#ff2e93', '#00e5ff', '#f5ff00', '#00c853', '#ff7b00'];
  for (let i = 0; i < 42; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${(Math.random() * 0.35).toFixed(2)}s`;
    piece.style.animationDuration = `${(1.2 + Math.random() * 0.9).toFixed(2)}s`;
    piece.style.transform = `rotate(${Math.floor(Math.random() * 360)}deg)`;
    host.appendChild(piece);
  }
  document.body.appendChild(host);
  setTimeout(() => host.remove(), 2500);
}

export function createRunawayFinishSection() {
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const minScale = isTouch ? 0.5 : 0.28;

  const section = document.createElement('section');
  section.className = 'card comedy-lab';
  section.id = 'section-chaos-lab';

  section.innerHTML = `
    <div class="section-head">
      <h2 class="section-title">Scroll slower, you are not on a deadline.</h2>
      <span class="section-kicker">Interactive Rage-Bait Arena • Calm Mode Friendly</span>
    </div>

    <div class="lab-grid">
      <!-- 1. RUNAWAY SUBSCRIBE BUTTON -->
      <div class="lab-box">
        <div class="lab-label">
          <span>🏃 Runaway Button (mercy after 6)</span>
          <span class="lab-stat" data-runaway-stat>Escapes: 0 / 6</span>
        </div>
        <div class="runaway-arena" data-runaway-arena>
          <button type="button" class="runaway-btn" data-runaway-btn>
            Subscribe
          </button>
        </div>
        <div class="lab-hint">Tip: Tab + Enter works instantly. Mouse ko bhagao!</div>
      </div>

      <!-- 2. SHRINKING FINISH BUTTON -->
      <div class="lab-box">
        <div class="lab-label">
          <span>🎯 Shrinking Finish Button (mercy after 5)</span>
          <span class="lab-stat" data-finish-readout>Finish size: 100% · close calls 0/5</span>
        </div>
        <div class="finish-arena" data-finish-arena>
          <button type="button" class="finish-btn" data-finish-btn>
            Finish Recipe ✓
          </button>
        </div>
        <div class="lab-hint" data-finish-status>Closer pointer = smaller button. Keyboard focus = 100%.</div>
      </div>
    </div>

    <!-- 3. SARCASTIC ACTION STRIP -->
    <div class="sarcastic-strip">
      <button type="button" class="btn-primary fixed-btn" data-act="sarcastic">
        Click me
      </button>
      <button type="button" class="btn-dnc" data-act="do-not-click">
        🚫 Do not click
      </button>
      <button type="button" class="btn-secondary fixed-btn" data-act="earthquake">
        🫨 Trigger Shake (1.2s)
      </button>
    </div>
    <div class="lab-roast-line" data-lab-roast aria-live="polite">
      Sarcastic Uncle: Aaj kal ke bachche bas button dabate rehte hain.
    </div>
  `;

  // --- Wire 1: RUNAWAY SUBSCRIBE ---
  const arena = section.querySelector('[data-runaway-arena]');
  const runawayBtn = section.querySelector('[data-runaway-btn]');
  const runawayStat = section.querySelector('[data-runaway-stat]');
  const roastLine = section.querySelector('[data-lab-roast]');

  let escapes = 0;
  let tired = false;
  let lastDodgeAt = 0;
  let keyboardFocus = false;
  let rearmTimer = null;

  function setRunawayPos(x, y) {
    runawayBtn.style.left = `${Math.round(x)}px`;
    runawayBtn.style.top = `${Math.round(y)}px`;
  }

  function centerRunaway() {
    const aRect = arena.getBoundingClientRect();
    const bRect = runawayBtn.getBoundingClientRect();
    const x = Math.max(8, (aRect.width - (bRect.width || 136)) / 2);
    const y = Math.max(8, (aRect.height - (bRect.height || 44)) / 2);
    setRunawayPos(x, y);
  }

  function updateRunawayUI() {
    if (tired) {
      runawayBtn.textContent = 'Ok fine, pakad liya';
      runawayBtn.classList.add('is-tired');
      runawayStat.textContent = 'Tired! Click now';
    } else {
      const label = RUNAWAY_LABELS[Math.min(escapes, RUNAWAY_LABELS.length - 1)];
      runawayBtn.textContent = label;
      runawayBtn.classList.remove('is-tired');
      runawayStat.textContent = `Escapes: ${escapes} / ${MERCY_ESCAPE_COUNT}`;
    }
  }

  /** Choose candidate position farthest from (clientX, clientY), strictly inside container */
  function escapeFrom(clientX, clientY) {
    if (tired || keyboardFocus || store.state.calmMode || store.state.surrenderMode) return false;
    const now = performance.now();
    if (now - lastDodgeAt < RUNAWAY_THROTTLE_MS) return false;
    lastDodgeAt = now;

    const aRect = arena.getBoundingClientRect();
    const bW = runawayBtn.offsetWidth || 136;
    const bH = runawayBtn.offsetHeight || 44;
    const pad = 10;
    const maxX = Math.max(pad, aRect.width - bW - pad);
    const maxY = Math.max(pad, aRect.height - bH - pad);

    // Sample 10 candidate spots across container and pick farthest from pointer
    const candidates = [
      { x: pad, y: pad },
      { x: maxX, y: pad },
      { x: pad, y: maxY },
      { x: maxX, y: maxY },
      { x: maxX / 2, y: pad },
      { x: maxX / 2, y: maxY },
      { x: pad, y: maxY / 2 },
      { x: maxX, y: maxY / 2 },
      { x: pad + Math.random() * (maxX - pad), y: pad + Math.random() * (maxY - pad) },
      { x: pad + Math.random() * (maxX - pad), y: pad + Math.random() * (maxY - pad) },
    ];

    let best = candidates[0];
    let bestDist = -1;
    candidates.forEach((pt) => {
      const absCx = aRect.left + pt.x + bW / 2;
      const absCy = aRect.top + pt.y + bH / 2;
      const d = Math.hypot(absCx - clientX, absCy - clientY);
      if (d > bestDist) {
        bestDist = d;
        best = pt;
      }
    });

    escapes += 1;
    setRunawayPos(best.x, best.y);
    smartAudio.request('dodge');
    store.recordDodge();

    if (escapes >= MERCY_ESCAPE_COUNT) {
      tired = true;
      roastLine.textContent = 'Runaway Subscribe haanf gaya. Le bhai, pakad liya!';
    }
    updateRunawayUI();
    return true;
  }

  arena.addEventListener('mousemove', (e) => {
    if (tired || keyboardFocus || store.state.calmMode || store.state.surrenderMode) return;
    const bRect = runawayBtn.getBoundingClientRect();
    const cx = bRect.left + bRect.width / 2;
    const cy = bRect.top + bRect.height / 2;
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
    if (dist < RUNAWAY_TRIGGER_PX) {
      escapeFrom(e.clientX, e.clientY);
    }
  });

  // Keyboard users: NEVER trap! Focus locks it calm & Enter/Space clicks immediately
  runawayBtn.addEventListener('focus', () => {
    keyboardFocus = true;
  });
  runawayBtn.addEventListener('blur', () => {
    keyboardFocus = false;
  });

  // Touch tap slips away until mercy (mouse/keyboard click succeeds right away)
  runawayBtn.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && !tired && !store.state.calmMode && !store.state.surrenderMode) {
      e.preventDefault();
      escapeFrom(e.clientX, e.clientY);
    }
  });

  runawayBtn.addEventListener('click', (e) => {
    // Allow immediate keyboard clicks or caught/calm clicks
    const isKeyboardClick = e.detail === 0;
    if (!isKeyboardClick && !tired && !store.state.calmMode && !store.state.surrenderMode) {
      // Touch tap already slipped above; if somehow reached by fast mouse, reward the catch!
    }
    smartAudio.request('runaway-caught');
    store.toast('Subscribe pakda gaya! (Zero spam bhejenge, pinkie promise)', 'cooked');
    roastLine.textContent = 'Broke College Student: Subscribe mil gaya, ab chai pilao.';

    // Re-arm after 2.6s so judges can test again cleanly
    clearTimeout(rearmTimer);
    runawayBtn.textContent = 'Subscribed! ✓';
    rearmTimer = setTimeout(() => {
      escapes = 0;
      tired = false;
      updateRunawayUI();
      centerRunaway();
    }, RUNAWAY_REARM_MS);
  });

  // --- Wire 2: SHRINKING FINISH BUTTON ---
  const finishArena = section.querySelector('[data-finish-arena]');
  const finishBtn = section.querySelector('[data-finish-btn]');
  const finishReadout = section.querySelector('[data-finish-readout]');
  const finishStatus = section.querySelector('[data-finish-status]');

  let closeCalls = 0;
  let wasInsideInner = false;
  let finishMercy = false;
  let finishFocused = false;
  let currentScale = 1;

  function updateFinishUI(scale) {
    currentScale = scale;
    finishBtn.style.transform = `scale(${scale.toFixed(3)})`;
    const pct = Math.round(scale * 100);
    finishReadout.textContent = `Finish size: ${pct}% · close calls ${closeCalls}/${FINISH_MERCY_CALLS}`;
    if (finishMercy) {
      finishBtn.textContent = 'Ok fine, finish karo';
      finishStatus.textContent = 'Mercy active! Full size, ab finish daba de bhai.';
    } else if (finishFocused) {
      finishStatus.textContent = 'Keyboard focus = 100% size!';
    }
  }

  finishArena.addEventListener('mousemove', (e) => {
    if (finishMercy || finishFocused || store.state.calmMode || store.state.surrenderMode) {
      updateFinishUI(1);
      return;
    }

    const rect = finishBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const distance = Math.hypot(e.clientX - cx, e.clientY - cy);

    // Requested formula: min + (1 - min) * clamp(distance / 260, 0, 1)
    const ratio = clamp(distance / FINISH_RADIUS_PX, 0, 1);
    const nextScale = minScale + (1 - minScale) * ratio;

    // Count a "close call" each time pointer enters the inner zone
    if (distance <= FINISH_INNER_ZONE_PX && !wasInsideInner) {
      wasInsideInner = true;
      closeCalls += 1;
      smartAudio.request('finish-close-call');
      if (closeCalls >= FINISH_MERCY_CALLS) {
        finishMercy = true;
        updateFinishUI(1);
        store.toast('Mercy! Finish button tired of hiding: "Ok fine, finish karo"', 'info');
        return;
      }
    } else if (distance > FINISH_INNER_ZONE_PX + 28) {
      wasInsideInner = false;
    }

    updateFinishUI(nextScale);
  });

  finishArena.addEventListener('mouseleave', () => {
    wasInsideInner = false;
    if (!finishMercy) updateFinishUI(1);
  });

  // Keyboard focus = full size
  finishBtn.addEventListener('focus', () => {
    finishFocused = true;
    updateFinishUI(1);
  });
  finishBtn.addEventListener('blur', () => {
    finishFocused = false;
  });

  finishBtn.addEventListener('click', () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    launchConfetti(reduced);
    smartAudio.request('win');
    finishBtn.textContent = 'Finish ho gaya 🎉';
    finishStatus.textContent = 'Finish ho gaya! Kya baat hai champion 🏆';
    roastLine.textContent = 'Over-hyped Influencer: OH MY GOD they actually Finished! Smash that trophy!';
    store.toast('🎉 Finish ho gaya! Confetti unlocked!', 'cooked');
    updateFinishUI(1);
    store.unlockRecipeFromForm();
  });

  // --- Wire 3: Sarcastic Cycle, Do Not Click & Earthquake ---
  let cycleIdx = 0;
  const sarcasticBtn = section.querySelector('[data-act="sarcastic"]');
  sarcasticBtn.addEventListener('click', () => {
    cycleIdx = (cycleIdx + 1) % SARCASTIC_CYCLE.length;
    sarcasticBtn.textContent = SARCASTIC_CYCLE[cycleIdx];
    smartAudio.request('tap');
    roastLine.textContent = `Button status: ${SARCASTIC_CYCLE[cycleIdx]}`;
  });

  section.querySelector('[data-act="do-not-click"]').addEventListener('click', () => {
    const line = pick(DO_NOT_CLICK_ROASTS);
    smartAudio.request('do-not-click');
    roastLine.textContent = line;
    store.toast(line, 'milestone');
    store.addRage(5, 'doNotClick');
  });

  section.querySelector('[data-act="earthquake"]').addEventListener('click', () => {
    const started = triggerShake('button');
    if (!started && store.state.calmMode) {
      store.toast('Pehle "Resume chaos" karo — Stop the chaos ON hai!', 'info');
    }
  });

  // Reset calmly when Stop the Chaos is toggled ON
  const unsub = store.subscribe((s, reason) => {
    if (!document.body.contains(section)) {
      unsub();
      clearTimeout(rearmTimer);
      return;
    }
    if (reason === 'calmMode' && s.calmMode) {
      updateFinishUI(1);
      centerRunaway();
    }
  });

  // Initial position after mount layout settles
  requestAnimationFrame(() => {
    centerRunaway();
    updateRunawayUI();
    updateFinishUI(1);
  });

  return section;
}
