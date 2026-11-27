/* Bifröst site: live release info from GitHub + the bridge animation. */
(() => {
  'use strict';

  /* ======== settings you may want to change ======== */
  const OWNER = 'vaujx';
  const REPOS = { android: 'Bifrost-android', pc: 'Bifrost-pc' };
  const SHOT_EXTS = ['png', 'jpg', 'jpeg', 'webp'];       // screenshot1.png, screenshot1.jpg ...
  const VIDEO_EXTS = [['mp4', 'video/mp4'], ['webm', 'video/webm']];
  const CACHE_MINUTES = 10;                                // GitHub allows 60 anonymous API calls per hour
  /* ================================================ */

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- the exact rune paths used in the apps ---------- */
  const RUNE = {
    f: 'M2 0V16M2 5L9 0M2 10L9 5', u: 'M2 16V0L9 6V16', th: 'M2 0V16M2 4L9 8L2 12', a: 'M2 0V16M2 2L9 6M2 7L9 11',
    r: 'M2 0V16M2 0L9 4L2 8L9 16', k: 'M9 3L3 8L9 13', g: 'M2 2L9 14M9 2L2 14', w: 'M2 0V16M2 0L9 4L2 8',
    h: 'M2 0V16M9 0V16M2 5L9 11', n: 'M5.5 0V16M2 5L9 10', i: 'M5.5 0V16', j: 'M3 2L6 5L3 8M8 8L5 11L8 14',
    ei: 'M5.5 0V16M5.5 0L2 4M5.5 16L9 12', p: 'M2 0V16M2 0L9 5V11L2 16', z: 'M5.5 0V16M5.5 6L1.5 1M5.5 6L9.5 1',
    s: 'M9 1L2 6L9 10L2 15', t: 'M5.5 0V16M1.5 5L5.5 0L9.5 5', b: 'M2 0V16M2 0L9 4L2 8L9 12L2 16',
    e: 'M2 0V16M9 0V16M2 0L5.5 5L9 0', m: 'M2 0V16M9 0V16M2 0L5.5 6L9 0', l: 'M2 0V16M2 0L9 5',
    ng: 'M5.5 1L9.5 8L5.5 15L1.5 8Z', d: 'M2 1V15M9 1V15M2 1L9 15M9 1L2 15', o: 'M5.5 1L9.5 6L5.5 11L1.5 6ZM2 15L5.5 11L9 15'
  };
  const KEYS = Object.keys(RUNE);
  const svgRune = k => `<svg viewBox="0 0 11 16" aria-hidden="true"><path d="${RUNE[k]}"/></svg>`;

  $$('.rune[data-rune]').forEach(el => { el.innerHTML = svgRune(el.dataset.rune); });
  const foot = $('#footRunes');
  if (foot) foot.innerHTML = 'bifrost'.split('').map(c => `<span class="rune">${svgRune({ b: 'b', i: 'i', f: 'f', r: 'r', o: 'o', s: 's', t: 't' }[c])}</span>`).join('');

  /* ======================================================
     Bridge animation (hero)
     ====================================================== */
  const NS = 'http://www.w3.org/2000/svg';
  const scene = $('#scene');
  function runeAt(parent, key, x, y, rot, sc, stroke) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', RUNE[key]);
    p.setAttribute('transform', `translate(${x} ${y}) rotate(${rot}) scale(${sc}) translate(-5.5 -8)`);
    if (stroke) p.style.stroke = stroke;
    parent.appendChild(p);
    return p;
  }
  if (scene) {
    [['#ringL', 100], ['#ringR', 620]].forEach(([sel, cx]) => {
      const g = $(sel);
      KEYS.forEach((k, i) => {
        const a = i * 15, r = a * Math.PI / 180;
        runeAt(g, k, cx + 48 * Math.sin(r), 92 - 48 * Math.cos(r), a, .55);
      });
    });

    const arc = $('#arc');
    const len = arc.getTotalLength();
    const lit = arc.cloneNode();
    lit.removeAttribute('id');
    lit.setAttribute('class', 'arc-lit');
    lit.style.strokeDasharray = len;
    lit.style.strokeDashoffset = reduce ? 0 : len;
    arc.after(lit);

    const open = () => {
      scene.classList.add('open');
      lit.style.strokeDashoffset = 0;
      if (!reduce) start();
    };
    setTimeout(open, reduce ? 0 : 350);

    /* runes drifting across the bridge */
    const layer = $('#flyers');
    const live = [];
    let raf = 0, last = 0, spawnT = 0, visible = true, tabOn = true;

    function spawn(rev) {
      if (live.length > 14) return;
      const el = document.createElementNS(NS, 'path');
      const k = KEYS[Math.floor(Math.random() * KEYS.length)];
      el.setAttribute('d', RUNE[k]);
      layer.appendChild(el);
      live.push({ el, t: 0, v: .3 + Math.random() * .15, rev, dy: (Math.random() - .5) * 14, ph: Math.random() * 6 });
    }
    function frame(now) {
      raf = 0;
      if (!visible || !tabOn) { last = 0; return; }
      const dt = last ? Math.min(.05, (now - last) / 1000) : .016;
      last = now;
      spawnT -= dt;
      if (spawnT <= 0) { spawn(Math.random() < .5); if (Math.random() < .5) spawn(Math.random() < .5); spawnT = .55 + Math.random() * .5; }
      for (let i = live.length - 1; i >= 0; i--) {
        const p = live[i];
        p.t += p.v * dt;
        if (p.t >= 1) { p.el.remove(); live.splice(i, 1); continue; }
        const u = p.rev ? 1 - p.t : p.t;
        const pt = arc.getPointAtLength(u * len);
        const a = Math.sin(Math.PI * p.t);
        const y = pt.y + p.dy * Math.sin(p.t * 6 + p.ph) * .5;
        p.el.setAttribute('transform', `translate(${pt.x} ${y}) scale(${(.55 + .45 * a) * 1.2}) translate(-5.5 -8)`);
        p.el.style.stroke = `hsl(${(u * 290).toFixed(0)} 85% 72%)`;
        p.el.style.opacity = a.toFixed(2);
      }
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf) raf = requestAnimationFrame(frame); }
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && scene.classList.contains('open') && !reduce) start(); }).observe(scene);
    document.addEventListener('visibilitychange', () => { tabOn = !document.hidden; if (tabOn && !reduce && scene.classList.contains('open')) start(); });
  }

  /* ======================================================
     GitHub: latest releases and star counts
     ====================================================== */
  const api = repo => `https://api.github.com/repos/${OWNER}/${repo}`;
  const TTL = CACHE_MINUTES * 60 * 1000;

  async function getJSON(url) {
    const key = 'bifrost:' + url;
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) {}
    if (cached && Date.now() - cached.t < TTL) return cached.d;
    try {
      const r = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
      if (r.status === 404) return { missing: true };
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch (_) {}
      return d;
    } catch (e) {
      if (cached) return cached.d;          // stale beats nothing
      throw e;
    }
  }

  async function latestRelease(repo) {
    const r = await getJSON(api(repo) + '/releases/latest');
    if (!r.missing) return r;
    // no stable release yet: fall back to the newest pre-release, if any
    const list = await getJSON(api(repo) + '/releases?per_page=1');
    return Array.isArray(list) && list.length ? list[0] : { missing: true };
  }

  const fmtSize = b => b >= 1073741824 ? (b / 1073741824).toFixed(1) + ' GB' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  const fmtDate = s => new Date(s).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  const fmtNum = n => n >= 10000 ? (n / 1000).toFixed(0) + 'k' : n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n);

  const PICK = {
    android: [/\.apk$/i],
    pc: [/\.exe$/i, /\.msi$/i, /\.zip$/i]
  };
  function pickAsset(kind, assets) {
    for (const re of PICK[kind]) {
      const hit = assets.find(a => re.test(a.name));
      if (hit) return hit;
    }
    return null;
  }

  const releaseInfo = {};
  function setText(card, slot, text) { const el = $(`[data-slot=${slot}]`, card); if (el) el.textContent = text; }

  async function fillCard(kind) {
    const repo = REPOS[kind];
    const card = $(`.dl[data-kind=${kind}]`);
    const btn = $('[data-slot=btn]', card);
    const status = $('[data-slot=status]', card);
    const chip = $('[data-slot=version]', card);
    const fallback = `https://github.com/${OWNER}/${repo}/releases/latest`;
    try {
      const rel = await latestRelease(repo);
      if (rel.missing) {
        chip.textContent = 'Not released yet';
        ['date', 'size', 'downloads'].forEach(s => setText(card, s, '-'));
        status.textContent = 'The first release is coming soon. Star the repository to be notified on GitHub.';
        btn.href = `https://github.com/${OWNER}/${repo}`;
        btn.textContent = 'Open repository';
        return;
      }
      const assets = rel.assets || [];
      const main = pickAsset(kind, assets);
      chip.textContent = rel.tag_name || rel.name || 'Latest';
      chip.classList.add('ok');
      setText(card, 'date', rel.published_at ? fmtDate(rel.published_at) : '-');
      const total = assets.reduce((n, a) => n + (a.download_count || 0), 0);
      setText(card, 'downloads', fmtNum(total));
      if (main) {
        btn.href = main.browser_download_url;
        btn.textContent = (kind === 'android' ? 'Download APK' : 'Download for Windows') + '  ' + (rel.tag_name || '');
        btn.textContent = btn.textContent.trim();
        setText(card, 'size', fmtSize(main.size));
        releaseInfo[kind] = { url: main.browser_download_url, tag: rel.tag_name };
      } else {
        btn.href = rel.html_url || fallback;
        btn.textContent = 'Open the release page';
        setText(card, 'size', '-');
        status.textContent = 'This release has no ' + (kind === 'android' ? 'APK' : 'installer') + ' attached yet.';
      }
      // notes
      const body = (rel.body || '').replace(/\r/g, '').replace(/^#{1,6}\s*/gm, '').replace(/\*\*(.*?)\*\*/g, '$1').replace(/`/g, '').trim();
      if (body) { $('[data-slot=notes]', card).textContent = body.length > 1500 ? body.slice(0, 1500) + '…' : body; $('[data-slot=notes-box]', card).hidden = false; }
      // other files
      const others = assets.filter(a => a !== main);
      if (others.length) {
        const ul = $('[data-slot=others]', card);
        ul.innerHTML = '';
        others.forEach(a => {
          const li = document.createElement('li');
          const link = document.createElement('a');
          link.href = a.browser_download_url; link.textContent = a.name;
          const sz = document.createElement('span'); sz.textContent = fmtSize(a.size);
          li.append(link, sz); ul.appendChild(li);
        });
        $('[data-slot=others-box]', card).hidden = false;
      }
    } catch (e) {
      chip.textContent = 'Latest';
      ['date', 'size', 'downloads'].forEach(s => setText(card, s, '-'));
      status.textContent = 'Could not reach GitHub just now. The button still opens the latest release page.';
      status.classList.add('err');
      btn.href = fallback;
    }
  }

  function wireHero() {
    ['android', 'pc'].forEach(kind => {
      const a = $(`[data-cta=${kind}]`);
      if (!a) return;
      const info = releaseInfo[kind];
      if (info) a.href = info.url;
    });
    const fine = $('#hero-fine');
    const bits = [];
    if (releaseInfo.android && releaseInfo.android.tag) bits.push('Android ' + releaseInfo.android.tag);
    if (releaseInfo.pc && releaseInfo.pc.tag) bits.push('Windows ' + releaseInfo.pc.tag);
    if (fine && bits.length) fine.textContent = 'Latest: ' + bits.join(' and ') + '. Free and open source. Needs Android 10 or newer and Windows 10 or 11.';
  }

  // tell people which download is meant for the device they're on
  (function hint() {
    const ua = navigator.userAgent || '';
    const kind = /Android/i.test(ua) ? 'android' : /Windows/i.test(ua) ? 'pc' : null;
    if (!kind) return;
    const card = $(`.dl[data-kind=${kind}]`);
    if (card) $('.match', card).hidden = false;
  })();

  Promise.all(Object.keys(REPOS).map(fillCard)).then(wireHero);

  // star counts
  Object.keys(REPOS).forEach(async kind => {
    try {
      const repo = await getJSON(api(REPOS[kind]));
      if (repo && typeof repo.stargazers_count === 'number') {
        $$(`[data-star=${kind}] [data-count]`).forEach(el => { el.textContent = fmtNum(repo.stargazers_count); });
      }
    } catch (_) {
      $$(`[data-star=${kind}] [data-count]`).forEach(el => el.remove());
    }
  });

  /* ======================================================
     Screenshots (assets/screenshots/screenshot1..4)
     ====================================================== */
  const box = $('#lightbox');
  const boxImg = box ? $('img', box) : null;
  if (box) {
    box.addEventListener('click', e => { if (e.target === box || e.target.classList.contains('x')) box.close(); });
  }

  function placeholder(text, rune) {
    const d = document.createElement('div');
    d.className = 'ph';
    d.innerHTML = `<span class="rune">${svgRune(rune || 'b')}</span><span>${text}</span>`;
    return d;
  }
  function tryImage(base, alt, done) {
    let i = 0;
    const next = () => {
      if (i >= SHOT_EXTS.length) return done(null);
      const src = `${base}.${SHOT_EXTS[i++]}`;
      const im = new Image();
      im.onload = () => { im.alt = alt; im.loading = 'lazy'; done(im); };
      im.onerror = next;
      im.src = src;
    };
    next();
  }
  $$('[data-shots]').forEach(row => {
    const kind = row.dataset.shots;
    const from = +row.dataset.from, count = +row.dataset.count;
    for (let n = from; n < from + count; n++) {
      const fig = document.createElement('button');
      fig.type = 'button';
      fig.className = 'shot';
      const frame = document.createElement('div');
      frame.className = 'frame';
      const base = `assets/screenshots/screenshot${n}`;
      const alt = kind === 'android' ? `Bifröst on Android, screenshot ${n - from + 1}` : `Bifröst on Windows, screenshot ${n - from + 1}`;
      frame.appendChild(placeholder(`Screenshot coming soon<br><code>screenshot${n}.png</code>`, kind === 'android' ? 'a' : 't'));
      fig.appendChild(frame);
      row.appendChild(fig);
      tryImage(base, alt, im => {
        if (!im) return;
        frame.replaceChildren(im);
        fig.setAttribute('aria-label', 'Enlarge: ' + alt);
        fig.onclick = () => { boxImg.src = im.src; boxImg.alt = alt; box.showModal(); };
      });
    }
  });

  /* ======================================================
     Demo videos (assets/videos/android-demo.mp4, pc-demo.mp4)
     ====================================================== */
  $$('[data-video]').forEach(fig => {
    const name = fig.dataset.video;
    const holder = $('.vbox', fig);
    const ph = placeholder(`Demo video coming soon<br><code>${name}.mp4</code>`, name.startsWith('android') ? 'a' : 't');
    holder.appendChild(ph);
    const v = document.createElement('video');
    v.controls = true; v.preload = 'metadata'; v.playsInline = true;
    VIDEO_EXTS.forEach(([ext, type]) => {
      const s = document.createElement('source');
      s.src = `assets/videos/${name}.${ext}`; s.type = type;
      v.appendChild(s);
    });
    const poster = new Image();
    poster.onload = () => { v.poster = poster.src; };
    poster.src = `assets/videos/${name}.jpg`;
    // the element has to be in the page for the browser to try loading it; keep it invisible until a source works
    v.style.cssText = 'position:absolute;inset:0;opacity:0';
    holder.appendChild(v);
    v.addEventListener('loadedmetadata', () => { ph.remove(); v.style.cssText = ''; }, { once: true });
    const sources = $$('source', v);
    sources[sources.length - 1].addEventListener('error', () => v.remove());
  });
})();
