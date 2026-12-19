/**
 * chaosState.js — Central reactive state manager for RecipeHub
 *
 * Tracks:
 * - Escalation stage (0: clean 0-10s, 1: sus 10-25s, 2: tweaking 25-45s, 3: meltdown 45s+)
 * - Rage-O-Meter (0..100%), milestones, stats (popupsSurvived, dodges, fails, timeWasted)
 * - Surrender Mode (Shift+Esc x3) & Behind the Bugs panel
 * - Fake navigation route ('home' | '404' | 'fakePage')
 * - Theme ('light' | 'dark') & optional audio state
 */

import { smartAudio } from '../utils/audio.js';
import { clamp } from '../utils/dom.js';

const MILESTONES = [
  { at: 25, msg: '25% — Halki khujli shuru hui 😐' },
  { at: 50, msg: '50% — Bhai BP check kar le 😵‍💫' },
  { at: 75, msg: '75% — Keyboard bhi haath jod raha hai 😭' },
  { at: 100, msg: '100% — FULL COOKED, BHAI 💀' },
];

class ChaosStore {
  constructor() {
    this.listeners = new Set();
    this.toastHandler = null;
    this.startTime = Date.now();
    this.reachedMilestones = new Set();

    this.state = {
      stage: 0, // 0 = calm/legit, 1 = sus, 2 = tweaking, 3 = full ragebait
      chaosForced: false,
      rage: 0,
      misclicks: 0,
      popupsSurvived: 0,
      dodges: 0,
      formFails: 0,
      adsClicked: 0,
      timeWasted: 0,
      cookedShown: false,
      easyModeAvailable: false,
      easyModeActive: false,
      easyModeUsed: false,
      surrenderMode: false,
      behindBugsOpen: false,
      route: 'home', // 'home' | '404' | 'fakePage'
      fakePageIndex: 0,
      theme: 'light',
      calmMode: false, // "Stop the chaos" toggle
      audioEnabled: true, // Smart audio unlocked on first gesture; mute toggle turns off
      formUnlocked: false,
      stickyPos: 'top', // 'top' | 'bottom'
      shiftEscCount: 0,
    };

    // Track Shift+Esc presses inside a 4s rolling window
    this._lastEscTime = 0;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(reason = 'update') {
    document.body.dataset.stage = String(this.state.stage);
    document.body.dataset.theme = this.state.theme;
    document.body.dataset.surrender = String(this.state.surrenderMode);
    document.body.dataset.calm = String(this.state.calmMode);
    this.listeners.forEach((fn) => fn(this.state, reason));
  }

  setToastHandler(fn) {
    this.toastHandler = fn;
  }

  toast(message, variant = 'default') {
    if (this.toastHandler && !this.state.surrenderMode) {
      this.toastHandler(message, variant);
    }
  }

  setStage(stage, force = false) {
    const next = clamp(stage, 0, 3);
    if (next <= this.state.stage && !force) return;
    if (force) this.state.chaosForced = true;
    if (next !== this.state.stage) {
      this.state.stage = next;
      this.notify('stage');
    }
  }

  /** Increment elapsed seconds and automatically escalate chaos over the first minute */
  tickTime() {
    if (this.state.surrenderMode) return;
    this.state.timeWasted = Math.floor((Date.now() - this.startTime) / 1000);
    const t = this.state.timeWasted;
    if (!this.state.chaosForced) {
      if (t >= 45 && this.state.stage < 3) this.setStage(3);
      else if (t >= 25 && this.state.stage < 2) this.setStage(2);
      else if (t >= 10 && this.state.stage < 1) this.setStage(1);
    }
    this.notify('tick');
  }

  /** Add rage score and trigger milestone toasts + 100% Cooked certificate */
  addRage(amount, reason = '') {
    if (this.state.surrenderMode || this.state.cookedShown) return;
    const prev = this.state.rage;
    this.state.rage = clamp(Math.round(prev + amount), 0, 100);

    for (const m of MILESTONES) {
      if (this.state.rage >= m.at && !this.reachedMilestones.has(m.at)) {
        this.reachedMilestones.add(m.at);
        if (m.at === 100) {
          this.state.cookedShown = true;
          if (!this.state.easyModeUsed) {
            this.state.easyModeAvailable = true;
          }
          smartAudio.request('win');
          this.toast('100% — FULL COOKED 💀 (1 Free Easy Mode click unlocked!)', 'cooked');
        } else {
          smartAudio.request('do-not-click');
          this.toast(m.msg, 'milestone');
        }
      }
    }

    this.notify(reason || 'rage');
  }

  recordMisclick() {
    if (this.state.surrenderMode || this.state.easyModeActive) return;
    this.state.misclicks += 1;
    this.addRage(4, 'misclick');
  }

  activateEasyMode() {
    if (this.state.easyModeUsed) return;
    this.state.easyModeUsed = true;
    this.state.easyModeAvailable = false;
    this.state.easyModeActive = true;
    this.state.calmMode = true;
    this.state.cookedShown = false;
    this.state.formUnlocked = true;
    smartAudio.setCalmMode(true);
    // Guarantee html/body NEVER retain transform!
    document.documentElement.style.transform = '';
    document.body.style.transform = '';
    document.body.classList.remove('cursor-chaos-active', 'cursor-inverted');
    this.toast('✨ Easy Mode ON! Saans le le bhai, recipe unlocked.', 'cooked');
    smartAudio.request('win');
    this.notify('easyMode');
  }

  toggleCalmMode() {
    this.state.calmMode = !this.state.calmMode;
    smartAudio.setCalmMode(this.state.calmMode);
    if (this.state.calmMode) {
      document.documentElement.style.transform = '';
      document.body.style.transform = '';
      document.body.classList.remove('cursor-chaos-active', 'cursor-inverted');
      this.toast('🧘 Chaos paused! Ab aaraam se click kar bhai.', 'info');
    } else {
      this.toast('😈 Chaos wapas ON! Kursi ki peti baandh lo.', 'info');
    }
    this.notify('calmMode');
  }

  recordPopupSurvived() {
    this.state.popupsSurvived += 1;
    this.addRage(7, 'popup');
  }

  recordDodge() {
    this.state.dodges += 1;
    this.addRage(3, 'dodge');
  }

  recordFormFail() {
    this.state.formFails += 1;
    this.addRage(5, 'formFail');
  }

  recordAdClick() {
    this.state.adsClicked += 1;
    this.addRage(8, 'adClick');
  }

  closeCookedAndKeepPlaying() {
    // Let judges keep exploring after admiring the certificate
    this.state.cookedShown = false;
    this.state.rage = 92;
    this.notify('cookedClosed');
  }

  toggleAudio() {
    this.state.audioEnabled = smartAudio.toggleMute();
    this.notify('audio');
    if (this.state.audioEnabled) {
      smartAudio.request('tap');
      this.toast('🔊 Sound ON! Meme audio ready hai.', 'info');
    } else {
      this.toast('🔇 Muted. Sukoon mil gaya.', 'info');
    }
  }

  toggleTheme() {
    const next = this.state.theme === 'light' ? 'dark' : 'light';
    this.state.theme = next;
    if (next === 'dark' && !this.state.surrenderMode && !this.state.calmMode) {
      // Single safe white-flash gag (not strobing, ~650ms fade)
      const flash = document.getElementById('flash-overlay');
      if (flash) {
        flash.classList.remove('active');
        void flash.offsetWidth;
        flash.classList.add('active');
        setTimeout(() => flash.classList.remove('active'), 850);
      }
      smartAudio.request('tap');
      this.toast('☀️ Aankhein wake-up call maang rahi thi', 'info');
      this.addRage(6, 'flash');
    }
    this.notify('theme');
  }

  setRoute(route, pageIdx = null) {
    this.state.route = route;
    if (pageIdx !== null) this.state.fakePageIndex = pageIdx;
    this.notify('route');
  }

  flipStickyHeader() {
    if (this.state.surrenderMode || this.state.calmMode || this.state.stage < 2) return;
    this.state.stickyPos = this.state.stickyPos === 'top' ? 'bottom' : 'top';
    this.notify('sticky');
  }

  unlockRecipeFromForm() {
    this.state.formUnlocked = true;
    this.toast('Bhai tune sach mein pass kar diya?! Respect +1000', 'info');
    smartAudio.request('win');
    this.notify('formUnlocked');
  }

  /** Escape Hatch: Shift + Esc three times opens Surrender Mode */
  handleShiftEsc() {
    const now = Date.now();
    if (now - this._lastEscTime > 4000) {
      this.state.shiftEscCount = 0;
    }
    this._lastEscTime = now;
    this.state.shiftEscCount += 1;

    if (this.state.shiftEscCount >= 3) {
      this.state.shiftEscCount = 0;
      this.enterSurrenderMode();
    } else {
      const remaining = 3 - this.state.shiftEscCount;
      this.toast(`Escape hatch: press Shift+Esc ${remaining} more time${remaining > 1 ? 's' : ''}…`, 'info');
    }
    this.notify('esc');
  }

  enterSurrenderMode() {
    this.state.surrenderMode = true;
    this.state.route = 'home';
    document.body.classList.remove('cursor-chaos-active', 'cursor-inverted');
    this.notify('surrender');
  }

  exitSurrenderMode() {
    this.state.surrenderMode = false;
    this.state.behindBugsOpen = false;
    this.startTime = Date.now() - this.state.timeWasted * 1000;
    this.notify('surrender');
  }

  toggleBehindBugs(open = null) {
    this.state.behindBugsOpen = open === null ? !this.state.behindBugsOpen : open;
    this.notify('behindBugs');
  }

  resetAll() {
    this.startTime = Date.now();
    this.reachedMilestones.clear();
    this.state = {
      ...this.state,
      stage: 0,
      chaosForced: false,
      rage: 0,
      misclicks: 0,
      popupsSurvived: 0,
      dodges: 0,
      formFails: 0,
      adsClicked: 0,
      timeWasted: 0,
      cookedShown: false,
      easyModeAvailable: false,
      easyModeActive: false,
      easyModeUsed: false,
      surrenderMode: false,
      behindBugsOpen: false,
      route: 'home',
      fakePageIndex: 0,
      theme: this.state.theme,
      calmMode: false,
      audioEnabled: smartAudio.enabled,
      formUnlocked: false,
      stickyPos: 'top',
      shiftEscCount: 0,
    };
    smartAudio.setCalmMode(false);
    document.documentElement.style.transform = '';
    document.body.style.transform = '';
    this.notify('reset');
  }
}

export const store = new ChaosStore();
