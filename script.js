// Mobile nav toggle
function initNav(){
  const navEl = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  if (!navEl || !navToggle) return;
  navToggle.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const open = navEl.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', open);
  };
  navEl.querySelectorAll('.nav__links a').forEach(a => {
    a.addEventListener('click', () => navEl.classList.remove('is-open'));
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNav);
} else {
  initNav();
}

// Nav scroll state
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 60);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Hero video play/pause
const vctrl = document.getElementById('vctrl');
const video = document.querySelector('.hero__video');
let playing = true;
vctrl?.addEventListener('click', () => {
  if (playing) { video.pause(); vctrl.classList.add('is-paused'); vctrl.setAttribute('aria-label','Play video'); }
  else { video.play(); vctrl.classList.remove('is-paused'); vctrl.setAttribute('aria-label','Pause video'); }
  playing = !playing;
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Close the mobile menu with Escape
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const navEl = document.getElementById('nav');
  if (navEl && navEl.classList.contains('is-open')) {
    navEl.classList.remove('is-open');
    document.getElementById('navToggle')?.setAttribute('aria-expanded', 'false');
  }
  if (document.activeElement && document.activeElement.closest('.has-submenu')) document.activeElement.blur();
});

// Autoplaying videos: don't play for reduced-motion users (they keep the poster frame)
if (reduceMotion) {
  document.querySelectorAll('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
}

// Reveal on scroll (skipped entirely for reduced-motion users)
if (!reduceMotion && 'IntersectionObserver' in window) {
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
}, { threshold: 0.15 });
document.querySelectorAll('.card, .stat, .display, .lede, blockquote').forEach(el => {
  // anything already on screen at load stays visible (no fade = faster first paint)
  if (el.getBoundingClientRect().top < window.innerHeight) return;
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity .9s cubic-bezier(.2,.7,.2,1), transform .9s cubic-bezier(.2,.7,.2,1)';
  io.observe(el);
});
const style = document.createElement('style');
style.textContent = `.in{opacity:1!important;transform:none!important}`;
document.head.appendChild(style);
}

// Trigger hover-like state on .svc cards as they enter the viewport
const svcIO = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('svc--active');
      setTimeout(() => e.target.classList.remove('svc--active'), 900);
    }
  });
}, { threshold: 0.4 });
if (!reduceMotion) document.querySelectorAll('.svc').forEach(el => svcIO.observe(el));

// ---------------------------------------------------------------------------
// Colour mode: light or dark, following the browser (the <head> script already set html[data-time])
(function(){
  const root = document.documentElement;
  const THEME_COLOR = { morning: '#ffffff', night: '#0e1016' };
  // favicon follows the colour mode too: [background, letters]
  const ICON_COLORS = { morning: ['#ffffff', '#2222EE'], night: ['#0e1016', '#9aabff'] };
  const iconSvg = (bg, fg) => 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="1.5" y="1.5" width="61" height="61" rx="14" fill="' + bg +
    '" stroke="' + fg + '" stroke-opacity=".35" stroke-width="3"/><text x="32" y="43" text-anchor="middle" font-family="Archivo, Helvetica Neue, Arial, sans-serif" font-weight="800" font-size="29" fill="' + fg + '" letter-spacing="-1">KS</text></svg>');
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function apply(){
    const mode = mq && mq.matches ? 'night' : 'morning';
    root.setAttribute('data-time', mode);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLOR[mode]);
    const icon = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
    if (icon) icon.setAttribute('href', iconSvg(...ICON_COLORS[mode]));
  }
  apply();
  // switch live when the browser / OS theme changes
  if (mq) (mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply));
})();

// ---------------------------------------------------------------------------
// Videos: only download + play while on screen (saves ~9 MB on the Life page)
(function(){
  const vids = document.querySelectorAll('video[data-autoplay]');
  if (!vids.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { vids.forEach(v => { v.controls = true; }); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      else v.pause();
    });
  }, { rootMargin: '200px 0px' });
  vids.forEach(v => io.observe(v));
})();

// ---------------------------------------------------------------------------
// Photos open full screen (Life page polaroids, journey photos). Click/Esc to close.
(function(){
  const imgs = document.querySelectorAll('.life-photo__frame img');
  if (!imgs.length || typeof HTMLDialogElement !== 'function') return;
  const dlg = document.createElement('dialog');
  dlg.className = 'viewer';
  dlg.innerHTML = '<img class="viewer__img" alt=""><p class="viewer__cap"></p><button type="button" class="viewer__close" aria-label="Close photo">×</button>';
  document.body.appendChild(dlg);
  const big = dlg.querySelector('.viewer__img'), cap = dlg.querySelector('.viewer__cap');
  const largest = (img) => {
    const set = img.getAttribute('srcset');
    if (!set) return img.currentSrc || img.src;
    return set.split(',').map(s => s.trim().split(/\s+/)[0]).pop();
  };
  function open(img){
    big.src = largest(img);
    big.alt = img.alt;
    const fc = img.closest('figure')?.querySelector('figcaption');
    // caption = the place's name only: drop the hover-only "domain ↗" and the screen-reader "(opens … in a new tab)"
    let text = '';
    if (fc) {
      const c = fc.cloneNode(true);
      c.querySelectorAll('[aria-hidden="true"]').forEach(n => n.remove());
      text = c.textContent.replace(/\s*\(opens [^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    }
    cap.textContent = text;
    dlg.showModal();
  }
  imgs.forEach(img => {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Open photo: ' + (img.alt || 'photo'));
    img.addEventListener('click', () => open(img));
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); } });
  });
  dlg.addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => { big.removeAttribute('src'); });
})();

// Story timeline dots on phones: tapping a year pops its dot (it stays lit) with a haptic tick. iOS Safari has no vibrate API, but toggling a hidden <input switch> from a tap gives the
// system haptic (iOS 18+); Android uses navigator.vibrate.
(function(){
  const years = [...document.querySelectorAll('.journey .year:not(.year--empty)')];
  if (!years.length || !matchMedia('(hover:none) and (pointer:coarse)').matches) return;

  let tick = () => {};
  if (navigator.vibrate) {
    tick = () => navigator.vibrate(10);
  } else {
    const label = document.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText = 'position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;left:-9px;top:0';
    const sw = document.createElement('input');
    sw.type = 'checkbox'; sw.setAttribute('switch', ''); sw.tabIndex = -1;
    label.appendChild(sw);
    document.body.appendChild(label);
    tick = () => label.click();
  }

  let current = null;
  years.forEach(y => y.addEventListener('click', e => {
    if (e.target.closest('a, button')) return;
    tick();
    current?.classList.remove('is-current');
    y.classList.add('is-current'); current = y;
    y.classList.remove('is-tapped'); void y.offsetWidth; y.classList.add('is-tapped');
  }));
  years.forEach(y => y.addEventListener('animationend', () => y.classList.remove('is-tapped')));

})();

// story: the 2027 surprise box opens to reveal what's next
document.querySelectorAll('.surprise').forEach(box => box.addEventListener('click', () => {
  const reveal = document.getElementById(box.getAttribute('aria-controls'));
  box.hidden = true; reveal.hidden = false; reveal.focus({ preventScroll: true });
}));

// ---------------------------------------------------------------------------
// Photo strips: calm auto-drift + grab / swipe with momentum + tap to enlarge
// ---------------------------------------------------------------------------
(function(){
  const strips = document.querySelectorAll('.photo-marquee');
  if (!strips.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RESUME_AFTER = 1800;   // ms of stillness before the drift returns
  const FRICTION = 3.2;        // momentum decay (per second, exponential)
  const DRAG_THRESHOLD = 6;    // px before a press becomes a drag

  strips.forEach(initStrip);

  function initStrip(strip){
    const track = strip.querySelector('.photo-marquee__track');
    if (!track) return;

    // Read the designer-set speed from the CSS animation before we take over
    const cs = getComputedStyle(track);
    const durationS = parseFloat(cs.animationDuration) || 45;
    strip.classList.add('is-interactive');
    strip.setAttribute('tabindex', '0');
    strip.setAttribute('aria-roledescription', 'carousel');
    strip.title = 'Drag to browse, click a photo to enlarge';
    track.querySelectorAll('img').forEach(img => { img.draggable = false; });

    let half = 0, autoSpeed = 0;           // px of one loop, px/s drift
    const measure = () => {
      half = track.scrollWidth / 2;
      autoSpeed = half / durationS;
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    track.querySelectorAll('img').forEach(img => { if (!img.complete) img.addEventListener('load', measure, { once: true }); });

    let x = 0;               // current offset (px, negative = moved left)
    let throwV = 0;          // momentum velocity (px/s)
    let drift = reduce ? 0 : 1, driftTarget = drift;
    let hovering = false, dragging = false, visible = true;
    let lastInteract = 0;
    let pointerId = null, startX = 0, startY = 0, lastX = 0, lastT = 0, moved = false, decided = false;
    let suppressClick = false;

    const wrap = () => {
      if (!half) return;
      while (x <= -half) x += half;
      while (x > 0) x -= half;
    };
    const render = () => { track.style.transform = 'translate3d(' + x + 'px,0,0)'; };

    let prev = performance.now();
    function frame(now){
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (visible && !document.hidden){
        if (!dragging){
          const idle = now - lastInteract > RESUME_AFTER;
          driftTarget = (reduce || hovering || !idle) ? 0 : 1;
          // ease drift in/out so it glides rather than snaps
          drift += (driftTarget - drift) * Math.min(1, dt * (driftTarget ? 1.2 : 4));
          throwV *= Math.exp(-FRICTION * dt);
          if (Math.abs(throwV) < 2) throwV = 0;
          x += (-autoSpeed * drift + throwV) * dt;
          wrap();
          render();
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    if ('IntersectionObserver' in window){
      new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(strip);
    }

    // Hover (mouse only) gently pauses
    strip.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hovering = true; });
    strip.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hovering = false; });

    // Grab / swipe
    strip.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      pointerId = e.pointerId;
      startX = lastX = e.clientX; startY = e.clientY;
      lastT = performance.now();
      moved = false; decided = false;
      throwV = 0;
    });
    strip.addEventListener('pointermove', e => {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (!decided){
        if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
        decided = true;
        // Vertical intent on touch: let the page scroll
        if (Math.abs(dy) > Math.abs(dx) && e.pointerType !== 'mouse'){ pointerId = null; return; }
        moved = true; dragging = true;
        strip.classList.add('is-dragging');
        try { strip.setPointerCapture(e.pointerId); } catch(_){}
      }
      if (!dragging) return;
      const now = performance.now();
      const step = e.clientX - lastX;
      const dts = Math.max(1, now - lastT) / 1000;
      // smoothed release velocity
      throwV = throwV * 0.6 + (step / dts) * 0.4;
      x += step; wrap(); render();
      lastX = e.clientX; lastT = now;
      lastInteract = now;
      drift = 0;
    });
    const end = e => {
      if (e.pointerId !== pointerId) return;
      pointerId = null;
      if (dragging){
        dragging = false;
        strip.classList.remove('is-dragging');
        // If the finger rested before lifting, don't fling
        if (performance.now() - lastT > 90) throwV = 0;
        throwV = Math.max(-4000, Math.min(4000, throwV));
        lastInteract = performance.now();
        suppressClick = true;
        setTimeout(() => { suppressClick = false; }, 0);
      }
    };
    strip.addEventListener('pointerup', end);
    strip.addEventListener('pointercancel', end);

    // Keyboard: arrows nudge one photo
    strip.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const w = (track.querySelector('.life-photo') || {}).offsetWidth || 300;
      throwV = (e.key === 'ArrowLeft' ? 1 : -1) * w * FRICTION;
      lastInteract = performance.now();
      drift = 0;
    });

    // Tap / click to enlarge
    strip.addEventListener('click', e => {
      if (suppressClick || moved){ e.preventDefault(); moved = false; return; }
      const fig = e.target.closest('.life-photo');
      if (!fig) return;
      const imgs = uniqueImages(track);
      const img = fig.querySelector('img');
      const i = Math.max(0, imgs.findIndex(o => o.key === keyOf(img)));
      lastInteract = performance.now() + 1e9; // stay still while open
      openLightbox(imgs, i, strip.getAttribute('aria-label') || '', () => { lastInteract = performance.now(); });
    });
  }

  function keyOf(img){ return img.getAttribute('src'); }
  function bestSrc(img){
    const ss = img.getAttribute('srcset');
    if (!ss) return img.currentSrc || img.src;
    let best = null, bw = 0;
    ss.split(',').forEach(p => {
      const [u, w] = p.trim().split(/\s+/);
      const n = parseInt(w, 10) || 0;
      if (n >= bw){ bw = n; best = u; }
    });
    return best || img.src;
  }
  function uniqueImages(track){
    const seen = new Set(), out = [];
    track.querySelectorAll('.life-photo img').forEach(img => {
      const k = keyOf(img);
      if (seen.has(k)) return;
      seen.add(k);
      out.push({ key: k, src: bestSrc(img), alt: img.alt || '' });
    });
    return out;
  }

  // ---- Lightbox ----
  let lb = null;
  function openLightbox(items, index, label, onClose){
    if (!lb) lb = buildLightbox();
    const { root, img, cap, count } = lb.els;
    let i = index;
    const show = () => {
      const it = items[i];
      root.classList.add('is-swapping');
      const pre = new Image();
      pre.onload = pre.onerror = () => {
        img.src = it.src; img.alt = it.alt;
        root.classList.remove('is-swapping');
      };
      pre.src = it.src;
      cap.textContent = it.alt;
      count.textContent = (i + 1) + ' / ' + items.length;
    };
    const go = d => { i = (i + d + items.length) % items.length; show(); };
    const close = () => {
      root.classList.remove('is-open');
      document.documentElement.classList.remove('lb-lock');
      document.removeEventListener('keydown', onKey);
      setTimeout(() => { root.hidden = true; }, 250);
      if (lastFocus) lastFocus.focus({ preventScroll: true });
      onClose && onClose();
    };
    const onKey = e => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    const lastFocus = document.activeElement;
    lb.handlers = { go, close };
    root.setAttribute('aria-label', label ? label + ' — enlarged photo' : 'Enlarged photo');
    root.hidden = false;
    show();
    requestAnimationFrame(() => root.classList.add('is-open'));
    document.documentElement.classList.add('lb-lock');
    document.addEventListener('keydown', onKey);
    lb.els.closeBtn.focus({ preventScroll: true });
  }
  function buildLightbox(){
    const root = document.createElement('div');
    root.className = 'lightbox';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.innerHTML =
      '<button class="lightbox__close" type="button" aria-label="Close">&times;</button>' +
      '<button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Previous photo">&#8249;</button>' +
      '<figure class="lightbox__figure"><img class="lightbox__img" alt=""><figcaption class="lightbox__cap"><span class="lightbox__text"></span><span class="lightbox__count"></span></figcaption></figure>' +
      '<button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Next photo">&#8250;</button>';
    document.body.appendChild(root);
    const els = {
      root,
      img: root.querySelector('.lightbox__img'),
      cap: root.querySelector('.lightbox__text'),
      count: root.querySelector('.lightbox__count'),
      closeBtn: root.querySelector('.lightbox__close')
    };
    const api = { els, handlers: null };
    els.closeBtn.addEventListener('click', () => api.handlers.close());
    root.querySelector('.lightbox__nav--prev').addEventListener('click', e => { e.stopPropagation(); api.handlers.go(-1); });
    root.querySelector('.lightbox__nav--next').addEventListener('click', e => { e.stopPropagation(); api.handlers.go(1); });
    root.addEventListener('click', e => { if (e.target === root) api.handlers.close(); });
    // swipe left/right to browse, down to close
    let sx = 0, sy = 0, tracking = false;
    root.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; tracking = true; sx = e.clientX; sy = e.clientY; });
    root.addEventListener('pointerup', e => {
      if (!tracking) return; tracking = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) api.handlers.go(dx < 0 ? 1 : -1);
      else if (dy > 80) api.handlers.close();
    });
    return api;
  }
})();

// ---------------------------------------------------------------------------
// Documentary: lightweight YouTube facade (loads the player only on tap)
// ---------------------------------------------------------------------------
(function(){
  document.querySelectorAll('.docu__play--yt[data-yt]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.yt;
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
      iframe.title = btn.getAttribute('aria-label') || 'YouTube video';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      btn.replaceWith(iframe);
      iframe.closest('.docu')?.classList.add('is-playing');
    }, { once: true });
  });
  // Fill in the YouTube title (no API key needed); keep the fallback if it fails
  document.querySelectorAll('[data-yt-title]').forEach(cap => {
    const id = cap.dataset.ytTitle;
    fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id))
      .then(r => r.json())
      .then(d => {
        if (!d || !d.title) return;
        const a = cap.querySelector('a');
        if (a) a.textContent = d.title;
        const b = document.querySelector('.docu__play--yt[data-yt="' + id + '"]');
        if (b) b.setAttribute('aria-label', 'Play “' + d.title + '” on YouTube');
      })
      .catch(() => {});
  });
})();

// Home: career scrubber - drag through time (2008 -> 2025), the page follows; scrolling moves the pill
(function(){
  const main = document.querySelector('.work-min');
  const first = document.getElementById('astratech');
  if (!main || !first) return;
  const roles = [...main.querySelectorAll('.role')].filter(r => r.querySelector('.role__year'));
  if (roles.length < 2) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const navEl = document.getElementById('nav');
  const navH = () => navEl ? navEl.offsetHeight : 0;

  const info = roles.map((r, page) => {
    const year = parseInt(r.querySelector('.role__year').textContent, 10);
    const co = r.querySelector('.role__co a');
    const name = co ? (co.getAttribute('aria-label') || co.textContent).split(',')[0].trim() : '';
    return { r, page, year, name, edu: r.classList.contains('role--edu') };
  });
  const lo = Math.min(...info.map(s => s.year)), hi = Math.max(...info.map(s => s.year));
  // time order, oldest first; same year: study before work
  const stops = info.slice().sort((a, b) => a.year - b.year || (b.edu - a.edu));
  stops.forEach(s => { s.p = (s.year - lo) / (hi - lo); });

  const box = document.createElement('div');
  box.className = 'scrub';
  box.innerHTML =
    '<div class="scrub__track"><span class="scrub__fill" aria-hidden="true"></span>' +
    stops.map(s => '<span class="scrub__stop' + (s.edu ? '' : ' scrub__stop--work') + '" style="left:' + (s.p * 100) + '%" aria-hidden="true"></span>').join('') +
    '<div class="scrub__pill" tabindex="0" role="slider" aria-label="Move through the years" aria-valuemin="' + lo + '" aria-valuemax="' + hi + '">' +
    '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '<span class="scrub__year"></span>' +
    '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '<span class="scrub__name" aria-hidden="true"></span></div></div>' +
    '<p class="scrub__ends" aria-hidden="true"><span>' + lo + ' · first diploma</span><span>' + hi + ' · now</span></p>';
  main.querySelector('.roles').before(box);

  const track = box.querySelector('.scrub__track');
  const pill = box.querySelector('.scrub__pill');
  const yearEl = box.querySelector('.scrub__year');
  const nameEl = box.querySelector('.scrub__name');
  const stopEls = [...box.querySelectorAll('.scrub__stop')];
  const setNav = () => document.documentElement.style.setProperty('--nav-h', navH() + 'px');
  setNav(); window.addEventListener('resize', setNav);

  let current = -1;
  const show = (k, p) => {
    box.style.setProperty('--p', p == null ? stops[k].p : p);
    if (k === current) return;
    current = k;
    const s = stops[k];
    yearEl.textContent = s.year;
    nameEl.textContent = s.name;
    nameEl.classList.remove('is-new'); void nameEl.offsetWidth; nameEl.classList.add('is-new');
    pill.setAttribute('aria-valuenow', s.year);
    pill.setAttribute('aria-valuetext', s.year + ', ' + s.name);
    stopEls.forEach((el, i) => { el.classList.toggle('is-past', i < k); el.classList.toggle('is-on', i === k); });
    roles.forEach(r => r.classList.toggle('is-current', r === s.r));
  };

  let lockUntil = 0;
  const go = k => {
    show(k);
    lockUntil = Date.now() + 900;
    const y = stops[k].r.getBoundingClientRect().top + window.scrollY - navH() - box.offsetHeight - 12;
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
  };
  const nearest = p => { let b = 0; stops.forEach((s, i) => { if (Math.abs(s.p - p) < Math.abs(stops[b].p - p)) b = i; }); return b; };
  const pAt = x => { const t = track.getBoundingClientRect(); return Math.min(1, Math.max(0, (x - t.left) / t.width)); };

  // drag anywhere on the track; the pill follows the finger, the page jumps as each year is crossed
  let dragging = false;
  track.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault();
    dragging = true;
    box.classList.add('is-dragging');
    track.setPointerCapture(e.pointerId);
    pill.focus({ preventScroll: true });
    const p = pAt(e.clientX), k = nearest(p);
    if (k !== current) go(k);
    show(k, p);
  });
  track.addEventListener('pointermove', e => {
    if (!dragging) return;
    const p = pAt(e.clientX), k = nearest(p);
    if (k !== current) go(k);
    show(k, p);
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    box.classList.remove('is-dragging');
    show(current);
  };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);

  pill.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1 }[e.key];
    let k = step ? current + step : e.key === 'Home' ? 0 : e.key === 'End' ? stops.length - 1 : null;
    if (k === null) return;
    e.preventDefault();
    go(Math.min(Math.max(k, 0), stops.length - 1));
  });

  // follow the page: the role at the reading line decides the year
  const sync = () => {
    box.classList.toggle('is-stuck', box.getBoundingClientRect().top <= navH() + 1);
    if (dragging || Date.now() < lockUntil) return;
    const line = navH() + box.offsetHeight + window.innerHeight * .2;
    let at = roles[0];
    roles.forEach(r => { if (r.getBoundingClientRect().top <= line) at = r; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      const cur = current >= 0 ? stops[current].r : null, t = cur ? cur.getBoundingClientRect().top : -1;
      at = cur && t >= 0 && t < window.innerHeight && roles.indexOf(cur) > roles.indexOf(at) ? cur : roles[roles.length - 1];
    }
    show(stops.findIndex(s => s.r === at));
  };
  window.addEventListener('scroll', sync, { passive: true });
  box.classList.add('is-dragging');
  sync();
  requestAnimationFrame(() => requestAnimationFrame(() => box.classList.remove('is-dragging')));
})();
