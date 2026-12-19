/**
 * RecipeContent.js — Hero, Progress Bar, Ad Trap, Ingredients & Steps
 *
 * Includes:
 * - Gorgeous calm editorial hero (0-10s) with original inline SVG pancakes
 *   that gradually transforms into neo-brutalist glitch art.
 * - Late-loading ad trap (1.5s delay pushing "Jump to Recipe" button down!).
 * - Fake progress bar stuck looping 99% -> 12% with rotating Gen Z messages.
 * - Ingredient units mutating between standard, "vibes", "a handful", "your mom's estimate".
 * - Recipe steps hidden behind accordions that snap closed on mouseleave.
 * - Out-of-order step numbers that reshuffle on scroll.
 * - Horizontal scroll-to-continue trap for a secret pancake step.
 * - Slow text size/spacing drift + blur-until-hover word swap.
 */

import { INGREDIENTS, RECIPE_STEPS, ABSURD_UNITS, LOADING_MESSAGES } from '../data/trollData.js';
import { store } from '../state/chaosState.js';
import { pick, shuffle } from '../utils/dom.js';
import { chaosAudio } from '../utils/audio.js';
import { createFakeVideoSection } from './FakeVideoPlayer.js';
import { createImpossibleFormSection } from './ImpossibleForm.js';
import { createRunawayFinishSection } from './RunawayFinishZone.js';
import { enqueueRoastPopup } from './PassivePopups.js';

function getPancakeSvg() {
  return `
  <svg viewBox="0 0 460 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stack of fluffy golden buttermilk pancakes with dripping maple syrup, melting butter, and blueberries">
    <defs>
      <radialGradient id="plateGrad" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="#ffffff" />
        <stop offset="100%" stop-color="#e9e2d0" />
      </radialGradient>
      <linearGradient id="cakeGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f2b25c" />
        <stop offset="60%" stop-color="#d78730" />
        <stop offset="100%" stop-color="#a85a17" />
      </linearGradient>
      <linearGradient id="syrupGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#9e3d05" />
        <stop offset="100%" stop-color="#5c1f02" />
      </linearGradient>
    </defs>
    <!-- Soft shadow -->
    <ellipse cx="230" cy="306" rx="165" ry="26" fill="rgba(60,30,5,0.16)" />
    <!-- Plate -->
    <ellipse cx="230" cy="285" rx="185" ry="42" fill="url(#plateGrad)" stroke="#d8cdb6" stroke-width="2" />
    <ellipse cx="230" cy="282" rx="140" ry="27" fill="none" stroke="#eee7d8" stroke-width="2" />
    <!-- Pancake stack (bottom to top) -->
    <g>
      <ellipse cx="230" cy="264" rx="126" ry="28" fill="#b4631c" />
      <ellipse cx="230" cy="252" rx="126" ry="28" fill="url(#cakeGrad)" />
      <ellipse cx="228" cy="236" rx="122" ry="27" fill="#b86720" />
      <ellipse cx="228" cy="224" rx="122" ry="27" fill="url(#cakeGrad)" />
      <ellipse cx="232" cy="208" rx="116" ry="25" fill="#ba6922" />
      <ellipse cx="232" cy="196" rx="116" ry="25" fill="url(#cakeGrad)" />
      <ellipse cx="230" cy="180" rx="112" ry="24" fill="#c27127" />
      <ellipse cx="230" cy="168" rx="112" ry="24" fill="#f6c16c" />
    </g>
    <!-- Maple syrup drips -->
    <path d="M138,167 Q185,148 232,150 Q290,146 322,167
      Q324,183 313,189 Q308,214 301,214 Q295,214 294,186
      Q278,191 271,232 Q264,234 261,192
      Q238,196 225,208 Q218,211 214,193
      Q190,196 184,242 Q175,244 173,195
      Q155,194 149,212 Q142,213 138,182 Z"
      fill="url(#syrupGrad)" opacity="0.93" />
    <!-- Butter pat -->
    <g transform="translate(205,134) rotate(-6)">
      <rect x="0" y="10" width="52" height="20" rx="4" fill="#facc15" stroke="#ca8a04" stroke-width="1.5" />
      <polygon points="0,10 14,0 62,0 52,10" fill="#fef08a" stroke="#ca8a04" stroke-width="1.5" />
      <polygon points="52,10 62,0 62,18 52,30" fill="#eab308" stroke="#ca8a04" stroke-width="1.5" />
    </g>
    <!-- Glossy blueberries -->
    <circle cx="174" cy="160" r="10" fill="#2e3678" />
    <circle cx="171" cy="157" r="3" fill="#8fa2f0" opacity="0.8" />
    <circle cx="288" cy="162" r="9.5" fill="#28306d" />
    <circle cx="285" cy="159" r="2.8" fill="#8fa2f0" opacity="0.8" />
    <circle cx="136" cy="272" r="10" fill="#2b3372" />
    <circle cx="133" cy="269" r="3" fill="#8fa2f0" opacity="0.8" />
    <circle cx="332" cy="275" r="9" fill="#2e3678" />
    <!-- Subtle warm steam wisps -->
    <path d="M180,120 Q172,96 184,78 Q194,62 182,42" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.6" />
    <path d="M236,112 Q228,88 240,68 Q250,52 238,34" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.55" />
    <path d="M292,122 Q284,98 296,80 Q306,64 294,46" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.5" />
  </svg>`;
}

export function createRecipeHomeView() {
  const root = document.createElement('div');

  // --- 1. HERO ---
  const hero = document.createElement('section');
  hero.className = 'hero';
  hero.innerHTML = `
    <div>
      <div class="eyebrow">Breakfast Classic • 4.9 ★ (1,248 allegedly real reviews)</div>
      <h1 class="hero-title">
        <span class="glitch" data-text="Easy 5-Min Fluffy Pancakes">Easy 5-Min Fluffy Pancakes</span>
      </h1>
      <p class="hero-sub drifting-copy">
        Itne fluffy <span class="blur-word" data-blur-id="0">buttermilk</span>
        <span class="blur-word" data-blur-id="1">pancakes</span> ki
        <span class="blur-word" data-blur-id="2">roommate</span> bhi bhaag ke aayega.
        Broke College Student certified. Tension mat le, bas try kar.
      </p>
      <div class="recipe-meta">
        <div class="meta-pill"><span>Prep Time</span><strong>5 mins*</strong></div>
        <div class="meta-pill"><span>Cook Time</span><strong>8 mins</strong></div>
        <div class="meta-pill"><span>Servings</span><strong>12 fluffy cakes</strong></div>
        <div class="meta-pill"><span>Difficulty</span><strong>Easy (if you escape)</strong></div>
      </div>

      <!-- Late-loading CLS ad trap slot (pops in 1.5s after hover near button!) -->
      <div class="cls-ad-slot" data-cls-slot>
        <div class="fake-ad-banner" data-cls-ad>
          <div>
            <span class="fake-ad-badge">SPONSORED • DEFINITELY NOT A TRAP</span>
            <div style="font-weight:900;font-size:0.95rem;margin-top:0.2rem;">
              🔥 Single Pancakes 0.4km Away Want to Meet Your Fork
            </div>
          </div>
          <span class="fake-ad-cta">CLAIM SYRUP →</span>
        </div>
      </div>

      <div class="hero-actions" data-hero-actions>
        <button type="button" class="btn-primary" data-act="jump-recipe">Jump to Recipe ↓</button>
        <button type="button" class="btn-secondary" data-act="preview-video">Watch Quick Video</button>
      </div>
    </div>

    <div class="hero-art-wrap">
      <div class="sticker s1">HOT SINGLE PANCAKES 🔥</div>
      <div class="sticker s2">NO CAP 100% REAL</div>
      <div class="sticker s3">AURA +500</div>
      ${getPancakeSvg()}
    </div>
  `;

  // Late-loading ad trap (1.5s delay pushing "Jump to Recipe" right down!)
  const clsSlot = hero.querySelector('[data-cls-slot]');
  const heroActions = hero.querySelector('[data-hero-actions]');
  let adTrapArmed = false;
  let adTrapTimer = null;

  heroActions.addEventListener('mouseenter', () => {
    if (adTrapArmed || store.state.surrenderMode || store.state.calmMode) return;
    if (store.state.stage < 1) {
      // Gently wake chaos if they interact!
      store.setStage(1);
    }
    adTrapArmed = true;
    adTrapTimer = setTimeout(() => {
      if (!store.state.surrenderMode && !store.state.calmMode) {
        clsSlot.classList.add('loaded');
        chaosAudio.playPop();
        store.toast('Classic layout shift trap! Ad beech mein aa gaya 😈', 'info');
      }
    }, 1500);
  });

  hero.querySelector('[data-cls-ad]').addEventListener('click', () => {
    store.recordAdClick();
    store.toast('BOOM! You clicked the late-loading ad! Classic CLS L 💀', 'milestone');
    chaosAudio.playVineBoom();
    clsSlot.classList.remove('loaded');
    setTimeout(() => {
      adTrapArmed = false;
    }, 5000);
  });

  hero.querySelector('[data-act="jump-recipe"]').addEventListener('click', () => {
    store.setStage(Math.max(store.state.stage, 1));
    document.getElementById('section-recipe')?.scrollIntoView({ behavior: 'smooth' });
  });

  hero.querySelector('[data-act="preview-video"]').addEventListener('click', () => {
    store.setStage(Math.max(store.state.stage, 1));
    document.getElementById('section-video')?.scrollIntoView({ behavior: 'smooth' });
  });

  // Hovering a blurred word unblurs it and blurs a DIFFERENT word instead!
  const blurWords = [...hero.querySelectorAll('.blur-word')];
  blurWords.forEach((word, idx) => {
    word.addEventListener('mouseenter', () => {
      if (store.state.stage < 1 || store.state.surrenderMode) return;
      blurWords.forEach((w, j) => {
        w.classList.toggle('is-blurred', j !== idx);
      });
    });
  });

  root.appendChild(hero);

  // --- 1.5 INTERACTIVE COMEDY LAB: Runaway Subscribe + Shrinking Finish + Shake ---
  root.appendChild(createRunawayFinishSection());

  // --- 2. FAKE LOADING HELL (99% -> 12% "Almost there!", ALWAYS finishes after 3 resets!) ---
  const progressBox = document.createElement('div');
  progressBox.className = 'progress-box';
  progressBox.innerHTML = `
    <div class="progress-row">
      <span data-load-msg>Preparing kitchen checklist…</span>
      <span data-load-pct>12%</span>
    </div>
    <div class="progress-track">
      <div class="progress-fill" data-load-fill></div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.45rem;font-size:0.74rem;color:#666;">
      <span data-load-resets>Resets: 0 / 3</span>
      <button type="button" class="sys-btn alt" data-act="replay-load">↻ Replay Loading Hell</button>
    </div>
  `;
  root.appendChild(progressBox);

  let pct = 12;
  let msgIdx = 0;
  let resetCount = 0;
  const MAX_RESETS = 3;
  let loadFinished = false;
  let rewinding = false;
  const loadMsgEl = progressBox.querySelector('[data-load-msg]');
  const loadPctEl = progressBox.querySelector('[data-load-pct]');
  const loadFillEl = progressBox.querySelector('[data-load-fill]');
  const loadResetsEl = progressBox.querySelector('[data-load-resets]');

  progressBox.querySelector('[data-act="replay-load"]').addEventListener('click', () => {
    pct = 12;
    resetCount = 0;
    loadFinished = false;
    rewinding = false;
    loadResetsEl.textContent = `Resets: 0 / ${MAX_RESETS}`;
    loadMsgEl.textContent = 'Here we go again…';
  });

  const progressInterval = setInterval(() => {
    if (!document.body.contains(progressBox)) {
      clearInterval(progressInterval);
      return;
    }
    if (store.state.surrenderMode || loadFinished || rewinding) return;

    if (store.state.stage === 0) {
      pct = Math.min(82, pct + 8);
      loadPctEl.textContent = `${pct}%`;
      loadFillEl.style.width = `${pct}%`;
      return;
    }

    pct += 11;
    if (pct >= 99) {
      if (resetCount < MAX_RESETS) {
        pct = 99;
        rewinding = true;
        loadPctEl.textContent = '99%';
        loadFillEl.style.width = '99%';
        loadMsgEl.textContent = 'Almost there! (lie)';
        setTimeout(() => {
          resetCount += 1;
          pct = 12;
          rewinding = false;
          msgIdx = (msgIdx + 1) % LOADING_MESSAGES.length;
          loadMsgEl.textContent = `Almost there! — ${LOADING_MESSAGES[msgIdx]}`;
          loadPctEl.textContent = '12%';
          loadFillEl.style.width = '12%';
          loadResetsEl.textContent = `Resets: ${resetCount} / ${MAX_RESETS}`;
          chaosAudio.playDing();
        }, 700);
      } else {
        pct = 100;
        loadFinished = true;
        loadPctEl.textContent = '100% ✅';
        loadFillEl.style.width = '100%';
        loadMsgEl.textContent = 'FINALLY loaded! Only took 3 emotional betrayals.';
        loadResetsEl.textContent = `Completed after ${MAX_RESETS} resets!`;
        chaosAudio.playPop();
      }
    } else {
      loadPctEl.textContent = `${pct}%`;
      loadFillEl.style.width = `${pct}%`;
    }
  }, 420);

  // --- 3. INGREDIENTS (Mutating units!) ---
  const ingSection = document.createElement('section');
  ingSection.className = 'card';
  ingSection.id = 'section-recipe';

  let unitsMutated = false;

  function renderIngredients() {
    ingSection.innerHTML = `
      <div class="section-head">
        <h2 class="section-title">Ingredients</h2>
        <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
          <span class="section-kicker">${unitsMutated ? 'Converted to Pure Vibes™' : 'Standard Kitchen Measurements'}</span>
          <button type="button" class="sys-btn alt" data-act="delete-milk">🗑️ Delete "buy milk"</button>
        </div>
      </div>
      <ul class="ingredients-list drifting-copy">
        ${INGREDIENTS.map((ing) => {
          const unit = unitsMutated ? pick(ABSURD_UNITS) : ing.stdUnit;
          return `
            <li class="ingredient-item">
              <input type="checkbox" style="margin-top:4px;accent-color:#ff2e93;" />
              <div>
                <strong>${ing.amount}</strong>
                <span class="unit-tag ${unitsMutated ? 'mutated' : ''}">${unit}</span>
                <strong>${ing.name}</strong>
                <span class="ingredient-note">${ing.note}</span>
              </div>
            </li>
          `;
        }).join('')}
      </ul>
    `;

    ingSection.querySelector('[data-act="delete-milk"]')?.addEventListener('click', () => {
      enqueueRoastPopup({
        title: 'Delete "buy milk"?',
        body: "Are you SURE you want to delete 'buy milk'? Milk is important. Your pancakes are literally begging.",
        confirmText: 'Yes, delete milk',
        cancelText: 'Keep milk (smart)',
        confirmToast: "Deleted 'buy milk'. Enjoy dry sadness.",
        cancelToast: 'Milk saved! Good decision, bestie.',
      });
    });
  }
  renderIngredients();
  root.appendChild(ingSection);

  // Mutate ingredient units periodically in Stage 2+
  const unitInterval = setInterval(() => {
    if (!document.body.contains(ingSection)) {
      clearInterval(unitInterval);
      return;
    }
    if (store.state.stage >= 2 && !store.state.surrenderMode && !store.state.calmMode) {
      unitsMutated = true;
      renderIngredients();
    }
  }, 5500);

  // --- 4. INSTRUCTIONS (Close on mouseleave + scroll reshuffle + horizontal trap!) ---
  const stepsSection = document.createElement('section');
  stepsSection.className = 'card';
  stepsSection.id = 'section-tips';

  let stepOrder = [...RECIPE_STEPS];
  let openStepId = 1;

  function renderSteps() {
    stepsSection.innerHTML = `
      <div class="section-head">
        <h2 class="section-title">Step-by-Step Instructions</h2>
        <span class="section-kicker">${store.state.stage >= 2 ? 'Order: Pure Chaos' : 'Follow carefully'}</span>
      </div>
      <div class="steps-list drifting-copy">
        ${stepOrder
          .map(
            (step, displayIdx) => `
            <article class="step-accordion ${openStepId === step.id ? 'open' : ''}" data-step-id="${step.id}">
              <button type="button" class="step-trigger">
                <span>
                  <span class="step-num">${store.state.stage >= 2 ? displayIdx + 1 : step.id}</span>
                  ${step.title}
                </span>
                <span>${openStepId === step.id ? '−' : '+'}</span>
              </button>
              <div class="step-body">
                <p style="margin:0.2rem 0 0;">${step.text}</p>
                <div class="step-tip">💡 ${step.tip}</div>
              </div>
            </article>
          `
          )
          .join('')}
      </div>

      <div class="hscroll-trap-wrap">
        <div class="hscroll-label">
          <span>Scroll horizontally to continue to Secret Step 6 →</span>
          <span>Good luck 😈</span>
        </div>
        <div class="hscroll-track">
          <div class="hscroll-inner">
            <span>Start scrolling right → → →</span>
            <span>Still going… keep scrolling bestie…</span>
            <span>Almost there (lie)…</span>
            <span>Bro really wants pancakes…</span>
            <span>Okay respect the dedication…</span>
            <div class="hscroll-secret">
              🥞 SECRET STEP 6: Drizzle warm maple syrup, take a pic for your story, eat immediately before it goes cold.
            </div>
          </div>
        </div>
      </div>
    `;

    stepsSection.querySelectorAll('.step-accordion').forEach((acc) => {
      const id = Number(acc.dataset.stepId);
      acc.querySelector('.step-trigger').addEventListener('click', () => {
        openStepId = openStepId === id ? null : id;
        renderSteps();
      });

      // Evil accordion closes itself the moment your mouse leaves!
      acc.addEventListener('mouseleave', () => {
        if (store.state.stage >= 2 && !store.state.surrenderMode && !store.state.calmMode && openStepId === id) {
          openStepId = null;
          chaosAudio.playDodge();
          renderSteps();
        }
      });
    });
  }
  renderSteps();
  root.appendChild(stepsSection);

  // Shuffle step numbers & order occasionally on scroll in Stage 2+
  let lastShuffleScroll = 0;
  const onScrollShuffle = () => {
    if (!document.body.contains(stepsSection)) {
      window.removeEventListener('scroll', onScrollShuffle);
      return;
    }
    if (store.state.stage < 2 || store.state.surrenderMode || store.state.calmMode) return;
    if (Math.abs(window.scrollY - lastShuffleScroll) > 380) {
      lastShuffleScroll = window.scrollY;
      stepOrder = shuffle(stepOrder);
      renderSteps();
    }
  };
  window.addEventListener('scroll', onScrollShuffle, { passive: true });

  // Slow font size/spacing drift in Stage 2+
  const driftInterval = setInterval(() => {
    if (!document.body.contains(root)) {
      clearInterval(driftInterval);
      return;
    }
    if (store.state.stage >= 2 && !store.state.surrenderMode) {
      const sizes = ['0.92rem', '1rem', '1.08rem', '0.96rem'];
      const trackings = ['0px', '0.6px', '-0.2px', '1px'];
      document.documentElement.style.setProperty('--drift-size', pick(sizes));
      document.documentElement.style.setProperty('--drift-tracking', pick(trackings));
    } else {
      document.documentElement.style.setProperty('--drift-size', '1rem');
      document.documentElement.style.setProperty('--drift-tracking', '0px');
    }
  }, 4200);

  // --- 5. FAKE VIDEO PLAYER ---
  root.appendChild(createFakeVideoSection());

  // --- 6. IMPOSSIBLE FORM ---
  root.appendChild(createImpossibleFormSection());

  // --- 7. DRAMA / FAKE REVIEWS ---
  const reviews = document.createElement('section');
  reviews.className = 'card';
  reviews.id = 'section-reviews';
  reviews.innerHTML = `
    <div class="section-head">
      <h2 class="section-title">Totally Verified Reviews</h2>
      <span class="section-kicker">Not written by us (maybe)</span>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.75rem;">
      <div class="ingredient-item" style="display:block;">
        <strong>⭐⭐⭐⭐⭐ Sarah (Pune)</strong>
        <p style="font-size:0.84rem;margin:0.35rem 0 0;">"Tried to reject the cookies, now I'm sweating. Pancakes were fire tho."</p>
      </div>
      <div class="ingredient-item" style="display:block;">
        <strong>⭐☆☆☆☆ Rohan (Hostel 4)</strong>
        <p style="font-size:0.84rem;margin:0.35rem 0 0;">"My password had a haiku AND a Pikachu and it STILL yelled at me. 10/10 art."</p>
      </div>
      <div class="ingredient-item" style="display:block;">
        <strong>⭐⭐⭐⭐⭐ Chef Gordon (Fake)</strong>
        <p style="font-size:0.84rem;margin:0.35rem 0 0;">"Finally, some delicious dark-pattern satire. RAW UX."</p>
      </div>
    </div>
  `;
  root.appendChild(reviews);

  // --- 8. TINY UNREADABLE FINE PRINT + ESCAPE HATCH + AUDIO DEBUG TOGGLE ---
  const finePrint = document.createElement('footer');
  finePrint.className = 'fine-print';
  finePrint.innerHTML = `
    Sarcastic Uncle disclaimer: Zero real data collect hota hai, zero spam bhejte hain. Sab client-side nautanki hai for Beauty &amp; The Bug.
    *5 minute tabhi lagte hain jab gas on karna aata ho.
    <br />
    Judge Escape Hatch: <strong>Shift + Esc</strong> 3 baar dabao for calm <strong>Surrender Mode</strong> + "Behind the Bugs".
    &nbsp;•&nbsp;
    <button type="button" class="debug-link-btn" data-act="open-audio-debug">Audio Debug</button>
  `;
  finePrint.querySelector('[data-act="open-audio-debug"]').addEventListener('click', () => {
    if (typeof window.__toggleAudioDebug === 'function') {
      window.__toggleAudioDebug();
    }
  });
  root.appendChild(finePrint);

  // Trigger blur on initial word once Stage 2 hits
  const unsub = store.subscribe((s, reason) => {
    if (!document.body.contains(root)) {
      unsub();
      clearTimeout(adTrapTimer);
      return;
    }
    if (reason === 'stage' && s.stage === 2 && !s.surrenderMode) {
      if (blurWords[0]) blurWords[0].classList.add('is-blurred');
      unitsMutated = true;
      renderIngredients();
      renderSteps();
    }
  });

  return root;
}
