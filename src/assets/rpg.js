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
      label: 'Google Gemini (Free AI Studio)',
      defaultModel: 'gemini-3.8-flash',
      placeholder: 'AIzaSy... (from aistudio.google.com)',
      help: 'Get a free key at aistudio.google.com — no credit card required.'
    },
    openrouter: {
      label: 'OpenRouter (Free Router / Models)',
      defaultModel: 'openrouter/free',
      placeholder: 'sk-or-v1-... (from openrouter.ai)',
      help: 'openrouter/free picks an available free model automatically.'
    }
  };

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
      label: 'Custom Freeform Start (Write Your Own!)',
      maxVol: 9,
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
  fetch(url('/search-index.json'))
    .then((r) => r.json())
    .then((d) => { if (Array.isArray(d)) loreIndex = d; })
    .catch(() => {});

  function getStoredKey() {
    try { return sessionStorage.getItem(KEY_STORE) || localStorage.getItem(KEY_STORE) || ''; } catch (_) { return ''; }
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
    try {
      const prefs = JSON.parse(localStorage.getItem(PROV_STORE) || '{}');
      if (!prefs || typeof prefs !== 'object' || Array.isArray(prefs)) return { provider: 'gemini' };
      if (!Object.prototype.hasOwnProperty.call(PROVIDERS, prefs.provider)) prefs.provider = 'gemini';
      return prefs;
    } catch (_) { return { provider: 'gemini' }; }
  }
  function saveProviderPrefs(prefs) {
    try { localStorage.setItem(PROV_STORE, JSON.stringify(prefs)); } catch (_) {}
  }
  function isValidGame(g) {
    return Boolean(
      g && typeof g === 'object' && !Array.isArray(g) &&
      typeof g.name === 'string' &&
      typeof g.role === 'string' &&
      typeof g.roleLabel === 'string' &&
      typeof g.weapon === 'string' &&
      typeof g.arcKey === 'string' &&
      typeof g.arcLabel === 'string' &&
      Number.isFinite(g.arcMaxVol) &&
      typeof g.diceEnabled === 'boolean' &&
      Number.isFinite(g.turn) &&
      Number.isFinite(g.hp) &&
      Number.isFinite(g.maxHp) &&
      Number.isFinite(g.lifespan) &&
      Number.isFinite(g.calm) &&
      Number.isFinite(g.debt) &&
      typeof g.location === 'string' &&
      Array.isArray(g.contracts) && g.contracts.every((item) => typeof item === 'string') &&
      Array.isArray(g.memoriesLost) && g.memoriesLost.every((item) => typeof item === 'string') &&
      Array.isArray(g.memoryFlags) && g.memoryFlags.every((item) => typeof item === 'string') &&
      g.npcMoods && typeof g.npcMoods === 'object' && !Array.isArray(g.npcMoods) &&
      Array.isArray(g.lastChallenges) &&
      typeof g.storySummary === 'string' &&
      Array.isArray(g.choices) && g.choices.every((choice) =>
        choice && typeof choice === 'object' &&
        typeof choice.tier === 'string' && typeof choice.label === 'string'
      ) &&
      Array.isArray(g.log) && g.log.every((entry) =>
        entry && typeof entry === 'object' && typeof entry.text === 'string'
      ) &&
      typeof g.gameOver === 'boolean'
    );
  }
  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return isValidGame(parsed) ? parsed : null;
    } catch (_) { return null; }
  }
  function saveGame(g) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(g)); } catch (_) {}
  }

  let game = loadGame();
  let busy = false;
  let showLedger = false;
  let showSettings = false;

  function createSession({ name, role, weapon, contractKey, arcKey, customPrompt, diceEnabled }) {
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

  // ---------- Smart Optional Dice (Only rolls on dangerous/risky moves if enabled!) ----------
  function maybeRollDice(tier, actionText, g) {
    if (!g.diceEnabled) return null;
    if (tier === 'safe') return null; // Safe or calm roleplay flows naturally without dice!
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

  // ---------- Client-Side Mini-RAG (Spoiler-Safe up to arcMaxVol) ----------
  function searchCanonSnippets(query, maxVol) {
    if (!loreIndex.length) return [];
    const words = String(query || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    if (!words.length) return [];
    const scored = [];
    for (const item of loreIndex) {
      if ((item.vol || 9) > maxVol) continue;
      const hay = `${item.title} ${item.meta} ${item.text}`.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (hay.includes(w)) score += (item.title.toLowerCase().includes(w) ? 3 : 1);
      }
      if (score > 0) scored.push({ score, item });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3).map((s) => `[${s.item.meta}] ${s.item.title}: ${s.item.text.slice(0, 230)}`);
  }

  // ---------- Offline Starter Mode (Freedom-friendly demo without API key) ----------
  function runOfflineTurn(g, actionText, roll) {
    const t = g.turn + 1;
    const win = !roll || roll.verdict.includes('SUCCESS') || roll.verdict.includes('CRITICAL');
    let narrative = '';
    let devilVoice = '';
    let devilWant = '';
    let deltas = { hp: 0, calm: 0, lifespan: 0, debt: 0 };
    let flag = `Turn ${t}: "${actionText.slice(0, 55)}"`;

    if (!roll) {
      narrative = `You go with "${actionText}". For half a beat, Tokyo actually slows down—Power loudly complains about vegetables from down the hall while rain taps against cracked glass.\n\nThen the floorboards creak. Something small with too many eyes peers around the doorway, curious about what you’ll offer next.`;
      deltas = { hp: 0, calm: 5, lifespan: 0, debt: 0 };
      devilVoice = '“You’re weirdly calm… got anything sweet in your pockets?”';
      devilWant = 'Information, a cigarette, or a drop of blood.';
    } else if (win) {
      narrative = `You commit hard to "${actionText}" and pull it off cleanly! Blood and sparks cut across the room while a bystander stares with their jaw on the floor.\n\nEven so, victory leaves a lingering hook: a torn Public Safety badge lies smoking on the floor beside a ringing payphone.`;
      deltas = { hp: -8, calm: 8, lifespan: -0.2, debt: -25000 };
    } else {
      narrative = `"${actionText}" goes delightfully sideways! You crash straight through a stack of crates as a grinning devil catches your collar mid-fall and leans in close.\n\n“Good try,” it chuckles, tapping your forehead with one cold claw.`;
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

  // ---------- Soft-Guidance Prompt Builder (Supports Freedom, Never Chains the AI!) ----------
  function buildGmPrompt(g, actionText, roll, canonSnippets) {
    const recent = g.log.slice(-6).map((m) => (m.kind === 'player' ? `PLAYER: ${m.text}` : `GM: ${m.text}`)).join('\n');
    const npcs = Object.entries(g.npcMoods);
    const gentleTwist = g.turn >= 3 && g.turn % 4 === 0 && g.memoryFlags.length
      ? `- Optional story nudge: this might be a fun turn to echo or twist an earlier thread (${g.memoryFlags[g.memoryFlags.length - 1]}), if it fits naturally.`
      : '';

    const system = `You are the Game Master for an open-ended, player-driven Chainsaw Man RPG (Fujimoto tone: visceral weird horror mixed with sudden deadpan comedy and real emotion).
CORE PHILOSOPHY — PLAYER & STORY FREEDOM:
- Follow the player's lead! Whether they choose fighting, absurd comedy, running a bakery, flirting, double-crossing Public Safety, or befriending a bizarre devil, roll with their choice sincerely and invent interesting scenes, original devils, or canon characters (up to Vol. ${g.arcMaxVol}) as needed.
- Never spoil canon events past Vol. ${g.arcMaxVol}. Keep world physics/rules consistent (fear feeds devils; contracts bind; hybrids revive via trigger + blood; fiends cannot sign devil contracts).
- Give devils a distinct voice and strange desire when they appear. Keep pacing fresh instead of repeating the same beat twice.
${gentleTwist}
- Return valid JSON so the HUD stays accurate (keep stats reasonable; 0 deltas if just talking):
{"narrative":"2-3 vivid paragraphs ending on an open moment or hook","devil_voice":"quote if a devil speaks, else empty","devil_want":"what it wants if bargaining, else empty","challenge_type":"story|combat|bargain|mystery|comedy|horror","location":"current location","deltas":{"hp":0,"calm":0,"lifespan":0,"debt":0},"memory_lost":"optional or empty","new_contract":"optional or empty","consequence_flag":"short 1-line thing the world might remember later, or empty","npc_shift":"optional e.g. 'Kobeni: +1' or 'Coffee Devil: +2'","summary_add":"1 short sentence","choices":[{"tier":"safe","label":"cautious or social option","cost_hint":"..."},{"tier":"risky","label":"bold option","cost_hint":"..."},{"tier":"wild","label":"weird/unhinged option","cost_hint":"..."}]}`;

    const rollLine = roll
      ? `DICE ROLL (honor this outcome naturally): d20=${roll.raw} + mod(${roll.mod}) = ${roll.total} vs DC ${roll.dc} (${roll.tier.toUpperCase()}) => ${roll.verdict}`
      : `NO DICE ROLL NEEDED: Narrate this freely based on character skills, tone, and common sense.`;

    const user = `CHARACTER & WORLD STATE:
Name: ${g.name} | Role: ${g.roleLabel} | Weapon/Form: ${g.weapon} | Turn: ${g.turn + 1}
HP/Blood: ${g.hp}/100 | Calm: ${g.calm}/100 | Lifespan: ${g.lifespan.toFixed(1)} yrs | Debt: ¥${g.debt}
Location: ${g.location}
Contracts: ${g.contracts.join('; ') || 'None'}
Memories Lost: ${g.memoriesLost.join('; ') || 'None'}
NPC Relationships: ${npcs.length ? npcs.map(([k, v]) => `${k}: ${v >= 0 ? '+' : ''}${v}`).join(', ') : 'None established yet'}
Memory Flags: ${g.memoryFlags.slice(-10).join(' | ') || 'Fresh start'}
Story So Far: ${g.storySummary}
${canonSnippets.length ? `\nCANON REFERENCE (from archive):\n${canonSnippets.join('\n')}` : ''}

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
      if (!res.ok) throw new Error(data?.error?.message || `Gemini HTTP ${res.status}`);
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
    if (!res.ok) throw new Error(data?.error?.message || `OpenRouter HTTP ${res.status}`);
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
        await new Promise((r) => setTimeout(r, 300));
        const res = runOfflineTurn(game, actionText, roll);
        applyTurnToGame(game, actionText, roll, JSON.stringify(res));
      } else {
        const snippets = searchCanonSnippets(`${actionText} ${game.location} ${game.contracts.join(' ')}`, game.arcMaxVol);
        const prompt = buildGmPrompt(game, actionText, roll, snippets);
        const rawText = await callAiProvider(provider, model, key, prompt);
        applyTurnToGame(game, actionText, roll, rawText);
      }
    } catch (err) {
      game.log.push({
        kind: 'error',
        text: `AI API error: ${err.message}. Check your API key / model ID in Settings, or clear the key to continue in Offline Demo mode.`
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
    const prov = prefs.provider || 'gemini';
    const hasKey = Boolean(getStoredKey());
    root.innerHTML = `
      <section class="prose-card">
        <h2>Enter Chainsaw World</h2>
        <p style="margin:0 0 12px;">Create any character or write your own opening. Play immediately in <strong>Offline Starter Mode</strong>, or connect your own free API key for open-ended AI roleplay.</p>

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
          <summary class="scene-header"><div class="scene-title-wrap"><div class="scene-title">🔑 Bring Your Own API Key (Optional — Free AI Studio / OpenRouter)</div></div></summary>
          <div class="scene-body" style="padding-top:12px;">
            <p style="font-size:0.82rem;color:var(--muted);margin:0 0 10px;">Your key stays strictly in your own browser (session-only unless you check Remember). Leave blank to play the starter demo first.</p>
            <div class="rpg-form-grid">
              <div>
                <label for="rpg-provider" class="rpg-lbl">AI Provider</label>
                <select id="rpg-provider" class="search-input" style="padding-left:10px;">
                  <option value="gemini"${prov === 'gemini' ? ' selected' : ''}>${esc(PROVIDERS.gemini.label)}</option>
                  <option value="openrouter"${prov === 'openrouter' ? ' selected' : ''}>${esc(PROVIDERS.openrouter.label)}</option>
                </select>
              </div>
              <div>
                <label for="rpg-model" class="rpg-lbl">Model ID</label>
                <input id="rpg-model" class="search-input" style="padding-left:10px;" value="${esc(prefs.model || PROVIDERS[prov].defaultModel)}" />
              </div>
            </div>
            <label for="rpg-key" class="rpg-lbl" style="margin-top:8px;">API Key</label>
            <input id="rpg-key" type="password" class="search-input" style="padding-left:10px;" placeholder="${esc(PROVIDERS[prov].placeholder)}" value="${esc(getStoredKey())}" autocomplete="off" />
            <label style="display:flex;align-items:center;gap:7px;font-size:0.8rem;color:#d1d5db;margin-top:8px;">
              <input type="checkbox" id="rpg-remember" /> Remember key on this device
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

    const provSel = document.getElementById('rpg-provider');
    const modInp = document.getElementById('rpg-model');
    const keyInp = document.getElementById('rpg-key');
    const helpEl = document.getElementById('rpg-prov-help');
    provSel.addEventListener('change', () => {
      const p = PROVIDERS[provSel.value];
      modInp.value = p.defaultModel;
      keyInp.placeholder = p.placeholder;
      helpEl.textContent = p.help;
    });

    document.getElementById('rpg-start-btn').addEventListener('click', () => {
      const p = provSel.value;
      saveProviderPrefs({ provider: p, model: modInp.value.trim() || PROVIDERS[p].defaultModel });
      saveApiKey(keyInp.value.trim(), document.getElementById('rpg-remember').checked);
      game = createSession({
        name: document.getElementById('rpg-name').value,
        role: roleSel.value,
        weapon: document.getElementById('rpg-weapon').value,
        contractKey: document.getElementById('rpg-contract').value,
        arcKey: document.getElementById('rpg-arc').value,
        customPrompt: document.getElementById('rpg-custom').value,
        diceEnabled: document.getElementById('rpg-dice-init').checked
      });
      saveGame(game);
      render();
    });

    document.getElementById('rpg-import-file').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        if (!isValidGame(parsed)) {
          alert('Invalid RPG save file. Choose a valid Chainsaw RPG save to import.');
        } else {
          game = parsed;
          saveGame(game);
          render();
        }
      } catch (_) {
        alert('Could not read this RPG save file. Choose a valid JSON save to import.');
      }
      e.target.value = '';
    });
  }

  function render() {
    if (!game) { renderSetup(); return; }
    const hasKey = Boolean(getStoredKey());
    const prefs = getProviderPrefs();
    const prov = prefs.provider || 'gemini';
    const npcList = Object.entries(game.npcMoods || {});

    root.innerHTML = `
      <div class="rpg-hud" aria-label="Character stats">
        <div class="rpg-hud-top">
          <div>
            <strong>${esc(game.name)}</strong> • <span>${esc(game.roleLabel)}</span> • <span>Turn ${game.turn}</span>
            <div style="font-size:0.75rem;color:var(--muted);">📍 ${esc(game.location)}</div>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="chip-tool" id="rpg-dice-btn">${game.diceEnabled ? '🎲 Dice: ON' : '🎭 Pure RP'}</button>
            <button type="button" class="chip-tool" id="rpg-ledger-btn">🧠 Memory (${game.memoryFlags.length})</button>
            <button type="button" class="chip-tool" id="rpg-settings-btn">🔑 ${hasKey ? 'AI Active' : 'Demo Mode'}</button>
            <button type="button" class="chip-tool" id="rpg-export-btn">💾 Export</button>
            <button type="button" class="chip-tool" id="rpg-new-btn" ${busy ? 'disabled' : ''}>↻ New Run</button>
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
        <h2>BYOK AI Settings (${hasKey ? 'Live AI Mode' : 'Offline Starter Mode'})</h2>
        <div class="rpg-form-grid">
          <div>
            <label for="rpg-s-prov" class="rpg-lbl">Provider</label>
            <select id="rpg-s-prov" class="search-input" style="padding-left:10px;">
              <option value="gemini"${prov === 'gemini' ? ' selected' : ''}>${esc(PROVIDERS.gemini.label)}</option>
              <option value="openrouter"${prov === 'openrouter' ? ' selected' : ''}>${esc(PROVIDERS.openrouter.label)}</option>
            </select>
          </div>
          <div>
            <label for="rpg-s-mod" class="rpg-lbl">Model ID</label>
            <input id="rpg-s-mod" class="search-input" style="padding-left:10px;" value="${esc(prefs.model || PROVIDERS[prov].defaultModel)}" />
          </div>
        </div>
        <label for="rpg-s-key" class="rpg-lbl" style="margin-top:8px;">API Key</label>
        <input id="rpg-s-key" type="password" class="search-input" style="padding-left:10px;" placeholder="${esc(PROVIDERS[prov].placeholder)}" value="${esc(getStoredKey())}" />
        <label style="display:flex;align-items:center;gap:7px;font-size:0.8rem;color:#d1d5db;margin-top:8px;">
          <input type="checkbox" id="rpg-s-rem" /> Remember key on this device
        </label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button type="button" class="action-pill active" id="rpg-s-save">Save Key &amp; Settings</button>
          <button type="button" class="action-pill" id="rpg-s-clear">🗑️ Clear Key (Use Demo)</button>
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
            <div style="font-size:0.71rem;color:var(--crimson);font-weight:700;text-transform:uppercase;margin-bottom:5px;">Turn ${m.turn}${m.offline ? ' • Offline Starter' : ''}</div>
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
      const sp = document.getElementById('rpg-s-prov');
      const sm = document.getElementById('rpg-s-mod');
      const sk = document.getElementById('rpg-s-key');
      sp.addEventListener('change', () => {
        sm.value = PROVIDERS[sp.value].defaultModel;
        sk.placeholder = PROVIDERS[sp.value].placeholder;
      });
      document.getElementById('rpg-s-save').addEventListener('click', () => {
        saveProviderPrefs({ provider: sp.value, model: sm.value.trim() || PROVIDERS[sp.value].defaultModel });
        saveApiKey(sk.value.trim(), document.getElementById('rpg-s-rem').checked);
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
