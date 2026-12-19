/**
 * SurrenderMode.js — Clean, Readable Recipe Escape Hatch + "Behind the Bugs"
 *
 * Activated by pressing Shift + Esc three times (or from the 100% Cooked certificate).
 * Proves to judges that the creator genuinely understands clean, accessible UX
 * and intentionally broke every rule for comedy and satire.
 */

import { INGREDIENTS, RECIPE_STEPS, BEHIND_THE_BUGS } from '../data/trollData.js';
import { store } from '../state/chaosState.js';

export function createSurrenderView() {
  const wrap = document.createElement('main');
  wrap.className = 'surrender-wrap';

  function render() {
    const showBugs = store.state.behindBugsOpen;

    wrap.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:0.75rem;">
        <span class="surrender-badge">You gave up 🏳️ • Calm UX Restored</span>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button type="button" class="btn-secondary" style="padding:0.45rem 0.9rem;border-radius:8px;border:1px solid #d6d1c4;" data-act="toggle-bugs">
            ${showBugs ? 'Hide' : 'View'} "Behind the Bugs" (${BEHIND_THE_BUGS.length})
          </button>
          <button type="button" class="btn-primary" style="padding:0.45rem 0.9rem;border-radius:8px;" data-act="return-chaos">
            Return to Chaos
          </button>
          <button type="button" class="btn-secondary" style="padding:0.45rem 0.9rem;border-radius:8px;border:1px solid #d6d1c4;" data-act="reset-all">
            Restart Demo (0s Calm)
          </button>
        </div>
      </div>

      ${
        showBugs
          ? `
        <section class="surrender-card" aria-label="Behind the Bugs dark pattern breakdown">
          <h2 style="font-family:var(--font-serif);margin:0 0 0.35rem;">Behind the Bugs — Dark Pattern Glossary</h2>
          <p style="color:#5c574f;font-size:0.92rem;margin:0;">
            Every troll on RecipeHub intentionally parodies a real-world deceptive UX pattern or anti-pattern:
          </p>
          <div class="bugs-grid">
            ${BEHIND_THE_BUGS.map(
              (b) => `
              <article class="bug-entry">
                <div class="bug-pattern">${b.pattern}</div>
                <strong style="display:block;margin:0.15rem 0;">${b.troll}</strong>
                <p style="margin:0;font-size:0.86rem;color:#4a463f;">${b.desc}</p>
              </article>
            `
            ).join('')}
          </div>
        </section>
      `
          : ''
      }

      <article class="surrender-card">
        <p style="text-transform:uppercase;font-size:0.76rem;font-weight:700;letter-spacing:0.08em;color:#b45309;margin:0 0 0.4rem;">
          Easy Breakfast • Clean Edition
        </p>
        <h1 style="font-family:var(--font-serif);font-size:clamp(2rem,4vw,2.75rem);margin:0 0 0.5rem;line-height:1.12;">
          Easy 5-Min Fluffy Buttermilk Pancakes
        </h1>
        <p style="color:#5c574f;margin:0 0 1.25rem;font-size:1.02rem;">
          No popups. No fleeing buttons. No haiku passwords. Just genuinely great pancakes.
        </p>

        <div style="display:flex;gap:1.5rem;flex-wrap:wrap;border-top:1px solid #ece7db;border-bottom:1px solid #ece7db;padding:0.75rem 0;margin-bottom:1.5rem;font-size:0.9rem;">
          <div><strong>Prep:</strong> 5 minutes</div>
          <div><strong>Cook:</strong> 8 minutes</div>
          <div><strong>Yield:</strong> 12 pancakes</div>
        </div>

        <h2 style="font-family:var(--font-serif);font-size:1.35rem;margin:0 0 0.75rem;">Ingredients</h2>
        <ul style="padding-left:1.25rem;margin:0 0 1.75rem;display:grid;gap:0.45rem;">
          ${INGREDIENTS.map(
            (i) => `<li><strong>${i.amount} ${i.stdUnit}</strong> ${i.name} <span style="color:#6d675c;font-size:0.88rem;">— ${i.note}</span></li>`
          ).join('')}
        </ul>

        <h2 style="font-family:var(--font-serif);font-size:1.35rem;margin:0 0 0.75rem;">Instructions</h2>
        <ol style="padding-left:1.25rem;margin:0;display:grid;gap:0.9rem;">
          ${RECIPE_STEPS.map(
            (s) => `
            <li>
              <strong>${s.title}.</strong> ${s.text}
              <div style="color:#6d675c;font-size:0.85rem;margin-top:0.2rem;"><em>Tip: ${s.tip}</em></div>
            </li>
          `
          ).join('')}
        </ol>
      </article>
    `;

    wrap.querySelector('[data-act="toggle-bugs"]').addEventListener('click', () => {
      store.toggleBehindBugs();
      render();
    });

    wrap.querySelector('[data-act="return-chaos"]').addEventListener('click', () => {
      store.exitSurrenderMode();
    });

    wrap.querySelector('[data-act="reset-all"]').addEventListener('click', () => {
      store.resetAll();
    });
  }

  render();
  return wrap;
}
