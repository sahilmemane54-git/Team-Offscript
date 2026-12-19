/**
 * Fake404Page.js — Funny Hinglish Navigation Sabotage Pages
 * - Logo click opens "Ye page gayab ho gaya" 404 where the decoy button triggers safe shake.
 * - "Back" button walks forward through absurd pancake lore pages.
 */

import { FAKE_PAGES } from '../data/trollData.js';
import { store } from '../state/chaosState.js';
import { smartAudio } from '../utils/audio.js';
import { triggerShake } from './ShakeController.js';

export function createFake404View() {
  const wrap = document.createElement('section');
  wrap.className = 'page-404';
  wrap.innerHTML = `
    <div class="eyebrow" style="background:#f5ff00;color:#000;border:2px solid #000;padding:0.2rem 0.6rem;">
      ERROR 404 • RIZZ NOT FOUND
    </div>
    <h1>404</h1>
    <h2 style="margin:0.5rem 0;">Ye page chutti pe gaya hai 🍳</h2>
    <p style="font-size:0.95rem;">
      Broke College Student: Logo click karke ghar jaana tha? Bhai ye page syllabus ki tarah missing hai.
    </p>
    <div style="display:flex;gap:0.75rem;justify-content:center;flex-wrap:wrap;margin-top:1.25rem;">
      <button type="button" class="btn-primary" data-act="loop-404">Take Me Home (Jhooth)</button>
      <button type="button" class="btn-secondary" data-act="real-escape">Chalo recipe dikhao</button>
    </div>
    <p class="fine-print">Ya Shift + Esc 3 baar dabao for calm Surrender Mode.</p>
  `;

  wrap.querySelector('[data-act="loop-404"]').addEventListener('click', () => {
    store.addRage(6, '404loop');
    smartAudio.request('do-not-click');
    store.toast('Ye button literally 404 pe hi wapas laata hai 💀', 'milestone');
    triggerShake('404');
  });

  wrap.querySelector('[data-act="real-escape"]').addEventListener('click', () => {
    store.setRoute('home');
  });

  return wrap;
}

export function createFakeLoreView(pageIdx) {
  const page = FAKE_PAGES[pageIdx % FAKE_PAGES.length];
  const wrap = document.createElement('section');
  wrap.className = 'page-404';
  wrap.style.boxShadow = '12px 12px 0 #00e5ff';
  wrap.innerHTML = `
    <div class="eyebrow" style="background:#00e5ff;color:#000;border:2px solid #000;padding:0.2rem 0.6rem;">
      TUNE "BACK" DABAYA THA
    </div>
    <h2 style="font-size:2rem;margin:0.75rem 0 0.4rem;">${page.title}</h2>
    <p style="font-size:1rem;margin-bottom:1.25rem;">${page.body}</p>
    <p style="font-size:0.8rem;color:#555;">
      Crypto Bro: Forward hi growth hai bhai. Back jaane wale NGMI.
    </p>
    <button type="button" class="btn-primary" data-act="home">Wapas Pancake Chaos pe chalo</button>
  `;

  wrap.querySelector('[data-act="home"]').addEventListener('click', () => {
    store.setRoute('home');
  });

  return wrap;
}
