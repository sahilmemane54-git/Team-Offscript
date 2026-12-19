/**
 * audio.js — Smart Meme-Sound System
 *
 * Single module, single entry point: `smartAudio.request(eventName)`.
 * Also exposes legacy method aliases (`playPop`, `playDing`, etc.) routed
 * through `request()` so zero existing components break.
 *
 * CLIPS (drop your MP3s in `assets/sounds/`):
 * - ge-fan.mp3    (1.2s)  — quick tap reaction
 * - fah.mp3       (2.0s)  — fail / dodge
 * - cat-laugh.mp3 (3.6s)  — taunt / reward
 * - hehe-long.mp3 (10.9s) — win / spam only, CAPPED at 2.8s with 450ms fade-out
 *
 * Graceful fallback: if an MP3 file is not yet placed in `assets/sounds/`,
 * the engine synthesizes a distinct WebAudio meme sound of the matching duration
 * so all timing, gap, ducking, and overlap guarantees work identically right away!
 */

const CLIP_META = {
  'ge-fan': { src: './assets/sounds/ge-fan.mp3', durationMs: 1200, maxMs: 1200, fadeMs: 0 },
  fah: { src: './assets/sounds/fah.mp3', durationMs: 2000, maxMs: 2000, fadeMs: 0 },
  'cat-laugh': { src: './assets/sounds/cat-laugh.mp3', durationMs: 3600, maxMs: 3600, fadeMs: 0 },
  hehe: { src: './assets/sounds/hehe-long.mp3', durationMs: 10900, maxMs: 2800, fadeMs: 450 },
};

const EVENT_MAP = {
  tap: ['ge-fan'],
  dodge: ['fah', 'ge-fan'], // alternates strictly
  'do-not-click': ['cat-laugh'],
  'finish-close-call': ['ge-fan', 'fah'],
  'runaway-caught': ['cat-laugh'],
  earthquake: ['fah', 'cat-laugh'],
  idle: ['cat-laugh'],
  win: ['hehe'],
  spam: ['hehe'],
};

const SPAM_WINDOW_MS = 2000; // Short 2s window (never punish normal clicking!)
const FRANTIC_WINDOW_MS = 3000; // 7+ requests in 3s triggers one hehe taunt
const FRANTIC_THRESHOLD = 7;
const FRANTIC_COOLDOWN_MS = 12000;
const BASE_GAP_MS = 650;
const MAX_GAP_MS = 4500;
const IDLE_TAUNT_MS = 9000;

class SmartAudioEngine {
  constructor() {
    this.muted = false; // Unmuted logically, but waits for first user gesture to unlock
    this.unlocked = false;
    this.calmMode = false;
    this.ctx = null;

    // BUG FIX #2: initialize to -Infinity so clicks in first 650ms after load are NEVER dropped!
    this.lastSoundEndedAt = -Infinity;
    this.lastClipPlayed = null;
    this.dodgeTurn = 0;

    this.playing = false;
    this.currentClip = null;
    this.currentAudioEl = null;
    this.currentOscNodes = [];
    this.currentStopTimer = null;
    this.currentFadeTimer = null;
    this.playToken = 0;

    // Short-window tracking
    this.requestTimestamps = [];
    this.lastFranticAt = -Infinity;

    // Stats & live debug panel state
    this.playedCount = 0;
    this.droppedCount = 0;
    this.decisions = []; // Last 6 decisions
    this.listeners = new Set();

    // Idle 9s taunt timer (pauses when hidden / calm / surrendered)
    this.lastActivityAt = Date.now();
    this.idleTauntFiredForPeriod = false;

    // Preloaded HTMLAudioElement cache
    this.audioPool = {};
    this.mp3Available = {};
    this._preloadAll();
    this._bindLifecycle();
  }

  _preloadAll() {
    Object.entries(CLIP_META).forEach(([key, meta]) => {
      const el = new Audio();
      el.preload = 'auto';
      el.src = meta.src;
      this.mp3Available[key] = null; // null = unknown, true = ready, false = missing
      el.addEventListener('canplaythrough', () => {
        this.mp3Available[key] = true;
      });
      el.addEventListener('error', () => {
        this.mp3Available[key] = false;
      });
      this.audioPool[key] = el;
    });
  }

  _bindLifecycle() {
    // Unlock audio cleanly on first pointerdown or keydown
    const unlock = () => {
      if (this.unlocked) return;
      this.unlocked = true;
      this._ensureCtx();
      this._notify();
    };
    window.addEventListener('pointerdown', unlock, { passive: true, capture: true });
    window.addEventListener('keydown', unlock, { passive: true, capture: true });

    // Track activity for the 9s idle taunt
    const markActive = () => {
      this.lastActivityAt = Date.now();
      this.idleTauntFiredForPeriod = false;
    };
    ['pointerdown', 'keydown', 'scroll', 'mousemove', 'touchstart'].forEach((evt) => {
      window.addEventListener(evt, markActive, { passive: true });
    });

    // Pause everything cleanly when tab is hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stopCurrent('tab-hidden');
      }
    });

    // Idle 9s check loop
    setInterval(() => {
      if (document.hidden || this.calmMode || this.muted || !this.unlocked) return;
      if (document.body.dataset.surrender === 'true') return;
      const idleMs = Date.now() - this.lastActivityAt;
      if (idleMs >= IDLE_TAUNT_MS && !this.idleTauntFiredForPeriod) {
        this.idleTauntFiredForPeriod = true;
        this.request('idle');
      }
    }, 1000);
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify() {
    const snap = this.getDebugSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  setCalmMode(flag) {
    this.calmMode = Boolean(flag);
    if (this.calmMode && this.playing && this.currentClip !== 'hehe') {
      this.stopCurrent('calm-mode');
    }
    this._notify();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopCurrent('muted');
    }
    this._notify();
    return !this.muted;
  }

  setEnabled(enabled) {
    this.muted = !enabled;
    if (this.muted) this.stopCurrent('muted');
    this._notify();
    return !this.muted;
  }

  get enabled() {
    return !this.muted;
  }

  toggle() {
    return this.toggleMute();
  }

  /** Rolling spam level from requests in the last 2s minus 1 (clamped 0..8) */
  _getSpamLevel(now) {
    const recent2s = this.requestTimestamps.filter((t) => now - t <= SPAM_WINDOW_MS);
    return Math.min(8, Math.max(0, recent2s.length - 1));
  }

  /** Adaptive gap in ms after last clip ends */
  _getCurrentGapMs(spamLevel) {
    const base = Math.min(MAX_GAP_MS, BASE_GAP_MS * (1 + spamLevel * 0.55));
    return Math.round(this.calmMode ? base * 2 : base);
  }

  _pickClip(eventName) {
    const options = EVENT_MAP[eventName];
    if (!options || options.length === 0) return 'ge-fan';

    // Dodge alternates strictly fah -> ge-fan -> fah -> ge-fan
    if (eventName === 'dodge') {
      const clip = options[this.dodgeTurn % options.length];
      this.dodgeTurn += 1;
      // Guarantee no back-to-back repeat if an alternative exists
      if (clip === this.lastClipPlayed && options.length > 1) {
        return options.find((c) => c !== this.lastClipPlayed) || clip;
      }
      return clip;
    }

    if (options.length === 1) return options[0];
    const nonRepeat = options.filter((c) => c !== this.lastClipPlayed);
    const pool = nonRepeat.length > 0 ? nonRepeat : options;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  _recordDecision(eventName, clip, outcome, reason) {
    this.decisions.unshift({
      time: new Date().toLocaleTimeString().slice(0, 8),
      eventName,
      clip: clip || '-',
      outcome,
      reason,
    });
    if (this.decisions.length > 6) this.decisions.pop();
    this._notify();
  }

  stopCurrent(reason = 'stopped') {
    this.playToken += 1;
    clearTimeout(this.currentStopTimer);
    clearTimeout(this.currentFadeTimer);
    this.currentStopTimer = null;
    this.currentFadeTimer = null;

    if (this.currentAudioEl) {
      try {
        this.currentAudioEl.pause();
        this.currentAudioEl.currentTime = 0;
      } catch {
        // swallow
      }
      this.currentAudioEl = null;
    }

    if (this.currentOscNodes.length > 0) {
      this.currentOscNodes.forEach((n) => {
        try {
          n.stop();
        } catch {
          // already stopped
        }
      });
      this.currentOscNodes = [];
    }

    if (this.playing) {
      this.playing = false;
      this.currentClip = null;
      this.lastSoundEndedAt = performance.now();
    }
    if (reason) this._notify();
  }

  /**
   * SINGLE public audio entry point.
   */
  request(eventName) {
    const nowPerf = performance.now();
    const nowWall = Date.now();

    // Record timestamp for spam & frantic detection (prune > 3s)
    this.requestTimestamps.push(nowWall);
    this.requestTimestamps = this.requestTimestamps.filter((t) => nowWall - t <= FRANTIC_WINDOW_MS);

    const spamLevel = this._getSpamLevel(nowWall);
    const gapMs = this._getCurrentGapMs(spamLevel);

    // Frantic clicking: 7+ requests in 3s triggers one hehe taunt (max once per 12s)
    if (
      eventName !== 'win' &&
      eventName !== 'spam' &&
      this.requestTimestamps.length >= FRANTIC_THRESHOLD &&
      nowWall - this.lastFranticAt >= FRANTIC_COOLDOWN_MS &&
      !this.calmMode &&
      !this.muted &&
      this.unlocked &&
      !document.hidden
    ) {
      this.lastFranticAt = nowWall;
      return this._playClip('spam', 'hehe', spamLevel, gapMs, true);
    }

    // Check gates
    if (document.hidden) {
      this.droppedCount += 1;
      this._recordDecision(eventName, null, 'dropped', 'tab-hidden');
      return false;
    }
    if (this.muted) {
      this.droppedCount += 1;
      this._recordDecision(eventName, null, 'dropped', 'muted');
      return false;
    }
    if (!this.unlocked) {
      this.droppedCount += 1;
      this._recordDecision(eventName, null, 'dropped', 'awaiting-gesture');
      return false;
    }
    // Calm mode ("Stop the chaos") allows ONLY tap and win
    if (this.calmMode && eventName !== 'tap' && eventName !== 'win') {
      this.droppedCount += 1;
      this._recordDecision(eventName, null, 'dropped', 'calm-mode');
      return false;
    }

    const canInterrupt = eventName === 'win' || eventName === 'spam';
    if (this.playing && !canInterrupt) {
      this.droppedCount += 1;
      this._recordDecision(eventName, null, 'dropped', 'voice-busy');
      return false;
    }

    const elapsedSinceEnd = nowPerf - this.lastSoundEndedAt;
    if (!canInterrupt && elapsedSinceEnd < gapMs) {
      const waitLeft = Math.ceil(gapMs - elapsedSinceEnd);
      this.droppedCount += 1;
      this._recordDecision(eventName, null, 'dropped', `gap(${waitLeft}ms)`);
      return false;
    }

    const clip = this._pickClip(eventName);
    return this._playClip(eventName, clip, spamLevel, gapMs, canInterrupt);
  }

  _playClip(eventName, clipKey, spamLevel, gapMs, isInterrupt) {
    const meta = CLIP_META[clipKey];
    if (!meta) return false;

    if (this.playing && isInterrupt) {
      this.stopCurrent('interrupted');
    }

    const token = ++this.playToken;
    this.playing = true;
    this.currentClip = clipKey;
    this.lastClipPlayed = clipKey;
    this.playedCount += 1;

    // Lower volume during spam (minimum 0.5)
    const volume = Math.max(0.5, 1 - spamLevel * 0.065);
    const playDuration = Math.min(meta.durationMs, meta.maxMs);

    this._recordDecision(
      eventName,
      clipKey,
      'played',
      `vol=${volume.toFixed(2)} gap=${gapMs}ms`
    );

    const finish = () => {
      if (token !== this.playToken) return;
      this.stopCurrent('ended');
    };

    // Prefer real MP3 if loaded/available; gracefully fall back to WebAudio synthesis
    const el = this.audioPool[clipKey];
    if (el && this.mp3Available[clipKey] !== false) {
      try {
        el.currentTime = 0;
        el.volume = volume;
        this.currentAudioEl = el;
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            if (token === this.playToken) {
              this.mp3Available[clipKey] = false;
              this.currentAudioEl = null;
              this._playSynthFallback(clipKey, volume, playDuration, meta.fadeMs, token, finish);
            }
          });
        }
        if (meta.fadeMs > 0) {
          const fadeStart = Math.max(0, playDuration - meta.fadeMs);
          this.currentFadeTimer = setTimeout(() => {
            if (token !== this.playToken || !this.currentAudioEl) return;
            const steps = 9;
            let step = 0;
            const stepMs = meta.fadeMs / steps;
            const iv = setInterval(() => {
              step += 1;
              if (token !== this.playToken || !this.currentAudioEl || step >= steps) {
                clearInterval(iv);
                return;
              }
              this.currentAudioEl.volume = Math.max(0, volume * (1 - step / steps));
            }, stepMs);
          }, fadeStart);
        }
        el.onended = finish;
        this.currentStopTimer = setTimeout(finish, playDuration + 40);
        return true;
      } catch {
        this.mp3Available[clipKey] = false;
      }
    }

    this._playSynthFallback(clipKey, volume, playDuration, meta.fadeMs, token, finish);
    return true;
  }

  /** Faithful WebAudio fallback mimicking each meme clip's vibe & duration */
  _playSynthFallback(clipKey, volume, playDuration, fadeMs, token, onDone) {
    const ctx = this._ensureCtx();
    if (!ctx) {
      this.currentStopTimer = setTimeout(onDone, 180);
      return;
    }

    const now = ctx.currentTime;
    const durSec = playDuration / 1000;
    const master = ctx.createGain();
    master.gain.setValueAtTime(volume * 0.22, now);
    if (fadeMs > 0) {
      const fadeStart = now + Math.max(0.05, (playDuration - fadeMs) / 1000);
      master.gain.setValueAtTime(volume * 0.22, fadeStart);
      master.gain.linearRampToValueAtTime(0.0001, now + durSec);
    } else {
      master.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
    }
    master.connect(ctx.destination);

    const oscs = [];
    const scheduleTone = (type, f1, f2, startOffset, length) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, now + startOffset);
      o.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + startOffset + length);
      g.gain.setValueAtTime(0.9, now + startOffset);
      g.gain.exponentialRampToValueAtTime(0.01, now + startOffset + length);
      o.connect(g);
      g.connect(master);
      o.start(now + startOffset);
      o.stop(now + startOffset + length + 0.02);
      oscs.push(o);
    };

    if (clipKey === 'ge-fan') {
      // Quick snappy tap pop/whip
      scheduleTone('triangle', 520, 920, 0, 0.14);
      scheduleTone('sine', 340, 180, 0.12, 0.22);
    } else if (clipKey === 'fah') {
      // Dramatic vine-boom / fail slide
      scheduleTone('sine', 140, 38, 0, 0.55);
      scheduleTone('sawtooth', 260, 110, 0.04, 0.35);
    } else if (clipKey === 'cat-laugh') {
      // Bouncy comedic "ha-ha-ha-ha!" cadence
      [0, 0.2, 0.4, 0.62, 0.84].forEach((offset, i) => {
        scheduleTone('square', 680 + i * 50, 460 + i * 35, offset, 0.14);
      });
    } else {
      // hehe-long (capped 2.8s with 450ms fade): mischievous ascending chuckle arpeggio
      [0, 0.22, 0.44, 0.66, 0.9, 1.15, 1.4, 1.65, 1.9, 2.15].forEach((offset, i) => {
        const base = 360 + (i % 4) * 90;
        scheduleTone('triangle', base, base * 1.25, offset, 0.18);
      });
    }

    this.currentOscNodes = oscs;
    this.currentStopTimer = setTimeout(() => {
      if (token === this.playToken) onDone();
    }, Math.min(playDuration, 2800));
  }

  getDebugSnapshot() {
    const nowWall = Date.now();
    const nowPerf = performance.now();
    const spamLevel = this._getSpamLevel(nowWall);
    const gapMs = this._getCurrentGapMs(spamLevel);
    const nextInMs = this.playing
      ? -1
      : Math.max(0, Math.round(gapMs - (nowPerf - this.lastSoundEndedAt)));
    return {
      unlocked: this.unlocked,
      muted: this.muted,
      calmMode: this.calmMode,
      playing: this.playing,
      currentClip: this.currentClip,
      lastClip: this.lastClipPlayed || 'none',
      spamLevel,
      gapMs,
      nextInMs,
      playedCount: this.playedCount,
      droppedCount: this.droppedCount,
      decisions: [...this.decisions],
      mp3Status: { ...this.mp3Available },
    };
  }

  // Backward-compatible aliases routed through the single request() pipeline
  playDing() { this.request('dodge'); }
  playVineBoom() { this.request('earthquake'); }
  playPop() { this.request('tap'); }
  playDodge() { this.request('dodge'); }
  playGlitch() { this.request('do-not-click'); }
  playCooked() { this.request('win'); }
}

export const smartAudio = new SmartAudioEngine();
export const chaosAudio = smartAudio;
