/* ============================================================
   MATSWAP — main.js
   Vanilla JS — no libraries
   ============================================================ */
'use strict';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
  processLogoImages();   // must run first — removes white bg from logo PNGs
  initNav();
  initHamburger();
  setActiveNav();
  initPaths();
  initHeroMouse();
  initLetterAnimation();
  initScrollReveal();
  initCounters();
  initProgressBar();
  initForms();
  initFeatureSteps();
});

/* ============================================================
   NAVIGATION — scroll blur effect
   ============================================================ */
function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  const tick = () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', tick, { passive: true });
  tick();
}

/* ============================================================
   HAMBURGER MENU
   ============================================================ */
function initHamburger() {
  const btn  = document.querySelector('.hamburger');
  const menu = document.querySelector('.mobile-menu');
  if (!btn || !menu) return;

  const toggle = (force) => {
    const open = force !== undefined ? force : !btn.classList.contains('open');
    btn.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  btn.addEventListener('click', () => toggle());
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggle(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) toggle(false);
  });
}

/* ============================================================
   ACTIVE NAV LINK
   ============================================================ */
function setActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu-links a').forEach(a => {
    const href = a.getAttribute('href');
    const match = href === page || (page === '' && href === 'index.html');
    a.classList.toggle('active', match);
  });
}

/* ============================================================
   SVG FLOWING BACKGROUND PATHS — Style 1
   ============================================================ */
function initPaths() {
  const containers = document.querySelectorAll('.paths-bg');
  if (!containers.length) return;

  const mobile = window.matchMedia('(max-width: 767px)').matches;
  const count  = mobile ? 18 : 36;

  containers.forEach(el => {
    const svg = makeSVG(count);
    el.appendChild(svg);
  });
}

function makeSVG(count) {
  const ns  = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('xmlns', ns);
  svg.setAttribute('viewBox', '0 0 1440 900');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  Object.assign(svg.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  });

  const half = Math.floor(count / 2);

  for (let i = 0; i < count; i++) {
    const rtl  = i >= half;
    const path = buildPath(ns, rtl, i, count);
    svg.appendChild(path);
  }
  return svg;
}

function buildPath(ns, rtl, idx, total) {
  const path = document.createElementNS(ns, 'path');

  const W = 1440, H = 900;
  const spread = H / (total / 2);
  const baseY  = (idx % (total / 2)) * spread * 1.1 - 80;
  const startY = baseY + (Math.random() - 0.5) * 80;
  const endY   = startY + (Math.random() - 0.5) * 350;

  const jitter = () => (Math.random() - 0.5) * 260;

  let d;
  if (!rtl) {
    d = `M -120 ${startY} C ${380 + jitter()} ${startY + jitter()}, ${1020 + jitter()} ${endY + jitter()}, 1560 ${endY}`;
  } else {
    d = `M 1560 ${startY} C ${1060 + jitter()} ${startY + jitter()}, ${420 + jitter()} ${endY + jitter()}, -120 ${endY}`;
  }

  path.setAttribute('d', d);
  path.setAttribute('fill', 'none');
  path.setAttribute('pathLength', '1000');

  const op    = 0.07 + Math.random() * 0.16;
  const light = Math.random() > 0.45;
  path.setAttribute('stroke', light
    ? `rgba(255,255,255,${op.toFixed(2)})`
    : `rgba(160,220,180,${op.toFixed(2)})`);
  path.setAttribute('stroke-width', (0.6 + Math.random() * 1.4).toFixed(1));

  const dashLen = 50 + Math.random() * 160;
  path.style.strokeDasharray = `${dashLen.toFixed(0)} ${(1000 - dashLen).toFixed(0)}`;

  const dur   = 20 + Math.random() * 10;
  const delay = -(Math.random() * dur);
  path.style.animation = `pathFlow ${dur.toFixed(1)}s ${delay.toFixed(1)}s linear infinite`;

  return path;
}

/* ============================================================
   HEADLINE LETTER ANIMATION — Style 2
   ============================================================ */
function initLetterAnimation() {
  if (reducedMotion) return;
  document.querySelectorAll('.headline-animate').forEach(splitLetters);
}

function splitLetters(el) {
  const text  = el.textContent.trim();
  el.textContent = '';
  el.setAttribute('aria-label', text);

  let delay = 0;

  text.split(' ').forEach((word, wi) => {
    if (wi > 0) el.appendChild(document.createTextNode(' '));

    const wSpan = document.createElement('span');
    wSpan.className = 'word';
    wSpan.setAttribute('aria-hidden', 'true');

    [...word].forEach(char => {
      const s = document.createElement('span');
      s.className = 'letter';
      s.textContent = char;
      s.style.animationDelay = `${delay.toFixed(2)}s`;
      delay += 0.03;
      wSpan.appendChild(s);
    });

    delay += 0.07; // word gap
    el.appendChild(wSpan);
  });
}

/* ============================================================
   SCROLL REVEAL — Style 3
   ============================================================ */
function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal, .stagger');

  if (reducedMotion) {
    targets.forEach(el => el.classList.add('visible'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => io.observe(el));
}

/* ============================================================
   ANIMATED COUNTER
   ============================================================ */
function initCounters() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        countUp(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  els.forEach(el => io.observe(el));
}

function countUp(el) {
  const target = parseInt(el.dataset.count, 10);
  const dur    = 1600;
  const start  = performance.now();

  const frame = (now) => {
    const t = Math.min((now - start) / dur, 1);
    const v = Math.round((1 - Math.pow(1 - t, 3)) * target); // ease-out cubic
    el.textContent = v;
    if (t < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* ============================================================
   PROGRESS BAR ANIMATION
   ============================================================ */
function initProgressBar() {
  const fill = document.querySelector('.progress-fill');
  if (!fill) return;

  const target = fill.dataset.width || '47';

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => { fill.style.width = target + '%'; }, 250);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  io.observe(fill);
}

/* ============================================================
   LOGO — remove white background via canvas BFS flood-fill
   Flood-fills from the 4 image corners outward, only removing
   connected white pixels — preserves the white icon inside.
   ============================================================ */
function processLogoImages() {
  document.querySelectorAll('img[src*="2A9EC0E0"]').forEach(processLogoImg);
}

function isWhite(d, i) {
  return d[i] > 220 && d[i+1] > 220 && d[i+2] > 220;
}

function processLogoImg(img) {
  const run = () => {
    try {
      const W = img.naturalWidth, H = img.naturalHeight;
      if (!W || !H) return;

      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const id = ctx.getImageData(0, 0, W, H);
      const d  = id.data;

      // BFS from all 4 corners
      const visited = new Uint8Array(W * H);
      const queue   = [];
      [[0,0],[W-1,0],[0,H-1],[W-1,H-1]].forEach(([x,y]) => {
        const n = y * W + x;
        if (isWhite(d, n * 4)) { visited[n] = 1; queue.push(n); }
      });

      let head = 0;
      while (head < queue.length) {
        const n = queue[head++];
        d[n * 4 + 3] = 0;                          // transparent
        const x = n % W, y = (n / W) | 0;
        for (const [nx, ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
          if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
            const ni = ny * W + nx;
            if (!visited[ni] && isWhite(d, ni * 4)) { visited[ni] = 1; queue.push(ni); }
          }
        }
      }

      ctx.putImageData(id, 0, 0);
      img.src = canvas.toDataURL('image/png');
    } catch (_) { /* CORS / canvas blocked — silently skip */ }
  };

  if (img.complete && img.naturalWidth > 0) run();
  else img.addEventListener('load', run, { once: true });
}

/* ============================================================
   HERO DOT-PATTERN MOUSE FOLLOW — inspired by hero-highlight
   ============================================================ */
function initHeroMouse() {
  if (reducedMotion) return;
  if (window.matchMedia('(hover: none)').matches) return; // touch devices — skip

  document.querySelectorAll('.hero, .hero-1').forEach(hero => {
    const reveal = hero.querySelector('.hero-mouse-reveal');
    if (!reveal) return;

    hero.addEventListener('mousemove', e => {
      const r = hero.getBoundingClientRect();
      reveal.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      reveal.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  });
}

/* ============================================================
   MAILCHIMP FORM SUBMISSION (JSONP)
   ============================================================ */
function initForms() {
  document.querySelectorAll('.mc-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      submitMC(form);
    });
  });
}

function submitMC(form) {
  const btn      = form.querySelector('[type="submit"]');
  const origHTML = btn.innerHTML;

  btn.textContent = 'Sending…';
  btn.disabled    = true;

  // Remove any prior error
  const prev = form.querySelector('.form-err');
  if (prev) prev.remove();

  // Build params
  const data   = new FormData(form);
  const params = new URLSearchParams();
  data.forEach((v, k) => params.append(k, v));

  // JSONP callback name
  const cbName = `_mc_cb_${Date.now()}`;
  params.append('c', cbName);

  const url =
    'https://matswap.us13.list-manage.com/subscribe/post-json' +
    '?u=70e83c322cb986b6d092408c0&id=c586482c00&f_id=002b8eeaf0&' +
    params.toString();

  const script = document.createElement('script');
  script.src   = url;

  // Timeout fallback — 8 s
  const timer = setTimeout(() => {
    cleanup();
    showThanks(form);
  }, 8000);

  window[cbName] = (res) => {
    clearTimeout(timer);
    cleanup();
    if (res.result === 'success' || /already subscribed/i.test(res.msg || '')) {
      showThanks(form);
    } else {
      btn.innerHTML = origHTML;
      btn.disabled  = false;
      const msg = (res.msg || 'Something went wrong. Please try again.').replace(/<[^>]+>/g, '');
      const err = document.createElement('p');
      err.className = 'form-err';
      err.textContent = msg;
      form.appendChild(err);
    }
  };

  script.onerror = () => {
    clearTimeout(timer);
    cleanup();
    btn.innerHTML = origHTML;
    btn.disabled  = false;
  };

  function cleanup() {
    delete window[cbName];
    if (script.parentNode) script.parentNode.removeChild(script);
  }

  document.body.appendChild(script);
}

function showThanks(form) {
  const box = form.closest('.form-box');
  if (!box) return;
  form.style.display = 'none';
  const ty = box.querySelector('.thank-you');
  if (ty) ty.classList.add('show');
}

/* ============================================================
   FEATURE STEPS — auto-cycling stepper (inspired by FeatureSteps component)
   Left: numbered step list with progress bar per step
   Right: full image that slides up-in / up-out between steps
   ============================================================ */
function initFeatureSteps() {
  const section = document.querySelector('.fs-section');
  if (!section) return;

  const steps  = [...section.querySelectorAll('.fs-step')];
  const images = [...section.querySelectorAll('.fs-img')];
  const fills  = [...section.querySelectorAll('.fs-bar-fill')];
  if (!steps.length) return;

  const INTERVAL  = 4000; // ms per step
  const TICK      = 60;   // ms per timer tick
  const INCREMENT = 100 / (INTERVAL / TICK);

  let current  = 0;
  let progress = 0;
  let timer    = null;

  function activate(idx, animate = true) {
    steps.forEach((s, i)  => s.classList.toggle('fs-active', i === idx));
    steps.forEach((s, i)  => s.classList.toggle('fs-done',   i < idx));

    // Image transition: exit current, enter next
    images.forEach((img, i) => {
      if (i === current && animate) {
        img.classList.remove('fs-img-active');
        img.classList.add('fs-img-exit');
        setTimeout(() => img.classList.remove('fs-img-exit'), 600);
      } else if (i === idx) {
        img.classList.remove('fs-img-exit');
        img.classList.add('fs-img-active');
      } else {
        img.classList.remove('fs-img-active', 'fs-img-exit');
      }
    });

    fills.forEach(f => { f.style.transition = 'none'; f.style.width = '0%'; });
    current  = idx;
    progress = 0;
    if (fills[idx]) fills[idx].style.transition = `width ${TICK}ms linear`;
  }

  function tick() {
    progress += INCREMENT;
    if (fills[current]) {
      fills[current].style.width = Math.min(progress, 100) + '%';
    }
    if (progress >= 100) activate((current + 1) % steps.length);
  }

  // Click to jump to a step
  steps.forEach((s, i) => s.addEventListener('click', () => {
    clearInterval(timer);
    activate(i);
    timer = setInterval(tick, TICK);
  }));

  // Pause on hover
  section.addEventListener('mouseenter', () => clearInterval(timer));
  section.addEventListener('mouseleave', () => { clearInterval(timer); timer = setInterval(tick, TICK); });

  activate(0, false);
  timer = setInterval(tick, TICK);
}

/* ============================================================
   FACEBOOK SHARE
   ============================================================ */
document.addEventListener('click', e => {
  const btn = e.target.closest('.fb-share-btn');
  if (!btn) return;
  e.preventDefault();
  window.open(
    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`,
    '_blank',
    'width=600,height=450,noopener'
  );
});
