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
// Colour mode: light or dark. A sun/moon switch in the header's right corner lets the visitor pick;
// the pick is remembered. With no pick, the site follows the browser (the <head> script already set html[data-time])
(function(){
  const root = document.documentElement;
  const KEY = 'kds-mode';
  const THEME_COLOR = { morning: '#ffffff', night: '#0e1016' };
  // favicon follows the colour mode too: [background, letters]
  const ICON_COLORS = { morning: ['#ffffff', '#0a3fd6'], night: ['#0e1016', '#6e8fff'] };
  const iconSvg = (bg, fg) => 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="1.5" y="1.5" width="61" height="61" rx="14" fill="' + bg +
    '" stroke="' + fg + '" stroke-opacity=".35" stroke-width="3"/><g transform="translate(4 16) scale(.6667)" fill="' + fg + '"><path d="M0 0H20L6 24L20 48H0Z"/><path d="M26 0H28A24 24 0 0 1 28 48H26Z"/><path d="M72 0A12 12 0 0 0 72 24Z"/><path d="M72 24A12 12 0 0 1 72 48Z"/></g></svg>');
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const saved = () => { try { const m = localStorage.getItem(KEY); return m === 'night' || m === 'morning' ? m : null; } catch (e) { return null; } };
  let btn = null;
  function apply(){
    const mode = saved() || (mq && mq.matches ? 'night' : 'morning');
    root.setAttribute('data-time', mode);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLOR[mode]);
    const icon = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
    if (icon) icon.setAttribute('href', iconSvg(...ICON_COLORS[mode]));
    // one button: it shows where a click takes you - the moon in light mode, the sun in dark mode
    if (btn) {
      const next = mode === 'night' ? 'morning' : 'night';
      btn.dataset.next = next;
      btn.innerHTML = next === 'night' ? MOON : SUN;
      const label = next === 'night' ? 'Switch to dark mode' : 'Switch to light mode';
      btn.setAttribute('aria-label', label); btn.title = label;
    }
  }
  // the switch: one round button with a sun or a moon
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"/></svg>';
  btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'mode-switch';
  // it lives in the header's right corner, after the menu (a page without the header gets it in the bottom-right corner)
  (document.getElementById('nav') || document.body).appendChild(btn);
  btn.addEventListener('click', () => {
    try { localStorage.setItem(KEY, btn.dataset.next); } catch (e) {}
    apply();
  });
  apply();
  // with no pick, switch live when the browser / OS theme changes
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
  // Phones: a photo inside a link (book covers, garden path) shows the photo, not the site; the caption below still links out
  const phone = window.matchMedia('(hover:none), (max-width:760px)');
  imgs.forEach(img => {
    img.closest('.book-link')?.addEventListener('click', e => {
      if (!phone.matches) return;
      e.preventDefault();
      if (e.target !== img) open(img); // tap on the white frame; the photo's own click opens itself
    });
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
  function openLightbox(items, index, label, onClose, variant){
    if (!lb) lb = buildLightbox();
    const { root, img, cap, count } = lb.els;
    root.classList.toggle('lightbox--phone', variant === 'phone');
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

  // Phone peek beside each role: click it to see the app's screens full size
  document.querySelectorAll('.peek').forEach(peek => {
    const role = peek.closest('.role');
    const name = (role && role.querySelector('.app__name') || {}).textContent || 'App';
    const shots = Array.from(peek.querySelectorAll('.peek__screen img'));
    const items = shots.map((img, n) => ({ key: img.getAttribute('src'), src: img.dataset.full || img.currentSrc || img.src, alt: name + ' screen ' + (n + 1) }));
    peek.setAttribute('role', 'button');
    peek.setAttribute('tabindex', '0');
    peek.setAttribute('aria-label', 'Enlarge ' + name + ' screens');
    peek.removeAttribute('aria-hidden');
    if (shots[0]) shots[0].classList.add('is-on');
    const open = () => {
      // start on whichever screen is showing right now
      let start = shots.findIndex(img => img.classList.contains('is-on'));
      openLightbox(items, Math.max(0, start), name, null, 'phone');
    };
    peek.addEventListener('click', open);
    peek.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });

  // Scrolling: the one role crossing a line 40% down the screen raises its phone too
  const peekRoles = Array.from(document.querySelectorAll('.peek')).map(p => p.closest('.role')).filter(Boolean);
  if (peekRoles.length){
    let ticking = false, hovered = null;
    // only ever one phone: the role under the mouse wins, else the one crossing the line
    const update = () => {
      ticking = false;
      const line = window.innerHeight * 0.4;
      const active = hovered || peekRoles.find(r => {
        const b = r.getBoundingClientRect();
        return b.top <= line && b.bottom > line;
      });
      peekRoles.forEach(r => r.classList.toggle('is-inview', r === active));
    };
    peekRoles.forEach(r => {
      r.addEventListener('mouseenter', () => { hovered = r; update(); });
      r.addEventListener('mouseleave', () => { if (hovered === r) hovered = null; update(); });
    });
    const queue = () => { if (!ticking){ ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
    // the raised phone steps through all of its app's screens, one every 2.5s
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    setInterval(() => {
      if (still.matches || document.hidden) return;
      const role = peekRoles.find(r => r.classList.contains('is-inview'));
      if (!role) return;
      const shots = Array.from(role.querySelectorAll('.peek__screen img'));
      if (shots.length < 2) return;
      const i = shots.findIndex(img => img.classList.contains('is-on'));
      shots.forEach(img => img.classList.remove('is-on'));
      shots[(i + 1) % shots.length].classList.add('is-on');
    }, 2500);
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

// AI Agents "take a closer look": one project open at a time, arrows step through.
// The pill grows into its card, the site slides in (up for next, down for previous) and the glow and card take the project's colour.
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canVT = !reduce && typeof document.startViewTransition === 'function';
  document.querySelectorAll('[data-look]').forEach(look => {
    const items = [...look.querySelectorAll('.look__item')];
    const shots = [...look.querySelectorAll('.look__shot')];
    const prev = look.querySelector('[data-look-prev]');
    const next = look.querySelector('[data-look-next]');
    const stage = look.querySelector('.look__stage');
    const url = look.querySelector('.look__url');
    const close = look.querySelector('[data-look-close]');
    if (canVT) look.classList.add('look--vt');
    // nothing is open until a pill is clicked; the window shows the AI story meanwhile
    const idleUrl = url.textContent;
    const idleGlow = look.style.getPropertyValue('--look-glow');
    let cur = items.findIndex(li => li.classList.contains('is-open'));
    let shown = cur;
    let leaveTimer;
    const apply = (i, from) => {
      const s = i;
      items.forEach((li, k) => {
        li.classList.toggle('is-open', k === i);
        li.querySelector('.look__pill').setAttribute('aria-expanded', String(k === i));
      });
      shots.forEach(s => s.classList.remove('is-leaving'));
      // closing (s < 0) swaps straight to the blank story page - no slide
      if (s < 0) delete stage.dataset.dir;
      else if (from !== undefined && from < 0) stage.dataset.dir = 'next';
      if (s >= 0 && from !== undefined && from >= 0 && from !== s) {
        stage.dataset.dir = s > from ? 'next' : 'prev';
        shots[from].classList.add('is-leaving');
        clearTimeout(leaveTimer);
        leaveTimer = setTimeout(() => shots[from].classList.remove('is-leaving'), 750);
      }
      shots.forEach((el, k) => el.classList.toggle('is-active', k === s));
      shown = s;
      look.classList.toggle('look--idle', s < 0);
      look.style.setProperty('--look-glow', s < 0 ? idleGlow : shots[s].dataset.glow);
      url.textContent = s < 0 ? idleUrl : shots[s].dataset.domain;
      prev.disabled = i <= 0;
      next.disabled = i === items.length - 1;
      if (close) close.disabled = i < 0;
    };
    const open = (i, focus) => {
      if (i === cur) return;
      const from = shown;
      cur = i;
      const done = () => { if (focus && items[i]) items[i].querySelector('.look__card a')?.focus({ preventScroll: true }); };
      if (!canVT) { apply(i, from); done(); return; }
      items.forEach((li, k) => { li.style.viewTransitionName = 'look-li-' + k; li.style.viewTransitionClass = 'look-li'; });
      const vt = document.startViewTransition(() => apply(i, from));
      vt.finished.finally(() => { items.forEach(li => { li.style.viewTransitionName = ''; li.style.viewTransitionClass = ''; }); done(); });
    };
    items.forEach((li, i) => li.querySelector('.look__pill').addEventListener('click', () => open(i, true)));
    prev.addEventListener('click', () => cur > 0 && open(cur - 1));
    next.addEventListener('click', () => cur < items.length - 1 && open(cur + 1));
    // close folds the open project back into its pill and brings back the AI story
    if (close) close.addEventListener('click', () => cur >= 0 && open(-1));
    apply(cur);
  });
})();


// Fish shared by the home intro swim and the side-space schools below it
// resolve the theme's muted / paper / accent colours to plain values the canvas can use
function fishColours(host) {
  const probe = document.createElement('span'); host.appendChild(probe);
  const col = v => { probe.style.color = v; return getComputedStyle(probe).color; };
  const c = { ink: col('var(--muted)'), accent: col('var(--accent)'), paper: col('var(--paper)') };
  probe.remove(); return c;
}
// the fish swim in fixed steps, 60 a second, so they go at the same speed on every screen (60 Hz, 120 Hz, battery
// saver). tick(now) runs the steps that are due and returns how far it is into the next one (0-1), so faster screens
// can draw the fish in between. After a pause it carries on from where it was instead of catching up.
function swimClock(step) {
  const STEP = 1000 / 60, MOST = 100;
  let last = 0, due = 0;
  return {
    reset() { last = 0; },
    tick(now) {
      if (last) due += Math.min(MOST, Math.max(0, now - last));
      last = now;
      while (due >= STEP) { step(); due -= STEP; }
      return due / STEP;
    }
  };
}
// one tiny outlined fish, nose along its heading; the lead fish is drawn in the accent
// k: how far between its last two steps to draw it (1 = where it is now); floor: the lowest it may be drawn
function drawFish(ctx, f, c, k = 1, floor = Infinity) {
  const ang = Math.atan2(f.vy, f.vx), s = 4.2 * f.size;
  const flick = Math.sin(f.pt + (f.tail - f.pt) * k) * 0.35;
  ctx.save(); ctx.translate(f.px + (f.x - f.px) * k, Math.min(floor, f.py + (f.y - f.py) * k)); ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(s * 1.6, 0);                                   // nose
  ctx.quadraticCurveTo(s * 0.6, -s * 0.9, -s * 0.9, 0);     // back
  ctx.quadraticCurveTo(s * 0.6, s * 0.9, s * 1.6, 0);       // belly
  ctx.moveTo(-s * 0.9, 0);                                  // tail fin
  ctx.lineTo(-s * 1.9, -s * (0.75 - flick));
  ctx.lineTo(-s * 1.7, 0);
  ctx.lineTo(-s * 1.9, s * (0.75 + flick));
  ctx.closePath();
  ctx.fillStyle = c.paper; ctx.fill();
  ctx.strokeStyle = f.lead ? c.accent : c.ink; ctx.lineWidth = f.lead ? 1.3 : 0.9;
  ctx.globalAlpha = f.lead ? 1 : 0.7; ctx.stroke(); ctx.globalAlpha = 1;
  ctx.restore();
}
// run cb whenever the light / dark mode switches (the mode lives on <html data-time>)
function onThemeChange(cb) {
  new MutationObserver(cb).observe(document.documentElement, { attributes: true, attributeFilter: ['data-time'] });
}

// Home intro swim (Sakana-style): a few schools of tiny outlined fish that flock - they keep apart, line up
// with their neighbours and drift together - and turn away from the cursor. One fish is drawn in the accent.
// Animates only while on screen; reduced motion draws one still frame.
(function () {
  const canvas = document.querySelector('.swim__canvas');
  if (!canvas) return;
  const area = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, fish = [], raf = 0, visible = true;
  const mouse = { x: -9999, y: -9999 };
  let c = fishColours(area);

  // the intro fills the screen below the header, so measure the header
  const nav = document.getElementById('nav');
  const setNav = () => nav && document.documentElement.style.setProperty('--nav-h', nav.getBoundingClientRect().height + 'px');
  setNav();
  const MAX = 1.6, MIN = 0.7, VIEW = 46, SEP = 14;
  let box = null;   // the title and intro: schools swim around it, not under it
  function resize() {
    const r = area.getBoundingClientRect();
    const inner = area.querySelector('.swim__inner');
    if (inner) { const q = inner.getBoundingClientRect(); box = { l: q.left - r.left - 24, r: q.right - r.left + 24, t: q.top - r.top - 18, b: q.bottom - r.top + 18 }; }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const schools = w < 700 ? 2 : 4, per = w < 700 ? 34 : 46;
    fish = [];
    for (let s = 0; s < schools; s++) {
      const cx = Math.random() * w, cy = Math.random() * h, a = Math.random() * 6.28;
      for (let i = 0; i < per; i++) fish.push({
        x: cx + (Math.random() - 0.5) * 80, y: cy + (Math.random() - 0.5) * 60,
        vx: Math.cos(a) + (Math.random() - 0.5) * 0.3, vy: Math.sin(a) + (Math.random() - 0.5) * 0.3,
        size: 0.85 + Math.random() * 0.35, tail: Math.random() * 6.28, lead: false
      });
    }
    fish[0].lead = true;
  }
  function step() {
    // a coarse grid so each fish only looks at nearby fish
    const cell = VIEW, cols = Math.ceil(w / cell) + 1, grid = new Map();
    for (const f of fish) { const k = ((f.y / cell) | 0) * cols + ((f.x / cell) | 0); (grid.get(k) || grid.set(k, []).get(k)).push(f); }
    for (const f of fish) {
      f.px = f.x; f.py = f.y; f.pt = f.tail;
      let ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, n = 0;
      const gx = (f.x / cell) | 0, gy = (f.y / cell) | 0;
      for (let y = gy - 1; y <= gy + 1; y++) for (let x = gx - 1; x <= gx + 1; x++) {
        const list = grid.get(y * cols + x); if (!list) continue;
        for (const o of list) {
          if (o === f) continue;
          const dx = o.x - f.x, dy = o.y - f.y, d2 = dx * dx + dy * dy;
          if (d2 > VIEW * VIEW) continue;
          ax += o.vx; ay += o.vy; cx += o.x; cy += o.y; n++;
          if (d2 < SEP * SEP) { const d = Math.sqrt(d2) || 1; sx -= dx / d / d; sy -= dy / d / d; }
        }
      }
      if (n) {
        f.vx += (ax / n - f.vx) * 0.05 + (cx / n - f.x) * 0.0012 + sx * 1.4;
        f.vy += (ay / n - f.vy) * 0.05 + (cy / n - f.y) * 0.0012 + sy * 1.4;
      }
      // gentle wander and a soft push back from the edges
      const wa = Math.sin(performance.now() * 0.0004 + f.tail) * 0.02;
      f.vx += -f.vy * wa; f.vy += f.vx * wa;
      const m = 60;
      if (f.x < m) f.vx += 0.04; if (f.x > w - m) f.vx -= 0.04;
      if (f.y < m) f.vy += 0.04; if (f.y > h - m) f.vy -= 0.04;
      if (box && f.x > box.l && f.x < box.r && f.y > box.t && f.y < box.b) {
        const mx = (box.l + box.r) / 2, my = (box.t + box.b) / 2;
        f.vx += (f.x - mx) / (box.r - box.l) * 0.5; f.vy += (f.y - my) / (box.b - box.t) * 0.9;
      }
      const dx = f.x - mouse.x, dy = f.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 110 * 110) { const d = Math.sqrt(d2) || 1; f.vx += dx / d * 0.35; f.vy += dy / d * 0.35; }
      const sp = Math.hypot(f.vx, f.vy) || 1, cl = Math.min(MAX, Math.max(MIN, sp));
      f.vx = f.vx / sp * cl; f.vy = f.vy / sp * cl;
      f.x += f.vx; f.y += f.vy;
      f.tail += 0.18 + sp * 0.08;
    }
  }
  function draw(k) {
    ctx.clearRect(0, 0, w, h);
    for (const f of fish) drawFish(ctx, f, c, k);
  }
  const clock = swimClock(step);
  function loop(now) { draw(clock.tick(now)); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; }
  function start() { if (!raf && !still) { clock.reset(); raf = requestAnimationFrame(loop); } }
  function settle() { for (let i = 0; i < 200; i++) step(); draw(1); }

  resize(); settle();
  if (!still) start();
  onThemeChange(() => { c = fishColours(area); if (still) draw(1); });
  let rt; window.addEventListener('resize', () => { setNav(); clearTimeout(rt); rt = setTimeout(() => { resize(); settle(); }, 150); });
  area.addEventListener('pointermove', e => { const r = area.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  area.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(area);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) start(); });
})();

// Side-space fish: once the intro has scrolled away, a small school keeps swimming in the empty space on each
// side of the content - never over it - and scrolling nudges them along with the reader. No lanes (narrow
// windows, phones): no fish. The lead fish swims on the right. Paused while hidden; reduced motion draws one still frame.
(function () {
  const intro = document.querySelector('.swim');
  const main = document.getElementById('main');
  if (!intro || !main) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.className = 'swim-trail'; canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let c = fishColours(document.body);

  const MAX = 1.3, MIN = 0.5, VIEW = 46, SEP = 14, PAD = 20, MIN_GUTTER = 70, EDGE = 12, PER = 10;
  let w = 0, h = 0, top = 0, lanes = [], fish = [], raf = 0, on = false, lastY = window.scrollY;
  const mouse = { x: -9999, y: -9999 };

  // a lane is the free space between the window edge and the content column, if it is wide enough
  function measure() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const nav = document.getElementById('nav');
    top = nav ? nav.getBoundingClientRect().height : 0;
    const r = (main.querySelector('.roles') || main).getBoundingClientRect();
    lanes = [];
    if (r.left - PAD - EDGE >= MIN_GUTTER) lanes.push({ l: EDGE, r: r.left - PAD });
    if (w - r.right - PAD - EDGE >= MIN_GUTTER) lanes.push({ l: r.right + PAD, r: w - EDGE });
  }
  function seed() {
    fish = [];
    lanes.forEach((lane, li) => {
      const cx = (lane.l + lane.r) / 2, cy = top + Math.random() * (h - top);
      const a = Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2;
      for (let i = 0; i < PER; i++) fish.push({
        lane, x: cx + (Math.random() - 0.5) * 40, y: cy + (Math.random() - 0.5) * 60,
        vx: Math.cos(a) * 0.8 + (Math.random() - 0.5) * 0.3, vy: Math.sin(a) * 0.8 + (Math.random() - 0.5) * 0.3,
        size: 0.85 + Math.random() * 0.35, tail: Math.random() * 6.28, lead: li === lanes.length - 1 && i === 0
      });
    });
  }
  // the floor is the window bottom or the top of what follows the content (the About link, then the footer),
  // whichever is higher: fish never swim over them
  function floorNow() {
    const foot = document.querySelector('.about-more') || document.querySelector('.foot');
    return Math.min(h, foot ? foot.getBoundingClientRect().top - 12 : h);
  }
  function step() {
    const y = window.scrollY, dy = Math.max(-40, Math.min(40, y - lastY)); lastY = y;
    const floor = floorNow();
    for (const f of fish) {
      f.px = f.x; f.py = f.y; f.pt = f.tail;
      let ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, n = 0;
      for (const o of fish) {
        if (o === f || o.lane !== f.lane) continue;
        const ddx = o.x - f.x, ddy = o.y - f.y, d2 = ddx * ddx + ddy * ddy;
        if (d2 > VIEW * VIEW) continue;
        ax += o.vx; ay += o.vy; cx += o.x; cy += o.y; n++;
        if (d2 < SEP * SEP) { const d = Math.sqrt(d2) || 1; sx -= ddx / d / d; sy -= ddy / d / d; }
      }
      if (n) {
        f.vx += (ax / n - f.vx) * 0.05 + (cx / n - f.x) * 0.0015 + sx * 1.4;
        f.vy += (ay / n - f.vy) * 0.05 + (cy / n - f.y) * 0.0015 + sy * 1.4;
      }
      const wa = Math.sin(performance.now() * 0.0004 + f.tail) * 0.02;
      f.vx += -f.vy * wa; f.vy += f.vx * wa;
      f.vy += dy * 0.012;                                   // scrolling carries them along with the reader
      const L = f.lane, m = 26;                             // soft walls keep each school in its lane
      if (f.x < L.l + m) f.vx += 0.08; if (f.x > L.r - m) f.vx -= 0.08;
      if (f.y < top + 50) f.vy += 0.05; if (f.y > floor - 50) f.vy -= 0.05;
      const mdx = f.x - mouse.x, mdy = f.y - mouse.y, md2 = mdx * mdx + mdy * mdy;
      if (md2 < 90 * 90) { const d = Math.sqrt(md2) || 1; f.vx += mdx / d * 0.3; f.vy += mdy / d * 0.3; }
      const sp = Math.hypot(f.vx, f.vy) || 1, cl = Math.min(MAX + Math.abs(dy) * 0.05, Math.max(MIN, sp));
      f.vx = f.vx / sp * cl; f.vy = f.vy / sp * cl;
      f.x = Math.max(L.l, Math.min(L.r, f.x + f.vx));
      f.y = Math.max(top, Math.min(Math.max(top, floor), f.y + f.vy));
      f.tail += 0.18 + sp * 0.08;
    }
  }
  function draw(k) {
    const floor = Math.max(top, floorNow());
    ctx.clearRect(0, 0, w, h);
    for (const f of fish) drawFish(ctx, f, c, k, floor);
  }
  const clock = swimClock(step);
  function loop(now) { draw(clock.tick(now)); raf = on && !document.hidden ? requestAnimationFrame(loop) : 0; }
  function update() {
    on = lanes.length > 0 && intro.getBoundingClientRect().bottom < 0;
    canvas.classList.toggle('is-on', on);
    if (!on) { cancelAnimationFrame(raf); raf = 0; return; }
    if (still) { step(); draw(1); } else if (!raf) { clock.reset(); raf = requestAnimationFrame(loop); }
  }
  // re-seed only when the lanes really moved (a resize), not when the page just got taller (images loading)
  function refit() {
    const before = JSON.stringify(lanes); measure();
    if (JSON.stringify(lanes) !== before || !fish.length) { seed(); for (let i = 0; i < 120; i++) step(); }
    else for (const f of fish) f.lane = lanes.find(l => l.l === f.lane.l) || lanes[0];
    update();
  }

  refit();
  new IntersectionObserver(update).observe(intro);
  let rt; const later = () => { clearTimeout(rt); rt = setTimeout(refit, 150); };
  window.addEventListener('resize', later);
  new ResizeObserver(later).observe(main);
  window.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener('visibilitychange', update);
  onThemeChange(() => { c = fishColours(document.body); if (still && on) draw(1); });
})();

// KDS mark: the hover flip is pure CSS; this plays the same flip on every page load and reload
(function(){
  const logo = document.querySelector('.logo');
  if (!logo || !logo.querySelector('.logo__mark')) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  logo.classList.add('is-intro');
  setTimeout(() => logo.classList.remove('is-intro'), 2200);
})();

// ---------------------------------------------------------------------------
// Hero headline: {code} shows, then retypes itself once after a short pause ("Fintech" stays still). Reduced motion: it simply shows.
(function(){
  const code = document.querySelector('.code-word__text');
  if (!code) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // The word is there on first paint (so it never shows as an empty {}), then it erases and types itself back in once
  const target = code.dataset.word; let i = target.length;
  const type = () => { code.textContent = target.slice(0, ++i); if (i < target.length) setTimeout(type, 110); };
  const erase = () => { code.textContent = target.slice(0, --i); setTimeout(i > 0 ? erase : type, i > 0 ? 70 : 250); };
  setTimeout(erase, 1200);
})();


// ---------------------------------------------------------------------------
// Hero intro: "250" counts up from 1 shortly after the page opens (reduced motion: it just shows 250)
(function(){
  const el = document.querySelector('.count[data-to]');
  if (!el) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = +el.dataset.to, dur = 1400;
  el.textContent = '1';
  setTimeout(() => {
    const t0 = performance.now();
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(1 + (to - 1) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, 600);
})();


// ---------------------------------------------------------------------------
// Mobile header: the sideways-scrolling links lose their right-edge fade once scrolled to the end (or when they all fit)
(function(){
  const menu = document.querySelector('.nav__menu');
  if (!menu) return;
  const check = () => menu.classList.toggle('is-end', menu.scrollLeft + menu.clientWidth >= menu.scrollWidth - 2);
  menu.addEventListener('scroll', check, { passive: true });
  window.addEventListener('resize', check);
  check();
})();


// ---------------------------------------------------------------------------
// Hero intro: places open in English, then one by one each word turns directly into its own script
// (Ahmedabad → અમદાવાદ, Mumbai → मुंबई, India → भारत, Spain → España…): the English fades up and out while the original
// fades in, and the word's width glides between the two. Every word keeps its line from the start, so nothing jumps.
// After that, hovering or focusing a place shows its English name in a small label under it (the wiki label sits above).
// Reduced motion: the swap happens after the same pause, without the fades.
(function(){
  const names = [...document.querySelectorAll('.city__name[data-orig]')];
  if (!names.length) return;
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const span = (cls, text, lang, dir) => {
    const el = document.createElement('span');
    el.className = cls; el.textContent = text;
    if (lang) el.lang = lang;
    if (dir) el.dir = dir;
    return el;
  };
  const swaps = names.map(el => {
    const box = span('city-swap', '');
    box.append(span('city-swap__from', el.textContent), span('city-swap__to', el.dataset.orig, el.dataset.lang, el.dataset.dir));
    el.textContent = ''; el.append(box); el.classList.add('is-live');
    return box;
  });
  const fit = (box, which) => { box.style.width = Math.ceil(box.querySelector('.city-swap__' + which).scrollWidth) + 'px'; };
  // Once swapped, the word becomes plain text in its own script; the English name returns as a hover/focus label
  const settle = box => {
    const el = box.parentNode;
    el.textContent = el.dataset.orig;
    el.lang = el.dataset.lang;
    if (el.dataset.dir) el.dir = el.dataset.dir;
    const label = span('city__orig', el.closest('.city')?.getAttribute('aria-label')?.split(',')[0] || '');
    label.setAttribute('aria-hidden', 'true');
    el.closest('.city')?.appendChild(label);
  };
  const now = box => fit(box, box.classList.contains('is-swapped') ? 'to' : 'from');
  // Lay the text out with every word at its wider size, then hold those line breaks: no word can change line later
  const holdLines = () => {
    const text = swaps[0].closest('p');
    if (!text) return;
    const widths = swaps.map(b => Math.max(...[...b.children].map(w => Math.ceil(w.scrollWidth))));
    swaps.forEach((b, i) => { b.style.transition = 'none'; b.style.width = widths[i] + 'px'; });
    const breaks = [];
    let last = -Infinity;
    const place = (left, node, offset) => { if (left < last) breaks.push([node, offset]); last = left; };
    text.childNodes.forEach(node => {
      if (node.nodeName === 'BR') { last = -Infinity; return; }
      if (node.nodeType === Node.ELEMENT_NODE) { place(node.getBoundingClientRect().left, node); return; }
      for (const word of node.textContent.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, word.index); range.setEnd(node, word.index + word[0].length);
        place(range.getBoundingClientRect().left, node, word.index);
      }
    });
    breaks.reverse().forEach(([node, offset]) => {
      const br = document.createElement('br'); br.className = 'city-break';
      (offset ? node.splitText(offset) : node).before(br);
    });
    swaps.forEach(now);
    text.getBoundingClientRect(); // apply the widths before the glide comes back
    swaps.forEach(b => { b.style.transition = ''; });
    const width = window.innerWidth;
    const release = () => {
      if (window.innerWidth === width) return; // phones: the address bar only changes the height
      text.querySelectorAll('.city-break').forEach(br => br.remove());
      window.removeEventListener('resize', release);
    };
    window.addEventListener('resize', release, { passive: true });
  };
  const ready = document.fonts ? document.fonts.ready : Promise.resolve();
  ready.then(holdLines);
  setTimeout(() => {
    swaps.forEach((b, i) => setTimeout(() => { fit(b, 'to'); b.classList.add('is-swapped'); }, still ? 0 : i * 560));
    setTimeout(() => swaps.forEach(settle), still ? 0 : swaps.length * 560 + 1400);
  }, 1600);
})();


// Home nav: header height feeds the landing offset, the link of the section in view is highlighted,
// and a #hash arriving from another page lands once images and fonts have settled
(() => {
  const navEl = document.getElementById('nav');
  if (!navEl) return;
  const root = document.documentElement;
  const workHead = document.getElementById('work-head');
  const measure = () => {
    root.style.setProperty('--nav-h', navEl.offsetHeight + 'px');
    if (workHead) {
      const mb = parseFloat(getComputedStyle(workHead).marginBottom) || 0;
      root.style.setProperty('--work-head-h', Math.round(workHead.offsetHeight + mb) + 'px');
    }
  };
  measure();
  window.addEventListener('resize', measure, { passive: true });

  const links = [...navEl.querySelectorAll('.nav__menu a.nav__link[href^="#"]')];
  const pairs = links.map(a => {
    const id = a.getAttribute('href').slice(1);
    const el = id === 'work' ? workHead : document.getElementById(id);
    return el ? { a, el } : null;
  }).filter(Boolean);
  if (pairs.length) {
    let locked = null, unlock = 0;
    const mark = cur => pairs.forEach(p => {
      const on = p === cur;
      p.a.classList.toggle('is-active', on);
      if (on) p.a.setAttribute('aria-current', 'location'); else p.a.removeAttribute('aria-current');
    });
    const spy = () => {
      if (locked) return;
      const line = navEl.offsetHeight + 60;
      let cur = null;
      pairs.forEach(p => { if (p.el.getBoundingClientRect().top <= line) cur = p; });
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) cur = pairs[pairs.length - 1];
      mark(cur);
    };
    // A clicked link lights up at once and holds while the page glides past other sections
    // When the glide stops, nudge the section to its exact spot if content above it shifted mid-scroll
    const settle = () => {
      const p = locked; locked = null;
      if (p && p.target) {
        const want = parseFloat(getComputedStyle(root).scrollPaddingTop) + (parseFloat(getComputedStyle(p.target).scrollMarginTop) || 0);
        const off = p.target.getBoundingClientRect().top - want;
        const atEnd = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
        if (Math.abs(off) > 2 && !(atEnd && off > 0)) window.scrollBy({ top: off, behavior: 'instant' });
      }
      spy();
    };
    const release = () => { clearTimeout(unlock); unlock = setTimeout(settle, 150); };
    const cancel = () => { if (locked) { locked = null; clearTimeout(unlock); spy(); } };
    ['wheel', 'touchstart'].forEach(t => window.addEventListener(t, cancel, { passive: true }));
    pairs.forEach(p => {
      p.target = document.getElementById(p.a.getAttribute('href').slice(1));
      p.a.addEventListener('click', () => { locked = p; mark(p); clearTimeout(unlock); unlock = setTimeout(settle, 1500); });
    });
    window.addEventListener('scroll', () => { if (locked) release(); else spy(); }, { passive: true });
    window.addEventListener('resize', spy, { passive: true });
    spy();
  }

  // Links shared before the anchors were shortened (the CV PDF has one) still land, on the clean address
  const renamed = { '#lab-head': '#lab', '#stack-head': '#stack' }[location.hash];
  if (renamed) history.replaceState(history.state, '', renamed);
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id && document.getElementById(id);
  if (target) {
    let userMoved = false;
    const stop = () => { userMoved = true; };
    ['wheel', 'touchstart', 'keydown'].forEach(t => window.addEventListener(t, stop, { once: true, passive: true }));
    const land = () => { if (!userMoved) { measure(); target.scrollIntoView({ behavior: 'instant', block: 'start' }); window.dispatchEvent(new Event('scroll')); } };
    if (document.readyState === 'complete') land(); else window.addEventListener('load', land, { once: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(land);
  }
})();

/* Section titles: split each into letters for the breathing-weight animation; screen readers get the plain title */
(() => {
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  document.querySelectorAll('.work-min__head').forEach(h => {
    if (h.dataset.bw) return;
    h.dataset.bw = '1';
    const text = h.textContent.trim();
    let i = 0;
    const words = text.split(' ').map(word =>
      '<span class="bw__w">' + [...word].map(ch => '<span class="bw__l" style="--i:' + (i++) + '">' + esc(ch) + '</span>').join('') + '</span>'
    ).join(' ');
    h.innerHTML = '<span class="visually-hidden">' + esc(text) + '</span><span aria-hidden="true">' + words + '</span>';
  });
})();

/* Header menu: split each link's label into letters for the hover roll; screen readers get the plain label */
(() => {
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  document.querySelectorAll('.nav__menu .nav__link').forEach(a => {
    const el = a.querySelector('.nav__full') || (a.children.length ? null : a);
    if (!el || el.dataset.nr) return;
    el.dataset.nr = '1';
    const text = el.textContent.trim();
    el.innerHTML = '<span class="visually-hidden">' + esc(text) + '</span><span class="nr" aria-hidden="true">' +
      [...text].map((ch, i) => '<span class="nr__l" style="--i:' + i + '">' + esc(ch) + '</span>').join('') + '</span>';
  });
})();

/* Footer: keep the copyright year current. Only moves forward, in case a visitor's clock is behind */
document.querySelectorAll('[data-year]').forEach(el => {
  const year = new Date().getFullYear();
  if (year > Number(el.textContent)) el.textContent = year;
});
