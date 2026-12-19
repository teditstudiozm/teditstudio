// Enrichr Library · https://enrichr.dev
// Staggered grid reveal: tiles flip up out of the floor one after another in a random order, then spin their glyphs
// into place. It plays once when the grid scrolls into view and again from the Replay button. Built with the Web
// Animations API; fill "backwards" keeps each tile hidden only during its own delay.
// Adapted for Tedits Studio: the tiles show studio projects in the studio palette, and tapping a tile opens a preview
// panel that slides up from the bottom with a slight spring.
(function () {
  'use strict';

  var PROJECTS = [
    {
      slug: 'aura', name: 'AURA+', category: 'Luxury fashion & streetwear',
      scope: 'Brand identity · Web design · Responsive development',
      thumb: 'assets/aura-preview.webp', href: 'projects/aura/index.html',
      bar: { bg: '#0e0e0e', ink: '#f5f3ee', url: 'auraplus.com' },
      desc: 'A luxury streetwear storefront pairing bold minimalism with a shuriken-inspired identity, editorial fashion photography and a considered shopping experience.',
      idea: 'AURA+ imagines fashion as wearable art. I wanted the website to feel like entering a small, carefully curated gallery: confident imagery, a distinctive signature and room to explore each piece.',
      made: 'A monochrome campaign hero, custom wordmark and sculptural silver symbol establish the visual direction. Clothes reveal model photography on hover, while styled outfits let visitors select sizes and add a considered group of pieces to their bag. Subtle parallax and optimized imagery bring movement without overwhelming the collection.',
      note: 'Independent concept for a fictional luxury streetwear brand. Fashion imagery is AI-generated. The storefront demonstrates browsing and a local shopping bag; no payments or orders are processed.'
    },
    {
      slug: 'form-finish', name: 'FORM & FINISH', category: 'Residential painting & finishes',
      scope: 'Brand identity · Web design · Motion · Responsive development',
      thumb: 'assets/form-finish-preview.webp', href: 'projects/form-finish/index.html',
      bar: { bg: '#f2eee5', ink: '#2a2320', url: 'formandfinish.com.au' },
      desc: 'An architectural painting concept shaped around colour, texture and the quiet difference a considered surface can make.',
      idea: 'A painted surface changes how a room feels. I imagined a Melbourne finishing studio whose website makes that transformation tangible through light, material and carefully composed interiors.',
      made: 'Oxblood paint sweeps across a full-image hero. Scroll-held transformations, tactile finish choices and layered material samples make the work interactive. Mobile selectors keep choices beside their images, and a three-stage enquiry makes starting a project feel manageable.',
      note: 'Independent concept for a fictional painting business. Stock photography and AI-assisted finish studies illustrate the direction. No real client work, credentials or results are claimed. The enquiry is a local preview; nothing is sent or stored.'
    },
    {
      slug: 'catering', name: 'Olive & Ember', category: 'Catering & events',
      scope: 'Web design · Responsive development',
      thumb: 'assets/olive-and-ember-preview.webp', href: 'projects/catering/index.html',
      bar: { bg: '#f7f4eb', ink: '#2f3a2c', url: 'oliveandember.com' },
      desc: 'Help someone picture their occasion, explore the menus, and start a conversation. A warm catering concept built around those decisions.',
      idea: 'Good food can make a big celebration feel special and an ordinary week feel easier. I imagined a catering business that cared about both, with a website that felt as welcoming as sitting down at its table.',
      made: 'Warm greens, generous food photography, and an unhurried layout set that feeling. Sample menus give visitors something to picture, while the enquiry flow starts with the occasion they have in mind.',
      note: 'Demo project for a fictional business. No client commission, testimonials, or business results are claimed. Stock photos illustrate the concept.'
    },
    {
      slug: 'rivet-beam', name: 'Rivet & Beam', category: 'Steel & fabrication',
      scope: 'Web design · Responsive development',
      thumb: 'assets/rivet-and-beam-preview.webp', href: 'projects/rivet-beam/index.html',
      bar: { bg: '#f4f1ea', ink: '#22282c', url: 'rivetandbeam.com.au' },
      desc: 'Give experienced buyers a clear catalogue, and people with a new idea a comfortable way to explain it. Two starting points, one industrial concept.',
      idea: 'Some people know the exact steel section they need. Others have a rough sketch and an idea they want to make real. This concept gives both a comfortable starting point, without expecting everyone to speak the language of fabrication.',
      made: 'The material catalogue offers a straightforward route for familiar jobs. For everything else, there is room to describe an idea, add a drawing, and work through the details in an enquiry preview.',
      note: 'Fictional business and independent concept. No real company commissioned, approved, or endorsed this project. Photography is illustrative; the demo sends nothing.'
    },
    {
      slug: 'tedeats', name: 'Tedeats Events', category: 'Event planning & hosting',
      scope: 'Web design · Interactive motion',
      thumb: 'projects/tedeats/assets/dinner-alt-1.jpg', href: 'projects/tedeats/index.html',
      bar: { bg: '#b92136', ink: '#fdf6ec', url: 'tedeatsevents.com' },
      desc: 'Make the invitation part of the experience. An events concept that introduces its personality through an unfolding letter and a guided planning journey.',
      idea: 'A physical invitation makes an occasion feel real before anyone arrives. I used that first gesture to imagine Tedeats Events: a fictional planning and hosting brand where the website itself extends the invitation.',
      made: 'Cherry red, paper white and editorial type set the tone. Photographs emerge from an envelope and the occasion chooser lets visitors picture their own celebration before they start a plan.',
      note: 'Independent concept for a fictional events business. Stock photography illustrates the direction. The planning journey is a local preview; no details are sent.'
    },
    {
      slug: 'afterhours', name: 'AFTERHOURS', category: 'Music, mood & interaction',
      scope: 'Web design · Motion · Interaction',
      thumb: 'assets/afterhours-preview.webp', href: 'projects/afterhours/index.html',
      bar: { bg: '#eae6db', ink: '#1e2227', url: 'afterhours.studio' },
      desc: 'A music studio concept shaped around mood, motion and sound: a late-night palette and a tactile, interactive identity.',
      idea: 'AFTERHOURS is a concept page for a music producer selling beats. I imagined a producer working late in the studio, with a calm atmosphere that draws visitors into the moment and the music.',
      made: 'A cool spinning vinyl record gives the page a sense of motion and makes the experience feel immersive. The late night mood keeps the focus on the music and the world around it.',
      note: 'Independent website concept by TeditStudio.'
    },
    {
      slug: 'little-joy', name: 'Little Joy Play Co.', category: 'Soft play hire',
      scope: 'Web design · Responsive development',
      thumb: 'assets/little-joy-preview.webp', href: 'projects/little-joy/index.html',
      bar: { bg: '#ffffe3', ink: '#3a3a2a', url: 'littlejoyplayco.com' },
      desc: 'A gentler way to plan a party. A soft play hire concept built to make choosing a set and booking a date feel simple and calm.',
      idea: 'Little Joy Play Co. is a website concept for a soft play hire service. I wanted the website to feel really pleasant and welcoming to parents or other people looking to book soft play services for kids. The goal was to make them feel like they’re having baby fever all over again with soft edges and a playdate aesthetic feel.',
      made: 'Rounded shapes and soft play inspired details carry that feeling throughout the page. The design gives the service a warm, approachable personality from the first glance.',
      note: 'Independent website concept by TeditStudio.'
    }
  ];

  var GLYPHS = [
    '<path d="M22 78L78 22M36 22h42v42" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>',
    '<path d="M50 6L94 50L50 94L6 50Z" stroke-width="8" stroke-linejoin="round"/>',
    '<path d="M50 8V92M8 50H92M20 20L80 80M80 20L20 80" stroke-width="11" stroke-linecap="round"/>',
    '<circle cx="50" cy="50" r="40" stroke-width="8"/><path d="M50 10a40 40 0 0 1 0 80z" stroke="none" fill="currentColor"/>',
    '<circle cx="50" cy="50" r="40" stroke-width="7"/><circle cx="50" cy="50" r="20" stroke-width="7"/>',
    '<path d="M10 70Q30 30 50 70T90 70" stroke-width="10" stroke-linecap="round"/>'
  ];
  var NS = 'http://www.w3.org/2000/svg';

  function pad(n) { return String(n).padStart(2, '0'); }
  function still() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  // Spring with slight overshoot: damping 0.78 gives about 2% overshoot before it settles.
  function springEasing(duration, damping, frequency) {
    var points = [], n = 40;
    var decay = damping * frequency, wd = frequency * Math.sqrt(1 - damping * damping);
    for (var i = 0; i <= n; i++) {
      var time = (i / n) * duration / 1000;
      var y = 1 - Math.exp(-decay * time) * (Math.cos(wd * time) + (decay / wd) * Math.sin(wd * time));
      points.push(i === n ? 1 : Math.round(y * 1000) / 1000);
    }
    return 'linear(' + points.join(', ') + ')';
  }
  var SPRING = (window.CSS && CSS.supports && CSS.supports('animation-timing-function', 'linear(0, 1)'))
    ? springEasing(680, 0.78, 24)
    : 'cubic-bezier(.22,1.3,.36,1)';

  /* ---------- Preview panel ---------- */
  var panel = null, ui = null, opener = null, closing = false;
  var slideAnim = null, backdropAnim = null, heightAnim = null, contentAnim = null;
  var panelItems = [], panelIndex = 0, panelPushed = false;

  function backdropAnimate(dialog, frames, options) {
    try {
      return dialog.animate(frames, Object.assign({}, options, { pseudoElement: '::backdrop' }));
    } catch (e) { return null; }
  }

  // Each open panel gets its own hash, so a preview can be linked to and the Back button closes it.
  function hashSlug() {
    var match = /^#project-([a-z0-9-]+)$/i.exec(location.hash);
    return match ? match[1] : null;
  }
  function projectUrl(slug) { return location.pathname + location.search + '#project-' + slug; }

  var ARROW_OPEN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var WIFI_SVG = '<svg class="sgr-wifi" viewBox="0 0 17 12" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M1.4 4.5a11 11 0 0 1 14.2 0"/><path d="M4.1 7.2a6.8 6.8 0 0 1 8.8 0"/><circle cx="8.5" cy="10.2" r="1.2" fill="currentColor" stroke="none"/></svg>';
  var BATTERY_SVG = '<svg class="sgr-battery" viewBox="0 0 27 13" aria-hidden="true"><rect x=".5" y="1" width="22" height="11" rx="3.4" fill="none" stroke="currentColor" stroke-opacity=".45"/><rect x="1.8" y="2.3" width="17.6" height="8.4" rx="2.1" fill="currentColor"/><path d="M24 4.6v3.8a1.4 1.4 0 0 0 0-3.8z" fill="currentColor" fill-opacity=".5"/></svg>';

  // Screen decoration, drawn in CSS/SVG so the mockup images stay light. The device frames already
  // draw the Dynamic Island and the camera notch, so these sit inside the screen only.
  var PHONE_CHROME =
    '<div class="sgr-chrome sgr-status" aria-hidden="true">' +
      '<span class="sgr-time">9:41</span>' +
      '<span class="sgr-status__icons">' +
        '<svg class="sgr-signal" viewBox="0 0 18 12" aria-hidden="true" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.2" width="3" height="6.8" rx="1"/><rect x="10" y="2.6" width="3" height="9.4" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>' +
        WIFI_SVG +
        '<svg class="sgr-battery" viewBox="0 0 27 13" aria-hidden="true"><rect x=".5" y="1" width="22" height="11" rx="3.4" fill="none" stroke="currentColor" stroke-opacity=".45"/><rect x="1.8" y="2.3" width="17.6" height="8.4" rx="2.1" fill="currentColor"/><path d="M24 4.6v3.8a1.4 1.4 0 0 0 0-3.8z" fill="currentColor" fill-opacity=".5"/><text x="10.6" y="9.3" text-anchor="middle" font-size="6.8" font-weight="700" font-family="Arial,sans-serif">82</text></svg>' +
      '</span>' +
    '</div>';

  var MAC_CHROME =
    '<div class="sgr-chrome sgr-mac" aria-hidden="true">' +
      '<div class="sgr-menubar">' +
        '<span class="sgr-menus"><svg class="sgr-apple" viewBox="0 0 20 24" aria-hidden="true"><path d="M16.37 1.43c0 1.14-.5 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.21-2.98.8-.94 2.14-1.64 3.25-1.68.03.13.05.28.05.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8-1.29-1.82-2.32-4.63-2.32-7.28 0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.37 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.96 4.45z"/></svg><b>Safari</b><span>File</span><span>Edit</span><span>View</span><span>History</span><span>Bookmarks</span><span>Window</span><span>Help</span></span>' +
        '<span class="sgr-menus sgr-menus--right"><span>Tue 9:41 AM</span>' + WIFI_SVG + BATTERY_SVG + '</span>' +
      '</div>' +
      '<div class="sgr-toolbar">' +
        '<span class="sgr-lights"><i></i><i></i><i></i></span>' +
        '<span class="sgr-toolnav"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></span>' +
        '<span class="sgr-address"><svg class="sgr-lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span class="sgr-domain"></span><svg class="sgr-reload" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v4h-4"/></svg></span>' +
        '<span class="sgr-toolend"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="6" width="16" height="13" rx="2"/><path d="M9 6V4h6v2"/></svg></span>' +
      '</div>' +
    '</div>';

  function ensurePanel() {
    if (panel) return panel;
    panel = document.createElement('dialog');
    panel.className = 'sgr-panel';
    panel.id = 'sgr-panel';
    panel.setAttribute('aria-labelledby', 'sgr-panel-title');
    panel.innerHTML =
      '<div class="sgr-panel__inner">' +
        '<button class="sgr-panel__close" type="button" aria-label="Close preview">' +
          '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
        '<div class="sgr-panel__media"><div class="sgr-panel__devices">' +
          '<div class="device-wrapper sgr-device sgr-device--mac"><div class="device" data-device="MacBookPro14M6" data-orientation="landscape" data-color="silver">' +
            '<div class="screen">' + MAC_CHROME + '<img class="sgr-shot" width="1440" height="932" alt="" decoding="async"></div>' +
          '</div></div>' +
          '<div class="device-wrapper sgr-device sgr-device--phone"><div class="device" data-device="iPhone17Pro" data-orientation="portrait" data-color="silver">' +
            '<div class="screen">' + PHONE_CHROME + '<img class="sgr-shot" width="402" height="874" alt="" decoding="async"></div>' +
          '</div></div>' +
        '</div></div>' +
        '<div class="sgr-panel__copy">' +
          '<p class="sgr-panel__eyebrow"></p>' +
          '<h2 id="sgr-panel-title" class="sgr-panel__title"></h2>' +
          '<p class="sgr-panel__desc"></p>' +
          '<p class="sgr-panel__scope"></p>' +
          '<details class="case-study sgr-case"><summary>Behind the design <span aria-hidden="true">+</span></summary><div>' +
            '<h4>The idea</h4><p data-case="idea"></p>' +
            '<h4>How it took shape</h4><p data-case="made"></p>' +
            '<p class="case-note" data-case="note"></p>' +
          '</div></details>' +
          '<a class="story-action sgr-panel__open" href="#">Open the project <span class="action-arrow" aria-hidden="true">↗</span></a>' +
          '<div class="sgr-panel__nav" hidden>' +
            '<button class="sgr-panel__step" type="button" data-step="-1" aria-label="Previous project">' + ARROW_OPEN + '<path d="M19 12H5m6-6-6 6 6 6"/></svg><span>Previous</span></button>' +
            '<span class="sgr-panel__count" aria-live="polite"></span>' +
            '<button class="sgr-panel__step" type="button" data-step="1" aria-label="Next project"><span>Next</span>' + ARROW_OPEN + '<path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(panel);
    // The panel is built once; each switch only updates these nodes.
    ui = {
      inner: panel.querySelector('.sgr-panel__inner'),
      close: panel.querySelector('.sgr-panel__close'),
      shots: panel.querySelectorAll('.sgr-shot'),
      eyebrow: panel.querySelector('.sgr-panel__eyebrow'),
      title: panel.querySelector('.sgr-panel__title'),
      desc: panel.querySelector('.sgr-panel__desc'),
      scope: panel.querySelector('.sgr-panel__scope'),
      open: panel.querySelector('.sgr-panel__open'),
      cs: panel.querySelector('.sgr-case'),
      idea: panel.querySelector('[data-case="idea"]'),
      made: panel.querySelector('[data-case="made"]'),
      note: panel.querySelector('[data-case="note"]'),
      nav: panel.querySelector('.sgr-panel__nav'),
      count: panel.querySelector('.sgr-panel__count'),
      domain: panel.querySelector('.sgr-domain')
    };
    // A tap on the blurred backdrop closes the panel.
    panel.addEventListener('click', function (event) { if (event.target === panel) requestClose(); });
    // Escape closes through the same slide-down path.
    panel.addEventListener('cancel', function (event) { event.preventDefault(); requestClose(); });
    panel.addEventListener('close', function () {
      document.documentElement.classList.remove('sgr-panel-open');
      if (opener) { opener.focus({ preventScroll: true }); opener = null; }
    });
    ui.close.addEventListener('click', requestClose);
    panel.querySelectorAll('.sgr-panel__step').forEach(function (button) {
      button.addEventListener('click', function () {
        openPanel(panelItems, panelIndex + Number(button.dataset.step), button, { focusStep: button.dataset.step });
      });
    });
    return panel;
  }

  // Put the new screen image in only when it is ready, so the old image never flashes blank.
  function loadShot(img, src, alt) {
    img.alt = alt;
    if (img.getAttribute('src') === src) return;
    img.dataset.want = src;
    var put = function () {
      if (img.dataset.want === src) { img.src = src; delete img.dataset.want; }
    };
    if (!panel.open) { put(); return; }
    var probe = new Image();
    probe.src = src;
    Promise.resolve(probe.decode ? probe.decode() : null).catch(function () {}).then(put);
  }

  function fillPanel(project, index) {
    var name = project.name;
    ui.title.textContent = name;
    ui.eyebrow.textContent = pad(index + 1) + ' / ' + project.category;
    ui.desc.textContent = project.desc;
    ui.scope.textContent = project.scope;
    ui.open.href = project.href;
    var hasCase = !!project.idea;
    ui.cs.hidden = !hasCase;
    ui.cs.open = false;
    if (hasCase) {
      ui.idea.textContent = project.idea;
      ui.made.textContent = project.made;
      ui.note.textContent = project.note;
    }
    // Match the screen bars to the top of this project's site.
    var bar = project.bar || { bg: '#f2f1e6', ink: '#222222', url: '' };
    panel.style.setProperty('--sgr-bar', bar.bg);
    panel.style.setProperty('--sgr-bar-ink', bar.ink);
    ui.domain.textContent = bar.url;
    loadShot(ui.shots[0], 'assets/mockups/' + project.slug + '-desktop.jpg', name + ' home page in Safari on a laptop');
    loadShot(ui.shots[1], 'assets/mockups/' + project.slug + '-mobile.jpg', name + ' home page on a phone');
    var many = panelItems.length > 1;
    ui.nav.hidden = !many;
    if (many) ui.count.textContent = (index + 1) + ' / ' + panelItems.length;
  }

  function cancelAnimations() {
    [slideAnim, backdropAnim, heightAnim, contentAnim].forEach(function (animation) {
      if (!animation) return;
      try { animation.cancel(); } catch (e) {}
    });
    slideAnim = backdropAnim = heightAnim = contentAnim = null;
  }

  function openPanel(items, index, trigger, options) {
    options = options || {};
    if (!items || !items.length) return;
    panelItems = items;
    panelIndex = ((index % items.length) + items.length) % items.length;
    var project = items[panelIndex];
    var dialog = ensurePanel();
    var isOpen = dialog.open;
    closing = false;
    var startH = 0;
    if (isOpen) {
      // Measure the current height, then drop any running height tween before the content changes.
      startH = dialog.getBoundingClientRect().height;
      if (heightAnim) { try { heightAnim.cancel(); } catch (e) {} heightAnim = null; }
    } else {
      cancelAnimations();
      opener = trigger || document.activeElement;
    }
    fillPanel(project, panelIndex);
    dialog.scrollTop = 0;
    if (!isOpen) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      document.documentElement.classList.add('sgr-panel-open');
    }
    // Keep one history entry for the open panel; swapping projects replaces its hash in place.
    if (!options.fromHistory) {
      if (isOpen) {
        history.replaceState({ sgr: project.slug }, '', projectUrl(project.slug));
      } else if (location.hash !== '#project-' + project.slug) {
        history.pushState({ sgr: project.slug }, '', projectUrl(project.slug));
        panelPushed = true;
      }
    }
    var reduce = still();
    if (isOpen) {
      // A switch early in the opening slide keeps that slide running; only the copy and height change.
      if (!reduce && ui.inner.animate) {
        if (contentAnim) { try { contentAnim.cancel(); } catch (e) {} }
        var copy = contentAnim = ui.inner.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 200, easing: 'cubic-bezier(.22,1,.36,1)' });
        copy.onfinish = copy.oncancel = function () { if (contentAnim === copy) contentAnim = null; };
        var endH = dialog.getBoundingClientRect().height;
        if (Math.abs(endH - startH) > 0.5) {
          var grow = heightAnim = dialog.animate([{ height: startH + 'px' }, { height: endH + 'px' }], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' });
          grow.onfinish = grow.oncancel = function () { if (heightAnim === grow) heightAnim = null; };
        }
      }
    } else if (reduce) {
      slideAnim = dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'linear', fill: 'backwards' });
      backdropAnim = backdropAnimate(dialog, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'linear', fill: 'backwards' });
    } else {
      slideAnim = dialog.animate([
        { transform: 'translateY(100%)' },
        { transform: 'translateY(0)' }
      ], { duration: 680, easing: SPRING, fill: 'backwards' });
      backdropAnim = backdropAnimate(dialog, [{ opacity: 0 }, { opacity: 1 }], { duration: 340, easing: 'ease-out', fill: 'backwards' });
      slideAnim.onfinish = function () { slideAnim = null; };
      if (backdropAnim) backdropAnim.onfinish = function () { backdropAnim = null; };
    }
    var focusTarget = options.focusStep
      ? dialog.querySelector('.sgr-panel__step[data-step="' + options.focusStep + '"]')
      : ui.close;
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }

  // A close from the page steps back through the history entry the panel added.
  function requestClose() {
    if (!panel || !panel.open || closing) return;
    if (panelPushed) { closing = true; panelPushed = false; history.back(); return; }
    closePanel();
  }

  function closePanel() {
    if (!panel || !panel.open || closing) return;
    closing = true;
    cancelAnimations();
    var finish = function () {
      closing = false;
      if (panel && panel.open) {
        if (typeof panel.close === 'function') panel.close();
        else panel.removeAttribute('open');
      }
      document.documentElement.classList.remove('sgr-panel-open');
      if (hashSlug()) history.replaceState(null, '', location.pathname + location.search);
      if (opener) { opener.focus({ preventScroll: true }); opener = null; }
    };
    if (still()) {
      slideAnim = panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'linear', fill: 'forwards' });
      backdropAnim = backdropAnimate(panel, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'linear', fill: 'forwards' });
    } else {
      slideAnim = panel.animate([
        { transform: 'translateY(0)' },
        { transform: 'translateY(100%)' }
      ], { duration: 300, easing: 'cubic-bezier(.4,0,.85,.6)', fill: 'forwards' });
      backdropAnim = backdropAnimate(panel, [{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-in', fill: 'forwards' });
    }
    slideAnim.onfinish = finish;
    slideAnim.oncancel = function () { closing = false; };
  }

  function openFromSlug(slug) {
    if (!slug) return;
    for (var i = 0; i < panelItems.length; i++) {
      if (panelItems[i].slug === slug) { openPanel(panelItems, i, null, { fromHistory: true }); return; }
    }
    for (var j = 0; j < PROJECTS.length; j++) {
      if (PROJECTS[j].slug === slug) { openPanel(PROJECTS, j, null, { fromHistory: true }); return; }
    }
  }

  window.addEventListener('popstate', function () {
    // Back or Forward while the panel is open closes it; Forward reopens it.
    if (panel && panel.open) {
      closing = false;
      closePanel();
      return;
    }
    openFromSlug(hashSlug());
  });
  window.addEventListener('pagehide', function () { if (panel && panel.open) { cancelAnimations(); panel.close(); } });
  document.addEventListener('keydown', function (event) {
    if ((event.key === 'Escape' || event.key === 'Esc') && panel && panel.open) { event.preventDefault(); requestClose(); }
  });
  if (hashSlug()) openFromSlug(hashSlug());

  /* ---------- Work page hero intro ---------- */
  // The grid lands first, slower than on the home page. Then the grid slides down into its normal place
  // while the title rises out of its mask from behind it and the note fades in. Only transforms and opacity
  // move, so nothing below shifts. Replay runs the whole sequence again.
  var INTRO = { slideStart: 1000, slideDur: 900, wordStep: 55, wordDur: 850, noteDelay: 430, noteDur: 560, barDelay: 720, barDur: 450 };

  // Split the title into masked words so each one can rise on its own. The h1 keeps its text for screen readers.
  function wrapWords(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var nodes = [], node, words = [];
    while ((node = walker.nextNode())) nodes.push(node);
    nodes.forEach(function (textNode) {
      var fragment = document.createDocumentFragment();
      textNode.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part.trim()) { fragment.appendChild(document.createTextNode(part)); return; }
        var clip = document.createElement('span');
        clip.className = 'word-clip';
        var word = document.createElement('span');
        word.className = 'word';
        word.textContent = part;
        clip.appendChild(word);
        fragment.appendChild(clip);
        words.push(word);
      });
      textNode.replaceWith(fragment);
    });
    return words;
  }

  function createHeroIntro(root, playTiles) {
    var hero = root.closest ? root.closest('.work-hero') : null;
    if (!hero) return null;
    var head = hero.querySelector('.work-hero-head');
    var title = hero.querySelector('.work-hero-title');
    var note = hero.querySelector('.work-hero-note');
    if (!head || !title || !note || !root.animate) return null;
    var words = wrapWords(title);
    if (!words.length) return null;
    var bar = root.querySelector('.ef-sgr__bar');
    var heroAnims = [];

    function clear() {
      heroAnims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
      heroAnims = [];
    }

    function run() {
      clear();
      if (still()) { playTiles(false); return; }
      // How far up the grid must move to sit over the title for the first beat.
      var gap = root.getBoundingClientRect().top - head.getBoundingClientRect().top;
      playTiles(true);
      var start = INTRO.slideStart, total = start + INTRO.slideDur;
      heroAnims.push(root.animate([
        { transform: 'translateY(-' + gap + 'px)', offset: 0, easing: 'linear' },
        { transform: 'translateY(-' + gap + 'px)', offset: start / total, easing: 'cubic-bezier(.65,0,.35,1)' },
        { transform: 'translateY(0px)', offset: 1 }
      ], { duration: total, fill: 'both' }));
      words.forEach(function (word, i) {
        heroAnims.push(word.animate([
          { transform: 'translateY(115%)' },
          { transform: 'translateY(0)' }
        ], { duration: INTRO.wordDur, delay: start + 90 + i * INTRO.wordStep, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }));
      });
      heroAnims.push(note.animate([
        { opacity: 0, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: INTRO.noteDur, delay: start + INTRO.noteDelay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }));
      if (bar) {
        heroAnims.push(bar.animate([{ opacity: 0 }, { opacity: 1 }], { duration: INTRO.barDur, delay: start + INTRO.barDelay, easing: 'ease-out', fill: 'both' }));
      }
      // The head was hidden before first paint; these animations now hold the same start state.
      document.documentElement.classList.remove('work-intro');
    }

    return { run: run, cancel: clear };
  }

  /* ---------- Grid reveal ---------- */
  function mount(root, o) {
    var reduce = still();
    var box = root.querySelector('.ef-sgr');
    var grid = root.querySelector('.ef-sgr__grid');
    var btn = root.querySelector('.ef-sgr__btn');
    var opts = {}, tiles = [], anims = [], io = null, played = false;

    function stop() { anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = []; }

    function build() {
      stop();
      grid.textContent = '';
      tiles = [];
      opts.items.forEach(function (project, i) {
        var tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'ef-sgr__tile';
        tile.dataset.project = project.slug;
        tile.setAttribute('aria-haspopup', 'dialog');
        var glyph = document.createElementNS(NS, 'svg');
        glyph.setAttribute('viewBox', '0 0 100 100');
        glyph.setAttribute('class', 'ef-sgr__g');
        glyph.setAttribute('aria-hidden', 'true');
        glyph.setAttribute('focusable', 'false');
        glyph.setAttribute('fill', 'none');
        glyph.setAttribute('stroke', 'currentColor');
        glyph.setAttribute('stroke-width', '9');
        glyph.innerHTML = GLYPHS[i % GLYPHS.length];
        var num = pad(i + 1);
        tile.innerHTML =
          '<img class="ef-sgr__shot" src="' + project.thumb + '" alt="" loading="lazy" decoding="async">' +
          '<span class="ef-sgr__n">' + num + '</span>';
        tile.appendChild(glyph);
        var meta = document.createElement('span');
        meta.className = 'ef-sgr__meta';
        var name = document.createElement('b');
        name.className = 'ef-sgr__w';
        name.textContent = project.name;
        var cat = document.createElement('small');
        cat.className = 'ef-sgr__c';
        cat.textContent = project.category;
        meta.appendChild(name);
        meta.appendChild(cat);
        tile.appendChild(meta);
        grid.appendChild(tile);
        tiles.push({ el: tile, g: glyph, i: i, project: project });
      });
    }

    // Rank each tile by the chosen order; tiles with equal rank start together.
    function ranks() {
      var cols = opts.columns, n = tiles.length, rows = Math.ceil(n / cols);
      var cx = (cols - 1) / 2, cy = (rows - 1) / 2;
      var dist = tiles.map(function (t) { var x = t.i % cols, y = Math.floor(t.i / cols); return Math.hypot(x - cx, y - cy); });
      if (opts.order === 'start') return tiles.map(function (t) { return t.i; });
      if (opts.order === 'center' || opts.order === 'edges') {
        var max = Math.max.apply(null, dist) || 1;
        return dist.map(function (d) { var k = d / max * (Math.max(cols, rows) - 1); return opts.order === 'center' ? k : (Math.max(cols, rows) - 1) - k; });
      }
      var idx = tiles.map(function (t) { return t.i; });
      for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var s = idx[i]; idx[i] = idx[j]; idx[j] = s; }
      var r = [];
      idx.forEach(function (ti, k) { r[ti] = k; });
      return r;
    }

    // Normal speed on the home page; "slow" is the first beat of the work page hero intro.
    function play(slow) {
      stop();
      box.classList.remove('is-pending');
      if (!tiles.length || !tiles[0].el.animate) return;
      if (reduce) {
        anims.push(grid.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' }));
        return;
      }
      var r = ranks(), step = slow ? 115 : (Number(opts.stagger) || 70);
      var dur = slow ? 1150 : 850;
      var glyphDur = slow ? 980 : 750;
      var glyphDelay = slow ? 300 : 220;
      tiles.forEach(function (t, k) {
        var d = r[k] * step;
        anims.push(t.el.animate([
          { opacity: 0, transform: 'translateY(55%) rotateX(-60deg) scale(0.8)' },
          { opacity: 1, transform: 'none' }
        ], { duration: dur, delay: d, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }));
        anims.push(t.g.animate([
          { transform: 'rotate(-90deg) scale(0.3)' },
          { transform: 'none' }
        ], { duration: glyphDur, delay: d + glyphDelay, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'backwards' }));
      });
    }

    function onGridClick(event) {
      var tile = event.target.closest ? event.target.closest('.ef-sgr__tile') : null;
      if (!tile) return;
      var slug = tile.dataset.project;
      for (var i = 0; i < opts.items.length; i++) {
        if (opts.items[i].slug === slug) { openPanel(opts.items, i, tile); return; }
      }
    }
    grid.addEventListener('click', onGridClick);

    function update(next) {
      opts = Object.assign({ items: PROJECTS, columns: 4, order: 'random', stagger: 70 }, opts, next || {});
      opts.columns = Math.min(6, Math.max(2, Number(opts.columns) || 4));
      box.style.setProperty('--ef-sgr-cols', opts.columns);
      build();
      if (played) play();
      else if (!reduce && tiles.length && tiles[0].el.animate) box.classList.add('is-pending');
    }
    update(o);

    var intro = (opts.heroIntro && !reduce) ? createHeroIntro(root, play) : null;
    function replay() { if (intro) intro.run(); else play(); }
    btn.addEventListener('click', replay);

    if (intro) {
      played = true;
      intro.run();
    } else if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (e) {
        if (e[0].isIntersecting && !played) { played = true; play(); io.disconnect(); }
      }, { threshold: 0.2 });
      io.observe(grid);
      // No intro ran, so release the head if a pre-paint guard hid it.
      if (opts.heroIntro) document.documentElement.classList.remove('work-intro');
    } else { played = true; play(); if (opts.heroIntro) document.documentElement.classList.remove('work-intro'); }

    return { update: update, destroy: function () { stop(); if (intro) intro.cancel(); if (io) io.disconnect(); btn.removeEventListener('click', replay); grid.removeEventListener('click', onGridClick); } };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { mount: mount, projects: PROJECTS };

  /* ---------- Auto-init on every page that has a grid root ---------- */
  if (typeof document !== 'undefined') {
    document.querySelectorAll('[data-staggered-grid-reveal]').forEach(function (root) {
      var wanted = (root.getAttribute('data-projects') || 'all').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var items = (!wanted.length || wanted.indexOf('all') > -1)
        ? PROJECTS
        : wanted.map(function (slug) { return PROJECTS.filter(function (p) { return p.slug === slug; })[0]; }).filter(Boolean);
      root.innerHTML = '<div class="ef-sgr"><div class="ef-sgr__bar"><button type="button" class="ef-sgr__btn">Replay reveal</button></div><div class="ef-sgr__grid"></div></div>';
      mount(root, {
        items: items,
        columns: Number(root.getAttribute('data-columns')) || 4,
        order: 'random',
        stagger: 70,
        heroIntro: root.hasAttribute('data-hero-intro')
      });
    });
  }
})();
