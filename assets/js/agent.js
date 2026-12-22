// AERO — a little robotic tour agent.
// Double-click (or double-tap) anywhere: it folds into a jet, flies there, and lands as a robot.
// It can also run a guided tour of the page.

const TOUR = [
  { target: '#top', at: [0.8, 0.62], text: "Welcome aboard! This is Taron Pereira — a commercial insights strategist who turns marketing noise into decision-ready signal." },
  { target: '#about', at: [0.84, 0.3], text: '12+ years across Fractal, Accenture, Nielsen and Dell. An RGM rollout in 100+ markets — and 60+ books published along the way.' },
  { target: '#expertise', at: [0.82, 0.26], text: 'Six specialties, from Marketing Mix Modelling to GenAI social listening. Hover a card — they tilt in 3D.' },
  { target: '#journey', at: [0.76, 0.2], text: 'The flight log. Keep scrolling here and the career timeline glides sideways. Look out for the Facebook industry-first.' },
  { target: '#lab', at: [0.84, 0.24], text: 'My favourite stop. Drag the dot on the curve to see where the next rupee stops working.' },
  { target: '#contact', at: [0.78, 0.5], text: "Final destination. One click on the email and you're talking to Taron. Thanks for flying with me!" },
];

const SPOTS = {
  hero: "Mission control. That giant name? Taron Pereira — MMM, RGM and effectiveness strategist.",
  marquee: 'Every skill on this runway is one Taron has used with real brands.',
  about: 'Fun fact: Taron commissioned 60+ books at Packt before moving into analytics.',
  expertise: 'Marketing Mix Modelling is home turf — but RGM across 100+ markets is the big one.',
  journey: 'Career flight path: Sportz → Packt → Dell → Nielsen → Bridgei2i → Fractal.',
  lab: 'Try the sliders. Saturation curves are where media budgets are won or wasted.',
  principles: 'Frame the question before the model. Words to fly by.',
  contact: "Good landing spot! The big button opens an email to Taron.",
  footer: "End of the runway. Double-click anywhere to take off again.",
};

const SVG = `
<svg class="agent__svg" viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <linearGradient id="aBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f4ee"/><stop offset="1" stop-color="#b8b6ae"/></linearGradient>
    <linearGradient id="aJet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9c9a93"/><stop offset=".6" stop-color="#f6f4ee"/><stop offset="1" stop-color="#dcdad3"/></linearGradient>
    <linearGradient id="aGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ff5dd"/><stop offset="1" stop-color="#3a2f8f"/></linearGradient>
    <radialGradient id="aFlame" cx="1" cy=".5" r="1"><stop offset="0" stop-color="#fff3d6"/><stop offset=".35" stop-color="#ffb84d"/><stop offset="1" stop-color="#ff5a3d" stop-opacity="0"/></radialGradient>
  </defs>

  <circle class="a-ring" cx="60" cy="60" r="34" fill="none" stroke="#3fe6c5" stroke-width="2" opacity="0"/>

  <g class="a-jet">
    <g class="a-flame-wrap"><path class="a-flame" d="M22,60 L6,54 L-18,60 L6,66 Z" fill="url(#aFlame)"/></g>
    <path class="a-wing a-wing--t" d="M74,57 L46,19 L35,19 L46,57 Z" fill="url(#aBody)"/>
    <path class="a-wing a-wing--b" d="M74,63 L46,101 L35,101 L46,63 Z" fill="url(#aBody)"/>
    <path class="a-tail a-tail--t" d="M34,57 L21,39 L14,39 L22,57 Z" fill="url(#aBody)"/>
    <path class="a-tail a-tail--b" d="M34,63 L21,81 L14,81 L22,63 Z" fill="url(#aBody)"/>
    <path class="a-fuse" d="M18,60 C28,52.5 80,52 108,60 C80,68 28,67.5 18,60 Z" fill="url(#aJet)"/>
    <path class="a-stripe" d="M30,60 L92,60" stroke="#3fe6c5" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse class="a-canopy" cx="86" cy="60" rx="9" ry="3.8" fill="url(#aGlass)"/>
  </g>

  <g class="a-bot">
    <g class="a-legs">
      <rect x="46" y="92" width="10" height="13" rx="4" fill="url(#aBody)"/>
      <rect x="64" y="92" width="10" height="13" rx="4" fill="url(#aBody)"/>
      <path class="a-thrust" d="M47,106 L51,117 L55,106 Z" fill="#ffb84d"/>
      <path class="a-thrust" d="M65,106 L69,117 L73,106 Z" fill="#ffb84d"/>
    </g>
    <rect class="a-arm a-arm--l" x="28" y="65" width="9" height="22" rx="4.5" fill="url(#aBody)"/>
    <rect class="a-arm a-arm--r" x="83" y="65" width="9" height="22" rx="4.5" fill="url(#aBody)"/>
    <rect class="a-torso" x="39" y="62" width="42" height="32" rx="11" fill="url(#aBody)"/>
    <circle class="a-core" cx="60" cy="77" r="4.5" fill="#3fe6c5"/>
    <path d="M47,70 h5 M68,70 h5" stroke="#8b8f9c" stroke-width="1.5" stroke-linecap="round"/>
    <g class="a-head">
      <line x1="60" y1="15" x2="60" y2="26" stroke="#b8b6ae" stroke-width="2"/>
      <circle class="a-antenna" cx="60" cy="13" r="3.4" fill="#ffb84d"/>
      <rect x="35" y="25" width="50" height="35" rx="13" fill="url(#aBody)"/>
      <rect x="40" y="33" width="40" height="18" rx="9" fill="#0b0e16"/>
      <g class="a-eyes">
        <rect class="a-eye" x="49" y="38.5" width="6" height="7" rx="3" fill="#3fe6c5"/>
        <rect class="a-eye" x="65" y="38.5" width="6" height="7" rx="3" fill="#3fe6c5"/>
      </g>
    </g>
  </g>
</svg>`;

export function initAgent({ lenis } = {}) {
  const gsap = window.gsap;
  const small = () => innerWidth < 700;
  const SIZE = () => (small() ? 76 : 96);

  /* ---------- DOM ---------- */
  const trail = document.createElement('canvas');
  trail.className = 'agent-trail';
  trail.setAttribute('aria-hidden', 'true');

  const el = document.createElement('div');
  el.className = 'agent';
  el.innerHTML = `
    <div class="agent__shadow"></div>
    <div class="agent__float"><div class="agent__craft">${SVG}</div></div>
    <button class="agent__hit" type="button" aria-label="Aero, your tour agent. Click for options." data-cursor="Hi!"></button>`;

  const bubble = document.createElement('div');
  bubble.className = 'agent-bubble';
  bubble.setAttribute('role', 'status');
  bubble.setAttribute('aria-live', 'polite');
  bubble.innerHTML = `
    <div class="agent-bubble__head mono"><span class="agent-bubble__dot"></span>Aero · tour agent<span class="agent-bubble__step"></span></div>
    <p class="agent-bubble__text"></p>
    <div class="agent-bubble__actions"></div>
    <button class="agent-bubble__x" type="button" aria-label="Close">×</button>`;

  document.body.append(trail, el, bubble);

  const q = (s) => el.querySelectorAll(s);
  const craft = el.querySelector('.agent__craft');
  const float = el.querySelector('.agent__float');
  const shadow = el.querySelector('.agent__shadow');
  const hit = el.querySelector('.agent__hit');
  const bText = bubble.querySelector('.agent-bubble__text');
  const bActions = bubble.querySelector('.agent-bubble__actions');
  const bStep = bubble.querySelector('.agent-bubble__step');

  const pos = { x: -200, y: innerHeight * 0.3 };
  let busy = false;
  let tourIndex = -1;
  let mode = 'robot';
  gsap.set(el, { x: pos.x, y: pos.y, autoAlpha: 0 });

  /* ---------- Idle life ---------- */
  const bob = gsap.to(float, { y: -7, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  const blink = () => {
    if (mode === 'robot') gsap.fromTo(q('.a-eye'), { scaleY: 1 }, { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.08, yoyo: true, repeat: 1 });
    gsap.delayedCall(2.5 + Math.random() * 3, blink);
  };
  blink();

  window.addEventListener('pointermove', (e) => {
    if (mode !== 'robot') return;
    const dx = e.clientX - pos.x, dy = e.clientY - pos.y;
    const d = Math.hypot(dx, dy) || 1;
    gsap.to(q('.a-eyes'), { x: (dx / d) * 3.2, y: (dy / d) * 2.4, duration: 0.3, overwrite: true });
  }, { passive: true });

  /* ---------- Morph: robot ⇄ jet ---------- */
  const morph = gsap.timeline({ paused: true, defaults: { ease: 'power3.inOut' } });
  gsap.set(q('.a-jet'), { autoAlpha: 0 });
  morph
    .to(q('.a-arm--l'), { rotate: 130, scale: 0, transformOrigin: '50% 0%', duration: 0.25 }, 0)
    .to(q('.a-arm--r'), { rotate: -130, scale: 0, transformOrigin: '50% 0%', duration: 0.25 }, 0)
    .to(q('.a-legs'), { scaleY: 0, transformOrigin: '50% 0%', duration: 0.22 }, 0.02)
    .to(q('.a-head'), { y: 16, duration: 0.22 }, 0.04)
    .to(q('.a-bot'), { scale: 0.25, rotate: 90, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.24 }, 0.16)
    .fromTo(q('.a-ring'), { scale: 0.2, autoAlpha: 0.9 }, { scale: 1.9, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.45, ease: 'expo.out' }, 0.18)
    .fromTo(q('.a-jet'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, 0.26)
    .fromTo(q('.a-fuse, .a-stripe'), { scaleX: 0 }, { scaleX: 1, transformOrigin: '50% 50%', duration: 0.28, ease: 'back.out(2)' }, 0.26)
    .fromTo(q('.a-canopy'), { scale: 0 }, { scale: 1, transformOrigin: '50% 50%', duration: 0.2 }, 0.36)
    .fromTo(q('.a-wing--t'), { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 100%', duration: 0.3, ease: 'back.out(2.4)' }, 0.34)
    .fromTo(q('.a-wing--b'), { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 0%', duration: 0.3, ease: 'back.out(2.4)' }, 0.34)
    .fromTo(q('.a-tail--t'), { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 100%', duration: 0.24, ease: 'back.out(2.4)' }, 0.42)
    .fromTo(q('.a-tail--b'), { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 0%', duration: 0.24, ease: 'back.out(2.4)' }, 0.42)
    .fromTo(q('.a-flame-wrap'), { scaleX: 0 }, { scaleX: 1, transformOrigin: '100% 50%', duration: 0.2 }, 0.52);

  const run = (reverse) => new Promise((res) => {
    if (!reverse && morph.progress() === 1) return res();
    if (reverse && morph.progress() === 0) return res();
    morph.eventCallback(reverse ? 'onReverseComplete' : 'onComplete', res);
    reverse ? morph.reverse() : morph.play();
  });

  async function toJet(angle) {
    mode = 'jet';
    el.classList.add('is-jet');
    bob.pause();
    gsap.to(float, { y: 0, duration: 0.2 });
    gsap.to(craft, { rotation: angle + '_short', duration: 0.5, ease: 'power2.inOut' });
    burst(pos.x, pos.y, 14, '#3fe6c5');
    await run(false);
  }
  async function toRobot() {
    gsap.to(craft, { rotation: '0_short', duration: 0.4, ease: 'power2.inOut' });
    await run(true);
    mode = 'robot';
    el.classList.remove('is-jet');
    gsap.fromTo(craft, { scaleY: 0.82, scaleX: 1.12 }, { scaleY: 1, scaleX: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    burst(pos.x, pos.y + SIZE() * 0.42, 18, '#8b6bff');
    bob.resume();
  }

  /* ---------- Flight ---------- */
  const clampPt = (x, y) => {
    const m = SIZE() * 0.6;
    return { x: Math.min(innerWidth - m, Math.max(m, x)), y: Math.min(innerHeight - m, Math.max(m + 40, y)) };
  };

  async function fly(tx, ty) {
    ({ x: tx, y: ty } = clampPt(tx, ty));
    const sx = pos.x, sy = pos.y;
    const dx = tx - sx, dy = ty - sy;
    const dist = Math.hypot(dx, dy) || 1;

    // The flight path IS a media response curve (Hill saturation):
    // steep early gains that flatten out as it approaches the target — diminishing returns.
    const S = 2.2, K = 0.32;
    const hill = (u) => (Math.pow(u, S) * (1 + Math.pow(K, S))) / (Math.pow(u, S) + Math.pow(K, S)); // h(0)=0, h(1)=1
    const charted = Math.abs(dx) > dist * 0.35; // wide enough to read as a chart (x = spend, y = response)
    let at;
    if (charted) {
      at = (u) => ({ x: sx + dx * u, y: sy + dy * hill(u) });
    } else {
      // near-vertical hops: same curve, laid along the chord as an S-shaped bulge
      const nx = -dy / dist, ny = dx / dist, amp = Math.min(160, dist * 0.35);
      at = (u) => { const o = (hill(u) - u) * amp; return { x: sx + dx * u + nx * o, y: sy + dy * u + ny * o }; };
    }
    const N = 90;
    const pts = Array.from({ length: N + 1 }, (_, i) => at(i / N));
    const angleAt = (u) => {
      const a = at(Math.max(0, u - 0.004)), b = at(Math.min(1, u + 0.004));
      return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    };

    // sketch the chart while Aero transforms
    plot = { pts, charted, sx, sy, tx, ty, dx, dy, drawn: 0, traced: 0, alpha: 1 };
    loop();
    gsap.to(plot, { drawn: 1, duration: 0.55, ease: 'power2.out' });
    await toJet(angleAt(0.002));

    const dur = Math.min(2.1, Math.max(1, 0.7 + dist / 1000));
    const s = { u: 0 };
    let lastA = angleAt(0.002);
    await new Promise((res) => {
      gsap.to(s, {
        u: 1, duration: dur, ease: 'power1.inOut',
        onUpdate: () => {
          const p = at(s.u);
          pos.x = p.x; pos.y = p.y;
          plot.traced = s.u;
          const a = angleAt(Math.min(0.996, Math.max(0.004, s.u)));
          const bank = Math.max(-1, Math.min(1, (a - lastA) * 0.4));
          lastA = a;
          gsap.set(el, { x: pos.x, y: pos.y });
          gsap.set(craft, { rotation: a, scaleY: 1 - Math.abs(bank) * 0.25 });
          const r = (a * Math.PI) / 180, back = SIZE() * 0.45;
          emitTrail(pos.x - Math.cos(r) * back, pos.y - Math.sin(r) * back, r);
        },
        onComplete: res,
      });
    });
    gsap.set(craft, { scaleY: 1 });
    const done = plot;
    gsap.to(done, { alpha: 0, duration: 1.4, delay: 0.5, ease: 'power2.in', onComplete: () => { if (plot === done) plot = null; } });
    await toRobot();
  }

  /* ---------- Response-curve overlay ---------- */
  let plot = null;
  function drawPlot() {
    const P = plot;
    if (!P || P.alpha <= 0) return;
    const { pts, charted, sx, sy, tx, ty } = P;
    const n = pts.length - 1;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = P.alpha;
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.lineCap = 'round';

    if (charted) {
      const ex = tx + Math.sign(P.dx || 1) * 34, ey = ty - Math.sign(P.dy || 1) * 34;
      const ax = sx + (ex - sx) * P.drawn, ay = sy + (ey - sy) * P.drawn;
      // axes from the take-off point
      ctx.strokeStyle = 'rgba(238,236,230,0.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ax, sy); ctx.moveTo(sx, sy); ctx.lineTo(sx, ay); ctx.stroke();
      // saturation ceiling at the target's level
      ctx.setLineDash([3, 6]); ctx.strokeStyle = 'rgba(255,184,77,0.45)';
      ctx.beginPath(); ctx.moveTo(sx, ty); ctx.lineTo(sx + (ex - sx) * P.drawn, ty); ctx.stroke();
      ctx.setLineDash([]);
      if (P.drawn > 0.6) {
        ctx.globalAlpha = P.alpha * Math.min(1, (P.drawn - 0.6) / 0.3);
        ctx.fillStyle = 'rgba(139,143,156,1)';
        ctx.textAlign = P.dx > 0 ? 'right' : 'left';
        ctx.fillText(P.dx > 0 ? 'SPEND →' : '← SPEND', ex, sy + (P.dy < 0 ? 16 : -8));
        ctx.textAlign = P.dx > 0 ? 'left' : 'right';
        ctx.fillText(P.dy < 0 ? '↑ RESPONSE' : '↓ RESPONSE', sx + (P.dx > 0 ? 8 : -8), ey + (P.dy < 0 ? 4 : 0));
        ctx.fillStyle = 'rgba(255,184,77,0.85)';
        ctx.textAlign = P.dx > 0 ? 'right' : 'left';
        ctx.fillText('SATURATION', tx - Math.sign(P.dx) * 30, ty + (P.dy < 0 ? -8 : 16));
        ctx.globalAlpha = P.alpha;
      }
    }

    // dashed preview of the whole curve
    const k = Math.round(n * P.drawn);
    ctx.setLineDash([4, 7]); ctx.strokeStyle = 'rgba(238,236,230,0.4)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i <= k; i++) i ? ctx.lineTo(pts[i].x, pts[i].y) : ctx.moveTo(pts[i].x, pts[i].y);
    ctx.stroke(); ctx.setLineDash([]);

    // the flown part glows in the brand gradient
    const m = Math.round(n * P.traced);
    if (m > 1) {
      const g = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[n].x, pts[n].y);
      g.addColorStop(0, '#3fe6c5'); g.addColorStop(0.55, '#8b6bff'); g.addColorStop(1, '#ffb84d');
      ctx.strokeStyle = g; ctx.lineWidth = 2.6; ctx.shadowColor = 'rgba(63,230,197,0.7)'; ctx.shadowBlur = 14;
      ctx.beginPath();
      for (let i = 0; i <= m; i++) i ? ctx.lineTo(pts[i].x, pts[i].y) : ctx.moveTo(pts[i].x, pts[i].y);
      ctx.stroke(); ctx.shadowBlur = 0;
    }

    // target marker
    if (P.drawn > 0.3) {
      const pulse = 6 + Math.sin(performance.now() / 160) * 2;
      ctx.strokeStyle = 'rgba(255,184,77,0.9)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(tx, ty, pulse + 6, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffb84d';
      ctx.beginPath(); ctx.arc(tx, ty, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* ---------- Trail particles ---------- */
  const ctx = trail.getContext('2d');
  let parts = [];
  let looping = false;
  const sizeTrail = () => {
    const d = Math.min(devicePixelRatio, 2);
    trail.width = innerWidth * d; trail.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  sizeTrail();

  function emitTrail(x, y, r) {
    for (let i = 0; i < 4; i++) {
      const sp = 0.6 + Math.random() * 1.4;
      parts.push({
        x, y,
        vx: -Math.cos(r) * sp + (Math.random() - 0.5) * 0.8,
        vy: -Math.sin(r) * sp + (Math.random() - 0.5) * 0.8,
        life: 1, decay: 0.018 + Math.random() * 0.02,
        size: 1.5 + Math.random() * 3.5,
        color: Math.random() < 0.55 ? '255,184,77' : Math.random() < 0.6 ? '63,230,197' : '139,107,255',
      });
    }
    loop();
  }
  function burst(x, y, n, hex) {
    const rgb = hex.match(/\w\w/g).map((h) => parseInt(h, 16)).join(',');
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, sp = 1.5 + Math.random() * 2.5;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, life: 1, decay: 0.03 + Math.random() * 0.02, size: 1.5 + Math.random() * 2, color: rgb });
    }
    loop();
  }
  function loop() {
    if (looping) return;
    looping = true;
    const step = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      drawPlot();
      ctx.globalCompositeOperation = 'lighter';
      parts = parts.filter((p) => (p.life -= p.decay) > 0);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.2);
        g.addColorStop(0, `rgba(${p.color},${p.life})`);
        g.addColorStop(1, `rgba(${p.color},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2); ctx.fill();
      }
      if (parts.length || plot) requestAnimationFrame(step);
      else { ctx.clearRect(0, 0, innerWidth, innerHeight); looping = false; }
    };
    requestAnimationFrame(step);
  }

  /* ---------- Speech bubble ---------- */
  let typer = null;
  let hideCall = null;
  function say(text, actions = [], { autoHide = 0, step = '' } = {}) {
    hideCall && hideCall.kill();
    bStep.textContent = step;
    bActions.innerHTML = '';
    actions.forEach(([label, fn, primary]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'agent-btn mono' + (primary ? ' agent-btn--primary' : '');
      b.textContent = label;
      b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
      bActions.appendChild(b);
    });
    // reserve the full text's space up front (invisible remainder) so the bubble never jumps while typing
    typer && typer.kill();
    bText.innerHTML = '<span class="typed"></span><span class="ghost"></span>';
    const typed = bText.firstChild, ghost = bText.lastChild;
    ghost.textContent = text;
    bText.setAttribute('aria-label', text);
    bubble.classList.add('show');
    placeBubble();
    const o = { n: 0 };
    typer = gsap.to(o, {
      n: text.length, duration: Math.min(1.6, text.length * 0.018), ease: 'none',
      onUpdate: () => {
        const k = Math.round(o.n);
        typed.textContent = text.slice(0, k);
        ghost.textContent = text.slice(k);
      },
    });
    if (autoHide) hideCall = gsap.delayedCall(autoHide, hideBubble);
  }
  function hideBubble() { bubble.classList.remove('show'); }

  function placeBubble() {
    const bw = bubble.offsetWidth, bh = bubble.offsetHeight, h = SIZE();
    let left = pos.x > innerWidth / 2 ? pos.x - bw + 30 : pos.x - 30;
    left = Math.max(12, Math.min(innerWidth - bw - 12, left));
    let top = pos.y - h * 0.62 - bh - 8;
    let below = false;
    if (top < 70) { top = pos.y + h * 0.62 + 8; below = true; }
    bubble.style.left = left + 'px';
    bubble.style.top = top + 'px';
    bubble.classList.toggle('below', below);
    bubble.style.setProperty('--ax', Math.max(18, Math.min(bw - 18, pos.x - left)) + 'px');
  }

  bubble.querySelector('.agent-bubble__x').addEventListener('click', () => { tourIndex = -1; hideBubble(); });

  /* ---------- Tour ---------- */
  const scrollTo = (sel) => new Promise((res) => {
    const target = sel === '#top' ? 0 : document.querySelector(sel);
    if (lenis) lenis.scrollTo(target, { duration: 1.5, onComplete: res, force: true });
    else { target === 0 ? scrollTo0() : target.scrollIntoView({ behavior: 'smooth' }); setTimeout(res, 900); }
  });
  const scrollTo0 = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  async function tourStep(i) {
    if (busy) return;
    if (i >= TOUR.length) { endTour(); return; }
    tourIndex = i;
    busy = true;
    hideBubble();
    const s = TOUR[i];
    const [fx, fy] = small() ? [0.78, Math.max(0.2, s.at[1])] : s.at;
    await Promise.all([scrollTo(s.target), fly(innerWidth * fx, innerHeight * fy)]);
    busy = false;
    if (tourIndex !== i) return;
    const last = i === TOUR.length - 1;
    say(s.text, last
      ? [['Fly home', endTour, true], ['Restart', () => tourStep(0)]]
      : [['Next stop →', () => tourStep(i + 1), true], ['End tour', endTour]],
    { step: `${i + 1}/${TOUR.length}` });
  }
  async function endTour() {
    tourIndex = -1;
    hideBubble();
    if (busy) return;
    busy = true;
    await flyHome();
    busy = false;
    say('Double-click anywhere and I’ll fly there. Click me if you want another tour.', [], { autoHide: 5 });
  }
  const home = () => ({ x: innerWidth - (small() ? 54 : 84), y: innerHeight - (small() ? 70 : 96) });
  const flyHome = () => { const h = home(); return fly(h.x, h.y); };

  /* ---------- Interaction ---------- */
  const interactive = (t) => t.closest('a, button, input, select, textarea, label, canvas, .agent, .agent-bubble, [contenteditable]');

  async function goTo(x, y) {
    if (busy) return;
    tourIndex = -1;
    busy = true;
    hideBubble();
    await fly(x, y);
    busy = false;
    el.style.visibility = 'hidden';
    const under = document.elementFromPoint(pos.x, pos.y);
    el.style.visibility = '';
    const sec = under && under.closest('section, footer');
    const key = sec ? (sec.id || [...sec.classList].find((c) => SPOTS[c]) || (sec.tagName === 'FOOTER' ? 'footer' : '')) : '';
    say(SPOTS[key] || 'Landed! Double-click somewhere else and I’ll fly there.', [['Take the tour', () => tourStep(0), true]], { autoHide: 7 });
  }

  document.addEventListener('mousedown', (e) => {
    if (e.detail > 1 && !interactive(e.target)) e.preventDefault(); // no word-selection on double-click
  });
  document.addEventListener('dblclick', (e) => {
    if (interactive(e.target)) return;
    window.getSelection && window.getSelection().removeAllRanges();
    goTo(e.clientX, e.clientY);
  });
  // double-tap on touch screens
  let lastTap = { t: 0, x: 0, y: 0 };
  document.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'touch' || interactive(e.target)) return;
    const now = performance.now();
    if (now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40) {
      lastTap.t = 0;
      goTo(e.clientX, e.clientY);
    } else lastTap = { t: now, x: e.clientX, y: e.clientY };
  });

  hit.addEventListener('click', () => {
    if (busy) return;
    if (bubble.classList.contains('show')) { hideBubble(); return; }
    gsap.fromTo(q('.a-arm--l'), { rotate: 0 }, { rotate: 150, transformOrigin: '50% 0%', duration: 0.25, yoyo: true, repeat: 3, ease: 'sine.inOut' });
    say('Hi, I’m Aero! Want a guided tour of Taron’s work?', [['Start tour', () => tourStep(0), true], ['Fly home', () => (bubble.classList.remove('show'), endTour())]]);
  });

  window.addEventListener('resize', () => {
    sizeTrail();
    const c = clampPt(pos.x, pos.y);
    pos.x = c.x; pos.y = c.y;
    gsap.set(el, { x: pos.x, y: pos.y, width: SIZE(), height: SIZE(), marginLeft: -SIZE() / 2, marginTop: -SIZE() / 2 });
    bubble.classList.contains('show') && placeBubble();
  });
  gsap.set(el, { width: SIZE(), height: SIZE(), marginLeft: -SIZE() / 2, marginTop: -SIZE() / 2 });

  /* ---------- Entrance ---------- */
  async function arrive() {
    busy = true;
    morph.progress(1);
    mode = 'jet';
    el.classList.add('is-jet');
    bob.pause();
    pos.x = -120; pos.y = innerHeight * 0.32;
    gsap.set(el, { x: pos.x, y: pos.y, autoAlpha: 1 });
    gsap.set(craft, { rotation: 10 });
    const h = home();
    // fly() would morph first; we're already a jet, so toJet is instant
    await fly(h.x, h.y);
    busy = false;
    gsap.fromTo(q('.a-arm--l'), { rotate: 0 }, { rotate: 150, transformOrigin: '50% 0%', duration: 0.25, yoyo: true, repeat: 3, ease: 'sine.inOut' });
    say('Hi, I’m Aero, your tour agent! Double-click anywhere and I’ll fly there — or let me show you around.',
      [['Start tour', () => tourStep(0), true], ['Explore solo', () => hideBubble()]], { autoHide: 12 });
  }

  return { arrive };
}
