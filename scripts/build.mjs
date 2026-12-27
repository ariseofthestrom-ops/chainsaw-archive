import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SITE, ADS, FILE_SOURCES, VOL_META, CHAR_GROUPS, CHAR_UPDATES, HOME_FAQS, KNOWN_CANON_FLAGS
} from '../src/config.js';
import {
  esc, u, absUrl, renderLayout, renderAdSlot, renderBreadcrumbs, breadcrumbSchema,
  renderPager, renderFaqDetails, formatBoldLead, renderSceneDetails,
  renderCharacterCard, renderRedirectStub
} from './templates.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

const writeFile = (rel, content) => {
  const full = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
};

const normText = (txt) => String(txt || '')
  .replace(/^\uFEFF/, '')
  .replace(/\r\n?/g, '\n')
  .replace(/^---\s*START OF FILE.*?---\s*\n+/i, '');

const slugify = (s) => String(s || '')
  .toLowerCase()
  .replace(/\(\d+\s*characters?\)/gi, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

function readSource(candidates) {
  const dirs = [path.join(ROOT, 'content'), ROOT];
  for (const dir of dirs) {
    for (const name of candidates) {
      const p = path.join(dir, name);
      if (fs.existsSync(p)) {
        const text = fs.readFileSync(p, 'utf8');
        if (text && text.trim().length > 80) return { name, text };
      }
    }
  }
  return null;
}

function parseVolumeText(num, rawText) {
  const meta = VOL_META[num - 1];
  const raw = normText(rawText).trim();
  const parts = raw.split(/\n\s*─{3,}\s*\n/);
  const scenesPart = parts[0] || '';
  const recapPart = parts[1] || '';

  const scenes = [];
  let cur = null;
  for (const rawLine of scenesPart.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    const sm = line.match(/^\[Scene:\s*(.+?)\s*(?:\|\s*(.+?))?\]$/);
    if (sm) {
      cur = {
        id: `v${num}-s${scenes.length + 1}`,
        index: scenes.length + 1,
        title: sm[1].trim(),
        cast: (sm[2] || '').trim(),
        bullets: [],
        quotes: []
      };
      scenes.push(cur);
      continue;
    }
    if (!cur) continue;
    if (line.startsWith('◦')) {
      cur.bullets.push({ sub: true, text: line.slice(1).trim() });
    } else if (line.startsWith('•')) {
      const body = line.slice(1).trim();
      const qm = body.match(/^([^:[\]]{1,65}?)\s*\[([^\]]+)\]:\s*(.+)$/);
      if (qm && /["“”]/.test(qm[3])) {
        cur.quotes.push({ speaker: qm[1].trim(), emotion: qm[2].trim(), text: qm[3].trim() });
      } else {
        cur.bullets.push({ sub: false, text: body });
      }
    } else {
      cur.bullets.push({ sub: false, text: line });
    }
  }

  const rHead = recapPart.match(/^Canon State & Lore Recap[^\n]*/m);
  const recapTitle = rHead ? rHead[0].trim() : `Canon State & Lore Recap (${meta.chapters})`;
  const recapSections = [];
  let curSec = null;
  for (const rawLine of recapPart.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('Canon State & Lore Recap')) continue;
    if (!line.startsWith('•') && !line.startsWith('◦') && line.endsWith(':') && line.length < 62) {
      curSec = { heading: line.slice(0, -1).trim(), items: [] };
      recapSections.push(curSec);
    } else if (curSec) {
      if (line.startsWith('◦')) curSec.items.push({ sub: true, text: line.slice(1).trim() });
      else if (line.startsWith('•')) curSec.items.push({ sub: false, text: line.slice(1).trim() });
      else curSec.items.push({ sub: false, text: line });
    }
  }
  return { ...meta, scenes, recapTitle, recapSections };
}

function parseCharactersText(rawText) {
  const raw = normText(rawText).trim();
  const blocks = raw.split(/\n(?=\d{1,2}\.\s)/).filter(Boolean);
  const usedSlugs = new Set();
  return blocks.map((block) => {
    const lines = block.trim().split('\n').map((l) => l.trim()).filter(Boolean);
    const hm = lines[0].match(/^(\d+)\.\s*(.+)$/);
    const num = hm ? parseInt(hm[1], 10) : 0;
    const name = hm ? hm[2].trim() : lines[0];
    const fields = {};
    for (let i = 1; i < lines.length; i++) {
      const fm = lines[i].replace(/^•\s*/, '').match(/^([^:]+):\s*(.+)$/);
      if (fm) fields[fm[1].trim()] = fm[2].trim();
    }
    const statusKey = Object.keys(fields).find((k) => /^status/i.test(k)) || 'Status';
    const statusRaw = fields[statusKey] || 'Unknown';
    const sLow = statusRaw.toLowerCase();
    const statusCat = sLow.startsWith('alive') ? 'alive' : (sLow.startsWith('deceased') ? 'dead' : 'other');
    const grp = CHAR_GROUPS.find((g) => g.ids.includes(num)) || CHAR_GROUPS[0];
    let slug = slugify(name) || `char-${num}`;
    if (usedSlugs.has(slug)) slug = `${slug}-${num}`;
    usedSlugs.add(slug);
    return {
      num, name, slug, fields, statusKey, statusRaw, statusCat,
      groupSlug: grp.slug,
      groupTitle: grp.shortTitle
    };
  });
}

// ---------- Build Start ----------
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });

// Copy CSS, JS, icons, favicon & Google verification file
fs.copyFileSync(path.join(ROOT, 'src/assets/styles.css'), path.join(DIST, 'assets/styles.css'));
fs.copyFileSync(path.join(ROOT, 'src/assets/app.js'), path.join(DIST, 'assets/app.js'));
fs.copyFileSync(path.join(ROOT, 'src/assets/rpg.js'), path.join(DIST, 'assets/rpg.js'));
const iconsDir = path.join(ROOT, 'src/assets/icons');
if (fs.existsSync(iconsDir)) {
  fs.cpSync(iconsDir, path.join(DIST, 'assets/icons'), { recursive: true });
}
const iconSrc = path.join(ROOT, 'src/assets/favicon.jpg');
if (fs.existsSync(iconSrc)) {
  fs.copyFileSync(iconSrc, path.join(DIST, 'assets/favicon.jpg'));
}
const verifySrc = path.join(ROOT, SITE.googleVerifyFile);
if (fs.existsSync(verifySrc)) {
  fs.copyFileSync(verifySrc, path.join(DIST, SITE.googleVerifyFile));
}

// Parse all source files (fail loudly if any required source is missing)
const MAX_VOL = VOL_META.length;
const volumes = [];
for (let n = 1; n <= MAX_VOL; n++) {
  const found = readSource(FILE_SOURCES[n]);
  if (!found) {
    console.error(`ERROR: Missing source text file for Volume ${n}. Tried: ${FILE_SOURCES[n].join(', ')}`);
    process.exit(1);
  }
  const parsed = parseVolumeText(n, found.text);
  if (!parsed.scenes.length) {
    console.error(`ERROR: Volume ${n} (${found.name}) parsed 0 scenes.`);
    process.exit(1);
  }
  volumes.push(parsed);
}

const charFound = readSource(FILE_SOURCES.chars);
if (!charFound) {
  console.error(`ERROR: Missing character file. Tried: ${FILE_SOURCES.chars.join(', ')}`);
  process.exit(1);
}
const characters = parseCharactersText(charFound.text);
if (!characters.length) {
  console.error(`ERROR: Character file (${charFound.name}) parsed 0 cards.`);
  process.exit(1);
}

// Build lore rule entries from each volume's canon section
const loreEntries = [];
for (const vol of volumes) {
  const sec = vol.recapSections.find((s) => /New Devil Powers|World Rules/i.test(s.heading));
  if (!sec) continue;
  let cur = null;
  for (const item of sec.items) {
    if (!item.sub) {
      const ci = item.text.indexOf(':');
      const title = ci > 0 && ci < 68 ? item.text.slice(0, ci).trim() : item.text.slice(0, 52);
      const body = ci > 0 && ci < 68 ? item.text.slice(ci + 1).trim() : item.text;
      cur = { volNum: vol.num, chapters: vol.chapters, spoiler: vol.spoiler, title, body, subs: [] };
      loreEntries.push(cur);
    } else if (cur) {
      cur.subs.push(item.text);
    }
  }
}

const totalScenes = volumes.reduce((a, v) => a + v.scenes.length, 0);
const charCount = characters.length;
const indivCount = charCount >= 54 ? 61 : 53;
const sitemapUrls = [];
const searchIndex = [];
const flaggedQuotes = [];
const longDescriptions = [];

const checkDesc = (pagePath, desc) => {
  if (desc.length > 160) {
    longDescriptions.push(`${pagePath} (${desc.length} chars)`);
  }
  return desc;
};

const addSitemap = (p, priority = '0.8') => {
  sitemapUrls.push({ loc: absUrl(p), priority, lastmod: SITE.lastUpdated });
};

// Audit long quotes (> SITE.longQuoteWordLimit words)
for (const vol of volumes) {
  for (const sc of vol.scenes) {
    for (const q of sc.quotes) {
      const words = q.text.trim().split(/\s+/).filter(Boolean).length;
      if (words > SITE.longQuoteWordLimit) {
        flaggedQuotes.push(`Vol. ${vol.num} | ${sc.id} (${sc.title}) | ${q.speaker} [${q.emotion}] | ${words} words`);
      }
    }
  }
}

const extraAdHtml = (idx) => {
  const src = ADS.extraBannerSlots[idx];
  return src ? renderAdSlot('banner', src) : '';
};

// Targeted SEO titles & descriptions (all <= 145 chars)
const VOL_SEO = {
  1: {
    t: 'Bat Devil Arc & Intro (Vol. 1, Ch. 1–7) — Chainsaw Archive',
    d: 'Chainsaw Man Vol. 1 (Ch. 1–7): Denji & Pochita contract, yakuza debt, devil hunter pay, Makima, Power & Bat Devil arc recap.'
  },
  2: {
    t: 'Morino Hotel & Bat Fight (Vol. 2, Ch. 8–16) — Chainsaw Archive',
    d: 'Chainsaw Man Vol. 2 (Ch. 8–16): Bat & Leech Devils, Fox Devil Kon, Gun Devil wish, Nov. 18 casualties & Morino Hotel Floor 8.'
  },
  3: {
    t: 'Eternity Devil & Katana Ambush (Vol. 3, Ch. 17–25) — Chainsaw Archive',
    d: 'Chainsaw Man Vol. 3 (Ch. 17–25): Three-day Eternity Devil fight, Division 4 party, Shinkansen ambush & Himeno’s final contract.'
  },
  4: {
    t: 'Katana Man Counterattack (Vol. 4, Ch. 26–34) — Chainsaw Archive',
    d: 'Chainsaw Man Vol. 4 (Ch. 26–34): Makima’s Kyoto shrine ritual, Arai’s death, Kishibe’s training & Aki’s Future Devil contract.'
  },
  5: {
    t: 'Stronghold Raid & Reze Intro (Vol. 5, Ch. 35–43) — Chainsaw Archive',
    d: 'Chainsaw Man Vol. 5 (Ch. 35–43): Aki vs Ghost Devil, Katana Man defeat, Makima movie date & Denji meeting Reze in the rain.'
  },
  6: {
    t: 'Bomb Devil Arc Climax (Vol. 6, Ch. 44–52) — Chainsaw Archive',
    d: 'Chainsaw Man Vol. 6 (Ch. 44–52): Reze Bomb hybrid fight, Typhoon Devil hurricane, ocean battle & Café Crossroads ambush.'
  },
  7: {
    t: 'International Assassins Arc (Vol. 7, Ch. 53–61) — Chainsaw Archive',
    d: 'Chainsaw Man Vol. 7 (Ch. 53–61): Immortal Brothers, Kurose & Tendo, Yoshida, Quanxi, Santa Claus, Curse nail & doll swarm.'
  },
  8: {
    t: 'Darkness Devil & Hell Arc (Vol. 8, Ch. 62–70) — Chainsaw Archive',
    d: 'Chainsaw Man Vol. 8 recap: Hell Devil, Primal Darkness Devil, Beam, Violence, Pingtsi, Long, Cosmo Halloween & Quanxi decapitation.'
  },
  9: {
    t: 'Gun Devil Arc (Vol. 9, Ch. 71–79): When Aki Dies & Gun Fiend',
    d: 'How long is the Gun Devil arc? 9 chapters (Vol. 9, Ch. 71–79). Sept. 12, 1997 attack, Makima’s 29th death & when Aki becomes Gun Fiend.'
  },
  10: {
    t: 'Control Devil Arc (Vol. 10, Ch. 80–88): Power, Hero of Hell & 7 Hybrids',
    d: 'Chainsaw Man Vol. 10 (Ch. 80–88): Power’s birthday death, Makima’s Prime Minister contract, Hero of Hell, Kobeni burger date & 7 Hybrids.'
  }
};

// ---------- 1. Home Page (/) ----------
addSitemap('/', '1.0');
writeFile('index.html', renderLayout({
  title: 'Chainsaw Archive — Chainsaw Man Part 1 (Vols. 1–10) Recaps, Deaths & RPG',
  description: checkDesc('/', `Chainsaw Man Part 1 (Vols. 1–10, Ch. 1–88): recaps, deaths in order, Power, Gun Devil timeline, Hero of Hell, free RPG & ${charCount} characters.`),
  canonicalPath: '/',
  activeNav: 'home',
  isHome: true,
  schemaGraph: [
    {
      '@type': 'WebSite',
      name: SITE.name,
      url: absUrl('/'),
      description: `Independent Chainsaw Man Part 1 (Vols. 1–10, Ch. 1–88) lore database, deaths, timeline, RPG & ${charCount} characters.`
    },
    {
      '@type': 'Article',
      headline: 'Chainsaw Archive: Chainsaw Man Part 1 (Volumes 1–10) Lore & Reference Hub',
      description: `Static reference archive covering Chainsaw Man Chapters 1–88 with original commentary, devil contract rules, deaths, timeline, and ${charCount} character cards.`,
      author: { '@type': 'Organization', name: 'Chainsaw Archive Editorial' },
      publisher: { '@type': 'Organization', name: SITE.name },
      mainEntityOfPage: absUrl('/'),
      dateModified: SITE.lastUpdated
    },
    {
      '@type': 'FAQPage',
      mainEntity: HOME_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a }
      }))
    }
  ],
  bottomNav: {
    left: { label: `← Vol. ${volumes.length}`, path: `/volumes/vol-${volumes.length}/` },
    mid: { label: 'Volumes', path: '/volumes/' },
    right: { label: 'Vol. 1 →', path: '/volumes/vol-1/' }
  },
  bodyHtml: `
    <section class="hero-card">
      <span class="hero-kicker">${esc(SITE.scopeNote)}</span>
      <h1 class="page-title">Chainsaw Archive</h1>
      <p>Scene-by-scene breakdowns, key dialogue quotes, death logs, devil contract rules, exact Gun Devil timeline, original commentary, and a spoiler-shielded ${charCount}-character encyclopedia across <strong>Chainsaw Man Part 1 Volumes 1–${volumes.length} (Ch. 1–88)</strong>.</p>
      <div class="stat-row">
        <div class="stat-box"><strong>${volumes.length} / 11</strong><span>Vols. Covered</span></div>
        <div class="stat-box"><strong>${totalScenes}</strong><span>Scenes</span></div>
        <div class="stat-box"><strong>${charCount}</strong><span>Char Cards</span></div>
      </div>
      <div style="margin:12px 0 4px;">
        <a class="support-btn" href="${esc(u('/rpg/'))}" style="padding:10px 15px;font-size:0.86rem;">🎮 Play in Chainsaw World (Free RPG)</a>
      </div>
      <div class="progress-wrap">
        <div class="progress-meta"><span>Your Reading Progress</span><strong id="home-progress-text">0 / ${volumes.length} Volumes (0%)</strong></div>
        <div class="progress-track"><div class="progress-fill" id="home-progress-fill"></div></div>
      </div>
    </section>

    <div class="quick-hub">
      <a class="hub-btn" href="${esc(u('/lore/deaths/'))}"><img class="hub-icon" src="${esc(u('/assets/icons/deaths.png'))}" alt="" width="64" height="64" loading="lazy" />Death List<span>Every Death (Ch. 1–88)</span></a>
      <a class="hub-btn" href="${esc(u('/lore/contracts-and-rules/'))}"><img class="hub-icon" src="${esc(u('/assets/icons/contracts.png'))}" alt="" width="64" height="64" loading="lazy" />Devil Rules<span>Contracts &amp; Costs</span></a>
      <a class="hub-btn" href="${esc(u('/lore/timeline/'))}"><img class="hub-icon" src="${esc(u('/assets/icons/timeline.png'))}" alt="" width="64" height="64" loading="lazy" />Timeline<span>Nov. 18 &amp; Sept. 12</span></a>
      <a class="hub-btn" href="${esc(u('/characters/'))}"><img class="hub-icon" src="${esc(u('/assets/icons/characters.png'))}" alt="" width="64" height="64" loading="lazy" />${charCount} Characters<span>Spoiler-Shielded</span></a>
    </div>

    ${renderAdSlot('native')}

    <h2 class="sec-title">Browse Volumes 1–${volumes.length}</h2>
    <div class="vol-grid">
      ${volumes.map((v) => `<a class="vol-card" href="${esc(u(`/volumes/${v.slug}/`))}">
        <div class="vol-card-top"><span>Volume ${v.num}<span data-vol-badge="${v.num}"></span></span><span>${esc(v.chapters)}</span></div>
        <h3>${esc(v.arc)}</h3>
        <p>${esc(v.shortDesc)}</p>
        <div class="vol-card-meta"><span>${v.scenes.length} Scenes</span><span style="color:var(--crimson);font-weight:700;">Read →</span></div>
      </a>`).join('')}
    </div>

    ${extraAdHtml(0)}

    <section aria-labelledby="faq-heading">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:24px 0 10px;">
        <h2 id="faq-heading" class="sec-title" style="margin:0;border:none;padding:0;">Fan Questions &amp; Lore FAQ</h2>
        <button type="button" class="spoiler-toggle" data-spoiler-toggle aria-pressed="false">👁️ Hide Spoilers</button>
      </div>
      ${renderFaqDetails(HOME_FAQS)}
    </section>
  `
}));

for (const f of HOME_FAQS) {
  searchIndex.push({
    kind: 'FAQ',
    title: f.q,
    meta: 'Homepage FAQ',
    text: f.a,
    href: '/#faq-heading',
    spoiler: f.spoiler,
    vol: f.spoiler ? 10 : 1
  });
}

// ---------- 2. Volumes Index (/volumes/) ----------
addSitemap('/volumes/', '0.9');
writeFile('volumes/index.html', renderLayout({
  title: 'All Volumes 1–10 (Ch. 1–88) — Chainsaw Man Recaps | Chainsaw Archive',
  description: checkDesc('/volumes/', 'Browse Chainsaw Man Volumes 1–10 (Ch. 1–88) recaps, dialogue quotes, canon state logs, and commentary. Vol. 11 finale coming soon.'),
  canonicalPath: '/volumes/',
  activeNav: 'volumes',
  schemaGraph: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Volumes 1–10', path: '/volumes/' }])],
  bottomNav: {
    left: { label: '← Home', path: '/' },
    mid: { label: 'Lore', path: '/lore/' },
    right: { label: 'Vol. 1 →', path: '/volumes/vol-1/' }
  },
  bodyHtml: `
    ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: 'Volumes 1–10', path: '/volumes/' }])}
    <h1 class="page-title">Volumes 1–10 Archive</h1>
    <p class="page-subtitle">${esc(SITE.scopeNote)}</p>
    <div class="notice-box"><strong>Scope Note:</strong> Chainsaw Man Part 1 totals 11 volumes (97 chapters). This archive currently covers <strong>Volumes 1–10 (Ch. 1–88)</strong>; Volume 11 (Ch. 89–97 finale) is next.</div>
    <div class="vol-grid">
      ${volumes.map((v) => `<a class="vol-card" href="${esc(u(`/volumes/${v.slug}/`))}">
        <div class="vol-card-top"><span>Volume ${v.num}</span><span>${esc(v.chapters)}</span></div>
        <h3>${esc(v.arc)}</h3>
        <p>${esc(v.shortDesc)}</p>
        <div class="vol-card-meta"><span>${v.scenes.length} Scenes</span><span style="color:var(--crimson);font-weight:700;">Read →</span></div>
      </a>`).join('')}
    </div>
    ${renderAdSlot('native')}
  `
}));

// ---------- 3. Individual Volume Pages (/volumes/vol-1/ ... /volumes/vol-10/) ----------
for (let i = 0; i < volumes.length; i++) {
  const v = volumes[i];
  const seo = VOL_SEO[v.num] || {
    t: `Vol. ${v.num}: ${v.arc} (${v.chapters}) — Chainsaw Archive`,
    d: `Chainsaw Man Vol. ${v.num}: ${v.arc} (${v.chapters}) recap, key quotes, deaths, devil rules & analysis.`
  };
  const prev = i > 0 ? { label: `Vol. ${v.num - 1}: ${volumes[i - 1].arc}`, path: `/volumes/vol-${v.num - 1}/` } : null;
  const next = i < volumes.length - 1 ? { label: `Vol. ${v.num + 1}: ${volumes[i + 1].arc}`, path: `/volumes/vol-${v.num + 1}/` } : { label: 'Part 1 Death List', path: '/lore/deaths/' };
  const volPath = `/volumes/${v.slug}/`;
  addSitemap(volPath, v.num >= 7 ? '0.95' : '0.85');

  const bn = {
    left: v.num === 1 ? { label: '← Home', path: '/' } : { label: `← Vol. ${v.num - 1}`, path: `/volumes/vol-${v.num - 1}/` },
    mid: v.num === 1 ? { label: 'All Volumes', path: '/volumes/' } : { label: 'Home', path: '/' },
    right: v.num < volumes.length ? { label: `Vol. ${v.num + 1} →`, path: `/volumes/vol-${v.num + 1}/` } : { label: 'Deaths →', path: '/lore/deaths/' }
  };

  const relatedLoreLabels = {
    'contracts-and-rules': 'Contracts & Rules',
    'major-devils': 'Major Devils',
    deaths: 'Death List',
    timeline: 'Timeline'
  };

  const quickAnswerBox = v.num === 10 ? `
    <section class="prose-card" aria-label="Quick Answers">
      <h2>Volume 10 — Quick Answers</h2>
      <ul>
        <li><strong>What happens to Power?</strong> Makima kills Power with <em>“Bang.”</em> outside her front door while Power holds Denji’s 17th birthday cake.</li>
        <li><strong>Why can’t Kishibe kill Makima?</strong> Her contract with the Prime Minister transfers any attack on her into illnesses and accidents among Japanese citizens.</li>
        <li><strong>Who returns in Division 5?</strong> All seven Weapon Hybrids: Reze (Bomb), Quanxi (Crossbow), Samurai Sword, Spear, Whip, Longsword, and Flamethrower.</li>
      </ul>
    </section>` : (v.num === 9 ? `
    <section class="prose-card" aria-label="Quick Answers">
      <h2>Gun Devil Arc — Quick Answers</h2>
      <ul>
        <li><strong>How long is the Gun Devil arc?</strong> <strong>9 chapters</strong> in this volume (<strong>Vol. 9, Ch. 71–79</strong>).</li>
        <li><strong>When does the Gun Devil appear?</strong> Off the coast of Nikaho, Akita Prefecture on <strong>September 12, 1997 at 3:18:21 PM</strong>.</li>
        <li><strong>When does Makima die &amp; Aki become the Gun Fiend?</strong> Makima suffers her <strong>29th recorded death</strong> and Aki is listed dead at <strong>3:18:26 PM</strong>; that same evening, the fleeing Gun Devil possesses Aki’s corpse as the Gun Fiend.</li>
      </ul>
    </section>` : (v.num === 1 ? `
    <section class="prose-card" aria-label="Quick Answers">
      <h2>Devil Hunter Pay (Vol. 1 Quick Fact)</h2>
      <ul>
        <li><strong>Freelance devil pay:</strong> Denji says killing one devil is usually about <strong>¥300,000</strong>; the Tomato Devil paid <strong>¥400,000</strong> before the yakuza took loan payments and fees, leaving only <strong>¥70,000</strong>.</li>
        <li><strong>Compared to tree-cutting:</strong> Denji earned only <strong>¥60,000/month</strong> cutting trees while facing a <strong>¥38,040,000</strong> yakuza debt.</li>
      </ul>
    </section>` : ''));

  writeFile(`volumes/${v.slug}/index.html`, renderLayout({
    title: seo.t,
    description: checkDesc(volPath, seo.d),
    canonicalPath: volPath,
    activeNav: v.slug,
    schemaGraph: [
      breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Volumes', path: '/volumes/' },
        { name: `Vol. ${v.num}: ${v.arc}`, path: volPath }
      ]),
      {
        '@type': 'Article',
        headline: `Chainsaw Man Volume ${v.num}: ${v.arc} (${v.chapters})`,
        description: v.shortDesc,
        author: { '@type': 'Organization', name: 'Chainsaw Archive Editorial' },
        publisher: { '@type': 'Organization', name: SITE.name },
        mainEntityOfPage: absUrl(volPath),
        dateModified: SITE.lastUpdated
      }
    ],
    bottomNav: bn,
    bodyHtml: `
      ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: 'Volumes', path: '/volumes/' }, { name: `Vol. ${v.num}`, path: volPath }])}
      <h1 class="page-title">Vol. ${v.num}: ${esc(v.arc)} (${esc(v.chapters)})</h1>
      <p class="page-subtitle">Chapter-by-Chapter Breakdown • ${v.scenes.length} Scenes</p>

      <div class="vol-actions">
        <button type="button" class="action-pill" data-mark-read="${v.num}">○ Mark Volume Read</button>
        <button type="button" class="action-pill" data-save-vol="${v.num}">📑 Save Volume</button>
        <button type="button" class="action-pill" data-copy-url="${esc(u(volPath))}">🔗 Share Link</button>
      </div>

      <section class="tldr-card" aria-label="Quick TL;DR">
        <span class="badge-red">Quick TL;DR</span>
        <ul>${v.tldr.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
      </section>

      ${quickAnswerBox}

      <div class="link-chips" aria-label="Related characters and lore">
        ${v.groups.map((gs) => {
          const grp = CHAR_GROUPS.find((g) => g.slug === gs);
          return grp ? `<a class="chip-tool" href="${esc(u(`/characters/${grp.slug}/`))}">👥 ${esc(grp.shortTitle)}</a>` : '';
        }).join('')}
        ${v.loreLinks.map((ls) => `<a class="chip-tool" href="${esc(u(`/lore/${ls}/`))}">📜 ${esc(relatedLoreLabels[ls] || ls)}</a>`).join('')}
      </div>

      ${renderAdSlot('native')}

      <div class="scene-toolbar">
        <label for="scene-jump-select" class="sr-only">Jump to Scene</label>
        <select id="scene-jump-select" class="search-input" style="max-width:310px;padding-left:10px;">
          <option value="">Jump to Scene (${v.scenes.length})…</option>
          ${v.scenes.map((sc) => `<option value="${esc(sc.id)}">Scene ${sc.index}: ${esc(sc.title.slice(0, 48))}</option>`).join('')}
        </select>
        <div style="display:flex;gap:6px;">
          <button type="button" class="mini-btn" data-expand-all>Expand All</button>
          <button type="button" class="mini-btn" data-collapse-all>Collapse All</button>
        </div>
      </div>

      <div class="accordion-list">
        ${v.scenes.map((sc, idx) => renderSceneDetails(v.num, sc, idx === 0)).join('')}
      </div>

      ${extraAdHtml(0)}

      <section class="recap-section" aria-label="Canon State and Lore Recap">
        <span class="badge-red">${esc(v.recapTitle)}</span>
        ${v.recapSections.map((sec) => `<div class="recap-block">
          <h2 class="recap-heading${/Unconfirmed/i.test(sec.heading) ? ' amber' : ''}">${esc(sec.heading)}</h2>
          <ul class="recap-list">${sec.items.map((it) => `<li class="${it.sub ? 'sub-bullet' : ''}">${formatBoldLead(it.text)}</li>`).join('')}</ul>
        </div>`).join('')}
        ${(v.num === 6 || v.num === 8 || v.num === 10) ? `<p class="notice-box" style="margin:12px 0 0;"><strong>Hybrid Canon Note:</strong> Weapon Hybrids (${v.num === 6 ? 'Reze' : (v.num === 8 ? 'Quanxi' : 'all 7 Division 5 Hybrids')}) are effectively immortal and regenerate when revived. See the <a href="${esc(u('/lore/deaths/'))}">Part 1 Death List</a>.</p>` : ''}
      </section>

      <section class="take-card" aria-label="Original editorial analysis">
        <div class="take-label">My Take / Analysis</div>
        ${v.take.map((p) => `<p>${esc(p)}</p>`).join('')}
      </section>

      ${renderPager(prev, next)}
    `
  }));

  for (const sc of v.scenes) {
    searchIndex.push({
      kind: 'Scene',
      title: `Scene ${sc.index}: ${sc.title}`,
      meta: `Volume ${v.num} • ${v.chapters}`,
      text: `${sc.cast} ${sc.bullets.map((b) => b.text).join(' ')} ${sc.quotes.map((q) => `${q.speaker}: ${q.text}`).join(' ')}`,
      href: `/volumes/${v.slug}/#${sc.id}`,
      spoiler: v.spoiler,
      vol: v.num
    });
  }
}

// ---------- 4. Characters Directory + 4 Grouped Faction Pages ----------
addSitemap('/characters/', '0.9');
writeFile('characters/index.html', renderLayout({
  title: `${charCount} Characters Encyclopedia (Spoiler Shield) — Chainsaw Archive`,
  description: checkDesc('/characters/', `${charCount} Chainsaw Man character cards (${indivCount} individuals) with powers, statuses & spoiler shields across Division 4, Hybrids, Assassins & Devils.`),
  canonicalPath: '/characters/',
  activeNav: 'characters',
  schemaGraph: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: `Characters (${charCount})`, path: '/characters/' }])],
  bottomNav: {
    left: { label: '← Volumes', path: '/volumes/' },
    mid: { label: 'Home', path: '/' },
    right: { label: 'Lore →', path: '/lore/' }
  },
  bodyHtml: `
    ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: `Characters (${charCount})`, path: '/characters/' }])}
    <h1 class="page-title">${charCount} Characters Encyclopedia</h1>
    <p class="page-subtitle">Updated Through Volume 10 • ${charCount} Cards (${indivCount} Individuals) • Spoiler Shield</p>
    <div class="notice-box"><strong>Canon Note:</strong> Spoiler-shielded updates cover through <strong>Volume 10 (Ch. 88)</strong>. Five cards pair two characters each (<code>#25</code>, <code>#27</code>, <code>#32</code>, <code>#46</code>, <code>#48</code>) and <code>#54</code> groups three (Virtue, Seraphim &amp; Dominion).</div>

    <div class="link-chips" aria-label="Character group pages">
      ${CHAR_GROUPS.map((g) => `<a class="chip-tool" href="${esc(u(`/characters/${g.slug}/`))}">${esc(g.shortTitle)} (${g.ids.length})</a>`).join('')}
    </div>

    <label for="char-filter-input" class="sr-only">Filter characters</label>
    <input type="search" id="char-filter-input" class="search-input" style="padding-left:12px;margin-bottom:10px;" placeholder="Filter by name, devil, power, role..." />

    <div class="filter-bar">
      <button type="button" class="filter-chip active" data-cfilter="all">All (${charCount})</button>
      <button type="button" class="filter-chip" data-cfilter="alive">Alive</button>
      <button type="button" class="filter-chip" data-cfilter="dead">Deceased</button>
      <button type="button" class="filter-chip" data-cfilter="other">Captured / Unconfirmed</button>
      ${CHAR_GROUPS.map((g) => `<button type="button" class="filter-chip" data-cfilter="${esc(g.slug)}">${esc(g.shortTitle)}</button>`).join('')}
      <button type="button" class="spoiler-toggle" data-spoiler-toggle aria-pressed="false">👁️ Hide Spoilers</button>
    </div>

    <p style="font-size:0.78rem;color:var(--muted);margin:0 0 12px;">Showing <strong id="char-count-num" style="color:#fff;">${charCount}</strong> of ${charCount} cards.</p>

    <div class="char-grid" id="char-grid-host">
      ${characters.map(renderCharacterCard).join('')}
    </div>

    ${renderAdSlot('native')}
  `
}));

for (let i = 0; i < CHAR_GROUPS.length; i++) {
  const grp = CHAR_GROUPS[i];
  const groupChars = characters.filter((c) => grp.ids.includes(c.num));
  const grpPath = `/characters/${grp.slug}/`;
  const prev = i > 0 ? { label: CHAR_GROUPS[i - 1].shortTitle, path: `/characters/${CHAR_GROUPS[i - 1].slug}/` } : { label: `All ${charCount} Characters`, path: '/characters/' };
  const next = i < CHAR_GROUPS.length - 1 ? { label: CHAR_GROUPS[i + 1].shortTitle, path: `/characters/${CHAR_GROUPS[i + 1].slug}/` } : { label: 'Lore & Rules', path: '/lore/' };
  addSitemap(grpPath, '0.85');

  writeFile(`characters/${grp.slug}/index.html`, renderLayout({
    title: `${grp.title} — Chainsaw Man Characters | Chainsaw Archive`,
    description: checkDesc(grpPath, `Browse ${groupChars.length} Chainsaw Man profiles in ${grp.shortTitle}: roles, combat powers & spoiler-shielded statuses through Vol. 10.`),
    canonicalPath: grpPath,
    activeNav: 'characters',
    schemaGraph: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Characters', path: '/characters/' }, { name: grp.shortTitle, path: grpPath }])],
    bottomNav: {
      left: { label: `← ${prev.label}`, path: prev.path },
      mid: { label: 'Home', path: '/' },
      right: { label: `${next.label} →`, path: next.path }
    },
    bodyHtml: `
      ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: 'Characters', path: '/characters/' }, { name: grp.shortTitle, path: grpPath }])}
      <h1 class="page-title">${esc(grp.title)}</h1>
      <p class="page-subtitle">${groupChars.length} Character Cards • Updated Through Vol. 10</p>
      <div class="vol-actions">
        <a class="action-pill" href="${esc(u('/characters/'))}">← All ${charCount} Cards</a>
        <button type="button" class="spoiler-toggle" style="margin-left:0;" data-spoiler-toggle aria-pressed="false">👁️ Hide Spoilers</button>
      </div>
      <p style="font-size:0.9rem;color:#d1d5db;margin:0 0 14px;">${esc(grp.intro)}</p>
      <div class="char-grid">
        ${groupChars.map(renderCharacterCard).join('')}
      </div>
      ${renderAdSlot('native')}
      ${renderPager(prev, next)}
    `
  }));
}

for (const c of characters) {
  searchIndex.push({
    kind: 'Character',
    title: `#${c.num} ${c.name}`,
    meta: `${c.groupTitle} • Vol. 10 Updated`,
    text: `${Object.values(c.fields).join(' ')} ${CHAR_UPDATES[c.num] || ''}`,
    href: `/characters/${c.groupSlug}/#${c.slug}`,
    spoiler: true,
    vol: c.num >= 49 ? 10 : (c.num <= 9 ? 1 : (c.num <= 16 ? 4 : (c.num <= 28 ? 5 : (c.num <= 38 ? 7 : 1))))
  });
}

// ---------- 5. Lore Hub & Sub-Pages (/lore/*) ----------
addSitemap('/lore/', '0.9');
writeFile('lore/index.html', renderLayout({
  title: 'Lore, Devil Contracts, Deaths & Timeline — Chainsaw Archive',
  description: checkDesc('/lore/', 'Explore Chainsaw Man Part 1 (Vols. 1–10) devil contracts, world rules, major devils, deaths in order & the 1997 timeline.'),
  canonicalPath: '/lore/',
  activeNav: 'lore',
  schemaGraph: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Lore & Rules', path: '/lore/' }])],
  bottomNav: {
    left: { label: '← Characters', path: '/characters/' },
    mid: { label: 'Home', path: '/' },
    right: { label: 'Contracts →', path: '/lore/contracts-and-rules/' }
  },
  bodyHtml: `
    ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: 'Lore & Rules', path: '/lore/' }])}
    <h1 class="page-title">Lore &amp; World Rules Hub</h1>
    <p class="page-subtitle">Structured Reference Guides • ${esc(SITE.scopeShort)}</p>
    <div class="vol-grid">
      <a class="vol-card" href="${esc(u('/lore/contracts-and-rules/'))}">
        <div class="vol-card-top"><span>Guide 1</span><span>Vols. 1–10</span></div>
        <h3>Devil Contracts &amp; Rules</h3>
        <p>Fear-power scaling, binding contract law, Prime Minister contract, reincarnation cycle, and every compiled rule across Volumes 1–10.</p>
      </a>
      <a class="vol-card" href="${esc(u('/lore/major-devils/'))}">
        <div class="vol-card-top"><span>Guide 2</span><span>High Spoilers</span></div>
        <h3>Major Devils &amp; Hybrids</h3>
        <p>Makima (Control Devil), Hero of Hell erasure, Darkness Devil, Gun Devil 20% rules, Doll Devil, Cosmos Fiend, and all 7 Hybrids.</p>
      </a>
      <a class="vol-card" href="${esc(u('/lore/deaths/'))}">
        <div class="vol-card-top"><span>Guide 3</span><span>Vols. 1–10</span></div>
        <h3>Part 1 Death List</h3>
        <p>Every confirmed human, devil, fiend, and assassin death (Ch. 1–88), including Power and Weapon Hybrid notes.</p>
      </a>
      <a class="vol-card" href="${esc(u('/lore/timeline/'))}">
        <div class="vol-card-top"><span>Guide 4</span><span>Exact Dates</span></div>
        <h3>Chronology &amp; Sept. 12, 1997</h3>
        <p>November 18 global casualties, Vols. 1–8 order, second-by-second Nikaho battle, and Vol. 10 aftermath.</p>
      </a>
    </div>
    ${renderAdSlot('native')}
  `
}));

// /lore/contracts-and-rules/
addSitemap('/lore/contracts-and-rules/', '0.95');
writeFile('lore/contracts-and-rules/index.html', renderLayout({
  title: 'Devil Contracts, Costs & World Rules (Vols. 1–10) — Chainsaw Archive',
  description: checkDesc('/lore/contracts-and-rules/', 'All Chainsaw Man devil contracts, costs & rules (Vols. 1–10): Pochita, Fox, Ghost, Curse, Future, Prime Minister, Hell & Gun Devil.'),
  canonicalPath: '/lore/contracts-and-rules/',
  activeNav: 'lore',
  schemaGraph: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Lore', path: '/lore/' }, { name: 'Contracts & Rules', path: '/lore/contracts-and-rules/' }])],
  bottomNav: {
    left: { label: '← Lore Hub', path: '/lore/' },
    mid: { label: 'Home', path: '/' },
    right: { label: 'Major Devils →', path: '/lore/major-devils/' }
  },
  bodyHtml: `
    ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: 'Lore', path: '/lore/' }, { name: 'Contracts & Rules', path: '/lore/contracts-and-rules/' }])}
    <h1 class="page-title">Devil Contracts &amp; World Rules</h1>
    <p class="page-subtitle">Costs, Laws &amp; Compiled Volume Rules (Ch. 1–88)</p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Contract / Devil</th><th>User(s)</th><th>Price Paid</th><th>Ability</th></tr></thead>
        <tbody>
          <tr><td><strong>Pochita (Chainsaw)</strong></td><td><a href="${esc(u('/characters/public-safety/#denji-chainsaw-man'))}">Denji</a></td><td>Live a normal life / show dreams</td><td>Fuses as heart; breaking contract unleashes Hero of Hell</td></tr>
          <tr><td><strong>Prime Minister Contract</strong></td><td><a href="${esc(u('/characters/public-safety/#makima'))}">Makima</a></td><td>Japanese citizens suffer harm</td><td>Transfers attacks on Makima into illnesses/accidents</td></tr>
          <tr><td><strong>Fox Devil (“Kon”)</strong></td><td>Aki, Nomo, Arai, Nakamura</td><td>Arm skin, topknot, body parts</td><td>White fox head swallows foes (blocks hybrids / picky about looks)</td></tr>
          <tr><td><strong>Ghost Devil</strong></td><td><a href="${esc(u('/characters/public-safety/#himeno'))}">Himeno</a></td><td>Right eye (later entire body)</td><td>Invisible arm; full form sees only fear</td></tr>
          <tr><td><strong>Curse Devil</strong></td><td>Aki / Master &amp; Tolka</td><td>Huge lifespan loss / Finger sensation</td><td>Aki: 3 stabs (“3–2–1–0”); Master: 4 nail pricks (“Zero!”)</td></tr>
          <tr><td><strong>Future Devil</strong></td><td><a href="${esc(u('/characters/public-safety/#aki-hayakawa'))}">Aki</a> (2 others paid heavily)</td><td>Lives in Aki’s right eye</td><td>Sees seconds ahead; eager to watch Aki die horribly</td></tr>
          <tr><td><strong>Snake Devil</strong></td><td>Akane Sawatari</td><td>Blackened fingernails, nosebleed</td><td>Manifests tail/full serpent; swallows &amp; regurgitates devils</td></tr>
          <tr><td><strong>Skin Devil</strong></td><td>Three Immortal Brothers</td><td>Unstated in Vols. 1–10</td><td>Touch corpse face to steal exact appearance</td></tr>
          <tr><td><strong>Stone Devil</strong></td><td>Kusakabe</td><td>Unstated in Vols. 1–10</td><td>Petrifies targets (requires summoning circle; fickle)</td></tr>
          <tr><td><strong>Octopus Devil</strong></td><td>Hirofumi Yoshida</td><td>Unstated in Vols. 1–10</td><td>Massive tentacles + blinding black ink</td></tr>
          <tr><td><strong>Mold Contract</strong></td><td>Kato &amp; Tanabe (Div. 2)</td><td>Biting own wrist</td><td>Lethal mold in living heart/intestines (fails on severed parts)</td></tr>
          <tr><td><strong>Hell Devil</strong></td><td>Master / Makima / Kishibe’s team</td><td>Heart + 3 kids / Tolka / slit throats</td><td>Transports targets inside a building to/from Hell</td></tr>
          <tr><td><strong>Claw, Knife &amp; Needle</strong></td><td>Kishibe</td><td>Almost entire body spent</td><td>Dangerous contracts; barely anything left to pay</td></tr>
          <tr><td><strong>Gun Devil</strong></td><td>Yakuza / U.S. President</td><td>¥20,000 / 1 yr per American</td><td>Illegal firearms / 20% Gun Devil vs. Makima</td></tr>
        </tbody>
      </table>
    </div>
    ${renderAdSlot('native')}
    <h2 class="sec-title">Compiled Volume Rules (Volumes 1–${volumes.length})</h2>
    ${loreEntries.map((e, idx) => `<article class="lore-card" id="lore-rule-${idx + 1}">
      <a class="lore-vol-tag" href="${esc(u(`/volumes/vol-${e.volNum}/`))}">Vol. ${e.volNum} • ${esc(e.chapters)}</a>
      <h3>${esc(e.title)}</h3>
      <p>${esc(e.body)}</p>
      ${e.subs.length ? `<ul>${e.subs.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
    </article>`).join('')}
    ${renderPager({ label: 'Lore Hub', path: '/lore/' }, { label: 'Major Devils', path: '/lore/major-devils/' })}
  `
}));

loreEntries.forEach((e, idx) => {
  searchIndex.push({
    kind: 'Lore',
    title: e.title,
    meta: `Vol. ${e.volNum} Rule • ${e.chapters}`,
    text: `${e.body} ${e.subs.join(' ')}`,
    href: `/lore/contracts-and-rules/#lore-rule-${idx + 1}`,
    spoiler: e.spoiler,
    vol: e.volNum
  });
});

// /lore/major-devils/
addSitemap('/lore/major-devils/', '0.9');
writeFile('lore/major-devils/index.html', renderLayout({
  title: 'Major Devils & Weapon Hybrids Explained (Vols. 1–10) — Chainsaw Archive',
  description: checkDesc('/lore/major-devils/', 'Chainsaw Man major devils & hybrids (Vols. 1–10): Makima, Hero of Hell erasure, Darkness Devil, Gun Devil 20% & all 7 Weapon Hybrids.'),
  canonicalPath: '/lore/major-devils/',
  activeNav: 'lore',
  schemaGraph: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Lore', path: '/lore/' }, { name: 'Major Devils', path: '/lore/major-devils/' }])],
  bottomNav: {
    left: { label: '← Contracts', path: '/lore/contracts-and-rules/' },
    mid: { label: 'Home', path: '/' },
    right: { label: 'Deaths →', path: '/lore/deaths/' }
  },
  bodyHtml: `
    ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: 'Lore', path: '/lore/' }, { name: 'Major Devils', path: '/lore/major-devils/' }])}
    <h1 class="page-title">Major Devils &amp; Weapon Hybrids</h1>
    <p class="page-subtitle">High-Tier Threats Through Chapter 88</p>
    <div class="notice-box"><strong>⚠️ Major Spoilers:</strong> Covers reveals through Volume 10 (Ch. 88), including Hero of Hell erasure and Division 5’s seven Weapon Hybrids.</div>
    <article class="lore-card"><a class="lore-vol-tag" href="${esc(u('/volumes/vol-10/'))}">True Form • Vol. 10</a><h3>Chainsaw Man (Hero of Hell)</h3><p>Unleashed when Pochita’s contract with Denji (“live a normal life”) breaks. Clad in black jagged armor with four chainsaw arms and an intestinal scarf. Devils he eats have their <strong>names and concepts erased</strong> from past, present, and memory (previously erasing Nazis, WWII, nuclear weapons, AIDS, Mount Hio, SOA, Arnolone Syndrome, humanity’s sixth sense, a mind-breaking star, and four non-death ends of life). Can hurl his heart from space and regenerate his body upon reentry.</p></article>
    <article class="lore-card"><a class="lore-vol-tag" href="${esc(u('/volumes/vol-10/'))}">Control Devil • Vol. 4, 6, 8, 9 &amp; 10</a><h3>Makima</h3><ul><li>Forces anyone she views as lesser to obey absolute orders (<em>“This is an order”</em>, <em>“Down”</em>) and suppresses memories.</li><li><strong>Prime Minister Contract:</strong> Transfers attacks on her into illnesses and accidents among Japanese citizens.</li><li>Remote crushing from Kyoto, hearing via rats/birds, rat swarms, Princi’s zipper portal, and chained antemortem contracts (Angel, Spider, Future, Snake, Punishment).</li><li>Commands both 8 kneeling followers (Power, Princi, Angel, Virtue, Seraphim, Galgali [Violence], Dominion, Beam) and Division 5’s 7 Weapon Hybrids.</li></ul></article>
    <article class="lore-card"><a class="lore-vol-tag" href="${esc(u('/volumes/vol-8/'))}">Primal Fear • Vol. 8</a><h3>Darkness Devil</h3><p>Transcendent Hell devil that has never once experienced death and surpasses the Gun Devil. Severs everyone’s arms instantaneously, slices via invisible attacks and garbled demonic speech, shatters the Stone Devil and Kusakabe, and impales victims with a bell-hung sword. Eating its flesh grants instant regeneration inside darkness—countered by intense bright light and fire.</p></article>
    <article class="lore-card"><a class="lore-vol-tag" href="${esc(u('/volumes/vol-9/'))}">Geopolitics &amp; Attack • Vol. 2, 5 &amp; 9</a><h3>Gun Devil (20% Manifestation)</h3><ul><li>Already defeated and confined unconsciously long before Part 1; governments secretly manufacture guns while blaming Gun Devil contracts.</li><li>Body split: <strong>20%</strong> USA, <strong>28%</strong> Soviets, <strong>11%</strong> China, <strong>4%</strong> others, <strong>37%</strong> devil-held flesh fragments.</li><li>Sept. 12, 1997 rules: headshots every adult male (~1,000m) and child 0–12 (~1,500m) at 3:18:21 PM; heart-shots living beings born Jan/Feb/Mar/May/Jun/Aug/Sep/Nov/Dec (~1km) at 3:18:24 PM.</li></ul></article>
    ${renderAdSlot('native')}
    <article class="lore-card"><a class="lore-vol-tag" href="${esc(u('/volumes/vol-8/'))}">Vol. 7 &amp; 8</a><h3>Doll Devil / Santa Claus (Master) &amp; Cosmos Fiend</h3><p><strong>Doll Devil:</strong> Builds “sophisticated dolls” from adoration, worship, pity, and guilt; spreads pain across dolls; turns touched humans into blade-armed dolls (fiends/hybrids immune); converts corpses; heals rapidly in darkness after eating Darkness flesh.<br/><strong>Cosmos Fiend:</strong> Traps targets in an infinite library flooding all universal knowledge until they only think/say <em>“Halloween!”</em> until death.</p></article>
    <article class="lore-card"><a class="lore-vol-tag" href="${esc(u('/volumes/vol-10/'))}">Division 5 • Vol. 1–10</a><h3>The Weapon Hybrids (Category Name Erased)</h3><p>Neither humans, devils, nor fiends—Chainsaw Man erased their category name yet their existence remained. In Vol. 10, Makima deploys all seven against Chainsaw Man:</p><ul><li><strong>Reze (Bomb)</strong>, <strong>Quanxi (Crossbow)</strong>, <strong>Samurai Sword (Katana)</strong>, <strong>Spear</strong>, <strong>Whip</strong>, <strong>Longsword</strong>, and <strong>Flamethrower</strong> (plus Denji’s Chainsaw heart).</li></ul></article>
    ${renderPager({ label: 'Contracts & Rules', path: '/lore/contracts-and-rules/' }, { label: 'Part 1 Death List', path: '/lore/deaths/' })}
  `
}));

// /lore/deaths/
addSitemap('/lore/deaths/', '0.95');
const deathGroups = [
  { v: 1, title: 'Vol. 1 (Ch. 1–7)', items: ['Denji’s father (prior debt — later revealed in Vol. 10 to have been killed by young Denji in self-defense) and mother (heart illness).', 'Tomato Devil, Zombie Devil, Yakuza Boss &amp; gang, Muscle Devil, Mandible Devilman, Namako Devil.', '<em>Note:</em> Power &amp; Meowy swallowed by Bat Devil — rescued alive in Vol. 2.'] },
  { v: 2, title: 'Vol. 2 (Ch. 8–16)', items: ['Bat Devil (slain by Chainsaw Man) and Leech Devil (swallowed by Aki’s Fox Devil).', 'Aki’s father, mother &amp; younger brother Taiyo (Nov. 18 Gun Devil attack, 13 years prior).', 'Himeno’s five previous buddies (flashback), fish devil, and civilian hunters inside Morino Hotel.'] },
  { v: 3, title: 'Vol. 3 (Ch. 17–25)', items: ['Eternity Devil (core destroyed after ~3 days nonstop).', '<strong>Himeno</strong> (entire body consumed by Ghost Devil saving Aki).', 'Fushi’s new recruit. <em>(Denji revived via Ghost hand; Makima shot on train but unharmed in Vol. 4.)</em>'] },
  { v: 4, title: 'Vol. 4 (Ch. 26–34)', items: ['<strong>Hirokazu Arai</strong> (shot shielding Kobeni).', 'Nearly all human agents in Special Divisions 1–4.', 'Team C (Shinkansen), Shuzo Mishima, Takashi Inoue, Team E lookout &amp; gunmen (crushed by Makima), elderly assassin.', '~30 Ministry of Justice death-row convicts (Kyoto shrine ritual) &amp; yakuza zombie army.'] },
  { v: 5, title: 'Vol. 5 (Ch. 35–43)', items: ['Sawatari’s Ghost Devil (decapitated by Aki).', '<strong>Akane Sawatari</strong> (head crushed by Snake Devil in custody — suspected involuntary suicide clause).', 'Yakuza zombie horde, half-eaten civilian hunter (mercy-killed by Aki), scarred Typhoon assassin (strangled by Reze).'] },
  { v: 6, title: 'Vol. 6 (Ch. 44–52)', items: ['Nomo, Div. 2 Vice Captain, Kato, Tanabe, Masaki Ando &amp; Div. 2 hunters.', 'Two festival-road civilian hunters, dying civilian woman (lifespan drained by Angel to revive Denji), Typhoon Devil.', '<strong>Reze (Bomb Girl) — Hybrid note:</strong> Fatally impaled by Angel Devil near Café Crossroads; returns alive in Vol. 10 as part of Division 5.'] },
  { v: 7, title: 'Vol. 7 (Ch. 53–61)', items: ['<strong>Yutaro Kurose, Michiko Tendo &amp; Subaru</strong> (ambushed and shot by Three Immortal Brothers).', 'Eldest Brother (Power’s car crash) &amp; Joey (silently killed by Yoshida).', 'Sato, Nakamura, backup squad, and civilian doll victims during the department store attack.'] },
  { v: 8, title: 'Vol. 8 (Ch. 62–70)', items: ['Tolka (decapitated by Darkness Devil), Elderly German Doll (“Puppeteer”) &amp; 3 adopted children (Hell Devil sacrifice).', '<strong>Kusakabe &amp; Tamaki</strong>, <strong>Beam (Shark Fiend)</strong>, <strong>Violence Fiend (Galgali)</strong>, <strong>Pingtsi &amp; Long</strong> (all slain in Hell by Darkness Devil).', '<strong>Cosmo &amp; Stitched Fiend</strong> (permanently decapitated by Makima).', '<strong>Quanxi — Hybrid note:</strong> Decapitated by Makima after surrendering; returns alive in Vol. 10 as part of Division 5.', '<strong>Santa Claus (Master):</strong> Neutralized — mind permanently broken into chanting “Halloween!” by Cosmo.'] },
  { v: 9, title: 'Vol. 9 (Ch. 71–79)', items: ['Beam &amp; Violence Fiend explicitly confirmed dead from Hell by Aki.', 'Nikaho coastal civilians &amp; church choir (Sept. 12, 1997, 3:18:21–3:18:24 PM).', 'Makima’s <strong>29th recorded death</strong> at 3:18:26 PM (immediately revives via Prime Minister contract).', '<strong>Aki Hayakawa:</strong> Recorded dead at 3:18:26 PM; possessed as the Gun Fiend, kills residential civilians (incl. young soccer boy), then impaled and killed by Chainsaw Man.'] },
  { v: 10, title: 'Vol. 10 (Ch. 80–88)', items: ['<strong>Power:</strong> Fatally blasted apart by Makima’s <em>“Bang.”</em> outside Makima’s front door while holding Denji’s 17th birthday cake (body/head later appears among Makima’s kneeling followers).', 'Suited Hell Devil contractors (slit throats to summon Hell Devil) &amp; Kishibe’s tactical strike team.', 'Hell Devil (sliced apart by true four-armed Chainsaw Man).', 'Family Burger customer, manager, two supervisors &amp; arcade katana hunter (during Kobeni’s chaotic “date”).', '<em>Hybrid &amp; Makima note:</em> Makima and all 7 Division 5 Weapon Hybrids are repeatedly slashed/decapitated/bisected in battle and regenerate.'] }
];

const deathFaqs = [
  { q: 'Who dies in Chainsaw Man Season 1 (Vols. 1–5)?', a: 'In the arcs covered through Volume 5 (Ch. 38), major deaths include Himeno (Vol. 3), Hirokazu Arai (Vol. 4), Akane Sawatari (Vol. 5), and nearly all human agents in Special Divisions 1–4.' },
  { q: 'Are Reze and Quanxi permanently dead after Volumes 6 and 8?', a: 'No. Both are Weapon Hybrids (Bomb and Crossbow) and return alive in Volume 10 (Ch. 86–87) as part of Makima’s Special Division 5. Quanxi’s fiends (Pingtsi, Long, Cosmo, and the stitched fiend) died permanently.' },
  { q: 'When does Power die in Chainsaw Man?', a: 'Power is killed in Volume 10 (Ch. 81) when Denji opens Makima’s front door and Makima blasts Power apart with “Bang.” while Power holds Denji’s 17th birthday cake.' },
  { q: 'What volume does Angel Devil die?', a: 'Angel Devil loses both arms in Hell (Vol. 8), falls under Makima’s control contract in Vol. 9, and appears among Makima’s kneeling, silent followers in Vol. 10 (Ch. 83) alongside Power, Princi, Galgali, and Beam.' },
  { q: 'How many times did Makima die in Volumes 1–10?', a: 'During the September 12, 1997 Gun Devil attack in Vol. 9, the manga logs Makima’s 29th recorded death at 3:18:26 PM; in Vol. 10 she is slashed apart repeatedly and survives via her Prime Minister contract.' },
  { q: 'Did Kobeni survive Volumes 1–10?', a: 'Yes. Kobeni formally resigned from Public Safety in Vol. 9, works at Family Burger in Vol. 10, and survives a terrifying burger and dance-arcade “date” with true Chainsaw Man.' }
];

writeFile('lore/deaths/index.html', renderLayout({
  title: 'Who Dies in Chainsaw Man? Deaths in Order (Vol. 1–10, Ch. 1–88)',
  description: checkDesc('/lore/deaths/', 'Who dies in Chainsaw Man Part 1? Deaths in order (Vol. 1–10): Himeno, Arai, Aki, Power, Beam, Violence, Cosmo, Quanxi & Reze hybrid notes.'),
  canonicalPath: '/lore/deaths/',
  activeNav: 'deaths',
  schemaGraph: [
    breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Lore', path: '/lore/' }, { name: 'Deaths', path: '/lore/deaths/' }]),
    {
      '@type': 'FAQPage',
      mainEntity: deathFaqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    }
  ],
  bottomNav: {
    left: { label: '← Major Devils', path: '/lore/major-devils/' },
    mid: { label: 'Home', path: '/' },
    right: { label: 'Timeline →', path: '/lore/timeline/' }
  },
  bodyHtml: `
    ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: 'Lore', path: '/lore/' }, { name: 'Part 1 Death List', path: '/lore/deaths/' }])}
    <h1 class="page-title">Who Dies in Chainsaw Man? (Vols. 1–10)</h1>
    <p class="page-subtitle">Deaths in Order • Ch. 1–88 • Major Spoilers • Hybrid Notes</p>
    <div class="notice-box"><strong>⚠️ Hybrid Immortality Note:</strong> Weapon Hybrids (Denji, Katana Man, Reze, Quanxi, Spear, Whip, Longsword, Flamethrower) regenerate when revived—Reze and Quanxi both return alive in <a href="${esc(u('/volumes/vol-10/'))}">Volume 10</a>!</div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Character</th><th>Volume</th><th>Outcome / Cause</th></tr></thead>
        <tbody>
          <tr><td><a href="${esc(u('/characters/public-safety/#himeno'))}">Himeno</a></td><td>Vol. 3 (Ch. 24–25)</td><td>Dead — entire body sacrificed to Ghost Devil</td></tr>
          <tr><td><a href="${esc(u('/characters/public-safety/#hirokazu-arai'))}">Hirokazu Arai</a></td><td>Vol. 4 (Ch. 27)</td><td>Dead — shot shielding Kobeni</td></tr>
          <tr><td><a href="${esc(u('/characters/yakuza-and-devils/#akane-sawatari'))}">Akane Sawatari</a></td><td>Vol. 5 (Ch. 38)</td><td>Dead — head crushed by Snake Devil in custody</td></tr>
          <tr><td><a href="${esc(u('/characters/international-assassins/#reze-bomb-girl'))}">Reze (Bomb Girl)</a></td><td>Vol. 6 (Ch. 52)</td><td><strong>Neutralized</strong> — impaled by Angel <em>(Hybrid — returns in Vol. 10)</em></td></tr>
          <tr><td>Kurose, Tendo &amp; Subaru</td><td>Vol. 7 (Ch. 56)</td><td>Dead — shot in car ambush by Immortal Brothers</td></tr>
          <tr><td>Beam &amp; Violence Fiend (Galgali)</td><td>Vol. 8 (Ch. 65)</td><td>Dead — slain in Hell by Darkness Devil</td></tr>
          <tr><td>Pingtsi &amp; Long</td><td>Vol. 8 (Ch. 65)</td><td>Dead — slain in Hell (corpses turned into dolls)</td></tr>
          <tr><td><a href="${esc(u('/characters/international-assassins/#quanxi'))}">Quanxi</a> (+ Cosmo, Stitched)</td><td>Vol. 8 (Ch. 70)</td><td>Decapitated by Makima <em>(Quanxi returns Vol. 10; Cosmo &amp; Stitched dead)</em></td></tr>
          <tr><td><a href="${esc(u('/characters/public-safety/#aki-hayakawa'))}">Aki Hayakawa</a></td><td>Vol. 9 (Ch. 76–79)</td><td>Dead at 3:18:26 PM; Gun Fiend corpse slain by Denji</td></tr>
          <tr><td><a href="${esc(u('/characters/public-safety/#power'))}">Power</a></td><td>Vol. 10 (Ch. 80–88)</td><td>Dead — blasted apart by Makima’s “Bang.” holding Denji’s birthday cake</td></tr>
        </tbody>
      </table>
    </div>
    ${renderAdSlot('native')}
    ${deathGroups.map((g) => `<article class="lore-card">
      <a class="lore-vol-tag" href="${esc(u(`/volumes/vol-${g.v}/`))}">Open Vol. ${g.v} Recap →</a>
      <h3>${esc(g.title)}</h3>
      <ul>${g.items.map((x) => `<li>${x}</li>`).join('')}</ul>
    </article>`).join('')}
    <h2 class="sec-title">Quick Death Questions</h2>
    ${deathFaqs.map((f) => `<section class="prose-card"><h2>${esc(f.q)}</h2><p>${esc(f.a)}</p></section>`).join('')}
    ${renderPager({ label: 'Major Devils', path: '/lore/major-devils/' }, { label: 'Timeline', path: '/lore/timeline/' })}
  `
}));

// /lore/timeline/
addSitemap('/lore/timeline/', '0.95');
writeFile('lore/timeline/index.html', renderLayout({
  title: 'Chainsaw Man Part 1 Timeline (Nov. 18 & Sept. 12, 1997) — Chainsaw Archive',
  description: checkDesc('/lore/timeline/', 'Chainsaw Man 1997 timeline (Vols. 1–10): Nov. 18 Gun Devil stats, Sept. 12, 1997 (3:18 PM) Nikaho attack & Vol. 10 aftermath.'),
  canonicalPath: '/lore/timeline/',
  activeNav: 'timeline',
  schemaGraph: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Lore', path: '/lore/' }, { name: 'Timeline', path: '/lore/timeline/' }])],
  bottomNav: {
    left: { label: '← Deaths', path: '/lore/deaths/' },
    mid: { label: 'Home', path: '/' },
    right: { label: 'Search →', path: '/search/' }
  },
  bodyHtml: `
    ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: 'Lore', path: '/lore/' }, { name: 'Timeline', path: '/lore/timeline/' }])}
    <h1 class="page-title">Part 1 Chronological Timeline</h1>
    <p class="page-subtitle">Pre-Story Through Volume 10 (Ch. 1–88)</p>
    <h2 class="sec-title">1. November 18 (13 Years Prior) — First Gun Devil Attack</h2>
    <p style="font-size:0.89rem;color:#d1d5db;margin:0 0 8px;">At <strong>10:00 a.m. on November 18</strong>, the Gun Devil killed nearly <strong>1.2 million people</strong> in roughly five minutes before vanishing:</p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Country / Region</th><th>Deaths</th><th>Duration</th></tr></thead>
        <tbody>
          <tr><td>United States</td><td>548,012</td><td>124 sec</td></tr>
          <tr><td>China</td><td>316,932</td><td>37 sec</td></tr>
          <tr><td>Soviet Union</td><td>155,302</td><td>210 sec</td></tr>
          <tr><td>Japan <em>(includes Aki’s family &amp; Taiyo)</em></td><td>57,912</td><td>26 sec</td></tr>
          <tr><td>India</td><td>29,950</td><td>15 sec</td></tr>
          <tr><td>Canada</td><td>8,481</td><td>7 sec</td></tr>
          <tr><td>Mexico</td><td>6,088</td><td>2 sec</td></tr>
          <tr><td>Hawaii</td><td>780</td><td>0.4 sec</td></tr>
        </tbody>
      </table>
    </div>
    ${renderAdSlot('native')}
    <h2 class="sec-title">2. Story Arcs (Volumes 1–8)</h2>
    ${volumes.slice(0, 8).map((v) => `<article class="tl-item"><span class="tl-date">Volume ${v.num} • ${esc(v.chapters)}</span><h3><a href="${esc(u(`/volumes/${v.slug}/`))}">${esc(v.arc)}</a></h3><p>${esc(v.shortDesc)}</p></article>`).join('')}
    <h2 class="sec-title">3. September 12, 1997 — Nikaho Gun Devil Attack (Vol. 9)</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Timestamp</th><th>Event</th></tr></thead>
        <tbody>
          <tr><td class="stamp">3:18:21 PM</td><td>20% Gun Devil erupts off Nikaho, Akita Prefecture; headshots adult males (~1,000m) and children 0–12 (~1,500m).</td></tr>
          <tr><td class="stamp">3:18:22–23 PM</td><td>Makima sights the Gun Devil advancing from 500 km away.</td></tr>
          <tr><td class="stamp">3:18:24 PM</td><td>Heart-shots living beings born Jan/Feb/Mar/May/Jun/Aug/Sep/Nov/Dec (~1km).</td></tr>
          <tr><td class="stamp">3:18:25 PM</td><td>Barrage unleashed directly toward Makima.</td></tr>
          <tr><td class="stamp">3:18:26 PM</td><td>Makima’s 29th recorded death; Aki Hayakawa listed dead; chains link Princi, Sawatari, Aki, Angel, Tendo, and Kurose.</td></tr>
          <tr><td class="stamp">3:18:27 PM</td><td>Flesh halo curls upward from Makima’s forehead wound.</td></tr>
          <tr><td class="stamp">3:18:28 PM</td><td>Combined contracts (Angel, Spider, Future, Snake, Punishment) strike the Gun Devil.</td></tr>
          <tr><td class="stamp">Evening</td><td>Fleeing Gun Devil portion possesses Aki’s corpse as the Gun Fiend; Chainsaw Man kills Aki amid his snowball-fight delusion.</td></tr>
        </tbody>
      </table>
    </div>
    <h2 class="sec-title">4. Control Devil Arc Aftermath (Volume 10)</h2>
    <article class="tl-item"><span class="tl-date">Volume 10 • Ch. 80–88</span><h3><a href="${esc(u('/volumes/vol-10/'))}">Power’s Death, Hero of Hell &amp; Division 5</a></h3><p>Denji turns 17; Makima kills Power with <em>“Bang.”</em> and reveals Denji killed his father in self-defense, breaking Pochita’s contract. Kishibe’s strike team summons the Hell Devil; true four-armed Chainsaw Man escapes Hell, takes Kobeni to Family Burger &amp; the arcade, battles all 7 Division 5 Weapon Hybrids, and hurls his heart back from outer space.</p></article>
    ${renderPager({ label: 'Part 1 Death List', path: '/lore/deaths/' }, { label: 'Search Archive', path: '/search/' })}
  `
}));

searchIndex.push(
  { kind: 'Guide', title: 'Who Dies in Chainsaw Man? Deaths in Order (Vol. 1–10)', meta: 'Static Guide', text: 'Himeno Arai Sawatari Power Bang Reze Hybrid Quanxi Hybrid Kurose Tendo Subaru Beam Violence Galgali Pingtsi Long Cosmo Stitched Tolka Kusakabe Tamaki Aki Hayakawa Gun Fiend Nikaho Season 1 Angel Devil Makima 29th death', href: '/lore/deaths/', spoiler: true, vol: 10 },
  { kind: 'Guide', title: 'Devil Contracts, Costs & World Rules', meta: 'Static Guide', text: 'Pochita Fox Kon Ghost Curse Future Snake Skin Stone Octopus Mold Hell Claw Knife Needle Gun Devil Prime Minister contract binding reincarnation', href: '/lore/contracts-and-rules/', spoiler: false, vol: 3 },
  { kind: 'Guide', title: 'Major Devils & Weapon Hybrids Explained', meta: 'Static Guide', text: 'Makima Control Devil Hero of Hell erasure Nazis WWII nuclear weapons Darkness Devil Primal Fear Gun Devil 20 percent Doll Devil Santa Claus Cosmos Halloween Angel Devil Reze Quanxi Katana Man Spear Whip Longsword Flamethrower', href: '/lore/major-devils/', spoiler: true, vol: 10 },
  { kind: 'Guide', title: 'Part 1 Timeline & Sept. 12, 1997 Gun Devil Attack', meta: 'Static Guide', text: 'November 18 1.2 million casualties 548012 USA 316932 China 155302 Soviet 57912 Japan September 12 1997 3:18:21 3:18:24 3:18:26 3:18:28 Nikaho Akita Volume 10 Denji 17th birthday', href: '/lore/timeline/', spoiler: true, vol: 10 }
);

// ---------- 5B. Chainsaw World BYOK RPG (/rpg/) ----------
addSitemap('/rpg/', '0.9');
writeFile('rpg/index.html', renderLayout({
  title: 'Play Chainsaw World RPG (Hunter, Hybrid or Fiend) — Chainsaw Archive',
  description: checkDesc('/rpg/', 'Play a free Chainsaw Man Part 1 RPG (Hunter, Hybrid, Fiend, or Rogue). Smart dice or pure RP, offline demo, or your own Gemini/OpenRouter key.'),
  canonicalPath: '/rpg/',
  activeNav: 'rpg',
  extraScript: u('/assets/rpg.js'),
  schemaGraph: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Chainsaw World RPG', path: '/rpg/' }])],
  bottomNav: { left: { label: '← Volumes', path: '/volumes/' }, mid: { label: 'Home', path: '/' }, right: { label: 'Characters →', path: '/characters/' } },
  bodyHtml: `
    ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: 'Chainsaw World RPG', path: '/rpg/' }])}
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:4px;">
      <img src="${esc(u('/assets/icons/rpg.png'))}" alt="" width="56" height="56" style="border-radius:12px;border:1px solid var(--border);object-fit:cover;flex-shrink:0;" />
      <h1 class="page-title" style="margin:0;">Chainsaw World RPG</h1>
    </div>
    <p class="page-subtitle">Hunter • Weapon Hybrid • Fiend • Real Dice &amp; Canon Memory</p>
    <div id="rpg-root">
      <div class="prose-card">
        <h2>Interactive Roleplay Mode</h2>
        <p>Enable JavaScript to launch the dice-based Chainsaw Man roleplay engine (works offline in starter demo mode, or with your own free Google AI Studio / OpenRouter API key stored only in your browser).</p>
      </div>
    </div>
  `
}));

// ---------- 6. Search & Saved ----------
addSitemap('/search/', '0.6');
writeFile('search/index.html', renderLayout({
  title: 'Search Archive — Chainsaw Archive',
  description: checkDesc('/search/', `Search Chainsaw Man Volumes 1–10 scenes, dialogue quotes, ${charCount} characters, devil contracts, death logs & FAQ answers.`),
  canonicalPath: '/search/',
  activeNav: 'search',
  schemaGraph: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Search', path: '/search/' }])],
  bottomNav: { left: { label: '← Timeline', path: '/lore/timeline/' }, mid: { label: 'Home', path: '/' }, right: { label: 'Saved →', path: '/saved/' } },
  bodyHtml: `
    ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: 'Search', path: '/search/' }])}
    <h1 class="page-title">Search Archive</h1>
    <p class="page-subtitle">Multi-Word • Entity-Safe • Spoiler-Shielded</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">
      <label for="search-page-input" class="sr-only">Search query</label>
      <input type="search" id="search-page-input" class="search-input" style="flex:1;min-width:200px;padding-left:12px;" placeholder="Try: aki snowball, power birthday, hero of hell..." />
      <button type="button" class="spoiler-toggle" style="margin-left:0;" data-spoiler-toggle aria-pressed="false">👁️ Hide Spoilers</button>
    </div>
    <p id="search-summary" style="font-size:0.82rem;color:var(--muted);margin:0 0 12px;">JavaScript is required for live search. Without JS, browse <a href="${esc(u('/volumes/'))}">Volumes 1–10</a>, <a href="${esc(u('/characters/'))}">Characters</a>, or <a href="${esc(u('/lore/'))}">Lore</a>.</p>
    <div id="search-results-host"></div>
  `
}));

writeFile('saved/index.html', renderLayout({
  title: 'Saved Bookmarks & Reading Progress — Chainsaw Archive',
  description: 'Your locally stored Chainsaw Man volumes, scene bookmarks, and saved dialogue quotes.',
  canonicalPath: '/saved/',
  activeNav: 'saved',
  noindex: true,
  bottomNav: { left: { label: '← Search', path: '/search/' }, mid: { label: 'Home', path: '/' }, right: { label: 'About →', path: '/about/' } },
  bodyHtml: `
    ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: 'Saved', path: '/saved/' }])}
    <h1 class="page-title">Saved &amp; Reading List</h1>
    <p class="page-subtitle">Stored Privately in Your Browser</p>
    <div id="saved-page-host"><div class="prose-card"><p>Your bookmarks and reading progress are stored privately on your device using <code>localStorage</code>. Enable JavaScript to view or manage them.</p></div></div>
  `
}));

// ---------- 7. Legal Pages (/about/, /privacy/, /terms/, /contact/) ----------
const legalPages = [
  {
    slug: 'about', nav: 'about', title: 'About & Editorial Policy',
    desc: 'Editorial standards, Vols. 1–10 scope (Vol. 11 finale coming soon) & unofficial fan disclaimer for Chainsaw Archive.',
    html: `<section class="prose-card"><h2>About ${esc(SITE.name)}</h2>
      <p><strong>${esc(SITE.name)}</strong> is an independent, mobile-first reference database and editorial commentary guide covering <em>Chainsaw Man Part 1</em>, currently <strong>Volumes 1–10 (Chapters 1–88)</strong>. Volume 11 (Ch. 89–97) is planned to finish Part 1.</p>
      <p>Every volume, scene, quote, character card, contract rule, death log, and timeline page is compiled into static HTML—identical for human visitors and search crawlers, with zero cloaking or hidden SEO text.</p>
      <p><strong>Unofficial Fan-Work Disclaimer:</strong> <em>Chainsaw Man</em> and all associated names, storylines, and trademarks belong solely to Tatsuki Fujimoto, Shueisha, and their official publishers. This site hosts no manga scans or copyrighted artwork.</p>
    </section>`
  },
  {
    slug: 'privacy', nav: 'privacy', title: 'Privacy Policy & Cookies',
    desc: 'Privacy policy: localStorage only by default, strict opt-in consent for Adsterra & Google Translate, plus BYOK RPG key privacy.',
    html: `<section class="prose-card"><h2>Privacy Policy &amp; Cookie Disclosures</h2>
      <p><em>Last updated: ${esc(SITE.lastUpdated)}</em></p>
      <p>${esc(SITE.name)} requires no user registration and collects no personal account data on its own servers.</p>
      <ul>
        <li><strong>Essential Local Storage Only (Default):</strong> Bookmarks, reading progress, font size, spoiler-shield preference, RPG save state, and your consent choice are stored strictly inside your browser’s <code>localStorage</code>.</li>
        <li><strong>Blocked by Default Until You Consent:</strong> Neither <strong>Adsterra advertising scripts</strong> (<code>bauval.org</code>) nor <strong>Google Translate</strong> (<code>translate.google.com</code>) are loaded when you first open the site or when you choose <strong>Essential Only</strong>.</li>
        <li><strong>Google Fonts Notice:</strong> Pages may request typography stylesheets from <code>fonts.googleapis.com</code> for Oswald and Inter display fonts (with instant system-font fallbacks).</li>
        <li><strong>When You Choose “Accept All”:</strong> Only after you explicitly tap <em>Accept All</em> does your browser load Adsterra native/banner ads (clearly labeled <em>Advertisement</em>) and the Google Website Translator widget (which may set a functional <code>googtrans</code> cookie).</li>
        <li><strong>Withdraw Consent Anytime:</strong> Tap <strong>Cookie Settings</strong> in the footer on any page and choose <em>Essential Only</em>. Your consent choice updates, <code>googtrans</code> cookies are cleared, and the page reloads so third-party scripts stop running.</li>
        <li><strong>Hosting Logs:</strong> GitHub Pages may process standard technical server logs (such as IP address and browser headers) for security and uptime.</li>
        <li><strong>Optional BYOK RPG:</strong> If you play the <a href="${esc(u('/rpg/'))}">Chainsaw World RPG</a> with your own API key, that key stays strictly inside your browser (session-only by default) and chat requests go directly from your browser to Google Gemini or OpenRouter—never to ${esc(SITE.name)}.</li>
        <li><strong>External Links:</strong> Voluntary tip links open <code>jami.bio</code> under its own privacy policy. Contact <a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a> with any privacy inquiry.</li>
      </ul>
    </section>`
  },
  {
    slug: 'terms', nav: 'terms', title: 'Terms of Service',
    desc: 'Acceptable use, accuracy notices, external links, and updates for Chainsaw Archive.',
    html: `<section class="prose-card"><h2>Terms of Service</h2>
      <p><em>Last updated: ${esc(SITE.lastUpdated)}</em></p>
      <ul>
        <li><strong>Acceptable Use:</strong> Browse, search, bookmark, translate, roleplay, and share links to ${esc(SITE.name)} for personal, non-commercial use. Automated scraping, abusive traffic, or invalid ad clicks are prohibited.</li>
        <li><strong>Content Accuracy:</strong> Summaries, timelines, and character cards are provided “as is” for discussion and reference; Weapon Hybrid notes clarify canon survival where applicable.</li>
        <li><strong>External Links &amp; Support:</strong> Optional tips on JAMI are voluntary and unlock no gated features. External platforms operate under their own terms.</li>
        <li><strong>Changes:</strong> We may update these terms as Volume 11 and new features are added.</li>
      </ul>
    </section>`
  },
  {
    slug: 'contact', nav: 'contact', title: 'Contact & Corrections',
    desc: 'Report lore typos, translation discrepancies, broken links, or privacy/copyright inquiries to Chainsaw Archive.',
    html: `<section class="prose-card"><h2>Contact, Corrections &amp; Inquiries</h2>
      <p>Spotted a lore error, translation difference, broken link, or have a copyright/privacy question?</p>
      <p><strong>Email:</strong> <a href="mailto:${esc(SITE.contactEmail)}?subject=Chainsaw%20Archive%20Inquiry">${esc(SITE.contactEmail)}</a></p>
      <p><a class="action-pill" href="mailto:${esc(SITE.contactEmail)}?subject=Lore%20Correction%20-%20Chainsaw%20Archive&body=Page%20URL%3A%20%0ACorrection%3A%20">✉️ Send a Correction Email</a></p>
    </section>`
  }
];

for (let i = 0; i < legalPages.length; i++) {
  const lp = legalPages[i];
  const lpPath = `/${lp.slug}/`;
  addSitemap(lpPath, '0.4');
  writeFile(`${lp.slug}/index.html`, renderLayout({
    title: `${lp.title} — Chainsaw Archive`,
    description: checkDesc(lpPath, lp.desc),
    canonicalPath: lpPath,
    activeNav: lp.nav,
    schemaGraph: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: lp.title, path: lpPath }])],
    bottomNav: {
      left: { label: '← Saved', path: '/saved/' },
      mid: { label: 'Home', path: '/' },
      right: { label: 'Volumes →', path: '/volumes/' }
    },
    bodyHtml: `
      ${renderBreadcrumbs([{ name: 'Home', path: '/' }, { name: lp.title, path: lpPath }])}
      <h1 class="page-title">${esc(lp.title)}</h1>
      <p class="page-subtitle">Site Information &amp; Policy</p>
      <div class="link-chips">${legalPages.map((x) => `<a class="filter-chip${x.slug === lp.slug ? ' active' : ''}" href="${esc(u(`/${x.slug}/`))}">${esc(x.title.split(' &')[0])}</a>`).join('')}</div>
      ${lp.html}
    `
  }));
}

// ---------- 8. 404 Page & Legacy Redirect Stubs ----------
writeFile('404.html', renderLayout({
  title: 'Page Not Found — Chainsaw Archive',
  description: 'This page could not be found on Chainsaw Archive.',
  canonicalPath: '/404.html',
  activeNav: '',
  noindex: true,
  bottomNav: { left: { label: '← Home', path: '/' }, mid: { label: 'Volumes', path: '/volumes/' }, right: { label: 'Search →', path: '/search/' } },
  bodyHtml: `
    <section class="hero-card" style="text-align:center;">
      <span class="hero-kicker">Error 404</span>
      <h1 class="page-title">Page Not Found</h1>
      <p>The page you tried to open moved or does not exist.</p>
      <div class="link-chips" style="justify-content:center;margin-top:12px;">
        <a class="action-pill" href="${esc(u('/'))}">🏠 Home</a>
        <a class="action-pill" href="${esc(u('/rpg/'))}">🎮 Play RPG</a>
        <a class="action-pill" href="${esc(u('/volumes/'))}">📚 Volumes 1–${volumes.length}</a>
        <a class="action-pill" href="${esc(u('/characters/'))}">👥 Characters</a>
        <a class="action-pill" href="${esc(u('/lore/deaths/'))}">💀 Death List</a>
        <a class="action-pill" href="${esc(u('/search/'))}">🔍 Search</a>
      </div>
    </section>
  `
}));

writeFile('deaths.html', renderRedirectStub('/lore/deaths/', 'Part 1 Death List'));
writeFile('devil-contracts.html', renderRedirectStub('/lore/contracts-and-rules/', 'Devil Contracts & World Rules'));
writeFile('timeline.html', renderRedirectStub('/lore/timeline/', 'Part 1 Chronological Timeline'));

// ---------- 9. Search Index, Sitemap, Robots & LLMs ----------
writeFile('search-index.json', JSON.stringify(searchIndex));

writeFile('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((s) => `  <url>
    <loc>${esc(s.loc)}</loc>
    <lastmod>${s.lastmod}</lastmod>
    <priority>${s.priority}</priority>
  </url>`).join('\n')}
</urlset>
`);

writeFile('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${absUrl('/sitemap.xml')}\n`);

writeFile('llms.txt', `# ${SITE.name}
> Independent Chainsaw Man Part 1 reference archive covering ${SITE.scopeNote}. All pages are static HTML.

## Core Pages
- [Home & FAQ](${absUrl('/')})
- [Chainsaw World BYOK RPG](${absUrl('/rpg/')})
- [Volumes 1–${volumes.length} Index](${absUrl('/volumes/')})
${volumes.map((v) => `- [Volume ${v.num}: ${v.arc} (${v.chapters})](${absUrl(`/volumes/${v.slug}/`)})`).join('\n')}

## Characters (${charCount} Cards / ${indivCount} Individuals)
- [All Characters](${absUrl('/characters/')})
${CHAR_GROUPS.map((g) => `- [${g.title}](${absUrl(`/characters/${g.slug}/`)})`).join('\n')}

## Lore & Guides
- [Lore Hub](${absUrl('/lore/')})
- [Devil Contracts & World Rules](${absUrl('/lore/contracts-and-rules/')})
- [Major Devils & Weapon Hybrids](${absUrl('/lore/major-devils/')})
- [Part 1 Death List](${absUrl('/lore/deaths/')})
- [Part 1 Timeline & Sept. 12, 1997](${absUrl('/lore/timeline/')})
`);

// ---------- 10. Console Audit Report (for Owner Review) ----------
console.log('=== CHAINSAW ARCHIVE BUILD COMPLETE ===');
console.log(`Volumes parsed: ${volumes.length} | Total scenes: ${totalScenes} | Character cards: ${charCount}`);
console.log(`Sitemap URLs: ${sitemapUrls.length} | Search records: ${searchIndex.length}`);
console.log(`Meta descriptions > 160 chars: ${longDescriptions.length}`);
if (longDescriptions.length) longDescriptions.forEach((d) => console.log(`  ! ${d}`));
console.log(`\n--- KNOWN CANON REVIEW FLAGS (${KNOWN_CANON_FLAGS.length}) ---`);
KNOWN_CANON_FLAGS.forEach((f, i) => console.log(`${i + 1}. ${f}`));
console.log(`\n--- LONG VERBATIM QUOTES > ${SITE.longQuoteWordLimit} WORDS (${flaggedQuotes.length}) ---`);
flaggedQuotes.slice(0, 60).forEach((q) => console.log(`- ${q}`));
if (flaggedQuotes.length > 60) console.log(`... and ${flaggedQuotes.length - 60} more.`);
