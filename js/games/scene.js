// عالم اللعبة: إضاءة وظلال وخامات وأسلاك مرنة ومفك وشرر. كل الرسوم مولّدة هنا.
import * as T from '../../vendor/three.module.min.js';

export { T };
export const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const ease = k => k * k * (3 - 2 * k);
const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

/* ---------- الخامات ---------- */
const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0, ...o });
export const M = {
  white: () => std(0xf4f2ec, { roughness: 0.32 }), navy: () => std(0x1d3a63, { roughness: 0.4 }), dark: () => std(0x14181f, { roughness: 0.7 }), box: () => std(0x2f6fb0, { roughness: 0.6, side: T.DoubleSide }),
  steel: () => std(0xc9ccd0, { metalness: 0.95, roughness: 0.34 }), brass: () => std(0xd8a94a, { metalness: 1, roughness: 0.28 }), copper: () => std(0xd97b45, { metalness: 1, roughness: 0.3 }), orange: () => std(0xf28322, { roughness: 0.38 }), std,
};
const shapeOf = (w, h, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
const hole = ([x, y, w, h, r = 0.05]) => { const p = shapeOf(w, h, r); return new T.Path(p.getPoints(6).map(q => q.add(new T.Vector2(x, y))).reverse()); };
/** لوح مدوّر الحواف، سطحه الخلفي عند z=0. holes: ‏[x, y, w, h, r]. */
export function slab(w, h, d, r, mt, p = [0, 0, 0], holes = [], bevel = 0.05) {
  const s = shapeOf(w - 2 * bevel, h - 2 * bevel, r); s.holes = holes.map(q => hole([q[0], q[1], q[2] + 2 * bevel, q[3] + 2 * bevel, (q[4] ?? 0.05) + bevel]));
  const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.01, d - 2 * bevel), bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, bevel);
  return sit(new T.Mesh(g, mt), p);
}
const sit = (o, p) => { o.position.set(...p); o.castShadow = o.receiveShadow = true; return o; };
export const rod = (r, l, mt, p = [0, 0, 0], ax = 'z', r2 = r, n = 28) => { const g = new T.CylinderGeometry(r, r2, l, n); if (ax === 'z') g.rotateX(Math.PI / 2); if (ax === 'x') g.rotateZ(Math.PI / 2); return sit(new T.Mesh(g, mt), p); };
export const orb = (r, mt, p = [0, 0, 0]) => sit(new T.Mesh(new T.SphereGeometry(r, 28, 20), mt), p);
export const group = (...a) => { const g = new T.Group(); if (a.length) g.add(...a); return g; };
/** كتابة على سطح. EARTH يرسم رمز الأرضي. */
export function mark(text, s, p, color = '#fff') {
  const t = paint(128, 128, c => { c.strokeStyle = c.fillStyle = color; if (text === 'EARTH') { c.lineWidth = 9; c.beginPath(); for (const [a, b, d, e] of [[64, 16, 64, 58], [22, 58, 106, 58], [38, 78, 90, 78], [52, 98, 76, 98]]) { c.moveTo(a, b); c.lineTo(d, e); } c.stroke(); } else { c.font = `700 ${text.length > 1 ? 150 / text.length : 84}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 64, 68); } });
  const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.position.set(...p); return m;
}
/** برغي بحزّ متقاطع: out مقدار بروزه قبل الشد. */
export function screw(p, r = 0.2, out = 0.16) {
  const cut = M.dark(), g = group(rod(r, 0.1, M.steel(), [0, 0, 0.02]), rod(r * 0.45, 0.4, M.steel(), [0, 0, -0.2])), a = new T.Mesh(new T.BoxGeometry(r * 1.35, r * 0.24, 0.03), cut), b = new T.Mesh(new T.BoxGeometry(r * 0.24, r * 1.35, 0.03), cut);
  a.position.z = b.position.z = 0.062; g.add(a, b); g.position.set(...p); g.rotation.z = Math.random() * 3; g.z0 = p[2]; g.k = 0;
  g.turn = k => { g.k = k; g.position.z = g.z0 + out * (1 - k); g.rotation.z -= 0.0; }; g.turn(0); return g;
}

/* ---------- سلك مرن ---------- */
const HUE = { L: 0x7a4326, N: 0x1f5fd6, K: 0xe8761a, B: 0x23262c, G: 0x9aa1a8, V: 0x8450c0, R: 0xc62f2b };
export function cord(scene, { root, home, hue, r = 0.17, lead = [0, 0, 1], free = [0, -1, 0.12], arch = [0, 0] }) {
  const skin = hue === 'E' ? std(0xffffff, { roughness: 0.4, map: paint(8, 64, (c, w, h) => { c.fillStyle = '#1f9a45'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3d21b'; for (let i = 0; i < 4; i++) c.fillRect(0, h * (i / 4), w, h * 0.09); }) }) : std(HUE[hue] ?? hue, { roughness: 0.38 });
  const body = sit(new T.Mesh(new T.BufferGeometry(), skin), [0, 0, 0]), end = rod(r / 2, 0.5, M.copper(), [0, 0, 0], 'y'); body.frustumCulled = false; scene.add(body, end);
  const o = { hue, tip: v3(...home), home: v3(...home), free: v3(...free).normalize(), dir: v3(...free).normalize(), at: '', body, end, slack: 1 };
  const R0 = o.root = v3(...root), OUT = v3(...lead).normalize(), UP = v3(0, ...arch),   // arch: رفع قوس السلك وتقديمه حتى لا يخترق جاره
    up = v3(0, 1, 0), was = v3(1e6); let had = 1;
  o.draw = force => {
    if (!force && was.distanceToSquared(o.tip) < 1e-7 && had === o.slack) return; was.copy(o.tip); had = o.slack;   // slack: طول الارتخاء، يقل حين يُطوى السلك في العلبة
    const d = R0.distanceTo(o.tip), a = R0.clone().addScaledVector(OUT, (0.9 + d * 0.32) * o.slack), b = o.tip.clone().addScaledVector(o.dir, -(0.5 + d * 0.32) * o.slack); a.addScaledVector(UP, o.slack); b.addScaledVector(UP, o.slack);
    body.geometry.dispose(); body.geometry = new T.TubeGeometry(o.curve = new T.CubicBezierCurve3(R0.clone(), a, b, o.tip.clone()), 44, r, 14);
    end.position.copy(o.tip).addScaledVector(o.dir, 0.24); end.quaternion.setFromUnitVectors(up, o.dir);
  };
  o.show = k => { if (k) o.slack = 1; body.visible = end.visible = k; };
  return o;
}

/** هل الموقع بالمظهر الفاتح؟ خلفية المشهد والمخططات تتبعه. */
export const bright = () => { const t = document.documentElement.dataset.theme; return t ? t === 'light' : !matchMedia('(prefers-color-scheme: dark)').matches; };
/* ---------- المسرح ---------- */
export function world(canvas, { still, holes }) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.5, 320); S.background = new T.Color(bright() ? 0xe9eef5 : 0x0b1018);
  // محيط بسيط تنعكس منه المعادن
  const E = new T.Scene(), glow = (c, p, s) => { const m = new T.Mesh(new T.BoxGeometry(...s), new T.MeshBasicMaterial({ color: c })); m.position.set(...p); E.add(m); };
  E.background = new T.Color(0x59606b); glow(0xffffff, [-6, 7, 5], [6, 1, 6]); glow(0xfff0d8, [8, 2, 5], [1, 6, 5]); glow(0x222831, [0, -8, 0], [20, 1, 20]);
  const pm = new T.PMREMGenerator(R), env = pm.fromScene(E, 0.03); S.environment = env.texture; pm.dispose();
  const sun = new T.DirectionalLight(0xfff3e0, 2.6); sun.position.set(-6, 9, 13); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.07;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); S.add(sun, sun.target);
  const fill = new T.HemisphereLight(0xffffff, 0x9a8f80, 0.35); S.add(fill);
  // جدار بلياسة خشنة وفتحات العلب
  const N = 256, rough = paint(N, N, c => { const im = c.createImageData(N, N); for (let i = 0; i < N * N; i++) { const n = 128 + (Math.random() - 0.5) * 46 + 14 * Math.sin(i % N / 9) * Math.cos(Math.floor(i / N) / 11); im.data.set([n, n, n, 255], i * 4); } c.putImageData(im, 0, 0); c.filter = 'blur(1.2px)'; c.drawImage(c.canvas, 0, 0); });
  rough.wrapS = rough.wrapT = T.RepeatWrapping; rough.repeat.set(0.22, 0.22); rough.colorSpace = T.NoColorSpace;
  const ws = shapeOf(260, 100, 0.01); ws.holes = holes.map(hole);
  const wall = new T.Mesh(new T.ShapeGeometry(ws), std(holes.length || bright() ? 0xd9d3c7 : 0x5d6672, { roughness: 0.95, bumpMap: rough, bumpScale: 1.6 })); wall.receiveShadow = true; S.add(wall);

  const sparks = Array.from({ length: 70 }, (_, i) => { const b = new T.Mesh(new T.SphereGeometry(0.035 + (i % 4) * 0.012, 6, 5), new T.MeshBasicMaterial({ color: [0xffe9a8, 0xffb347, 0xff7a1a, 0xbfe3ff][i % 4], toneMapped: false })); b.visible = false; b.v = v3(); S.add(b); return b; });
  const smoke = Array.from({ length: 16 }, () => { const b = new T.Mesh(new T.SphereGeometry(0.3, 12, 10), new T.MeshBasicMaterial({ color: 0x777777, transparent: true, opacity: 0, depthWrite: false })); b.visible = false; S.add(b); return b; });
  const arcs = Array.from({ length: 4 }, () => { const b = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xcfe6ff, toneMapped: false })); b.visible = false; S.add(b); return b; });
  const blast = new T.PointLight(0xaed4ff, 0, 30, 1.6); S.add(blast);

  // المفك: رأسه عند الأصل ومقبضه نحو اللاعب
  const driver = group(rod(0.07, 1.9, M.steel(), [0, 0, 0.95]), rod(0.3, 1.9, M.orange(), [0, 0, 2.8], 'z', 0.3, 8), rod(0.2, 0.3, M.navy(), [0, 0, 1.85], 'z', 0.3), rod(0.31, 0.25, M.navy(), [0, 0, 3.8], 'z', 0.27, 8)), hand = group(driver); hand.rotation.set(0.42, 0.62, 0); hand.visible = false; S.add(hand);

  const look = v3(), want = v3(), span = { w: 7, h: 10, W: 7, H: 10 }, tasks = []; let W = 1, H = 1, pad = 0, shake = 0, dark = 0, darkTo = 0, t = 0, burst = 0, puff = 0, arc = null, sun0 = 2.6, pace = 4, clear = 0, clearTo = 0, reach = 9, side = 0, sideTo = 0, tilt = 0, tiltTo = 0, mag = 1, unit = 1; const pan = { x: 0, y: 0 }; const glassy = [wall.material];
  const api = {
    S, R, cam, sun, still, get dark() { return darkTo; },
    /** إطار الكاميرا: مركز على الجدار وعرض وارتفاع يجب أن يظهرا. from: ميل الكاميرا إلى اليسار ليظهر الجدار الأيمن. */
    view(x, y, w, h, now, p = 4, from = 0, over = 0) { if (Math.abs(want.x - x) + Math.abs(want.y - y) + Math.abs(span.W - w) + Math.abs(span.H - h) > 0.01) api.zoom(0); pace = p; sideTo = from; tiltTo = over; if (now) { side = from; tilt = over; } want.set(x, y, 0); span.W = w; span.H = h; if (now) { look.copy(want); span.w = w; span.h = h; } },
    /** تكبير بمقدار k حول نقطة الشاشة (x, y). k = 0 يعيد الأصل. */
    zoom(k, x = W / 2, y = H / 2) { const was = mag; mag = k ? Math.min(5, Math.max(1, mag * k)) : 1; const d = 1 / was - 1 / mag; pan.x += (x - W / 2) * unit * d; pan.y -= (y - H / 2) * unit * d; api.pan(0, 0); return mag; },
    /** إزاحة المشهد المكبَّر بالبكسل. */
    pan(x, y) { const m = 1 - 1 / mag, a = W / 2 * unit * m, b = H / 2 * unit * m; pan.x = Math.min(a, Math.max(-a, pan.x - x * unit / mag)); pan.y = Math.min(b, Math.max(-b, pan.y + y * unit / mag)); },
    get mag() { return mag; },
    /** يشفّ الجدار (k = 1) لتظهر الأسلاك خلفه. glassy: خامات ما يشفّ. */
    glassy, xray(k) { clearTo = k; },
    lights(k) { darkTo = k ? 0 : 1; }, dimTo(k) { darkTo = k; },
    /** حركة مدتها s ثانية، f تأخذ 0..1. */
    anim(s, f, end) { tasks.push({ s: still ? 0.01 : s, k: 0, f, end }); },
    wait(s, end) { tasks.push({ s, k: 0, f() {}, end }); },
    clear() { tasks.length = 0; arc = null; hand.visible = false; },
    /** يشد البرغي g (عنصر أنشأته screw). */
    drive(g, tick, end) {
      const p = v3(), a = g.rotation.z; hand.visible = true; let last = 0;
      api.anim(0.25, k => { g.getWorldPosition(p); hand.position.copy(p).add(v3(1.2 * (1 - k), -0.8 * (1 - k), 0.08 + 1.8 * (1 - k))); }, () => api.anim(0.95, k => { g.turn(k); g.rotation.z = a - k * 11; driver.rotation.z = -k * 11; g.getWorldPosition(p); hand.position.copy(p).add(v3(0, 0, 0.08)); if (k * 7 >= last) { last++; tick(); } }, () => { hand.visible = false; end(); }));
    },
    /** kind: ‏bang انفجار قصر، أو arc شرر يتلوى على المعدن بين نقطتين. */
    spark(at, kind = 'spit', to) {
      const big = kind === 'bang'; burst = 1; puff = big ? 1 : 0.35; shake = still ? 0 : big ? 0.28 : 0.1; blast.position.copy(at).add(v3(0, 0, 1.4));
      for (const s of sparks) { s.position.copy(at); const a = Math.random() * 6.3, q = (big ? 7 : 4) * (0.3 + Math.random()); s.v.set(Math.cos(a) * q, Math.sin(a) * q + 1.5, Math.random() * 5); }
      for (const s of smoke) { s.position.copy(at).add(v3((Math.random() - 0.5) * 0.5, Math.random() * 0.4, 0.3)); s.k = 0.5 + Math.random(); }
      arc = kind === 'arc' ? { a: at.clone(), b: to.clone(), left: 2.4, next: 0 } : null;
    },
    screen(p) { const q = p.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; },
    ray(x, y, z) { const q = v3(x / W * 2 - 1, 1 - y / H * 2, 0.5).unproject(cam).sub(cam.position); return cam.position.clone().addScaledVector(q, (z - cam.position.z) / q.z); },
    frame(dt, bottom) {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (w && (w !== W || h !== H)) { W = w; H = h; R.setSize(w, h, false); cam.aspect = w / h; }
      t += dt; for (const j of [...tasks]) { j.k = Math.min(1, j.k + dt / j.s); j.f(ease(j.k)); if (j.k === 1) { tasks.splice(tasks.indexOf(j), 1); j.end?.(); } }
      const q = 1 - Math.exp(-dt * (still ? 50 : pace)); look.lerp(want, q); span.w += (span.W - span.w) * q; span.h += (span.H - span.h) * q; pad += (bottom - pad) * q; side += (sideTo - side) * q; tilt += (tiltTo - tilt) * q;
      const free = Math.max(0.3, (H - pad - 60) / H), tan = Math.tan(cam.fov * Math.PI / 360), D = Math.max(span.h / free / 2 / tan, span.w / 2 / tan / cam.aspect), shift = D * tan * (pad - 60) / H;
      unit = 2 * D * tan / H; cam.zoom = mag; const lx = look.x + pan.x, ly = look.y + pan.y; cam.position.set(lx + D * (0.09 - side) + (Math.random() - 0.5) * shake, ly - shift + D * (0.05 + tilt) + (Math.random() - 0.5) * shake, D); cam.lookAt(lx, ly - shift, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      sun.position.set(look.x - 6, look.y + 9, 13).sub(look).multiplyScalar(reach / 9).add(look); sun.target.position.copy(look); shake = shake < 0.004 ? 0 : shake * Math.exp(-dt * 5);
      dark += (darkTo - dark) * (1 - Math.exp(-dt * 9)); sun.intensity = sun0 * (1 - 0.96 * dark); fill.intensity = 0.35 * (1 - 0.8 * dark); S.environmentIntensity = 0.55 * (1 - 0.86 * dark);
      burst = Math.max(0, burst - dt * 0.75); puff = Math.max(0, puff - dt * 0.35);
      for (const s of sparks) { s.visible = burst > 0.04; if (!s.visible) continue; s.v.y -= dt * 11; s.position.addScaledVector(s.v, dt); if (s.position.z < 0.05) { s.position.z = 0.05; s.v.z *= -0.4; } s.scale.setScalar(burst); }
      for (const s of smoke) { s.visible = puff > 0.02; s.position.y += dt * 0.9 * (s.k || 1); s.material.opacity = puff * 0.16; s.scale.setScalar(1 + (1 - puff) * 3 * (s.k || 1)); }
      if (arc) {
        arc.left -= dt; arc.next -= dt;
        if (arc.next < 0) { arc.next = 0.05; for (const b of arcs) { const A = arc.a.clone(), B = arc.b.clone().add(v3((Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2, 0)), pts = Array.from({ length: 9 }, (_, i) => { const p = A.clone().lerp(B, i / 8); if (i && i < 8) p.add(v3((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, Math.random() * 0.35)); return p; }); b.geometry.dispose(); b.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0), 24, 0.022, 5); b.visible = Math.random() > 0.35; } }
        if (arc.left < 0) arc = null;
      }
      if (!arc) for (const b of arcs) b.visible = false;
      blast.intensity = burst > 0.6 ? 260 * (burst - 0.6) : arc ? 30 + Math.random() * 40 : 0;
      clear += (clearTo - clear) * (1 - Math.exp(-dt * (still ? 50 : 5))); const thin = clear > 0.02;
      for (const m of glassy) { if (m.transparent !== thin) { m.transparent = thin; m.depthWrite = !thin; m.needsUpdate = true; } m.opacity = thin ? 1 - 0.72 * clear : 1; }
      const far = Math.max(9, span.W * 0.8); if (far !== reach) { reach = far; Object.assign(sun.shadow.camera, { left: -far, right: far, top: far, bottom: -far, far: 40 + far * 3 }).updateProjectionMatrix(); sun.shadow.normalBias = 0.07 * reach / 9; wall.material.bumpScale = reach > 12 ? 0 : 1.6; }
      api.tick?.(t);
      R.render(S, cam);
    },
    dispose() { S.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); env.dispose(); R.dispose(); },
  };
  return api;
}

/* ---------- قطع مشتركة ---------- */
/** علبة داخل الجدار بلا وجه أمامي. */
export function backbox(w, h, d, x = 0, y = 0) {
  const g = group(), m = M.box(), side = (a, b, p, r) => { const q = new T.Mesh(new T.PlaneGeometry(a, b), m); q.position.set(...p); q.rotation.set(...r); q.receiveShadow = true; g.add(q); };
  side(w, h, [0, 0, -d], [0, 0, 0]); side(w, d, [0, h / 2, -d / 2], [Math.PI / 2, 0, 0]); side(w, d, [0, -h / 2, -d / 2], [-Math.PI / 2, 0, 0]); side(d, h, [-w / 2, 0, -d / 2], [0, Math.PI / 2, 0]); side(d, h, [w / 2, 0, -d / 2], [0, -Math.PI / 2, 0]);
  g.add(slab(w + 0.28, h + 0.28, 0.07, 0.3, M.box(), [0, 0, 0], [[0, 0, w, h, 0.12]], 0.02)); for (const k of [-1, 1]) g.add(rod(0.2, 0.3, M.box(), [k * (w / 2 - 0.2), 0, -0.2]), rod(0.09, 0.02, M.dark(), [k * (w / 2 - 0.2), 0, -0.04]));
  g.add(rod(0.62, 0.12, M.dark(), [0, h * 0.18, -d + 0.05])); g.position.set(x, y, 0); return g;
}
/** كتابة عربية على سطح: w عرضها، وcw عرض اللوحة بالنقاط. */
export const words = (text, w, p, color = '#1d3a63', cw = 256) => { const t = paint(cw, 64, k => { k.fillStyle = color; k.font = '700 44px system-ui,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(text, cw / 2, 34, cw - 4); }), m = new T.Mesh(new T.PlaneGeometry(w, w * 64 / cw), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.position.set(...p); return m; };
const FEEDS = ['الإنارة', 'المقابس', 'الدرج', 'الجرس', 'حمل كبير وحده'], PH = ['#c8302b', '#f0c419', '#1f56b5'];
const face = (w, h, p, cw, ch, f) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), std(0xffffff, { roughness: 0.5, map: paint(cw, ch, f) })); m.position.set(...p); m.receiveShadow = true; return m; };
/** الطبلون: عمودان فيهما 24 قاطعًا فرعيًا، وشريط أرقام بألوان الأطوار، والقاطع الرئيسي ثلاثي أسفلها، وباب يُفتح.
 *  own: ترتيب قاطع هذه الدائرة، ولسانه برتقالي. */
export function panel(x, y, own = 0) {
  const cream = () => std(0xe6dcc0, { roughness: 0.5 }), tan = () => std(0xc39a58, { roughness: 0.45 }), g = group(slab(7.4, 14.2, 0.9, 0.3, cream(), [0, 0, 0], [[0, 0, 6.7, 13.5, 0.4]], 0.07), slab(6.9, 13.7, 0.22, 0.3, cream(), [0, 0, 0.05], [], 0.04)), levers = [];
  // الباب: مفصله يمين، وتحت يساره قطعة بنية منحنية، ومقبضه بيضوي
  const curve = (sh, m) => { const o = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.16, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 24 }), m); o.castShadow = o.receiveShadow = true; return o; }, A = new T.Shape(), B = new T.Shape();
  A.moveTo(0, 7.1); A.lineTo(-7.4, 7.1); A.lineTo(-7.4, 0.7); A.bezierCurveTo(-6.4, -0.4, -6.15, -1.6, -6.1, -3); A.lineTo(-6.1, -7.1); A.lineTo(0, -7.1); A.closePath();
  B.moveTo(-7.4, 0.5); B.bezierCurveTo(-6.5, -0.5, -6.28, -1.7, -6.22, -3); B.lineTo(-6.22, -7.1); B.lineTo(-7.4, -7.1); B.closePath();
  const grip = rod(0.55, 0.1, tan(), [-5.5, 0, 0.24]), dent = rod(0.3, 0.04, std(0xa27c40), [-5.55, 0, 0.3]); grip.scale.y = dent.scale.y = 0.66; const door = group(curve(A, cream()), curve(B, tan()), grip, dent); door.position.set(3.7, 0, 1.12); g.add(door);
  // أرقام القواطع وألوان الأطوار
  const H = 0.76, top = 5.75, tag = (q, first) => g.add(face(0.62, H * 12, [q, top - H * 5.5, 0.3], 80, 1536, (k, w, h) => { k.fillStyle = '#fff'; k.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { const t = i * h / 12; k.fillStyle = PH[i % 3]; k.fillRect(first ? 44 : 0, t, 36, h / 12); k.fillStyle = '#222'; k.font = '600 40px sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(i * 2 + 1 + first, first ? 22 : 58, t + h / 24, 40); k.fillRect(0, t, w, 2); } }));
  tag(-2.95, 0); tag(2.95, 1);
  const skin = paint(256, 96, (k, w, h) => { k.fillStyle = '#e9e9e6'; k.fillRect(0, 0, w, h); k.fillStyle = '#b8322c'; k.fillRect(66, 36, 22, 26); k.fillStyle = '#333'; k.font = '700 26px sans-serif'; k.textBaseline = 'middle'; k.fillText('C20', 8, 50); k.font = '15px sans-serif'; k.fillText('240/415V~', 8, 20); k.fillText('10000', 8, 80); }), skinM = std(0xffffff, { roughness: 0.45, map: skin });
  for (let i = 0; i < 24; i++) {
    const L = i % 2 ? 1 : -1, q = L * 1.5, r = top - H * Math.floor(i / 2), f = new T.Mesh(new T.PlaneGeometry(2, H - 0.12), skinM); f.position.set(q, r, 0.725); g.add(slab(2.1, H - 0.04, 0.45, 0.05, M.white(), [q, r, 0.27], [], 0.03), f);
    const o = group(slab(0.52, 0.36, 0.3, 0.05, i === own ? M.orange() : M.dark(), [0, 0, 0], [], 0.03)); o.position.set(q + 0.25, r, 0.72); g.add(slab(0.8, 0.44, 0.02, 0.04, std(0xc9cbc8), [q + 0.25, r, 0.715], [], 0.005), o); levers.push(o); o.q = q + 0.25; o.L = L;
  }
  // الرئيسي
  g.add(slab(3, 1.75, 0.5, 0.06, M.white(), [0, -5, 0.27], [], 0.04), face(2.9, 0.8, [0, -4.6, 0.775], 384, 106, (k, w, h) => { k.fillStyle = '#e9e9e6'; k.fillRect(0, 0, w, h); k.fillStyle = '#333'; k.font = '700 34px sans-serif'; k.textBaseline = 'middle'; k.fillText('C100', 12, 40); k.font = '20px sans-serif'; k.fillText('415V~', 12, 80); k.fillStyle = '#b8322c'; for (const t of [130, 235, 340]) k.fillRect(t, 30, 30, 18); }), slab(3, 0.3, 0.42, 0.08, M.dark(), [0, -5.2, 0.74], [], 0.05), ...[-0.95, 0, 0.95].map(q => slab(0.5, 0.4, 0.25, 0.05, M.dark(), [q, -5.5, 0.72], [], 0.03)));
  PH.forEach((h, i) => g.add(slab(0.95, 0.18, 0.02, 0.01, std(new T.Color(h).getHex()), [(i - 1) * 0.95, -6.03, 0.28], [], 0.005))); g.add(words('القاطع الرئيسي', 2.2, [0, -6.38, 0.3], '#222'));
  const led = M.std(0x1c2a1f), me = levers[own]; g.add(rod(0.09, 0.05, led, [me.q + 0.65, me.position.y, 0.74])); g.position.set(x, y, 0); g.spot = v3(x + me.q, y + me.position.y, 1); g.feed = `${FEEDS[own]}، رقم ${own + 1}`;
  g.open = k => { door.rotation.y = 1.95 * k; }; g.open(1);
  const lean = (o, on) => { o.position.x = o.q + (on ? -0.13 : 0.13) * o.L; o.rotation.y = (on ? -0.35 : 0.35) * o.L; }; levers.forEach(o => lean(o, true));
  g.set = on => { lean(me, on); led.emissive.set(on ? 0x2fe06a : 0xd92b2b); led.emissiveIntensity = 1.6; }; g.set(true); return g;
}
