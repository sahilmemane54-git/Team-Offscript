/**
 * trollData.js — All content, copy, cookie toggles, recipe data, and dark-pattern glossary
 * Keep all humor playful, absurd, and Gen Z coded without targeting any group.
 */

// 47 absurd cookie toggles — all ON by default. Turning 1 off flips 2 others back on.
export const COOKIE_TOGGLES = [
  { name: 'Strictly Necessary Vibes', desc: 'Site crashes emotionally without these.' },
  { name: 'Cookies (the edible kind)', desc: 'Chocolate chip only. Oatmeal raisin blocked.' },
  { name: 'Sell my soul', desc: 'Includes complimentary syrup voucher.' },
  { name: 'Share my screen time with my mom', desc: 'She already suspects.' },
  { name: 'Track my blinking frequency', desc: 'For optimizing pancake glow.' },
  { name: 'Whisper compliments to my toaster', desc: 'Builds appliance self-esteem.' },
  { name: 'Auto-subscribe to 14 brunch newsletters', desc: 'One per mood swing.' },
  { name: 'Aura Point Telemetry', desc: 'Deducts -500 for hovering Reject.' },
  { name: 'Rizz Analytics v4.2', desc: 'Currently reporting: inconclusive.' },
  { name: 'Keyboard Rage Velocity', desc: 'Detects aggressive Backspace energy.' },
  { name: 'Sync fridge emptiness to cloud', desc: 'So we can recommend air.' },
  { name: 'Third-Party Syrup Brokers', desc: 'Maple cartel compliance.' },
  { name: 'Fourth-Party Butter Enthusiasts', desc: 'Salted vs unsalted warfare.' },
  { name: 'Remember my embarrassing 2016 tweets', desc: 'Purely for nostalgia popups.' },
  { name: 'Let the chatbot judge my posture', desc: 'Sit up straight bestie.' },
  { name: 'Allow popups inside popups', desc: 'Recursive monetization.' },
  { name: 'Export my vibes to a spreadsheet', desc: 'Pivot table of chaos.' },
  { name: 'Midnight Snack Forecasting', desc: 'Predicts when you open the fridge twice.' },
  { name: 'Gaslight-Resistant Session Storage', desc: 'Actually it forgets on purpose.' },
  { name: 'Enable Mandatory Scrolling Taxes', desc: '2 upward bounces per 500px.' },
  { name: 'Share Wi-Fi vibe check', desc: 'Blames your router anyway.' },
  { name: 'NPC Behavior Detection', desc: 'Are you really clicking Accept?' },
  { name: 'Personalize Fake Loading Bars', desc: 'Stuck at 99% just for you.' },
  { name: 'Collect unused tabs guilt score', desc: 'We know you have 47 open.' },
  { name: 'Quantum Pancake Entanglement', desc: 'Flips both sides simultaneously.' },
  { name: 'Allow ads to dodge your cursor', desc: 'Actually your button does that.' },
  { name: 'Auto-like hot takes on breakfast', desc: 'Waffles are propaganda.' },
  { name: 'Broadcast my typing speed', desc: 'Especially when erasing names.' },
  { name: 'Store my crush initials (just kidding)', desc: 'This is strictly local theater.' },
  { name: 'Send good morning texts to my microwave', desc: 'It works hard.' },
  { name: 'Archive my failed CAPTCHAs', desc: 'Hall of fame material.' },
  { name: 'Enable Dark Mode White Flash™', desc: 'Clinically approved? No.' },
  { name: 'Sync Spotify sad playlist on batter spill', desc: 'Immediate acoustic guitar.' },
  { name: 'Allow tiny "X" buttons to run cardio', desc: 'They get 10,000 steps daily.' },
  { name: 'Hyper-Local Syrup Radar', desc: 'Hot single pancakes near you.' },
  { name: 'Share grocery list with a pigeon', desc: 'He brings back vibes.' },
  { name: 'Delulu Optimization Layer', desc: 'Assumes these actually take 5 mins.' },
  { name: 'Background RAM Borrowing', desc: 'We downloaded more anyway.' },
  { name: 'Monetize my sigh audio', desc: 'Pure ASMR potential.' },
  { name: 'Remember I said "starting Monday"', desc: 'Every single Sunday.' },
  { name: 'Enable Passive-Aggressive Tooltips', desc: 'Ok reading comprehension.' },
  { name: 'Cross-Kitchen Tracking', desc: 'Knows when you order takeout instead.' },
  { name: 'Save my favorite fake 404 page', desc: 'This page is cooked.' },
  { name: 'Group Chat Consultation API', desc: 'They said "no cap, mid."' },
  { name: 'Experimental Griddle Haptics', desc: 'Vibrates morally.' },
  { name: 'Unnecessary AI Buzzword Cookie', desc: 'Synergistic blockchain flour.' },
  { name: 'Mandatory "Agree to Disagree"', desc: 'You still agreed though.' },
];

export const EXIT_POPUP_LAYERS = [
  {
    badge: 'WAIT! DON’T GO!',
    title: 'Before you bounce, bestie…',
    body: 'Get our EXCLUSIVE "5-Min Pancake Secrets" emailed every 4 minutes forever. Zero chill, maximum spam.',
    yesText: 'YES, I LOVE SPAM 🥞',
    noText: 'No thanks, I hate flavor and joy',
  },
  {
    badge: 'HOLD UP FR?',
    title: 'Are you sure? 😢',
    body: 'Walking away from fluffy carbs right now is kinda crazy work. Think about your aura.',
    yesText: 'FINE, SPAM ME',
    noText: 'Yes, I am emotionally cold',
  },
  {
    badge: 'DOUBLE CHECKING',
    title: 'Really sure?',
    body: '97% of people who clicked that button had mid breakfasts for 7 years. No cap.',
    yesText: 'SAVE MY BREAKFAST',
    noText: 'I enjoy dry toast',
  },
  {
    badge: 'GUILT TRIP LEVEL MAX',
    title: 'Your pancakes will be sad 🥺',
    body: 'Literally one tiny pancake is crying maple tears right now because you refused joy.',
    yesText: 'OKAY FINE I ACCEPT',
    noText: 'Let them cry (still no)',
  },
  {
    badge: 'PLOT TWIST',
    title: 'Okay wait — one MORE thing!',
    body: 'We opened a DIFFERENT popup just to make sure you didn’t misclick the last four times.',
    yesText: 'TAKE MY INBOX',
    noText: 'End my suffering (close)',
  },
];

export const LOADING_MESSAGES = [
  'Sabr rakh bhai, pancakes upload ho rahe hain...',
  'RAM download kar raha hoon, 2 min ruk...',
  'Over-hyped Influencer: Literally OBSESSED with 99%!',
  'Crypto Bro: SyrupCoin dip mein hai, hodl butter...',
  'Sarcastic Uncle: Hamare zamaane mein loading bar nahi tha.',
  'Broke College Student: Mess khana se better hi banega...',
  'CSS se gluten nikal raha hoon...',
  'Group chat se puch raha hoon, seen pe chhoda...',
  'Almost there! (Haan bhai, jhooth hi bol raha hoon)',
  'Thoda paani pee le tab tak...',
];

export const SOCIAL_PROOF_TOASTS = [
  'Sarcastic Uncle: Beta, itna tez scroll karke kya mila?',
  'Over-hyped Influencer: OMG bestie ye pancake LIFE-CHANGING hai!',
  'Broke College Student: Sirf 2 pancake bache hain, roommate ko mat batana!',
  'Crypto Bro: Flipped a pancake, called it decentralized breakfast.',
  'Hostel 4 mein abhi kisi ne CAPTCHA pe haar maan li 💀',
  'FLASH SALE: Free digital chutney agle 00:09s tak!',
  'Sarcastic Uncle: Ye 5 min wali recipe 45 min se khuli hai.',
  'Over-hyped Influencer: Tag someone who burns toast!',
  'Broke College Student: Butter mehenga hai, vibes free hain.',
  'Crypto Bro: Bearish on waffles, bullish on syrup.',
];

export const CHATBOT_REPLIES = [
  'Have you tried clicking harder?',
  'Sarcastic Uncle: Dimaag laga beta, button apne aap nahi datega.',
  'Over-hyped Influencer: Iconic miss! Literally slayed the empty space!',
  'Broke College Student: Bhai mujhe khud recipe nahi mil rahi.',
  'Crypto Bro: Just DCA your clicks bro, WAGMI.',
  'Thoda aaraam se click kar, mouse bhi insaan hai.',
  'Bhai ye mujhse mat puch, main sirf chai peene aaya hoon.',
  'Have you tried turning your expectations off and on again?',
  'Skill issue + cold pancakes, sorry dost.',
  'Group chat ne bola "seen", reply nahi aaya.',
  'Try staring at the screen angrily — kabhi kabhi kaam karta hai.',
  'Calm button upar hai, ro mat, daba de!',
];

export const PASSIVE_AGGRESSIVE_POPUPS = [
  {
    title: 'Delete "buy milk"?',
    body: "Are you SURE you want to delete 'buy milk'? Milk is important. Your bones are literally watching.",
    confirmText: 'Yes, starve my cereal',
    cancelText: 'Keep milk (smart)',
    confirmToast: "Deleted 'buy milk'. Hope you like dry flour.",
    cancelToast: 'Milk saved! Good decision, pookie.',
  },
  {
    title: 'Oh, you’re touching that button?',
    body: 'Are you SURE you want to make this choice? Statistically, 92% of people regret clicking quickly.',
    confirmText: 'Yes, I love chaos',
    cancelText: 'No, I apologize',
    confirmToast: 'Bold energy. Logged emotionally.',
    cancelToast: 'Wise retreat. Aura +5.',
  },
  {
    title: 'Pancake Loyalty Check',
    body: 'Choosing to skip the instructions? Brave move for someone who once burned boiling water.',
    confirmText: 'I know what I’m doing',
    cancelText: 'Fine, I’ll read',
    confirmToast: 'Confidence is high. Accuracy is pending.',
    cancelToast: 'Character development unlocked.',
  },
  {
    title: 'Reminder: Hydration & Bad UX',
    body: 'Confirming this means you accept that butter is technically a food group today.',
    confirmText: 'Confirm butter rights',
    cancelText: 'Cancel (coward)',
    confirmToast: 'Butter officially recognized.',
    cancelToast: 'Butter is disappointed in you.',
  },
  {
    title: 'Final-ish Warning',
    body: 'You clicked something suspiciously confidently. Do you want to double down on that mistake?',
    confirmText: 'Double down',
    cancelText: 'Back away slowly',
    confirmToast: 'Doubled down! Respect the audacity.',
    cancelToast: 'Smart move. Carry on.',
  },
];

export const MOVING_DROPDOWN_OPTIONS = [
  { value: 'maple', label: '🍁 Pure Maple Syrup (Target!)' },
  { value: 'ketchup', label: '🍅 Ketchup (illegal)' },
  { value: 'water', label: '💧 Tap Water' },
  { value: 'mayo', label: '🥚 Mayonnaise (seek help)' },
  { value: 'beans', label: '🫘 Cold Baked Beans' },
  { value: 'vibes', label: '✨ Pure Vibes Only' },
  { value: 'butter', label: '🧈 Suspicious Amount of Butter' },
  { value: 'ice', label: '🧊 Crushed Ice Cubes' },
];

export const REGRET_TILES = [
  { id: 1, icon: '😬', label: '3AM text', isRegret: true },
  { id: 2, icon: '🥞', label: 'pancake', isRegret: false },
  { id: 3, icon: '✂️', label: 'DIY bangs', isRegret: true },
  { id: 4, icon: '🐶', label: 'good boy', isRegret: false },
  { id: 5, icon: '📧', label: 'reply all', isRegret: true },
  { id: 6, icon: '☕', label: 'iced coffee', isRegret: false },
  { id: 7, icon: '💸', label: 'impulsive buy', isRegret: true },
  { id: 8, icon: '🌿', label: 'touch grass', isRegret: false },
  { id: 9, icon: '⏰', label: 'snooze ×9', isRegret: true },
];

export const ABSURD_UNITS = [
  'vibes',
  'a handful',
  'your mom’s estimate',
  'metric aura',
  'big scoops',
  'emotional cups',
  'eyeballed grams',
  '1.5 chaos spoons',
];

export const INGREDIENTS = [
  { amount: '1 ½', stdUnit: 'cups', name: 'all-purpose flour', note: 'sifted if you have main character energy' },
  { amount: '3 ½', stdUnit: 'tsp', name: 'baking powder', note: 'the actual reason these puff up' },
  { amount: '1', stdUnit: 'tbsp', name: 'granulated sugar', note: 'optional if you hate joy' },
  { amount: '¼', stdUnit: 'tsp', name: 'fine salt', note: 'like your attitude on the CAPTCHA' },
  { amount: '1 ¼', stdUnit: 'cups', name: 'milk (or buttermilk)', note: 'room temp, no ice-cold NPC milk' },
  { amount: '1', stdUnit: 'large', name: 'egg', note: 'lightly beaten (gently, bestie)' },
  { amount: '3', stdUnit: 'tbsp', name: 'melted butter', note: 'cooled slightly so it doesn’t scramble the egg' },
  { amount: '1', stdUnit: 'tsp', name: 'vanilla extract', note: 'measure with your heart' },
];

export const RECIPE_STEPS = [
  {
    id: 1,
    title: 'Whisk the dry ingredients',
    text: 'In a large bowl, whisk together flour, baking powder, sugar, and salt. Do not overthink this — it’s literally powder.',
    tip: 'Lumps in flour? Give it two extra whisks and move on.',
  },
  {
    id: 2,
    title: 'Mix the wet squad',
    text: 'Make a well in the center and pour in milk, egg, melted butter, and vanilla extract. Mix gently until just combined.',
    tip: 'A few small lumps are a green flag. Overmixing makes chewy pancakes.',
  },
  {
    id: 3,
    title: 'Rest the batter (tiny nap)',
    text: 'Let the batter sit for 3 minutes while you preheat a non-stick skillet over medium heat. Lightly grease with butter.',
    tip: 'Flick a drop of water onto the pan — if it sizzles and dances, you’re golden.',
  },
  {
    id: 4,
    title: 'Pour & wait for the bubbles',
    text: 'Scoop ¼ cup batter per pancake onto the pan. Cook 1–2 minutes until bubbles pop on top and edges look matte.',
    tip: 'Resist flipping early! Nobody respects a premature flip.',
  },
  {
    id: 5,
    title: 'Flip & serve immediately',
    text: 'Flip once and cook another 60–90 seconds until deeply golden brown. Stack high with butter, maple syrup, and berries.',
    tip: 'The first pancake is always for the cook. It’s tradition.',
  },
];

export const POKEMON_LIST = [
  'pikachu', 'charizard', 'bulbasaur', 'squirtle', 'eevee', 'gengar', 'snorlax',
  'lucario', 'mewtwo', 'mew', 'jigglypuff', 'psyduck', 'ditto', 'gyarados',
  'dragonite', 'charmander', 'mudkip', 'torchic', 'treecko', 'piplup', 'greninja',
  'rayquaza', 'lugia', 'arceus', 'lapras', 'abra', 'alakazam', 'machop', 'onyx',
  'magikarp', 'vulpix', 'growlithe', 'raichu', 'pichu', 'umbreon', 'espeon',
  'sylveon', 'mimikyu', 'rowlet', 'garchomp', 'zoroark', 'buneary', 'badoof',
];

export const PASSWORD_RULES = [
  {
    id: 'len',
    label: 'Rule 1: At least 6 characters (not too deep bro)',
    check: (val) => val.length >= 6,
  },
  {
    id: 'prime',
    label: 'Rule 2: Include a prime number (e.g. 7, 13, 29, 97)',
    check: (val) => {
      const nums = val.match(/\d+/g);
      if (!nums) return false;
      return nums.some((n) => {
        const num = parseInt(n, 10);
        if (num < 2) return false;
        for (let i = 2; i * i <= num; i++) if (num % i === 0) return false;
        return true;
      });
    },
  },
  {
    id: 'initials',
    label: 'Rule 3: Include your crush’s initials in UPPERCASE (two letters, e.g. AB)',
    check: (val) => /[A-Z]{2}/.test(val),
  },
  {
    id: 'pokemon',
    label: 'Rule 4: Include the name of a Pokémon (e.g. pikachu, snorlax, eevee)',
    check: (val) => {
      const lower = val.toLowerCase();
      return POKEMON_LIST.some((p) => lower.includes(p));
    },
  },
  {
    id: 'haiku',
    label: 'Rule 5: Include a mini haiku separated by "/" (3 lines, ~5/7/5 vibe — e.g. "hot pan/fluffy stack today/yum yum")',
    check: (val) => {
      const parts = val.split('/').map((s) => s.trim()).filter(Boolean);
      return parts.length >= 3 && parts.slice(0, 3).every((p) => p.length >= 3);
    },
  },
  {
    id: 'noE',
    label: 'Rule 6: Now remove EVERY letter "e" (uppercase or lowercase). Sorry not sorry 💀',
    check: (val) => !/e/i.test(val),
  },
];

export const NAV_ITEMS = [
  { id: 'recipe', label: 'Pancakes' },
  { id: 'video', label: 'Watch Ad' },
  { id: 'subscribe', label: 'Unlock Recipe' },
  { id: 'tips', label: 'Pro Tips' },
  { id: 'reviews', label: 'Drama' },
];

export const FAKE_PAGES = [
  { title: 'Page -1: Pancake Ki Origin Story', body: 'Jab maida nahi tha, sirf bhook aur umeed thi.' },
  { title: 'Page -2: Syrup Ka Sach', body: 'Crypto Bro: Syrup is basically liquid NFT of maple trees.' },
  { title: 'Page -3: Empty State (Khaali Dabba)', body: 'Yahan kuch nahi hai. Bilkul mahine ke end ke wallet jaisa.' },
  { title: 'Page -4: Infinite Brunch Loop', body: 'Back button aage jaata hai. Career growth vibes.' },
];

export const BEHIND_THE_BUGS = [
  {
    troll: 'Cookie Banner From Hell',
    pattern: 'Dark Pattern: Asymmetric Choice & Roach Motel',
    desc: 'Giant green "Accept All" vs tiny fleeing "Reject", plus 47 pre-checked toggles where disabling one flips two others back on. Reappears every 20 seconds (Nagging).',
  },
  {
    troll: '"Wait! Don’t Go!" Popup',
    pattern: 'Dark Pattern: Confirmshaming & Fake Urgency',
    desc: '6px fleeing close button, 4+ guilt-tripping layers ("Your pancakes will be sad"), and a fake 00:09 countdown timer that always resets.',
  },
  {
    troll: 'Late-Loading Ad Trap',
    pattern: 'Web Vitals Anti-Pattern: Cumulative Layout Shift (CLS)',
    desc: 'A fake ad banner pops in 1.5s after you hover near a key button, shifting the layout downward so users misclick the ad instead.',
  },
  {
    troll: 'Evil Scroll & Sticky Header Flip',
    pattern: 'Scroll Jacking & Viewport Obstruction',
    desc: 'Altered scroll velocity with occasional upward bounces, a sticky header that jumps top/bottom over text, and a mandatory horizontal scroll step.',
  },
  {
    troll: 'Cursor Chaos',
    pattern: 'Motor Disorientation & Feedback Sabotage',
    desc: 'A 150ms lagged pancake/clown cursor offset by 30px, random 🚫 on clickable elements, and rare 3-second inverted cursor visuals.',
  },
  {
    troll: 'The Impossible Form',
    pattern: 'Friction Harvesting & Hostile Validation',
    desc: 'Name wipes after 8 chars, email demands "vibes" + 🥞, serial password rules ending with "no letter e", randomized 1887 year list, rigged shuffling CAPTCHA, and inverted robot slider.',
  },
  {
    troll: 'Fake Progress & System Overlays',
    pattern: 'False Affordance & Scareware Parody',
    desc: 'Progress bar eternally looping 99% → 12%, fake Update Available & Low Battery 3% overlays, and in-page fake notification prompts.',
  },
  {
    troll: 'Mutating Recipe & Fake Video',
    pattern: 'Content Hostility & Deceptive Ad UI',
    desc: 'Units change to "vibes" or "your mom’s estimate", accordions snap shut on mouseleave, steps shuffle on scroll, words swap blur states, and decoy Skip Ad opens more ads.',
  },
  {
    troll: 'Pancake Bot Chatbot',
    pattern: 'Intrusive Support Theater',
    desc: 'Auto-opening floating widget with sarcastic replies, 10s typing indicator ending in "nvm", and respawning bubble with fake unread badge "1".',
  },
  {
    troll: 'Fake Social Proof Toasts',
    pattern: 'Artificial Scarcity & Social Proof Manipulation',
    desc: 'Absurd "Only 2 pancakes left!" and "Sarah from Pune cried" toasts parodying manipulative e-commerce popups.',
  },
  {
    troll: 'Navigation Sabotage',
    pattern: 'Broken Mental Models & Mystery Meat Nav',
    desc: 'Menu reshuffles on hover, "Back" marches forward through lore pages, logo triggers an infinite-loop 404, and dark mode gives a safe single white-flash gag.',
  },
  {
    troll: 'The Rage-O-Meter & Easy Mode',
    pattern: 'Gamified Frustration Feedback',
    desc: 'Counts every misclick, dodge, failed validation, and popup survived up to 100%, offering one free "Easy Mode" click to complete the task plus a shareable "You Are Cooked" certificate.',
  },
  {
    troll: 'Reverse Typing & Gravity Fields',
    pattern: 'Input Inversion & Physics Sabotage',
    desc: 'Prepends every typed character to index 0 (storing the real un-reversed string underneath), while gravity inputs drop keystrokes as falling spans you must catch.',
  },
  {
    troll: 'Slider-Only Input & Moving Dropdown',
    pattern: 'Extreme Control Mismatch',
    desc: 'Replaces phone/age text boxes with 10,000-step wobbling sliders and shuffles <select> options every second.',
  },
  {
    troll: 'Rotating Screen & Opposite Cursor',
    pattern: 'Spatial Disorientation',
    desc: 'Rotates the body via CSS transform driven by mouse velocity (straightening when idle) and mirrors the custom cursor opposite to pointer movement.',
  },
  {
    troll: 'Captcha From Hell & Loading Hell',
    pattern: 'Hostile Verification & Sunk-Cost Progress',
    desc: 'Randomizes absurd CAPTCHAs (regret grid, backwards alphabet, 5s spacebar hold) and loops 99%→12% "Almost there!" a fixed 3 times before finishing.',
  },
];
