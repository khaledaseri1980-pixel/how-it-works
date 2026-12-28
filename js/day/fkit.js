// ما يُفك في بيت أم سالم: مفتاح خفض الإضاءة، وبرغي قاطع الإنارة، وجهاز إثبات الفاحص، والفاحص، والقفلان. مقاسات حقيقية.
import { T } from './look.js';
import { box, disc, raw, soft, surf, tube } from './geo.js';
import { BOARD, BREAKERS, DIM, LAMPS, UNIT } from './salem.js';
import { lock, pen, soften } from './kit.js';
export function kit() {
  const G = new T.Group(), mat = (color, roughness = 0.4, metalness = 0, o = {}) => soften(new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide, ...o })), M = { white: mat(0xf4f3ef, 0.3), knob: mat(0xe9e6dd, 0.3), dark: mat(0x26282b, 0.7), brass: mat(0xd2a24e, 0.3, 0.9), steel: mat(0xc9ccd0, 0.28, 0.9), brown: mat(0x7a4323, 0.45), black: mat(0x1b1d20, 0.45), red: mat(0xc2281f, 0.35), yellow: mat(0xf5b91e, 0.45), grip: mat(0x23282f, 0.6), led: new T.MeshBasicMaterial({ color: 0x3a1512 }), ok: new T.MeshBasicMaterial({ color: 0x3ad06a }) };
  const put = (m, f, to = G) => { const g = raw(); f(g); const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3)); b.setIndex(g.i); const e = new T.Mesh(b, M[m]); to.add(e); return e; }, group = (x, y, z, to = G) => { const g = new T.Group(); g.position.set(x, y, z); to.add(g); return g; }, wire = (m, pts, to) => { const e = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 20, 0.002, 8), M[m]); to.add(e); return e; };
  /* مفتاح خفض الإضاءة: علبة في الجدار، ووجه فيه قرص يُلف */
  const dim = group(...DIM), face = group(0, 0, 0, dim), wires = group(0, 0, 0, dim); put('dark', g => box(g, 0.0004, -0.036, -0.036, 0.001, 0.036, 0.036, 1), dim); put('white', g => soft(g, 0.006, 0, 0, 0.012, 0.086, 0.086, 0.005, { n: 2 }), face); put('dark', g => soft(g, -0.008, 0, 0, 0.02, 0.05, 0.05, 0.003, { n: 2 }), face);
  const knob = group(0.012, 0, 0, face); put('knob', g => { surf(g, (u, v) => { const a = u * Math.PI * 2, r = 0.02 + 0.0007 * Math.cos(a * 18); return [v * 0.014, Math.cos(a) * r, Math.sin(a) * r]; }, 72, 1); disc(g, 0.014, 0, 0, 0.0203, 0, 1, 30); }, knob); put('red', g => box(g, 0.0141, 0.006, -0.0012, 0.0147, 0.0175, 0.0012, 1), knob);
  put('brass', g => { for (const z of [-0.013, 0.013]) soft(g, -0.018, -0.016, z, 0.004, 0.01, 0.01, 0.001, { n: 1 }); }, face); wire('brown', [[0.002, 0.018, 0.012], [0.03, 0.02, 0.014], [0.055, -0.005, 0.014], [0.082, -0.016, 0.013]], wires); wire('black', [[0.002, 0.018, -0.012], [0.03, 0.02, -0.014], [0.055, -0.005, -0.014], [0.082, -0.016, -0.013]], wires); wires.visible = false;
  /* برغي قاطع الإنارة، ويدور مع المفك */
  const L = BREAKERS.find(b => b.id === 'light'), screw = group(BOARD.x + 0.0632, BOARD.y - 0.0385, L.z); put('steel', g => disc(g, 0, 0, 0, 0.0042, 0, 1, 20), screw); put('dark', g => { box(g, 0.0002, -0.0006, -0.0032, 0.0005, 0.0006, 0.0032, 1); box(g, 0.0002, -0.0032, -0.0006, 0.0005, 0.0032, 0.0006, 1); }, screw);
  /* جهاز الإثبات على المائدة: فيه جهد معروف، فيُختبر به الفاحص */
  const u = group(...UNIT); put('yellow', g => soft(g, 0, 0.018, 0, 0.075, 0.034, 0.11, 0.007, { n: 2 }), u); put('dark', g => { soft(g, 0, 0.036, -0.02, 0.05, 0.003, 0.045, 0.001, { n: 1 }); }, u); put('brass', g => { for (const x of [-0.013, 0.013]) tube(g, [x, 0.036, -0.02], [x, 0.0395, -0.02], 0.004, 14); }, u); put('ok', g => soft(g, 0, 0.0365, 0.03, 0.01, 0.003, 0.01, 0.001, { n: 1 }), u);
  const te = pen(put, group, M), locks = { light: lock(put, group, BREAKERS, BOARD, 'light'), main: lock(put, group, BREAKERS, BOARD, 'main') }, [lx, ly, lz] = LAMPS.room, spots = { lamp: [lx, ly + 0.03, lz + 0.018], dim: [DIM[0] + 0.086, DIM[1] - 0.016, DIM[2] + 0.013], screw: [BOARD.x + 0.065, BOARD.y - 0.0385, L.z], unit: [UNIT[0] + 0.013, UNIT[1] + 0.041, UNIT[2] - 0.02] };
  let turn = 0;
  return { G, pen: te, spots,
    state(m) { turn += ((m.level === 'full' ? -2.2 : 1.2) - turn) * 0.25; knob.rotation.x = turn; for (const k in locks) locks[k].visible = m.locked === k; },
    /** k: كم خرج مفتاح الخفض من علبته (0–1). */
    off(i, on) { wires.children[i].visible = on; },
    slide(k) { face.position.x = 0.1 * k; wires.visible = k > 0.7; }, twist(a) { screw.rotation.x = a; }, get angle() { return screw.rotation.x; },
    touch(id, on) { const p = spots[id]; if (!p) { te.hide(); return; } te.put(p, id === 'unit' ? -1.1 : id === 'lamp' ? 0.3 : -0.35, id === 'unit' || id === 'lamp' ? 0.3 : Math.PI / 2 + 0.4, on); },
    dispose() { G.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); } };
}
