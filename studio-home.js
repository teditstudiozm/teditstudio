(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const preview = document.querySelector('.cloud-preview img');
  const layers = [...document.querySelectorAll('.cloud-detail [data-src]')];

  // Let the small composition paint before requesting the full-resolution layers.
  preview.decode().catch(() => {}).then(() => {
    requestAnimationFrame(() => requestAnimationFrame(async () => {
      try {
        await Promise.all(layers.map(image => {
          image.src = image.dataset.src;
          return image.decode();
        }));
        preview.closest('.cloud-art').classList.add('has-detail');
      } catch {
        // Keep the complete preview when any full-resolution layer is unavailable.
      }
    }));
  });

  // Gooey word switcher, adapted from the Enrichr Library element (https://enrichr.dev).
  // The old word blurs, swells and fades while the new one sharpens in; the SVG goo filter on their
  // shared layer fuses the two soft shapes into one liquid form. The words are the ones already on the page.
  const title = document.getElementById('business-rotation');
  const fallback = title.querySelector('.ef-gws__now').textContent.trim();
  const examples = title.dataset.examples.split('|').map(word => word.trim()).filter(Boolean);
  const goo = title.querySelector('.ef-gws__goo');
  const wordLayers = [...goo.querySelectorAll('.ef-gws__w')];
  const size = title.querySelector('.ef-gws__size');
  const now = title.querySelector('.ef-gws__now');
  const live = title.querySelector('.ef-gws__live');
  const filter = title.querySelector('.ef-gws__defs filter');
  const blurNode = title.querySelector('.ef-gws__defs feGaussianBlur');
  const INTERVAL = 3200;
  const DURATION = 900;
  const BLUR = 18;

  // One hidden copy of every word sizes the stage, so the heading never jumps.
  size.replaceChildren(...[fallback, ...examples].map(text => {
    const spacer = document.createElement('span');
    spacer.textContent = text;
    return spacer;
  }));

  // Each instance gets its own filter id, so several can share a page.
  const uid = 'studio-goo-' + Math.random().toString(36).slice(2, 8);
  filter.id = uid;
  goo.style.filter = `url(#${uid})`;
  // The goo blur follows the type size. A fixed 3px melts small words into blobs.
  function tuneGoo() {
    const px = parseFloat(getComputedStyle(wordLayers[0]).fontSize) || 48;
    blurNode.setAttribute('stdDeviation', String(Math.min(3, Math.max(0.8, px * 0.028))));
  }
  // Fit the widest example on one line inside the text column, so the centered
  // heading never sticks out and never adds sideways scrolling to the page.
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
    if (!available) return;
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
  addEventListener('resize', () => {
    if (refitFrame) return;
    refitFrame = requestAnimationFrame(() => { refitFrame = 0; refit(); });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
  refit();

  let index = 0;
  let current = 0;
  let busy = false;
  let anims = [];
  let timer = 0;
  let liveTimer = 0;
  let visible = false;

  function schedule() {
    clearTimeout(timer);
    if (reduced.matches || !visible || document.hidden) return;
    timer = setTimeout(() => go(false), INTERVAL);
  }
  // The visible words are hidden from assistive technology. ".ef-gws__now" always holds the current
  // word; the status region speaks it only when the user switches it, so the timer never chatters.
  function announce(text, byUser) {
    now.textContent = text;
    if (!byUser) return;
    clearTimeout(liveTimer);
    live.textContent = text;
    liveTimer = setTimeout(() => { live.textContent = ''; }, 1500);
  }
  function stop() {
    anims.forEach(anim => { try { anim.cancel(); } catch {} });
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
      a.animate([{opacity:1, filter:'blur(0px)', transform:'scale(1)'}, {opacity:0, filter:`blur(${BLUR}px)`, transform:'scale(1.18)'}], {duration: DURATION * .6, easing:'cubic-bezier(.55,0,1,.45)', fill:'forwards'}),
      b.animate([{opacity:0, filter:`blur(${BLUR}px)`, transform:'scale(.82)'}, {opacity:1, filter:'blur(0px)', transform:'scale(1)'}], {duration: DURATION * .8, delay: DURATION * .2, easing:'cubic-bezier(.22,1,.36,1)', fill:'both'})
    ];
    anims[1].onfinish = () => {
      // Swap roles: the new word becomes the resting one, the old layer is cleared for next time.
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

/* Curved word path between the rotating text and the carousel. The panel pins for a short
   scroll while each word rises from below, slows through a quarter-circle bend and glides
   left. Positions come from the scroll, so there is no timer and reduced motion stays static. */
(() => {
  'use strict';
  const scene = document.querySelector('[data-curve-story]');
  if (!scene) return;
  const stage = scene.querySelector('.curve-story__stage');
  const words = [...scene.querySelectorAll('.curve-story__word')];
  const svg = scene.querySelector('.curve-story__line');
  const track = scene.querySelector('.curve-story__track');
  const draw = scene.querySelector('.curve-story__draw');
  if (!stage || words.length < 2 || !svg || !track || !draw) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(1, n));
  const smoother = n => { const t = clamp(n); return t * t * t * (t * (t * 6 - 15) + 10); };
  const TURN = 0.37;              // the slow crawl at the panel centre, then a quicker exit
  const NECK = 0.035;             // small blend at the crawl, so the word never stops dead
  let pinned = false, start = 0, distance = 1, frame = 0, geo = null;
  let wordEnd = 0.64, wordWindow = 0.4, wordStart = [0, 0.12, 0.24], drawEnd = 0.62, slideStart = 0.67;

  function geometry() {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const R = Math.min(W * 0.27, H * 0.34);
    const k = Math.SQRT1_2;               // bend midpoint sits at the focus point of the panel
    const focus = (parseFloat(getComputedStyle(scene).getPropertyValue('--curve-focus')) || 50) / 100;
    const xExit = W / 2 - k * R;
    const cy = H * focus + k * R;
    const x0 = xExit + R;
    const y0 = H + 72;
    const yExit = cy - R;
    const half = Math.max(...words.map(word => word.offsetWidth)) / 2;
    const xEnd = -(half + 24);
    const L1 = y0 - cy;
    const La = Math.PI * R / 2;
    const L2 = xExit - xEnd;
    const total = L1 + La + L2;
    geo = { R, x0, cy, y0, xExit, yExit, L1, La, total, bend: (L1 + La / 2) / total, keepEnd: yExit / H };
    const d = `M ${x0} ${y0} L ${x0} ${cy} A ${R} ${R} 0 0 0 ${xExit} ${yExit} L ${xEnd} ${yExit}`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    track.setAttribute('d', d);
    draw.setAttribute('d', d);
  }
  function pointAt(u) {
    const target = clamp(u) * geo.total;
    if (target <= geo.L1) return [geo.x0, geo.y0 - target];
    if (target <= geo.L1 + geo.La) {
      const a = (target - geo.L1) / geo.R;
      return [geo.x0 - geo.R + Math.cos(a) * geo.R, geo.cy - Math.sin(a) * geo.R];
    }
    return [geo.xExit - (target - geo.L1 - geo.La), geo.yExit];
  }
  function travel(t) {
    const a = geo.bend;
    return a * smoother(t / (TURN + NECK)) + (1 - a) * smoother((t - (TURN - NECK)) / (1 - TURN + NECK));
  }
  function paint() {
    frame = 0;
    if (!pinned || !geo) return;
    const progress = clamp((scrollY - start) / distance);
    words.forEach((word, i) => {
      const t = (progress - wordStart[i]) / wordWindow;
      if (t <= 0 || t >= 1) {
        if (word.style.visibility !== 'hidden') word.style.visibility = 'hidden';
        return;
      }
      const [x, y] = pointAt(travel(t));
      word.style.visibility = 'visible';
      word.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`;
    });
    draw.style.strokeDashoffset = String(1 - smoother(clamp(progress / drawEnd)));
    // As the carousel screen slides in from below, the line and its faint track wipe away from the bottom up.
    const wt = clamp((progress - slideStart) / Math.max(0.001, 1 - slideStart));
    const keep = 1 + (geo.keepEnd - 1) * smoother(wt);
    svg.style.setProperty('--curve-keep', keep.toFixed(4));
    // The curve screen moves up at the same speed as the page, so it stays joined to the carousel screen.
    const slide = clamp((progress - slideStart) / Math.max(0.001, 1 - slideStart));
    stage.style.transform = slide > 0 ? `translate3d(0,${(-slide * innerHeight).toFixed(1)}px,0)` : '';
    scene.dataset.progress = progress.toFixed(3);
  }
  function schedule() { if (pinned && !frame) frame = requestAnimationFrame(paint); }
  function measure() {
    const enable = !reduced.matches && CSS.supports('position', 'sticky') && !!stage.clientWidth;
    pinned = enable;
    scene.classList.toggle('is-live', enable);
    if (!enable) {
      cancelAnimationFrame(frame); frame = 0; geo = null;
      delete scene.dataset.progress;
      words.forEach(word => { word.style.removeProperty('visibility'); word.style.removeProperty('transform'); });
      draw.style.removeProperty('stroke-dashoffset');
      svg.style.removeProperty('--curve-keep');
      stage.style.removeProperty('transform');
      return;
    }
    geometry();
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    start = scene.getBoundingClientRect().top + scrollY - top;
    distance = Math.max(1, scene.offsetHeight - stage.offsetHeight);
    // The carousel screen sits one screen below the curve screen. It reaches the bottom edge
    // when the scroll has one screen left, and that last screen of scroll is the swipe.
    slideStart = clamp(1 - innerHeight / distance, 0.45, 0.9);
    wordEnd = Math.min(0.66, Math.max(0.35, slideStart - 0.02));
    wordWindow = 0.62 * wordEnd;
    wordStart = [0, 0.19 * wordEnd, 0.38 * wordEnd];
    drawEnd = Math.min(0.64, slideStart);
    paint();
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', measure, {passive:true});
  addEventListener('pageshow', measure);
  reduced.addEventListener('change', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
})();

/* Cloud cover opener on the home hero. It runs once per session: the <head> script adds html.hero-open
   before paint, which shows the cover. Here the line fills, the mark fades, the two cream cloud banks
   part, and the hero words start to rise as they open. Only transforms and opacity move. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root.classList.contains('hero-open')) return;
  const cover = document.getElementById('hero-opener');
  const release = () => { root.classList.remove('hero-open'); if (cover && cover.parentNode) cover.remove(); };
  if (!cover) { release(); return; }
  window.__heroOpenerActive = true;
  const hero = document.getElementById('hero-title');
  const revealHero = () => { if (hero) hero.classList.add('in-view'); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !cover.animate) {
    window.__heroOpenerActive = false;
    release();
    return;
  }
  const line = cover.querySelector('.hero-opener__line i');
  const mark = cover.querySelector('.hero-opener__mark');
  const left = cover.querySelector('.hero-opener__half--l');
  const right = cover.querySelector('.hero-opener__half--r');
  if (!line || !mark || !left || !right) {
    window.__heroOpenerActive = false;
    release();
    revealHero();
    return;
  }
  const START = 120, LINE = 560, PART_START = 660, PART_DUR = 820;
  const anims = [
    line.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: LINE, delay: START, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }),
    mark.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, delay: PART_START - 90, easing: 'ease-out', fill: 'both' }),
    left.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-104%)' }], { duration: PART_DUR, delay: PART_START, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' }),
    right.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(104%)' }], { duration: PART_DUR, delay: PART_START, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' })
  ];
  // The hero words (held by .words-pending) rise as the clouds begin to part.
  setTimeout(revealHero, PART_START);
  const done = () => {
    window.__heroOpenerActive = false;
    anims.forEach(a => { try { a.cancel(); } catch {} });
    release();
  };
  anims[3].finished.then(done, done);
})();

/* Word-by-word heading reveal. */
(() => {
  'use strict';
  if (!document.body.classList.contains('story-home')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }), {threshold: .12, rootMargin: '0px 0px -6% 0px'});

    const hero = document.getElementById('hero-title');
    if (hero) {
      hero.querySelectorAll('.hero-word').forEach((word, i) => {
        word.style.setProperty('--word-delay', Math.min(i * 90, 450) + 'ms');
      });
      hero.classList.add('words-pending');
      // When the cloud opener runs, it adds .in-view itself as the cover parts.
      if (!document.documentElement.classList.contains('hero-open')) observer.observe(hero);
    }

    document.querySelectorAll('#work .section-heading h2, #your-website h2, #process-title, #contact-title').forEach(heading => {
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let node;
      while ((node = walker.nextNode())) nodes.push(node);
      let i = 0;
      nodes.forEach(textNode => {
        const fragment = document.createDocumentFragment();
        textNode.textContent.split(/(\s+)/).forEach(part => {
          if (!part.trim()) { fragment.append(document.createTextNode(part)); return; }
          const clip = document.createElement('span');
          clip.className = 'word-clip';
          const word = document.createElement('span');
          word.className = 'word';
          word.textContent = part;
          word.style.setProperty('--word-delay', Math.min(i++ * 70, 420) + 'ms');
          clip.append(word);
          fragment.append(clip);
        });
        textNode.replaceWith(fragment);
      });
      heading.classList.add('words-pending');
      observer.observe(heading);
    });
  }

})();
