// The 3D robot on the first screen and in the footer. Everything is modelled in code: no model files.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const INK = 0x16110e, SKY = 0x93d6ff, WHITE = 0xf8f3ee, LINE = 0xffb390;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// keys: [[p, value or array], ...], eased between keys
const track = keys => p => {
  let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  const [a, x] = keys[i], [b, y] = keys[i + 1], t = ease(a, b, p);
  return Array.isArray(x) ? x.map((v, k) => mix(v, y[k], t)) : mix(x, y, t);
};

/* ---------- Materials ---------- */
const mat = {
  shell: new THREE.MeshPhysicalMaterial({ color: WHITE, roughness: .34, clearcoat: .7, clearcoatRoughness: .18 }),
  ink: new THREE.MeshStandardMaterial({ color: 0x1d1714, roughness: .5, metalness: .1 }),
  lining: new THREE.MeshStandardMaterial({ color: 0x2a221e, roughness: .7, side: THREE.DoubleSide }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x0c0a0a, roughness: .12, clearcoat: 1, clearcoatRoughness: .05 }),
  glow: new THREE.MeshBasicMaterial({ color: SKY, toneMapped: false }),
  metal: new THREE.MeshStandardMaterial({ color: 0xd9d2cc, roughness: .3, metalness: 1 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xffa14a, roughness: .35, metalness: .7 }),
  board: new THREE.MeshStandardMaterial({ color: 0x1557e6, roughness: .5 }),
  ball: new THREE.MeshStandardMaterial({ color: 0xff9d3f, roughness: .72 }),
  line: new THREE.MeshBasicMaterial({ color: LINE, toneMapped: false }),
};
const mesh = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent?.add(o); return o; };

/* ---------- Robot ---------- */
const A = 1.18, B = .98, N = 2.35; // soft superellipse body
const prof = (t, k = 0) => { const c = Math.cos(t), s = Math.sin(t); return [(A + k) * Math.abs(c) ** (2 / N), (B + k) * Math.sign(s) * Math.abs(s) ** (2 / N)]; };
const lathe = (t0, t1, k = 0, n = 40) => new THREE.LatheGeometry(Array.from({ length: n + 1 }, (_, i) => { const [r, y] = prof(mix(t0, t1, i / n), k); return new THREE.Vector2(Math.max(r, .0001), y); }), 96);
const onBody = (lon, t, k) => { const [r, y] = prof(t, k); return new THREE.Vector3(Math.sin(lon) * r, y, Math.cos(lon) * r); };
// A rounded patch that hugs the body: the visor and the eyes
function patch(w, h, e, k, cx = 0, cy = 0, rings = 14, seg = 72) {
  const pos = [], idx = [];
  for (let i = 0; i <= rings; i++) for (let j = 0; j < seg; j++) {
    const a = j / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = i / rings;
    pos.push(...onBody(cx + Math.sign(c) * Math.abs(c) ** (2 / e) * w * q, cy + Math.sign(s) * Math.abs(s) ** (2 / e) * h * q, k * (i === rings ? .2 : 1)).toArray());
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg, c = a + seg, d = b + seg; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function buildRobot() {
  const bot = new THREE.Group(), T1 = .5, T0 = .33, part = () => { const g = new THREE.Group(); bot.add(g); return g; };
  const annulus = (t, y = 0) => { const [r, h] = prof(t); const g = new THREE.RingGeometry(r * .88, r, 96); g.rotateX(-Math.PI / 2); g.translate(0, h + y, 0); return g; };

  const cap = part();
  mesh(lathe(T1, Math.PI / 2), mat.shell, cap); mesh(lathe(T1, Math.PI / 2, -.07), mat.lining, cap); mesh(annulus(T1), mat.lining, cap);
  mesh(new THREE.CylinderGeometry(.3, .34, .07, 48), mat.ink, cap, 0, B + .01); mesh(new THREE.CylinderGeometry(.035, .045, .42, 16), mat.metal, cap, 0, B + .22);
  const tip = mesh(new THREE.SphereGeometry(.09, 24, 16), mat.glow, cap, 0, B + .47); tip.castShadow = false;

  const lidar = part(), [r0, y0] = prof(T0, -.045), y1 = prof(T1)[1], h = y1 - y0;
  mesh(new THREE.CylinderGeometry(r0 * .985, r0, h, 96, 1), mat.glass, lidar, 0, y0 + h / 2);
  const spin = new THREE.Group(); lidar.add(spin);
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, o = mesh(new THREE.BoxGeometry(.05, .07, .02), mat.glow, spin, Math.sin(a) * r0, y0 + h / 2, Math.cos(a) * r0); o.rotation.y = a; o.castShadow = false; }

  const core = part(); // glowing processor
  mesh(new THREE.CylinderGeometry(.62, .62, .07, 64), mat.metal, core, 0, .2); mesh(new THREE.CylinderGeometry(.5, .56, .1, 64), mat.ink, core, 0, .28);
  mesh(new THREE.BoxGeometry(.52, .1, .52), mat.gold, core, 0, .37); const chip = mesh(new THREE.BoxGeometry(.32, .06, .32), mat.glow, core, 0, .43); chip.castShadow = false;
  const deck = part(); // telemetry board
  mesh(new THREE.CylinderGeometry(.82, .82, .06, 64), mat.board, deck, 0, .02);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = i % 2 ? .52 : .62; const o = mesh(new THREE.BoxGeometry(.13, .1 + (i % 3) * .05, .2), i % 3 ? mat.ink : mat.gold, deck, Math.sin(a) * r, .1, Math.cos(a) * r); o.rotation.y = a; }

  const hull = part();
  mesh(lathe(-Math.PI / 2, T0), mat.shell, hull); mesh(lathe(-Math.PI / 2, T0, -.07), mat.lining, hull); mesh(annulus(T0), mat.lining, hull);
  const face = new THREE.Group(); hull.add(face);
  mesh(patch(.74, .36, 3.2, .035, 0, -.14), mat.glass, face);
  const eyes = [-1, 1].map(s => { const g = new THREE.Group(), o = mesh(patch(.105, .17, 2.6, .05, s * .27, -.12, 6, 40), mat.glow, g); o.castShadow = false; face.add(g); return g; });
  mesh(new THREE.CylinderGeometry(.42, .3, .12, 48), mat.ink, hull, 0, -B - .02);

  const pods = [0, 1, 2, 3].map(i => {
    const a = Math.PI / 4 + i * Math.PI / 2, g = part(), dir = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)); g.userData.dir = dir;
    const arm = mesh(new THREE.CapsuleGeometry(.1, .5, 8, 20), mat.ink, g, dir.x * 1.32, -.28, dir.z * 1.32); arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const gimbal = new THREE.Group(); gimbal.position.set(dir.x * 1.78, -.28, dir.z * 1.78); g.add(gimbal); g.userData.gimbal = gimbal;
    const v = (...p) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 48);
    mesh(v([.001, .36], [.12, .35], [.22, .29], [.29, .17], [.32, 0], [.31, -.16], [.27, -.28], [.22, -.29]), mat.shell, gimbal);
    mesh(v([.325, .06], [.335, .02], [.335, -.05], [.32, -.09]), mat.ink, gimbal);
    mesh(v([.2, -.2], [.2, -.3], [.25, -.42], [.22, -.42], [.15, -.3], [.001, -.26]), mat.ink, gimbal);
    const flame = new THREE.Group(); flame.position.y = -.4; gimbal.add(flame); g.userData.flame = flame;
    const cone = (r, l, m) => { const c = new THREE.ConeGeometry(r, l, 32, 1, true); c.rotateX(Math.PI); c.translate(0, -l / 2, 0); const o = new THREE.Mesh(c, m); flame.add(o); };
    cone(.17, 1, mat.glow); cone(.09, .62, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
    return g;
  });
  return { bot, cap, lidar, spin, core, deck, hull, face, eyes, pods, tip };
}

/* ---------- Ball, hoop, court ---------- */
const BR = .52;
function buildBall() {
  const g = new THREE.Group(); mesh(new THREE.SphereGeometry(BR, 48, 32), mat.ball, g);
  const seam = (r, x, ry) => { const o = mesh(new THREE.TorusGeometry(r, .014, 8, 72), mat.ink, g, x, 0, 0); o.rotation.y = ry; };
  seam(BR, 0, 0); seam(BR, 0, Math.PI / 2); for (const s of [-1, 1]) seam(BR * Math.sqrt(1 - .62 ** 2), s * BR * .62, Math.PI / 2);
  return g;
}
const HOOP = new THREE.Vector3(6.6, 0, -7), RIM = new THREE.Vector3(6.6, 5.3, -5.55), RR = .86;
function buildCourt(scene) {
  const hoop = new THREE.Group(); scene.add(hoop);
  mesh(new THREE.CylinderGeometry(.13, .16, 6, 24), mat.ink, hoop, HOOP.x, 3, HOOP.z - .5);
  mesh(new THREE.BoxGeometry(4.3, 2.7, .12), mat.ink, hoop, HOOP.x, 6.25, HOOP.z + .1); mesh(new THREE.BoxGeometry(4.08, 2.48, .14), mat.shell, hoop, HOOP.x, 6.25, HOOP.z + .11);
  for (const [w, h, x, y] of [[1.5, .09, 0, 6.65], [1.5, .09, 0, 5.65], [.09, 1.09, -.75, 6.15], [.09, 1.09, .75, 6.15]]) mesh(new THREE.BoxGeometry(w, h, .02), mat.ink, hoop, HOOP.x + x, y, HOOP.z + .19);
  const rim = mesh(new THREE.TorusGeometry(RR, .055, 14, 64), mat.ink, hoop, RIM.x, RIM.y, RIM.z); rim.rotation.x = Math.PI / 2;
  mesh(new THREE.BoxGeometry(.3, .1, .5), mat.ink, hoop, RIM.x, RIM.y, RIM.z - RR - .2);
  const K = 14;
  for (let i = 0; i < K; i++) for (const s of [-1, 1]) { const a = i / K * Math.PI * 2, pts = Array.from({ length: 7 }, (_, j) => { const l = j / 6, r = mix(RR, .52, l ** .7), b = a + s * l * 1.1; return new THREE.Vector3(RIM.x + Math.cos(b) * r, RIM.y - l * 1.15, RIM.z + Math.sin(b) * r); }); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, .018, 5), mat.shell, hoop); }

  const flat = (g, x, z) => { g.rotateX(-Math.PI / 2); const o = new THREE.Mesh(g, mat.line); o.position.set(x, .004, z); scene.add(o); return o; };
  const w = .13, x = 0; // key, free-throw circle and arc, centred under the robot's side of the court
  flat(new THREE.RingGeometry(3.1 - w, 3.1, 96), x, 0); flat(new THREE.PlaneGeometry(6.2, w), x, 0);
  for (const s of [-1, 1]) flat(new THREE.PlaneGeometry(w, 9), x + s * 3.1, -4.5);
  flat(new THREE.RingGeometry(10.5 - w, 10.5, 128), x, -5.5);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: 0x7a1c00, opacity: .42 })); ground.rotation.x = -Math.PI / 2; ground.position.y = .008; ground.receiveShadow = true; scene.add(ground); return hoop;
}

function environment(renderer) { // an orange studio with white soft boxes
  const s = new THREE.Scene(), box = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(0xfff1ea).multiplyScalar(.85);
  box(22, 22, 0, -9, 0, 0xff5b1f, .75); box(9, 7, -7, 8, 6, 0xffffff, 5); box(3, 10, 10, 3, 2, 0xffffff, 3.4); box(12, 3, 0, 7, -10, 0xdff2ff, 3); box(2, 8, -11, 1, -2, 0xffffff, 2);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}

/* ---------- Story: every pose follows one scroll value p, 0 to 1 ---------- */
const WIDE = {
  cam: track([[0, [-1.9, 2.5, 13.2]], [.1, [-1.9, 2.5, 13.2]], [.3, [-3.4, 10.4, 11.4]], [.42, [-3.4, 10.4, 11.4]], [.6, [-1.6, 3, 15.4]], [.74, [-1.6, 3, 15.4]], [.93, [2.4, 2.8, 9.8]], [1, [2.4, 2.8, 9.8]]]),
  aim: track([[0, [-2.9, 2.15, 0]], [.1, [-2.9, 2.15, 0]], [.3, [-3, 0, .2]], [.42, [-3, 0, .2]], [.6, [-2, 2.3, 0]], [.74, [-2, 2.3, 0]], [.93, [1.9, 4, -5.6]], [1, [1.9, 4, -5.6]]]),
};
const TALL = {
  cam: track([[0, [0, 2.8, 19.5]], [.1, [0, 2.8, 19.5]], [.3, [0, 17, 16]], [.42, [0, 17, 16]], [.6, [1.45, 3, 25]], [.74, [1.45, 3, 25]], [.93, [5.5, 3, 17]], [1, [5.5, 3, 17]]]),
  aim: track([[0, [0, 1.65, 0]], [.1, [0, 1.65, 0]], [.3, [0, -.6, 1.6]], [.42, [0, -.6, 1.6]], [.6, [1.45, 1, 0]], [.74, [1.45, 1, 0]], [.93, [5.35, 2.9, -5.6]], [1, [5.35, 2.9, -5.6]]]),
};
const OPEN = track([[.44, 0], [.6, 1], [.74, 1], [.84, 0]]), SCAN = track([[.1, .0], [.26, 1], [.42, 1], [.5, 0]]);

export function start({ canvas, story, foot, onProgress, labels, wires }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__poster });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, .5, 90);
  scene.environment = environment(renderer); scene.environmentIntensity = .8;
  const key = new THREE.DirectionalLight(0xffffff, 1.9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.bias = -.0004; key.shadow.normalBias = .03;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); scene.add(key, key.target);
  const rimL = new THREE.DirectionalLight(SKY, 1.6); rimL.position.set(7, 4, -8); scene.add(rimL);
  const hoop = buildCourt(scene);
  const R = buildRobot(); scene.add(R.bot);
  const carry = buildBall(); scene.add(carry);
  const still = [[-5.6, -4.6], [2.7, 2.1], [-2.6, -3.2], [3.7, -2.7], [-1.9, 2.2]].map(([x, z], i) => { const b = buildBall(); b.position.set(x, BR, z); b.rotation.set(i, i * 2, i * 3); scene.add(b); return b; });

  // LiDAR fan on the floor
  const RAYS = 180, fanPos = new Float32Array((RAYS + 1) * 3), fanIdx = []; for (let i = 0; i < RAYS; i++) fanIdx.push(0, i + 1, (i + 1) % RAYS + 1);
  const fanG = new THREE.BufferGeometry(); fanG.setAttribute('position', new THREE.BufferAttribute(fanPos, 3)); fanG.setIndex(fanIdx);
  const fan = new THREE.Mesh(fanG, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); fan.frustumCulled = false; fan.renderOrder = 1; scene.add(fan);
  const beamPos = new Float32Array(36 * 6), beamG = new THREE.BufferGeometry(); beamG.setAttribute('position', new THREE.BufferAttribute(beamPos, 3));
  const beams = new THREE.LineSegments(beamG, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false })); beams.frustumCulled = false; scene.add(beams);
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.075, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 36); dots.frustumCulled = false; scene.add(dots);

  const home = new THREE.Vector3(0, 1.95, 0), off = new THREE.Vector3(), vel = new THREE.Vector3(), acc = new THREE.Vector3(), pos = new THREE.Vector3(), tmp = new THREE.Vector3(), M = new THREE.Matrix4();
  const mouse = { x: 0, y: 0, on: false, lx: 0, ly: 0 }, balls = [];
  let W = 0, H = 0, tall = false, p = 0, goal = 0, place = 'top', seen = true, last = 0, time = 0, blink = 2, hit = 0, dpr = Math.min(devicePixelRatio || 1, 2), slow = 0, count = 0, turn = 0, spinK = 0;

  function size() {
    const b = canvas.parentElement.getBoundingClientRect(); if (!b.width) return;
    W = b.width; H = b.height; tall = W / H < .85; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  function read() {
    const s = story.getBoundingClientRect(), f = foot.getBoundingClientRect(), next = f.top < innerHeight ? 'foot' : 'top';
    if (next !== place && (next === 'foot' || s.bottom > 0)) { place = next; (next === 'foot' ? foot : story.querySelector('.stage')).prepend(canvas); balls.splice(0).forEach(b => scene.remove(b.o)); off.set(0, 0, 0); vel.set(0, 0, 0); size(); }
    goal = clamp(-s.top / (s.height - innerHeight)); seen = place === 'foot' ? f.bottom > 0 : s.bottom > 0;
  }
  function toss(sx) {
    if (p > .5 && place === 'top') return; if (balls.length > 5) { scene.remove(balls.shift().o); }
    const o = buildBall(), side = sx ?? (count++ % 2 ? 1 : -1); scene.add(o); o.position.set(pos.x + side * (tall ? 4 : 5.5), 1.4 + Math.random(), pos.z + 3.5);
    const t = .75, v = new THREE.Vector3((pos.x - o.position.x) / t, (pos.y - o.position.y) / t + .5 * 12 * t, (pos.z - o.position.z) / t); balls.push({ o, v, life: 0 });
  }
  function physics(dt, free) {
    acc.copy(off).multiplyScalar(-26).addScaledVector(vel, -6.5);
    if (mouse.on && free > 0) { // the cursor pushes in the plane that faces the camera
      tmp.copy(pos).project(camera); const dx = (tmp.x - mouse.x) * W / H, dy = tmp.y - mouse.y, d = Math.hypot(dx, dy) || .01, k = .62;
      if (d < k) { const f = (1 - d / k) ** 1.2 * 95 * free; acc.x += (dx / d || 1) * f; acc.y += Math.max(-.25, dy / d) * f * .55; acc.z -= f * .45; }
    }
    for (const b of balls) {
      b.life += dt; b.v.y -= 12 * dt; b.o.position.addScaledVector(b.v, dt);
      if (b.o.position.y < BR && b.v.y < 0) { b.o.position.y = BR; b.v.y *= -.68; b.v.x *= .86; b.v.z *= .86; }
      b.o.rotation.z -= b.v.x * dt / BR; b.o.rotation.x += b.v.z * dt / BR;
      tmp.copy(pos).sub(b.o.position); const d = tmp.length(), near = 1.3 + BR;
      if (d < 3.6 && free > 0 && b.life < 3) { const f = (1 - d / 3.6) * 130 * free, side = Math.abs(b.v.z) > .5 ? -Math.sign(b.v.x || 1) : Math.sign(tmp.x || 1); acc.x += side * -f * .35 + tmp.x / d * f * .3; acc.y += f * .75; acc.z -= f * .15; }
      if (d < near) { tmp.normalize(); b.o.position.copy(pos).addScaledVector(tmp, -near); const n = b.v.dot(tmp); if (n > 0) b.v.addScaledVector(tmp, -1.6 * n); vel.addScaledVector(tmp, 1.2); hit = 1; }
    }
    vel.addScaledVector(acc, dt); off.addScaledVector(vel, dt);
    off.x = clamp(off.x, -1.5, 1.7); off.y = clamp(off.y, -.35, 1.5); off.z = clamp(off.z, -2.4, 1);
  }
  function frame(now) {
    requestAnimationFrame(frame); read(); if (!seen || document.hidden || !W) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; time += dt; p += (goal - p) * (1 - Math.exp(-7 * dt)); if (Math.abs(goal - p) < .0004) p = goal;
    const end = place === 'foot', q = end ? 0 : p, open = end ? 0 : OPEN(q), scan = end ? 0 : SCAN(q), free = end ? 1 : 1 - ease(.42, .5, q), fly = end ? 0 : ease(.76, .94, q);
    for (let i = 0; i < 4; i++) physics(dt / 4, free);
    for (let i = balls.length; i--;) if (balls[i].life > 5 || balls[i].o.position.length() > 24 || free === 0) { scene.remove(balls[i].o); balls.splice(i, 1); }

    // pose
    pos.copy(home).add(tmp.copy(off).multiplyScalar(free)); pos.y += Math.sin(time * 1.7) * .07 + open * .3;
    const park = tmp.set(RIM.x - 2.35, RIM.y - .15, RIM.z + .5); pos.lerp(park, fly); pos.y += Math.sin(fly * Math.PI) * .8;
    R.bot.position.copy(pos);
    mouse.lx = mix(mouse.lx, mouse.on ? mouse.x : 0, 1 - Math.exp(-6 * dt)); mouse.ly = mix(mouse.ly, mouse.on ? mouse.y : 0, 1 - Math.exp(-6 * dt));
    tmp.copy(pos).project(camera); const lookX = clamp(mouse.on ? mouse.lx - tmp.x : 0, -1, 1), lookY = clamp(mouse.on ? mouse.ly - tmp.y : 0, -1, 1), calm = 1 - open;
    turn = mix(turn, lookX * .75 * calm + (tall ? 0 : -.22) * (1 - fly) + open * .5 + fly * .75 + scan * -.15, 1 - Math.exp(-7 * dt));
    R.bot.rotation.set(-lookY * .28 * calm + vel.z * .06 * free, turn + ease(.46, .64, q) * Math.PI * 2, clamp(-vel.x * .09 * free, -.5, .5) - fly * .2 * (1 - ease(.95, 1, q)), 'YXZ');
    R.cap.position.y = open * 1.75; R.lidar.position.y = open * 1.02; R.core.position.y = open * .5; R.deck.position.y = open * .1; R.hull.position.y = open * -1.05;
    for (const g of R.pods) {
      const d = g.userData.dir; g.position.set(d.x * open * .55, open * -1.05, d.z * open * .55);
      const push = free * clamp(Math.hypot(acc.x, acc.z) / 40); g.userData.gimbal.rotation.set(clamp(acc.z * .012, -.5, .5) * free, 0, clamp(-acc.x * .012, -.5, .5) * free);
      const f = (.5 + push * 1 + Math.max(0, acc.y) * .014 * free + fly * (1 - fly) * 3) * (1 - open) * (.92 + Math.random() * .16); g.userData.flame.scale.set(.8 + push * .4, Math.max(.001, f), .8 + push * .4); g.userData.flame.visible = f > .03;
    }
    spinK += dt * (1 + scan * 4); R.spin.rotation.y = spinK;
    blink -= dt; if (blink < -.14) blink = 2 + Math.random() * 3; hit = Math.max(0, hit - dt * 1.6);
    const lid = blink < 0 ? .1 : hit > 0 ? mix(1, .3, Math.min(1, hit * 2)) : 1;
    for (const e of R.eyes) { const y = -.17; e.scale.y = lid; e.position.y = y * (1 - lid); }
    R.face.rotation.set(-lookY * .1 * calm, lookX * .16 * calm, 0);

    // the dunk
    const go = ease(.9, .965, q), drop = clamp((q - .955) / .045); carry.visible = !end && q > .72;
    tmp.copy(pos); tmp.y += B + .62 + BR; if (carry.visible) {
      carry.position.copy(tmp).lerp(new THREE.Vector3(RIM.x, RIM.y + .5, RIM.z), go); carry.position.y += Math.sin(go * Math.PI) * 1.1; if (go >= 1) carry.position.y -= drop * 3.2;
      carry.scale.setScalar(ease(.72, .8, q)); carry.rotation.set(q * 30, q * 12, 0);
    }
    hoop.visible = !end && q > .74; hoop.position.y = -9.5 * (1 - ease(.75, .88, q)); for (const b of still) { const k = 1 - ease(.44, .54, q); b.visible = !end && k > .01; b.scale.setScalar(k); b.position.y = BR * k; }

    // LiDAR
    fan.visible = beams.visible = dots.visible = scan > .01;
    if (fan.visible) {
      const objs = [...still, ...balls.filter(b => b.o.position.y < 2).map(b => b.o)], max = (tall ? 4.6 : 5.6) * scan, by = R.bot.position.y + .42;
      const cast = a => { const dx = Math.sin(a), dz = Math.cos(a); let t = max, h = false; for (const o of objs) { const fx = o.position.x - pos.x, fz = o.position.z - pos.z, k = fx * dx + fz * dz, m = fx * fx + fz * fz - k * k; if (k > 0 && m < BR * BR) { const s = k - Math.sqrt(BR * BR - m); if (s < t) { t = s; h = true; } } } return [pos.x + dx * t, pos.z + dz * t, h]; };
      fanPos.set([pos.x, .02, pos.z], 0); for (let i = 0; i < RAYS; i++) { const [x, z] = cast(i / RAYS * Math.PI * 2); fanPos.set([x, .02, z], (i + 1) * 3); } fanG.attributes.position.needsUpdate = true; fan.material.opacity = .26 * scan;
      for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2 + spinK * .12, [x, z, h] = cast(a), ry = h ? BR : .03; beamPos.set([pos.x + Math.sin(a) * 1.15, by, pos.z + Math.cos(a) * 1.15, x, ry, z], i * 6); const s = h ? 1.5 : .8; dots.setMatrixAt(i, M.makeScale(s, s, s).setPosition(x, ry, z)); }
      beamG.attributes.position.needsUpdate = true; dots.instanceMatrix.needsUpdate = true; beams.material.opacity = .55 * scan;
    }

    // camera
    const S = tall ? TALL : WIDE; if (end) { camera.position.set(0, 2.5, 13.4); camera.lookAt(0, 1.9, 0); } else { const c = S.cam(q), a = S.aim(q), fit = tall ? 1 : Math.max(1, 1.5 / (W / H)); camera.position.set(c[0] + mouse.lx * .25, c[1] + mouse.ly * .12, c[2]); if (fit > 1) { tmp.set(...a); camera.position.sub(tmp).multiplyScalar(fit).add(tmp); } camera.lookAt(...a); }
    key.target.position.copy(pos).setY(0); key.position.copy(key.target.position).add(tmp.set(-5, 13, 7));
    renderer.render(scene, camera); onProgress?.(end ? 1 : q, end);

    // labels follow the parts
    if (labels && !end) {
      const on = open > .93; labels.parentElement.classList.toggle('on', on); if (on) {
        const at = [[R.lidar, .45, 1.1], [R.core, .32, .6], [R.deck, .03, .82], [R.pods[0], -.8, 1.78]];
        const edge = tmp.set(1.15, .45, 0).applyMatrix4(M.makeTranslation(R.bot.position.x, R.bot.position.y + R.lidar.position.y, R.bot.position.z)).project(camera).x, lx = Math.min((edge + 1) / 2 * W + (tall ? 46 : 60), W - (tall ? 158 : 185));
        at.forEach(([g, y, r], i) => { tmp.set(i === 3 ? g.userData.dir.x * r : 0, y, i === 3 ? g.userData.dir.z * r : 0); g.localToWorld(tmp); if (i < 3) tmp.set(R.bot.position.x + r, tmp.y, R.bot.position.z); tmp.project(camera); const x = (tmp.x + 1) / 2 * W, Y = (1 - tmp.y) / 2 * H; labels.children[i].style.transform = `translate(${lx}px,${Y - 11}px)`; wires.children[i].setAttribute('d', `M${x} ${Y}H${lx - 8}`); if (i === 3) { const ly = Y + (tall ? 34 : 46), l3 = Math.min(x + 12, W - 160); labels.children[3].style.transform = `translate(${l3}px,${ly - 11}px)`; wires.children[3].setAttribute('d', `M${x} ${Y}V${ly + (l3 < x ? -14 : 10)}`); } });
      }
    }
    // stay fast: lower the sharpness once or twice if frames are slow
    if (dt > .028) slow++; else slow = Math.max(0, slow - .5); if (slow > 45 && dpr > 1 && !window.__poster) { dpr = Math.max(1, dpr * .75); slow = 0; size(); }
  }
  const at = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2]; };
  for (const el of [story, foot.closest('footer')]) {
    el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { [mouse.x, mouse.y] = at(e); mouse.on = true; } });
    el.addEventListener('pointerleave', () => mouse.on = false);
  }
  canvas.addEventListener('click', e => toss(at(e)[0] < 0 ? -1 : 1));
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  new ResizeObserver(size).observe(story.querySelector('.stage')); new ResizeObserver(size).observe(foot); addEventListener('resize', size);
  size(); read(); p = goal; renderer.compile(scene, camera); requestAnimationFrame(frame);
  return { toss, jump: v => { p = goal = v; } };
}
