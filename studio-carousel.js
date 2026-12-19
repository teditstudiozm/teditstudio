// Enrichr Library · https://enrichr.dev
// Image carousel 3D (coverflow), adapted for the Studio benefits row: three videos with titles.
// The centre card sits flat, enlarged and outlined; the cards either side swing back in perspective.
// Drag or swipe, arrow keys, the buttons, a sideways wheel, or a click on a side card.
// Reduced motion: no easing, no autoplay and no video playback; the row steps instantly.
// mount(root, { accent, angle (20-75 deg), spread (0.15-0.6), scale (1-1.5), autoplay (0-8 seconds, 0 = off) })
function mount(root, o) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wrap = root.querySelector('.ef-ic__wrap');
  const stage = root.querySelector('.ef-ic__stage');
  const holder = root.querySelector('.ef-ic__cards');
  const prevB = root.querySelector('.ef-ic__prev');
  const nextB = root.querySelector('.ef-ic__next');
  const cNum = root.querySelector('.ef-ic__num');
  const cards = [...holder.querySelectorAll('.ef-ic__card')];
  const shades = cards.map(card => card.querySelector('.ef-ic__shade'));
  const titles = [...root.querySelectorAll('.ef-ic__lbl')];
  const videos = cards.map(card => card.querySelector('video'));
  const N = cards.length;
  const offs = [];
  let opts = {}, raf = 0, timer = 0, onScreen = true, io = null;
  let pos = 0, target = 0, last = 0, drag = null, cardW = 200;
  let hovering = false, wheelAcc = 0, wheelAt = 0, active = -1;

  function mod(a, n) { return ((a % n) + n) % n; }
  function measure() { cardW = cards[0] ? cards[0].offsetWidth || 200 : 200; }

  function render() {
    const ang = opts.angle * Math.PI / 180;
    const step = cardW * opts.spread;
    const push = cardW * (0.5 * opts.scale + 0.5 * Math.cos(ang) + 0.16);
    const act = mod(Math.round(pos), N);
    for (let i = 0; i < N; i++) {
      const d = mod(i - pos + N / 2, N) - N / 2;
      const ad = Math.abs(d), s = d < 0 ? -1 : 1, t = Math.min(1, ad);
      const x = s * (push * t + step * Math.max(0, ad - 1));
      const z = -t * cardW * 0.75 - Math.max(0, ad - 1) * cardW * 0.28 + (1 - t) * cardW * 0.12;
      const sc = 1 + (opts.scale - 1) * (1 - t);
      const el = cards[i];
      el.style.transform = 'translate(-50%,-50%) translateX(' + x.toFixed(1) + 'px) translateZ(' + z.toFixed(1) + 'px) rotateY(' + (-s * opts.angle * t).toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
      el.style.zIndex = String(100 - Math.round(ad * 10));
      el.style.opacity = ad > 2.6 ? String(Math.max(0, 1 - (ad - 2.6) / 0.6)) : '1';
      el.style.visibility = ad > 3.2 ? 'hidden' : 'visible';
      if (shades[i]) shades[i].style.opacity = (t * 0.4).toFixed(3);
      el.classList.toggle('is-active', i === act);
      // The title lives under the videos. Its fade and blur come from this same
      // distance, on the same frame, so a drag or a fling stays in step with the cards.
      const lbl = titles[i];
      if (lbl) {
        const fade = 1 - t;
        lbl.style.opacity = fade.toFixed(3);
        lbl.style.filter = 'blur(' + (t * 6).toFixed(2) + 'px)';
        lbl.style.visibility = fade < 0.02 ? 'hidden' : 'visible';
      }
    }
    if (act !== active) {
      active = act;
      cNum.textContent = String(act + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
      titles.forEach((lbl, i) => {
        if (i === act) lbl.removeAttribute('aria-hidden');
        else lbl.setAttribute('aria-hidden', 'true');
      });
      syncMedia();
    }
  }

  // Only the front card plays. Everything stops for reduced motion, hidden tabs and off-screen rows.
  function syncMedia() {
    const act = mod(Math.round(pos), N);
    videos.forEach((video, i) => {
      const on = !mq.matches && onScreen && !document.hidden && !drag && i === act;
      if (on) { if (video.paused) video.play().catch(() => {}); }
      else if (!video.paused) video.pause();
    });
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (!drag) {
      const diff = target - pos;
      if (mq.matches || Math.abs(diff) < 0.0008) pos = target;
      else pos += diff * (1 - Math.exp(-dt * 9));
    }
    render();
    if (drag || pos !== target) raf = requestAnimationFrame(frame);
  }
  function run() {
    if (raf || !onScreen) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function go(to) {
    target = Math.round(to);
    if (mq.matches) pos = target;
    run();
    arm();
  }
  function step(n) { go(Math.round(target) + n); }

  // autoplay, paused on hover/focus/drag and under reduced motion
  function arm() {
    clearTimeout(timer);
    timer = 0;
    if (!(opts.autoplay > 0) || mq.matches || !onScreen || N < 2) return;
    timer = setTimeout(function () {
      if (!hovering && !drag && !wrap.contains(document.activeElement) && !document.hidden) step(1); else arm();
    }, opts.autoplay * 1000);
  }

  function down(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, t: performance.now(), v: 0, moved: false };
    try { stage.setPointerCapture(e.pointerId); } catch (er) {}
    stage.classList.add('is-drag');
    syncMedia();
    run();
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const now = performance.now();
    const dx = e.clientX - drag.x;
    if (Math.abs(e.clientX - drag.sx) > 6) drag.moved = true;
    const per = cardW * 0.6;
    const dp = -dx / per;
    pos += dp; target = pos;
    const dts = Math.max(0.008, (now - drag.t) / 1000);
    drag.v = drag.v * 0.6 + (dp / dts) * 0.4;
    drag.x = e.clientX; drag.t = now;
    run();
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    stage.classList.remove('is-drag');
    try { stage.releasePointerCapture(e.pointerId); } catch (er) {}
    // A click on the already-active card does not change the active index, so
    // render() would not otherwise call syncMedia() to restart its video.
    syncMedia();
    if (!d.moved) {
      // a click: bring a side card to the centre
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const c = el && el.closest ? el.closest('.ef-ic__card') : null;
      const i = c ? cards.indexOf(c) : -1;
      if (i >= 0) { const dd = mod(i - Math.round(pos) + N / 2, N) - N / 2; target = Math.round(pos); go(target + dd); return; }
    }
    const fling = performance.now() - d.t < 90 && !mq.matches ? d.v * 0.18 : 0;
    go(pos + Math.max(-2, Math.min(2, fling)));
  }
  // the wheel is captured only for sideways scrolling, so the page still scrolls vertically
  function wheel(e) {
    let dx = e.deltaX;
    if (e.shiftKey && !dx) dx = e.deltaY;
    else if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const now = performance.now();
    if (now - wheelAt > 220) wheelAcc = 0;
    wheelAcc += dx;
    if (Math.abs(wheelAcc) > 40 && now - wheelAt > 220) { step(wheelAcc > 0 ? 1 : -1); wheelAcc = 0; wheelAt = now; }
  }
  function key(e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'Home') { e.preventDefault(); go(Math.round(target) - mod(Math.round(target), N)); }
  }
  function pb() { step(-1); }
  function nb() { step(1); }
  function enter() { hovering = true; }
  function leave() { hovering = false; }
  function resize() { measure(); render(); }

  function on(list, type, fn, extra) {
    list.addEventListener(type, fn, extra);
    offs.push(() => list.removeEventListener(type, fn, extra));
  }
  function attach() {
    on(stage, 'pointerdown', down);
    on(stage, 'pointermove', move);
    on(stage, 'pointerup', up);
    on(stage, 'pointercancel', up);
    on(stage, 'wheel', wheel, { passive: false });
    on(wrap, 'keydown', key);
    on(wrap, 'pointerenter', enter);
    on(wrap, 'pointerleave', leave);
    on(prevB, 'click', pb);
    on(nextB, 'click', nb);
    on(window, 'resize', resize);
    on(document, 'visibilitychange', syncMedia);
    if (window.IntersectionObserver) {
      io = new IntersectionObserver(function (en) {
        onScreen = en[0].isIntersecting;
        if (onScreen) { run(); arm(); }
        else clearTimeout(timer);
        syncMedia();
      }, { threshold: 0.25 });
      io.observe(wrap);
    }
  }

  function update(next) {
    opts = Object.assign({ accent: '#edf0da', angle: 30, spread: 0.32, scale: 1.4, autoplay: 3 }, opts, next || {});
    opts.angle = Math.max(15, Math.min(80, +opts.angle));
    opts.spread = Math.max(0.12, Math.min(0.7, +opts.spread));
    opts.scale = Math.max(1, Math.min(1.6, +opts.scale));
    opts.autoplay = Math.max(0, Math.min(10, +opts.autoplay));
    wrap.style.setProperty('--ef-acc', opts.accent);
    measure();
    render();
    arm();
  }

  attach();
  update(o);
  return {
    update: update,
    destroy: function () {
      offs.forEach(f => f()); offs = [];
      if (raf) cancelAnimationFrame(raf);
      raf = 0; clearTimeout(timer); timer = 0; onScreen = false;
      if (io) io.disconnect();
      videos.forEach(video => video.pause());
    }
  };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { mount };
if (typeof document !== 'undefined') {
  const root = document.querySelector('[data-benefit-carousel]');
  if (root) mount(root, { accent: '#edf0da', angle: 30, spread: 0.32, scale: 1.4, autoplay: 3 });
}
