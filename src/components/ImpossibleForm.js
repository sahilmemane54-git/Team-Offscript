/**
 * ImpossibleForm.js — Subscribe to Unlock the Recipe (Hostile Validation Showcase)
 *
 * Includes ALL requested form trolls:
 * 1. Reverse Typing Field — characters prepend at index 0 ("hello" -> "olleh"),
 *    caret managed at start, while real un-reversed value is stored & submitted.
 * 2. Gravity Form Field — letters you type fall down as animated <span>s and are
 *    added to the input value only when you catch them in the moving box!
 * 3. Email field — must contain "vibes" AND 🥞.
 * 4. Password field — 6 serial rules (length -> prime -> crush initials -> Pokémon -> haiku -> NO letter "e").
 * 5. Slider-Only Input — 10,000-step wobbling sliders for Phone Number & Age.
 * 6. Moving-Target Dropdown — <select> options shuffle every 1 second.
 * 7. Birth year dropdown — sorted randomly starting at 1887.
 * 8. Captcha From Hell — random challenge each attempt:
 *      - Click all squares containing regret
 *      - Type the alphabet backwards
 *      - Hold the space bar for 5 seconds
 *      - Select all squares with a pancake
 * 9. Inverted "I'm not a robot" slider.
 * 10. Dodging Submit button until "emotionally validated".
 */

import {
  PASSWORD_RULES,
  MOVING_DROPDOWN_OPTIONS,
  REGRET_TILES,
} from '../data/trollData.js';
import { store } from '../state/chaosState.js';
import { shuffle, randInt, pick, clamp } from '../utils/dom.js';
import { chaosAudio } from '../utils/audio.js';

const PANCAKE_CAPTCHA_ITEMS = [
  { id: 1, icon: '🥞', label: 'pancake?', isPancake: true },
  { id: 2, icon: '🧇', label: 'impostor', isPancake: false },
  { id: 3, icon: '🥞', label: 'maybe', isPancake: true },
  { id: 4, icon: '🍕', label: 'flat?', isPancake: false },
  { id: 5, icon: '🍪', label: 'round?', isPancake: false },
  { id: 6, icon: '🥞', label: 'fluffy', isPancake: true },
  { id: 7, icon: '🪙', label: 'gold', isPancake: false },
  { id: 8, icon: '🥞', label: 'sus', isPancake: true },
  { id: 9, icon: '🫓', label: 'roti', isPancake: false },
];

const CAPTCHA_MODES = ['regret', 'alphabet', 'spacebar', 'pancake'];

const VALIDATION_MESSAGES = [
  'Checking your vibes…',
  'Consulting the group chat…',
  'Measuring aura levels…',
  'Asking your mom if this password is safe…',
  'Scanning for waffle sympathizers…',
];

function formatPhoneFromStep(stepVal) {
  const num = Number(stepVal);
  // 10,000 steps mapped smoothly onto a 10-digit displayable phone number
  const tail = String(num).padStart(4, '0').slice(-4);
  const mid = String((num * 7) % 1000).padStart(3, '0');
  const area = String(200 + (Math.floor(num / 10) % 799)).padStart(3, '0');
  return `+1 (${area}) ${mid}-${tail}`;
}

export function createImpossibleFormSection() {
  const section = document.createElement('section');
  section.className = 'card';
  section.id = 'section-subscribe';

  // Randomized year list starting at 1887
  const years = [];
  for (let y = 1887; y <= 2026; y++) years.push(y);
  const shuffledYears = shuffle(years);

  // Reverse typing state (true un-reversed value kept accurately!)
  let realName = '';

  // Gravity catcher state
  let gravityCaughtText = '';
  let catcherX = 50; // percentage inside lane
  const fallingLetters = [];

  // Moving dropdown options
  let dropdownOptions = [...MOVING_DROPDOWN_OPTIONS];
  let savedTopping = 'maple';

  // Captcha from hell state
  let captchaMode = 'regret';
  let captchaTiles = shuffle([...REGRET_TILES]);
  let pancakeTiles = shuffle([...PANCAKE_CAPTCHA_ITEMS]);
  let selectedTileIds = new Set();
  let captchaAttempts = 0;
  let captchaPassed = false;
  let captchaMsg = '';
  let spaceHoldStart = null;
  let spaceHoldPct = 0;
  let spaceHoldRaf = null;
  let alphabetVal = '';

  let emotionalState = 'idle';
  let emotionalMsg = '';
  let maxRuleRevealed = 1;
  let robotSliderDisplay = 50;

  section.innerHTML = `
    <div class="section-head">
      <h2 class="section-title">Subscribe to "Unlock" the Full Recipe</h2>
      <span class="section-kicker">Totally Quick 30-Second Form</span>
    </div>
    <p style="font-size:0.88rem;color:var(--muted);margin-top:0;">
      No data is sent anywhere — this form lives entirely in browser memory purely to test your patience.
    </p>

    <form class="impossible-form" novalidate>
      <!-- 1. REVERSE TYPING FIELD -->
      <div class="form-field">
        <label for="rh-name">First Name (types in reverse — real value stored safely!)</label>
        <input id="rh-name" class="form-input" type="text" placeholder="Type 'hello' → shows 'olleh'" autocomplete="off" />
        <div class="field-msg" data-msg="name">
          Real stored value: <code data-real-name>""</code>
        </div>
      </div>

      <!-- 2. GRAVITY FORM FIELD -->
      <div class="form-field">
        <label for="rh-gravity-source">Gravity Craving Field (type letters, then CATCH them in the box below!)</label>
        <input id="rh-gravity-source" class="form-input" type="text" placeholder="Type here to drop letters with gravity…" autocomplete="off" />
        <div class="gravity-lane" data-gravity-lane>
          <div class="gravity-hint">Move mouse left/right here to slide the catch box →</div>
          <div class="gravity-catcher" data-gravity-catcher>
            <span data-gravity-val>Caught: ""</span>
          </div>
        </div>
        <div class="field-msg" data-msg="gravity"></div>
      </div>

      <!-- 3. SLIDER-ONLY PHONE & AGE INPUTS (10,000 steps + wobbling thumb) -->
      <div class="form-field">
        <div class="slider-box" style="background:#fff;border:3px solid #000;">
          <label for="rh-phone-slider">
            📱 Phone Number (slider-only, 10,000 tiny steps &amp; wobbly thumb)
          </label>
          <div style="font-family:var(--font-mono);font-weight:900;font-size:1rem;margin-bottom:0.35rem;" data-phone-display>
            +1 (200) 000-0000 (step 0 / 10,000)
          </div>
          <input id="rh-phone-slider" class="wobble-slider" type="range" min="0" max="10000" step="1" value="0" />

          <label for="rh-age-slider" style="margin-top:0.85rem;">
            🎂 Age (also 10,000 steps — precision matters!)
          </label>
          <div style="font-family:var(--font-mono);font-weight:900;font-size:0.95rem;margin-bottom:0.3rem;" data-age-display>
            21.00 years old
          </div>
          <input id="rh-age-slider" class="wobble-slider" type="range" min="0" max="10000" step="1" value="2100" />
        </div>
      </div>

      <!-- 4. MOVING-TARGET DROPDOWN (shuffles every 1 second) -->
      <div class="form-field">
        <label for="rh-topping">Favorite Pancake Topping (options shuffle EVERY second!)</label>
        <select id="rh-topping" class="form-select" data-moving-select></select>
        <div class="field-msg ok" data-msg="topping">Current saved selection: <strong>Pure Maple Syrup</strong></div>
      </div>

      <!-- 5. Email field (must contain "vibes" and pancake emoji) -->
      <div class="form-field">
        <label for="rh-email">Email Address</label>
        <input id="rh-email" class="form-input" type="text" placeholder="example@vibes🥞.com" autocomplete="off" />
        <div class="field-msg" data-msg="email"></div>
      </div>

      <!-- 6. Password field (serial absurd rules) -->
      <div class="form-field">
        <label for="rh-pass">Create a Password</label>
        <input id="rh-pass" class="form-input" type="text" placeholder="Visible so you can watch yourself suffer" autocomplete="off" />
        <ul class="rules-list" data-rules-list></ul>
      </div>

      <!-- 7. Birth year dropdown (randomly sorted from 1887) -->
      <div class="form-field">
        <label for="rh-year">Birth Year (sorted randomly, starting 1887)</label>
        <select id="rh-year" class="form-select">
          <option value="">Select your ancient birth year…</option>
          ${shuffledYears.map((y) => `<option value="${y}">${y}</option>`).join('')}
        </select>
      </div>

      <!-- 8. CAPTCHA FROM HELL (random silly challenge each attempt) -->
      <div class="form-field">
        <label>CAPTCHA From Hell (random challenge each attempt)</label>
        <div class="captcha-box" data-captcha-box></div>
      </div>

      <!-- 9. Inverted "I'm not a robot" slider -->
      <div class="form-field">
        <div class="slider-box">
          <label for="rh-robot-slider" style="margin-bottom:0.2rem;">
            🤖 Drag slider ALL THE WAY RIGHT to prove you’re human
          </label>
          <div style="font-size:0.74rem;margin-bottom:0.35rem;">
            (Definitely not inverted. Current human score: <strong data-robot-val>50%</strong>)
          </div>
          <input id="rh-robot-slider" class="slider-inverted" type="range" min="0" max="100" value="50" />
        </div>
      </div>

      <!-- 10. Emotional validation + dodging submit button -->
      <div class="form-field">
        <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.5rem;">
          <button type="button" class="btn-secondary" data-action="validate-emotions">
            ✨ Emotionally Validate Form
          </button>
          <span style="font-size:0.84rem;font-weight:700;" data-emotional-status>
            Not yet emotionally validated.
          </span>
        </div>

        <div class="submit-arena">
          <button type="submit" class="submit-dodge-btn" data-action="submit-form">
            Submit &amp; Unlock Recipe 🥞
          </button>
        </div>
        <div class="field-msg" data-msg="submit"></div>
      </div>
    </form>
  `;

  // --- Wire 1: REVERSE TYPING (prepend + manual caret at 0) ---
  const nameInput = section.querySelector('#rh-name');
  const realNameEl = section.querySelector('[data-real-name]');

  function syncReverseDisplay() {
    const reversed = realName.split('').reverse().join('');
    nameInput.value = reversed;
    // Keep caret pinned to start so characters always visually appear at index 0
    try {
      nameInput.setSelectionRange(0, 0);
    } catch {
      // ignore unsupported browsers
    }
    realNameEl.textContent = JSON.stringify(realName);
  }

  nameInput.addEventListener('keydown', (e) => {
    if (store.state.easyModeActive) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Backspace') {
      e.preventDefault();
      realName = realName.slice(0, -1);
      syncReverseDisplay();
      return;
    }
    if (e.key.length === 1) {
      e.preventDefault();
      realName += e.key;
      syncReverseDisplay();
    }
  });

  // Fallback for mobile virtual keyboards / paste
  nameInput.addEventListener('input', () => {
    if (store.state.easyModeActive) {
      realName = nameInput.value;
      realNameEl.textContent = JSON.stringify(realName);
      return;
    }
    if (nameInput.value.length > realName.length) {
      const added = nameInput.value.slice(0, nameInput.value.length - realName.length);
      realName += added;
      syncReverseDisplay();
    }
  });

  // --- Wire 2: GRAVITY FORM FIELD ---
  const gravitySource = section.querySelector('#rh-gravity-source');
  const gravityLane = section.querySelector('[data-gravity-lane]');
  const gravityCatcher = section.querySelector('[data-gravity-catcher]');
  const gravityValEl = section.querySelector('[data-gravity-val]');
  const gravityMsg = section.querySelector('[data-msg="gravity"]');

  function updateCatcherPos(pct) {
    catcherX = clamp(pct, 14, 86);
    gravityCatcher.style.left = `${catcherX}%`;
  }
  updateCatcherPos(50);

  gravityLane.addEventListener('mousemove', (e) => {
    const rect = gravityLane.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    updateCatcherPos(pct);
  });

  gravitySource.addEventListener('keydown', (e) => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    const char = e.key;
    if (store.state.easyModeActive) {
      gravityCaughtText += char;
      gravityValEl.textContent = `Caught: "${gravityCaughtText}"`;
      return;
    }

    const span = document.createElement('span');
    span.className = 'gravity-letter';
    span.textContent = char === ' ' ? '␣' : char;
    const laneRect = gravityLane.getBoundingClientRect();
    const startX = randInt(16, Math.max(20, laneRect.width - 32));
    span.style.left = `${startX}px`;
    span.style.top = '0px';
    gravityLane.appendChild(span);

    fallingLetters.push({
      el: span,
      char,
      x: startX,
      y: 0,
      vy: 1.4,
    });
    chaosAudio.playDodge();
  });

  function stepGravity() {
    if (!document.body.contains(gravityLane)) return;
    const laneRect = gravityLane.getBoundingClientRect();
    const catcherRect = gravityCatcher.getBoundingClientRect();

    for (let i = fallingLetters.length - 1; i >= 0; i--) {
      const f = fallingLetters[i];
      f.vy += 0.16; // Gravity acceleration!
      f.y += f.vy;
      f.el.style.top = `${f.y}px`;

      const absX = laneRect.left + f.x + 8;
      const absY = laneRect.top + f.y + 12;

      // Caught inside the moving input box!
      if (
        absY >= catcherRect.top &&
        absY <= catcherRect.bottom + 8 &&
        absX >= catcherRect.left &&
        absX <= catcherRect.right
      ) {
        gravityCaughtText += f.char;
        gravityValEl.textContent = `Caught: "${gravityCaughtText}"`;
        gravityMsg.textContent = `Nice catch! Caught "${f.char}" 🪂`;
        gravityMsg.className = 'field-msg ok';
        f.el.remove();
        fallingLetters.splice(i, 1);
        chaosAudio.playPop();
        continue;
      }

      // Fell off the bottom — dropped letter!
      if (f.y > laneRect.height + 8) {
        gravityMsg.textContent = `Dropped "${f.char}"! Slide the catch box faster 💀`;
        gravityMsg.className = 'field-msg err';
        store.recordMisclick();
        f.el.remove();
        fallingLetters.splice(i, 1);
      }
    }

    requestAnimationFrame(stepGravity);
  }
  requestAnimationFrame(stepGravity);

  // --- Wire 3: SLIDER-ONLY PHONE & AGE INPUTS (10,000 steps + wobble) ---
  const phoneSlider = section.querySelector('#rh-phone-slider');
  const phoneDisplay = section.querySelector('[data-phone-display]');
  const ageSlider = section.querySelector('#rh-age-slider');
  const ageDisplay = section.querySelector('[data-age-display]');
  let savedPhone = formatPhoneFromStep(0);
  let savedAge = '21.00';

  phoneSlider.addEventListener('input', () => {
    savedPhone = formatPhoneFromStep(phoneSlider.value);
    phoneDisplay.textContent = `${savedPhone} (step ${phoneSlider.value} / 10,000)`;
  });

  ageSlider.addEventListener('input', () => {
    savedAge = (Number(ageSlider.value) / 100).toFixed(2);
    ageDisplay.textContent = `${savedAge} years old (step ${ageSlider.value} / 10,000)`;
  });

  // Gentle thumb wobble display jitter in chaos mode
  const wobbleInterval = setInterval(() => {
    if (!document.body.contains(phoneSlider)) {
      clearInterval(wobbleInterval);
      return;
    }
    if (store.state.surrenderMode || store.state.easyModeActive) {
      phoneSlider.style.transform = '';
      ageSlider.style.transform = '';
      return;
    }
    phoneSlider.style.transform = `translateY(${randInt(-3, 3)}px) rotate(${(Math.random() - 0.5) * 1.6}deg)`;
    ageSlider.style.transform = `translateY(${randInt(-3, 3)}px) rotate(${(Math.random() - 0.5) * 1.6}deg)`;
  }, 180);

  // --- Wire 4: MOVING-TARGET DROPDOWN (shuffles every 1 second!) ---
  const movingSelect = section.querySelector('[data-moving-select]');
  const toppingMsg = section.querySelector('[data-msg="topping"]');

  function renderDropdown() {
    movingSelect.innerHTML = dropdownOptions
      .map(
        (opt) =>
          `<option value="${opt.value}" ${opt.value === savedTopping ? 'selected' : ''}>${opt.label}</option>`
      )
      .join('');
  }
  renderDropdown();

  movingSelect.addEventListener('change', () => {
    savedTopping = movingSelect.value;
    const match = MOVING_DROPDOWN_OPTIONS.find((o) => o.value === savedTopping);
    toppingMsg.innerHTML = `Current saved selection: <strong>${match ? match.label : savedTopping}</strong>`;
    chaosAudio.playPop();
  });

  const dropdownInterval = setInterval(() => {
    if (!document.body.contains(movingSelect)) {
      clearInterval(dropdownInterval);
      return;
    }
    if (store.state.surrenderMode || store.state.easyModeActive) return;
    // Shuffle option list every 1 second while dropdown is not open/focused
    if (document.activeElement !== movingSelect) {
      dropdownOptions = shuffle(dropdownOptions);
      renderDropdown();
    }
  }, 1000);

  // --- Wire 5: EMAIL VALIDATION ("vibes" + pancake emoji) ---
  const emailInput = section.querySelector('#rh-email');
  const emailMsg = section.querySelector('[data-msg="email"]');

  function validateEmail() {
    const val = emailInput.value;
    const hasVibes = val.toLowerCase().includes('vibes');
    const hasPancake = val.includes('🥞');
    if (!val) {
      emailMsg.textContent = '';
      return false;
    }
    if (!hasVibes || !hasPancake) {
      const missing = [];
      if (!hasVibes) missing.push('the word "vibes"');
      if (!hasPancake) missing.push('a pancake emoji 🥞');
      emailMsg.textContent = `Invalid email: must include ${missing.join(' and ')}.`;
      emailMsg.className = 'field-msg err';
      return false;
    }
    emailMsg.textContent = 'Email passed the vibe check ✓';
    emailMsg.className = 'field-msg ok';
    return true;
  }
  emailInput.addEventListener('input', validateEmail);

  // --- Wire 6: SERIAL PASSWORD RULES ---
  const passInput = section.querySelector('#rh-pass');
  const rulesList = section.querySelector('[data-rules-list]');

  function renderPasswordRules() {
    const val = passInput.value;
    let passedPrefix = 0;
    for (let i = 0; i < PASSWORD_RULES.length; i++) {
      if (PASSWORD_RULES[i].check(val)) passedPrefix += 1;
      else break;
    }
    maxRuleRevealed = Math.max(maxRuleRevealed, Math.min(PASSWORD_RULES.length, passedPrefix + 1));

    rulesList.innerHTML = PASSWORD_RULES.slice(0, maxRuleRevealed)
      .map((rule) => {
        const pass = rule.check(val);
        return `<li class="rule-item ${pass ? 'pass' : ''}">${pass ? '✅' : '❌'} ${rule.label}</li>`;
      })
      .join('');
  }
  passInput.addEventListener('input', renderPasswordRules);
  renderPasswordRules();

  // --- Wire 8: CAPTCHA FROM HELL (random challenge each attempt!) ---
  const captchaBox = section.querySelector('[data-captcha-box]');

  function stopSpaceHold() {
    cancelAnimationFrame(spaceHoldRaf);
    spaceHoldStart = null;
  }

  function pickNextCaptchaMode(excludeCurrent = false) {
    const pool = excludeCurrent ? CAPTCHA_MODES.filter((m) => m !== captchaMode) : CAPTCHA_MODES;
    captchaMode = pick(pool);
    selectedTileIds.clear();
    captchaTiles = shuffle([...REGRET_TILES]);
    pancakeTiles = shuffle([...PANCAKE_CAPTCHA_ITEMS]);
    spaceHoldPct = 0;
    alphabetVal = '';
    stopSpaceHold();
  }

  function renderCaptcha() {
    let bodyHtml = '';

    if (captchaMode === 'regret') {
      bodyHtml = `
        <div class="captcha-head">
          <div style="font-size:0.72rem;font-weight:600;">Click all squares containing</div>
          <div style="font-size:1.2rem;">REGRET 😬</div>
        </div>
        <div class="captcha-grid">
          ${captchaTiles
            .map(
              (tile) => `
              <button type="button" class="captcha-tile ${selectedTileIds.has(tile.id) ? 'selected' : ''}" data-tile-id="${tile.id}">
                ${tile.icon}
                <span>${tile.label}</span>
              </button>
            `
            )
            .join('')}
        </div>
      `;
    } else if (captchaMode === 'alphabet') {
      bodyHtml = `
        <div class="captcha-head">
          <div style="font-size:0.72rem;font-weight:600;">Type the alphabet</div>
          <div style="font-size:1.15rem;">BACKWARDS (z → a)</div>
        </div>
        <input type="text" class="form-input" data-alpha-input value="${alphabetVal}" placeholder="zyxwvutsrqponmlkjihgfedcba" autocomplete="off" style="margin-bottom:0.65rem;" />
      `;
    } else if (captchaMode === 'spacebar') {
      bodyHtml = `
        <div class="captcha-head">
          <div style="font-size:0.72rem;font-weight:600;">Human Endurance Test</div>
          <div style="font-size:1.12rem;">HOLD SPACE BAR FOR 5 SECONDS</div>
        </div>
        <div style="margin-bottom:0.65rem;">
          <button type="button" class="btn-secondary" style="width:100%;font-weight:900;" data-space-btn>
            Hold SPACE (or press &amp; hold here) — ${Math.round(spaceHoldPct)}%
          </button>
          <div class="progress-track" style="margin-top:0.45rem;">
            <div class="progress-fill" data-space-fill style="width:${spaceHoldPct}%;"></div>
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="captcha-head">
          <div style="font-size:0.72rem;font-weight:600;">Select all squares with a</div>
          <div style="font-size:1.2rem;">PANCAKE 🥞 (shuffles!)</div>
        </div>
        <div class="captcha-grid">
          ${pancakeTiles
            .map(
              (tile) => `
              <button type="button" class="captcha-tile ${selectedTileIds.has(tile.id) ? 'selected' : ''}" data-tile-id="${tile.id}">
                ${tile.icon}
                <span>${tile.label}</span>
              </button>
            `
            )
            .join('')}
        </div>
      `;
    }

    captchaBox.innerHTML = `
      ${bodyHtml}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;flex-wrap:wrap;">
        <button type="button" class="sys-btn alt" data-action="swap-captcha">↻ New Challenge</button>
        <button type="button" class="sys-btn" data-action="verify-captcha">VERIFY</button>
      </div>
      <div style="font-size:0.7rem;margin-top:0.35rem;font-weight:700;">
        ${captchaPassed ? 'Verified ✅' : `Attempts failed: ${captchaAttempts}`}
      </div>
      <div class="field-msg ${captchaPassed ? 'ok' : 'err'}">${captchaMsg}</div>
    `;

    // Wire tiles
    captchaBox.querySelectorAll('.captcha-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.tileId);
        if (selectedTileIds.has(id)) selectedTileIds.delete(id);
        else selectedTileIds.add(id);
        if (captchaMode === 'pancake') {
          pancakeTiles = shuffle(pancakeTiles);
          chaosAudio.playDodge();
        }
        renderCaptcha();
      });
    });

    // Wire alphabet input
    const alphaInput = captchaBox.querySelector('[data-alpha-input]');
    if (alphaInput) {
      alphaInput.addEventListener('input', () => {
        alphabetVal = alphaInput.value;
      });
    }

    // Wire spacebar hold button (mouse/touch fallback)
    const spaceBtn = captchaBox.querySelector('[data-space-btn]');
    const startHold = () => {
      if (spaceHoldStart) return;
      spaceHoldStart = performance.now();
      const tickHold = () => {
        if (!spaceHoldStart) return;
        const elapsed = performance.now() - spaceHoldStart;
        spaceHoldPct = clamp((elapsed / 5000) * 100, 0, 100);
        const fill = captchaBox.querySelector('[data-space-fill]');
        const btn = captchaBox.querySelector('[data-space-btn]');
        if (fill) fill.style.width = `${spaceHoldPct}%`;
        if (btn) btn.textContent = `Keep holding… ${Math.round(spaceHoldPct)}%`;
        if (spaceHoldPct >= 100) {
          stopSpaceHold();
          captchaPassed = true;
          captchaMsg = 'Wow, 5 full seconds of human dedication! ✅';
          chaosAudio.playPop();
          renderCaptcha();
          return;
        }
        spaceHoldRaf = requestAnimationFrame(tickHold);
      };
      spaceHoldRaf = requestAnimationFrame(tickHold);
    };
    const cancelHold = () => {
      if (!spaceHoldStart) return;
      stopSpaceHold();
      if (spaceHoldPct < 100) {
        spaceHoldPct = 0;
        captchaMsg = 'You let go early! Back to 0% 💀';
        store.recordFormFail();
        renderCaptcha();
      }
    };
    if (spaceBtn) {
      spaceBtn.addEventListener('mousedown', startHold);
      spaceBtn.addEventListener('touchstart', startHold, { passive: true });
      spaceBtn.addEventListener('mouseup', cancelHold);
      spaceBtn.addEventListener('mouseleave', cancelHold);
      spaceBtn.addEventListener('touchend', cancelHold);
    }

    captchaBox.querySelector('[data-action="swap-captcha"]').addEventListener('click', () => {
      pickNextCaptchaMode(true);
      captchaMsg = 'New silly challenge loaded!';
      renderCaptcha();
    });

    captchaBox.querySelector('[data-action="verify-captcha"]').addEventListener('click', () => {
      captchaAttempts += 1;
      if (captchaMode === 'alphabet') {
        const clean = alphabetVal.toLowerCase().replace(/[^a-z]/g, '');
        if (clean === 'zyxwvutsrqponmlkjihgfedcba') {
          captchaPassed = true;
          captchaMsg = 'Absolute legend. Backwards alphabet mastered! ✅';
          chaosAudio.playPop();
        } else {
          captchaPassed = false;
          captchaMsg = 'Nope! Expected zyxwvutsrqponmlkjihgfedcba. Try a new random challenge!';
          store.recordFormFail();
          chaosAudio.playVineBoom();
          pickNextCaptchaMode(true);
        }
      } else if (captchaMode === 'spacebar') {
        if (spaceHoldPct >= 100) {
          captchaPassed = true;
          captchaMsg = 'Verified! ✅';
        } else {
          captchaPassed = false;
          captchaMsg = 'Nice try — hold SPACE for the FULL 5 seconds!';
          store.recordFormFail();
          chaosAudio.playDing();
        }
      } else {
        // Regret & pancake challenges fail first 2 attempts, then accept
        if (captchaAttempts <= 2) {
          captchaPassed = false;
          captchaMsg = `Are you sure you're not a robot? Switching challenge (${captchaAttempts}/2 rigged fails)`;
          store.recordFormFail();
          chaosAudio.playVineBoom();
          pickNextCaptchaMode(true);
        } else {
          captchaPassed = true;
          captchaMsg = 'Okay fine, maybe you ARE full of regret & pancakes. ✅';
          chaosAudio.playPop();
        }
      }
      renderCaptcha();
    });
  }

  // Global Space key hold handler when spacebar captcha is visible
  const onKeyDownSpace = (e) => {
    if (!document.body.contains(captchaBox)) {
      window.removeEventListener('keydown', onKeyDownSpace);
      window.removeEventListener('keyup', onKeyUpSpace);
      return;
    }
    if (captchaMode !== 'spacebar' || e.code !== 'Space') return;
    if (document.activeElement?.matches?.('input, textarea')) return;
    e.preventDefault();
    if (!spaceHoldStart) {
      const btn = captchaBox.querySelector('[data-space-btn]');
      btn?.dispatchEvent(new MouseEvent('mousedown'));
    }
  };
  const onKeyUpSpace = (e) => {
    if (captchaMode !== 'spacebar' || e.code !== 'Space') return;
    if (spaceHoldStart) {
      const btn = captchaBox.querySelector('[data-space-btn]');
      btn?.dispatchEvent(new MouseEvent('mouseup'));
    }
  };
  window.addEventListener('keydown', onKeyDownSpace);
  window.addEventListener('keyup', onKeyUpSpace);

  renderCaptcha();

  // --- Wire 9: INVERTED ROBOT SLIDER ---
  const robotSlider = section.querySelector('#rh-robot-slider');
  const robotValEl = section.querySelector('[data-robot-val]');

  robotSlider.addEventListener('input', () => {
    const raw = Number(robotSlider.value);
    robotSliderDisplay = 100 - raw;
    robotSlider.value = String(robotSliderDisplay);
    robotValEl.textContent = `${robotSliderDisplay}%`;
    if (Math.random() < 0.25) store.recordDodge();
  });

  // --- Wire 10: EMOTIONAL VALIDATION & DODGING SUBMIT ---
  const emotionalBtn = section.querySelector('[data-action="validate-emotions"]');
  const emotionalStatus = section.querySelector('[data-emotional-status]');
  const submitBtn = section.querySelector('[data-action="submit-form"]');
  const submitMsg = section.querySelector('[data-msg="submit"]');
  const form = section.querySelector('.impossible-form');

  emotionalBtn.addEventListener('click', () => {
    if (emotionalState === 'checking') return;
    emotionalState = 'checking';
    emotionalBtn.disabled = true;
    let step = 0;
    const tick = () => {
      emotionalMsg = VALIDATION_MESSAGES[step % VALIDATION_MESSAGES.length];
      emotionalStatus.textContent = `⏳ ${emotionalMsg}`;
      step += 1;
      if (step < VALIDATION_MESSAGES.length) {
        setTimeout(tick, 850);
      } else {
        emotionalState = 'validated';
        emotionalBtn.disabled = false;
        emotionalStatus.textContent = '💖 Form emotionally validated (it feels seen)!';
        chaosAudio.playPop();
      }
    };
    tick();
  });

  submitBtn.addEventListener('mouseenter', () => {
    if (
      emotionalState !== 'validated' &&
      !store.state.surrenderMode &&
      !store.state.easyModeActive
    ) {
      submitBtn.style.transform = `translate(${randInt(0, 260)}px, ${randInt(-14, 14)}px)`;
      submitMsg.textContent = 'Button refuses to be clicked until emotionally validated.';
      submitMsg.className = 'field-msg err';
      chaosAudio.playDodge();
      store.recordDodge();
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (store.state.easyModeActive) {
      submitMsg.textContent = `✨ Submitted via EASY MODE! Un-reversed name: "${realName || 'Chef'}", Phone: ${savedPhone}, Age: ${savedAge}, Topping: ${savedTopping}.`;
      submitMsg.className = 'field-msg ok';
      store.unlockRecipeFromForm();
      return;
    }

    if (emotionalState !== 'validated') {
      submitMsg.textContent = 'Emotionally validate the form first bestie!';
      submitMsg.className = 'field-msg err';
      store.recordFormFail();
      return;
    }

    const emailOk = validateEmail();
    const allRulesPass = PASSWORD_RULES.every((r) => r.check(passInput.value));

    if (!emailOk || !allRulesPass || !captchaPassed) {
      submitMsg.textContent = 'L + ratio — check vibes email, all 6 password rules, and CAPTCHA.';
      submitMsg.className = 'field-msg err';
      store.recordFormFail();
      chaosAudio.playVineBoom();
      return;
    }

    submitMsg.textContent = `LEGENDARY! Saved Name="${realName || 'Chef'}" (un-reversed!), Gravity="${gravityCaughtText}", Phone=${savedPhone}, Age=${savedAge}, Topping=${savedTopping}.`;
    submitMsg.className = 'field-msg ok';
    store.unlockRecipeFromForm();
  });

  // React to Easy Mode activation cleanly!
  const unsub = store.subscribe((s, reason) => {
    if (!document.body.contains(section)) {
      unsub();
      return;
    }
    if (reason === 'easyMode' && s.easyModeActive) {
      emotionalState = 'validated';
      captchaPassed = true;
      submitBtn.style.transform = '';
      emotionalStatus.textContent = '✨ Bypassed with your free Easy Mode click!';
      submitMsg.textContent = `Easy Mode unlocked! Your un-reversed name "${realName || 'Chef'}" & phone ${savedPhone} are saved cleanly.`;
      submitMsg.className = 'field-msg ok';
      renderCaptcha();
    }
  });

  return section;
}
