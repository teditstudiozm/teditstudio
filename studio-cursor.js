(() => {
  'use strict';
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (!finePointer.matches || !document.body) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const html = document.documentElement;
  const cursor = document.createElement('span');
  const supportsPopover = typeof cursor.showPopover === 'function' && typeof cursor.hidePopover === 'function';
  const editableTargets = 'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select,[contenteditable="true"],audio[controls],video[controls],iframe';
  const growTargets = 'a,button,[role="button"],[data-cursor],.ef-ic__card';
  const SPEED_FOR_FULL_SHRINK = 1600;
  const MAX_SHRINK = 0.184;
  const HOVER_SCALE = 1.22;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let scale = 1, targetScale = 1, motion = 0, targetMotion = 0, raf = 0, initialized = false;
  let lastPointerX = 0, lastPointerY = 0, lastPointerTime = 0, idleTimer = 0;
  let modalWasOpen = false;

  cursor.className = 'studio-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  if (supportsPopover) cursor.setAttribute('popover', 'manual');
  document.body.appendChild(cursor);
  html.classList.add('studio-cursor-on');

  function syncModalLayer() {
    const modalOpen = !!document.querySelector('dialog.sgr-panel[open]');
    if (supportsPopover) {
      if (!cursor.matches(':popover-open')) cursor.showPopover();
      // A modal dialog enters the top layer above an already-open popover. Reopen
      // the cursor popover after it so the cursor paints above the preview.
      if (modalOpen && !modalWasOpen) {
        cursor.hidePopover();
        cursor.showPopover();
      }
    } else if (modalOpen) {
      // Older browsers keep the native cursor visible over the modal.
      html.classList.add('studio-cursor-native');
      html.classList.remove('studio-cursor-visible');
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    } else {
      html.classList.remove('studio-cursor-native');
    }
    modalWasOpen = modalOpen;
  }

  if (supportsPopover) cursor.showPopover();
  const layerObserver = new MutationObserver(syncModalLayer);
  layerObserver.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['open']
  });
  syncModalLayer();

  function paint() {
    cursor.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + scale.toFixed(3) + ')';
  }

  function frame() {
    raf = 0;
    if (reducedMotion.matches) {
      x = targetX;
      y = targetY;
      motion = targetMotion;
      scale = targetScale * (1 - MAX_SHRINK * motion);
    } else {
      x += (targetX - x) * 0.18;
      y += (targetY - y) * 0.18;
      motion += (targetMotion - motion) * 0.16;
      const easedScale = targetScale * (1 - MAX_SHRINK * motion);
      scale += (easedScale - scale) * 0.16;
    }
    paint();
    const desiredScale = targetScale * (1 - MAX_SHRINK * targetMotion);
    const settled = Math.abs(targetX - x) < 0.15 && Math.abs(targetY - y) < 0.15 &&
      Math.abs(targetMotion - motion) < 0.005 && Math.abs(desiredScale - scale) < 0.005;
    if (settled) {
      x = targetX;
      y = targetY;
      motion = targetMotion;
      scale = desiredScale;
      paint();
    } else raf = requestAnimationFrame(frame);
  }

  function move(event) {
    if (event.pointerType === 'touch') return;
    const target = event.target instanceof Element ? event.target : null;
    if (target && target.closest(editableTargets)) {
      clearTimeout(idleTimer);
      targetMotion = 0;
      targetScale = 1;
      html.classList.add('studio-cursor-native');
      html.classList.remove('studio-cursor-visible');
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      return;
    }
    if (!supportsPopover && document.querySelector('dialog.sgr-panel[open]')) {
      clearTimeout(idleTimer);
      targetMotion = 0;
      targetScale = 1;
      html.classList.add('studio-cursor-native');
      html.classList.remove('studio-cursor-visible');
      return;
    }
    html.classList.remove('studio-cursor-native');

    const now = performance.now();
    if (lastPointerTime) {
      const elapsed = Math.max(1, now - lastPointerTime);
      const distance = Math.hypot(event.clientX - lastPointerX, event.clientY - lastPointerY);
      const speed = distance * 1000 / elapsed;
      targetMotion = Math.min(speed / SPEED_FOR_FULL_SHRINK, 1);
    } else targetMotion = 0;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    lastPointerTime = now;

    clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      targetMotion = 0;
      if (!raf) raf = requestAnimationFrame(frame);
    }, 80);

    targetX = event.clientX;
    targetY = event.clientY;
    targetScale = target && target.closest(growTargets) ? HOVER_SCALE : 1;
    if (!initialized) {
      x = targetX;
      y = targetY;
      scale = targetScale * (1 - MAX_SHRINK * targetMotion);
      initialized = true;
      paint();
    }
    html.classList.add('studio-cursor-visible');
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function hide() {
    clearTimeout(idleTimer);
    idleTimer = 0;
    targetMotion = 0;
    html.classList.remove('studio-cursor-visible', 'studio-cursor-native');
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  document.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerout', event => { if (!event.relatedTarget) hide(); });
  window.addEventListener('blur', hide);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
})();