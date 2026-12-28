// حياة الحارة: ناس يمشون على الأرصفة، وقطط، وعصافير، وسيارات تسير وتقف إن وقف أحد أمامها. كل صنف يُرسم دفعة واحدة ليبقى خفيفًا.
import { T } from './look.js';
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/* مسارات المشاة: حلقات على الأرصفة. [المسار، عدد الناس] */
const WALKS = [[rect(-44, -4.2, 58, 4.4), 4], [rect(72, -4.4, 164, 4.2), 4], [rect(-44, -59.2, 59, -68.8), 3], [rect(71, -59.2, 165, -68.8), 2], [rect(-44, 59.2, 59, 68.8), 3], [rect(71, 59.2, 165, 68.8), 2], [rect(-81.5, -23.5, -70.5, -12.5), 3], [rect(182, -4.6, 224, 4.6), 2], [rect(240, -4.6, 278, 4.6), 2]];
const ROADS = [rect(-96, -1.5, 282, 1.5), rect(-48.3, -62.3, 63.3, 62.3), rect(66.7, -62.3, 169.8, 62.3), rect(173.2, -65.7, 285.3, -1.5).reverse()];
const CATS = [[-8, -4.9], [25, 5.1], [112, 12], [-70, -11.6], [40, -60], [101, 60.2]];
const COAT = ['#e8343c', '#2467b5', '#12a89a', '#7a4fd0', '#f07f22', '#2b9348', '#d42f77', '#f4c531', '#f5f5f0', '#35475c'], SKIN = ['#e7b48c', '#c98e62', '#f0c7a0', '#a86f48'];
function route(pts) {
  const L = pts.map((p, i) => Math.hypot(pts[(i + 1) % pts.length][0] - p[0], pts[(i + 1) % pts.length][1] - p[1])), total = L.reduce((a, b) => a + b, 0);
  const at = d => { d = ((d % total) + total) % total; let i = 0; while (d > L[i]) d -= L[i++]; const a = pts[i], b = pts[(i + 1) % pts.length], k = d / L[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[0] - a[0], b[1] - a[1])]; };
  return { total, at };
}
export function life() {
  const G = new T.Group(), mats = [], geos = [], o = new T.Object3D(), part = new T.Object3D(), col = new T.Color(), M = new T.Matrix4(); o.add(part);
  const mat = new T.MeshStandardMaterial({ roughness: 0.85, side: T.DoubleSide }); mats.push(mat);
  const inst = (geo, n, color) => { geos.push(geo); const m = new T.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) m.setColorAt(i, col.set(color(i))); m.frustumCulled = false; G.add(m); return m; };
  const box = (w, h, d, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y, z), ball = (r, x = 0, y = 0, z = 0) => new T.IcosahedronGeometry(r, 1).translate(x, y, z);
  const merge = list => { const p = [], n = []; for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return g; };
  const set = (m, i, x, y, z, yaw, rx = 0, s = 1, sy = s) => { o.position.set(x, y, z); o.rotation.set(0, yaw, 0); o.scale.set(s, sy, s); part.rotation.set(rx, 0, 0); o.updateMatrixWorld(true); m.setMatrixAt(i, part.matrixWorld); };
  /* الناس */
  const folk = []; for (const [pts, n] of WALKS) { const r = route(pts); for (let i = 0; i < n; i++) folk.push({ r, d: r.total * i / n + folk.length * 1.7, v: (0.8 + (folk.length % 5) * 0.11) * (folk.length % 3 ? 1 : -1), s: folk.length % 6 === 5 ? 0.7 : 0.95 + (folk.length % 4) * 0.03 }); }
  const N = folk.length, torso = inst(merge([box(0.46, 0.62, 0.26, 0, 1.16, 0)]), N, i => COAT[i % COAT.length]), head = inst(merge([ball(0.17, 0, 1.68, 0)]), N, i => SKIN[i % SKIN.length]), hair = inst(merge([ball(0.18, 0, 1.74, -0.04)]), N, i => ['#2b2018', '#5a3a22', '#16181c', '#d8d8d8'][i % 4]);
  const legs = [-1, 1].map(e => inst(merge([box(0.16, 0.82, 0.18, e * 0.11, -0.41, 0)]), N, i => ['#2b3a55', '#5c4a3a', '#3a3f46'][i % 3])), arms = [-1, 1].map(e => inst(merge([box(0.11, 0.62, 0.13, e * 0.3, -0.3, 0)]), N, i => COAT[i % COAT.length]));
  /* القطط */
  const cat = merge([box(0.2, 0.18, 0.44, 0, 0.26, 0), ball(0.12, 0, 0.42, 0.26), box(0.05, 0.1, 0.03, -0.06, 0.55, 0.26), box(0.05, 0.1, 0.03, 0.06, 0.55, 0.26), box(0.05, 0.36, 0.05, 0, 0.48, -0.25), ...[-1, 1].flatMap(e => [-1, 1].map(f => box(0.05, 0.18, 0.05, e * 0.07, 0.09, f * 0.16)))]), cats = inst(cat, CATS.length, i => ['#e8913a', '#2d2d30', '#e9e4da', '#8a7b6c'][i % 4]);
  /* العصافير: أسراب تدور فوق الحارة */
  const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.12, -0.5, 0.22, -0.05, 0, 0, -0.1, 0, 0, 0.12, 0, 0, -0.1, 0.5, 0.22, -0.05], 3)); wing.computeVertexNormals();
  const FLOCKS = [[0, -14], [70, 10], [-76, -20], [120, -40], [240, -34]], birds = inst(wing, FLOCKS.length * 6, i => ['#3c4654', '#6b4a32', '#f2f2ee', '#2f78c4', '#d23a34'][Math.floor(i / 6)]);
  /* السيارات */
  const cars = []; ROADS.forEach((pts, k) => { const r = route(pts), n = [3, 2, 2, 2][k]; for (let i = 0; i < n; i++) cars.push({ r, d: r.total * (i + 0.3 * k) / n, v: 0, max: 4.5 + (i + k) % 3 }); });
  const C = cars.length, body = inst(merge([box(1.6, 0.55, 3.4, 0, 0.68, 0), box(1.45, 0.14, 1.7, 0, 1.55, -0.25)]), C, i => COAT[(i * 3) % 8]), glass = inst(merge([box(1.38, 0.52, 1.6, 0, 1.22, -0.25)]), C, () => '#26333f');
  const wheels = inst(merge([-1, 1].flatMap(e => [-1.1, 1.1].map(f => new T.CylinderGeometry(0.34, 0.34, 0.24, 10).rotateZ(Math.PI / 2).translate(e * 0.8, 0.34, f)))), C, () => '#17181a');
  let last = null; const catAt = [];
  /* كل تقاطع تدخله سيارة واحدة: من حجزه أولًا يمضي، والباقي ينتظر خارجه */
  const JUNCTIONS = [-50, 65, 171.5, 232, 287].flatMap(x => [-64, 0, 64].map(z => ({ x, z, by: null })));
  const yields = (c, x, z, a) => { const ax = x + Math.sin(a) * 4, az = z + Math.cos(a) * 4; let stop = false; for (const j of JUNCTIONS) { const inside = Math.hypot(x - j.x, z - j.z) < 5.5, coming = Math.hypot(ax - j.x, az - j.z) < 5.5; if (j.by === c) { if (!inside && !coming) j.by = null; } else if (coming && !inside) { if (j.by) stop = true; else j.by = c; } } return stop; };
  /** ما يسد الطريق الآن قرب اللاعب: الناس والقطط والسيارات، فلا يمر من خلالها. */
  const blockers = me => { const out = [], add = (x, z, a, b) => { if (Math.abs(x - me.x) < 4 && Math.abs(z - me.z) < 4) out.push([x - a, z - b, x + a, z + b]); }; for (const p of folk) add(...p.at, 0.2, 0.2); for (const c of catAt) add(...c, 0.16, 0.16); for (const c of cars) { const side = Math.abs(Math.sin(c.yaw)) > 0.5; add(...c.at, side ? 1.75 : 0.85, side ? 0.85 : 1.75); } return out; };
  function tick(t, me) {
    const dt = last === null ? 0 : Math.min(0.1, Math.max(0, t - last)); last = t;
    folk.forEach((p, i) => { p.d += p.v * dt; const [x, z, a] = p.r.at(p.d); p.at = [x, z]; const yaw = p.v < 0 ? a + Math.PI : a, sw = Math.sin(p.d * 3.6) * 0.55; set(torso, i, x, 0.13, z, yaw, 0, p.s); set(head, i, x, 0.13, z, yaw, 0, p.s); set(hair, i, x, 0.13, z, yaw, 0, p.s);
      [-1, 1].forEach((e, k) => { part.position.y = 0.85; set(legs[k], i, x, 0.13, z, yaw, e * sw, p.s); part.position.y = 1.44; set(arms[k], i, x, 0.13, z, yaw, -e * sw * 0.8, p.s); part.position.y = 0; }); });
    CATS.forEach(([cx, cz], i) => { const w = t * 0.35 + i * 2.1, k = Math.sin(w), x = cx + k * 1.8, yaw = Math.cos(w) > 0 ? Math.PI / 2 : -Math.PI / 2; catAt[i] = [x, cz]; set(cats, i, x, 0.13, cz, Math.abs(k) > 0.93 ? i : yaw, 0, 1); });
    FLOCKS.forEach(([fx, fz], f) => { for (let j = 0; j < 6; j++) { const a = t * (0.25 + f * 0.02) + j * 0.33 + f, r = 11 + j % 3 * 2; set(birds, f * 6 + j, fx + Math.cos(a) * r, 11 + j % 2 + Math.sin(a * 2 + j), fz + Math.sin(a) * r, -a, 0, 1, Math.sin(t * 11 + j * 1.3) * 1.6); } });
    cars.forEach((c, i) => { const [x, z, a] = c.r.at(c.d), near = p => { if (!p) return false; const dx = p[0] - x, dz = p[1] - z, ahead = dx * Math.sin(a) + dz * Math.cos(a), side = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)); return ahead > -1 && ahead < 7 && side < 2.2; };
      /* سيارتان تنتظر كل منهما الأخرى: بعد ثوانٍ تمضي إحداهما */
      /* عند التقاطع: من سبق في القائمة يمضي أولًا */
      const ax = x + Math.sin(a) * 3.5, az = z + Math.cos(a) * 3.5, queued = cars.some((q, j) => q !== c && q.at && (near(q.at) || (j < i && Math.hypot(q.at[0] - ax, q.at[1] - az) < 3.6))), stop = near(me && [me.x, me.z]) || (queued && (c.wait = (c.wait || 0) + dt) < 4); if (!queued || c.wait > 6) c.wait = 0; c.v = yields(c, x, z, a) || stop ? 0 : Math.min(c.max, c.v + 3 * dt); c.d += c.v * dt; c.at = [x, z]; c.yaw = a; for (const m of [body, glass, wheels]) set(m, i, x, 0.02, z, a); });
    for (const m of G.children) m.instanceMatrix.needsUpdate = true;
  }
  tick(0);
  return { G, tick, blockers, dispose() { geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose()); } };
}
