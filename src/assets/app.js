(() => {
  'use strict';

  const BASE = document.body.dataset.base || '/chainsaw-archive';
  const SUPPORT_URL = document.body.dataset.supportUrl || 'https://jami.bio/pddtheum9og';
  const IS_HOME = document.body.dataset.isHome === 'true';
  const TOTAL_VOLS = Number(document.body.dataset.volCount) || 10;
  const CHAR_COUNT = Number(document.body.dataset.charCount) || 54;
  const CONSENT_KEY = 'chainsaw_archive_consent_v1';
  const STORE_KEY = 'chainsaw_archive_state_v2';

  const esc = (s) => String(s || '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  const url = (p) => `${BASE}${p.startsWith('/') ? p : '/' + p}`;

  const safeDecode = (value) => {
    try { return decodeURIComponent(value); } catch (_) { return String(value || ''); }
  };

  // ---------- 1. Legacy #hash redirects ----------
  function maybeRedirectLegacyHash() {
    if (!IS_HOME || !location.hash || location.hash === '#') return false;
    const raw = location.hash.slice(1).trim();
    if (!raw || raw === 'index') {
      history.replaceState(null, '', location.pathname + location.search);
      return false;
    }
    const [part, sub] = raw.split('/');
    let dest = null;
    if (/^vol-(?:[1-9]|1[01])$/.test(part)) {
      dest = url(`/volumes/${part}/${sub ? '#' + encodeURIComponent(safeDecode(sub)) : ''}`);
    } else if (part === 'characters') {
      dest = url('/characters/');
    } else if (part === 'lore') {
      dest = url('/lore/');
    } else if (part === 'rpg') {
      dest = url('/rpg/');
    } else if (part === 'saved') {
      dest = url('/saved/');
    } else if (part === 'about' || part === 'privacy' || part === 'terms' || part === 'contact') {
      dest = url(`/${part}/`);
    } else if (part === 'search' && sub) {
      dest = url(`/search/?q=${encodeURIComponent(safeDecode(sub))}`);
    }
    if (dest) {
      location.replace(dest);
      return true;
    }
    return false;
  }
  if (maybeRedirectLegacyHash()) return;

  // ---------- 2. LocalStorage State (Spoiler Shield defaults ON for new visitors) ----------
  function loadStore() {
    try {
      const p = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      return {
        readVols: Array.isArray(p.readVols) ? p.readVols : [],
        savedVols: Array.isArray(p.savedVols) ? p.savedVols : [],
        savedScenes: Array.isArray(p.savedScenes) ? p.savedScenes : [],
        savedQuotes: Array.isArray(p.savedQuotes) ? p.savedQuotes : [],
        fontScale: typeof p.fontScale === 'number' ? p.fontScale : 1,
        hideSpoilers: typeof p.hideSpoilers === 'boolean' ? p.hideSpoilers : true
      };
    } catch (_) {
      return { readVols: [], savedVols: [], savedScenes: [], savedQuotes: [], fontScale: 1, hideSpoilers: true };
    }
  }
  const persist = loadStore();
  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(persist)); } catch (_) {}
    updateSavedBadge();
  }
  function updateSavedBadge() {
    const n = persist.savedVols.length + persist.savedScenes.length + persist.savedQuotes.length;
    const badge = document.getElementById('saved-count-badge');
    if (badge) {
      badge.textContent = String(n);
      badge.classList.toggle('show', n > 0);
    }
  }

  // ---------- 3. Toast & Clipboard ----------
  let toastTimer = null;
  function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }
  function copyText(text, msg) {
    const done = () => showToast(msg || 'Copied!');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
    cb();
  }

  // ---------- 4. Strict Consent Gate (Ads + Google Translate + GTM Consent Mode v2) ----------
  let thirdPartyLoaded = false;
  function getConsent() {
    try { return localStorage.getItem(CONSENT_KEY) || ''; } catch (_) { return ''; }
  }
  function setConsent(val) {
    try { localStorage.setItem(CONSENT_KEY, val); } catch (_) {}
  }
  function clearTranslateCookies() {
    const past = 'expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = `googtrans=; ${past}; path=/`;
    document.cookie = `googtrans=; ${past}; path=${BASE}`;
    if (location.hostname && location.hostname.includes('.')) {
      document.cookie = `googtrans=; ${past}; path=/; domain=.${location.hostname}`;
    }
  }
  function loadAdsAfterConsent() {
    document.querySelectorAll('.ad-slot').forEach((slot) => {
      const kind = slot.dataset.adKind;
      const src = slot.dataset.adSrc;
      const containerId = slot.dataset.adContainer;
      if (!src) return;
      if (kind === 'native' && containerId && !document.getElementById(containerId)) {
        slot.classList.add('consented');
        const sc = document.createElement('script');
        sc.async = true;
        sc.setAttribute('fetchpriority', 'high');
        sc.setAttribute('data-cfasync', 'false');
        sc.src = src;
        const div = document.createElement('div');
        div.id = containerId;
        slot.appendChild(sc);
        slot.appendChild(div);
      } else if (kind === 'banner' && !slot.dataset.injected) {
        slot.dataset.injected = '1';
        slot.classList.add('consented');
        const sc = document.createElement('script');
        sc.async = true;
        sc.src = src;
        slot.appendChild(sc);
      }
    });
  }
  function loadTranslateAfterConsent() {
    const host = document.getElementById('google_translate_element');
    if (!host || host.dataset.loaded === '1') return;
    host.dataset.loaded = '1';
    window.googleTranslateElementInit = () => {
      if (!window.google || !window.google.translate) return;
      host.innerHTML = '';
      new window.google.translate.TranslateElement({
        pageLanguage: 'en',
        includedLanguages: 'so,am,ar,es,fr,pt,hi,ja,zh-CN,de,ru,tr,sw,om,ti,id,ko',
        autoDisplay: false
      }, 'google_translate_element');
      syncHeaderOffset();
    };
    const sc = document.createElement('script');
    sc.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    sc.async = true;
    sc.onerror = () => {
      host.innerHTML = '<span style="font-size:0.72rem;color:#9ca3af;">Offline</span>';
    };
    document.head.appendChild(sc);
  }
  function loadThirdPartyServices() {
    if (thirdPartyLoaded) return;
    thirdPartyLoaded = true;
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: 'granted',
        analytics_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted'
      });
    }
    loadAdsAfterConsent();
    loadTranslateAfterConsent();
  }

  const cookieBar = document.getElementById('cookie-bar');
  const openCookieBar = () => { if (cookieBar) cookieBar.classList.add('show'); };
  const closeCookieBar = () => { if (cookieBar) cookieBar.classList.remove('show'); };

  const currentConsent = getConsent();
  if (currentConsent === 'all') {
    loadThirdPartyServices();
  } else if (currentConsent === '') {
    openCookieBar();
  }

  const acceptBtn = document.getElementById('cookie-accept-btn');
  const essentialBtn = document.getElementById('cookie-essential-btn');
  if (acceptBtn) {
    acceptBtn.addEventListener('click', () => {
      setConsent('all');
      closeCookieBar();
      loadThirdPartyServices();
      showToast('Analytics, Ads & Translate enabled.');
    });
  }
  if (essentialBtn) {
    essentialBtn.addEventListener('click', () => {
      const wasAll = getConsent() === 'all';
      setConsent('essential');
      clearTranslateCookies();
      closeCookieBar();
      if (wasAll) location.reload();
      else showToast('Essential storage only saved. Full tracking blocked.');
    });
  }
  document.querySelectorAll('[data-cookie-reopen]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openCookieBar();
      if (acceptBtn) acceptBtn.focus();
    });
  });
  const translateGateBtn = document.getElementById('translate-enable-btn');
  if (translateGateBtn) {
    translateGateBtn.addEventListener('click', () => {
      if (getConsent() === 'all') loadTranslateAfterConsent();
      else {
        openCookieBar();
        showToast('Tap "Accept All" to load Google Translate.');
      }
    });
  }

  // ---------- 5. Keyboard-Accessible Spoiler Shield ----------
  function setWrapMasked(wrap, masked) {
    const content = wrap.querySelector('.spoiler-content');
    const btn = wrap.querySelector('.spoiler-btn');
    wrap.classList.toggle('masked', masked);
    if (content) {
      if (masked) {
        content.setAttribute('aria-hidden', 'true');
        content.setAttribute('inert', '');
      } else {
        content.removeAttribute('aria-hidden');
        content.removeAttribute('inert');
      }
    }
    if (btn) {
      btn.setAttribute('aria-expanded', masked ? 'false' : 'true');
      btn.tabIndex = masked ? 0 : -1;
    }
  }
  function bindSpoilerWraps(root = document) {
    root.querySelectorAll('.spoiler-wrap').forEach((wrap) => {
      const btn = wrap.querySelector('.spoiler-btn');
      if (btn && btn.dataset.bound !== '1') {
        btn.dataset.bound = '1';
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          wrap.dataset.revealed = 'true';
          setWrapMasked(wrap, false);
          const content = wrap.querySelector('.spoiler-content');
          if (content) {
            content.setAttribute('tabindex', '-1');
            content.focus({ preventScroll: true });
          }
        });
      }
      const shouldMask = persist.hideSpoilers && wrap.dataset.revealed !== 'true';
      setWrapMasked(wrap, shouldMask);
    });
  }
  function syncSpoilerButtons() {
    document.querySelectorAll('[data-spoiler-toggle]').forEach((btn) => {
      btn.classList.toggle('active', persist.hideSpoilers);
      btn.setAttribute('aria-pressed', persist.hideSpoilers ? 'true' : 'false');
      btn.textContent = persist.hideSpoilers ? '🔒 Spoilers Hidden' : '👁️ Hide Spoilers';
    });
  }
  document.querySelectorAll('[data-spoiler-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      persist.hideSpoilers = !persist.hideSpoilers;
      document.querySelectorAll('.spoiler-wrap').forEach((w) => { delete w.dataset.revealed; });
      saveStore();
      syncSpoilerButtons();
      bindSpoilerWraps(document);
      showToast(persist.hideSpoilers ? 'Spoiler shield ON.' : 'Spoilers visible.');
    });
  });
  syncSpoilerButtons();
  bindSpoilerWraps(document);

  // ---------- 6. Header, Drawer, Modal, Font Size, Scroll ----------
  function syncHeaderOffset() {
    const hdr = document.getElementById('top-header');
    if (hdr) {
      document.documentElement.style.setProperty('--header-offset', `${Math.ceil(hdr.getBoundingClientRect().height)}px`);
    }
  }
  function applyFontScale(scale) {
    persist.fontScale = scale;
    document.documentElement.style.setProperty('--font-scale', String(scale));
    document.querySelectorAll('.font-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.fsize) === scale);
    });
    saveStore();
    syncHeaderOffset();
  }
  applyFontScale(persist.fontScale);
  updateSavedBadge();
  syncHeaderOffset();
  window.addEventListener('resize', syncHeaderOffset);
  if (window.ResizeObserver) {
    const hdr = document.getElementById('top-header');
    if (hdr) new ResizeObserver(syncHeaderOffset).observe(hdr);
  }
  document.querySelectorAll('.font-btn').forEach((b) => {
    b.addEventListener('click', () => applyFontScale(Number(b.dataset.fsize)));
  });

  const drawer = document.getElementById('drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const closeDrawer = () => {
    if (drawer) drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
  };
  const openDrawer = () => {
    if (drawer) drawer.classList.add('open');
    if (backdrop) backdrop.classList.add('open');
  };
  const menuOpen = document.getElementById('menu-open-btn');
  const menuClose = document.getElementById('menu-close-btn');
  if (menuOpen) menuOpen.addEventListener('click', openDrawer);
  if (menuClose) menuClose.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  const modal = document.getElementById('support-modal');
  const openModal = () => { if (modal) modal.classList.add('open'); };
  const closeModal = () => { if (modal) modal.classList.remove('open'); };
  document.querySelectorAll('[data-support-open]').forEach((b) => {
    b.addEventListener('click', () => { closeDrawer(); openModal(); });
  });
  const modalClose = document.getElementById('close-support-btn');
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  const copyJami = document.getElementById('copy-jami-btn');
  if (copyJami) copyJami.addEventListener('click', () => copyText(SUPPORT_URL, 'JAMI support link copied!'));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeDrawer(); closeModal(); }
  });

  const topFab = document.getElementById('top-fab');
  const prog = document.getElementById('read-progress');
  window.addEventListener('scroll', () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
    if (prog) prog.style.width = `${pct}%`;
    if (topFab) topFab.classList.toggle('show', window.scrollY > 420);
  }, { passive: true });
  if (topFab) topFab.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // ---------- 7. Home Progress + Volume Controls ----------
  function refreshHomeProgress() {
    const count = persist.readVols.length;
    const pct = Math.min(100, Math.round((count / TOTAL_VOLS) * 100));
    const fill = document.getElementById('home-progress-fill');
    const txt = document.getElementById('home-progress-text');
    if (fill) fill.style.width = `${pct}%`;
    if (txt) txt.textContent = `${count} / ${TOTAL_VOLS} Volumes (${pct}%)`;
    document.querySelectorAll('[data-vol-badge]').forEach((el) => {
      const n = Number(el.dataset.volBadge);
      const parts = [];
      if (persist.readVols.includes(n)) parts.push('✓ Read');
      if (persist.savedVols.includes(n)) parts.push('🔖');
      el.textContent = parts.length ? ` • ${parts.join(' ')}` : '';
    });
  }
  refreshHomeProgress();

  function openHashDetails() {
    if (!location.hash || location.hash.length < 2) return;
    const el = document.getElementById(safeDecode(location.hash.slice(1)));
    if (el && el.tagName === 'DETAILS') {
      el.open = true;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  openHashDetails();
  window.addEventListener('popstate', openHashDetails);

  document.querySelectorAll('[data-expand-all]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('details.scene-acc').forEach((d) => { d.open = true; });
    });
  });
  document.querySelectorAll('[data-collapse-all]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('details.scene-acc').forEach((d) => { d.open = false; });
    });
  });
  const jumpSelect = document.getElementById('scene-jump-select');
  if (jumpSelect) {
    jumpSelect.addEventListener('change', (e) => {
      const id = e.target.value;
      if (!id) return;
      const el = document.getElementById(id);
      if (el) {
        if (el.tagName === 'DETAILS') el.open = true;
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      e.target.value = '';
    });
  }

  document.querySelectorAll('[data-mark-read]').forEach((btn) => {
    const num = Number(btn.dataset.markRead);
    const sync = () => {
      const isRead = persist.readVols.includes(num);
      btn.classList.toggle('active', isRead);
      btn.textContent = isRead ? '✓ Marked as Read' : '○ Mark Volume Read';
    };
    sync();
    btn.addEventListener('click', () => {
      const idx = persist.readVols.indexOf(num);
      if (idx >= 0) persist.readVols.splice(idx, 1);
      else persist.readVols.push(num);
      saveStore();
      sync();
      showToast(idx >= 0 ? `Volume ${num} unmarked.` : `Volume ${num} marked as read ✓`);
    });
  });
  document.querySelectorAll('[data-save-vol]').forEach((btn) => {
    const num = Number(btn.dataset.saveVol);
    const sync = () => {
      const saved = persist.savedVols.includes(num);
      btn.classList.toggle('bookmarked', saved);
      btn.textContent = saved ? '🔖 Saved' : '📑 Save Volume';
    };
    sync();
    btn.addEventListener('click', () => {
      const idx = persist.savedVols.indexOf(num);
      if (idx >= 0) persist.savedVols.splice(idx, 1);
      else persist.savedVols.push(num);
      saveStore();
      sync();
      showToast(idx >= 0 ? `Removed Volume ${num} from Saved.` : `Saved Volume ${num} 🔖`);
    });
  });
  document.querySelectorAll('[data-copy-url]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.copyUrl ? `${location.origin}${btn.dataset.copyUrl}` : location.href;
      copyText(target, 'Link copied!');
    });
  });
  document.querySelectorAll('[data-save-scene]').forEach((btn) => {
    const id = btn.dataset.saveScene;
    const sync = () => {
      const saved = persist.savedScenes.some((s) => s.id === id);
      btn.classList.toggle('saved', saved);
      btn.textContent = saved ? '🔖 Scene Saved' : '📑 Save Scene';
    };
    sync();
    btn.addEventListener('click', () => {
      const idx = persist.savedScenes.findIndex((s) => s.id === id);
      if (idx >= 0) {
        persist.savedScenes.splice(idx, 1);
        showToast('Scene removed from Saved.');
      } else {
        persist.savedScenes.unshift({
          id,
          volNum: Number(btn.dataset.volNum),
          title: btn.dataset.sceneTitle,
          href: btn.dataset.sceneUrl
        });
        showToast('Scene saved!');
      }
      saveStore();
      sync();
    });
  });
  document.querySelectorAll('.quote-copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.quoteId;
      const text = btn.dataset.quoteText;
      const src = btn.dataset.quoteSrc;
      if (qid && !persist.savedQuotes.some((q) => q.id === qid)) {
        persist.savedQuotes.unshift({ id: qid, src, text });
        if (persist.savedQuotes.length > 50) persist.savedQuotes.pop();
        saveStore();
      }
      copyText(`"${text}" — ${src} (Chainsaw Archive)`, 'Quote copied & saved!');
    });
  });

  // ---------- 8. Character Directory Filter (Bulletproof: inline !important + live counts) ----------
  const charInput = document.getElementById('char-filter-input');
  const charGrid = document.getElementById('char-grid-host');
  if (charGrid) {
    const allCards = Array.from(charGrid.querySelectorAll('.char-card'));
    const countNum = document.getElementById('char-count-num');
    const statusLine = countNum ? countNum.parentElement : null;
    const filterLabels = {
      all: 'All',
      alive: 'Alive',
      dead: 'Deceased',
      other: 'Neutralized / Unconfirmed'
    };
    let activeFilter = 'all';

    const countMatching = (filterKey) => allCards.filter((card) => {
      const status = (card.dataset.status || '').toLowerCase();
      const group = (card.dataset.group || '').toLowerCase();
      if (filterKey === 'all') return true;
      if (filterKey === 'alive' || filterKey === 'dead' || filterKey === 'other') return status === filterKey;
      return group === filterKey;
    }).length;

    const filterBtns = Array.from(document.querySelectorAll('[data-cfilter]'));
    filterBtns.forEach((btn) => {
      const fk = (btn.dataset.cfilter || 'all').toLowerCase();
      const baseLabel = btn.dataset.baseLabel || btn.textContent.replace(/\s*\(\d+\)\s*$/, '').trim();
      btn.dataset.baseLabel = baseLabel;
      btn.textContent = `${baseLabel} (${countMatching(fk)})`;
      if (fk !== 'all' && !filterLabels[fk]) filterLabels[fk] = baseLabel;
    });

    let emptyNote = document.getElementById('char-empty-note');
    if (!emptyNote) {
      emptyNote = document.createElement('p');
      emptyNote.id = 'char-empty-note';
      emptyNote.style.cssText = 'color:#9ca3af;font-size:0.9rem;padding:16px 4px;';
      emptyNote.textContent = 'No characters match that filter.';
      emptyNote.hidden = true;
      emptyNote.style.setProperty('display', 'none', 'important');
      charGrid.after(emptyNote);
    }

    const applyCharFilter = () => {
      const q = (charInput ? charInput.value : '').trim().toLowerCase();
      const terms = q ? q.split(/\s+/).filter(Boolean) : [];
      let shown = 0;

      allCards.forEach((card) => {
        const status = (card.dataset.status || '').toLowerCase();
        const group = (card.dataset.group || '').toLowerCase();
        const text = (card.textContent || '').toLowerCase();
        let ok = true;

        if (activeFilter === 'alive' || activeFilter === 'dead' || activeFilter === 'other') {
          ok = status === activeFilter;
        } else if (activeFilter !== 'all') {
          ok = group === activeFilter;
        }
        if (ok && terms.length) ok = terms.every((t) => text.includes(t));

        card.hidden = !ok;
        card.setAttribute('aria-hidden', ok ? 'false' : 'true');
        if (ok) {
          card.style.removeProperty('display');
          shown++;
        } else {
          card.style.setProperty('display', 'none', 'important');
        }
      });

      emptyNote.hidden = shown > 0;
      if (shown > 0) emptyNote.style.setProperty('display', 'none', 'important');
      else emptyNote.style.removeProperty('display');

      if (statusLine) {
        const label = filterLabels[activeFilter] || activeFilter;
        statusLine.innerHTML = `Showing <strong id="char-count-num" style="color:#fff;">${shown}</strong> of ${allCards.length} cards — Filter: <strong>${esc(label)}</strong>${q ? ` • Search: “${esc(q)}”` : ''}.`;
      } else if (countNum) {
        countNum.textContent = String(shown);
      }

      filterBtns.forEach((b) => {
        const isAct = (b.dataset.cfilter || 'all').toLowerCase() === activeFilter;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });
    };

    if (charInput) charInput.addEventListener('input', applyCharFilter);
    filterBtns.forEach((b) => {
      b.addEventListener('click', (e) => {
        e.preventDefault();
        activeFilter = (b.dataset.cfilter || 'all').toLowerCase();
        applyCharFilter();
      });
    });

    applyCharFilter();
  }

  // ---------- 9. Entity-Safe Multi-Word Search (/search/) ----------
  function highlightSafe(rawText, terms) {
    const str = String(rawText || '');
    if (!terms.length) return esc(str);
    const unique = Array.from(new Set(terms.filter(Boolean))).sort((a, b) => b.length - a.length);
    if (!unique.length) return esc(str);
    const pattern = new RegExp(unique.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi');
    let out = '';
    let last = 0;
    let m;
    while ((m = pattern.exec(str)) !== null) {
      if (m.index > last) out += esc(str.slice(last, m.index));
      out += `<mark>${esc(m[0])}</mark>`;
      last = m.index + m[0].length;
      if (m[0].length === 0) pattern.lastIndex++;
    }
    if (last < str.length) out += esc(str.slice(last));
    return out;
  }

  const searchHost = document.getElementById('search-results-host');
  if (searchHost) {
    const pageInput = document.getElementById('search-page-input');
    const summaryEl = document.getElementById('search-summary');
    let indexData = null;

    const makeSnippet = (text, terms) => {
      const low = text.toLowerCase();
      const pos = terms.map((t) => low.indexOf(t)).filter((i) => i >= 0).sort((a, b) => a - b)[0];
      const start = pos > 55 ? pos - 55 : 0;
      const end = Math.min(text.length, start + 190);
      return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
    };

    const renderResults = (rawQuery) => {
      const q = (rawQuery || '').trim();
      const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      if (!terms.length) {
        if (summaryEl) summaryEl.textContent = 'Type one or more words to search scenes, quotes, characters, and lore (e.g. aki snowball, makima rats, power birthday).';
        searchHost.innerHTML = '';
        return;
      }
      if (!indexData) {
        if (summaryEl) summaryEl.textContent = 'Loading search index…';
        return;
      }
      const matches = indexData.filter((item) => {
        const hay = `${item.title} ${item.meta} ${item.text}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      });
      if (summaryEl) summaryEl.textContent = `${matches.length} result${matches.length === 1 ? '' : 's'} for “${q}”`;
      if (!matches.length) {
        searchHost.innerHTML = `<div class="prose-card"><p>No matches found for <strong>${esc(q)}</strong>. Try simpler words like <em>Gun Devil</em>, <em>Reze</em>, <em>snowball</em>, <em>Halloween</em>, or <em>Pochita</em>.</p></div>`;
        return;
      }
      const groups = { Scene: [], Character: [], Lore: [], FAQ: [], Guide: [] };
      matches.forEach((m) => { (groups[m.kind] || groups.Guide).push(m); });
      const labels = {
        Scene: 'Scenes & Quotes',
        Character: `Characters (${CHAR_COUNT})`,
        Lore: 'Devil Contracts & Rules',
        FAQ: 'FAQ Answers',
        Guide: 'Guides & Pages'
      };
      let html = '';
      for (const key of ['Scene', 'Character', 'Lore', 'Guide', 'FAQ']) {
        const list = groups[key];
        if (!list.length) continue;
        html += `<h2 class="search-group-title">${labels[key]} (${list.length})</h2>`;
        html += list.slice(0, 40).map((it) => {
          const snip = highlightSafe(makeSnippet(it.text, terms), terms);
          const titleHtml = highlightSafe(it.title, terms);
          const inner = it.spoiler
            ? `<div class="spoiler-wrap" data-spoiler-result="1">
                 <button type="button" class="spoiler-btn" aria-expanded="false">🔒 Spoiler — Tap or Enter to reveal</button>
                 <div class="spoiler-content"><div class="search-hit-snippet">${snip}</div></div>
               </div>`
            : `<div class="search-hit-snippet">${snip}</div>`;
          return `
            <article class="search-hit">
              <div class="search-hit-meta">${esc(it.meta)}</div>
              <a href="${esc(url(it.href))}" style="font-weight:700;color:#fff;display:inline-block;margin-bottom:4px;">${titleHtml}</a>
              ${inner}
            </article>`;
        }).join('');
      }
      searchHost.innerHTML = html;
      bindSpoilerWraps(searchHost);
    };

    const syncFromUrl = () => {
      const q = new URLSearchParams(location.search).get('q') || '';
      if (pageInput) pageInput.value = q;
      renderResults(q);
    };

    fetch(url('/search-index.json'))
      .then((r) => r.json())
      .then((data) => {
        indexData = Array.isArray(data) ? data : [];
        syncFromUrl();
      })
      .catch(() => {
        if (summaryEl) summaryEl.textContent = 'Search index unavailable offline.';
      });

    if (pageInput) {
      let timer = null;
      pageInput.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          const val = pageInput.value.trim();
          const next = val ? `${location.pathname}?q=${encodeURIComponent(val)}` : location.pathname;
          history.replaceState(null, '', next);
          renderResults(val);
        }, 120);
      });
    }
    window.addEventListener('popstate', syncFromUrl);
  }

  // ---------- 10. Saved & Reading List Page (/saved/) ----------
  const savedHost = document.getElementById('saved-page-host');
  if (savedHost) {
    const renderSaved = () => {
      const pct = Math.min(100, Math.round((persist.readVols.length / TOTAL_VOLS) * 100));
      const readSorted = persist.readVols.slice().sort((a, b) => a - b);
      savedHost.innerHTML = `
        <section class="prose-card">
          <h2>Reading Progress (${persist.readVols.length} / ${TOTAL_VOLS} Volumes)</h2>
          <div class="progress-track" style="margin-bottom:10px;"><div class="progress-fill" style="width:${pct}%"></div></div>
          <p>Read volumes: ${readSorted.length ? readSorted.map((n) => `<a href="${esc(url(`/volumes/vol-${n}/`))}"><strong>Vol. ${n}</strong></a>`).join(', ') : 'None yet — tap “Mark Volume Read” inside any volume.'}</p>
        </section>
        <section class="prose-card">
          <h2>Saved Volumes (${persist.savedVols.length})</h2>
          ${persist.savedVols.length ? persist.savedVols.map((n) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
              <a href="${esc(url(`/volumes/vol-${n}/`))}" style="font-weight:600;color:#fff;">Volume ${n}</a>
              <button type="button" class="chip-tool" data-del-vol="${n}">Remove</button>
            </div>`).join('') : '<p>No volumes bookmarked yet.</p>'}
        </section>
        <section class="prose-card">
          <h2>Saved Scenes (${persist.savedScenes.length})</h2>
          ${persist.savedScenes.length ? persist.savedScenes.map((sc) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
              <a href="${esc(sc.href || url(`/volumes/vol-${sc.volNum}/#${sc.id}`))}" style="font-weight:600;color:#fff;font-size:0.86rem;">${esc(sc.title)}</a>
              <button type="button" class="chip-tool" data-del-sc="${esc(sc.id)}">Remove</button>
            </div>`).join('') : '<p>Tap “Save Scene” inside any volume scene to pin it here.</p>'}
        </section>
        <section class="prose-card">
          <h2>Saved Quotes (${persist.savedQuotes.length})</h2>
          ${persist.savedQuotes.length ? persist.savedQuotes.map((q) => `
            <div class="quote-box" style="margin-bottom:8px;">
              <div class="quote-speaker">${esc(q.src)}</div>
              <div class="quote-text">${esc(q.text)}</div>
              <button type="button" class="quote-copy-btn" data-del-q="${esc(q.id)}" aria-label="Remove saved quote">×</button>
            </div>`).join('') : '<p>Tap the 📋 icon on any quote box to copy and save it here.</p>'}
        </section>
        <button type="button" class="mini-btn" id="reset-saved-btn" style="color:#fda4af;border-color:rgba(225,29,72,0.45);">Reset All Saved Data &amp; Progress</button>
      `;
      savedHost.querySelectorAll('[data-del-vol]').forEach((b) => {
        b.addEventListener('click', () => {
          persist.savedVols = persist.savedVols.filter((x) => x !== Number(b.dataset.delVol));
          saveStore(); renderSaved();
        });
      });
      savedHost.querySelectorAll('[data-del-sc]').forEach((b) => {
        b.addEventListener('click', () => {
          persist.savedScenes = persist.savedScenes.filter((x) => x.id !== b.dataset.delSc);
          saveStore(); renderSaved();
        });
      });
      savedHost.querySelectorAll('[data-del-q]').forEach((b) => {
        b.addEventListener('click', () => {
          persist.savedQuotes = persist.savedQuotes.filter((x) => x.id !== b.dataset.delQ);
          saveStore(); renderSaved();
        });
      });
      const resetBtn = document.getElementById('reset-saved-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          persist.readVols = []; persist.savedVols = []; persist.savedScenes = []; persist.savedQuotes = [];
          saveStore(); renderSaved(); showToast('Local saved data cleared.');
        });
      }
    };
    renderSaved();
  }
})();
