import { createScene } from './scene.js';
import { initAgent } from './agent.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
// Effects run on every device by design (incl. Windows with "animation effects" off).
const fine = window.matchMedia('(pointer: fine)').matches;
const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

/* ------------------------------------------------------------------ */
/* Text splitting                                                      */
/* ------------------------------------------------------------------ */
function splitChars(el) {
  const words = el.textContent.split(' ');
  el.textContent = '';
  words.forEach((word, wi) => {
    const w = document.createElement('span');
    w.className = 'w';
    for (const c of word) {
      const ch = document.createElement('span');
      ch.className = 'ch';
      ch.textContent = c;
      w.appendChild(ch);
    }
    el.appendChild(w);
    if (wi < words.length - 1) el.appendChild(document.createTextNode(' '));
  });
  return $$('.ch', el);
}
function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  words.forEach((word, i) => {
    const w = document.createElement('span');
    w.className = 'w';
    w.textContent = word;
    el.appendChild(w);
    if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
  });
  return $$('.w', el);
}

const heroChars = $$('.hero .split').flatMap(splitChars);
const contactChars = $$('.contact .split').flatMap(splitChars);
const manifestoWords = splitWords($('#manifesto'));

/* ------------------------------------------------------------------ */
/* WebGL                                                               */
/* ------------------------------------------------------------------ */
let scene = null;
try {
  scene = createScene($('#webgl'));
} catch (e) {
  console.warn('WebGL unavailable', e);
}

/* ------------------------------------------------------------------ */
/* Smooth scroll                                                       */
/* ------------------------------------------------------------------ */
let lenis = null;
let scrollVel = 0;
if (typeof window.Lenis !== 'undefined') {
  lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
  lenis.stop();
  lenis.on('scroll', (e) => {
    scrollVel = e.velocity || 0;
    if (hasGsap) ScrollTrigger.update();
  });
}

if (hasGsap) {
  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('gsap');
  gsap.ticker.add((t) => {
    lenis && lenis.raf(t * 1000);
    scene && scene.tick(scrollVel);
    scrollVel *= 0.9;
  });
  gsap.ticker.lagSmoothing(0);
  ScrollTrigger.config({ ignoreMobileResize: true });
} else {
  const loop = (t) => {
    lenis && lenis.raf(t);
    scene && scene.tick(scrollVel);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

window.addEventListener('resize', () => { scene && scene.resize(); });

// Aero, the tour agent
let agent = null;
if (hasGsap) {
  try { agent = initAgent({ lenis }); } catch (e) { console.warn('agent failed', e); }
}

// in-page anchors
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.6, offset: 0 });
    else if (target === 0) window.scrollTo({ top: 0, behavior: 'smooth' });
    else target.scrollIntoView({ behavior: 'smooth' });
  });
});

/* ------------------------------------------------------------------ */
/* Loader → intro                                                      */
/* ------------------------------------------------------------------ */
const countEl = $('#loaderCount');
const barEl = $('#loaderBar');
const LOAD_MS = 1900;
const t0 = performance.now();
function loadStep(now) {
  const p = Math.min((now - t0) / LOAD_MS, 1);
  const eased = 1 - Math.pow(1 - p, 3);
  countEl.textContent = Math.round(eased * 100);
  barEl.style.width = eased * 100 + '%';
  if (p < 1) requestAnimationFrame(loadStep);
  else intro();
}
requestAnimationFrame(loadStep);

function intro() {
  root.classList.add('loaded');
  lenis && lenis.start();
  if (!hasGsap) return;
  const tl = gsap.timeline({ delay: 0.35 });
  tl.from(heroChars, { yPercent: 115, rotate: 8, duration: 1.3, ease: 'expo.out', stagger: 0.045 })
    .from('.hero__serif', { opacity: 0, y: 20, duration: 1, ease: 'expo.out' }, '-=0.8')
    .to('.hero .reveal-up', { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.1 }, '-=1')
    .from('.hero__scroll', { scale: 0, duration: 1, ease: 'back.out(2)' }, '-=0.8')
    .from('.nav > *', { y: -30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, '-=1')
    .add(() => agent && agent.arrive(), '-=0.2');
}

/* ------------------------------------------------------------------ */
/* Scroll choreography                                                 */
/* ------------------------------------------------------------------ */
if (hasGsap) {
  // particle formations per section
  $$('[data-scene]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 55%',
      end: 'bottom 45%',
      onToggle: (self) => self.isActive && scene && scene.setShape(sec.dataset.scene),
    });
  });

  // progress bar
  gsap.to('#progressBar', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // hero parallax out
  gsap.to('.hero__title', { yPercent: -30, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__bottom', { yPercent: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });

  // marquee: clone rows and loop, speed reacts to scroll
  $$('.marquee__track').forEach((track, i) => {
    const row = $('.marquee__row', track);
    track.appendChild(row.cloneNode(true));
    const dir = track.classList.contains('marquee__track--reverse') ? 1 : -1;
    const tw = gsap.fromTo(track, { xPercent: dir === -1 ? 0 : -50 }, { xPercent: dir === -1 ? -50 : 0, duration: i ? 40 : 30, ease: 'none', repeat: -1 });
    gsap.ticker.add(() => { tw.timeScale(1 + Math.min(Math.abs(scrollVel) * 0.15, 5)); });
  });
  gsap.from('.marquee', { rotate: -2, scale: 1.05, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: true } });

  // manifesto word lighting
  gsap.to(manifestoWords, {
    opacity: 1, ease: 'none', stagger: 0.1,
    scrollTrigger: { trigger: '#manifesto', start: 'top 80%', end: 'bottom 50%', scrub: true },
  });

  // stats
  gsap.from('.stat', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.stats', start: 'top 85%' } });
  $$('.count').forEach((el) => {
    const to = +el.dataset.to;
    const o = { v: 0 };
    gsap.to(o, {
      v: to, duration: 2.2, ease: 'power3.out',
      scrollTrigger: { trigger: '.stats', start: 'top 95%' },
      onUpdate: () => { el.textContent = Math.round(o.v); },
    });
  });

  // section headings
  $$('.section-head .display, .journey__head .display').forEach((h) => {
    gsap.from(h, { y: 100, opacity: 0, skewY: 4, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  $$('.section-tag').forEach((t) => gsap.from(t, { x: -30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 90%' } }));
  $$('.section-sub').forEach((t) => gsap.from(t, { y: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 90%' } }));

  // cards — 3D flip in
  ScrollTrigger.batch('.card', {
    start: 'top 88%',
    onEnter: (els) => gsap.fromTo(els, { y: 120, rotateX: -35, opacity: 0, transformOrigin: '50% 100%' }, { y: 0, rotateX: 0, opacity: 1, duration: 1.4, ease: 'expo.out', stagger: 0.12, overwrite: true }),
  });
  gsap.set('.card', { opacity: 0 });

  // journey: horizontal pinned scroll (desktop only)
  const mm = gsap.matchMedia();
  mm.add('all', () => {
    const track = $('#journeyTrack');
    const roles = $$('.role', track);
    const bigYear = $('#bigYear');
    const dist = () => track.scrollWidth - window.innerWidth;
    const tween = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: '.journey',
        pin: '.journey__pin',
        start: 'top top',
        end: () => '+=' + dist(),
        scrub: 0.8,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          gsap.set('#journeyRail', { scaleX: self.progress });
          const idx = Math.min(roles.length - 1, Math.floor(self.progress * roles.length));
          const y = roles[idx].dataset.year;
          if (bigYear.textContent !== y) {
            bigYear.textContent = y;
            gsap.fromTo(bigYear, { yPercent: 20, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' });
          }
        },
      },
    });
    // each card gets a subtle parallax / rotate as it travels
    roles.forEach((r) => {
      gsap.fromTo(r, { rotateY: -18, opacity: 0.35, scale: 0.92 }, {
        rotateY: 0, opacity: 1, scale: 1, ease: 'none',
        scrollTrigger: { trigger: r, containerAnimation: tween, start: 'left 100%', end: 'left 55%', scrub: true },
      });
    });
    gsap.set(track, { transformPerspective: 1600 });
    return () => gsap.set(track, { x: 0 });
  });

  // lab panel
  gsap.from('.lab__panel', { y: 100, opacity: 0, scale: 0.96, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.lab__panel', start: 'top 85%' } });

  // principles
  $$('.principle').forEach((p) => {
    gsap.from(p.children, { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: p, start: 'top 88%' } });
  });
  gsap.from('.chip', { y: 30, opacity: 0, duration: 0.8, ease: 'back.out(2)', stagger: 0.05, scrollTrigger: { trigger: '.toolkit', start: 'top 90%' } });

  // contact
  gsap.from(contactChars, { yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: 0.025, scrollTrigger: { trigger: '.contact__title', start: 'top 80%' } });
  gsap.from('.contact__title em', { yPercent: 100, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.contact__title', start: 'top 65%' } });
  gsap.from('.contact__actions > *', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.contact__actions', start: 'top 95%' } });

  // footer
  gsap.from('.footer__big', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  // nav hide/show
  const nav = $('#nav');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 40);
      nav.classList.toggle('is-hidden', y > 300 && y > lastY);
      lastY = y;
    },
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
}

/* ------------------------------------------------------------------ */
/* Pointer: cursor, magnetic, tilt, scene                              */
/* ------------------------------------------------------------------ */
const cursor = $('.cursor');
const dot = $('.cursor__dot');
const ring = $('.cursor__ring');
const label = $('.cursor__label');
const m = { x: innerWidth / 2, y: innerHeight / 2 };
const r = { x: m.x, y: m.y };

window.addEventListener('pointermove', (e) => {
  m.x = e.clientX; m.y = e.clientY;
  scene && scene.onMouse((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
}, { passive: true });

if (fine) {
  const follow = () => {
    r.x += (m.x - r.x) * 0.18;
    r.y += (m.y - r.y) * 0.18;
    dot.style.transform = `translate3d(${m.x}px, ${m.y}px, 0)`;
    ring.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
    requestAnimationFrame(follow);
  };
  follow();

  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    const l = e.target.closest('a, button, input, .chip');
    cursor.classList.toggle('is-hover', !!t);
    cursor.classList.toggle('is-link', !t && !!l);
    label.textContent = t ? t.dataset.cursor : '';
  });

  // magnetic
  $$('.magnetic').forEach((el) => {
    const strength = el.classList.contains('btn-big') ? 0.25 : 0.4;
    el.addEventListener('pointermove', (e) => {
      const b = el.getBoundingClientRect();
      const x = e.clientX - b.left - b.width / 2;
      const y = e.clientY - b.top - b.height / 2;
      el.style.transition = 'transform .25s cubic-bezier(.22,1,.36,1)';
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = 'transform .8s cubic-bezier(.22,1.6,.36,1)';
      el.style.transform = '';
    });
  });

  // 3D tilt + spotlight
  $$('.tilt').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const b = el.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width;
      const py = (e.clientY - b.top) / b.height;
      el.style.setProperty('--mx', px * 100 + '%');
      el.style.setProperty('--my', py * 100 + '%');
      el.style.transition = 'transform .15s ease-out, border-color .4s';
      el.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * 10}deg) rotateY(${(px - 0.5) * 12}deg) translateZ(0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = 'transform .9s cubic-bezier(.22,1,.36,1), border-color .4s';
      el.style.transform = '';
    });
  });
}

/* ------------------------------------------------------------------ */
/* Touch devices: gyroscope parallax + touch tilt                      */
/* ------------------------------------------------------------------ */
if (!fine) {
  const tiltEls = $$('.tilt');
  const applyTilt = (el, px, py) => {
    el.style.setProperty('--mx', px * 100 + '%');
    el.style.setProperty('--my', py * 100 + '%');
    el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 12}deg) rotateY(${(px - 0.5) * 14}deg)`;
  };
  // touching a card tilts it toward the finger and lights it up
  tiltEls.forEach((el) => {
    const move = (e) => {
      const b = el.getBoundingClientRect();
      el.style.transition = 'transform .15s ease-out';
      el.classList.add('is-touch');
      applyTilt(el, (e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
    };
    el.addEventListener('pointerdown', move);
    el.addEventListener('pointermove', move);
    const reset = () => {
      el.style.transition = 'transform .9s cubic-bezier(.22,1,.36,1)';
      el.style.transform = '';
      el.classList.remove('is-touch');
    };
    el.addEventListener('pointerup', reset);
    el.addEventListener('pointercancel', reset);
  });

  // tilting the phone steers the particle field and gently tilts cards on screen
  let base = null;
  const onOrient = (e) => {
    if (e.beta == null || e.gamma == null) return;
    if (!base) base = { b: e.beta, g: e.gamma };
    const nx = Math.max(-1, Math.min(1, (e.gamma - base.g) / 25));
    const ny = Math.max(-1, Math.min(1, (e.beta - base.b) / 25));
    scene && scene.onMouse(nx, ny);
    tiltEls.forEach((el) => {
      if (el.classList.contains('is-touch')) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      el.style.transition = 'transform .3s ease-out';
      applyTilt(el, 0.5 + nx * 0.5, 0.5 + ny * 0.5);
    });
  };
  const startGyro = () => window.addEventListener('deviceorientation', onOrient, { passive: true });
  const DOE = window.DeviceOrientationEvent;
  if (DOE && typeof DOE.requestPermission === 'function') {
    // iOS only shares motion data after a user gesture
    window.addEventListener('touchend', () => {
      DOE.requestPermission().then((r) => { if (r === 'granted') startGyro(); }).catch(() => {});
    }, { once: true });
  } else if (DOE) {
    startGyro();
  }

  // with no cursor, let the particle field drift on its own until the gyro kicks in
  if (scene) {
    let t = 0;
    const drift = () => {
      t += 0.004;
      if (!base) scene.onMouse(Math.sin(t) * 0.5, Math.cos(t * 0.7) * 0.3);
      requestAnimationFrame(drift);
    };
    drift();
  }
}

/* ------------------------------------------------------------------ */
/* Small things                                                        */
/* ------------------------------------------------------------------ */
const clock = $('#clock');
const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const tickClock = () => { clock.textContent = fmt.format(new Date()); };
tickClock();
setInterval(tickClock, 15000);
$('#year').textContent = new Date().getFullYear();

const toast = $('#toast');
$('#copyEmail').addEventListener('click', async () => {
  const email = 'pereirataron@gmail.com';
  try { await navigator.clipboard.writeText(email); toast.textContent = 'Email copied ✓'; }
  catch { toast.textContent = email; }
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
});

/* ------------------------------------------------------------------ */
/* Lab: Hill-saturation response curve                                 */
/* ------------------------------------------------------------------ */
(function lab() {
  const canvas = $('#labCanvas');
  const ctx = canvas.getContext('2d');
  const iSpend = $('#iSpend'), iK = $('#iK'), iS = $('#iS');
  const oSpend = $('#oSpend'), oK = $('#oK'), oS = $('#oS');
  const rResp = $('#rResp'), rRoi = $('#rRoi'), rMroi = $('#rMroi'), zone = $('#labZone');
  const MAX_X = 100, MAX_Y = 160;
  let W = 0, H = 0, dpr = 1;
  const pad = { l: 56, r: 28, t: 70, b: 48 };
  let anim = { spend: +iSpend.value, k: +iK.value, s: +iS.value };
  let target = { ...anim };
  let dragging = false;

  const hill = (x, k, s) => MAX_Y * Math.pow(x, s) / (Math.pow(x, s) + Math.pow(k, s));
  const dHill = (x, k, s) => {
    const xs = Math.pow(x, s), ks = Math.pow(k, s);
    return MAX_Y * s * Math.pow(x, s - 1) * ks / Math.pow(xs + ks, 2);
  };
  const X = (x) => pad.l + (x / MAX_X) * (W - pad.l - pad.r);
  const Y = (y) => H - pad.b - (y / MAX_Y) * (H - pad.t - pad.b);

  function resize() {
    const b = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio, 2);
    W = b.width; H = b.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function fill(input) {
    const p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty('--fill', p + '%');
  }

  function read() {
    target = { spend: +iSpend.value, k: +iK.value, s: +iS.value };
    oSpend.textContent = target.spend;
    oK.textContent = target.k;
    oS.textContent = target.s.toFixed(1);
    [iSpend, iK, iS].forEach(fill);
  }
  [iSpend, iK, iS].forEach((i) => i.addEventListener('input', read));

  function pointerToSpend(e) {
    const b = canvas.getBoundingClientRect();
    const x = ((e.clientX - b.left - pad.l) / (W - pad.l - pad.r)) * MAX_X;
    iSpend.value = Math.max(1, Math.min(100, Math.round(x)));
    read();
  }
  canvas.addEventListener('pointerdown', (e) => { dragging = true; canvas.setPointerCapture(e.pointerId); pointerToSpend(e); });
  canvas.addEventListener('pointermove', (e) => { if (dragging) pointerToSpend(e); });
  canvas.addEventListener('pointerup', () => { dragging = false; });

  function draw() {
    for (const key of ['spend', 'k', 's']) anim[key] += (target[key] - anim[key]) * 0.15;
    const { spend, k, s } = anim;
    ctx.clearRect(0, 0, W, H);

    // grid
    ctx.strokeStyle = 'rgba(238,236,230,0.06)';
    ctx.lineWidth = 1;
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(139,143,156,0.9)';
    for (let gx = 0; gx <= MAX_X; gx += 20) {
      ctx.beginPath(); ctx.moveTo(X(gx), Y(0)); ctx.lineTo(X(gx), Y(MAX_Y)); ctx.stroke();
      ctx.fillText(gx, X(gx) - 6, H - pad.b + 20);
    }
    for (let gy = 0; gy <= MAX_Y; gy += 40) {
      ctx.beginPath(); ctx.moveTo(X(0), Y(gy)); ctx.lineTo(X(MAX_X), Y(gy)); ctx.stroke();
      ctx.fillText(gy, pad.l - 32, Y(gy) + 3);
    }
    ctx.fillText('SPEND →', W - pad.r - 52, H - 10);
    ctx.save(); ctx.translate(16, pad.t + 40); ctx.rotate(-Math.PI / 2); ctx.fillText('RESPONSE →', -40, 0); ctx.restore();

    // area under curve up to spend
    const grad = ctx.createLinearGradient(0, Y(MAX_Y), 0, Y(0));
    grad.addColorStop(0, 'rgba(63,230,197,0.35)');
    grad.addColorStop(1, 'rgba(139,107,255,0.02)');
    ctx.beginPath();
    ctx.moveTo(X(0), Y(0));
    for (let x = 0; x <= spend; x += 0.5) ctx.lineTo(X(x), Y(hill(x, k, s)));
    ctx.lineTo(X(spend), Y(hill(spend, k, s)));
    ctx.lineTo(X(spend), Y(0));
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // curve
    const lg = ctx.createLinearGradient(X(0), 0, X(MAX_X), 0);
    lg.addColorStop(0, '#3fe6c5'); lg.addColorStop(0.55, '#8b6bff'); lg.addColorStop(1, '#ffb84d');
    ctx.beginPath();
    for (let x = 0; x <= MAX_X; x += 0.5) {
      const px = X(x), py = Y(hill(x, k, s));
      x === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.strokeStyle = lg; ctx.lineWidth = 3; ctx.shadowColor = 'rgba(63,230,197,0.6)'; ctx.shadowBlur = 18;
    ctx.stroke(); ctx.shadowBlur = 0;

    // tangent (marginal)
    const y0 = hill(spend, k, s), slope = dHill(spend, k, s);
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = 'rgba(255,184,77,0.8)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    const span = 18;
    ctx.moveTo(X(Math.max(0, spend - span)), Y(y0 - slope * Math.min(span, spend)));
    ctx.lineTo(X(Math.min(MAX_X, spend + span)), Y(y0 + slope * Math.min(span, MAX_X - spend)));
    ctx.stroke();
    // drop line
    ctx.strokeStyle = 'rgba(238,236,230,0.25)';
    ctx.beginPath(); ctx.moveTo(X(spend), Y(0)); ctx.lineTo(X(spend), Y(y0)); ctx.stroke();
    ctx.setLineDash([]);

    // handle
    const hx = X(spend), hy = Y(y0);
    const pulse = 10 + Math.sin(performance.now() / 300) * 3;
    ctx.beginPath(); ctx.arc(hx, hy, pulse + 6, 0, Math.PI * 2); ctx.fillStyle = 'rgba(63,230,197,0.12)'; ctx.fill();
    ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fillStyle = '#eeece6'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#06070b'; ctx.stroke();

    // readouts
    const roi = y0 / spend;
    rResp.textContent = y0.toFixed(0);
    rRoi.textContent = roi.toFixed(2) + '×';
    rMroi.textContent = slope.toFixed(2) + '×';
    let label = 'Efficient', color = '#3fe6c5';
    if (slope < roi * 0.35) { label = 'Saturated'; color = '#ffb84d'; }
    else if (slope > roi * 1.05) { label = 'Under-invested'; color = '#8b6bff'; }
    if (zone.textContent !== label) zone.textContent = label;
    zone.style.color = color;

    requestAnimationFrame(draw);
  }

  resize();
  read();
  window.addEventListener('resize', resize);
  new ResizeObserver(resize).observe(canvas);
  draw();
})();
