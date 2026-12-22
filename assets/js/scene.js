// Particle field that morphs between "formations" as the visitor scrolls.
// noise → globe → response surface → career helix → ROI bars → knot
import * as THREE from 'three';

const TAU = Math.PI * 2;

function gauss() {
  // Box–Muller
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
}

const shapes = {
  noise(n) {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      a[i * 3] = gauss() * 3.6;
      a[i * 3 + 1] = gauss() * 2.0;
      a[i * 3 + 2] = gauss() * 2.6;
    }
    return a;
  },
  globe(n) {
    const a = new Float32Array(n * 3);
    const g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const shell = i % 9 === 0 ? 1.55 : 1; // a faint outer orbit shell
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = g * i;
      const R = 2.9 * shell;
      a[i * 3] = Math.cos(t) * r * R;
      a[i * 3 + 1] = y * R;
      a[i * 3 + 2] = Math.sin(t) * r * R;
    }
    return a;
  },
  wave(n) {
    const a = new Float32Array(n * 3);
    const side = Math.ceil(Math.sqrt(n));
    for (let i = 0; i < n; i++) {
      const gx = (i % side) / side - 0.5;
      const gz = Math.floor(i / side) / side - 0.5;
      const x = gx * 15, z = gz * 15;
      // a saturating response surface with ripples
      const r = Math.sqrt(x * x + z * z);
      const y = 1.4 * Math.sin(r * 0.9) / (1 + r * 0.25) + 0.25 * Math.sin(x * 0.7) * Math.cos(z * 0.6);
      a[i * 3] = x;
      a[i * 3 + 1] = y - 1.2;
      a[i * 3 + 2] = z;
    }
    return a;
  },
  helix(n) {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const k = Math.random();
      const x = (Math.random() - 0.5) * 18;
      const t = x * 0.75;
      let y, z;
      if (k < 0.42) { y = Math.cos(t) * 1.5; z = Math.sin(t) * 1.5; }
      else if (k < 0.84) { y = Math.cos(t + Math.PI) * 1.5; z = Math.sin(t + Math.PI) * 1.5; }
      else {
        // rungs
        const step = Math.round(x / 0.8) * 0.8, tt = step * 0.75, s = Math.random() * 2 - 1;
        y = Math.cos(tt) * 1.5 * s; z = Math.sin(tt) * 1.5 * s;
        a[i * 3] = step; a[i * 3 + 1] = y; a[i * 3 + 2] = z;
        continue;
      }
      a[i * 3] = x + gauss() * 0.04;
      a[i * 3 + 1] = y + gauss() * 0.06;
      a[i * 3 + 2] = z + gauss() * 0.06;
    }
    return a;
  },
  bars(n) {
    const a = new Float32Array(n * 3);
    const cols = 9, rows = 4;
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols) % rows;
      const s = (c + 1) / cols;
      const h = 5.2 * (Math.pow(s, 2) / (Math.pow(s, 2) + 0.12)) * (0.75 + r * 0.08); // Hill-shaped heights
      const w = 0.62;
      a[i * 3] = (c - (cols - 1) / 2) * 1.05 + (Math.random() - 0.5) * w;
      a[i * 3 + 1] = Math.random() * h - 2.8;
      a[i * 3 + 2] = (r - (rows - 1) / 2) * 1.05 + (Math.random() - 0.5) * w;
    }
    return a;
  },
  knot(n) {
    const a = new Float32Array(n * 3);
    const p = 2, q = 3;
    for (let i = 0; i < n; i++) {
      const t = Math.random() * TAU;
      const r = 2 + Math.cos(q * t);
      const cx = r * Math.cos(p * t), cy = r * Math.sin(p * t), cz = -Math.sin(q * t);
      const tube = 0.38 * Math.sqrt(Math.random());
      const ang = Math.random() * TAU;
      a[i * 3] = cx * 1.05 + Math.cos(ang) * tube;
      a[i * 3 + 1] = cy * 1.05 + Math.sin(ang) * tube;
      a[i * 3 + 2] = cz * 1.05 + Math.cos(ang + 1.3) * tube;
    }
    return a;
  },
};

// Per-formation pose: group offset, tilt and spin speed.
const poses = {
  noise: { x: 1.6, y: 0, rx: 0.1, spin: 0.05, scale: 1 },
  globe: { x: 3.4, y: 0, rx: 0.35, spin: 0.12, scale: 1 },
  wave:  { x: 0, y: -0.6, rx: 0.55, spin: 0.04, scale: 1 },
  helix: { x: 0, y: -0.3, rx: 0.2, spin: 0.0, scale: 1 },
  bars:  { x: 2.6, y: 0.1, rx: 0.42, spin: 0.08, scale: 0.9 },
  knot:  { x: 3.0, y: 0, rx: 0.3, spin: 0.15, scale: 1 },
};

export function createScene(canvas) {
  const mobile = window.matchMedia('(max-width: 820px)').matches;
  const COUNT = mobile ? 7000 : 16000;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio, mobile ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 11);

  const targets = {};
  for (const k of Object.keys(shapes)) targets[k] = shapes[k](COUNT);

  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(targets.noise);
  // start exploded so the loader → hero intro "condenses" the cloud
  for (let i = 0; i < pos.length; i++) pos[i] *= 3.2;
  const rand = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) rand[i] = Math.random();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));

  const uniforms = {
    uTime: { value: 0 },
    uSize: { value: mobile ? 3.0 : 2.7 },
    uPR: { value: dpr },
    uScatter: { value: 0 },
    uMouse: { value: new THREE.Vector3(99, 99, 0) },
    uC1: { value: new THREE.Color('#3fe6c5') },
    uC2: { value: new THREE.Color('#8b6bff') },
    uC3: { value: new THREE.Color('#ffb84d') },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime, uSize, uPR, uScatter;
      uniform vec3 uMouse;
      attribute float aRand;
      varying float vRand;
      varying float vFade;
      void main() {
        vec3 p = position;
        float t = uTime * 0.6;
        p += 0.05 * vec3(sin(t + aRand * 40.0), cos(t * 1.1 + aRand * 30.0), sin(t * 0.9 + aRand * 20.0));
        // scroll velocity scatters the field a little
        p += uScatter * (aRand - 0.5) * vec3(1.6, 3.0, 1.6);
        vec4 world = modelMatrix * vec4(p, 1.0);
        // mouse repulsion in world space (xy plane)
        vec2 d = world.xy - uMouse.xy;
        float dist = length(d);
        float push = smoothstep(1.8, 0.0, dist) * 0.9;
        world.xy += normalize(d + 1e-4) * push;
        vec4 mv = viewMatrix * world;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * uPR * (0.5 + aRand * 1.1) * (9.0 / -mv.z);
        vRand = aRand;
        vFade = smoothstep(22.0, 6.0, -mv.z);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uC1, uC2, uC3;
      varying float vRand;
      varying float vFade;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.05, d);
        vec3 c = mix(uC1, uC2, smoothstep(0.15, 0.75, vRand));
        c = mix(c, uC3, smoothstep(0.88, 1.0, vRand));
        gl_FragColor = vec4(c, a * 0.95 * vFade);
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  const group = new THREE.Group();
  group.add(points);
  scene.add(group);

  let current = 'noise';
  let pose = { ...poses.noise };
  const live = { x: 0, y: 0, rx: 0, scale: 1 };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let spinAcc = 0;
  let morph = 0.02; // morph speed; bumped on each formation change

  function setShape(name) {
    if (!targets[name] || name === current) return;
    current = name;
    pose = { ...poses[name] };
    morph = 0.012;
  }

  let hasMouse = false;
  function onMouse(nx, ny) { mouse.tx = nx; mouse.ty = ny; hasMouse = true; }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const narrow = () => window.innerWidth < 900;
  const tmp = new THREE.Vector3();
  let last = performance.now();

  function tick(scrollVel = 0) {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    uniforms.uTime.value += dt;

    // morph positions toward the active formation
    morph = Math.min(morph + dt * 0.02, 0.06);
    const target = targets[current];
    const arr = geo.attributes.position.array;
    for (let i = 0; i < COUNT; i++) {
      const k = morph * (0.55 + rand[i] * 0.9);
      const j = i * 3;
      arr[j] += (target[j] - arr[j]) * k;
      arr[j + 1] += (target[j + 1] - arr[j + 1]) * k;
      arr[j + 2] += (target[j + 2] - arr[j + 2]) * k;
    }
    geo.attributes.position.needsUpdate = true;

    // pose
    const px = narrow() ? 0 : pose.x;
    live.x += (px - live.x) * 0.04;
    live.y += (pose.y - live.y) * 0.04;
    live.rx += (pose.rx - live.rx) * 0.04;
    live.scale += ((narrow() ? pose.scale * 0.75 : pose.scale) - live.scale) * 0.04;
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;
    spinAcc += pose.spin * dt;

    group.position.set(live.x, live.y, 0);
    group.scale.setScalar(live.scale);
    group.rotation.x = live.rx + mouse.y * 0.18;
    group.rotation.y = spinAcc + mouse.x * 0.35;

    // project mouse to z=0 plane
    if (hasMouse) {
      tmp.set(mouse.tx, -mouse.ty, 0.5).unproject(camera).sub(camera.position).normalize();
      const dist = -camera.position.z / tmp.z;
      uniforms.uMouse.value.copy(camera.position).add(tmp.multiplyScalar(dist));
    }

    const s = Math.min(Math.abs(scrollVel) * 0.012, 0.6);
    uniforms.uScatter.value += (s - uniforms.uScatter.value) * 0.1;

    camera.position.x = mouse.x * 0.3;
    camera.position.y = -mouse.y * 0.2;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  return { setShape, onMouse, resize, tick };
}
