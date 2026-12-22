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
      label: 'Vol. 1: Warehouse & Bat Trap',
      maxVol: 2,
      location: 'Rainy Abandoned Warehouse, Tokyo',
      hook: 'Thunder rattles the rusted warehouse roof. Half-eaten yakuza corpses twitch in the dark, a bruised rookie next to you drops his hatchet, and a gravelly voice purrs from inside a hanging meat sack: “Give me three fingers and I’ll let you walk out alive.”',
      devilVoice: '“Three fingers, sweetie… or do you prefer bleeding on the concrete?”',
      devilWant: 'Three fresh human fingers (or a blood sacrifice) before dawn.',
      choices: [
        { tier: 'safe', label: 'Back behind steel crates and call Division 4 backup on your cracked radio.', cost_hint: 'Lose time; threat spreads' },
        { tier: 'risky', label: 'Slide closer through the shadows and slice the meat sack open before it finishes speaking.', cost_hint: 'Risk injury or counter-ambush' },
        { tier: 'wild', label: 'Laugh in its face and offer a fake contract while reaching for the nearest weapon.', cost_hint: 'High reward / triggers devil rage' }
      ]
    },
    vol3: {
      label: 'Vol. 3: Endless Floor 8 & Gunmen',
      maxVol: 4,
      location: 'Morino Hotel — Corridor 8 (Clock: 8:18)',
      hook: 'The stairwell spits you straight back onto Floor 8 for the fourth time. Every room clock sits frozen at 8:18, your partner’s pistol just clicked dry, and fleshy walls groan inward demanding: “Hand over a heart, or rot inside my stomach.”',
      devilVoice: '“Fear makes me big! Feed me panic, hunters!”',
      devilWant: 'A human heart surrendered voluntarily inside the Floor 8 loop.',
      choices: [
        { tier: 'safe', label: 'Check the locked guest luggage for snacks, batteries, and spare blades.', cost_hint: 'Calm holds; devil expands' },
        { tier: 'risky', label: 'Cut a loophole hole into the pulsing wall to search for its hidden core.', cost_hint: 'Costs HP / heavy bleeding' },
        { tier: 'wild', label: 'Charge straight down the hallway yelling insults so the devil stops feeding on fear.', cost_hint: 'Massive Calm swing or brutal hit' }
      ]
    },
    vol6: {
      label: 'Vol. 6: Typhoon Hurricane Chaos',
      maxVol: 6,
      location: 'Shattered Shibuya Overpass (Storm)',
      hook: 'Gale-force rain hurls a parked sedan past your ear. Above the wrecked overpass, a hurricane swirls around a giant crying baby-headed devil while a calm stranger in shorts grips the safety pin on her black choker.',
      devilVoice: '“Should I blow you off the bridge—or teach you how bombs sing?”',
      devilWant: 'Your silence, your blood, or your weapon heart.',
      choices: [
        { tier: 'safe', label: 'Drag a wounded civilian behind a concrete pillar and brace against the wind.', cost_hint: 'Safe cover; enemy closes in' },
        { tier: 'risky', label: 'Lunge straight for her wrist before she pulls the choker pin.', cost_hint: 'Explosion risk (-HP)' },
        { tier: 'wild', label: 'Dive off the overpass into the flooded canal to drag the fight underwater.', cost_hint: 'Disables sparks; drowning/shock risk' }
      ]
    },
    vol7: {
      label: 'Vol. 7: International Assassins Lockdown',
      maxVol: 8,
      location: 'Department Store 2nd Floor (Lockdown)',
      hook: 'Live TV just leaked Division 4’s faces globally. Across the food court, three stiff shoppers snap their arms into jagged wooden blades while Captain Kishibe slides a crumpled notepad across your table: “Makima is listening.”',
      devilVoice: '“Good boys and girls… stay still so I can turn you into dolls.”',
      devilWant: 'One physical touch on your skin or clothes to turn you into a puppet.',
      choices: [
        { tier: 'safe', label: 'Grab a heavy metal tray as a barrier so no doll touches your uniform.', cost_hint: 'Protects body; traps you upstairs' },
        { tier: 'risky', label: 'Vault the counter and sever the lead doll’s head before the swarm locks the stairs.', cost_hint: 'High contact risk' },
        { tier: 'wild', label: 'Pocket Kishibe’s note, pull the fire alarm, and sprint straight toward the rooftop.', cost_hint: 'Alerted assassin sniper/ambush' }
      ]
    }
  };

  const CONTRACTS = {
    fox: 'Fox Devil (“Kon” — costs arm skin/topknot per summon)',
    ghost: 'Ghost Devil (Invisible right arm — already paid right eye)',
    stone: 'Stone Devil (Petrifies foes — requires drawn summoning circle)',
    none: 'No Contract Yet (Pure grit; bargain mid-run)'
  };

  const CLASSES = {
    hunter: { label: 'Human Devil Hunter', hp: 80, lifespan: 20.0, calm: 65, debt: 150000 },
    hybrid: { label: 'Weapon Hybrid', hp: 95, lifespan: 18.0, calm: 60, debt: 3500000 },
    fiend: { label: 'Fiend', hp: 90, lifespan: 15.0, calm: 50, debt: 0 }
  };

  let loreIndex = [];
  fetch(url('/search-index.json'))
    .then((r) => r.json())
    .then((d) => { if (Array.isArray(d)) loreIndex = d; })
    .catch(() => {});

  function getStoredKey() {
    try {
      return sessionStorage.getItem(KEY_STORE) || localStorage.getItem(KEY_STORE) || '';
    } catch (_) { return ''; }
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
      return JSON.parse(localStorage.getItem(PROV_STORE) || '{}');
    } catch (_) { return {}; }
  }
  function saveProviderPrefs(prefs) {
    try { localStorage.setItem(PROV_STORE, JSON.stringify(prefs)); } catch (_) {}
  }
  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }
  function saveGame(g) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(g)); } catch (_) {}
  }

  let game = loadGame();
  let busy = false;
  let showLedger = false;
  let showSettings = false;

  function createSession({ name, role, weapon, contractKey, arcKey }) {
    const cls = CLASSES[role] || CLASSES.hunter;
    const arc = ARCS[arcKey] || ARCS.vol1;
    const contracts = [];
    if (role === 'hunter' && contractKey !== 'none') contracts.push(CONTRACTS[contractKey]);
    if (role === 'hybrid') contracts.push(`${weapon || 'Blade'} Heart Hybrid (Pull trigger + drink blood to heal)`);
    if (role === 'fiend') contracts.push(`${weapon || 'Blood'} Fiend Body (Cannot form devil contracts)`);

    const flags = role === 'fiend'
      ? ['You are a Fiend under Public Safety leash — zero human rights and barred from devil contracts.']
      : role === 'hybrid'
        ? [`You carry a ${weapon || 'Blade'} Devil heart and ¥3,500,000 debt.`]
        : ['Public Safety Division 4 rookie — survival depends on keeping calm.'];

    return {
      id: Date.now(),
      name: (name || 'Ren').trim().slice(0, 28),
      role,
      roleLabel: cls.label,
      weapon: (weapon || 'Katana').trim().slice(0, 32),
      arcKey,
      arcLabel: arc.label,
      arcMaxVol: arc.maxVol,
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
      npcMoods: { Aki: 0, Power: 0, Makima: 0, Kishibe: 0 },
      lastChallenges: ['horror'],
      storySummary: `Turn 1 (${arc.label}): ${name || 'Ren'} (${cls.label}) entered ${arc.location}.`,
      choices: arc.choices,
      log: [
        {
          kind: 'gm',
          turn: 1,
          text: arc.hook,
          devilVoice: arc.devilVoice,
          devilWant: arc.devilWant,
          roll: null,
          priceNote: ''
        }
      ],
      gameOver: false
    };
  }

  // ---------- Dice Engine (JS owns fairness — AI cannot cheat!) ----------
  function rollDice(tier, g) {
    const dcMap = { safe: 8, risky: 12, wild: 16, free: 11 };
    const dc = dcMap[tier] || 11;
    let mod = 0;
    if (g.calm >= 70) mod += 1;
    if (g.hp <= 25) mod -= 2;
    if (g.role === 'hybrid' && tier === 'wild') mod += 1;
    const raw = Math.floor(Math.random() * 20) + 1;
    const total = raw + mod;
    let verdict = 'SUCCESS WITH A COST';
    if (raw === 1 || total <= dc - 5) verdict = 'BRUTAL DISASTER';
    else if (total < dc) verdict = 'FAIL / COMPLICATION';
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

  // ---------- Offline Starter Mode (Playable with $0 / No API Key) ----------
  function runOfflineTurn(g, actionText, roll) {
    const t = g.turn + 1;
    const twistDue = t % 3 === 0 || t % 4 === 0;
    const lastCh = g.lastChallenges[g.lastChallenges.length - 1] || 'combat';
    const nextCh = lastCh === 'combat' ? 'bargain' : (lastCh === 'bargain' ? 'comedy' : 'combat');
    const win = roll.verdict.includes('SUCCESS') || roll.verdict.includes('CRITICAL');

    let narrative = '';
    let devilVoice = '';
    let devilWant = '';
    let deltas = { hp: 0, calm: 0, lifespan: 0, debt: 0 };
    let flag = '';
    let memoryLost = '';
    let npcShift = '';

    if (roll.tier === 'safe') {
      narrative = win
        ? `You keep your head down and execute "${actionText}" cleanly. Debris crashes inches behind your boots while Power loudly claims credit for saving your life—even though she hid behind a vending machine.`
        : `Playing it safe buys breathing room, until a rotten ceiling pipe bursts straight onto your suit. Worse, the creature smells hesitation (fear feeds devils!).`;
      deltas = win ? { hp: -4, calm: 4, lifespan: 0, debt: 15000 } : { hp: -12, calm: -8, lifespan: 0, debt: 30000 };
      flag = win ? `Turn ${t}: Played cautious; Power owes you cover.` : `Turn ${t}: Hesitated under pressure; devil sensed fear.`;
    } else if (roll.tier === 'risky' || roll.tier === 'free') {
      narrative = win
        ? `You commit hard to "${actionText}" and land a visceral strike! Blood splashes across the tile floor—your gambit works, though a sharp devil fang clips your ribs on the way out.`
        : `Your risky lunge misses by an inch. Concrete explodes beneath your heel as a nearby devil laughs from the shadows and offers an ugly shortcut.`;
      deltas = win ? { hp: -12, calm: 6, lifespan: -0.2, debt: 0 } : { hp: -22, calm: -10, lifespan: -0.5, debt: 50000 };
      devilVoice = '“That hurt! Want to borrow my claws? Only costs your memory of last summer…”';
      devilWant = 'One warm childhood memory or half a year of lifespan.';
      flag = `Turn ${t}: Took a bruised risky gamble (${roll.verdict}).`;
    } else {
      narrative = win
        ? `Absolute Chainsaw-Man madness! Going full throttle on "${actionText}" tears the threat wide open while a terrified civilian drops a warm pork bun beside your boot. Even Aki stares in disbelief.`
        : `Unhinged chaos backfires spectacularly! You crash straight through a dry-cleaning rack, wearing three tangled hangers while a grinning devil collects its toll straight from your mind.`;
      deltas = win ? { hp: -16, calm: 12, lifespan: -0.4, debt: -40000 } : { hp: -28, calm: -12, lifespan: -1.0, debt: 120000 };
      memoryLost = win ? '' : `Forgot what your favorite breakfast tasted like (Turn ${t} toll).`;
      npcShift = win ? 'Aki: +1 (impressed by grit)' : 'Aki: -1 (reckless mess)';
      flag = `Turn ${t}: Wild stunt — ${win ? 'stole momentum' : 'paid heavy debt & memory'}.`;
    }

    if (twistDue && g.memoryFlags.length) {
      const refFlag = g.memoryFlags[Math.floor(Math.random() * g.memoryFlags.length)];
      narrative += `\n\n⚡ TWIST: Right as you catch your breath, a pigeon perches on the broken streetlight—and your earlier choice ("${refFlag}") catches up! A Public Safety courier steps out holding a sealed order with Makima’s wax stamp.`;
      devilVoice = devilVoice || '“Didn’t think anyone saw that earlier, did you?”';
      devilWant = devilWant || 'Obey the sealed envelope without reading page two.';
    } else {
      narrative += `\n\nAcross the alley, another set of red eyes flickers awake in the rain—and a phone booth starts ringing by itself.`;
    }

    return {
      narrative,
      devil_voice: devilVoice,
      devil_want: devilWant,
      challenge_type: nextCh,
      location: g.location,
      deltas,
      memory_lost: memoryLost,
      new_contract: '',
      consequence_flag: flag,
      npc_shift: npcShift,
      summary_add: `Turn ${t}: ${actionText.slice(0, 60)} (${roll.verdict}).`,
      choices: [
        { tier: 'safe', label: 'Patch your bleeding arm and answer the ringing phone cautiously.', cost_hint: 'Small time loss; low risk' },
        { tier: 'risky', label: 'Follow the red eyes into the dark alley with your weapon raised.', cost_hint: 'Ambush chance (-HP / +clues)' },
        { tier: 'wild', label: 'Bargain with the watching devil right now using your debt as leverage.', cost_hint: 'Big power or steep lifespan/memory toll' }
      ],
      offline: true
    };
  }

  // ---------- Prompt Builder + AI Calls (Gemini & OpenRouter) ----------
  function buildGmPrompt(g, actionText, roll, canonSnippets) {
    const twistDue = (g.turn + 1) % 3 === 0 || (g.turn + 1) % 4 === 0;
    const recent = g.log.slice(-4).map((m) => (m.kind === 'player' ? `PLAYER: ${m.text}` : `GM: ${m.text}`)).join('\n');
    const lastCh = g.lastChallenges.slice(-2).join(', ') || 'none';
    const twistTarget = g.memoryFlags.length ? g.memoryFlags[Math.floor(Math.random() * g.memoryFlags.length)] : 'starting debt';

    const system = `You are the Chainsaw Man RPG Game Master (Fujimoto tone: visceral dark horror mixed with sudden absurd comedy).
CANON RULES (strict, no invented lore contradicting canon):
- Fear feeds devils; calm or crazy grit rattles them.
- Devil contracts are strictly binding (price: HP/blood, lifespan, body parts, memory, or yen debt).
- Hybrids survive heavy trauma if trigger is pulled and blood is drunk. Fiends CANNOT make contracts with devils.
- Starting Arc cap: Volumes 1-${g.arcMaxVol} ONLY. Never spoil events past Vol. ${g.arcMaxVol}.
- FUN ENGINE: Open hot, give devils a distinct voice and greedy want, make success tempt with a price, make failure twist the story, end with a sharp cliffhanger + 3 choices (1 safe, 1 risky, 1 wild).
- ANTI-REPEAT: Recent challenges were [${lastCh}]. Pick a DIFFERENT challenge_type this turn.
${twistDue ? `- MANDATORY TWIST THIS TURN: Pay off or twist this earlier consequence -> "${twistTarget}"!` : ''}
Return ONLY valid JSON matching:
{"narrative":"2-3 punchy paragraphs ending in a cliffhanger","devil_voice":"quote or empty","devil_want":"what devil wants or empty","challenge_type":"combat|bargain|mystery|social|horror|comedy","location":"short location","deltas":{"hp":0,"calm":0,"lifespan":0,"debt":0},"memory_lost":"string or empty","new_contract":"string or empty","consequence_flag":"short 1-line remembered fact","npc_shift":"e.g. Aki: +1 (reason) or empty","summary_add":"1 short sentence","choices":[{"tier":"safe","label":"...","cost_hint":"..."},{"tier":"risky","label":"...","cost_hint":"..."},{"tier":"wild","label":"...","cost_hint":"..."}]}`;

    const user = `LEDGER:
Name: ${g.name} | Class: ${g.roleLabel} | Weapon: ${g.weapon} | Turn: ${g.turn + 1}
HP/Blood: ${g.hp}/100 | Calm: ${g.calm}/100 | Lifespan: ${g.lifespan.toFixed(1)} yrs | Debt: ¥${g.debt}
Location: ${g.location}
Contracts: ${g.contracts.join('; ') || 'None'}
Memories Lost: ${g.memoriesLost.join('; ') || 'None'}
NPC Moods: ${Object.entries(g.npcMoods).map(([k, v]) => `${k}:${v}`).join(', ')}
World Flags: ${g.memoryFlags.slice(-8).join(' | ')}
Rolling Summary: ${g.storySummary}
${canonSnippets.length ? `\nCANON FACTS FROM ARCHIVE:\n${canonSnippets.join('\n')}` : ''}

RECENT LOG:
${recent}

PLAYER ACTION: "${actionText}"
REAL JS DICE ROLL (YOU MUST OBEY THIS OUTCOME): d20=${roll.raw} + mod(${roll.mod}) = ${roll.total} vs DC ${roll.dc} (${roll.tier.toUpperCase()}) => ${roll.verdict}`;

    return { system, user };
  }

  function parseDonkeyProofJson(rawText, g, roll) {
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
        narrative: txt || 'The devil lunges through the static before you can blink—your pulse spikes as the dust settles.',
        devil_voice: '',
        devil_want: '',
        challenge_type: 'mystery',
        location: g.location,
        deltas: roll.verdict.includes('FAIL') || roll.verdict.includes('DISASTER') ? { hp: -12, calm: -6, lifespan: 0, debt: 0 } : { hp: -4, calm: 2, lifespan: 0, debt: 0 },
        memory_lost: '',
        new_contract: '',
        consequence_flag: `Turn ${g.turn + 1}: Survived unexpected turn (${roll.verdict}).`,
        npc_shift: '',
        summary_add: `Turn ${g.turn + 1}: Acted with ${roll.verdict}.`,
        choices: [
          { tier: 'safe', label: 'Hold position, check your blood/wounds, and listen carefully.', cost_hint: 'Low risk; devil closes distance' },
          { tier: 'risky', label: 'Press straight forward with your weapon or contract ready.', cost_hint: 'HP/lifespan risk for real edge' },
          { tier: 'wild', label: 'Attempt an unhinged Chainsaw-style gamble to flip the room.', cost_hint: 'Huge payoff or brutal price' }
        ]
      };
    }
    const ch = Array.isArray(obj.choices) && obj.choices.length >= 3 ? obj.choices.slice(0, 3) : null;
    const tiers = ['safe', 'risky', 'wild'];
    obj.choices = tiers.map((t, i) => ({
      tier: t,
      label: (ch && ch[i] && ch[i].label) ? String(ch[i].label).slice(0, 140) : `Take a ${t} move.`,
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
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: prompt.system }] },
          contents: [{ role: 'user', parts: [{ text: prompt.user }] }],
          generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 900 }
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
        max_tokens: 900,
        temperature: 0.85
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `OpenRouter HTTP ${res.status}`);
    return data?.choices?.[0]?.message?.content || '';
  }

  // ---------- Apply Turn Output Safely (JS clamps & validates everything) ----------
  function applyTurnToGame(g, actionText, roll, rawOut) {
    const out = parseDonkeyProofJson(rawOut, g, roll);
    const d = out.deltas || {};
    const hpD = clamp(Number(d.hp) || 0, -45, 45);
    const calmD = clamp(Number(d.calm) || 0, -35, 35);
    const lifeD = clamp(Number(d.lifespan) || 0, -5, 0);
    const debtD = clamp(Number(d.debt) || 0, -500000, 2000000);

    g.turn += 1;
    g.hp = clamp(g.hp + hpD, 0, g.maxHp);
    g.calm = clamp(g.calm + calmD, 0, 100);
    g.lifespan = Math.max(0, Number((g.lifespan + lifeD).toFixed(1)));
    g.debt = Math.max(0, g.debt + debtD);
    if (out.location) g.location = String(out.location).slice(0, 70);

    const priceParts = [];
    if (hpD) priceParts.push(`HP ${hpD > 0 ? '+' : ''}${hpD}`);
    if (calmD) priceParts.push(`Calm ${calmD > 0 ? '+' : ''}${calmD}`);
    if (lifeD) priceParts.push(`Lifespan ${lifeD} yrs`);
    if (debtD) priceParts.push(`Debt ${debtD > 0 ? '+' : ''}¥${debtD.toLocaleString()}`);

    if (out.memory_lost && String(out.memory_lost).trim()) {
      const mem = String(out.memory_lost).trim().slice(0, 110);
      g.memoriesLost.push(mem);
      priceParts.push(`Memory lost: ${mem}`);
    }
    if (out.new_contract && String(out.new_contract).trim()) {
      if (g.role === 'fiend') {
        priceParts.push('Contract blocked (Fiends cannot sign contracts!)');
      } else {
        const nc = String(out.new_contract).trim().slice(0, 100);
        if (!g.contracts.includes(nc)) g.contracts.push(nc);
        priceParts.push(`New Contract: ${nc}`);
      }
    }
    if (out.consequence_flag && String(out.consequence_flag).trim()) {
      g.memoryFlags.push(String(out.consequence_flag).trim().slice(0, 130));
      if (g.memoryFlags.length > 10) g.memoryFlags = g.memoryFlags.slice(-10);
    }
    if (out.npc_shift && String(out.npc_shift).trim()) {
      const m = String(out.npc_shift).match(/(Aki|Power|Makima|Kishibe)\s*:\s*([+-]?\d+)/i);
      if (m) {
        const k = m[1][0].toUpperCase() + m[1].slice(1).toLowerCase();
        g.npcMoods[k] = clamp((g.npcMoods[k] || 0) + parseInt(m[2], 10), -5, 5);
      }
    }
    if (out.challenge_type) {
      g.lastChallenges.push(String(out.challenge_type).slice(0, 20));
      if (g.lastChallenges.length > 4) g.lastChallenges = g.lastChallenges.slice(-4);
    }
    if (out.summary_add) {
      g.storySummary = `${g.storySummary} ${String(out.summary_add).trim()}`.trim();
      if (g.storySummary.length > 900) g.storySummary = `…${g.storySummary.slice(-860)}`;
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
    if (g.log.length > 36) g.log = g.log.slice(-36);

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

    const roll = rollDice(tier, game);
    const key = getStoredKey().trim();
    const prefs = getProviderPrefs();
    const provider = prefs.provider || 'gemini';
    const model = prefs.model || PROVIDERS[provider].defaultModel;

    try {
      let resultObj;
      if (!key) {
        await new Promise((r) => setTimeout(r, 350));
        resultObj = runOfflineTurn(game, actionText, roll);
        applyTurnToGame(game, actionText, roll, JSON.stringify(resultObj));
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

  // ---------- Render UI ----------
  function renderSetup() {
    const prefs = getProviderPrefs();
    const prov = prefs.provider || 'gemini';
    const hasKey = Boolean(getStoredKey());
    root.innerHTML = `
      <section class="prose-card">
        <h2>New Chainsaw World Run</h2>
        <p style="margin:0 0 12px;">Pick your identity and starting arc. Play right away in <strong>Offline Starter Mode</strong>, or add your own free API key below for unlimited dynamic AI storytelling.</p>

        <div class="rpg-form-grid">
          <div>
            <label for="rpg-name" class="rpg-lbl">Hunter Name</label>
            <input id="rpg-name" class="search-input" style="padding-left:10px;" value="Ren" maxlength="28" />
          </div>
          <div>
            <label for="rpg-role" class="rpg-lbl">Class</label>
            <select id="rpg-role" class="search-input" style="padding-left:10px;">
              <option value="hunter">Human Devil Hunter (Contracts)</option>
              <option value="hybrid">Weapon Hybrid (Trigger + Blood Heal)</option>
              <option value="fiend">Fiend (Strong Body; No Contracts)</option>
            </select>
          </div>
          <div id="rpg-contract-wrap">
            <label for="rpg-contract" class="rpg-lbl">Starting Contract</label>
            <select id="rpg-contract" class="search-input" style="padding-left:10px;">
              <option value="fox">Fox Devil (“Kon”)</option>
              <option value="ghost">Ghost Devil (Right Arm)</option>
              <option value="stone">Stone Devil (Circle)</option>
              <option value="none">No Contract Yet (Pure Grit)</option>
            </select>
          </div>
          <div id="rpg-weapon-wrap" hidden>
            <label for="rpg-weapon" class="rpg-lbl">Weapon / Fiend Form</label>
            <input id="rpg-weapon" class="search-input" style="padding-left:10px;" value="Katana" maxlength="30" />
          </div>
          <div>
            <label for="rpg-arc" class="rpg-lbl">Starting Arc (Spoiler-Safe)</label>
            <select id="rpg-arc" class="search-input" style="padding-left:10px;">
              ${Object.entries(ARCS).map(([k, a]) => `<option value="${k}">${esc(a.label)}</option>`).join('')}
            </select>
          </div>
        </div>

        <details class="scene-acc" style="margin-top:14px;" ${hasKey ? 'open' : ''}>
          <summary class="scene-header"><div class="scene-title-wrap"><div class="scene-title">🔑 Bring Your Own API Key (Optional — Free AI Studio / OpenRouter)</div></div></summary>
          <div class="scene-body" style="padding-top:12px;">
            <p style="font-size:0.82rem;color:var(--muted);margin:0 0 10px;">Your key stays strictly in your own browser (session-only unless you check Remember). Leave blank to play the offline starter encounter first.</p>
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
              <input type="checkbox" id="rpg-remember" /> Remember key on this device (unchecked = wipe on tab close)
            </label>
            <p id="rpg-prov-help" style="font-size:0.78rem;color:var(--muted);margin:6px 0 0;">${esc(PROVIDERS[prov].help)}</p>
          </div>
        </details>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
          <button type="button" id="rpg-start-btn" class="support-btn" style="padding:10px 16px;font-size:0.9rem;">🔥 Enter Chainsaw World</button>
          <label class="action-pill" style="cursor:pointer;">📥 Import Save<input type="file" id="rpg-import-file" accept=".json,application/json" class="sr-only" /></label>
        </div>
      </section>
    `;

    const roleSel = document.getElementById('rpg-role');
    const cWrap = document.getElementById('rpg-contract-wrap');
    const wWrap = document.getElementById('rpg-weapon-wrap');
    roleSel.addEventListener('change', () => {
      cWrap.hidden = roleSel.value !== 'hunter';
      wWrap.hidden = roleSel.value === 'hunter';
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
        arcKey: document.getElementById('rpg-arc').value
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
    const prefs = getProviderPrefs();
    const prov = prefs.provider || 'gemini';
    const nextTurn = game.turn + 1;
    const twistIncoming = nextTurn % 3 === 0 || nextTurn % 4 === 0;

    root.innerHTML = `
      <div class="rpg-hud" aria-label="Character stats">
        <div class="rpg-hud-top">
          <div>
            <strong>${esc(game.name)}</strong> • <span>${esc(game.roleLabel)}</span> • <span>Turn ${game.turn}</span>
            <div style="font-size:0.75rem;color:var(--muted);">📍 ${esc(game.location)} ${twistIncoming ? '• ⚡ Twist near' : ''}</div>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="chip-tool" id="rpg-ledger-btn">🧠 Memory (${game.memoryFlags.length})</button>
            <button type="button" class="chip-tool" id="rpg-settings-btn">🔑 ${hasKey ? 'AI Active' : 'Demo Mode'}</button>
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
        <p style="font-size:0.83rem;margin:0 0 6px;"><strong>NPC Moods:</strong> ${Object.entries(game.npcMoods).map(([k, v]) => `${esc(k)} (${v >= 0 ? '+' : ''}${v})`).join(' • ')}</p>
        <ul>${game.memoryFlags.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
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
              <div class="rpg-roll-badge">🎲 d20=${m.roll.raw}${m.roll.mod ? (m.roll.mod > 0 ? `+${m.roll.mod}` : m.roll.mod) : ''} (${m.roll.total} vs DC ${m.roll.dc}) → <strong>${esc(m.roll.verdict)}</strong></div>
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
            ${m.priceNote ? `<div class="rpg-price-tag">⚖️ Price: ${esc(m.priceNote)}</div>` : ''}
          </article>`;
        }).join('')}
      </div>

      ${game.gameOver ? `
        <section class="tldr-card" style="margin-top:12px;">
          <span class="badge-red">Run Ended on Turn ${game.turn}</span>
          <p style="margin:0 0 10px;">Your story ended inside ${esc(game.location)} with ${game.memoryFlags.length} remembered consequences.</p>
          <button type="button" class="support-btn" id="rpg-restart-dead">Start a Fresh Hunter</button>
        </section>
      ` : `
        <div class="rpg-choices">
          ${game.choices.map((c) => `<button type="button" class="rpg-choice-btn rpg-tier-${esc(c.tier)}" data-choice-tier="${esc(c.tier)}" data-choice-text="${esc(c.label)}" ${busy ? 'disabled' : ''}>
            <span class="rpg-tier-tag">${esc(c.tier.toUpperCase())}</span>
            <strong>${esc(c.label)}</strong>
            ${c.cost_hint ? `<small>${esc(c.cost_hint)}</small>` : ''}
          </button>`).join('')}
        </div>

        <form class="rpg-free-form" id="rpg-free-form">
          <label for="rpg-free-input" class="sr-only">Free action</label>
          <input id="rpg-free-input" class="search-input" style="padding-left:12px;" placeholder="${busy ? 'Rolling dice & narrating…' : 'Or type any free action…'}" ${busy ? 'disabled' : ''} />
          <button type="submit" class="support-btn" ${busy ? 'disabled' : ''}>${busy ? '…' : 'Act'}</button>
        </form>
      `}
    `;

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
