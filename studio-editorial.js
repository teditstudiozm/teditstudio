/* Editorial redesign interactions: theme toggle, opener, menu, scroll progress, reveals,
   hero motion, magnetic button, work preview. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.ed-head');
  const hero = document.querySelector('.ed-hero');
  const heroArt = document.querySelector('.ed-hero__art');
  const heroTitle = document.querySelector('.ed-hero__title');
  const scrollCue = document.querySelector('.ed-scroll');
  const opener = document.querySelector('.ed-opener');
  const bar = document.querySelector('.ed-progress i');
  const curve = document.querySelector('[data-curve]');
  const ways = [...document.querySelectorAll('.ed-way')];

  /* Theme toggle. The inline head script sets the first theme before paint. */
  const themeBtn = document.querySelector('.ed-theme');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  function setTheme(theme, save) {
    root.dataset.theme = theme;
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#101110' : '#FFFFE3');
    if (themeBtn) {
      const dark = theme === 'dark';
      themeBtn.setAttribute('aria-pressed', String(dark));
      themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (save) { try { localStorage.setItem('teditstudio-theme', theme); } catch (_) {} }
  }
  setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
  if (themeBtn) themeBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));

  /* Short opener, then the hero title rises. */
  function heroReady() { if (hero) hero.classList.add('is-ready'); }
  if (root.classList.contains('ed-opening') && opener) {
    requestAnimationFrame(() => requestAnimationFrame(() => opener.classList.add('is-lifting')));
    setTimeout(() => { root.classList.remove('ed-opening'); heroReady(); }, 1000);
  } else {
    requestAnimationFrame(heroReady);
  }

  /* Mobile menu. Opening the panel locks the page; Lenis stops when root overflow is hidden. */
  const menuBtn = document.querySelector('.ed-menu-btn');
  const menu = document.getElementById('ed-menu');
  let menuOpen = false;
  function setMenu(open) {
    if (!menu || !menuBtn || open === menuOpen) return;
    menuOpen = open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
    if (open) {
      menu.hidden = false;
      root.classList.add('ed-menu-open');
      root.style.overflow = 'hidden';
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      const first = menu.querySelector('a, button');
      if (first) first.focus({ preventScroll: true });
    } else {
      menu.classList.remove('is-open');
      root.classList.remove('ed-menu-open');
      root.style.overflow = '';
      const finish = () => { if (!menuOpen) menu.hidden = true; };
      if (reduced.matches) finish(); else setTimeout(finish, 720);
      menuBtn.focus({ preventScroll: true });
    }
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => setMenu(!menuOpen));
    menu.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    addEventListener('keydown', (event) => { if (event.key === 'Escape' && menuOpen) setMenu(false); });
    const wide = matchMedia('(min-width: 761px)');
    const closeOnWide = (event) => { if (event.matches) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener('change', closeOnWide); else if (wide.addListener) wide.addListener(closeOnWide);
  }

  /* Scroll: progress line, header colour switch, hero title and hands motion, cue fade. */
  let ticking = false;
  function update() {
    ticking = false;
    const y = window.scrollY || 0;
    const vh = window.innerHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    if (bar) bar.style.transform = 'scaleX(' + Math.min(1, y / max).toFixed(4) + ')';
    if (header && hero) header.dataset.over = hero.getBoundingClientRect().bottom > 96 ? 'hero' : 'page';
    const calm = reduced.matches;
    if (heroArt) heroArt.style.transform = calm ? '' : 'translate3d(0,' + (Math.min(y, vh) * 0.13).toFixed(1) + 'px,0)';
    if (heroTitle) {
      const p = Math.min(1, Math.max(0, y / Math.max(1, vh)));
      heroTitle.style.transform = calm ? '' : 'translate3d(0,' + (-p * 44).toFixed(1) + 'px,0) scale(' + (1 - p * 0.05).toFixed(4) + ')';
    }
    if (scrollCue) {
      const fade = Math.max(0, 1 - y / Math.max(1, vh * 0.22));
      scrollCue.style.opacity = calm ? '' : fade.toFixed(3);
      scrollCue.style.visibility = !calm && fade < 0.05 ? 'hidden' : '';
    }
    // Curve story: the lines start as one left-aligned block, then step right as they scroll past.
    if (curve) {
      const r = curve.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      curve.style.setProperty('--p', calm ? '' : (1 - Math.pow(1 - p, 1.7)).toFixed(4));
    }
    // Three ways: each clip drifts inside its frame as the card moves through the viewport.
    for (const card of ways) {
      const r = card.getBoundingClientRect();
      const off = calm || r.bottom < -80 || r.top > vh + 80;
      const t = (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2);
      card.style.setProperty('--wy', off ? '0' : (Math.max(-1, Math.min(1, t)) * 5).toFixed(2));
    }
  }
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('pageshow', schedule);
  document.fonts.ready.then(schedule);
  if (reduced.addEventListener) reduced.addEventListener('change', schedule);
  update();

  /* Magnetic pull on the primary button (fine pointers only).
     The pointer is tracked on the window, so the pull starts before the cursor reaches the button.
     The pull fades in from zero at the edge of the reach. A spring moves the button toward the
     target and back home, so it never jumps or snaps. */
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const calmOff = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const REACH = 90;              // px outside the button where the pull starts
    const STRENGTH = 0.24;         // part of the pointer offset the button follows
    const MAX_X = 14, MAX_Y = 10;  // px, largest travel
    const STIFF = 170, DAMP = 22;  // spring: firm pull, soft settle on release
    let x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0;
    let frame = 0, last = 0, held = false;

    const draw = () => {
      el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
    };
    const rest = () => {
      x = y = vx = vy = tx = ty = 0; held = false; last = 0;
      el.style.transform = '';
    };
    const tick = (now) => {
      frame = 0;
      const dt = Math.min(0.032, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      // Two half steps keep the spring steady at any frame rate.
      for (let i = 0; i < 2; i++) {
        const h = dt / 2;
        vx += ((tx - x) * STIFF - vx * DAMP) * h;
        vy += ((ty - y) * STIFF - vy * DAMP) * h;
        x += vx * h; y += vy * h;
      }
      const settled = !held && Math.abs(x) < 0.05 && Math.abs(y) < 0.05 && Math.abs(vx) < 0.5 && Math.abs(vy) < 0.5;
      if (settled) { rest(); return; }
      draw();
      frame = requestAnimationFrame(tick);
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const release = () => { tx = 0; ty = 0; held = false; wake(); };

    addEventListener('pointermove', (event) => {
      if (calmOff.matches || !fine.matches || event.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      // Use the resting box: undo the offset the button has at this moment.
      const dx = event.clientX - (r.left + r.width / 2 - x);
      const dy = event.clientY - (r.top + r.height / 2 - y);
      const gapX = Math.max(0, Math.abs(dx) - r.width / 2);
      const gapY = Math.max(0, Math.abs(dy) - r.height / 2);
      const dist = Math.hypot(gapX, gapY);
      if (dist < REACH) {
        const t = 1 - dist / REACH;
        const f = t * t * (3 - 2 * t); // smooth start and end at the reach edge
        tx = Math.max(-MAX_X, Math.min(MAX_X, dx * STRENGTH * f));
        ty = Math.max(-MAX_Y, Math.min(MAX_Y, dy * STRENGTH * f));
        held = true;
      } else {
        tx = 0; ty = 0; held = false;
      }
      wake();
    }, { passive: true });
    root.addEventListener('pointerleave', release);
    addEventListener('blur', release);
    addEventListener('scroll', release, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { rest(); } });
    [fine, calmOff].forEach((mq) => {
      const onChange = () => { tx = 0; ty = 0; held = false; if (calmOff.matches || !fine.matches) rest(); };
      if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
    });
  });

  /* Pill button fill: colour grows as a circle from the point where the pointer enters.
     When the pointer leaves, the circle moves to the opposite point and drains away. */
  document.querySelectorAll('.ed-btn').forEach((el) => {
    const fill = el.querySelector('.ed-btn__fill');
    if (!fill) return;
    const place = (x, y) => {
      el.style.setProperty('--fx', x.toFixed(1) + 'px');
      el.style.setProperty('--fy', y.toFixed(1) + 'px');
    };
    el.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--fs', Math.ceil(2 * Math.hypot(r.width, r.height)) + 'px');
      place(event.clientX - r.left, event.clientY - r.top);
      fill.classList.add('is-fill');
      el.classList.add('is-hot');
    });
    el.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      // Mirror the exit point: the colour leaves from the other side.
      place(r.width - (event.clientX - r.left), r.height - (event.clientY - r.top));
      fill.classList.remove('is-fill');
      el.classList.remove('is-hot');
    });
    el.addEventListener('focus', () => {
      if (!el.matches(':focus-visible')) return;
      el.style.setProperty('--fx', '50%');
      el.style.setProperty('--fy', '50%');
      fill.classList.add('is-fill');
      el.classList.add('is-hot');
    });
    el.addEventListener('blur', () => {
      fill.classList.remove('is-fill');
      el.classList.remove('is-hot');
      if (!el.matches(':hover')) { el.style.setProperty('--fx', '50%'); el.style.setProperty('--fy', '50%'); }
    });
  });

  /* Intro: the business word rolls to the next one while the section is on screen. */
  const rot = document.querySelector('[data-rot]');
  if (rot) {
    const list = rot.querySelector('.ed-rot__list');
    const count = list ? list.children.length : 0;
    let at = 0, onScreen = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => { onScreen = entries[0].isIntersecting; }, { threshold: 0.1 }).observe(rot);
    }
    setInterval(() => {
      if (reduced.matches || !onScreen || document.hidden || count < 2) return;
      at = (at + 1) % count;
      list.style.transform = 'translate3d(0,' + (-at) + 'em,0)';
    }, 2400);
  }

  /* Three ways: on phones the row is a swipe track with Back and Next buttons. */
  document.querySelectorAll('[data-ways]').forEach((root) => {
    const track = root.querySelector('.ed-ways__track');
    const prev = root.querySelector('[data-ways-prev]');
    const next = root.querySelector('[data-ways-next]');
    const out = root.querySelector('[data-ways-count]');
    if (!track || !prev || !next) return;
    const cards = [...track.children];
    const pad2 = (n) => String(n + 1).padStart(2, '0');
    const current = () => {
      let best = 0, gap = Infinity;
      cards.forEach((card, i) => {
        const d = Math.abs(card.offsetLeft - track.scrollLeft);
        if (d < gap) { gap = d; best = i; }
      });
      return best;
    };
    const go = (i) => {
      const n = Math.max(0, Math.min(cards.length - 1, i));
      track.scrollTo({ left: cards[n].offsetLeft, behavior: reduced.matches ? 'auto' : 'smooth' });
    };
    const mark = () => { if (out) out.textContent = pad2(current()) + ' / ' + pad2(cards.length - 1); };
    prev.addEventListener('click', () => go(current() - 1));
    next.addEventListener('click', () => go(current() + 1));
    track.addEventListener('scroll', () => { cancelAnimationFrame(mark.t); mark.t = requestAnimationFrame(mark); }, { passive: true });
    mark();
  });

  /* Three ways: each clip plays while its card is on screen, and holds its poster under reduced motion. */
  document.querySelectorAll('.ed-way__art video').forEach((video) => {
    let onScreen = false;
    const play = () => {
      if (reduced.matches || document.hidden) return;
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    };
    const pause = () => { if (!video.paused) video.pause(); };
    const sync = () => { if (onScreen) play(); else pause(); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => { onScreen = entries[0].isIntersecting; sync(); }, { threshold: 0.2 }).observe(video);
    } else { onScreen = true; sync(); }
    document.addEventListener('visibilitychange', sync);
    const calm = () => { if (reduced.matches) pause(); else sync(); };
    if (reduced.addEventListener) reduced.addEventListener('change', calm); else if (reduced.addListener) reduced.addListener(calm);
  });

  /* Page transitions: a dark curtain slides up, the next preview page loads,
     then the curtain slides away. Internal preview links only; off for reduced motion. */
  const trans = document.querySelector('.ed-trans');
  if (trans) {
    const pageLink = /^\/(?:index|about|services|work|contact|seo|social-media|video-editing|web-design|web-development|website-refresh)(?:\.html)?$/;
    const clear = () => trans.classList.remove('is-cover', 'is-reveal');
    if (root.classList.contains('ed-trans-in')) {
      try { sessionStorage.removeItem('teditstudio-trans'); } catch (_) {}
      const reveal = () => {
        root.classList.remove('ed-trans-in');
        trans.classList.add('is-reveal');
        setTimeout(clear, 780);
      };
      // Wait for fonts to be ready and at least one painted frame; safety limit 900ms.
      let done = false;
      const finish = () => { if (done) return; done = true; requestAnimationFrame(reveal); };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(finish).catch(finish);
      } else {
        finish();
      }
      setTimeout(finish, 900);
    }
    addEventListener('pageshow', (event) => {
      if (event.persisted) { root.classList.remove('ed-trans-in', 'ed-menu-open'); clear(); }
    });
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || !pageLink.test(url.pathname)) return;
      event.preventDefault();
      if (menuOpen) setMenu(false);
      try { sessionStorage.setItem('teditstudio-trans', '1'); } catch (_) {}
      // Start loading the next page as soon as the link is touched.
      const pre = document.createElement('link');
      pre.rel = 'prefetch'; pre.href = url.href;
      document.head.appendChild(pre);
      trans.classList.add('is-cover');
      // Swap as soon as the curtain is fully up.
      setTimeout(() => { location.href = url.href; }, 620);
    });
  }

  /* Scroll reveals (once). */
  const revealTargets = document.querySelectorAll('.ed-reveal, .ed-heading, .ed-clip');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-in'));
  }

  /* Demo slots: tap to play one at a time with sound; blur and play button clear while playing. */
  const demos = [...document.querySelectorAll('[data-demo]')];
  if (demos.length) {
    const stopAll = (except) => {
      demos.forEach((d) => {
        if (d === except) return;
        const v = d.querySelector('video');
        if (v && !v.paused) v.pause();
        d.classList.remove('is-playing');
        d.setAttribute('aria-pressed', 'false');
      });
    };
    demos.forEach((d) => {
      const v = d.querySelector('video');
      if (!v) return;
      d.addEventListener('click', () => {
        if (d.classList.contains('is-playing')) {
          v.pause();
          d.classList.remove('is-playing');
          d.setAttribute('aria-pressed', 'false');
        } else {
          stopAll(d);
          v.muted = false;
          v.volume = 1;
          v.play().catch(() => {});
          d.classList.add('is-playing');
          d.setAttribute('aria-pressed', 'true');
        }
      });
      v.addEventListener('pause', () => { if (!v.ended) { d.classList.remove('is-playing'); d.setAttribute('aria-pressed', 'false'); } });
      v.addEventListener('ended', () => { v.currentTime = 0; d.classList.remove('is-playing'); d.setAttribute('aria-pressed', 'false'); });
    });
  }

  /* Work index: a large preview follows the pointer on desktop and swaps per row. */
  const index = document.querySelector('[data-work-index]');
  const preview = document.querySelector('.ed-preview');
  const shots = preview ? [...preview.querySelectorAll('img')] : [];
  if (index && preview && shots.length) {
    const rows = [...index.querySelectorAll('.ed-row')];
    let shown = false, current = -1, px = 0, py = 0, tx = 0, ty = 0, frame = 0;
    function draw() {
      const tilt = reduced.matches ? 0 : Math.max(-7, Math.min(7, (tx - px) * 0.05));
      preview.style.transform = 'translate3d(' + (px - preview.offsetWidth / 2).toFixed(1) + 'px,' + (py - preview.offsetHeight / 2).toFixed(1) + 'px,0) rotate(' + tilt.toFixed(2) + 'deg)';
    }
    function loop() {
      frame = 0;
      if (reduced.matches) { px = tx; py = ty; } else { px += (tx - px) * 0.085; py += (ty - py) * 0.085; }
      draw();
      if (shown || Math.abs(tx - px) > 0.4 || Math.abs(ty - py) > 0.4) frame = requestAnimationFrame(loop);
    }
    function start() { if (!frame) frame = requestAnimationFrame(loop); }
    function show(i, x, y) {
      tx = x; ty = y;
      if (i !== current) {
        current = i;
        shots.forEach((img, n) => img.classList.toggle('is-current', n === i));
      }
      if (!shown) { px = x; py = y; shown = true; preview.classList.add('is-on'); }
      draw(); start();
    }
    function hide() { shown = false; current = -1; preview.classList.remove('is-on'); }
    index.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || !fine.matches) return;
      const row = e.target instanceof Element ? e.target.closest('.ed-row') : null;
      if (!row) return;
      const i = rows.indexOf(row);
      if (i >= 0) show(i, e.clientX, e.clientY);
    }, { passive: true });
    index.addEventListener('pointerleave', hide);
    addEventListener('blur', hide);
    document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
  }
  /* === Enrichr: mark cursor targets === */
  function markCursorTargets() {
    document.querySelectorAll('.ed-row, .ed-srv li, .ed-way').forEach((el) => {
      if (!el.hasAttribute('data-cfs')) {
        el.setAttribute('data-cfs', 'label');
        if (!el.hasAttribute('data-label')) el.setAttribute('data-label', 'View');
      }
    });
    document.querySelectorAll('.ed-row__link, .ed-srv__link, .ed-way, .ed-way__title').forEach((el) => {
      if (!el.hasAttribute('data-cfs')) {
        el.setAttribute('data-cfs', 'label');
        if (!el.hasAttribute('data-label')) el.setAttribute('data-label', 'View');
      }
    });
    document.querySelectorAll('[data-cursor-label]').forEach((el) => {
      el.setAttribute('data-cfs', 'label');
      if (!el.hasAttribute('data-label')) el.setAttribute('data-label', el.getAttribute('data-cursor-label') || 'View');
    });
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.setAttribute('data-cfs', 'magnet');
    });
    document.querySelectorAll('a').forEach((a) => {
      if (!a.hasAttribute('data-cfs')) a.setAttribute('data-cfs', 'grow');
    });
  }
  markCursorTargets();

  /* === Enrichr cursor follower (global) === */
  const fineCursor = matchMedia('(hover: hover) and (pointer: fine)');
  const cursorRoot = document.createElement('div');
  cursorRoot.innerHTML = '<div class="ed-cursor-ring" aria-hidden="true"><span class="ed-cursor-lab"></span></div><div class="ed-cursor-dot" aria-hidden="true"></div>';
  document.body.appendChild(cursorRoot);
  const cRing = cursorRoot.querySelector('.ed-cursor-ring');
  const cLab = cursorRoot.querySelector('.ed-cursor-lab');
  const cDot = cursorRoot.querySelector('.ed-cursor-dot');

  let cReduce = reduced.matches;
  let cFine = fineCursor.matches;
  let cRaf = 0, cInside = false, cPainted = false;
  let cPx=0,cPy=0,cDx=0,cDy=0,cRx=0,cRy=0,cRw=36,cRh=36;
  let cCur=null, cMode='none', cPressed=false, cDotS=1;
  const CRING=36, CSMOOTH=0.16;

  function cSetMode(t) {
    cCur = t;
    cMode = t ? (t.getAttribute('data-cfs') || 'none') : 'none';
    document.documentElement.setAttribute('data-cursor-mode', cMode);
    if (cLab) cLab.textContent = (cMode === 'label' && t) ? (t.getAttribute('data-label') || '') : '';
  }
  /* The dot and ring are painted from one transform string, so a state change
     (press, hover label, magnet) can never move the dot to the top-left corner.
     The dot scale is part of that transform, not a separate CSS property. */
  function cPaintDot() {
    if (!cDot) return;
    cDot.style.transform = 'translate3d(' + cDx.toFixed(1) + 'px,' + cDy.toFixed(1) + 'px,0) scale(' + cDotS.toFixed(3) + ')';
  }
  function cPaintRing() {
    cRing.style.width = cRw.toFixed(1)+'px'; cRing.style.height = cRh.toFixed(1)+'px';
    cRing.style.transform = 'translate3d(' + (cRx - cRw/2).toFixed(1) + 'px,' + (cRy - cRh/2).toFixed(1) + 'px,0)';
  }
  function cShow() {
    if (!cPainted) return;
    document.documentElement.classList.add('ed-cursor-visible');
  }
  function cFrame() {
    cRaf = requestAnimationFrame(cFrame);
    let tw = CRING, th = CRING, tx = cPx, ty = cPy;
    if (cMode === 'grow') { tw = th = CRING * 1.9; }
    else if (cMode === 'label') { tw = th = Math.max(CRING * 2.5, 72); }
    else if (cMode === 'magnet' && cCur && cCur.isConnected) {
      const br = cCur.getBoundingClientRect();
      const cx = br.left + br.width/2, cy = br.top + br.height/2;
      tw = br.width + 16; th = br.height + 16;
      tx = cx + (cPx - cx) * 0.25; ty = cy + (cPy - cy) * 0.25;
    }
    if (cPressed) { tw *= 0.82; th *= 0.82; }
    const dotTarget = (cMode === 'label' || cMode === 'magnet') ? 0 : (cPressed ? 0.6 : 1);
    const f = cReduce ? 1 : CSMOOTH;
    cRx += (tx - cRx) * f; cRy += (ty - cRy) * f;
    cRw += (tw - cRw) * (cReduce ? 1 : 0.2); cRh += (th - cRh) * (cReduce ? 1 : 0.2);
    cDx += (cPx - cDx) * (cReduce ? 1 : 0.6); cDy += (cPy - cDy) * (cReduce ? 1 : 0.6);
    cDotS += (dotTarget - cDotS) * (cReduce ? 1 : 0.3);
    cPaintRing(); cPaintDot();
    if (!cPainted) { cPainted = true; cShow(); }
  }
  function cRun() { if (!cRaf && cInside) cRaf = requestAnimationFrame(cFrame); }
  function cHalt() { cancelAnimationFrame(cRaf); cRaf = 0; }
  function cMove(e) {
    if (e.pointerType === 'touch') return;
    cPx = e.clientX; cPy = e.clientY;
    if (!cInside) {
      cInside = true; cDx=cRx=cPx; cDy=cRy=cPy; cPainted = false;
      cPaintDot(); cPaintRing();
    }
    const t = e.target && e.target.closest ? e.target.closest('[data-cfs]') : null;
    if (t !== cCur || cPainted === false) cSetMode(t);
    cRun();
  }
  function cLeave() { cInside = false; cPainted = false; document.documentElement.classList.remove('ed-cursor-visible'); cPressed = false; document.documentElement.classList.remove('ed-cursor-down'); cSetMode(null); cHalt(); }
  function cDown(e) {
    if (e && e.pointerType === 'touch') return;
    cPressed = true;
    document.documentElement.classList.add('ed-cursor-down');
    if (cInside) { cPaintDot(); cRun(); }
  }
  function cUp() {
    cPressed = false;
    document.documentElement.classList.remove('ed-cursor-down');
    if (cInside) { cPaintDot(); cRun(); }
  }

  function syncCursorOn() {
    if (fineCursor.matches && !reduced.matches) document.documentElement.classList.add('ed-cursor-on');
    else document.documentElement.classList.remove('ed-cursor-on');
  }
  syncCursorOn();
  if (fineCursor.addEventListener) fineCursor.addEventListener('change', syncCursorOn); else if (fineCursor.addListener) fineCursor.addListener(syncCursorOn);
  if (reduced.addEventListener) reduced.addEventListener('change', syncCursorOn); else if (reduced.addListener) reduced.addListener(syncCursorOn);
  cReduce = reduced.matches;
  if (reduced.addEventListener) reduced.addEventListener('change', () => { cReduce = reduced.matches; }); else if (reduced.addListener) reduced.addListener(() => { cReduce = reduced.matches; });

  if (fineCursor.matches && !reduced.matches) {
    document.addEventListener('pointermove', cMove, { passive: true });
    document.addEventListener('pointerleave', cLeave);
    document.addEventListener('pointerdown', cDown);
    window.addEventListener('pointerup', cUp);
  }

  /* === Enrichr gooey word switcher (matches live site) === */
  (function initGooey() {
    const title = document.getElementById('business-rotation');
    if (!title) return;
    const fallback = title.querySelector('.ef-gws__now').textContent.trim();
    const examples = title.dataset.examples.split('|').map(w => w.trim()).filter(Boolean);
    const goo = title.querySelector('.ef-gws__goo');
    const wordLayers = [...goo.querySelectorAll('.ef-gws__w')];
    const size = title.querySelector('.ef-gws__size');
    const now = title.querySelector('.ef-gws__now');
    const live = title.querySelector('.ef-gws__live');
    const filter = title.querySelector('.ef-gws__defs filter');
    const blurNode = title.querySelector('.ef-gws__defs feGaussianBlur');
    if (!goo || !wordLayers.length || !filter) return;
    const INTERVAL = 3200;
    const DURATION = 900;
    const BLUR = 18;
    size.replaceChildren(...[fallback, ...examples].map(text => {
      const spacer = document.createElement('span');
      spacer.textContent = text;
      return spacer;
    }));
    const uid = 'studio-goo-' + Math.random().toString(36).slice(2, 8);
    filter.id = uid;
    goo.style.filter = 'url(#' + uid + ')';
    function tuneGoo() {
      const px = parseFloat(getComputedStyle(wordLayers[0]).fontSize) || 48;
      blurNode.setAttribute('stdDeviation', String(Math.min(3, Math.max(0.8, px * 0.028))));
    }
    const probe = document.createElement('span');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;pointer-events:none';
    title.appendChild(probe);
    const heading = title.closest('h2') || title;
    function fitTitle() {
      heading.style.removeProperty('--rotation-fit');
      const style = getComputedStyle(heading);
      probe.style.fontFamily = style.fontFamily;
      probe.style.fontWeight = style.fontWeight;
      probe.style.fontSize = style.fontSize;
      probe.style.letterSpacing = style.letterSpacing;
      const available = title.clientWidth;
      if (!available) { requestAnimationFrame(() => { if (title.clientWidth) fitTitle(); }); return; }
      let widest = 0;
      for (const text of [fallback, ...examples]) {
        probe.textContent = text;
        widest = Math.max(widest, probe.getBoundingClientRect().width);
      }
      if (widest > available) {
        const px = parseFloat(style.fontSize);
        heading.style.setProperty('--rotation-fit', (Math.floor(px * available * 0.96 / widest * 10) / 10) + 'px');
      }
    }
    function refit() { fitTitle(); tuneGoo(); }
    let refitFrame = 0;
    window.addEventListener('resize', () => {
      if (refitFrame) return;
      refitFrame = requestAnimationFrame(() => { refitFrame = 0; refit(); });
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
    refit();

    let index = 0, current = 0, busy = false, anims = [], timer = 0, liveTimer = 0, visible = false;
    function schedule() {
      clearTimeout(timer);
      if (reduced.matches || !visible || document.hidden || examples.length < 2) return;
      timer = setTimeout(() => go(false), INTERVAL);
    }
    function announce(text, byUser) {
      now.textContent = text;
      if (!byUser) return;
      clearTimeout(liveTimer);
      live.textContent = text;
      liveTimer = setTimeout(() => { live.textContent = ''; }, 1500);
    }
    function stop() {
      anims.forEach(a => { try { a.cancel(); } catch {} });
      anims = [];
      busy = false;
    }
    function rest(word) {
      stop();
      wordLayers[0].textContent = word;
      wordLayers[1].textContent = '';
      wordLayers[0].style.opacity = '1';
      wordLayers[1].style.opacity = '0';
      current = 0;
      index = 0;
      announce(word, false);
    }
    function go(byUser) {
      if (busy || examples.length < 2) return;
      index = (index + 1) % examples.length;
      const a = wordLayers[current];
      const b = wordLayers[1 - current];
      const word = examples[index];
      announce(word, byUser);
      if (reduced.matches || !a.animate) {
        a.textContent = word;
        schedule();
        return;
      }
      busy = true;
      b.textContent = word;
      anims = [
        a.animate([{opacity:1, filter:'blur(0px)', transform:'scale(1)'}, {opacity:0, filter:'blur(' + BLUR + 'px)', transform:'scale(1.18)'}], {duration: DURATION * .6, easing:'cubic-bezier(.55,0,1,.45)', fill:'forwards'}),
        b.animate([{opacity:0, filter:'blur(' + BLUR + 'px)', transform:'scale(.82)'}, {opacity:1, filter:'blur(0px)', transform:'scale(1)'}], {duration: DURATION * .8, delay: DURATION * .2, easing:'cubic-bezier(.22,1,.36,1)', fill:'both'})
      ];
      anims[1].onfinish = () => {
        a.textContent = '';
        stop();
        a.style.opacity = '0';
        b.style.opacity = '1';
        current = 1 - current;
        schedule();
      };
    }
    function syncPreference() {
      rest(reduced.matches ? fallback : examples[0]);
      schedule();
    }
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', syncPreference);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      }).observe(title);
    } else {
      visible = true;
    }
    syncPreference();
  })();

  /* === Enrichr word read highlight === */
  (function initRead() {
    const p = document.querySelector('.ef-read');
    if (!p) return;
    let existing = p.textContent.trim();
    const text = existing || 'Your next client will judge the business in seconds. A clear website helps them find you, trust you, and take the next step.';
    let words = [], raf = 0, lit = -1;
    function getInkColor() { return (getComputedStyle(document.documentElement).getPropertyValue('--ink') || '').trim() || '#1f201c'; }
    const opts = { text: text, dim: 0.2, color: getInkColor(), manual: 0 };
    function render() {
      p.textContent = '';
      p.style.color = opts.color;
      p.style.setProperty('--ef-dim', String(opts.dim));
      words = opts.text.split(/\s+/).map(function(w){
        const s = document.createElement('span');
        s.className = 'ef-read__w';
        s.textContent = w;
        p.appendChild(s);
        p.appendChild(document.createTextNode(' '));
        return s;
      });
      lit = -1;
      paint();
    }
    function progress() {
      if (opts.manual > 0) return opts.manual/100;
      const r = p.getBoundingClientRect(), vh = window.innerHeight || 800;
      const span = r.height + vh*0.35;
      return Math.min(1, Math.max(0, (vh*0.85 - r.top)/span));
    }
    function paint() {
      raf = 0;
      const n = reduced.matches ? words.length : Math.round(progress()*words.length);
      if (n === lit) return;
      lit = n;
      words.forEach(function(w,i){ w.classList.toggle('is-lit', i < n); });
    }
    function scheduleR() { if (!raf) raf = requestAnimationFrame(paint); }
    render();
    window.addEventListener('scroll', scheduleR, { passive: true });
    window.addEventListener('resize', scheduleR);
    reduced.addEventListener('change', () => { opts.color = getInkColor(); render(); });
    if (window.MutationObserver) {
      new MutationObserver(() => { opts.color = getInkColor(); render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
  })();

})();
