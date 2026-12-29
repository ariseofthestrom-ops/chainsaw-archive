import { SITE, ADS, VOL_META, CHAR_GROUPS } from '../src/config.js';

const ASSET_V = '20261229';

export const esc = (s) => String(s || '').replace(/[&<>"']/g, (ch) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));

export const u = (p = '/') => `${SITE.basePath}${p.startsWith('/') ? p : '/' + p}`;
export const absUrl = (p = '/') => `${SITE.origin}${u(p)}`;

const CHEVRON = `<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;

function safeJsonLd(graph) {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

export function renderAdSlot(kind = 'native', extraSrc = '') {
  if (kind === 'native' && ADS.nativeScriptUrl && ADS.nativeContainerId) {
    return `<aside class="ad-slot" data-ad-kind="native" data-ad-src="${esc(ADS.nativeScriptUrl)}" data-ad-container="${esc(ADS.nativeContainerId)}" aria-label="Advertisement"><span class="ad-slot-label">Advertisement</span></aside>`;
  }
  if (kind === 'banner' && extraSrc) {
    return `<aside class="ad-slot" data-ad-kind="banner" data-ad-src="${esc(extraSrc)}" aria-label="Advertisement" style="min-height:110px;"><span class="ad-slot-label">Advertisement</span></aside>`;
  }
  return '';
}

export function renderBreadcrumbs(items) {
  const html = items.map((it, i) => {
    const last = i === items.length - 1;
    if (last) return `<span aria-current="page">${esc(it.name)}</span>`;
    return `<a href="${esc(u(it.path))}">${esc(it.name)}</a><span aria-hidden="true">/</span>`;
  }).join('');
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">${html}</nav>`;
}

export function breadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absUrl(it.path)
    }))
  };
}

export function renderPager(prev, next) {
  if (!prev && !next) return '';
  return `<nav class="pager" aria-label="Previous and next pages">
    ${prev ? `<a href="${esc(u(prev.path))}"><small>← Previous</small>${esc(prev.label)}</a>` : '<span></span>'}
    ${next ? `<a class="next" href="${esc(u(next.path))}"><small>Next →</small>${esc(next.label)}</a>` : ''}
  </nav>`;
}

export function renderSpoilerWrap(innerHtml, label = '🔒 Spoiler — Tap or Enter to reveal') {
  return `<div class="spoiler-wrap">
    <button type="button" class="spoiler-btn" aria-expanded="false">${esc(label)}</button>
    <div class="spoiler-content">${innerHtml}</div>
  </div>`;
}

export function renderVolumeCard(v) {
  const descHtml = `<p style="margin:0;">${esc(v.shortDesc)}</p>`;
  const body = v.spoiler
    ? renderSpoilerWrap(descHtml, `🔒 Vol. ${v.num} spoiler — tap to reveal`)
    : descHtml;
  return `<article class="vol-card">
    <div class="vol-card-top"><span>Volume ${v.num}<span data-vol-badge="${v.num}"></span></span><span>${esc(v.chapters)}</span></div>
    <h3><a href="${esc(u(`/volumes/${v.slug}/`))}" style="color:#fff;">${esc(v.arc)}</a></h3>
    ${body}
    <div class="vol-card-meta"><span>${v.scenes.length} Scenes</span><a href="${esc(u(`/volumes/${v.slug}/`))}" style="color:var(--crimson);font-weight:700;">Read →</a></div>
  </article>`;
}

export function renderFaqDetails(faqs) {
  return `<div class="accordion-list">
    ${faqs.map((f, i) => {
      const answerHtml = `<p style="margin:12px 0 4px;font-size:0.89rem;color:var(--text-body);line-height:1.6;">${esc(f.a)}</p>`;
      return `<details class="scene-acc"${i === 0 && !f.spoiler ? ' open' : ''}>
        <summary class="scene-header">
          <div class="scene-title-wrap"><div class="scene-title">${esc(f.q)}</div></div>
          ${CHEVRON}
        </summary>
        <div class="scene-body">
          ${f.spoiler ? renderSpoilerWrap(answerHtml, '🔒 Spoiler FAQ — Tap or Enter to reveal') : answerHtml}
        </div>
      </details>`;
    }).join('')}
  </div>`;
}

export function formatBoldLead(text) {
  const idx = text.indexOf(':');
  if (idx > 0 && idx < 68) return `<strong>${esc(text.slice(0, idx + 1))}</strong>${esc(text.slice(idx + 1))}`;
  return esc(text);
}

export function renderSceneDetails(volNum, sc, isFirst) {
  const sceneUrl = u(`/volumes/vol-${volNum}/#${sc.id}`);
  return `<details class="scene-acc" id="${esc(sc.id)}"${isFirst ? ' open' : ''}>
    <summary class="scene-header">
      <div class="scene-title-wrap">
        <div class="scene-title">Scene ${sc.index}: ${esc(sc.title)}</div>
        ${sc.cast ? `<div class="scene-cast">Cast: ${esc(sc.cast)}</div>` : ''}
      </div>
      ${CHEVRON}
    </summary>
    <div class="scene-body">
      <div class="scene-mini-tools">
        <button type="button" class="chip-tool" data-save-scene="${esc(sc.id)}" data-vol-num="${volNum}" data-scene-title="${esc(`Vol. ${volNum} • Scene ${sc.index}: ${sc.title}`)}" data-scene-url="${esc(sceneUrl)}">📑 Save Scene</button>
        <button type="button" class="chip-tool" data-copy-url="${esc(sceneUrl)}">🔗 Copy Scene Link</button>
      </div>
      ${sc.bullets.length ? `<ul class="scene-bullets">${sc.bullets.map((b) => `<li class="${b.sub ? 'sub-bullet' : ''}">${esc(b.text)}</li>`).join('')}</ul>` : ''}
      ${sc.quotes.length ? `<div class="quotes-wrap">${sc.quotes.map((q, qi) => `
        <div class="quote-box">
          <div class="quote-speaker">${esc(q.speaker)}<span class="quote-emotion">[${esc(q.emotion)}]</span></div>
          <div class="quote-text">${esc(q.text)}</div>
          <button type="button" class="quote-copy-btn" aria-label="Copy and save quote" title="Copy & save quote"
            data-quote-id="${esc(`${sc.id}-q${qi}`)}"
            data-quote-src="${esc(`Vol. ${volNum} • Scene ${sc.index}`)}"
            data-quote-text="${esc(`${q.speaker} [${q.emotion}]: ${q.text}`)}">📋</button>
        </div>`).join('')}</div>` : ''}
    </div>
  </details>`;
}

export function renderCharacterCard(c) {
  const bCls = c.statusCat === 'alive' ? 'status-alive' : (c.statusCat === 'dead' ? 'status-dead' : 'status-other');
  const statusBlock = `
    <div class="char-row"><strong>${esc(c.statusKey)}:</strong> ${esc(c.statusRaw)}</div>
    ${c.fields['Hidden Hook'] ? `<div class="char-row" style="margin-top:4px;"><strong>Hidden Hook:</strong> ${esc(c.fields['Hidden Hook'])}</div>` : ''}
  `;
  return `<article class="char-card" id="${esc(c.slug)}" data-status="${esc(c.statusCat)}" data-group="${esc(c.groupSlug)}">
    <span id="char-${c.num}" class="sr-only">Character #${c.num}</span>
    <div class="char-head">
      <h3 class="char-name"><span class="char-num">#${c.num}</span>${esc(c.name)}</h3>
      ${renderSpoilerWrap(`<span class="status-pill ${bCls}">${esc(c.badge)}</span>`, 'Tap')}
    </div>
    <div class="char-meta">${esc(c.fields['Role / Species'] || '')}${c.fields['Height'] ? ` • ${esc(c.fields['Height'])}` : ''} • <a href="${esc(u(`/characters/${c.groupSlug}/`))}">${esc(c.groupTitle)}</a></div>
    ${c.fields['Vibe'] ? `<div class="char-row"><strong>Vibe:</strong> ${esc(c.fields['Vibe'])}</div>` : ''}
    ${c.fields['Public Goal'] ? `<div class="char-row"><strong>Public Goal:</strong> ${esc(c.fields['Public Goal'])}</div>` : ''}
    ${renderSpoilerWrap(statusBlock, '🔒 Tap or Enter to reveal status & hidden hook')}
    ${c.fields['Combat & Powers'] ? `<div class="char-row"><strong>Combat &amp; Powers:</strong> ${esc(c.fields['Combat & Powers'])}</div>` : ''}
  </article>`;
}

export function renderLayout({
  title,
  description,
  canonicalPath,
  activeNav = 'home',
  isHome = false,
  noindex = false,
  schemaGraph = [],
  bottomNav,
  bodyHtml,
  extraScript = ''
}) {
  const canon = absUrl(canonicalPath);
  const robots = noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const volCount = VOL_META.length;
  const charCount = SITE.charCards;
  const navTabs = [
    { id: 'home', label: 'Home', path: '/' },
    { id: 'rpg', label: '🎮 Play RPG', path: '/rpg/' },
    { id: 'volumes', label: `Volumes 1–${volCount}`, path: '/volumes/' },
    ...VOL_META.map((v) => ({ id: v.slug, label: `Vol. ${v.num}`, path: `/volumes/${v.slug}/` })),
    { id: 'characters', label: `Characters (${charCount})`, path: '/characters/' },
    { id: 'lore', label: 'Lore & Rules', path: '/lore/' },
    { id: 'deaths', label: 'Deaths', path: '/lore/deaths/' },
    { id: 'timeline', label: 'Timeline', path: '/lore/timeline/' },
    { id: 'saved', label: 'Saved', path: '/saved/' },
    { id: 'about', label: 'About', path: '/about/' }
  ];
  const bn = bottomNav || {
    left: { label: '← Volumes', path: '/volumes/' },
    mid: { label: 'Home', path: '/' },
    right: { label: 'Characters →', path: '/characters/' }
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="robots" content="${esc(robots)}" />
  <meta name="msvalidate.01" content="71A404A9EF2A1A665AEE34AE85DB321E" />
  <meta name="theme-color" content="#0d0d10" />
  <meta name="author" content="Chainsaw Archive Editorial" />
  <link rel="canonical" href="${esc(canon)}" />
  <meta property="og:type" content="${isHome ? 'website' : 'article'}" />
  <meta property="og:site_name" content="${esc(SITE.name)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canon)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta property="og:image" content="${esc(absUrl('/assets/favicon.jpg'))}" />
  <meta name="twitter:image" content="${esc(absUrl('/assets/favicon.jpg'))}" />
  <link rel="icon" type="image/jpeg" href="${esc(u('/assets/favicon.jpg'))}" />
  <link rel="shortcut icon" href="${esc(u('/assets/favicon.jpg'))}" />
  <link rel="apple-touch-icon" href="${esc(u('/assets/favicon.jpg'))}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Oswald:wght@600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="${esc(u('/assets/styles.css'))}?v=${ASSET_V}" />
  ${schemaGraph.length ? `<script type="application/ld+json">${safeJsonLd(schemaGraph)}</script>` : ''}
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('consent', 'default', {
      ad_storage: 'denied',
      analytics_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','GTM-WCRRK7VC');
  </script>
</head>
<body data-base="${esc(SITE.basePath)}" data-support-url="${esc(SITE.supportUrl)}" data-is-home="${isHome ? 'true' : 'false'}" data-vol-count="${volCount}" data-char-count="${charCount}">
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WCRRK7VC" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="top-header" id="top-header">
    <div class="header-inner">
      <button type="button" class="icon-btn" id="menu-open-btn" aria-label="Open navigation menu">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
      <a class="brand notranslate" href="${esc(u('/'))}" translate="no" aria-label="Chainsaw Archive Home">CHAINSAW <span>ARCHIVE</span></a>
      <a class="icon-btn saved-dot" href="${esc(u('/saved/'))}" aria-label="Saved bookmarks and quotes" title="Saved & Reading List">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
        <span class="saved-count-badge" id="saved-count-badge">0</span>
      </a>
      <button type="button" class="support-btn" data-support-open aria-label="Support Us">Support Us ❤️</button>
    </div>

    <div class="utility-bar">
      <form class="search-form" action="${esc(u('/search/'))}" method="get" role="search">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <label for="global-search" class="sr-only">Search Chainsaw Archive</label>
        <input type="search" id="global-search" class="search-input" name="q" placeholder="Search Vol. 1–${volCount}, cast, lore..." autocomplete="off" />
      </form>
      <div class="translate-box" title="Translate (loads Google Translate only after consent)">
        <div id="google_translate_element"><button type="button" class="translate-enable-btn" id="translate-enable-btn">🌐 Translate</button></div>
      </div>
    </div>
    <div class="read-progress" id="read-progress"></div>
  </header>

  <nav class="tab-strip" aria-label="Archive Sections">
    <div class="tab-strip-inner">
      ${navTabs.map((t) => `<a class="nav-pill${activeNav === t.id ? ' active' : ''}" href="${esc(u(t.path))}">${esc(t.label)}</a>`).join('')}
    </div>
  </nav>

  <div class="drawer-backdrop" id="drawer-backdrop"></div>
  <aside class="drawer" id="drawer" aria-label="Archive Navigation">
    <div class="drawer-head">
      <div class="drawer-title notranslate" translate="no">CHAINSAW <span>ARCHIVE</span></div>
      <button type="button" class="icon-btn" id="menu-close-btn" aria-label="Close navigation">&times;</button>
    </div>
    <div class="drawer-section">
      <p class="drawer-label">Reading Size</p>
      <div class="font-controls">
        <button type="button" class="font-btn" data-fsize="0.93">A-</button>
        <button type="button" class="font-btn" data-fsize="1">A</button>
        <button type="button" class="font-btn" data-fsize="1.12">A+</button>
      </div>
    </div>
    <div class="drawer-section">
      <p class="drawer-label">Explore</p>
      <a class="drawer-link${activeNav === 'home' ? ' active' : ''}" href="${esc(u('/'))}">Home <small>Overview + FAQ</small></a>
      <a class="drawer-link${activeNav === 'rpg' ? ' active' : ''}" href="${esc(u('/rpg/'))}">🎮 Play Chainsaw RPG <small>BYOK</small></a>
      <a class="drawer-link${activeNav === 'volumes' ? ' active' : ''}" href="${esc(u('/volumes/'))}">All Volumes <small>Vols. 1–${volCount}</small></a>
      <a class="drawer-link${activeNav === 'characters' ? ' active' : ''}" href="${esc(u('/characters/'))}">${charCount} Characters <small>Encyclopedia</small></a>
      <a class="drawer-link${activeNav === 'lore' ? ' active' : ''}" href="${esc(u('/lore/'))}">Lore &amp; Contracts <small>Hub</small></a>
      <a class="drawer-link${activeNav === 'deaths' ? ' active' : ''}" href="${esc(u('/lore/deaths/'))}">Death List <small>Vols. 1–${volCount}</small></a>
      <a class="drawer-link${activeNav === 'timeline' ? ' active' : ''}" href="${esc(u('/lore/timeline/'))}">Timeline <small>Sept. 12, 1997</small></a>
      <a class="drawer-link${activeNav === 'search' ? ' active' : ''}" href="${esc(u('/search/'))}">Search Archive <small>Multi-word</small></a>
      <a class="drawer-link${activeNav === 'saved' ? ' active' : ''}" href="${esc(u('/saved/'))}">Saved &amp; Progress <small>Local</small></a>
    </div>
    <div class="drawer-section">
      <p class="drawer-label">${esc(SITE.scopeShort)}</p>
      ${VOL_META.map((v) => `<a class="drawer-link${activeNav === v.slug ? ' active' : ''}" href="${esc(u(`/volumes/${v.slug}/`))}">Vol. ${v.num}: ${esc(v.arc)} <small>${esc(v.chapters)}</small></a>`).join('')}
    </div>
    <div class="drawer-section">
      <p class="drawer-label">Character Groups</p>
      ${CHAR_GROUPS.map((g) => `<a class="drawer-link" href="${esc(u(`/characters/${g.slug}/`))}">${esc(g.shortTitle)} <small>${g.ids.length} cards</small></a>`).join('')}
    </div>
    <div class="drawer-section">
      <p class="drawer-label">Legal &amp; Support</p>
      <a class="drawer-link${activeNav === 'about' ? ' active' : ''}" href="${esc(u('/about/'))}">About &amp; Editorial</a>
      <a class="drawer-link${activeNav === 'privacy' ? ' active' : ''}" href="${esc(u('/privacy/'))}">Privacy Policy &amp; Cookies</a>
      <a class="drawer-link${activeNav === 'terms' ? ' active' : ''}" href="${esc(u('/terms/'))}">Terms of Service</a>
      <a class="drawer-link${activeNav === 'contact' ? ' active' : ''}" href="${esc(u('/contact/'))}">Contact / Corrections</a>
      <button type="button" class="drawer-link" data-support-open>Support Us ❤️ <small>JAMI Tip Jar</small></button>
    </div>
  </aside>

  <main class="main-container" id="main-content">
    ${bodyHtml}
    <footer class="site-footer">
      <p style="margin:0 0 6px;">${esc(SITE.name)} — Independent Fan Lore &amp; Chapter Reference Database (${esc(SITE.scopeNote)}).</p>
      <p style="margin:0;">
        <a href="${esc(u('/lore/deaths/'))}">Deaths</a>•
        <a href="${esc(u('/lore/contracts-and-rules/'))}">Contracts</a>•
        <a href="${esc(u('/lore/major-devils/'))}">Major Devils</a>•
        <a href="${esc(u('/lore/timeline/'))}">Timeline</a>•
        <a href="${esc(u('/about/'))}">About</a>•
        <a href="${esc(u('/privacy/'))}">Privacy Policy</a>•
        <a href="${esc(u('/terms/'))}">Terms</a>•
        <a href="${esc(u('/contact/'))}">Contact</a>•
        <a href="${esc(u('/llms.txt'))}">AI Index</a>•
        <button type="button" data-cookie-reopen>Cookie Settings</button>•
        <button type="button" data-support-open>Support Us ❤️</button>
      </p>
    </footer>
  </main>

  <button type="button" class="top-fab" id="top-fab" aria-label="Back to top">↑</button>

  <nav class="bottom-nav" aria-label="Quick pagination">
    <div class="bottom-nav-inner">
      <a class="bnav-btn" href="${esc(u(bn.left.path))}">${esc(bn.left.label)}</a>
      <a class="bnav-btn" href="${esc(u(bn.mid.path))}">${esc(bn.mid.label)}</a>
      <a class="bnav-btn" href="${esc(u(bn.right.path))}">${esc(bn.right.label)}</a>
    </div>
  </nav>

  <div class="cookie-bar" id="cookie-bar" role="dialog" aria-label="Privacy and cookie consent">
    <p><strong>Your privacy choice:</strong> Third-party scripts (<strong>Adsterra ads</strong> and <strong>Google Translate</strong>) are <strong>blocked by default</strong>. Tap <em>Accept All</em> to enable them, or <em>Essential Only</em> to keep only local browser storage for bookmarks, reading size, and spoiler settings. <a href="${esc(u('/privacy/'))}">Privacy Policy</a>.</p>
    <div class="cookie-actions">
      <button type="button" class="cookie-btn cookie-essential" id="cookie-essential-btn">Essential Only</button>
      <button type="button" class="cookie-btn cookie-accept" id="cookie-accept-btn">Accept All</button>
    </div>
  </div>

  <div class="modal-backdrop" id="support-modal" role="dialog" aria-modal="true" aria-labelledby="support-modal-title">
    <div class="modal-card">
      <div class="modal-head">
        <h2 id="support-modal-title">Support Chainsaw Archive ❤️</h2>
        <button type="button" class="icon-btn" id="close-support-btn" aria-label="Close support modal">&times;</button>
      </div>
      <p style="font-size:0.87rem;color:#d1d5db;margin:0 0 14px;line-height:1.55;">
        Chainsaw Archive is a free, independent fan database with zero paywalls. You can send an optional tip globally via <strong>Visa / Mastercard (USD, EUR, GBP)</strong> or local mobile payment on JAMI:
      </p>
      <a class="jami-cta" href="${esc(SITE.supportUrl)}" target="_blank" rel="noopener noreferrer">❤️ Send a Tip via JAMI (Global &amp; Local)</a>
      <button type="button" class="copy-all-btn" id="copy-jami-btn">📋 Copy Support Link (jami.bio)</button>
    </div>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite">Done!</div>
  <script src="${esc(u('/assets/app.js'))}?v=${ASSET_V}" defer></script>
  ${extraScript ? `<script src="${esc(extraScript)}?v=${ASSET_V}" defer></script>` : ''}
</body>
</html>`;
}

export function renderRedirectStub(targetPath, label) {
  const full = absUrl(targetPath);
  const rel = u(targetPath);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Moved — ${esc(label)} | ${esc(SITE.name)}</title>
  <meta http-equiv="refresh" content="0; url=${esc(rel)}" />
  <link rel="canonical" href="${esc(full)}" />
  <meta name="robots" content="noindex, follow" />
</head>
<body style="background:#0d0d10;color:#f3f4f6;font-family:sans-serif;padding:24px;">
  <p>This page moved to <a style="color:#fb7185;" href="${esc(rel)}">${esc(label)}</a>.</p>
  <script>location.replace(${JSON.stringify(rel)});</script>
</body>
</html>`;
}
