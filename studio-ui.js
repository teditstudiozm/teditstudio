/* Native details semantics with short, interruptible disclosure transitions. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.case-study').forEach(details => {
    const summary = details.querySelector('summary');
    const content = details.querySelector(':scope > div');
    if (!summary || !content) return;
    let animation = null, entrance = null, wantOpen = details.open;
    function finish() {
      animation?.cancel(); entrance?.cancel(); animation = entrance = null;
      details.open = wantOpen;
      details.classList.remove('is-transitioning');
      window.TeditsScroll?.instance?.resize();
    }
    summary.addEventListener('click', event => {
      event.preventDefault();
      const from = details.getBoundingClientRect().height;
      animation?.cancel(); entrance?.cancel();
      wantOpen = !wantOpen;
      if (reduced.matches || event.detail === 0 || !details.animate) { finish(); return; }
      // Only this short disclosure reflows; no page-wide height measurements per frame.
      details.open = true;
      const to = wantOpen ? details.getBoundingClientRect().height : summary.getBoundingClientRect().height;
      details.classList.add('is-transitioning');
      animation = details.animate([{height:`${from}px`},{height:`${to}px`}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'});
      entrance = content.animate(wantOpen ? [{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}] : [{opacity:1},{opacity:0}],{duration:wantOpen ? 220 : 150,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
      animation.onfinish = finish;
    });
    reduced.addEventListener('change', () => { if (reduced.matches) finish(); });
    addEventListener('pagehide', finish);
  });
})();


/* Buttons wave their letters on hover or focus, like the header button: each letter dips,
   turns peach and settles back. The arrow stays in its place. */
(() => {
  'use strict';
  const selector = '.round-action:not(.magnetic-action), .story-action, .glass-action-primary, .wizard-primary, .wa-interactive';
  const ARROWS = '.action-arrow, .wa-arrow';
  const LETTER = /[\p{L}\p{N}]/u;
  function waveLetters(root, counter) {
    [...root.childNodes].forEach(node => {
      if (node.nodeType === 3) {
        if (!LETTER.test(node.textContent)) return;
        const fragment = document.createDocumentFragment();
        for (const char of node.textContent) {
          if (LETTER.test(char)) {
            const letter = document.createElement('span');
            letter.className = 'wave-letter';
            letter.textContent = char;
            letter.style.setProperty('--i', String(counter.i++));
            fragment.append(letter);
          } else {
            fragment.append(document.createTextNode(char));
          }
        }
        node.replaceWith(fragment);
      } else if (node.nodeType === 1 && !node.matches(ARROWS) && !node.matches('svg')) {
        waveLetters(node, counter);
      }
    });
  }
  function prepare(element) {
    if (element.dataset.waveReady === 'true') return;
    const counter = {i: 0};
    if (element.classList.contains('wa-interactive')) {
      const host = element.querySelector('.wa-visual');
      if (!host) return;
      waveLetters(host, counter);
    } else {
      // Keep the label as one flex item, so the button lays out as it did before the wave spans.
      const label = document.createElement('span');
      label.className = 'wave-label';
      [...element.childNodes].forEach(node => {
        if (node.nodeType === 1 && (node.matches(ARROWS) || node.matches('svg'))) return;
        label.append(node);
      });
      waveLetters(label, counter);
      element.insertBefore(label, element.firstChild);
    }
    element.dataset.waveReady = 'true';
  }
  function scan(root) {
    if (root.nodeType === 1 && root.matches(selector)) prepare(root);
    root.querySelectorAll?.(selector).forEach(prepare);
  }
  scan(document);
  new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
    if (node.nodeType === 1) scan(node);
  }))).observe(document.body, {childList:true, subtree:true});
})();
