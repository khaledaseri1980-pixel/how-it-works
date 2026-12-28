// ما يُفك في بيت أم يوسف: خمسة مقابس تخرج من علبها فتظهر أسلاكها، ولمبة التجربة، والفاحص، والقفل. مقاسات حقيقية.
import { T } from './look.js';
import { ball, box, disc, lathe, raw, soft, tube } from './geo.js';
import { BOARD, BREAKERS, SOCKETS } from './nest.js';
import { lock, pen, soften } from './kit.js';
/** أماكن في إطار المقبس: x خارج الجدار، وy إلى أعلى، و-z يمينك وأنت تنظر إليه. */
const LIVE = [0.0135, -0.011, -0.012], SIDE = -0.118;
export function kit() {
  const G = new T.Group(), mat = (color, roughness = 0.4, metalness = 0, o = {}) => soften(new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide, ...o })), M = { white: mat(0xf4f3ef, 0.3), back: mat(0xe2e0d8, 0.5), dark: mat(0x26282b, 0.7), brass: mat(0xd2a24e, 0.3, 0.9), steel: mat(0xc9ccd0, 0.28, 0.9), brown: mat(0x7a4323, 0.45), blue: mat(0x2f6fc4, 0.45), green: mat(0x4f9a3c, 0.45), copper: mat(0xc87a45, 0.3, 0.9), red: mat(0xc2281f, 0.35), grip: mat(0x23282f, 0.6), led: new T.MeshBasicMaterial({ color: 0x3a1512 }), bulb: soften(new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, transparent: true, opacity: 0.6, emissive: 0xffd08a, emissiveIntensity: 0, side: T.DoubleSide })) };
  const put = (m, f, to = G) => { const g = raw(); f(g); const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(g.t, 2)); b.setIndex(g.i); const e = new T.Mesh(b, M[m]); to.add(e); return e; }, group = (x, y, z, to = G) => { const g = new T.Group(); g.position.set(x, y, z); to.add(g); return g; }, wire = (m, pts, to, r = 0.0021) => { const e = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 30, r, 9), M[m]); to.add(e); return e; };
  const all = {};
  for (const [id, [[x, y, z], [a, b]]] of Object.entries(SOCKETS)) {
    const g = group(x, y, z); g.rotation.y = Math.atan2(-b, a);
    /* العلبة في الجدار */
    put('dark', g2 => { box(g2, 0.0004, -0.036, -0.036, 0.001, 0.036, 0.036, 1); }, g); put('back', g2 => { for (const e of [-1, 1]) { box(g2, 0, e * 0.036 - 0.002, -0.038, 0.004, e * 0.036 + 0.002, 0.038, 1); box(g2, 0, -0.038, e * 0.036 - 0.002, 0.004, 0.038, e * 0.036 + 0.002, 1); } }, g);
    /* وجه المقبس، وظهره بأطرافه الثلاثة */
    const face = group(0, 0, 0, g); put('white', g2 => soft(g2, 0.007, 0, 0, 0.012, 0.09, 0.09, 0.005, { n: 2 }), face); put('dark', g2 => { for (const [h, w, k, l] of [[0.018, 0, 0.013, 0.007], [-0.011, 0.012, 0.006, 0.012], [-0.011, -0.012, 0.006, 0.012]]) box(g2, 0.013, h - k / 2, w - l / 2, 0.0136, h + k / 2, w + l / 2, 1); }, face);
    put('steel', g2 => { for (const w of [-0.036, 0.036]) disc(g2, 0.0134, 0, w, 0.0036, 0, 1, 18); }, face); put('dark', g2 => { for (const w of [-0.036, 0.036]) box(g2, 0.0135, -0.0005, w - 0.0028, 0.0138, 0.0005, w + 0.0028, 1); }, face);
    put('back', g2 => soft(g2, -0.009, 0, 0, 0.022, 0.058, 0.058, 0.003, { n: 2 }), face); put('brass', g2 => { for (const w of [-0.02, 0, 0.02]) soft(g2, -0.021, -0.012, w, 0.006, 0.014, 0.011, 0.0015, { n: 1 }); }, face); put('steel', g2 => { for (const w of [-0.02, 0, 0.02]) disc(g2, -0.0245, -0.012, w, 0.0034, 0, -1, 16); }, face);
    /* الأسلاك بعد إخراجه: القادمة من أعلى، والذاهبة إلى المقبس التالي من أسفل */
    const wires = group(0, 0, 0, g), last = id === 'fridge' || id === 'ac', X = 0.047, W = w => SIDE - w, run = (m, w, y0, y1, dz) => wire(m, [[0.002, y0, dz], [0.03, y0 * 0.9, dz - 0.03], [0.056, y1 + (y1 > -0.012 ? 0.022 : -0.022), W(w) + 0.012], [X + 0.004, y1, W(w)]], wires);
    run('brown', 0.02, 0.02, -0.006, 0.012); run('green', 0, 0.026, -0.006, 0); run('blue', -0.02, 0.02, -0.006, -0.012); const outs = {}; if (!last) { outs.l = run('brown', 0.02, -0.02, -0.018, 0.012); run('green', 0, -0.026, -0.018, 0); outs.n = run('blue', -0.02, -0.02, -0.018, -0.012); }
    /* السلك المنفلت: طرفه النحاسي بعيد عن مكانه */
    const loose = {}; if (!last) for (const [k, m, w, e] of [['l', 'brown', 0.02, -1], ['n', 'blue', -0.02, 1]]) { const q = loose[k] = group(0, 0, 0, wires), tip = [0.066, -0.056, W(w) + e * 0.018]; wire(m, [[0.002, -0.02, 0.012 * -e], [0.03, -0.034, -0.03], [0.05, -0.058, W(w) + 0.03], [0.062, -0.062, W(w) + e * 0.008]], q); wire('copper', [[0.062, -0.062, W(w) + e * 0.008], [0.064, -0.06, W(w) + e * 0.013], tip], q, 0.0012); q.visible = false; }
    wires.visible = false; all[id] = { g, face, wires, outs, loose };
    /* قابس الجهاز وسلكه */
    if (['fridge', 'tv', 'ac'].includes(id)) { const p = all[id].plug = group(0, 0, 0, g); put(id === 'tv' ? 'dark' : 'white', g2 => { soft(g2, 0.03, 0, 0, 0.032, 0.046, 0.046, 0.008, { n: 2 }); tube(g2, [0.03, -0.02, 0], [0.03, -0.05, 0], 0.0045, 8, 2); }, p); const to = { fridge: [[0.03, -0.05, 0], [0.03, -0.16, -0.05], [0.05, -0.3, 0.2], [0.05, -0.36, 0.42]], tv: [[0.03, -0.05, 0], [0.03, -0.14, 0.03], [0.05, -0.12, 0.2], [0.06, -0.02, 0.36]], ac: [[0.03, -0.05, 0], [0.036, -0.09, 0.03], [0.02, 0.02, 0.06], [0.012, 0.2, 0.0]] }[id].map(([u, v, w]) => [u, v, id === 'fridge' ? -w * -1 : id === 'tv' ? -w : w]); wire(id === 'tv' ? 'dark' : 'white', to, p, 0.0042); }
  }
  /* لمبة التجربة: قابس فوقه لمبة صغيرة */
  const trial = group(0, -9, 0); put('grip', g => { soft(g, 0.03, 0, 0, 0.032, 0.048, 0.048, 0.008, { n: 2 }); }, trial); put('steel', g => tube(g, [0.036, 0.022, 0], [0.036, 0.036, 0], 0.013, 20), trial); { const b = group(0.036, 0.034, 0, trial); put('bulb', g => lathe(g, 0, 0, 0, [[0.012, 0], [0.013, 0.012], [0.024, 0.032], [0.027, 0.046], [0.02, 0.064], [0.0001, 0.071]], 28), b); }
  const te = pen(put, group, M), padlock = lock(put, group, BREAKERS, BOARD, 'socket'), where = (id, [x, y, z]) => all[id].g.localToWorld(new T.Vector3(x, y, z)).toArray(); G.updateMatrixWorld(true);
  const LAMP = { on: 0, want: 0 };
  return { G, pen: te, /** موضع نقطة على مقبس: فتحة الكهرباء، أو برغي الغطاء، أو الأسلاك القادمة، أو الذاهبة. */ spot: (id, k) => where(id, { live: LIVE, screw: [0.0136, 0, -0.036], in: [0.06, 0.018, SIDE], out: [0.06, -0.045, SIDE] }[k]), turnOf: id => all[id].g.rotation.y,
    /** k: كم خرج المقبس من علبته (0–1). */
    slide(id, k) { const o = all[id], a = Math.min(1, k * 1.6), b = Math.max(0, (k - 0.25) / 0.75); o.face.position.set(0.05 * a - 0.0 * b, 0, SIDE * b); o.face.rotation.y = -Math.PI * b; o.wires.visible = k > 0.85; },
    /** ما يظهر من الأسلاك كما هي في الشبكة. */
    state(m, lit, dt = 0.016) { for (const id of ['shoe', 'tv', 'counter']) { const bad = !m.fixed && m.at === id, o = all[id]; o.loose.l.visible = bad && !m.neutral; o.loose.n.visible = bad && m.neutral; o.outs.l.visible = !(bad && !m.neutral); o.outs.n.visible = !(bad && m.neutral); } padlock.visible = m.locked; LAMP.on += (LAMP.want - LAMP.on) * Math.min(1, dt * 14); M.bulb.emissiveIntensity = 3.4 * LAMP.on; M.bulb.opacity = 0.55 + 0.4 * LAMP.on; void lit; },
    /** يخفي قابس الجهاز وأنت تعمل على مقبسه. */
    plugs(id, on) { if (all[id].plug) all[id].plug.visible = on; },
    trial(id, on) { if (!id) { trial.position.y = -9; LAMP.want = 0; return; } trial.position.copy(all[id].g.position); trial.rotation.y = all[id].g.rotation.y; LAMP.want = +!!on; },
    touch(id, on) { if (!id) { te.hide(); return; } te.put(where(id, LIVE), -0.35, all[id].g.rotation.y + Math.PI / 2 + 0.5, on); },
    dispose() { G.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); } };
}
