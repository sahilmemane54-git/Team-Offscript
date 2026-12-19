# 🥞 RecipeHub — "Easy 5-Min Fluffy Pancakes"
> *Hot single pancakes in your area.*  
> Entry for **Beauty & The Bug** — **Ragebait UI Category**

RecipeHub starts life looking like a warm, editorial, magazine-grade recipe website… and then methodically disintegrates into a neo-brutalist, glitch-neon psychological warfare obstacle course over the first 60 seconds.

---

## 🚀 How to Run

### Option 1: Vite (Node.js)
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (default `http://localhost:5173`).

### Option 2: Zero-Build Static Server (Works 100% Offline!)
Because RecipeHub uses clean vanilla ES modules and zero external CDN dependencies (even the pancake hero art and sound effects are synthesized locally), you can also serve it with Python or VS Code Live Server:
```bash
python -m http.server 8080
```
Then visit `http://localhost:8080`.

---

## 🗂️ Folder Structure

```text
recipehub/
├── index.html                  # App shell & overlay roots
├── package.json                # Vite scripts (npm run dev / build / preview)
├── vite.config.js              # Vite configuration
├── styles.css                  # Editorial -> neo-brutalist + glitch design system
├── README.md                   # You are here
└── src/
    ├── main.js                 # Bootstrap, escalation clock, Shift+Esc x3 hatch
    ├── utils/
    │   ├── audio.js            # Optional WebAudio sound synthesizer (muted by default)
    │   └── dom.js              # Small pure helpers (escapeHtml, shuffle, prime check)
    ├── data/
    │   └── trollData.js        # 47 cookie toggles, copy, recipe, rules, dark patterns
    ├── state/
    │   └── chaosState.js       # Central store: stage, Rage-O-Meter, stats, surrender
    └── components/
        ├── Navbar.js           # Hover-shuffling menu, sticky flipper, fake Back, 404 logo
        ├── CookieBanner.js     # Fleeing Reject, 20s respawn, 47-toggle Hydra modal
        ├── ExitPopup.js        # 6px teleporting X, 5 confirmshaming layers, 00:09 loop
        ├── CustomCursor.js     # 150ms lagged 🥞/🤡 cursor, 🚫 hover, 3s inversion
        ├── EvilScroll.js       # Altered scroll speed + upward micro-bounce
        ├── FakeOverlays.js     # Toast spam, Update/Battery overlays, fake notif div
        ├── FakeVideoPlayer.js  # Forever buffering + decoy "Skip Ad" loop
        ├── ImpossibleForm.js   # Name wipe, vibes+🥞 email, serial rules, CAPTCHA, slider
        ├── RecipeContent.js    # Hero, CLS ad trap, 99%->12% bar, mutating units, blur swap
        ├── PancakeBot.js       # Auto-opening Gen Z bot, 10s "..." -> "nvm", respawn badge
        ├── RageMeter.js        # Corner meter + 100% "You Are Cooked" certificate
        ├── Fake404Page.js      # Infinite loop 404 & "Back goes forward" lore pages
        └── SurrenderMode.js    # Calm recipe escape hatch + "Behind the Bugs" glossary
```

---

## 😈 Escalation Timeline

| Time | Stage | What Happens |
| --- | --- | --- |
| `0–10s` | **Stage 0: Legit** | Looks genuinely clean, calm, and appetizing — builds trust! |
| `10–25s` | **Stage 1: Sus** | Cookie banner slams in, marquee strip rolls, first social proof toast, subtle RGB split, hover-shuffling nav. |
| `25–45s` | **Stage 2: Tweaking** | Full neo-brutalist thick black borders + neon, lagged pancake cursor, sticky header flips top/bottom, exit popup, mutating units, Pancake Bot wakes up, accordions snap shut. |
| `45s+` | **Stage 3: Meltdown** | Full glitch aesthetic, fake Update & Battery 3% overlays, occasional 3s inverted cursor ambush ("Skill issue 💀"), max chaos. |

*(Tip: Hovering "Jump to Recipe", scrolling, or clicking nav items accelerates Stage 1 early so judges never wait.)*

---

## 📋 All Implemented Trolls & Dark Patterns Parodied

1. **Cookie Banner From Hell** — Giant green ACCEPT ALL, tiny low-contrast Reject dodging within 80px, 47 pre-checked toggles where turning 1 off turns 2 others back on, reappears every 20s (*Asymmetric Choice, Roach Motel, Nagging*).
2. **The "Wait! Don't Go!" Popup** — Appears on load/scroll/top-edge, 6px grey teleporting X, 5 guilt-tripping layers ("Your pancakes will be sad"), resetting 00:09 countdown (*Confirmshaming, Fake Urgency*).
3. **Evil Scroll & Late-Loading Ad Trap** — Altered scroll delta with upward bounces, 1.5s delayed ad pushing buttons down before click, flipping top/bottom sticky header, horizontal-scroll-to-continue step (*Scroll Jacking, Cumulative Layout Shift*).
4. **Cursor Chaos** — 150ms lagged 🥞/🤡 cursor offset by 30px, random `🚫` on clickable elements, rare 3s inverted cursor with "Skill issue 💀" toast (*Motor Disorientation*).
5. **The Impossible Form** — Name wipes after 8 chars, email requires `"vibes"` + `🥞`, 6 serial password rules (length → prime number → uppercase crush initials → Pokémon → mini haiku with `/` → **no letter "e"**), random 1887 year dropdown, rigged shuffling pancake CAPTCHA failing first 3 tries, inverted robot slider, dodging submit button until "emotionally validated" (*Friction Harvesting, Hostile Validation*).
6. **Fake Loading & Overlays** — Progress bar eternally looping 99% → 12%, rotating Gen Z messages, fake "Update Available" & "Battery Low 3%" cards (*False Affordance, Scareware Parody*).
7. **Recipe Content Trolls** — Mutating ingredient units (`vibes`, `a handful`, `your mom's estimate`), mouseleave-closing accordions, scroll-shuffling step order, decoy "Skip Ad" video player stuck buffering, drifting text size/spacing, blur-swap words.
8. **Pancake Bot** — Auto-opening floating bot with sarcastic Gen Z replies, 45% chance of 10s typing indicator ending in `"nvm"`, closing spawns an identical bubble with badge `"1"`.
9. **Social Proof & Fake Notif Prompts** — Toast spam ("Sarah from Pune just made this and cried", "Only 2 pancakes left in stock!") and an in-page fake notification permission div.
10. **Navigation Trolls** — Hover-shuffling menu, "Back" goes forward through lore pages, logo leads to infinite-loop 404 ("This page is cooked"), dark mode single safe white-flash gag ("Your eyes needed this").
11. **The Rage-O-Meter** — Live corner meter with milestones (25%, 50%, 75%, 100%) culminating in a full-screen **"YOU ARE COOKED 💀"** certificate with stats and clipboard share.
12. **Optional Chaos Audio** — Muted by default; user-triggered WebAudio error dings, vine-boom thud, dodge boings, and cooked chord.

---

## 🎤 60-Second Demo Script (For Judges!)

Follow this exact order to get the biggest laughs and reactions:

- **0:00–0:08 (The Setup):** Open the site silently. Say: *"We built a clean, modern pancake recipe website."* Let judges appreciate the warm editorial layout & pancakes.
- **0:08–0:16 (The Turn):** Click **"Enable chaos audio"** for comedic sound effects, then hover over **"Jump to Recipe"** for 1.5s — the **late-loading ad** slams in right above it! Watch the **Cookie Banner** arrive simultaneously.
- **0:16–0:26 (Cookie & Popup Comedy):** Try to click the tiny **"reject"** button so it flees across the screen, open **"Manage preferences"** and toggle one OFF to watch two flip back ON. Then flick the cursor to the top edge to trigger **"WAIT! DON'T GO!"** and race the 6px `"X"` while clicking through the guilt-trip layers.
- **0:26–0:36 (Visual & Scroll Meltdown):** Scroll down — watch the **sticky header flip**, steps **reshuffle**, accordions **snap shut** when the mouse leaves, units turn into `"vibes"`, and the **lagged pancake cursor** kick in.
- **0:36–0:48 (The Impossible Form):** Type a 9-letter name (wipes itself!). Type a password to reveal rules one by one (`a13`, `AB`, `pikachu`, `hot pan/fluffy stack/yum`, then hit them with **"remove every letter E"**!). Click the shuffling **Pancake CAPTCHA** and drag the **inverted robot slider**.
- **0:48–0:54 (Peak Chaos):** Click **Dark Mode** for the `"Your eyes needed this"` flash gag, click **Logo** for the looping `"This page is cooked"` 404, and send `"help"` to **Pancake Bot** before closing it to show the respawning `"1"` badge.
- **0:54–1:00 (The Mic Drop):** Press **`Shift + Esc` three times**! The chaos evaporates into calm **Surrender Mode** with the `"You gave up 🏳️"` badge. Click **"View Behind the Bugs"** and say: *"We broke every UX rule on purpose — and here's the exact dark pattern each troll parodies, plus the clean version proving we actually know good UX."*

---

## 🛡️ Safety & Ethics

- Zero `beforeunload` traps or tab locking.
- Zero external redirects, downloads, or real data collection.
- Zero real browser `Notification.requestPermission()` calls.
- No rapid strobing (>3 flashes/sec). Dark mode flash is a single gentle opacity fade.
- Respects `prefers-reduced-motion` by disabling glitch jitter, marquees, spinners, and cursor chaos.
- Hidden Escape Hatch (`Shift + Esc` ×3) always restores the clean recipe instantly.
