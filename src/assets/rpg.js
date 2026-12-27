(() => {
  'use strict';

  const root = document.getElementById('rpg-root');
  if (!root) return;

  const BASE = document.body.dataset.base || '/chainsaw-archive';
  const SAVE_KEY = 'chainsaw_rpg_save_v1';
  const KEY_STORE = 'chainsaw_rpg_api_key_v1';
  const PROV_STORE = 'chainsaw_rpg_provider_v1';

  const esc = (s) => String(s || '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number.isFinite(n) ? n : min));
  const url = (p) => `${BASE}${p.startsWith('/') ? p : '/' + p}`;

  const PROVIDERS = {
    gemini: {
      label: 'Google Gemini (AI Studio — Free Tier)',
      defaultModel: 'gemini-3.5-flash-lite',
      placeholder: 'AIzaSy... (from aistudio.google.com)',
      help: 'Free key at aistudio.google.com (no credit card). Free-tier prompts may be used by Google to improve products.',
      models: [
        { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Recommended — Fastest, Free Tier)' },
        { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite (Fast, Low-Cost, Free Tier)' },
        { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Smartest Everyday, 1M)' },
        { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (Strong Story & Lore, 1M)' },
        { id: 'gemini-4-neon', label: 'Gemini 4 Neon (High Quality, 1M)' },
        { id: 'gemini-3.6-flash', label: 'Gemini 3.6 Flash (Legacy Flash, 1M)' }
      ]
    },
    openrouter: {
      label: 'OpenRouter (Free Router & Multi-Model)',
      defaultModel: 'openrouter/free',
      placeholder: 'sk-or-v1-... (from openrouter.ai)',
      help: 'Auto Free picks an available free model. Use a Gemini 1M model for Epic Full-Lore Mode.',
      models: [
        { id: 'openrouter/free', label: 'OpenRouter Auto Free (Recommended — Zero Setup)' },
        { id: 'google/gemini-3.5-flash-lite', label: 'Google: Gemini 3.5 Flash-Lite (1M context)' },
        { id: 'google/gemini-3.1-flash-lite', label: 'Google: Gemini 3.1 Flash-Lite (1M context)' },
        { id: 'google/gemini-3.8-flash', label: 'Google: Gemini 3.8 Flash (1M context)' },
        { id: 'google/gemini-4-hydrogen', label: 'Google: Gemini 4 Hydrogen (1M context)' },
        { id: 'google/gemini-3.1-pro-preview', label: 'Google: Gemini 3.1 Pro Preview (1M context)' }
      ]
    }
  };

  // Compact, spoiler-gated Canon Bible (used every turn in both Smart & Epic modes)
  const CORE_CANON_RULES = [
    'Fear-Power Scaling: Devils bear a concept name; the more humans fear that name, the stronger the devil.',
    'Binding Contracts: Only humans and devils can sign binding contracts. Fulfilling one side forces the other to obey or die. Fiends and devils CANNOT make contracts with each other.',
    'Blood Healing: Devils heal wounds and limbs by drinking blood. Hybrid and fiend blood tastes foul to normal devils.',
    'Fiends: Devils possessing dead human corpses with abnormal head shapes (e.g., Power’s horns). Stronger than humans, weaker than full devils.',
    'Weapon Hybrids: Rare humans whose heart is fused with a devil (Denji/Chainsaw, Katana Man, Reze/Bomb, Quanxi/Crossbow, etc.). Pulling their trigger with blood revives them even from decapitation or bisection.',
    'Reincarnation Cycle: Devils killed on Earth revive in Hell; killed in Hell, they return to Earth without memories of Hell—except Special Division devils remember the roaring sound of Chainsaw’s engine right before dying in Hell.',
    'Gun Devil History (Pre-Story): Nov. 18 (13 yrs prior) killed ~1.2M worldwide in ~5 minutes (548,012 USA, 316,932 China, 155,302 USSR, 57,912 Japan). Its flesh fragments boost devils and pull toward its main body.',
    'Tone: Tatsuki Fujimoto style — raw weird horror colliding with sudden deadpan comedy, awkward silence, poverty/food cravings, and real human grief.'
  ];

  const VOL_CHECKPOINTS = [
    { v: 1, text: 'Vol. 1: Denji fuses with Pochita, kills Zombie/Muscle Devils, joins Makima’s Public Safety Division 4 with Aki & Power (Blood Fiend, cat Meowy).' },
    { v: 2, text: 'Vol. 2: Denji kills Bat; Aki’s Fox Devil ("Kon") eats Leech; Power moves in with Aki; Makima offers any wish to kill Gun Devil; Division 4 enters Morino Hotel (clocks frozen 8:18).' },
    { v: 3, text: 'Vol. 3: Denji fights Eternity Devil 3 days nonstop; party & Himeno pact; coordinated gunmen ambush Tokyo; Katana Man & Akane Sawatari (Snake) attack; Himeno sacrifices entire body to Ghost Devil for Aki.' },
    { v: 4, text: 'Vol. 4: Makima survives Shinkansen ambush & remotely crushes Tokyo gunmen from Kyoto shrine; Arai dies; Divisions 1–3 merge into Div. 4; Kishibe trains Denji & Power; Aki takes Future Devil in right eye (2 yrs left); Div. 4 adds Beam, Violence, Princi & Angel.' },
    { v: 5, text: 'Vol. 5: Aki decapitates Ghost ("Easy revenge!" cigarette); Denji splits Katana Man; Sawatari dies in custody; 6.4 kg Gun flesh pulls; Denji dates Makima at movies & meets Reze in rain (ties to Typhoon).' },
    { v: 6, text: 'Vol. 6: Reze transforms into Bomb hybrid, wrecks Div. 2, summons Typhoon; Aki loses ~2 months saving Angel; Denji beats Reze underwater; Makima & Angel ambush Reze near Café Crossroads.' },
    { v: 7, text: 'Vol. 7: TV exposes Chainsaw Man; Kurose, Tendo & Subaru killed by Three Immortal Brothers (Skin Devil); Kusakabe (Stone), Tamaki & Yoshida guard Denji; Quanxi + 4 fiends & Santa Claus (Doll Devil) attack department store; Kishibe writes "Makima is listening."' },
    { v: 8, text: 'Vol. 8: Master is real Doll Devil; Hell Devil drops store into Hell; Primal Darkness Devil kills Beam, Violence, Kusakabe, Tamaki, Pingtsi & Long; Makima escapes via Princi’s zipper; gasoline-torch Denji beats Santa; Cosmo shatters Santa ("Halloween!"); Makima decapitates Quanxi, Cosmo & Stitched Fiend; Aldo escapes.' },
    { v: 9, text: 'Vol. 9: Kobeni resigns; Hokkaido trip bonds trio; Makima reveals Gun Devil is already defeated/confined (20% USA, 28% USSR, 11% China, 4% other, 37% devil fragments) & guns are secretly human-made; U.S. summons 20% Gun Devil on Sept. 12, 1997 (3:18:21 PM, Nikaho) against Makima (Control Devil); Makima’s 29th death & Aki dies at 3:18:26 PM; Aki possessed as Gun Fiend, slain by Denji amid snowball delusion.' },
    { v: 10, text: 'Vol. 10: Denji turns 17; Makima kills Power ("Bang.") & reveals Denji killed his father in self-defense, breaking Pochita’s contract; Prime Minister contract transfers attacks on Makima to Japanese citizens; Kishibe summons Hell Devil; true 4-armed Hero of Hell erases eaten devils’ names/concepts; Kobeni burger/arcade date; Makima deploys all 7 Div. 5 Weapon Hybrids (incl. Reze & Quanxi) & blasts Chainsaw Man into space.' }
  ];

  const STOP_WORDS = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'you', 'your', 'from', 'into', 'have', 'just',
    'like', 'want', 'wants', 'say', 'says', 'ask', 'asks', 'try', 'tries', 'get', 'gets', 'make',
    'makes', 'look', 'looks', 'take', 'takes', 'give', 'gives', 'keep', 'back', 'out', 'off',
    'over', 'under', 'about', 'after', 'before', 'while', 'when', 'where', 'what', 'who', 'why',
    'how', 'are', 'was', 'were', 'been', 'will', 'would', 'could', 'should', 'can', 'not', 'but',
    'all', 'any', 'some', 'more', 'very', 'too', 'now', 'then', 'here', 'there', 'their', 'them',
    'they', 'his', 'her', 'she', 'him', 'our', 'its', 'one', 'two', 'turn', 'devil', 'devils',
    'chainsaw', 'man', 'human', 'humans', 'public', 'safety', 'contract', 'contracts', 'blood',
    'fight', 'attack', 'run', 'runs', 'walk', 'talk', 'tell', 'stop', 'move', 'pull', 'grab',
    'jump', 'hit', 'kill', 'kills', 'dead', 'die', 'Tokyo', 'tokyo', 'room', 'street', 'door'
  ]);

  const ARCS = {
    vol1: {
      label: 'Vol. 1: Warehouse & Early Division 4',
      maxVol: 2,
      location: 'Rainy Abandoned Warehouse, Tokyo',
      hook: 'Thunder rattles the rusted warehouse roof. Half-eaten yakuza corpses twitch in the dark, a bruised rookie next to you drops his hatchet, and a gravelly voice purrs from inside a hanging meat sack: “Give me three fingers and I’ll let you walk out alive.”',
      devilVoice: '“Three fingers, sweetie… or do you prefer bleeding on the concrete?”',
      devilWant: 'Three fresh human fingers (or a blood sacrifice) before dawn.',
      choices: [
        { tier: 'safe', label: 'Back behind steel crates and size up the room before acting.', cost_hint: 'Buys time; tension rises' },
        { tier: 'risky', label: 'Slide closer through the shadows and slice the meat sack open.', cost_hint: 'Risk injury or ambush' },
        { tier: 'wild', label: 'Laugh in its face and propose an absurd deal while reaching for a weapon.', cost_hint: 'Unpredictable twist' }
      ]
    },
    vol3: {
      label: 'Vol. 3: Morino Hotel (Floor 8 Loop)',
      maxVol: 4,
      location: 'Morino Hotel — Corridor 8 (Clock: 8:18)',
      hook: 'The stairwell spits you straight back onto Floor 8 for the fourth time. Every room clock sits frozen at 8:18, your partner’s pistol just clicked dry, and fleshy walls groan inward demanding: “Hand over a heart, or rot inside my stomach.”',
      devilVoice: '“Fear makes me big! Feed me panic, hunters!”',
      devilWant: 'A human heart surrendered voluntarily inside the loop.',
      choices: [
        { tier: 'safe', label: 'Rummage through abandoned guest luggage for food, batteries, and clues.', cost_hint: 'Keep calm; devil grows slowly' },
        { tier: 'risky', label: 'Carve into the pulsing hallway wall to hunt its hidden core.', cost_hint: 'Bleeding / heavy fight' },
        { tier: 'wild', label: 'Start cracking jokes and mock the devil loudly to starve it of fear.', cost_hint: 'Huge Calm play or backlash' }
      ]
    },
    vol6: {
      label: 'Vol. 6: Typhoon Storm Overpass',
      maxVol: 6,
      location: 'Shattered Shibuya Overpass (Storm)',
      hook: 'Gale-force rain hurls a parked sedan past your ear. Above the wrecked overpass, a hurricane swirls around a giant crying baby-headed devil while a calm stranger in shorts grips the safety pin on her black choker.',
      devilVoice: '“Should I blow you off the bridge—or teach you how bombs sing?”',
      devilWant: 'Your silence, your blood, or an answer on whether you’d run away.',
      choices: [
        { tier: 'safe', label: 'Pull a trapped bystander behind concrete cover and watch her next move.', cost_hint: 'Safer footing; enemy leads' },
        { tier: 'risky', label: 'Rush straight for her choker hand before the pin comes out.', cost_hint: 'Close-range blast risk' },
        { tier: 'wild', label: 'Offer to ditch Public Safety right here if she calls off the storm.', cost_hint: 'Wild social gamble' }
      ]
    },
    vol7: {
      label: 'Vol. 7: International Assassins Lockdown',
      maxVol: 8,
      location: 'Department Store 2nd Floor (Lockdown)',
      hook: 'Live TV just leaked Division 4’s faces globally. Across the food court, three stiff shoppers snap their arms into jagged wooden blades while Captain Kishibe slides a crumpled notepad across your table: “Makima is listening.”',
      devilVoice: '“Good boys and girls… stay still so I can turn you into dolls.”',
      devilWant: 'One physical touch on your skin or clothes.',
      choices: [
        { tier: 'safe', label: 'Grab a heavy metal tray as a shield and read the room carefully.', cost_hint: 'Protects uniform; traps you' },
        { tier: 'risky', label: 'Vault the counter and take down the closest doll before it spreads.', cost_hint: 'Touch hazard' },
        { tier: 'wild', label: 'Pocket Kishibe’s note, grab a fire extinguisher, and make your own exit.', cost_hint: 'Triggers outside ambush' }
      ]
    },
    custom: {
      label: 'Custom Freeform Start (Full Vols. 1–10 World)',
      maxVol: 10,
      location: 'Tokyo Backstreet (Night)',
      hook: 'Neon flickers in a rain puddle. Whatever trouble you walked into tonight, Tokyo’s devils are already listening—and one of them just noticed you.',
      devilVoice: '“Hey. You look broke enough to listen to an offer…”',
      devilWant: 'Something small first. Always small at the start.',
      choices: [
        { tier: 'safe', label: 'Hear it out from arm’s length while keeping your exit clear.', cost_hint: 'Cautious opener' },
        { tier: 'risky', label: 'Call its bluff and demand to see what it’s hiding.', cost_hint: 'Pushes tension up' },
        { tier: 'wild', label: 'Throw out an unhinged counter-offer of your own.', cost_hint: 'Chaos from Turn 1' }
      ]
    }
  };

  const CONTRACTS = {
    fox: 'Fox Devil (“Kon” — costs arm skin/topknot per summon)',
    ghost: 'Ghost Devil (Invisible right arm — already paid right eye)',
    stone: 'Stone Devil (Petrifies foes — requires drawn summoning circle)',
    none: 'No Contract Yet (Free to bargain anytime)'
  };

  const CLASSES = {
    hunter: { label: 'Public Safety Hunter', hp: 80, lifespan: 20.0, calm: 65, debt: 150000 },
    hybrid: { label: 'Weapon Hybrid', hp: 95, lifespan: 18.0, calm: 60, debt: 3500000 },
    fiend: { label: 'Fiend', hp: 90, lifespan: 15.0, calm: 50, debt: 0 },
    rogue: { label: 'Civilian / Rogue', hp: 75, lifespan: 22.0, calm: 60, debt: 400000 }
  };

  let loreIndex = [];
  const loreReady = fetch(url('/search-index.json'))
    .then((r) => r.json())
    .then((d) => { if (Array.isArray(d)) loreIndex = d; })
    .catch(() => {});

  function getStoredKey() {
    try { return sessionStorage.getItem(KEY_STORE) || localStorage.getItem(KEY_STORE) || ''; } catch (_) { return ''; }
  }
  function isKeyRemembered() {
    try { return Boolean(localStorage.getItem(KEY_STORE)); } catch (_) { return false; }
  }
  function saveApiKey(key, remember) {
    try {
      sessionStorage.removeItem(KEY_STORE);
      localStorage.removeItem(KEY_STORE);
      if (!key) return;
      if (remember) localStorage.setItem(KEY_STORE, key);
      else sessionStorage.setItem(KEY_STORE, key);
    } catch (_) {}
  }
  function getProviderPrefs() {
    try { return JSON.parse(localStorage.getItem(PROV_STORE) || '{}'); } catch (_) { return {}; }
  }
  function saveProviderPrefs(prefs) {
    try { localStorage.setItem(PROV_STORE, JSON.stringify(prefs)); } catch (_) {}
  }
  function loadGame() {
    try { const raw = localStorage.getItem(SAVE_KEY); return raw ? JSON.parse(raw) : null; } catch (_) { return null; }
  }
  function saveGame(g) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(g)); } catch (_) {}
  }

  function modelOptionsHtml(providerKey, selectedModel) {
    const p = PROVIDERS[providerKey] || PROVIDERS.gemini;
    const target = selectedModel || p.defaultModel;
    const isPreset = p.models.some((m) => m.id === target);
    return [
      ...p.models.map((m) => `<option value="${esc(m.id)}"${m.id === target ? ' selected' : ''}>${esc(m.label)}</option>`),
      `<option value="__custom__"${!isPreset ? ' selected' : ''}>Custom Model ID (Type manually)</option>`
    ].join('');
  }

  function wireModelPicker(provSelId, modelSelId, customWrapId, customInpId, keyInpId, helpId) {
    const provSel = document.getElementById(provSelId);
    const modSel = document.getElementById(modelSelId);
    const customWrap = document.getElementById(customWrapId);
    const customInp = document.getElementById(customInpId);
    const keyInp = document.getElementById(keyInpId);
    const helpEl = helpId ? document.getElementById(helpId) : null;

    const syncCustomVisibility = () => {
      customWrap.hidden = modSel.value !== '__custom__';
    };

    provSel.addEventListener('change', () => {
      const p = PROVIDERS[provSel.value] || PROVIDERS.gemini;
      modSel.innerHTML = modelOptionsHtml(provSel.value, p.defaultModel);
      customInp.value = '';
      if (keyInp) keyInp.placeholder = p.placeholder;
      if (helpEl) helpEl.textContent = p.help;
      syncCustomVisibility();
    });

    modSel.addEventListener('change', () => {
      syncCustomVisibility();
      if (modSel.value === '__custom__') customInp.focus();
    });

    syncCustomVisibility();

    return () => {
      const p = PROVIDERS[provSel.value] || PROVIDERS.gemini;
      if (modSel.value === '__custom__') {
        return customInp.value.trim() || p.defaultModel;
      }
      return modSel.value || p.defaultModel;
    };
  }

  let game = loadGame();
  let busy = false;
  let showLedger = false;
  let showSettings = false;

  function createSession({ name, role, weapon, contractKey, arcKey, customPrompt, diceEnabled, epicMode }) {
    const cls = CLASSES[role] || CLASSES.hunter;
    const arc = ARCS[arcKey] || ARCS.vol1;
    const contracts = [];
    if ((role === 'hunter' || role === 'rogue') && contractKey !== 'none') contracts.push(CONTRACTS[contractKey]);
    if (role === 'hybrid') contracts.push(`${weapon || 'Blade'} Heart Hybrid (Trigger + blood heals)`);
    if (role === 'fiend') contracts.push(`${weapon || 'Blood'} Fiend Body (Cannot sign devil contracts)`);

    const customNote = (customPrompt || '').trim().slice(0, 320);
    const introText = customNote
      ? `${customNote}\n\n${arcKey === 'custom' ? 'The air smells faintly of iron and rain. Someone—or something—watches how you play your very first move.' : arc.hook}`
      : arc.hook;

    const flags = [];
    if (customNote) flags.push(`Origin: ${customNote}`);
    if (role === 'fiend') flags.push('Fiend physiology — cannot sign contracts with other devils.');
    if (role === 'rogue') flags.push('Unregistered civilian/rogue — outside Public Safety protection.');

    return {
      id: Date.now(),
      name: (name || 'Ren').trim().slice(0, 28),
      role,
      roleLabel: cls.label,
      weapon: (weapon || 'Katana').trim().slice(0, 32),
      arcKey,
      arcLabel: arc.label,
      arcMaxVol: arc.maxVol,
      diceEnabled: Boolean(diceEnabled),
      epicMode: Boolean(epicMode),
      turn: 1,
      hp: cls.hp,
      maxHp: 100,
      lifespan: cls.lifespan,
      calm: cls.calm,
      debt: cls.debt,
      location: arc.location,
      contracts,
      memoriesLost: [],
      memoryFlags: flags,
      npcMoods: {},
      lastChallenges: [],
      storySummary: `Turn 1: ${name || 'Ren'} (${cls.label}) began in ${arc.location}.${customNote ? ` Concept: ${customNote}` : ''}`,
      choices: arc.choices,
      log: [
        {
          kind: 'gm',
          turn: 1,
          text: introText,
          devilVoice: arcKey === 'custom' && customNote ? '' : arc.devilVoice,
          devilWant: arcKey === 'custom' && customNote ? '' : arc.devilWant,
          roll: null,
          priceNote: ''
        }
      ],
      gameOver: false
    };
  }

  // ---------- Smart Optional Dice ----------
  function maybeRollDice(tier, actionText, g) {
    if (!g.diceEnabled) return null;
    if (tier === 'safe') return null;
    const low = String(actionText || '').toLowerCase();
    const calmAction = /^(talk|ask|say|speak|look|check|eat|drink|walk|sit|wait|listen|smile|joke|hug|pet)\b/.test(low) && tier === 'free';
    if (calmAction) return null;

    const dc = tier === 'wild' ? 15 : (tier === 'risky' ? 12 : 11);
    let mod = 0;
    if (g.calm >= 70) mod += 1;
    if (g.hp <= 25) mod -= 2;
    if (g.role === 'hybrid' && tier === 'wild') mod += 1;
    const raw = Math.floor(Math.random() * 20) + 1;
    const total = raw + mod;
    let verdict = 'SUCCESS WITH A COST';
    if (raw === 1 || total <= dc - 5) verdict = 'BRUTAL DISASTER';
    else if (total < dc) verdict = 'COMPLICATION';
    else if (raw === 20) verdict = 'UNHINGED CRITICAL';
    else if (total >= dc + 4) verdict = 'CLEAN SUCCESS';
    return { raw, mod, total, dc, tier, verdict };
  }

  // ---------- Canon Grounding (Spoiler-Safe Smart Lookup + Optional Epic Full-Lore) ----------
  function isEntrySafeForVol(item, maxVol) {
    if ((item.vol || 99) > maxVol) return false;
    // Character cards carry Vol. 10 CHAR_UPDATES even when tagged vol: 1 — only allow them at maxVol >= 10!
    if (maxVol < 10 && item.kind === 'Character') return false;
    if (maxVol < 10 && (item.kind === 'FAQ' || item.kind === 'Guide')) return false;
    return true;
  }

  function searchCanonSnippets(query, maxVol) {
    if (!loreIndex.length) return [];
    const rawWords = String(query || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    const words = Array.from(new Set(rawWords.filter((w) => !STOP_WORDS.has(w))));
    const searchTerms = words.length ? words : rawWords;
    if (!searchTerms.length) return [];

    const scored = [];
    for (const item of loreIndex) {
      if (!isEntrySafeForVol(item, maxVol)) continue;
      const titleLow = String(item.title || '').toLowerCase();
      const hay = `${titleLow} ${String(item.meta || '').toLowerCase()} ${String(item.text || '').toLowerCase()}`;
      let score = 0;
      for (const w of searchTerms) {
        if (hay.includes(w)) {
          score += (titleLow.includes(w) ? 4 : 1);
          if (item.kind === 'Lore') score += 1;
        }
      }
      if (score > 0) scored.push({ score, item });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 5).map((s) => `[${s.item.meta}] ${s.item.title}: ${String(s.item.text || '').slice(0, 450)}`);
  }

  function buildFullLoreContext(maxVol) {
    if (!loreIndex.length) return [];
    const MAX_CHARS = 260000; // ~65k tokens safely under Gemini 1M & 128k caps
    const out = [];
    let used = 0;
    for (const item of loreIndex) {
      if (!isEntrySafeForVol(item, maxVol)) continue;
      if (item.kind === 'FAQ') continue;
      const line = `[${item.meta}] ${item.title}: ${String(item.text || '').slice(0, 1200)}`;
      if (used + line.length > MAX_CHARS) break;
      out.push(line);
      used += line.length + 1;
    }
    return out;
  }

  // ---------- Preview Demo Mode (clearly labeled when no API key is set) ----------
  function runOfflineTurn(g, actionText, roll) {
    const t = g.turn + 1;
    const win = !roll || roll.verdict.includes('SUCCESS') || roll.verdict.includes('CRITICAL');
    let narrative = '';
    let devilVoice = '';
    let devilWant = '';
    let deltas = { hp: 0, calm: 0, lifespan: 0, debt: 0 };
    const flag = `Turn ${t}: "${actionText.slice(0, 55)}"`;

    if (!roll) {
      narrative = `You go with "${actionText}". For half a beat, Tokyo actually slows down—Power loudly complains about vegetables from down the hall while rain taps against cracked glass.\n\nThen the floorboards creak. Something small with too many eyes peers around the doorway, curious about what you’ll offer next.\n\n(Preview Demo reply — add a free Gemini or OpenRouter key in 🔑 Settings to unlock real archive-grounded AI narration.)`;
      deltas = { hp: 0, calm: 5, lifespan: 0, debt: 0 };
      devilVoice = '“You’re weirdly calm… got anything sweet in your pockets?”';
      devilWant = 'Information, a cigarette, or a drop of blood.';
    } else if (win) {
      narrative = `You commit hard to "${actionText}" and pull it off cleanly! Blood and sparks cut across the room while a bystander stares with their jaw on the floor.\n\nEven so, victory leaves a lingering hook: a torn Public Safety badge lies smoking on the floor beside a ringing payphone.\n\n(Preview Demo reply — add a free Gemini or OpenRouter key in 🔑 Settings for live AI!)`;
      deltas = { hp: -8, calm: 8, lifespan: -0.2, debt: -25000 };
    } else {
      narrative = `"${actionText}" goes delightfully sideways! You crash straight through a stack of crates as a grinning devil catches your collar mid-fall and leans in close.\n\n“Good try,” it chuckles, tapping your forehead with one cold claw.\n\n(Preview Demo reply — add a free Gemini or OpenRouter key in 🔑 Settings for live AI!)`;
      deltas = { hp: -18, calm: -6, lifespan: -0.4, debt: 60000 };
      devilVoice = '“I’ll pull you out of this mess—just owe me one tiny favor later.”';
      devilWant = 'One unspoken favor to be collected whenever it wants.';
    }

    return {
      narrative,
      devil_voice: devilVoice,
      devil_want: devilWant,
      challenge_type: roll ? 'action' : 'story',
      location: g.location,
      deltas,
      memory_lost: '',
      new_contract: '',
      consequence_flag: flag,
      npc_shift: '',
      summary_add: `Turn ${t}: ${actionText.slice(0, 60)}.`,
      choices: [
        { tier: 'safe', label: 'Keep talking, observe carefully, or take a breather.', cost_hint: 'No dice roll; pure story' },
        { tier: 'risky', label: 'Push your advantage before the devil changes its mind.', cost_hint: 'Dramatic roll / real stakes' },
        { tier: 'wild', label: 'Flip the table completely with a crazy Chainsaw-style play.', cost_hint: 'High stakes / big shift' }
      ],
      offline: true
    };
  }

  // ---------- Prompt Builder (Canon Bible + Anti-Hallucination + Spoiler Wall) ----------
  function buildGmPrompt(g, actionText, roll, canonSnippets) {
    const recent = g.log.slice(-6).map((m) => (m.kind === 'player' ? `PLAYER: ${m.text}` : `GM: ${m.text}`)).join('\n');
    const npcs = Object.entries(g.npcMoods || {});
    const safeCheckpoints = VOL_CHECKPOINTS.filter((c) => c.v <= g.arcMaxVol).map((c) => `- ${c.text}`).join('\n');
    const gentleTwist = g.turn >= 3 && g.turn % 4 === 0 && g.memoryFlags.length
      ? `- Optional story nudge: echo or twist an earlier thread (${g.memoryFlags[g.memoryFlags.length - 1]}) if it fits naturally.`
      : '';

    const system = `You are the Game Master for an open-ended, player-driven Chainsaw Man RPG (Fujimoto tone: visceral weird horror mixed with sudden deadpan comedy and real emotion).

CORE CANON LAWS (always obey):
${CORE_CANON_RULES.map((r) => `- ${r}`).join('\n')}

CANON TIMELINE ALLOWED (Vol. 1 through Vol. ${g.arcMaxVol} ONLY):
${safeCheckpoints}

STRICT ACCURACY & SPOILER WALL:
- NEVER spoil, foreshadow, or reference canon events past Volume ${g.arcMaxVol} (even if you know them from outside training!).
- Do NOT invent fake manga trivia, fake canon contract prices, or Part 2 characters/events. If a specific canon detail isn't in the Canon Timeline or Archive Reference below, keep it ambiguous OR invent an clearly original minor devil/NPC instead of claiming it is canon.
- Follow the player's lead! Fighting, comedy, romance, running a shop, betraying Public Safety, or befriending weird devils are all valid.
- Give devils distinct voices and strange desires. Keep pacing fresh.
${gentleTwist}

Respond ONLY with valid JSON:
{"narrative":"2-3 vivid paragraphs ending on an open moment or hook","devil_voice":"quote if a devil speaks, else empty","devil_want":"what it wants if bargaining, else empty","challenge_type":"story|combat|bargain|mystery|comedy|horror","location":"current location","deltas":{"hp":0,"calm":0,"lifespan":0,"debt":0},"memory_lost":"optional or empty","new_contract":"optional or empty","consequence_flag":"short 1-line thing the world remembers later, or empty","npc_shift":"optional e.g. 'Kobeni: +1' or 'Coffee Devil: +2'","summary_add":"1 short sentence","choices":[{"tier":"safe","label":"cautious or social option","cost_hint":"..."},{"tier":"risky","label":"bold option","cost_hint":"..."},{"tier":"wild","label":"weird/unhinged option","cost_hint":"..."}]}`;

    const rollLine = roll
      ? `DICE ROLL (honor naturally): d20=${roll.raw} + mod(${roll.mod}) = ${roll.total} vs DC ${roll.dc} (${roll.tier.toUpperCase()}) => ${roll.verdict}`
      : `NO DICE ROLL NEEDED: Narrate freely using common sense, character skills, and tone.`;

    const loreHeader = g.epicMode
      ? `FULL ARCHIVE LORE (EPIC MODE — ${canonSnippets.length} entries up to Vol. ${g.arcMaxVol}):`
      : `ARCHIVE REFERENCE SNIPPETS (matching this turn, up to Vol. ${g.arcMaxVol}):`;

    const user = `CHARACTER & WORLD STATE:
Name: ${g.name} | Role: ${g.roleLabel} | Weapon/Form: ${g.weapon} | Turn: ${g.turn + 1}
HP/Blood: ${g.hp}/100 | Calm: ${g.calm}/100 | Lifespan: ${g.lifespan.toFixed(1)} yrs | Debt: ¥${g.debt}
Location: ${g.location}
Contracts: ${g.contracts.join('; ') || 'None'}
Memories Lost: ${g.memoriesLost.join('; ') || 'None'}
NPC Relationships: ${npcs.length ? npcs.map(([k, v]) => `${k}: ${v >= 0 ? '+' : ''}${v}`).join(', ') : 'None yet'}
Memory Flags: ${g.memoryFlags.slice(-10).join(' | ') || 'Fresh start'}
Story So Far: ${g.storySummary}
${canonSnippets.length ? `\n${loreHeader}\n${canonSnippets.join('\n')}` : ''}

RECENT TURNS:
${recent}

PLAYER ACTION: "${actionText}"
${rollLine}`;

    return { system, user };
  }

  function parseDonkeyProofJson(rawText, g) {
    let txt = String(rawText || '').trim();
    txt = txt.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    const first = txt.indexOf('{');
    const last = txt.lastIndexOf('}');
    let obj = null;
    if (first >= 0 && last > first) {
      try { obj = JSON.parse(txt.slice(first, last + 1)); } catch (_) {}
    }
    if (!obj || typeof obj !== 'object') {
      return {
        narrative: txt || 'The rain pauses for half a second as something shifts across the street.',
        devil_voice: '',
        devil_want: '',
        challenge_type: 'story',
        location: g.location,
        deltas: { hp: 0, calm: 0, lifespan: 0, debt: 0 },
        memory_lost: '',
        new_contract: '',
        consequence_flag: '',
        npc_shift: '',
        summary_add: `Turn ${g.turn + 1}: Story continued freely.`,
        choices: [
          { tier: 'safe', label: 'Keep talking or look closer before making a move.', cost_hint: 'Low risk' },
          { tier: 'risky', label: 'Push forward and test your luck directly.', cost_hint: 'Real stakes' },
          { tier: 'wild', label: 'Do something completely unexpected.', cost_hint: 'High chaos' }
        ]
      };
    }
    const ch = Array.isArray(obj.choices) && obj.choices.length >= 3 ? obj.choices.slice(0, 3) : null;
    const tiers = ['safe', 'risky', 'wild'];
    obj.choices = tiers.map((t, i) => ({
      tier: t,
      label: (ch && ch[i] && ch[i].label) ? String(ch[i].label).slice(0, 150) : `Try a ${t} move.`,
      cost_hint: (ch && ch[i] && ch[i].cost_hint) ? String(ch[i].cost_hint).slice(0, 60) : ''
    }));
    return obj;
  }

  async function callAiProvider(provider, model, apiKey, prompt) {
    if (provider === 'gemini') {
      const m = encodeURIComponent(model || PROVIDERS.gemini.defaultModel);
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: prompt.system }] },
          contents: [{ role: 'user', parts: [{ text: prompt.user }] }],
          generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 1000 }
        })
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data?.error?.message || `Gemini HTTP ${res.status}`;
        if (res.status === 429) {
          throw new Error(`${msg} — Rate limit hit! Turn off Epic Full-Lore Mode or switch to Gemini 3.5 Flash-Lite / 3.1 Flash-Lite in Settings.`);
        }
        throw new Error(msg);
      }
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }

    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': location.origin + BASE,
        'X-Title': 'Chainsaw Archive RPG'
      },
      body: JSON.stringify({
        model: model || PROVIDERS.openrouter.defaultModel,
        messages: [
          { role: 'system', content: prompt.system },
          { role: 'user', content: prompt.user }
        ],
        max_tokens: 1000,
        temperature: 0.9
      })
    });
    const data = await res.json();
    if (!res.ok) {
      const msg = data?.error?.message || `OpenRouter HTTP ${res.status}`;
      if (res.status === 429) {
        throw new Error(`${msg} — Rate limit hit! Turn off Epic Full-Lore Mode or pick OpenRouter Auto Free / a Gemini Flash-Lite model.`);
      }
      throw new Error(msg);
    }
    return data?.choices?.[0]?.message?.content || '';
  }

  function applyTurnToGame(g, actionText, roll, rawOut) {
    const out = parseDonkeyProofJson(rawOut, g);
    const d = out.deltas || {};
    const hpD = clamp(Number(d.hp) || 0, -50, 50);
    const calmD = clamp(Number(d.calm) || 0, -40, 40);
    const lifeD = clamp(Number(d.lifespan) || 0, -8, 1);
    const debtD = clamp(Number(d.debt) || 0, -1000000, 3000000);

    g.turn += 1;
    g.hp = clamp(g.hp + hpD, 0, g.maxHp);
    g.calm = clamp(g.calm + calmD, 0, 100);
    g.lifespan = Math.max(0, Number((g.lifespan + lifeD).toFixed(1)));
    g.debt = Math.max(0, g.debt + debtD);
    if (out.location) g.location = String(out.location).slice(0, 70);

    const priceParts = [];
    if (hpD) priceParts.push(`HP ${hpD > 0 ? '+' : ''}${hpD}`);
    if (calmD) priceParts.push(`Calm ${calmD > 0 ? '+' : ''}${calmD}`);
    if (lifeD) priceParts.push(`Lifespan ${lifeD > 0 ? '+' : ''}${lifeD} yrs`);
    if (debtD) priceParts.push(`Debt ${debtD > 0 ? '+' : ''}¥${debtD.toLocaleString()}`);

    if (out.memory_lost && String(out.memory_lost).trim()) {
      const mem = String(out.memory_lost).trim().slice(0, 110);
      g.memoriesLost.push(mem);
      priceParts.push(`Memory lost: ${mem}`);
    }
    if (out.new_contract && String(out.new_contract).trim()) {
      if (g.role === 'fiend') {
        priceParts.push('Contract failed (Fiends cannot sign contracts)');
      } else {
        const nc = String(out.new_contract).trim().slice(0, 100);
        if (!g.contracts.includes(nc)) g.contracts.push(nc);
        priceParts.push(`New Contract: ${nc}`);
      }
    }
    if (out.consequence_flag && String(out.consequence_flag).trim()) {
      g.memoryFlags.push(String(out.consequence_flag).trim().slice(0, 130));
      if (g.memoryFlags.length > 12) g.memoryFlags = g.memoryFlags.slice(-12);
    }
    if (out.npc_shift && String(out.npc_shift).trim()) {
      const m = String(out.npc_shift).match(/^([^:]{1,30}):\s*([+-]?\d+)/);
      if (m) {
        const npcName = m[1].trim();
        g.npcMoods[npcName] = clamp((g.npcMoods[npcName] || 0) + parseInt(m[2], 10), -5, 5);
        const keys = Object.keys(g.npcMoods);
        if (keys.length > 12) delete g.npcMoods[keys[0]];
      }
    }
    if (out.challenge_type) {
      g.lastChallenges.push(String(out.challenge_type).slice(0, 20));
      if (g.lastChallenges.length > 4) g.lastChallenges = g.lastChallenges.slice(-4);
    }
    if (out.summary_add) {
      g.storySummary = `${g.storySummary} ${String(out.summary_add).trim()}`.trim();
      if (g.storySummary.length > 950) g.storySummary = `…${g.storySummary.slice(-900)}`;
    }

    g.choices = out.choices;
    g.log.push({ kind: 'player', turn: g.turn, text: actionText, roll });
    g.log.push({
      kind: 'gm',
      turn: g.turn,
      text: String(out.narrative || ''),
      devilVoice: String(out.devil_voice || ''),
      devilWant: String(out.devil_want || ''),
      roll,
      priceNote: priceParts.join(' • '),
      offline: Boolean(out.offline)
    });
    if (g.log.length > 40) g.log = g.log.slice(-40);

    if (g.hp <= 0 || g.lifespan <= 0) {
      if (g.role === 'hybrid' && g.lifespan > 0) {
        g.hp = 15;
        g.log.push({
          kind: 'gm',
          turn: g.turn,
          text: 'Your body tears open—until your chest trigger catches on a bent rail and drags you coughing back from black. Someone needs to spill blood near you fast.',
          devilVoice: '',
          devilWant: '',
          roll: null,
          priceNote: 'Hybrid Trigger Revival (Critical Blood: 15 HP)'
        });
      } else {
        g.gameOver = true;
      }
    }
    saveGame(g);
  }

  async function takeTurn(tier, labelText) {
    if (!game || game.gameOver || busy) return;
    const actionText = String(labelText || '').trim();
    if (!actionText) return;

    busy = true;
    render();

    const roll = maybeRollDice(tier, actionText, game);
    const key = getStoredKey().trim();
    const prefs = getProviderPrefs();
    const provider = prefs.provider || 'gemini';
    const model = prefs.model || PROVIDERS[provider].defaultModel;

    try {
      if (!key) {
        await new Promise((r) => setTimeout(r, 250));
        const res = runOfflineTurn(game, actionText, roll);
        applyTurnToGame(game, actionText, roll, JSON.stringify(res));
      } else {
        await loreReady;
        const snippets = game.epicMode
          ? buildFullLoreContext(game.arcMaxVol)
          : searchCanonSnippets(`${actionText} ${game.location} ${game.contracts.join(' ')}`, game.arcMaxVol);
        const prompt = buildGmPrompt(game, actionText, roll, snippets);
        const rawText = await callAiProvider(provider, model, key, prompt);
        applyTurnToGame(game, actionText, roll, rawText);
      }
    } catch (err) {
      game.log.push({
        kind: 'error',
        text: `AI API error: ${err.message}`
      });
      saveGame(game);
    } finally {
      busy = false;
      render();
      const feed = document.getElementById('rpg-feed');
      if (feed) feed.scrollTop = feed.scrollHeight;
    }
  }

  function renderSetup() {
    const prefs = getProviderPrefs();
    const prov = PROVIDERS[prefs.provider] ? prefs.provider : 'gemini';
    const savedModel = prefs.model || PROVIDERS[prov].defaultModel;
    const hasKey = Boolean(getStoredKey());
    const remembered = isKeyRemembered();
    const isCustomModel = !PROVIDERS[prov].models.some((m) => m.id === savedModel);

    root.innerHTML = `
      <section class="prose-card">
        <h2>Enter Chainsaw World</h2>
        <p style="margin:0 0 12px;">Create any character or write your own opening. Test the UI in <strong>Preview Demo Mode</strong> (sample replies), or plug in a free Google AI Studio / OpenRouter key for real <strong>archive-grounded AI roleplay</strong>.</p>

        <div class="rpg-form-grid">
          <div>
            <label for="rpg-name" class="rpg-lbl">Name</label>
            <input id="rpg-name" class="search-input" style="padding-left:10px;" value="Ren" maxlength="28" />
          </div>
          <div>
            <label for="rpg-role" class="rpg-lbl">Class / Role</label>
            <select id="rpg-role" class="search-input" style="padding-left:10px;">
              <option value="hunter">Public Safety Hunter (Contracts)</option>
              <option value="hybrid">Weapon Hybrid (Trigger + Blood Heal)</option>
              <option value="fiend">Fiend (Strong Body; No Contracts)</option>
              <option value="rogue">Civilian / Rogue (Unregistered)</option>
            </select>
          </div>
          <div id="rpg-contract-wrap">
            <label for="rpg-contract" class="rpg-lbl">Starting Contract</label>
            <select id="rpg-contract" class="search-input" style="padding-left:10px;">
              <option value="fox">Fox Devil (“Kon”)</option>
              <option value="ghost">Ghost Devil (Right Arm)</option>
              <option value="stone">Stone Devil (Circle)</option>
              <option value="none">No Contract Yet (Bargain Live)</option>
            </select>
          </div>
          <div id="rpg-weapon-wrap" hidden>
            <label for="rpg-weapon" class="rpg-lbl">Weapon / Fiend Form</label>
            <input id="rpg-weapon" class="search-input" style="padding-left:10px;" value="Katana" maxlength="30" />
          </div>
          <div>
            <label for="rpg-arc" class="rpg-lbl">Starting World / Arc</label>
            <select id="rpg-arc" class="search-input" style="padding-left:10px;">
              ${Object.entries(ARCS).map(([k, a]) => `<option value="${k}">${esc(a.label)}</option>`).join('')}
            </select>
          </div>
        </div>

        <label for="rpg-custom" class="rpg-lbl" style="margin-top:10px;">Custom Backstory / Opening Idea (Optional)</label>
        <textarea id="rpg-custom" class="search-input" rows="2" style="padding:8px 10px;resize:vertical;" placeholder="e.g. I'm a broke bakery worker hiding a tiny Vending Machine Devil in my backpack..."></textarea>

        <label style="display:flex;align-items:center;gap:7px;font-size:0.83rem;color:#d1d5db;margin-top:10px;">
          <input type="checkbox" id="rpg-dice-init" checked /> Use Smart Dice (rolls only on risky/wild danger; uncheck for pure free RP)
        </label>

        <details class="scene-acc" style="margin-top:12px;" ${hasKey ? 'open' : ''}>
          <summary class="scene-header"><div class="scene-title-wrap"><div class="scene-title">🔑 Connect Free AI Key (Gemini 3.5 / 3.1 Flash-Lite, Hydrogen, OpenRouter)</div></div></summary>
          <div class="scene-body" style="padding-top:12px;">
            <p style="font-size:0.82rem;color:var(--muted);margin:0 0 10px;">Your key stays strictly in your own browser (session-only unless you check Remember). Leave blank for Preview Demo Mode.</p>
            <div class="rpg-form-grid">
              <div>
                <label for="rpg-provider" class="rpg-lbl">AI Provider</label>
                <select id="rpg-provider" class="search-input" style="padding-left:10px;">
                  <option value="gemini"${prov === 'gemini' ? ' selected' : ''}>${esc(PROVIDERS.gemini.label)}</option>
                  <option value="openrouter"${prov === 'openrouter' ? ' selected' : ''}>${esc(PROVIDERS.openrouter.label)}</option>
                </select>
              </div>
              <div>
                <label for="rpg-model-sel" class="rpg-lbl">Pick a Model (No Coding Needed)</label>
                <select id="rpg-model-sel" class="search-input" style="padding-left:10px;">
                  ${modelOptionsHtml(prov, savedModel)}
                </select>
              </div>
            </div>
            <div id="rpg-model-custom-wrap" ${isCustomModel ? '' : 'hidden'} style="margin-top:8px;">
              <label for="rpg-model-custom" class="rpg-lbl">Custom Model ID</label>
              <input id="rpg-model-custom" class="search-input" style="padding-left:10px;" value="${esc(isCustomModel ? savedModel : '')}" placeholder="e.g. gemini-3.1-flash-lite" />
            </div>
            <label for="rpg-key" class="rpg-lbl" style="margin-top:8px;">API Key</label>
            <input id="rpg-key" type="password" class="search-input" style="padding-left:10px;" placeholder="${esc(PROVIDERS[prov].placeholder)}" value="${esc(getStoredKey())}" autocomplete="off" />
            <label style="display:flex;align-items:center;gap:7px;font-size:0.8rem;color:#d1d5db;margin-top:8px;">
              <input type="checkbox" id="rpg-remember"${remembered ? ' checked' : ''} /> Remember key on this device
            </label>
            <label style="display:flex;align-items:center;gap:7px;font-size:0.8rem;color:#fde68a;margin-top:8px;">
              <input type="checkbox" id="rpg-epic-init" /> ⚡ Epic Full-Lore Mode (sends full archive up to your arc — best for Gemini 1M paid/high-quota keys; may hit Free Tier 429 limits)
            </label>
            <p id="rpg-prov-help" style="font-size:0.78rem;color:var(--muted);margin:6px 0 0;">${esc(PROVIDERS[prov].help)}</p>
          </div>
        </details>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
          <button type="button" id="rpg-start-btn" class="support-btn" style="padding:10px 16px;font-size:0.9rem;">🔥 Start Playing</button>
          <label class="action-pill" style="cursor:pointer;">📥 Import Save<input type="file" id="rpg-import-file" accept=".json,application/json" class="sr-only" /></label>
        </div>
      </section>
    `;

    const roleSel = document.getElementById('rpg-role');
    const cWrap = document.getElementById('rpg-contract-wrap');
    const wWrap = document.getElementById('rpg-weapon-wrap');
    roleSel.addEventListener('change', () => {
      const hasContract = roleSel.value === 'hunter' || roleSel.value === 'rogue';
      cWrap.hidden = !hasContract;
      wWrap.hidden = hasContract;
    });

    const getPickedModel = wireModelPicker(
      'rpg-provider', 'rpg-model-sel', 'rpg-model-custom-wrap', 'rpg-model-custom', 'rpg-key', 'rpg-prov-help'
    );

    document.getElementById('rpg-start-btn').addEventListener('click', () => {
      const p = document.getElementById('rpg-provider').value;
      saveProviderPrefs({ provider: p, model: getPickedModel() });
      saveApiKey(document.getElementById('rpg-key').value.trim(), document.getElementById('rpg-remember').checked);
      game = createSession({
        name: document.getElementById('rpg-name').value,
        role: roleSel.value,
        weapon: document.getElementById('rpg-weapon').value,
        contractKey: document.getElementById('rpg-contract').value,
        arcKey: document.getElementById('rpg-arc').value,
        customPrompt: document.getElementById('rpg-custom').value,
        diceEnabled: document.getElementById('rpg-dice-init').checked,
        epicMode: document.getElementById('rpg-epic-init').checked
      });
      saveGame(game);
      render();
    });

    document.getElementById('rpg-import-file').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        if (parsed && parsed.name && Array.isArray(parsed.log)) {
          game = parsed;
          saveGame(game);
          render();
        }
      } catch (_) {}
      e.target.value = '';
    });
  }

  function render() {
    if (!game) { renderSetup(); return; }
    const hasKey = Boolean(getStoredKey());
    const remembered = isKeyRemembered();
    const prefs = getProviderPrefs();
    const prov = PROVIDERS[prefs.provider] ? prefs.provider : 'gemini';
    const savedModel = prefs.model || PROVIDERS[prov].defaultModel;
    const isCustomModel = !PROVIDERS[prov].models.some((m) => m.id === savedModel);
    const npcList = Object.entries(game.npcMoods || {});

    root.innerHTML = `
      <div class="rpg-hud" aria-label="Character stats">
        <div class="rpg-hud-top">
          <div>
            <strong>${esc(game.name)}</strong> • <span>${esc(game.roleLabel)}</span> • <span>Turn ${game.turn}</span>
            <div style="font-size:0.75rem;color:var(--muted);">📍 ${esc(game.location)} • Lore: ${game.epicMode ? '⚡ Epic Full-Lore' : 'Smart Canon'} (≤ Vol. ${game.arcMaxVol})</div>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="chip-tool" id="rpg-dice-btn">${game.diceEnabled ? '🎲 Dice: ON' : '🎭 Pure RP'}</button>
            <button type="button" class="chip-tool" id="rpg-ledger-btn">🧠 Memory (${game.memoryFlags.length})</button>
            <button type="button" class="chip-tool" id="rpg-settings-btn">🔑 ${hasKey ? 'AI Active' : 'Demo Preview'}</button>
            <button type="button" class="chip-tool" id="rpg-export-btn">💾 Export</button>
            <button type="button" class="chip-tool" id="rpg-new-btn">↻ New Run</button>
          </div>
        </div>
        <div class="rpg-stats">
          <div class="rpg-stat"><span>HP / Blood</span><strong>${game.hp}/${game.maxHp}</strong></div>
          <div class="rpg-stat"><span>Lifespan</span><strong>${game.lifespan.toFixed(1)}y</strong></div>
          <div class="rpg-stat"><span>Calm</span><strong>${game.calm}/100</strong></div>
          <div class="rpg-stat"><span>Debt</span><strong>¥${game.debt.toLocaleString()}</strong></div>
        </div>
      </div>

      ${showLedger ? `<section class="prose-card" style="margin-bottom:12px;">
        <h2>What the World Remembers</h2>
        <p style="font-size:0.83rem;margin:0 0 6px;"><strong>Contracts:</strong> ${esc(game.contracts.join(' | ') || 'None')}</p>
        <p style="font-size:0.83rem;margin:0 0 6px;"><strong>Memories Lost:</strong> ${esc(game.memoriesLost.join(' | ') || 'None yet')}</p>
        <p style="font-size:0.83rem;margin:0 0 6px;"><strong>NPCs Met:</strong> ${npcList.length ? npcList.map(([k, v]) => `${esc(k)} (${v >= 0 ? '+' : ''}${v})`).join(' • ') : 'None recorded yet'}</p>
        ${game.memoryFlags.length ? `<ul>${game.memoryFlags.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
      </section>` : ''}

      ${showSettings ? `<section class="prose-card" style="margin-bottom:12px;">
        <h2>AI Settings (${hasKey ? `Live: ${esc(savedModel)}` : 'Preview Demo Mode — No Key'})</h2>
        <div class="rpg-form-grid">
          <div>
            <label for="rpg-s-prov" class="rpg-lbl">Provider</label>
            <select id="rpg-s-prov" class="search-input" style="padding-left:10px;">
              <option value="gemini"${prov === 'gemini' ? ' selected' : ''}>${esc(PROVIDERS.gemini.label)}</option>
              <option value="openrouter"${prov === 'openrouter' ? ' selected' : ''}>${esc(PROVIDERS.openrouter.label)}</option>
            </select>
          </div>
          <div>
            <label for="rpg-s-mod-sel" class="rpg-lbl">Pick a Model</label>
            <select id="rpg-s-mod-sel" class="search-input" style="padding-left:10px;">
              ${modelOptionsHtml(prov, savedModel)}
            </select>
          </div>
        </div>
        <div id="rpg-s-mod-custom-wrap" ${isCustomModel ? '' : 'hidden'} style="margin-top:8px;">
          <label for="rpg-s-mod-custom" class="rpg-lbl">Custom Model ID</label>
          <input id="rpg-s-mod-custom" class="search-input" style="padding-left:10px;" value="${esc(isCustomModel ? savedModel : '')}" placeholder="e.g. gemini-3.1-flash-lite" />
        </div>
        <label for="rpg-s-key" class="rpg-lbl" style="margin-top:8px;">API Key</label>
        <input id="rpg-s-key" type="password" class="search-input" style="padding-left:10px;" placeholder="${esc(PROVIDERS[prov].placeholder)}" value="${esc(getStoredKey())}" />
        <label style="display:flex;align-items:center;gap:7px;font-size:0.8rem;color:#d1d5db;margin-top:8px;">
          <input type="checkbox" id="rpg-s-rem"${remembered ? ' checked' : ''} /> Remember key on this device
        </label>
        <label style="display:flex;align-items:center;gap:7px;font-size:0.8rem;color:#fde68a;margin-top:8px;">
          <input type="checkbox" id="rpg-s-epic"${game.epicMode ? ' checked' : ''} /> ⚡ Epic Full-Lore Mode (full archive up to Vol. ${game.arcMaxVol}; best for Gemini 1M paid/high-quota keys)
        </label>
        <p id="rpg-s-help" style="font-size:0.78rem;color:var(--muted);margin:6px 0 0;">${esc(PROVIDERS[prov].help)}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button type="button" class="action-pill active" id="rpg-s-save">Save Key &amp; Settings</button>
          <button type="button" class="action-pill" id="rpg-s-clear">🗑️ Clear Key (Preview Demo)</button>
        </div>
      </section>` : ''}

      <div class="rpg-feed" id="rpg-feed" aria-live="polite">
        ${game.log.map((m) => {
          if (m.kind === 'player') {
            return `<div class="rpg-msg rpg-player">
              ${m.roll ? `<div class="rpg-roll-badge">🎲 d20=${m.roll.raw}${m.roll.mod ? (m.roll.mod > 0 ? `+${m.roll.mod}` : m.roll.mod) : ''} (${m.roll.total} vs DC ${m.roll.dc}) → <strong>${esc(m.roll.verdict)}</strong></div>` : ''}
              <div>${esc(m.text)}</div>
            </div>`;
          }
          if (m.kind === 'error') {
            return `<div class="notice-box" style="margin:6px 0;">${esc(m.text)}</div>`;
          }
          return `<article class="rpg-msg rpg-gm">
            <div style="font-size:0.71rem;color:var(--crimson);font-weight:700;text-transform:uppercase;margin-bottom:5px;">Turn ${m.turn}${m.offline ? ' • Preview Demo (Sample Reply)' : ''}</div>
            ${m.text.split(/\n+/).map((p) => `<p style="margin:0 0 8px;">${esc(p)}</p>`).join('')}
            ${m.devilVoice ? `<div class="quote-box" style="margin-top:6px;padding-right:12px;"><div class="quote-speaker">Devil Voice</div><div class="quote-text">${esc(m.devilVoice)}${m.devilWant ? `<div style="font-size:0.76rem;color:#fda4af;margin-top:3px;">Want: ${esc(m.devilWant)}</div>` : ''}</div></div>` : ''}
            ${m.priceNote ? `<div class="rpg-price-tag">⚖️ ${esc(m.priceNote)}</div>` : ''}
          </article>`;
        }).join('')}
      </div>

      ${game.gameOver ? `
        <section class="tldr-card" style="margin-top:12px;">
          <span class="badge-red">Run Ended on Turn ${game.turn}</span>
          <p style="margin:0 0 10px;">Your story ended inside ${esc(game.location)} with ${game.memoryFlags.length} remembered consequences.</p>
          <button type="button" class="support-btn" id="rpg-restart-dead">Start a Fresh Character</button>
        </section>
      ` : `
        <form class="rpg-free-form" id="rpg-free-form" style="margin-bottom:10px;">
          <label for="rpg-free-input" class="sr-only">Do or say anything</label>
          <input id="rpg-free-input" class="search-input" style="padding-left:12px;" placeholder="${busy ? 'Narrating…' : 'Say or do literally anything…'}" ${busy ? 'disabled' : ''} />
          <button type="submit" class="support-btn" ${busy ? 'disabled' : ''}>${busy ? '…' : 'Act'}</button>
        </form>

        <div class="rpg-choices">
          ${game.choices.map((c) => `<button type="button" class="rpg-choice-btn rpg-tier-${esc(c.tier)}" data-choice-tier="${esc(c.tier)}" data-choice-text="${esc(c.label)}" ${busy ? 'disabled' : ''}>
            <span class="rpg-tier-tag">${esc(c.tier.toUpperCase())}</span>
            <strong>${esc(c.label)}</strong>
            ${c.cost_hint ? `<small>${esc(c.cost_hint)}</small>` : ''}
          </button>`).join('')}
        </div>
      `}
    `;

    document.getElementById('rpg-dice-btn').addEventListener('click', () => {
      game.diceEnabled = !game.diceEnabled;
      saveGame(game);
      render();
    });
    document.getElementById('rpg-ledger-btn').addEventListener('click', () => { showLedger = !showLedger; render(); });
    document.getElementById('rpg-settings-btn').addEventListener('click', () => { showSettings = !showSettings; render(); });
    document.getElementById('rpg-new-btn').addEventListener('click', () => {
      if (confirm('Start a brand new character run?')) {
        game = null; localStorage.removeItem(SAVE_KEY); showLedger = false; showSettings = false; render();
      }
    });
    document.getElementById('rpg-export-btn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(game, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `chainsaw-rpg-${game.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
      a.click();
    });

    if (showSettings) {
      const getPickedModel = wireModelPicker(
        'rpg-s-prov', 'rpg-s-mod-sel', 'rpg-s-mod-custom-wrap', 'rpg-s-mod-custom', 'rpg-s-key', 'rpg-s-help'
      );
      document.getElementById('rpg-s-save').addEventListener('click', () => {
        const p = document.getElementById('rpg-s-prov').value;
        saveProviderPrefs({ provider: p, model: getPickedModel() });
        saveApiKey(document.getElementById('rpg-s-key').value.trim(), document.getElementById('rpg-s-rem').checked);
        game.epicMode = document.getElementById('rpg-s-epic').checked;
        saveGame(game);
        showSettings = false;
        render();
      });
      document.getElementById('rpg-s-clear').addEventListener('click', () => {
        saveApiKey('', false);
        showSettings = false;
        render();
      });
    }

    const deadRestart = document.getElementById('rpg-restart-dead');
    if (deadRestart) {
      deadRestart.addEventListener('click', () => { game = null; localStorage.removeItem(SAVE_KEY); render(); });
    }

    root.querySelectorAll('[data-choice-tier]').forEach((b) => {
      b.addEventListener('click', () => takeTurn(b.dataset.choiceTier, b.dataset.choiceText));
    });
    const ff = document.getElementById('rpg-free-form');
    if (ff) {
      ff.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('rpg-free-input');
        if (inp && inp.value.trim()) takeTurn('free', inp.value.trim());
      });
    }
  }

  render();
})();
