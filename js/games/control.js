// قسم دوائر التحكم: لوحة واحدة تكبر مع المراحل. المرحلة 1: القاطع. الأحكام في rules.js.
import { power, sheet } from './plan.js';
import { M, T, cord, group, mark, orb, rod, screw, slab, v3, words } from './scene.js';
import { coilVerdict, ctlCbVerdict, HOLD, holdVerdict, LAMP, pilotVerdict, POWER, powerVerdict } from './rules.js';
import { cover, probe, tighten, wiring } from './levels.js';

const std = M.std; export const grey = () => std(0x7f898f, { roughness: 0.6 }); const zinc = () => std(0xe0cf92, { metalness: 0.7, roughness: 0.4 }), UP = v3(0, 1, 0), DN = v3(0, -1, 0);
export const tube = (pts, r, mt) => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => v3(...p)), false, 'centripetal'), pts.length * 12, r, 10), mt); m.castShadow = m.receiveShadow = true; return m; };

/* ---------- قطع اللوحة، وتُستعمل في كل المراحل ---------- */
/** سكة تعليق مخرّمة. */
export function rail(y, w = 20) {
  const holes = Array.from({ length: Math.floor(w / 2) }, (_, i) => [-w / 2 + 1.2 + i * 2, 0, 1.2, 0.42, 0.2]), g = group(slab(w, 2, 0.12, 0.03, zinc(), [0, 0, 0.35], holes, 0.02));
  for (const s of [-1, 1]) g.add(slab(w, 0.12, 0.5, 0.03, zinc(), [0, s, 0.35], [], 0.02), slab(w, 0.5, 0.12, 0.03, zinc(), [0, s * 1.22, 0.75], [], 0.02));
  g.position.set(0, y, 0.3); return g;
}
/** مجرى أسلاك بأسنان على جانبيه، وله غطاء منفصل. فتحاته عند مضاعفات 0.8، وكل سلك يعبر الحافة من فتحة لا من سن. */
export function duct(y, w = 20, h = 3) {
  const mt = grey(), g = group(slab(w, h, 0.12, 0.03, mt, [0, 0, 0], [], 0.02)), n = Math.floor(w / 0.8), I = new T.InstancedMesh(new T.BoxGeometry(0.32, 0.12, 2.1), mt, n * 2), o = new T.Object3D();
  for (let i = 0; i < n * 2; i++) { o.position.set(-w / 2 + 0.4 + (i % n) * 0.8, (i < n ? 1 : -1) * h / 2, 1.1); o.updateMatrix(); I.setMatrixAt(i, o.matrix); } I.castShadow = I.receiveShadow = true;
  g.add(I); g.position.set(0, y, 0.3); return g;
}
/** قاطع أحادي كما يُرى في اللوحة: كتفان منخفضان فيهما الأطراف، وأنف بارز فيه المقبض. */
export function breaker(title, ends = ['1', '2']) {
  const w = 1.36, skin = std(0xeceae3, { roughness: 0.42 }), g = group(slab(w, 6.4, 1.7, 0.08, skin, [0, 0, 0.2]), slab(w, 3.3, 0.9, 0.08, skin, [0, 0, 1.85]), slab(0.9, 1.15, 0.05, 0.05, M.dark(), [0, 0.1, 2.72], [], 0.01), words(title, 1.25, [0, 1.15, 2.78], '#1d3a63', 160), words('230V~', 1.1, [0, -0.85, 2.78], '#5b6470', 200), words('6000', 0.9, [0, -1.25, 2.78], '#5b6470', 200), slab(0.7, 0.5, 0.25, 0.05, std(0x23262c), [0, -3.35, 0.2], [], 0.02)), screws = [];
  for (const s of [1, -1]) { const q = screw([0, s * 2.35, 1.95], 0.3, 0.14); g.add(rod(0.4, 0.03, M.dark(), [0, s * 2.35, 1.9]), q, rod(0.28, 0.05, M.brass(), [0, s * 3.2, 1.05], 'y'), rod(0.2, 0.07, M.dark(), [0, s * 3.2, 1.05], 'y'), words(ends[s > 0 ? 0 : 1], ends[0].length > 1 ? 1 : 0.9, [ends[0].length > 1 ? 0 : 0.42, s * 2.86, 1.93], '#1d3a63', ends[0].length > 1 ? 150 : 128)); screws.push(q); }
  const lever = slab(0.8, 0.45, 0.75, 0.08, M.orange(), [0, 0, 2.65]); g.add(lever); g.screws = screws; g.set = on => { g.on = on; lever.position.y = on ? 0.4 : -0.2; lever.rotation.x = on ? -0.25 : 0.25; }; g.set(false); return g;
}
/** قاطع ثلاثي لدائرة القدرة: ثلاثة أقطاب يفصلها مقبض واحد. */
export function breaker3(title) {
  const poles = [['1/L1', '2/T1'], ['3/L2', '4/T2'], ['5/L3', '6/T3']].map((n, i) => { const p = breaker(i === 1 ? title : '', n); p.position.x = (i - 1) * 1.4; return p; }), g = group(...poles, slab(3.4, 0.3, 0.3, 0.06, M.orange(), [0, 0, 0]));
  const bar = g.children[3]; g.poles = poles; g.set = on => { g.on = on; poles.forEach(p => p.set(on)); bar.position.set(0, on ? 0.55 : -0.32, 3.12); }; g.set(false); return g;
}
/** روزتة على السكة: طرف من فوق وطرف من تحت، ونحاس يصل بينهما. */
export function terminal(hue, tag) {
  const m = hue === 'E' ? std(0x2f9a4c) : std(hue), g = group(slab(0.95, 4.4, 1.6, 0.06, m, [0, 0, 0.2]), slab(0.95, 1.5, 0.5, 0.06, m, [0, 0, 1.7]), mark(tag, 0.62, [0, 0, 2.23], hue === 'E' ? '#ffffff' : '#ffffff')), screws = []; if (hue === 'E') g.add(slab(0.3, 1.45, 0.03, 0.02, std(0xf3d21b), [-0.3, 0, 2.2], [], 0.005));
  for (const s of [1, -1]) { const q = screw([0, s * 1.45, 1.85], 0.25, 0.12); g.add(rod(0.33, 0.03, M.dark(), [0, s * 1.45, 1.8]), q, rod(0.2, 0.05, M.dark(), [0, s * 2.2, 1.05], 'y')); screws.push(q); }
  g.screws = screws; return g;
}
/** اللوحة: صندوق رمادي، وصفيحة فاتحة، وثلاث سكك وأربعة مجارٍ. */
const DEEP = 6.6;   // يسع القطع وكتل الضواغط خلف الباب المغلق
/** e: زيادة العرض، ومعها مجريان طوليان على الجانبين. الباب مفصلاته على اليمين. low وhigh: أرقام صفي الكنكتور على الجدار الأيمن. */
export function cabinet(S, e = 5, low = ['1', '2', '3', '4', '5', '6', '7'], high = ['N', 'N', 'N', '8', '9', '10', '11']) {
  // في اللوحة العادية فراغ تحت الكونتاكتور يسع الأوفرلود
  const box = std(0xc4c8c9, { roughness: 0.5 }), big = e > 5, RY = big ? [6, -7, -19] : [6, -7, -23], DY = big ? [13, -1, -13, -25] : [13, -1, -18.6, -27], paint = std(0xd3dbe0, { roughness: 0.45 }), W = 13.3 + e / 2;
  S.add(slab(27 + e, 46, 0.3, 0.3, box, [0, -6, 0]), slab(22.6 + e, 42, 0.2, 0.1, paint, [0, -6, 0.2]), ...[-W, W].map(x => slab(0.5, 46, DEEP, 0.1, box, [x, -6, 0])), ...[17, -29].map(y => slab(27 + e, 0.5, DEEP, 0.1, box, [0, y, 0])), ...RY.map(y => rail(y, big ? 24 : 20)), ...DY.map(y => duct(y, big ? 24 : 20)));
  for (const x of big ? [-13.6, 13.6] : [-11.7, 11.7]) { const v = duct(0, 41); v.rotation.z = Math.PI / 2; v.position.set(x, -6, 0.3); S.add(v); }
  const skin = [std(0xc4c8c9, { roughness: 0.5 }), std(0xb4b9bb)], LW = 2 * W + 0.6, door = group(slab(LW, 46.4, 0.5, 0.3, skin[0], [LW / 2 - 0.15, 0, 0]), slab(LW - 2, 44, 0.05, 0.2, skin[1], [LW / 2 - 0.15, 0, 0.5], [], 0.01));   // الباب بعرض اللوحة كلها
  door.position.set(W + 0.1, -6, DEEP); door.rotation.y = -1.25; S.add(door);
  for (const x of [-6, -2, 2, 6]) S.add(rod(0.9, 0.6, M.dark(), [x, -29.2, 2.4], 'y'), rod(0.6, 0.7, M.steel(), [x, -29.4, 2.4], 'y'));
  const [up, down] = [[RY[0], high], [RY[big ? 2 : 1], low]].map(([y, tags]) => strip(S, W - 0.25, y, tags));
  return { RY, DY, door, skin, up, down };
}
/** صف كنكتور مستوٍ على الجدار الجانبي. pt(i, y): فتحة الطرف i، وy موجب للأعلى. */
function strip(S, x, y, tags) {
  const G = group(rail(0, tags.length + 0.2)); G.position.set(x, y, 3.4); G.rotation.y = -Math.PI / 2; G.scale.setScalar(0.88); tags.forEach((t, i) => { const q = terminal(t === 'N' ? 0x2a62c8 : 0x9aa2a8, t); q.position.set(i - 3, 0, 0.45); G.add(q); }); S.add(G); G.updateMatrixWorld(true);
  const pt = (i, yy) => G.localToWorld(v3(i - 3, yy, 1.5)).toArray(); return { pt, via: i => [pt(i, 3.1), pt(i, 2), pt(i, -2), pt(i, -3.1)] };
}
/** كنكتور المحرك: ثلاثة أطراف على السكة السفلية تحت الكونتاكتورات، مفصولة عن كنكتور التحكم الجانبي. top وout: نقاط السلك فوق الطرف i وتحته. */
export function motorStrip(S, x, tags, Y = -19) {
  const X = i => x + (i - 1) * 0.88, terms = tags.map((t, i) => { const q = terminal(0x8c9499, t); q.scale.setScalar(0.88); q.position.set(X(i), Y, 0.75); S.add(q); return q; });
  for (const s of [-1, 1]) S.add(slab(0.3, 3, 1.4, 0.06, grey(), [x + s * 1.5, Y, 0.8]));
  return { terms, x: X, top: i => [[X(i), Y + 3.1, 0.7], [X(i), Y + 2.6, 1.68], [X(i), Y + 1.8, 1.68]], out: i => [[X(i), Y - 1.8, 1.68], [X(i), Y - 2.6, 1.68], [X(i), Y - 3.8, 0.8]] };
}
/** مسار في المجاري: قطع مستقيمة بزوايا مدوّرة. */
export function route(pts) {
  const P = pts.map(q => Array.isArray(q) ? v3(...q) : q), path = new T.CurvePath(); let at = P[0];
  for (let i = 1; i < P.length - 1; i++) { const a = P[i].clone().add(P[i - 1].clone().sub(P[i]).multiplyScalar(0.5).clampLength(0, 0.5)), b = P[i].clone().add(P[i + 1].clone().sub(P[i]).multiplyScalar(0.5).clampLength(0, 0.5));
    if (at.distanceToSquared(a) > 1e-6) path.add(new T.LineCurve3(at, a)); path.add(new T.QuadraticBezierCurve3(a, P[i], b)); at = b; }
  path.add(new T.LineCurve3(at, P[P.length - 1])); return path;
}
/** سلك ثابت داخل المجاري. */
export const laid = (pts, r, m) => { const o = new T.Mesh(new T.TubeGeometry(route(pts), 260, r, 8), m); o.castShadow = true; return o; };
/** بعد وصول السلك إلى طرفه hole يمشي في المسار way حول القطع، لا فوقها. */
export function guide(c, hole, way, gap = 0.8) {
  const plain = c.draw; let shown = false;
  c.draw = force => {
    if (c.at !== hole.id || c.tip.distanceTo(hole.at()) > 0.05) { plain(force || shown); shown = false; return; }
    if (shown && !force) return; shown = true; const end = c.tip.clone().addScaledVector(c.dir, -gap);
    c.body.geometry.dispose(); c.body.geometry = new T.TubeGeometry(c.curve = route([c.root.clone(), ...way, end, c.tip.clone()]), 200, 0.15, 8); c.end.position.copy(c.tip).addScaledVector(c.dir, 0.24); c.end.quaternion.setFromUnitVectors(UP, c.dir);
  };
}

/** ألوان الأطوار: L1 بني، L2 أسود، L3 رمادي. */
const PH = [0x7b4a26, 0x23262c, 0x9aa2a8], phase = () => std(PH[0], { roughness: 0.45 });   // أسلاك القدرة كلها بنية، وPH للرسم الداخلي فقط
/** المصدر: ثلاثة أطوار تدخل أعلى القاطع الثلاثي، وبجانبه روزتات المحايد تجمعها كباري. */
export function supply(S, C) {
  const Q1 = breaker3('C16'); Q1.position.set(-6.7, C.RY[0], 0.75); S.add(Q1);
  // تدخل من جلبة أعلى اللوحة، وتعبر المجرى العلوي من فتحاته
  S.add(rod(1, 0.7, M.dark(), [-6.6, 16.7, 1.7], 'y'), rod(0.75, 0.9, M.steel(), [-6.6, 16.6, 1.7], 'y'));
  S.add(tube([[-7.1, 16.6, 1.7], [-7.6, 15.4, 1.6], [-7.6, 14, 1.4], [-8.4, 12.4, 1.4], [-8.4, 11, 1.6], [-8.1, 10.2, 1.8], [-8.1, 9.1, 1.8]], 0.19, phase(0)), tube([[-6.7, 16.6, 1.7], [-6.8, 15.4, 1.6], [-6.8, 14, 1.4], [-6.8, 12.4, 1.4], [-6.8, 11, 1.6], [-6.7, 10.2, 1.8], [-6.7, 9.1, 1.8]], 0.19, phase(1)), tube([[-6.4, 16.6, 1.7], [-6, 15.4, 1.6], [-6, 14, 1.4], [-5.2, 12.4, 1.4], [-5.2, 11, 1.6], [-5.3, 10.2, 1.8], [-5.3, 9.1, 1.8]], 0.19, phase(2)));
  S.add(tube([[-6.1, 16.6, 1.7], [-5.2, 15.4, 1.6], [-5.2, 14.2, 1.4], [-4.6, 13.4, 1.1], [-3, 13.2, 1], [0, 13.2, 1], [1.4, 13, 1.1], [2, 12.2, 1.4], [2, 11.1, 1.6]], 0.15, std(0x2a62c8, { roughness: 0.4 })));
  const terms = [1.9, 2.95, 4].map(x => { const q = terminal(0x2a62c8, 'N'); q.position.set(x, C.RY[0], 0.75); S.add(q); return q; }); S.add(slab(0.5, 3.4, 1.6, 0.08, grey(), [4.95, C.RY[0], 0.9]));
  // المحايد يدخل الروزتة الأولى، ومنها كبري إلى الثانية، ثم إلى الثالثة
  for (const [a, b] of [[2.08, 2.8], [3.1, 3.92]]) S.add(tube([[a, 8.1, 1.85], [a, 8.9, 2.05], [(a + b) / 2, 9.35, 2.2], [b, 8.9, 2.05], [b, 8.1, 1.85]], 0.13, std(0x2a62c8, { roughness: 0.4 })));
  return { Q1, terms };
}
/** كونتاكتور ثلاثي: أطراف القدرة والمساعد في الواجهة، وطرفا الملف على كتف خلفي أعلاه، وA2 مكرر أسفله. */
export function contactor(volt = '230V~') {
  const cream = std(0xe9e6dc, { roughness: 0.45 }), dark = std(0x2b2f35, { roughness: 0.6 }), g = group(slab(3.7, 6.6, 1.6, 0.1, dark, [0, 0, 0.2]), slab(3.6, 4.9, 1.3, 0.1, cream, [0, 0, 1.75]), slab(3.6, 2.1, 0.55, 0.1, cream, [0, 0, 3]), slab(1.3, 0.8, 0.03, 0.04, M.dark(), [0, 0.1, 3.54], [], 0.005)), screws = {};
  // إطار بارز حول العلامة: ترتفع عنه في الراحة، وتغوص داخله عند الجذب وتبقى ظاهرة
  for (const [x, y, a, b] of [[0, 0.54, 1.5, 0.12], [0, -0.34, 1.5, 0.12], [-0.7, 0.1, 0.12, 0.8], [0.7, 0.1, 0.12, 0.8]]) g.add(slab(a, b, 0.42, 0.03, dark, [x, y, 3.54], [], 0.01));
  g.note = on => [on ? 'جاذب: الزر غاطس' : 'مرتاح: الزر بارز', () => g.localToWorld(v3(0, -0.85, 4)), on ? 'org' : 'src'];
  const T4 = [['1/L1', '2/T1'], ['3/L2', '4/T2'], ['5/L3', '6/T3'], ['13NO', '14NO']], XS = [-1.32, -0.44, 0.44, 1.32];
  T4.forEach((n, i) => [1, -1].forEach((s, j) => { const x = XS[i], q = screw([x, s * 1.6, 3.06], 0.25, 0.12); g.add(rod(0.32, 0.03, M.dark(), [x, s * 1.6, 3.03]), q, rod(0.2, 0.06, M.dark(), [x, s * 2.44, 2.45], 'y'), words(n[j], 0.78, [x, s * 2.13, 3.07], '#1d3a63', 150)); screws[n[j]] = q; }));
  for (const [n, x, s] of [['A1', -1.2, 1], ['A2', 1.2, 1], ['A2b', 1.2, -1]]) { const q = screw([x, s * 2.88, 1.86], 0.24, 0.12); g.add(rod(0.31, 0.03, M.brass(), [x, s * 2.88, 1.82]), q, rod(0.19, 0.06, M.dark(), [x, s * 3.3, 1.1], 'y'), words(n.slice(0, 2), 0.7, [x + (x < 0 ? 0.62 : -0.62), s * 2.88, 1.84], '#ffffff', 128)); screws[n] = q; }
  const flagM = M.orange(), flag = slab(1.1, 0.62, 0.62, 0.06, flagM, [0, 0.1, 3.6]); g.add(flag, words('9A  AC-3', 1.3, [-1, 0.72, 3.57], '#1d3a63', 200)); const coil = words(volt, 1.1, [1.1, 0.72, 3.57], '#b3261e', 180); g.add(coil);
  g.screws = screws; g.pull = k => { g.on = k > 0.9; flag.position.z = 3.6 - 0.6 * k; flag.scale.set(1 - 0.12 * k, 1 - 0.12 * k, 1); flagM.color.set(0xf28c1e).lerp(new T.Color(0xb8560a), k); }; g.pull(0); return g;
}

/* ---------- القاطع من الداخل ---------- */
function inside(S, X) {
  const g = group(); g.position.set(X, 0, 0); S.add(g); const skin = std(0xdedbd2, { roughness: 0.6 }), rim = std(0xf0eee7), br = M.brass(), cu = M.copper();
  g.add(slab(12, 17, 0.1, 0.4, std(0x202a3a), [0, 0, 0.05]), slab(5.6, 13.6, 0.25, 0.3, skin, [-0.8, 0, 0.2]), slab(2.4, 6.6, 0.25, 0.3, skin, [2.9, 0, 0.2]));
  const edge = (x, y, w, h) => g.add(slab(w, h, 1.7, 0.08, rim, [x, y, 0.2])); edge(-3.5, 0, 0.22, 13.6); edge(-0.8, 6.7, 5.6, 0.22); edge(-0.8, -6.7, 5.6, 0.22); edge(1.95, 5, 0.22, 3.4); edge(1.95, -5, 0.22, 3.4); edge(2.95, 3.3, 2.2, 0.22); edge(2.95, -3.3, 2.2, 0.22); edge(4, 2.1, 0.22, 2.5); edge(4, -2.1, 0.22, 2.5);
  for (const s of [1, -1]) g.add(slab(1.5, 1.3, 1, 0.08, br, [-0.4, s * 5.5, 0.5]), rod(0.4, 1.3, M.steel(), [0.95, s * 5.5, 1], 'x'), rod(0.25, 0.1, M.dark(), [-0.4, s * 6.2, 1], 'y'));
  // الملف وقلبه
  const spiral = new T.Curve(); spiral.getPoint = (t, o = v3()) => { const a = t * Math.PI * 12; return o.set(-0.4 + Math.cos(a) * 0.72, 4.2 - t * 1.9, 1.05 + Math.sin(a) * 0.72); };
  const coilM = M.copper(), coil = new T.Mesh(new T.TubeGeometry(spiral, 200, 0.13, 10), coilM), pin = rod(0.2, 2.7, M.steel(), [-0.4, 3.4, 1.05], 'y'); coil.castShadow = true;
  g.add(coil, pin, slab(0.2, 2.6, 1.9, 0.04, M.steel(), [-1.45, 3.25, 0.4]), tube([[-0.4, 5, 1], [0.2, 4.7, 1], [0.32, 4.3, 1.05]], 0.13, cu), tube([[0.32, 2.3, 1.05], [0, 1.9, 1], [-1.1, 1.5, 1], [-1.3, 1.2, 1]], 0.13, cu));
  // التلامس الثابت والذراع المتحرك
  g.add(slab(1.3, 0.24, 0.7, 0.05, cu, [-1.35, 1.05, 0.7]), slab(0.45, 0.2, 0.5, 0.04, M.steel(), [-0.95, 0.85, 0.8])); const arm = group(slab(2.3, 0.28, 0.5, 0.08, cu, [-1.05, 0, 0]), slab(0.45, 0.2, 0.46, 0.04, M.steel(), [-1.95, 0.22, 0]), rod(0.3, 0.8, M.dark(), [0, 0, 0.2])); arm.position.set(1.1, 0.35, 0.8); g.add(arm);
  // المقبض وذراعه
  const lever = group(slab(1.5, 0.7, 0.9, 0.12, M.orange(), [1.5, 0, 0]), rod(0.7, 0.9, M.orange(), [0.4, 0, 0.45])); lever.position.set(2.6, 0, 0.7); const link = slab(1.6, 0.14, 0.14, 0.04, M.steel(), [0, 0, 1.4]); g.add(lever, link);
  // المزدوج الحراري: ينحني عند السخونة
  const biM = std(0xb9a27a, { metalness: 0.8, roughness: 0.35, emissive: 0xff3a10, emissiveIntensity: 0 }), bi = new T.Mesh(new T.BufferGeometry(), biM); bi.castShadow = true; g.add(bi, slab(0.6, 0.4, 0.8, 0.05, br, [0.9, -4.45, 0.6]), tube([[-0.4, -5, 1], [0.3, -4.7, 1], [0.9, -4.5, 1]], 0.13, cu));
  const bend = k => { const p = Array.from({ length: 9 }, (_, i) => v3(0.9 + 0.75 * k * (i / 8) ** 2, -4.4 + 3 * (i / 8), 1)); bi.geometry.dispose(); bi.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(p), 24, 0.17, 6); };
  g.add(slab(0.24, 1.1, 0.5, 0.05, std(0x3a4552), [1.75, -1.35, 0.8]));
  // غرفة إخماد القوس
  const plates = Array.from({ length: 9 }, (_, i) => slab(1.7, 0.1, 1.2, 0.02, M.steel(), [-2.35, -0.9 - i * 0.32, 0.5], [], 0.01)); g.add(...plates, slab(0.1, 3.2, 1.2, 0.03, std(0xb98f5a), [-3.25, -2.2, 0.5], [], 0.01), tube([[-1.95, 1, 1], [-3.1, 0.9, 1], [-3.15, 0.1, 1], [-3.1, -0.6, 1]], 0.1, cu), tube([[-0.2, -4.2, 1], [-1.2, -4.1, 1], [-3, -4, 1]], 0.1, cu));
  const braidM = M.copper(), braid = new T.Mesh(new T.BufferGeometry(), braidM); g.add(braid); let open = 0;
  const set = k => { open = k; arm.rotation.z = 0.62 * k; pin.position.y = 3.4; lever.rotation.z = 0.35 - 0.7 * k; link.position.set(1.85, 0.2 - 0.2 * k, 1.4); link.rotation.z = -0.25 + 0.35 * k; braid.geometry.dispose(); braid.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([v3(0.8, 0.3 - 0.1 * k, 1.1), v3(0.2, -0.4, 1.3), v3(0.5, -1.1, 1.3), v3(0.9, -1.45, 1)]), 24, 0.12, 8); };
  // النبضات: من الطرف العلوي إلى السفلي
  const way = new T.CatmullRomCurve3([[-0.4, 6.6, 1.6], [-0.4, 5.2, 1.8], [0.3, 4.4, 1.9], [-0.4, 3.8, 2.1], [-0.4, 2.6, 2.1], [0.1, 1.9, 1.4], [-1, 1.3, 1.6], [-1, 0.7, 1.7], [0, 0.4, 1.6], [0.8, 0.3, 1.6], [0.2, -0.5, 1.7], [0.9, -1.5, 1.4], [0.9, -3, 1.4], [0.9, -4.4, 1.5], [-0.4, -5.2, 1.8], [-0.4, -6.6, 1.6]].map(p => v3(...p)), false, 'centripetal'), dots = Array.from({ length: 26 }, () => { const o = new T.Mesh(new T.SphereGeometry(0.13, 10, 8), new T.MeshBasicMaterial({ color: 0xffc93a, toneMapped: false })); o.visible = false; g.add(o); return o; });
  const arc = Array.from({ length: 8 }, (_, i) => { const o = new T.Mesh(new T.BoxGeometry(0.9, 0.14, 0.5), new T.MeshBasicMaterial({ color: 0xbfe0ff, toneMapped: false })); o.position.set(-2.1, -1.06 - i * 0.32, 1.7); o.visible = false; g.add(o); return o; });
  let speed = 0; const tick = t => dots.forEach((o, i) => { o.visible = speed > 0; if (speed) way.getPointAt((i / 26 + t * speed) % 1, o.position); });
  const heat = k => { biM.emissiveIntensity = 1.3 * k; bend(k); }; set(1); heat(0);
  return { g, set, heat, bend, tick, flow: k => { speed = k; }, coil: k => { coilM.emissive.set(0x3a8cff); coilM.emissiveIntensity = k; }, pin, arc, at: (x, y, z = 2) => v3(X + x, y, z), get open() { return open; } };
}

const PARTS = [
  ['الطرفان', 'في الأعلى والأسفل. يدخل السلك في الفتحة، ثم يضغط عليه البرغي. المكتوب عليهما 1 و2.', -0.4, 5.5],
  ['التلامس', 'قطعة ثابتة وذراع متحرك. إذا تلامسا مرّ التيار، وإذا ابتعدا انقطع. المقبض البرتقالي يحرّك الذراع.', -1, 0.8],
  ['الملف المغناطيسي', 'يمر فيه تيار الدائرة كله. في التيار العادي قوته ضعيفة، وفي القصر يصير مغناطيسًا قويًا ويدفع قلبه فورًا.', -0.4, 3.2],
  ['المزدوج الحراري', 'شريحة من معدنين يتمددان بمقدارين مختلفين. إذا سخنت انحنت، فضغطت على آلية الفصل.', 1, -2.9],
  ['غرفة إخماد القوس', 'صفائح معدنية متراصّة. عند الفصل تقفز شرارة بين التلامسين، فتدخل هنا وتتقطع قطعًا صغيرة وتنطفئ.', -2.3, -2.2],
];

function cbGame(g, w) {
  const S = w.S, C = cabinet(S), CB = [-3, C.RY[0], 0.75], cb = breaker('C6'), { terms } = supply(S, C), IN = inside(S, 660), pr = probe(); S.add(cb, pr); w.probe = pr;
  g.room = { live() {}, view() {} };
  const red = std(0xc62f2b, { roughness: 0.4 }), END = v3(0.4, 3, 2.2), stub = tube([[0.4, 2.7, 2.2], [0.4, 1.3, 1.8], [0.4, 0, 1.4], [-0.1, -0.9, 1.1], [-1.2, -1.1, 1], [-2.3, -0.9, 1.1], [-2.8, 0, 1.4], [-2.8, 0.9, 1.6]], 0.13, red); S.add(stub, rod(0.09, 0.5, M.steel(), [0.4, 2.95, 2.2], 'y'), rod(0.19, 0.3, std(0xc62f2b), [0.4, 2.65, 2.2], 'y'));
  const T1 = v3(-3, C.RY[0] + 3.25, 1.8), T2 = v3(-3, C.RY[0] - 3.25, 1.8), mk = (id, k, hue, root, home, lead, free, name) => Object.assign(cord(S, { root, home, hue, lead, free, r: 0.15 }), { id, k, name });
  const cords = [mk('L', 'P', 'B', [-5.08, 9.15, 1.9], [-3.9, 10.9, 3.6], [0.1, 1, 0.35], [0.5, -0.8, 0.1], 'كبري الطور L3'), mk('CT', 'C', 'R', [-2.8, 0.8, 1.6], [-5.6, 1.5, 3.4], [0, 1, 0.3], [-0.2, 1, 0.1], 'الأحمر الذاهب إلى التحكم'), mk('N', 'N', 'N', [2, 11.2, 1.6], [3.9, 10.7, 3.2], [0, -1, 0.3], [-0.2, -1, 0.1], 'الأزرق القادم من المصدر')]; cords[0].body.material = phase(2);
  const holes = [{ id: 'T1', tag: '1', label: 'الطرف 1 أعلى القاطع', dir: DN, at: () => T1.clone() }, { id: 'T2', tag: '2', label: 'الطرف 2 أسفل القاطع', dir: UP, at: () => T2.clone() }, { id: 'NT', tag: 'N', label: 'روزتة المحايد', dir: DN, at: () => v3(1.9, C.RY[0] + 2.25, 1.8) }], OK = { L: 'T1', CT: 'T2', N: 'NT' };
  g.why = { 'P>T1': 'التحكم يحتاج طورًا واحدًا، فنأخذه بكبري قصير من أحد الأطوار الثلاثة، ويدخل من أعلى القاطع. هكذا يعرف كل فني يفتح اللوحة أن الأعلى حي دائمًا، والأسفل يموت عند الفصل.', 'C>T2': 'الخارج من أسفل القاطع هو كهرباء محمية. كل ما بعدها من ضواغط وكونتاكتور يأخذ منها.', 'N>NT': 'المحايد لا يمر بهذا القاطع الأحادي. يُثبَّت على الروزتات الزرقاء بجانبه، وبينها كباري توصلها ببعضها، ومنها تأخذ كل الملفات واللمبات محايدها.' };
  g.home = [-1.1, 6.2, 17, 13.4]; const FULL = [0, -6, 32, 47], lids = C.DY.map(y => { const o = group(slab(20, 3.1, 0.14, 0.05, grey(), [0, 0, 0], [], 0.03)); o.position.set(0, y, 2.6); S.add(o); return o; });
  const reset = (n, on = false) => { w.lights(1); w.dimTo(0); w.tick = null; pr.visible = false; cb.visible = n > 0; cb.position.set(...CB); cb.rotation.x = 0; cb.set(on); red.emissive.set(0); red.emissiveIntensity = 0; lids.forEach(l => { l.visible = n > 2; }); cords.forEach(c => { c.at = n > 1 ? OK[c.id] : ''; c.show(n > 1); if (n > 1) { const h = holes.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); c.draw(1); } }); [...cb.screws, ...terms.flatMap(t => t.screws)].forEach(s => s.turn(1)); };
  g.reset = () => { reset(1); [...cb.screws, terms[0].screws[0]].forEach(s => s.turn(0)); };
  const tag = (t, x, y, k, z = 3) => [t, () => v3(x, y, z), k], drop = f => { g.sound('breaker'); cb.set(false); f?.(); };

  const intro = { name: 'اللوحة', enter() {
    reset(0); lids.forEach(l => { l.visible = false; }); w.view(...FULL, g.first);
    const P = [['ثلاث كلمات', 'الطور: السلك الذي يحمل الكهرباء، ولونه هنا بني. المحايد: سلك رجوعها، ولونه أزرق. الكبري: سلك قصير يصل طرفين متجاورين.', FULL], ['لوحة التحكم', 'هذه اللوحة سترافقك في كل مراحل القسم. في كل مرحلة تضيف إليها قطعة وتوصّلها، حتى تشغّل محركات كاملة. القدرة والتحكم معًا في اللوحة نفسها.', FULL], ['السكة', 'سكة معدنية عرضها 35 مم. كل القطع تُعلَّق عليها بلا براغٍ: القاطع والكونتاكتور والريليه والمؤقت.', [0, 6, 15, 8]], ['المجرى', 'قناة بلاستيكية تمشي فيها الأسلاك، وتخرج من بين أسنانها عند القطعة المطلوبة. ولها غطاء.', [0, -1, 13, 8]], ['الكنكتور الجانبي', 'صفّان من الأطراف المرقّمة على الجدار الأيمن. تجتمع فيهما أسلاك التحكم الخارجة من اللوحة، ولأسلاك المحرك كنكتور خاص على السكة السفلية، فيسهل ترتيبها وتتبّعها. والتوصيل بدون كنكتور صحيح أيضًا، وبعض الفنيين لا يستخدمونه.', [7, 0, 19, 22, false, 4, 0.55]], ['القاطع الثلاثي', 'المصدر ثلاثة أطوار، تدخل أعلاه عند L1 وL2 وL3. هذا قاطع دائرة القدرة: سيغذي المحرك لاحقًا. ومن أحد أطواره نأخذ كبري إلى قاطع التحكم.', [-5.6, 7, 11, 10]], ['روزتات المحايد', 'الأطراف الزرقاء بجانب القاطع كلها للمحايد N. السلك القادم يدخل الأولى فقط، ومنها كبري إلى الثانية، ثم كبري إلى الثالثة، فتصير الثلاث نقطة واحدة. دائرة التحكم هنا طور ومحايد فقط. أما هيكل اللوحة المعدني فله تأريضه المستقل.', [2.4, 6, 9, 9]]];
    const step = i => { if (i === P.length) { g.next(); return; } const [t, x, v] = P[i]; w.view(...v.slice(0, 4), !i && g.first, 4, v[6]); g.notes(...(i ? [] : [tag('سكة', 6, 6), tag('مجرى', 6, -1), tag('الباب', 17.5, -6, 'src')])); g.say(`${i + 1} من ${P.length} · ${t}\n${x}`, ['التالي', () => step(i + 1)]); }; step(0);
  } };
  const open = { name: 'داخل القاطع', enter() {
    reset(0); const V = [660, 0, 11.4, 15]; w.view(...V, true); IN.set(1); IN.heat(0); IN.coil(0); IN.flow(0); IN.arc.forEach(a => { a.visible = false; }); w.tick = IN.tick; const seen = new Set();
    const tour = i => { if (i === PARTS.length) { try3(); return; } const [t, x, a, b] = PARTS[i]; g.notes([t, () => IN.at(a, b), 'org']); g.say(`${i + 1} من ${PARTS.length} · ${t}\n${x}`, ['التالي', () => tour(i + 1)]); };
    const close = f => { IN.heat(0); IN.coil(0); IN.arc.forEach(a => { a.visible = false; }); IN.flow(0); if (IN.open < 0.01) { f(); return; } w.anim(0.35, k => IN.set(1 - k), () => { g.sound('breaker'); f(); }); };
    const part = f => { g.sound('breaker'); w.anim(0.12, k => IN.set(k), f); }, end = (id, t) => { seen.add(id); g.say(t, ['التالي', try3]); };
    const try3 = () => { g.notes(); g.say(seen.size < 3 ? `شغّله وشاهد ماذا يحدث في الداخل. (${seen.size} من 3)` : 'رأيت الحالات الثلاث: التيار العادي يمر، والحمل الزائد يفصل ببطء، والقصر يفصل فورًا.', ...[['ok', 'تيار عادي', normal], ['hot', 'حمل زائد', over], ['short', 'قصر', short]].filter(q => !seen.has(q[0])).map(q => [q[1], () => { g.say('…'); close(q[2]); }]), ...(seen.size === 3 ? [['إلى اللوحة', g.next]] : [])); };
    const normal = () => { IN.flow(0.1); g.meter('2 A', 'أقل من 6', 1); w.wait(1.6, () => end('ok', 'قاطع 6 أمبير يمر فيه 2 أمبير. الطرف، ثم الملف، ثم التلامس، ثم المزدوج الحراري، ثم الطرف الآخر. لا شيء يسخن.')); };
    const over = () => { IN.flow(0.2); g.meter('12 A', 'ضعف المكتوب', 0); g.notes(['المزدوج يسخن وينحني', () => IN.at(1, -2.9), 'org']); g.say('12 أمبير في قاطع 6: ضعف المكتوب عليه. راقب الشريحة…'); w.anim(3.6, k => IN.heat(k), () => { part(() => { IN.flow(0); g.meter('0 A', 'فصل', 1); end('hot', 'انحنت الشريحة فدفعت آلية الفصل. الحمل الزائد لا يفصل فورًا: يأخذ ثواني أو دقائق، وكلما زاد التيار أسرع. فلا يفصل بسبب ارتفاع لحظي بسيط.'); }); }); };
    const short = () => { IN.flow(0.6); g.meter('> 60 A', 'قصر', 0); IN.coil(1.6); g.notes(['الملف يدفع قلبه', () => IN.at(-0.4, 3.2), 'org'], ['القوس يتقطع هنا', () => IN.at(-2.3, -2.6), 'org']); w.wait(0.25, () => { w.anim(0.1, k => { IN.pin.position.y = 3.4 - 1.1 * k; }); part(() => { IN.pin.position.y = 2.3; g.sound('bang'); g.flash(); w.spark(IN.at(-1.2, 0.4, 2)); IN.flow(0); let n = 0; const run = () => { IN.arc.forEach((a, i) => { a.visible = n < 9 && (i + n) % 2 === 0; }); if (n++ < 9) w.wait(0.07, run); else { IN.coil(0); g.meter('0 A', 'فصل', 1); end('short', 'في أقل من عُشر ثانية صار الملف مغناطيسًا قويًا وفتح التلامس، ودخل القوس بين الصفائح فانطفأ. حرف C يعني أن الفصل الفوري يحدث بين 5 و10 أضعاف المكتوب: من 30 إلى 60 أمبير لقاطع C6.'); } }; run(); }); }); };
    tour(0);
  } };
  const pick = { name: 'اختيار القاطع', enter() {
    reset(1); cb.visible = false; w.view(0.4, 5.4, 12, 13); g.notes(tag('سلك التحكم 1 مم²', 1.2, 1.4, 'org'), tag('مكان القاطع', -3, 6));
    const ask = () => { red.emissiveIntensity = 0; g.say('دائرة التحكم تسحب قليلًا: ملف كونتاكتور ولمبات، أقل من 1 أمبير. سلكها رفيع: 1 مم². أي قاطع يحميه؟', ['C6', yes], ['C16', () => no(16)], ['C32', () => no(32)]); };
    const no = a => { g.say(`نتخيل عطلًا يسحب ${a - 1} أمبير باستمرار…`); red.emissive.set(0xff3300); w.anim(2, k => { red.emissiveIntensity = 1.4 * k; }, () => { g.sound('warn'); w.spark(v3(-0.6, -0.9, 2.2)); g.say(`القاطع C${a} لم يفصل، لأن التيار أقل من ${a}. ${a > 20 ? 'وهذا أضعاف ما يحتمله السلك الرفيع داخل المجرى، فيسخن بشدة ويتلف عازله وقد يحترق.' : 'وهذا فوق ما يحتمله السلك الرفيع بين أسلاك أخرى في المجرى، فيسخن ويتلف عازله مع الوقت.'} القاطع يُختار ليحمي السلك، لا ليناسب الجهاز فقط.`, ['اختر من جديد', ask]); }); };
    const yes = () => { g.sound('ok'); g.say('صحيح. C6 يحمي سلك 1 مم²، ويترك لتيار بدء الملفات مجالًا. ولهذا نفصل قاطع التحكم الصغير عن قاطع المحرك الكبير.', ['اقرأ ما عليه', () => read(0)]); };
    const R = [['C6', 'الرقم 6: التيار المقنن بالأمبير، أي ما يحمله باستمرار. والحرف C: مقدار التيار الذي يفصل عنده فورًا. النوع B أكثر حساسية، وD أقل حساسية لأحمال بدؤها قوي.', 1.15], ['230V~', 'الجهد الذي صُمم له. والعلامة ~ تعني تيارًا مترددًا.', -0.85], ['6000', 'أكبر تيار قصر يستطيع قطعه بأمان: 6000 أمبير. لا علاقة له بتيار التشغيل.', -1.25], ['1 و2', 'رقما الطرفين. 1 أعلى و2 أسفل. وستجدهما بالأرقام نفسها في مخططات المراحل القادمة.', 2.85]];
    const read = i => { if (i === R.length) { w.view(0.4, 5.4, 12, 13); g.next(); return; } cb.visible = true; w.view(-3, 6, 5, 7.6); const [n, x, y] = R[i]; g.notes([n, () => v3(-1.9, 6 + y, 3.4), 'org']); g.say(`${i + 1} من ${R.length} · ${n}\n${x}`, [i === R.length - 1 ? 'ثبّته على السكة' : 'التالي', () => read(i + 1)]); }; ask();
  } };
  const mount = { name: 'التثبيت على السكة', enter() {
    reset(1); w.view(-2, 4.4, 12.5, 15); const lift = k => { cb.rotation.x = 0.42 * k; cb.position.set(CB[0], CB[1] - 0.25 * k, CB[2] + 1.7 * k); }, away = v3(-3, 1.6, 5);
    cb.position.copy(away); cb.rotation.x = 0.2; const top = () => v3(-3, cb.position.y + 3, cb.position.z + 1.2), bot = () => v3(-3, cb.position.y - 3, cb.position.z + 1.2), to = (f, end) => { const p = cb.position.clone(), r = cb.rotation.x; lift(1); const q = cb.position.clone(); w.anim(0.6, k => { cb.position.lerpVectors(p, q, k); cb.rotation.x = r + (0.42 - r) * k; }, end); f?.(); };
    g.say('ظهر القاطع فيه خطاف ثابت من أعلى، ومشبك بنابض من أسفل. أي طرف تدخله في السكة أولًا؟'); const bad = () => { g.targets([]); g.sound('dead'); w.anim(0.5, k => { cb.position.x = -3 + Math.sin(k * 25) * 0.15 * (1 - k); }, () => { g.say('لا يثبت. المشبك السفلي يتحرك فلا يحمله. ابدأ بالخطاف الثابت من أعلى.'); arm(); }); };
    const arm = () => g.targets([{ id: 'top', label: 'الخطاف العلوي', at: top, tap: hook }, { id: 'bot', label: 'المشبك السفلي', at: bot, tap: bad }]);
    const hook = () => { g.targets([]); to(null, () => { g.sound('connect'); g.say('تعلّق من أعلى. الآن اضغط أسفله حتى تسمع الطقّة.'); g.targets([{ id: 'press', label: 'اضغط أسفل القاطع', big: true, at: bot, tap() { g.targets([]); w.anim(0.35, k => lift(1 - k), () => { g.sound('snap'); g.say('ثبت. لنزعه تسحب المشبك السفلي بمفك، ثم ترفعه. اتركه مفصولًا: نوصّل دائمًا والقاطع إلى أسفل.', ['إلى التوصيل', g.next]); }); } }]); }); }; arm();
  } };
  const wire = wiring(g, w, cords, holes, at => {
    const v = ctlCbVerdict(at); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; }
    g.say('لو وصلت الكهرباء هكذا…'); g.targets([]); w.wait(1, () => { const p = holes.find(h => h.id === v.at).at(); if (v.kind === 'trip') { if (v.live) cb.set(true); g.sound('bang'); g.flash(); w.spark(p, 'bang'); w.wait(0.3, () => cb.set(false)); } else { g.sound('warn'); w.spark(p); } g.fail(v, 4); });
  }, { name: 'التوصيل' }); const go = wire.enter; wire.enter = () => { go(); g.notes(tag('المصدر: 3 أطوار', -4.2, 13.2, 'src'), tag('إلى دائرة التحكم', 1.4, 2.6, 'org')); };
  const tight = tighten(g, w, 'شدّ الأطراف', 'اسحب كل سلك برفق للتأكد، ثم شدّ برغيه.', [...cb.screws, terms[0].screws[0]], () => [0.8, 6.2, 12.5, 10]), tgo = tight.enter; tight.enter = () => { reset(2); tgo(); };
  const shut = { name: 'غطاء المجرى', enter() { reset(2); cover(g, w, '', 'الأسلاك مرتبة داخل المجرى. اسحب غطاءه وأغلقه.', lids[1], [1.5, -6.5, 5], [0, C.DY[1], 2.6], () => [0, -0.6, 17, 15]).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(3); w.view(-2.4, 6, 14, 11.5); const once = (id, label, at, tap) => g.targets([{ id, label, at, tap() { g.targets([]); tap(); } }]), lev = () => v3(-3, 6, 4.2), read = (p, v, t, f) => { pr.visible = true; w.anim(0.6, k => pr.position.copy(p).add(v3(1.5 * (1 - k), -0.3 - 2 * (1 - k), 0.5 + 2 * (1 - k))), () => { g.sound('beep'); g.meter(`${v} V`, v ? 'يوجد جهد' : 'لا يوجد جهد', !!v); g.say(t, ['التالي', () => { pr.visible = false; g.meter(); f(); }]); }); };
    const top = v3(-3, 8.35, 2.9), bot = v3(-3, 3.65, 2.9), x1 = END.clone().add(v3(0, 0.1, 0.1));
    g.say('وصل المصدر، والقاطعان مفصولان. قِس الطرف العلوي أولًا.'); once('m1', 'الطرف العلوي', () => top, () => read(top, 230, 'العلوي حي مع أن القاطعين مفصولان! الكبري مأخوذ من أعلى الثلاثي، أي قبل القاطعين. فإيقاف الثلاثي لا يفصل التحكم، ولا بد من فصل المصدر نفسه قبل لمس الكبري.', () => { g.say('والآن الطرف السفلي.'); once('m2', 'الطرف السفلي', () => bot, () => read(bot, 0, 'السفلي ميت، ومثله كل دائرة التحكم. هذا ما نريده قبل العمل عليها.', () => { g.say('ارفع القاطع.'); once('breaker', 'مقبض القاطع', lev, () => { g.sound('breaker'); cb.set(true); g.say('قِس نهاية السلك الأحمر، حيث ستبدأ دائرة التحكم.'); w.wait(0.4, () => once('m3', 'نهاية السلك الأحمر', () => x1, () => read(x1, 230, 'وصلت الكهرباء المحمية. هذا السلك سيذهب في المراحل القادمة إلى ضاغط الإيقاف، ثم التشغيل، ثم ملف الكونتاكتور.', fault))); }); })); }));
    const link = tube([[0.4, 3.1, 2.3], [0.7, 2.7, 3], [1.5, 2.8, 3], [1.9, 3.8, 2.3]], 0.12, std(0x23262c)); S.add(link); link.visible = false; const go2 = () => { const f = () => { g.sound('breaker'); cb.set(true); w.wait(0.25, () => { if (link.visible) { g.sound('bang'); g.flash(); w.spark(v3(1.1, 2.8, 3.1), 'bang'); drop(() => g.say('فصل مرة أخرى في لحظته، ومع كل محاولة شرارة جديدة تتلف التلامس والسلك. ما الذي يجب فعله؟', ['أبحث عن السبب', find])); } else { g.sound('ok'); w.wait(0.7, () => g.win({ title: 'قاطع التحكم جاهز', text: 'المصدر على الأطوار الثلاثة، والكبري من أحدها إلى قاطع التحكم، والمصدر من فوق، والمحمي من تحت، والقاطع مناسب للسلك. المرحلة القادمة: الكونتاكتور، يُعلَّق على السكة الثانية ويأخذ ملفه كهرباءه من هذا القاطع.' })); } }); }; f(); };
    const find = () => { g.say('سلك أسود عارٍ يصل الأحمر بالمحايد. القاطع مفصول، فأزله بأمان.'); once('link', 'السلك العاري', () => v3(1.1, 2.8, 3.1), () => { g.sound('pick'); w.anim(0.4, k => { link.position.set(0, -3 * k, 2 * k); }, () => { link.visible = false; g.say('زال السبب. الآن ارفع القاطع.'); once('breaker', 'مقبض القاطع', lev, go2); }); }); };
    const fault = () => { g.say('بقي اختبار أخير: ماذا لو لمس سلك عارٍ الأحمر والمحايد معًا؟', ['جرّب القصر', () => { link.position.set(0, 0, 0); link.visible = true; g.say('…'); w.wait(0.4, () => { g.sound('bang'); g.flash(); w.spark(v3(1.1, 2.8, 3.1), 'bang'); drop(); w.wait(1.1, () => g.say('فصل القاطع وحده فورًا، ونزل مقبضه. ماذا تفعل الآن؟', ['أبحث عن السبب', find], ['أرفعه فورًا', go2])); }); }]); };
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); w.tick = null; f(); }; return s; };
  return [intro, open, pick, mount, wire, tight, shut, run].map(s => s === wire ? s : plain(s));
}

/* ---------- المرحلة 2: الكونتاكتور ---------- */
/** مقطع يبيّن المغناطيس والتلامسات. set(k): من 0 مفتوح إلى 1 مغلق. */
function magnet(S, X) {
  const g = group(), iron = () => std(0x8d949b, { metalness: 0.75, roughness: 0.42 }), cu = M.copper(), rim = std(0xf0eee7); g.position.set(X, 0, 0); S.add(g);
  g.add(slab(15, 18, 0.1, 0.4, std(0x202a3a), [0, 0, 0.05]), slab(12.8, 14.4, 0.25, 0.3, std(0xdedbd2, { roughness: 0.6 }), [0, 0, 0.2]), ...[-6.3, 6.3].map(x => slab(0.25, 14.4, 1.8, 0.08, rim, [x, 0, 0.2])), ...[-7.1, 7.1].map(y => slab(12.8, 0.25, 1.8, 0.08, rim, [0, y, 0.2])));
  // القلب الثابت على شكل E، وصفائحه، وحلقتا النحاس على طرفيه
  g.add(slab(8.6, 1.3, 1.3, 0.05, iron(), [0, -5.6, 0.5]), ...[-3.5, 0, 3.5].map(x => slab(1.5, 3.6, 1.3, 0.05, iron(), [x, -3.4, 0.5]))); for (const x of [-3.5, 3.5]) g.add(slab(1.62, 0.16, 1.42, 0.03, cu, [x, -1.85, 0.45], [], 0.01));
  const coilM = M.copper(), wind = new T.Curve(); wind.getPoint = (q, o = v3()) => { const a = q * Math.PI * 2 * 11; return o.set(Math.cos(a) * 1.32, -4.75 + q * 2.7, 1.15 + Math.sin(a) * 0.85); };
  const coil = new T.Mesh(new T.TubeGeometry(wind, 330, 0.115, 8), coilM); coil.castShadow = true; g.add(coil, slab(3, 0.16, 1.9, 0.04, M.dark(), [0, -4.9, 0.3]), slab(3, 0.16, 1.9, 0.04, M.dark(), [0, -1.9, 0.3]));
  for (const s of [-1, 1]) g.add(slab(1, 1, 0.9, 0.06, M.brass(), [s * 5.5, -3.4, 0.5]), screw([s * 5.5, -3.4, 1.42], 0.3, 0.12), words(s < 0 ? 'A1' : 'A2', 1.3, [s * 5.4, -2.35, 2.4], '#b3261e', 128));
  g.add(tube([[-5.1, -3.4, 1.6], [-4.4, -4.3, 2.2], [-2.4, -4.7, 2.2], [-1.3, -4.7, 1.6]], 0.1, cu), tube([[5.1, -3.4, 1.6], [4.4, -2.5, 2.2], [2.4, -2.1, 2.2], [1.3, -2.1, 1.6]], 0.1, cu));
  // المتحرك: القلب العلوي وحامل بلاستيكي يحمل الجسور
  const mv = group(slab(8.6, 1.1, 1.3, 0.05, iron(), [0, 0.35, 0.5]), ...[-3.5, 0, 3.5].map(x => slab(1.5, 0.8, 1.3, 0.05, iron(), [x, -0.45, 0.5])), ...[-5.3, 5.3].map(x => slab(0.5, 6.6, 0.8, 0.08, M.navy(), [x, 3.6, 0.6])), slab(11.1, 0.7, 0.8, 0.08, M.navy(), [0, 6.2, 0.6]), slab(11.1, 0.5, 0.9, 0.08, M.navy(), [0, 0.95, 0.55])); g.add(mv);
  const P = [-3.75, -1.25, 1.25, 3.75], names = [['1', '2'], ['3', '4'], ['5', '6'], ['13', '14']];
  P.forEach((x, i) => {
    const aux = i === 3; mv.add(slab(1.9, 0.22, 0.7, 0.04, cu, [x, 4.6, 0.7]), rod(0.1, 1.2, M.steel(), [x, 5.3, 1], 'y'), ...[-0.7, 0.7].map(d => slab(0.42, 0.16, 0.6, 0.03, M.steel(), [x + d, 4.42, 0.75])));
    [-0.7, 0.7].forEach((d, j) => g.add(slab(0.55, 0.2, 0.7, 0.04, cu, [x + d, 3.35, 0.7]), slab(0.42, 0.16, 0.6, 0.03, M.steel(), [x + d, 3.52, 0.75]), slab(0.24, 1.2, 0.3, 0.03, cu, [x + d, 2.75, 0.7]), words(names[i][j], 0.95, [x + d, 1.8, 1.7], aux ? '#0f7a4a' : '#1d3a63', 128)));
  });
  const springs = [-4.85, 4.85].map(x => { const m = new T.Mesh(new T.BufferGeometry(), M.steel()); m.castShadow = true; g.add(m); return [m, x]; });
  const flux = [-1, 1].map(s => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0, -5.5], [0, -2.5], [0, 0], [s * 0.7, 0.4], [s * 2.9, 0.4], [s * 3.5, 0], [s * 3.5, -2.5], [s * 3.5, -5], [s * 2.9, -5.6], [s * 0.7, -5.6]].map(p => v3(p[0], p[1], 2)), true, 'centripetal'), 120, 0.09, 8), new T.MeshBasicMaterial({ color: 0x4aa3ff, transparent: true, opacity: 0, depthTest: false, toneMapped: false })); g.add(m); return m; });
  const dots = P.flatMap((x, i) => Array.from({ length: 6 }, (_, j) => { const o = new T.Mesh(new T.SphereGeometry(0.13, 10, 8), new T.MeshBasicMaterial({ color: i === 3 ? 0x35d07f : 0xffc93a, toneMapped: false })); o.visible = false; g.add(o); return [o, new T.CatmullRomCurve3([v3(x - 0.7, 2.2, 1.4), v3(x - 0.7, 3.5, 1.6), v3(x, 3.8, 1.7), v3(x + 0.7, 3.5, 1.6), v3(x + 0.7, 2.2, 1.4)]), j / 6]; }));
  let at = 0, on = 0, hum = 0; const DROP = 0.92;
  const set = k => { at = k; mv.position.y = -DROP * k; springs.forEach(([m, x]) => { const top = -0.2 - DROP * k, c = new T.Curve(); c.getPoint = (q, o = v3()) => { const a = q * Math.PI * 14; return o.set(x + Math.cos(a) * 0.36, -6.2 + (top + 6.2) * q, 1.1 + Math.sin(a) * 0.36); }; m.geometry.dispose(); m.geometry = new T.TubeGeometry(c, 110, 0.07, 6); }); }; set(0);
  return { set, get at() { return at; }, power(k, h = 0) { on = k; hum = h; coilM.emissive.set(0xff7a1a); coilM.emissiveIntensity = 0.55 * k; flux.forEach(m => { m.material.opacity = 0.85 * k; }); }, tick: t => { if (hum) set(0.3 + 0.16 * Math.sin(t * 60)); const go = at > 0.97 && on; dots.forEach(([o, c, j]) => { o.visible = !!go; if (go) c.getPointAt((j + t * 0.5) % 1, o.position); }); }, p: (x, y) => v3(X + x, y, 2) };
}
const CPARTS = [
  ['الملف', 'سلك نحاسي طويل ملفوف حول قلب حديدي. طرفاه A1 وA2. إذا وصلته الكهرباء صار مغناطيسًا.', 0, -3.3],
  ['القلب الثابت', 'حديد من صفائح على شكل حرف E. يجمع قوة المغناطيس ويوجهها إلى أعلى.', -3.5, -4.6],
  ['القلب المتحرك', 'حديد ينجذب إلى الأسفل عند تشغيل الملف، ويسحب معه كل التلامسات دفعة واحدة.', 0, 0.4],
  ['النابض', 'يعيد القلب المتحرك إلى مكانه حين تنقطع الكهرباء، فتنفتح التلامسات وحدها.', 4.7, -2],
  ['حلقة النحاس', 'التيار المتردد يمر بالصفر مرات كثيرة في الثانية. هذه الحلقة تُبقي جزءًا من الجذب في تلك اللحظات، فلا يهتز ولا يطن.', 3.5, -1.7],
  ['تلامسات القدرة', 'ثلاثة جسور للأطوار الثلاثة: 1-2 و⁦3-4⁩ و⁦5-6⁩. تحمل تيار المحرك الكبير.', -1.25, 4.5],
  ['التلامس المساعد ⁦13-14⁩', 'صغير، لدائرة التحكم فقط. حروفه NO تعني: مفتوح في الراحة. به سنجعل المحرك يستمر بعد أن تترك الزر.', 3.75, 4.5],
];

function kGame(g, w) {
  const S = w.S, C = cabinet(S), { terms, Q1 } = supply(S, C), cb = breaker('C6'), K = [-4.5, C.RY[1], 0.75], km = contactor(), IN = magnet(S, 660), pr = probe(); cb.position.set(-3, C.RY[0], 0.75); S.add(cb, km, pr); w.probe = pr; g.room = { live() {}, view() {} };
  const blk = std(0x23262c, { roughness: 0.45 }), blu = std(0x2a62c8, { roughness: 0.4 }), red = std(0xc62f2b, { roughness: 0.4 });
  // المنجز في المرحلة الأولى، ومسار السلكين في المجرى حتى يخرجا فوق الكونتاكتور
  S.add(tube([[-5.08, 9.2, 1.9], [-4.9, 10.6, 2.4], [-3.5, 10.7, 2.3], [-3, 9.2, 1.8]], 0.15, phase(2)), tube([[2, 11.3, 1.6], [2, 10.2, 1.8], [1.9, 9.2, 1.8], [1.9, 8.2, 1.8]], 0.15, blu));
  S.add(tube([[-3, 2.8, 1.8], [-2.9, 1.8, 1.8], [-2.8, 0.9, 1.6], [-2.8, 0, 1.4], [-3.3, -0.6, 1.1], [-4.4, -0.7, 1], [-5.5, -0.9, 1.1], [-6, -1.8, 1.4], [-6, -2.9, 1.6]], 0.15, red), tube([[2.95, 3.8, 1.8], [2.9, 1.8, 1.8], [2.8, 0.9, 1.6], [2.8, 0, 1.4], [2.2, -1, 1.1], [0.8, -1.3, 1], [-2, -1.3, 1], [-3.1, -1.4, 1.1], [-3.6, -2, 1.4], [-3.6, -2.9, 1.6]], 0.15, blu));
  const lid = group(slab(20, 3.1, 0.14, 0.05, grey(), [0, 0, 0], [], 0.03)); lid.position.set(0, C.DY[1], 2.6); S.add(lid);
  const P = (x, y, z = 1.85) => v3(K[0] + x, K[1] + y, z), mk = (id, hue, root, home, name) => { const c = cord(S, { root, home, hue, lead: [0, -1, 0.15], free: [0, -1, 0.1], r: 0.15 }), show = c.show; return Object.assign(c, { id, k: id, name, show(k) { show(k); c.slack = 0.42; } }); };
  const cords = [mk('C', 'R', [-6, -2.8, 1.6], [-8.4, -5.4, 3.6], 'الأحمر القادم من القاطع'), mk('N', 'N', [-3.6, -2.8, 1.6], [-0.6, -5.4, 3.6], 'الأزرق القادم من المحايد')];
  const holes = [['A1', 'A1', 'الطرف A1', -1.2, 3.35, DN], ['A2', 'A2', 'الطرف A2', 1.2, 3.35, DN], ['T1', '2/T1', 'الطرف ⁦2/T1⁩', -1.32, -2.5, UP, 3.2], ['X14', '14', 'الطرف 14NO', 1.32, -2.5, UP, 3.2]].map(([id, tag, label, x, y, dir, z]) => ({ id, tag, label, dir, at: () => P(x, y, z) })), OK = { C: 'A1', N: 'A2' };
  g.why = { 'C>A1': 'هذا سلك مؤقت يأخذ الكهرباء المحمية من القاطع إلى الملف مباشرة. في المرحلة القادمة نفكه، ونضع في طريقه ضاغط الإيقاف ثم ضاغط التشغيل.', 'N>A2': 'المحايد يذهب إلى A2 مباشرة ويبقى موصولًا دائمًا. كل الضواغط توضع في طريق A1، أي في جهة الطور، فيموت الملف كله عند الإيقاف.' };
  g.home = [K[0], -6.4, 11.4, 11]; const V = [-3.4, -0.6, 14.5, 23], cw = [km.screws.A1, km.screws.A2];
  const reset = (n, on = false) => { w.lights(1); w.dimTo(0); w.tick = null; pr.visible = false; km.visible = n > 0; km.position.set(...K); km.rotation.x = 0; km.pull(on ? 1 : 0); cb.set(on); lid.visible = n > 2; cords.forEach(c => { c.at = n > 1 ? OK[c.id] : ''; c.show(n > 1); if (n > 1) { const h = holes.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); c.draw(1); } }); [...cb.screws, ...Object.values(km.screws), ...terms.flatMap(t => t.screws)].forEach(s => s.turn(1)); };
  g.reset = () => { reset(1); cw.forEach(s => s.turn(0)); };
  const tag = (t, p, k) => [t, () => p.clone().setZ(3.4), k], once = (id, label, at, tap) => g.targets([{ id, label, at, tap() { g.targets([]); tap(); } }]);

  const intro = { name: 'مكانه في الدائرة', enter() {
    reset(0); w.view(...V, g.first);
    const L = [['من أين نبدأ؟', 'هذه لوحتك من المرحلة الأولى: قاطع التحكم موصول، ومنه سلك أحمر محمي. مسار التيار في الدائرة النهائية: القاطع، ثم ضاغط الإيقاف، ثم ضاغط التشغيل، ثم ملف الكونتاكتور، ثم المحايد.', [tag('قاطع التحكم', v3(-0.6, 6.4, 0)), tag('المحايد', v3(2.6, 2.6, 0), 'src')]],
      ['لماذا الكونتاكتور أولًا؟', 'لأنه القطعة التي تتحكم بها الضواغط. نوصّله اليوم بالقاطع مؤقتًا لنفهم كيف يعمل. وفي المرحلة القادمة نضع الإيقاف ثم التشغيل بين القاطع وبينه، بالترتيب الصحيح.', [tag('مكان الكونتاكتور', v3(K[0], K[1], 0), 'org')]],
      ['ما فائدته؟', 'مفتاح كبير تشغّله كهرباء صغيرة. ملفه يحتاج جزءًا صغيرًا من الأمبير، وتلامساته تحمل تيار المحرك كله. فتضغط زرًا خفيفًا وآمنًا، وهو يقوم بالعمل الثقيل بعيدًا عن يدك.', []]];
    const step = i => { if (i === L.length) { g.next(); return; } const [n, x, q] = L[i]; g.notes(...q); g.say(`${i + 1} من ${L.length} · ${n}\n${x}`, ['التالي', () => step(i + 1)]); }; step(0);
  } };
  const open = { name: 'داخل الكونتاكتور', enter() {
    reset(0); w.view(660, 0, 13.6, 16, true); IN.set(0); IN.power(0); w.tick = IN.tick; const seen = new Set(), power = (q, h) => { IN.power(q, h); g.hum(q === 1); };
    const tour = i => { if (i === CPARTS.length) { menu(); return; } const [n, x, a, b] = CPARTS[i]; g.notes([n, () => IN.p(a, b), 'org']); g.say(`${i + 1} من ${CPARTS.length} · ${n}\n${x}`, ['التالي', () => tour(i + 1)]); };
    const off = f => { const a = IN.at; power(0); if (a < 0.01) { f(); return; } w.anim(0.16, k => IN.set(a * (1 - k)), () => { g.sound('clack'); f(); }); }, end = (id, t) => { seen.add(id); g.say(t, ['التالي', menu]); };
    const menu = () => { g.notes(); const T3 = [['on', 'وصّل الكهرباء', () => { power(1); g.meter('230 V', 'على الملف', 1); w.anim(0.14, k => IN.set(k), () => { g.sound('clack'); w.wait(1.4, () => end('on', 'جذب الملف القلب المتحرك في جزء صغير من الثانية، فأغلقت التلامسات كلها معًا. الأصفر تيار المحرك، والأخضر تيار التحكم. ولا اتصال كهربائيًا بين الملف وتلامسات القدرة: حركة فقط.')); }); }], ['off', 'اقطع الكهرباء', () => { power(1); IN.set(1); g.meter('230 V', 'على الملف', 1); w.wait(0.9, () => { g.meter('0 V', 'انقطعت', 0); off(() => w.wait(0.5, () => end('off', 'اختفى المغناطيس، فدفع النابض القلب إلى أعلى وانفتحت التلامسات وحدها. لذلك إذا انقطعت كهرباء المكان توقف المحرك.'))); }); }], ['low', 'جهد ضعيف', () => { power(0.45, 1); g.meter('120 V', 'أقل من المطلوب', 0); g.sound('hum'); w.wait(1.8, () => { power(0); end('low', 'الجذب ضعيف: القلب يهتز ولا يصل، فتسمع طنينًا، وتشرر التلامسات. والملف يسحب تيارًا أكبر من المعتاد لأن الفجوة لم تُغلق، فيسخن وقد يحترق. وتسمع الطنين أيضًا إذا اتسخ وجه القلب أو انكسرت حلقة النحاس.'); }); }]].filter(q => !seen.has(q[0]));
      g.meter(); g.say(T3.length ? `جرّب الحالات الثلاث. (${seen.size} من 3)` : 'الكونتاكتور مغناطيس يحرّك مفاتيح. هذا كل ما فيه.', ...T3.map(q => [q[1], () => { g.say('…'); off(q[2]); }]), ...(T3.length ? [] : [['إلى الواجهة', g.next]])); };
    tour(0);
  } };
  const pick = { name: 'قراءة الواجهة واختيار الملف', enter() {
    reset(1); const near = now => w.view(K[0], K[1], 5.6, 8.4, now); near(true);
    const R = [['الأطراف العليا ⁦1/L1⁩ و⁦3/L2⁩ و⁦5/L3⁩', 'يدخل منها المصدر: ثلاثة أطوار. هذه دائرة القدرة، ونوصّلها في مرحلة المحرك.', 0, 2.1], ['الأطراف السفلى ⁦2/T1⁩ و⁦4/T2⁩ و⁦6/T3⁩', 'تخرج إلى المحرك. كل رقم فردي في الأعلى يقابله رقم زوجي تحته.', -0.4, -2.1], ['13NO و14NO', 'التلامس المساعد لدائرة التحكم. إن رأيت 21NC و22NC فهو مغلق في الراحة ويفتح عند التشغيل. وإذا كبرت الدائرة واحتجت نقاطًا أكثر، تُركَّب كتلة نقاط مساعدة على واجهته، وسنضيفها حينها.', 1, -2.1], ['A1 وA2', 'طرفا الملف، على كتف خلفي. وA2 مكرر أعلى القطعة وأسفلها: نقطة واحدة، فاستعمل الأقرب.', 0, 2.9], ['9A AC-3', 'AC-3 تعني تشغيل محرك عادي وإيقافه. فهذا الكونتاكتور لمحرك تياره 9 أمبير أو أقل. ومع حمل آخر يختلف الرقم، فاقرأ البطاقة.', -1, 0.7], ['230V~', 'جهد الملف وحده، لا جهد المحرك. هذا أهم رقم قبل التوصيل.', 1, 0.7]];
    const read = i => { if (i === R.length) { ask(); return; } const [n, x, a, b] = R[i]; g.notes([n.length > 18 ? n.slice(0, 14).trim() : n, () => P(a, b > 0 ? b + 0.75 : b - 0.75, 4), 'org']); g.say(`${i + 1} من ${R.length} · ${n}\n${x}`, ['التالي', () => read(i + 1)]); };
    const ask = () => { g.notes(); near(); g.say('دائرة التحكم في لوحتك طور ومحايد: 230 فولت. أمامك ثلاثة كونتاكتورات متشابهة، والفرق جهد الملف. أيها تختار؟', ['24V~', low], ['230V~', yes], ['400V~', high]); };
    const low = () => { g.say('ملف 24 فولت على 230…'); w.wait(0.6, () => { km.pull(1); g.sound('clack'); w.wait(0.5, () => { g.sound('zap'); w.spark(P(0, 2.4, 3)); km.pull(0); g.say('جذب لحظة ثم احترق. وصله جهد يقارب عشرة أضعاف جهده، فمر فيه تيار كبير وذاب عازله. الشكل واحد، فاقرأ جهد الملف دائمًا.', ['اختر من جديد', ask]); }); }); };
    const high = () => { g.say('ملف 400 فولت على 230…'); g.sound('hum'); w.anim(1.8, k => km.pull(0.35 + 0.2 * Math.sin(k * 90)), () => { km.pull(0); g.say('يطن ولا يغلق. وصله أقل من 60% من جهده، والمطلوب عادة 85% على الأقل. ولو تركته هكذا سخن الملف.', ['اختر من جديد', ask]); }); };
    const yes = () => { g.sound('ok'); g.say('صحيح. جهد الملف يساوي جهد دائرة التحكم. وفي مصانع كثيرة تكون الدائرة 24 فولت لأنها أأمن، فيُختار ملف 24.', ['ثبّته على السكة', g.next]); }; read(0);
  } };
  const mount = { name: 'التثبيت على السكة', enter() {
    reset(1); w.view(K[0], -8.6, 11, 15); const lift = k => { km.rotation.x = 0.36 * k; km.position.set(K[0], K[1] - 0.25 * k, K[2] + 1.6 * k); }; km.position.set(K[0], -10.5, 5.2); km.rotation.x = 0.2;
    g.say('السكة الثانية أسفل القاطع. يُعلَّق الكونتاكتور مثل القاطع: من أعلى أولًا. وليكن A1 إلى أعلى.'); once('top', 'علّقه من أعلى', () => v3(K[0], km.position.y + 2.6, km.position.z + 1.5), () => { const p = km.position.clone(), a = km.rotation.x; lift(1); const q = km.position.clone(); w.anim(0.6, k => { km.position.lerpVectors(p, q, k); km.rotation.x = a + (0.36 - a) * k; }, () => { g.sound('connect'); g.say('تعلّق. اضغط أسفله حتى يطق.'); once('press', 'اضغط أسفله', () => v3(K[0], km.position.y - 2.4, km.position.z + 2.4), () => w.anim(0.35, k => lift(1 - k), () => { g.sound('snap'); g.say('ثبت. واترك حوله فراغًا بحسب تعليماته، لأن الملف يسخن قليلًا أثناء العمل.', ['إلى التوصيل', g.next]); })); }); });
  } };
  const wire = wiring(g, w, cords, holes, at => {
    const v = coilVerdict(at); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; }
    g.targets([]); g.say('ارفع القاطع ولنرَ…'); w.wait(0.8, () => { g.sound('breaker'); cb.set(true); w.wait(0.5, () => { if (v.kind === 'warn') { km.pull(1); g.sound('clack'); g.hum(1); } else g.sound('dead'); w.wait(0.9, () => g.fail(v, 4)); }); });
  }, { name: 'توصيل الملف' }), go = wire.enter; wire.enter = () => { go(); g.notes(tag('من القاطع C6', v3(-7, -1, 0), 'org'), tag('من المحايد N', v3(-1.8, -1, 0), 'src')); };
  const tight = tighten(g, w, 'شدّ طرفي الملف', 'اسحب كل سلك برفق، ثم شدّ برغيه. الطرف المرتخي يجعل الملف يطن ويفصل ويعود.', cw, () => [K[0], -5.4, 8.4, 9]), tgo = tight.enter; tight.enter = () => { reset(2); tgo(); };
  const run = { name: 'التشغيل', enter() {
    reset(3); w.view(...V); const lev = () => v3(-3, 6, 4.2), near = () => w.view(K[0], -6.6, 10, 11), top = P(-1.32, 1.6, 4.1), aux = P(1.32, 1.6, 4.1);
    const read = (p, ok, t, f) => { pr.visible = true; w.anim(0.6, k => pr.position.copy(p).add(v3(1.5 * (1 - k), -0.3 - 2 * (1 - k), 0.2 + 2 * (1 - k))), () => { g.sound(ok ? 'beep' : 'pick'); g.meter(ok ? '0 Ω' : 'OL', ok ? 'متصل' : 'مفتوح', ok); g.say(`${t}\n${ok ? 'الشاشة 0 Ω: المقاومة صفر تقريبًا، أي أن الطرفين متصلان. والعلامة Ω تعني أوم، وحدة قياس المقاومة.' : 'الشاشة OL: المقاومة أكبر من مدى الجهاز، أي أن الطريق بين الطرفين مفتوح.'}`, ['التالي', () => { pr.visible = false; g.meter(); f(); }]); }); };
    const flip = (k, f) => { w.view(...V); once('breaker', 'مقبض القاطع', lev, () => { g.sound('breaker'); cb.set(k); w.wait(0.12, () => w.anim(0.12, q => km.pull(k ? q : 1 - q), () => { g.sound('clack'); g.hum(k); g.notes(km.note(k)); w.wait(0.8, f); })); }); };
    near(); g.notes(km.note(0)); g.say('أطراف القدرة غير موصولة بشيء بعد، فنستطيع قياس الاستمرارية عليها. ابدأ بين ⁦1/L1⁩ و⁦2/T1⁩ والملف بلا كهرباء.');
    once('m1', 'بين 1 و2', () => top, () => read(top, false, 'مفتوح. في الراحة لا يمر شيء إلى المحرك.', () => { g.say('ارفع القاطع لتصل الكهرباء إلى الملف، واستمع.'); flip(true, () => { near(); g.say('طقّة واحدة، وغاص الزر البرتقالي داخل إطاره: الملف جاذب. قِس مرة أخرى.'); once('m2', 'بين 1 و2', () => top, () => read(top, true, 'أُغلق. ومثله ⁦3-4⁩ و⁦5-6⁩ في اللحظة نفسها، فتصل الأطوار الثلاثة إلى المحرك معًا.', () => { g.say('والآن التلامس المساعد.'); once('m3', 'بين 13 و14', () => aux, () => read(aux, true, 'أُغلق أيضًا. احفظ هذا: سنستعمله في المرحلة القادمة ليبقى الكونتاكتور عاملًا بعد أن تركت الزر.', () => { g.say('أنزل القاطع.'); flip(false, () => { g.sound('ok'); g.say('انفتح وحده بالنابض. لكن هل يصح أن نشغّل محركًا بمقبض قاطع كل مرة؟', ['لا، نحتاج ضواغط', done], ['نعم', () => g.say('القاطع صُنع للحماية، لا للتشغيل المتكرر. وإذا عادت الكهرباء بعد انقطاعها عاد المحرك وحده فجأة، وهذا خطر.', ['فهمت', done])]); }); })); })); }); }));
    const done = () => g.win({ title: 'الكونتاكتور يعمل', text: 'ملف صغير يحرّك تلامسات كبيرة. السلك الأحمر إلى A1 مؤقت: في المرحلة القادمة نفكه، ونمرّ أولًا بضاغط الإيقاف، ثم ضاغط التشغيل، ثم A1. ومع التلامس ⁦13-14⁩ يثبت التشغيل.' });
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); w.tick = null; f(); }; return s; };
  return [intro, open, pick, mount, wire, tight, run].map(s => s === wire ? s : plain(s));
}

/* ---------- المرحلة 3: الإيقاف والتشغيل ---------- */
const box3 = (w, h, d, m, p) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(...p); return o; };
/** مقطع الضاغطين: 0 الإيقاف (مغلق في الراحة) و1 التشغيل (مفتوح في الراحة). press(i، من 0 إلى 1). */
function buttonCut(S, X) {
  const g = group(), cu = M.copper(), units = []; g.position.set(X, 0, 0); S.add(g); g.add(slab(16, 19, 0.1, 0.4, std(0x202a3a), [0, 0, 0.05]));
  [[-3.4, 0xc62828, ['1', '2'], 'NC', 0.7], [3.4, 0x2e9e4a, ['3', '4'], 'NO', -0.9]].forEach(([x, hue, n, kind, pad], i) => {
    g.add(slab(5.8, 10.4, 0.25, 0.3, std(0xdedbd2, { roughness: 0.6 }), [x, -1.6, 0.2]), slab(6.4, 0.45, 1.7, 0.06, std(0xaab0b3), [x, 3.75, 0.2]), slab(3.6, 0.5, 1.9, 0.08, M.steel(), [x, 4.2, 0.2]), words(kind, 1.9, [x, -5.9, 0.6], '#1d3a63', 128));
    for (const [s, k] of [[-1, 0], [1, 1]]) g.add(slab(1.1, 0.9, 1, 0.06, M.brass(), [x + s * 2, -4.1, 0.5]), screw([x + s * 2, -4.1, 1.52], 0.3, 0.12), slab(0.24, pad + 4, 0.4, 0.03, cu, [x + s * 1.75, (pad - 4) / 2, 0.7]), slab(1, 0.2, 0.7, 0.03, cu, [x + s * 1.35, pad, 0.6]), slab(0.4, 0.16, 0.6, 0.03, M.steel(), [x + s * 1.05, pad + (i ? 0.17 : -0.17), 0.65]), words(n[k], 1.2, [x + s * 2, -5, 0.6], '#1d3a63', 128));
    const by = i ? pad + 1.15 : pad - 0.36, mv = group(slab(2.8, 1.1, 1.5, 0.2, std(hue, { roughness: 0.35 }), [x, 5.4, 0.35]), rod(0.24, 5.2 - by, M.navy(), [x, (by + 5) / 2, 1], 'y'), slab(2.7, 0.2, 0.7, 0.04, cu, [x, by, 0.65]), ...[-1.05, 1.05].map(d => slab(0.4, 0.16, 0.6, 0.03, M.steel(), [x + d, by + (i ? -0.17 : 0.17), 0.7]))); g.add(mv);
    const sp = new T.Mesh(new T.BufferGeometry(), M.steel()); g.add(sp);
    const way = new T.CatmullRomCurve3([[-2, -4.4], [-1.75, -3], [-1.7, pad - 0.2], [-1, pad], [0, pad], [1, pad], [1.7, pad - 0.2], [1.75, -3], [2, -4.4]].map(p => v3(x + p[0], p[1], 1.6)), false, 'centripetal'), dots = Array.from({ length: 12 }, () => { const o = new T.Mesh(new T.SphereGeometry(0.14, 10, 8), new T.MeshBasicMaterial({ color: 0xffc93a, toneMapped: false })); o.visible = false; g.add(o); return o; });
    const u = { k: 0, set(k) { u.k = k; const d = i ? 0.81 : 0.7; mv.position.y = -d * k; const top = by - 0.15 - d * k, c = new T.Curve(); c.getPoint = (q, o = v3()) => { const a = q * Math.PI * 12; return o.set(x + Math.cos(a) * 0.45, -3.4 + (top + 3.4) * q, 1 + Math.sin(a) * 0.45); }; sp.geometry.dispose(); sp.geometry = new T.TubeGeometry(c, 90, 0.07, 6); }, closed: () => (i ? u.k > 0.97 : u.k < 0.03), tick(t2) { const on = u.closed(); dots.forEach((o, j) => { o.visible = on; if (on) way.getPointAt((j / 12 + t2 * 0.18) % 1, o.position); }); }, cap: () => v3(X + x, 5.4 + mv.position.y, 2.4), mid: () => v3(X + x, pad, 2) }; u.set(0); units.push(u);
  });
  return { u: units, tick: q => units.forEach(x => x.tick(q)) };
}
/** المخطط: كل سلك يضيء حين تصله الكهرباء، وكل تلامس يتحرك. show({b,stop,start,km,cut}). */
function ladder(S, X) {
  const d = sheet(S, X, 14, 20, 1.6), pw = power(S, X, 14, 20, 1.6, ['KM']), x = -0.6, h = 3.6;
  d.end('L3', x, 10.6); d.wire('L', [x, 10.4], [x, 9.5]); d.contact('cb', x, 8.9, { act: 'cut', name: 'C6', t: ['1', '2'] });
  d.wire('1', [x, 8.3], [x, 6.2]); d.contact('stop', x, 5.6, { kind: 'nc', act: 'push', name: 'STOP', hue: '#ff8a8a', t: ['1', '2'] });
  d.wire('2', [x, 5], [x, 2.2]); d.wire('2', [x, 3.2], [h, 3.2], [h, 2.2]); d.dot('2', x, 3.2);
  d.contact('start', x, 1.6, { act: 'push', name: 'START', hue: '#7fe0a0', t: ['3', '4'] }); d.contact('hold', h, 1.6, { name: 'KM', t: ['13', '14'] });
  d.wire('3', [x, 1], [x, -2.4]); d.wire('3', [h, 1], [h, 0], [x, 0]); d.dot('3', x, 0); d.coil('km', x, -3, 'KM');
  d.wire('N', [x, -3.6], [x, -5.8]); d.end('N', x, -6);
  d.num('1', x - 0.7, 7.3); d.num('2', x - 0.7, 4.1); d.num('3', x - 0.7, -1.2);
  let s0 = { b: 1, stop: 0, start: 0, km: 0 };
  return { show(o) { const s = s0 = { ...s0, ...o }, l2 = s.b && !s.stop, l3 = l2 && (s.start || s.km); d.show({ L: 1, 1: s.b, 2: l2, 3: l3 }, { cb: s.b, stop: !s.stop, start: s.start, hold: s.km }, { km: l3 }); pw.show([l3]); }, p: d.p };
}

/** لون لكل رقم سلك: 1 أحمر، وما بعده أسود. الأزرق للمحايد والأسود للقدرة. */
// ألوان دائرة التحكم: الأحمر قبل أي تلامس، والأسود بعده. والمحايد أزرق.
export const RED = 0xc62f2b, BLACK = 0x1c1f24, ctl = (hue = BLACK) => std(hue, { roughness: 0.4, emissive: hue === BLACK ? 0x9aa4b4 : hue, emissiveIntensity: 0 });
const HUE3 = [RED, BLACK, BLACK];
function pGame(g, w, more) {
  const S = w.S, C = cabinet(S), { terms, Q1 } = supply(S, C), cb = breaker('C6'), K = [-4.5, C.RY[1], 0.75], km = contactor(), CUT = buttonCut(S, 660), LAD = ladder(S, 720), pr = probe(); cb.position.set(-3, C.RY[0], 0.75); km.position.set(...K); S.add(cb, km, pr); w.probe = pr; g.room = { live() {}, view() {} };
  const wireM = (c = 0) => ctl(HUE3[c]), blu = std(0x2a62c8, { roughness: 0.4 });
  S.add(tube([[-5.08, 9.2, 1.9], [-4.9, 10.6, 2.4], [-3.5, 10.7, 2.3], [-3, 9.2, 1.8]], 0.15, phase(2)), tube([[2, 11.3, 1.6], [2, 10.2, 1.8], [1.9, 9.2, 1.8], [1.9, 8.2, 1.8]], 0.15, blu), laid([[2.95, 3.8, 1.8], [2.95, 0.2, 2.1], [2.95, -2.1, 2.1], [2.3, -2.1, 0.8], [-3.6, -2.1, 0.8], [-3.6, -3, 1.6], [-3.3, -3.8, 1.85]], 0.15, blu));
  const temp = tube([[-3, 2.8, 1.8], [-2.9, 1.8, 1.8], [-2.8, 0.9, 1.6], [-2.8, 0, 1.4], [-3.3, -0.6, 1.1], [-4.4, -0.7, 1], [-5.5, -0.9, 1.1], [-6, -1.8, 1.4], [-6, -2.8, 1.6], [-5.7, -3.8, 1.85]], 0.15, wireM()); S.add(temp);
  // أسلاك الباب الثلاثة: من القطعة إلى المجرى الأفقي، فالطولي، فالكنكتور على الجدار الأيمن. ومن الكنكتور تمتد حرّة إلى الباب
  const M1 = wireM(0), M2 = wireM(1), M3 = wireM(2), side = (i, x, y0, z, y) => [[x, y0, z], [x, y, z], [13.8, y, C.down.pt(i, 3.1)[2]], ...C.down.via(i)];
  const runs = [laid([[-3, 2.8, 1.8], [-3, -0.3, 1.2], ...side(0, 11.9, -0.3, 1.2, -2)], 0.15, M1), laid([...side(1, 11.5, -0.9, 1.5, -2.4).reverse(), [-2.4, -0.9, 1.5], [-2.4, -1.7, 1.5], [-2.8, -2.9, 1.8]], 0.15, M2), laid([...side(2, 11.1, -1.5, 0.6, -2.8).reverse(), [-5.6, -1.5, 0.6], [-6, -2.9, 1.6]], 0.15, M3)], hold = tube([[-5.55, -3.7, 1.95], [-5.95, -3.05, 2.1], [-6.9, -3.4, 2.2], [-7.1, -5, 2], [-7.1, -9, 2], [-6.6, -10.6, 2]], 0.13, M3); S.add(...runs, hold);
  const lid = group(slab(20, 3.1, 0.14, 0.05, grey(), [0, 0, 0], [], 0.03)); lid.position.set(0, C.DY[1], 2.6); S.add(lid);
  // الباب: كل ما عليه داخل dw بإحداثيات المشهد والباب مفتوح تمامًا (زاويته صفر)
  const D = C.door, dw = group(), UPZ = DEEP - 5, dz = group(), BX = [26.7, 30.9], BY = -14; dw.position.set(-15.9, 6, -DEEP); D.add(dw); dz.position.z = UPZ; dw.add(dz);
  /** سلك حر من الكنكتور إلى الباب بلا ماسورة: from فتحة الكنكتور، وpts طريقه على ظهر الباب. ينثني مع حركة الباب. */
  const ropes = []; let ajar = 0;
  const rope = (m, from, pts) => {
    const a = v3(...from), d = v3(...pts[0]), on = tube(pts, 0.15, m), bend = new T.Mesh(new T.BufferGeometry(), m), s = Math.sign(a.y - (a.y > -4 ? C.RY[0] : C.RY[1])); bend.castShadow = true; dz.add(on); S.add(bend);
    const o = { on, bend, set visible(k) { on.visible = bend.visible = k; }, fold() { const e = dz.localToWorld(d.clone()), p = [a, a.clone().add(v3(0, s * 0.9, 0.3 + 0.9 * ajar)), v3(15.2, e.y + s * 0.4, 4.4 + 3.4 * ajar).lerp(e, 0.2), e]; bend.geometry.dispose(); bend.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'centripetal'), 44, 0.15, 8); } }; ropes.push(o); return o;
  };
  const three = [M1, M2, M3].map((m, i) => rope(m, C.down.pt(i, -3.1), [[17.4, -12.4 + i * 0.42, 6.1], [18.7, -12.7 + i * 0.45, 6.3], [19.9, -12.1 + i * 0.5, 6.2], [21.1, -10.95 + i * 0.55, 6.1]]));
  const turn = a => { D.rotation.y = -a; D.updateMatrixWorld(true); ajar = (1 + Math.cos(a)) / 2; ropes.forEach(o => o.fold()); }, glass = k => C.skin.forEach(m => { m.transparent = k < 1; m.opacity = k; m.depthWrite = k === 1; m.needsUpdate = true; });
  const swing = (a, f) => { const b = Math.abs(D.rotation.y); w.anim(1.3, k => turn(b + (a - b) * k), f); };
  const heads = [0xc62828, 0x2e9e4a].map((c, i) => { const cap = rod(0.86, 0.75, std(c, { roughness: 0.35 }), [0, 0, -0.55]), o = group(rod(1.2, 0.35, M.steel(), [0, 0, -0.18]), cap); o.cap = cap; o.position.set(BX[i], BY, 5); dz.add(o, rod(1.02, 0.62, M.dark(), [BX[i], BY, 5.25])); const wd = words(i ? 'تشغيل' : 'إيقاف', 2.3, [BX[i], BY + 1.95, 4.96], '#1d3a63', 200); wd.rotation.y = Math.PI; dz.add(wd); return o; });
  const blocks = [0, 1].map(i => { const c = std(i ? 0x2e9e4a : 0xc62828, { roughness: 0.45 }), n = i ? ['3', '4'] : ['1', '2'], o = group(slab(1.9, 3.3, 1.5, 0.08, std(0x2b2f35), [0, 0, 0.6]), slab(1.3, 1, 0.3, 0.05, c, [0, 0, 2.1]), words(i ? 'NO' : 'NC', 1.2, [0, 0, 2.42], '#ffffff', 128)); o.scr = [1, -1].map((s, j) => { const q = screw([0, s * 1.15, 2.14], 0.3, 0.12); o.add(rod(0.37, 0.03, M.brass(), [0, s * 1.15, 2.11]), q, rod(0.24, 0.05, M.dark(), [0, s * 1.65, 1.4], 'y'), words(n[j], 0.75, [0.62, s * 1.15, 2.13], '#ffffff', 110)); return q; }); o.position.set(BX[i], BY, 5.55); dz.add(o); return o; });
  const collars = BX.map(x => { const o = group(slab(3, 3, 0.55, 0.15, std(0x3a4048), [x, BY, 5.55]), rod(1.1, 0.1, M.steel(), [x, BY, 6.12])); dz.add(o); return o; });
  const mk = (sc, id, k, m, root, home, lead, free, tag, name, slack = 1) => { const c = cord(sc, { root, home, hue: 'R', lead, free, r: 0.15 }), show = c.show; c.body.material = m; return Object.assign(c, { id, k, tag, name, show(q) { show(q); c.slack = slack; } }); };
  const zz = z => z + UPZ, dc = [mk(dw, 'W1', 'C', M1, [21.1, -10.95, zz(6.1)], [24.4, -11.8, zz(8.3)], [1, 0.1, 0.25], [0.6, -0.8, 0.1], '1', 'الأحمر 1 القادم من القاطع', 0.7), mk(dw, 'W2', 'W2', M2, [21.1, -10.4, zz(6.1)], [24.4, -16.4, zz(8.3)], [0, -1, 0.3], [0, -1, 0.1], '2', 'الأسود 2 الذاهب إلى 13 في الكونتاكتور', 0.7), mk(dw, 'J2', 'J2', M2, [BX[0] - 0.35, BY - 1.7, zz(7)], [28.9, -17.4, zz(8.3)], [0.1, -1, 0.3], [0.9, -0.3, 0.1], '2', 'الكبري الأسود 2 بين الضاغطين', 0.75), mk(dw, 'W3', 'W3', M3, [21.1, -9.85, zz(6.1)], [34, -14.4, zz(8.3)], [0.9, 0.35, 0.25], [0, -1, 0.1], '3', 'الأسود 3 الذاهب إلى A1', 0.8)];
  const dh = [['S11', '1', 'الطرف 1 في الإيقاف', 0, 1, DN], ['S12', '2', 'الطرف 2 في الإيقاف', 0, -1, UP], ['P13', '3', 'الطرف 3 في التشغيل', 1, 1, DN], ['P14', '4', 'الطرف 4 في التشغيل', 1, -1, UP]].map(([id, tag, label, i, s, dir]) => ({ id, tag, label, dir, at: () => v3(BX[i] + (id === 'S12' ? 0.3 : 0), BY + s * 1.75, zz(7)) }));
  // ظهر الباب: كل سلك يمشي حول الكتلتين لا فوقهما
  guide(dc[0], dh[0], [[22, -10.95, zz(6.6)], [26.7, -10.95, zz(6.6)]]); guide(dc[1], dh[1], [[22.7, -10.4, zz(6.1)], [22.7, -17.5, zz(6.1)], [27, -17.5, zz(6.6)]]); guide(dc[2], dh[2], [[26.35, -16.5, zz(7.9)], [28.8, -16.5, zz(7.6)], [28.8, -11, zz(6.6)], [30.9, -11, zz(6.6)]]); guide(dc[3], dh[3], [[22, -9.6, zz(6.2)], [33.2, -9.6, zz(6.2)], [33.2, -17.4, zz(6.2)], [30.9, -17.4, zz(6.6)]]);
  const P = (x, y, z) => v3(K[0] + x, K[1] + y, z), cc = [mk(S, 'V3', 'V3', M3, [-6, -2.8, 1.6], [-8.2, -3.6, 5], [0, -0.4, 1], [0, -1, 0.1], '3', 'الأسود 3 القادم من التشغيل', 0.42), mk(S, 'V2', 'V2', M2, [-2.8, -2.8, 1.8], [-0.4, -4.8, 3.8], [0, -1, 0.3], [0, -1, 0.1], '2', 'الأسود 2 القادم من الإيقاف', 0.42), mk(S, 'G3', 'G3', M3, [-6.6, -10.6, 2], [-4.9, -11.4, 4], [0.7, -0.6, 0.2], [1, 0.1, 0.1], '3', 'وصلة التثبيت السوداء 3 الخارجة من A1', 0.6)];
  { const at = (x, y, z) => () => v3(K[0] + x, K[1] + y, z), door = i => () => dz.localToWorld(v3(BX[i], BY, 6));
    dc[0].from = () => cb.position.clone(); dc[1].from = at(1.32, 1.6, 3.2); dc[3].from = at(-1.2, 2.88, 2); cc[0].from = door(1); cc[1].from = door(0); }
  const ch = [['A1', 'A1', 'طرف الملف A1', -1.2, 3.35, 1.85, DN], ['X13', '13', 'الطرف 13 في الكونتاكتور', 1.32, 2.5, 3.2, DN], ['X14', '14', 'الطرف 14 في الكونتاكتور', 1.32, -2.5, 3.2, UP]].map(([id, tag, label, x, y, z, dir]) => ({ id, tag, label, dir, at: () => P(x, y, z), mark: () => P(x * 1.25, y + Math.sign(y) * 1.05, z) }));
  guide(cc[2], ch[2], [[-6.6, -11.1, 0.6], [-2.3, -11.1, 0.6], [-2.3, -10.7, 2.4]]);
  g.why = { 'C>S11': 'كهرباء القاطع تدخل الإيقاف أولًا. فإذا ضغطته انقطعت عن كل ما بعده: التشغيل والتثبيت والملف.', 'W2>S12': 'بعد الإيقاف نحتاج الكهرباء في مكانين: ضاغط التشغيل، والطرف 13 في الكونتاكتور. هذا السلك يأخذها إلى 13 هناك.', 'J2>P13': 'كبري قصير يكمل النقطة نفسها إلى مدخل التشغيل. لذلك له الرقم 2 أيضًا.', 'W3>P14': 'لا تصل الكهرباء إلى هنا إلا وأنت ضاغط على التشغيل. ومن هنا تذهب إلى A1.', 'V3>A1': 'الآن يأتي A1 من ضاغط التشغيل، لا من القاطع مباشرة.', 'V2>X13': 'الطرف 13 ينتظر وعليه كهرباء جاهزة من بعد الإيقاف.', 'G3>X14': 'حين يُغلق ⁦13-14⁩ تعبر الكهرباء منه إلى A1، فيغذي الكونتاكتور نفسه بنفسه. هذا هو التثبيت الذاتي (الإبقاء الذاتي).' };
  const DV = [28.1, -13.4, 14.8, 13], CV = [K[0], -7, 12, 13], CL = [0.3, -9.4, 15, 16], WV = [-3.4, -0.6, 14.5, 23], WK = [1.9, -2, 28, 25, false, 4, 0.5], fix = (cs, hs, map, on) => cs.forEach(c => { c.show(on); c.at = on ? Object.keys(map).find(k => map[k] === c.id) : ''; if (on) { const h = hs.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); c.draw(1); } });
  const all = [...cb.screws, ...Object.values(km.screws), ...terms.flatMap(q => q.screws), ...blocks.flatMap(b => b.scr)], dScr = [blocks[0].scr[0], blocks[0].scr[1], blocks[1].scr[0], blocks[1].scr[1]], cScr = [km.screws.A1, km.screws['13NO'], km.screws['14NO']];
  let st = {}; const also = []; const live = o => { st = { ...st, ...o }; const l2 = st.b && !st.stop && !st.trip, l3 = l2 && (st.start || (st.km && !st.cut)); if (!st.old) { [st.b, l2, l3].forEach((q, i) => { [M1, M2, M3][i].emissiveIntensity = q ? 0.75 : 0; }); } also.forEach(f => f(st)); return !!l3; };
  /** n: ‏0 السلك المؤقت موجود، 1 نُزع، 2 الضاغطان على الباب، 3 الباب موصول، 4 اللوحة موصولة. */
  const reset = (n, a = n > 1 ? 0 : 1.25) => { w.lights(1); w.dimTo(0); w.tick = null; pr.visible = false; glass(1); turn(a); st = {}; live({ b: 0, stop: 0, start: 0, km: 0, trip: 0 }); temp.visible = n < 1; temp.position.set(0, 0, 0); cb.set(false); km.pull(0); lid.visible = n > 3; heads.forEach((o, i) => { o.visible = n > 1; o.position.set(BX[i], BY, 5); o.cap.position.z = -0.55; }); blocks.forEach((o, i) => { o.visible = n > 1; o.position.set(BX[i], BY, 6.1); }); collars.forEach(o => { o.visible = n > 1; }); const wires = n > 1; runs.forEach(o => { o.visible = wires; }); three.forEach(o => { o.visible = wires; }); hold.visible = wires; fix(dc, dh, HOLD.door, n > 2); fix(cc, ch, HOLD.cab, n > 3); all.forEach(s => s.turn(1)); };
  const tag = (q, p, k) => [q, typeof p === 'function' ? p : () => p.clone(), k], once = (id, label, at, tap) => g.targets([{ id, label, at, tap() { g.targets([]); tap(); } }]), lev = () => v3(-3, 6, 4.2);

  const capAt = i => () => dz.localToWorld(v3(BX[i], BY, 3.9)), finger = (i, k) => { heads[i].cap.position.z = k ? -0.3 : -0.55; g.sound('contact'); }, coil = f => { const on = live({}); if (on === !!st.km) { f?.(); return; } st.km = on; g.hum(on); w.anim(0.12, k => km.pull(on ? k : 1 - k), () => { g.sound('clack'); g.notes(km.note(on)); live({}); f?.(); }); };
  const press = (i, label, say, up, then) => once(`p${i}`, label, capAt(i), () => { finger(i, 1); live(i ? { start: 1 } : { stop: 1 }); w.wait(0.1, () => coil(() => g.say(say, ['ارفع إصبعك', () => { finger(i, 0); live(i ? { start: 0 } : { stop: 0 }); coil(() => then(up)); }]))); });
  if (more) return more({ S, C, Q1, cb, K, km, pr, D, dw, dz, UPZ, BX, BY, turn, swing, glass, reset, live, coil, press, mk, fix, P, tag, once, lev, wireM, runs, lid, CL, WV, WK, C, rope, three, dc, onLive: q => also.push(q), get st() { return st; } });
  const undo = { name: 'فك السلك المؤقت', enter() {
    reset(0); w.view(...WV, g.first); cb.set(true); km.pull(1); g.hum(1); temp.material.emissiveIntensity = 0.7;
    g.notes(tag('سلك مؤقت', v3(-7.2, -1, 3), 'org'), km.note(1)); g.say('هذه لوحتك من المرحلة الثانية: القاطع مرفوع، والسلك المؤقت يغذي A1 مباشرة، فالكونتاكتور يعمل طوال الوقت. سنضع في طريقه ضاغطين: الإيقاف ثم التشغيل. ابدأ بإنزال القاطع.');
    once('breaker', 'مقبض القاطع', lev, () => { g.sound('breaker'); cb.set(false); temp.material.emissiveIntensity = 0; g.hum(0); w.anim(0.12, k => km.pull(1 - k), () => { g.sound('clack'); g.notes(km.note(0)); w.view(K[0], -5.4, 10, 11); g.say('قبل لمس أي سلك: تأكد بالقياس على A1.'); once('m1', 'الطرف A1', () => P(-1.2, 2.88, 3), () => { pr.visible = true; pr.position.copy(P(-1.2, 2.88, 2.3)); w.wait(0.5, () => { g.sound('beep'); g.meter('0 V', 'لا يوجد جهد', false); g.say('ميت. الآن فك السلك المؤقت.', ['فكّ السلك', () => { pr.visible = false; g.meter(); w.drive(km.screws.A1, () => g.sound('turn'), () => { g.sound('pick'); w.anim(0.7, k => { temp.position.set(-2 * k, -5 * k, 9 * k); }, () => { temp.visible = false; g.notes(); g.say('رجع الملف بلا كهرباء. الطريق الجديد: القاطع، ثم الإيقاف، ثم التشغيل، ثم A1.', ['التالي', g.next]); }); }); }]); }); }); }); });
  } };
  const open = { name: 'داخل الضاغطين', enter() {
    reset(1); const V = [660, 0.2, 14.4, 17], [a, b] = CUT.u; w.view(...V, true); a.set(0); b.set(0); w.tick = CUT.tick; const seen = new Set();
    const T3 = [['ضاغط الإيقاف: NC', 'مغلق في الراحة: التيار يمر من 1 إلى 2 وأنت لا تلمسه. الضغط يفتحه. NC تعني Normally Closed.', () => a.mid()], ['ضاغط التشغيل: NO', 'مفتوح في الراحة: لا يمر شيء بين 3 و4. الضغط يغلقه. NO تعني Normally Open.', () => b.mid()], ['كيف تعرفهما؟', 'من رقم الطرف: 1 و2 مغلق، و3 و4 مفتوح. وقد ترى قبله رقمًا للترتيب مثل 11 و12 أو 13 و14، والمعنى واحد. وكتلة NC حمراء غالبًا، وكتلة NO خضراء.', () => v3(660, -5, 2)]];
    const tour = i => { if (i === T3.length) { play(); return; } const [n, x, p] = T3[i]; g.notes([n.split(':')[0], p, 'org']); g.say(`${i + 1} من ${T3.length} · ${n}\n${x}`, ['التالي', () => tour(i + 1)]); };
    const hit = (u, i) => { g.targets([]); g.sound('pick'); w.anim(0.15, k => u.set(k), () => { g.sound('contact'); g.say(i ? 'أغلق ومرّ التيار، ما دمت ضاغطًا عليه.' : 'انفتح وانقطع التيار، ما دمت ضاغطًا عليه.', ['ارفع إصبعك', () => { w.anim(0.15, k => u.set(1 - k), () => { g.sound('contact'); seen.add(i); play(); }); }]); }); };
    const play = () => { g.notes(); if (seen.size === 2) { g.targets([]); why(); return; } g.say(`اضغط كل واحد وراقب الجسر النحاسي. النابض يرجعه حين تترك الزر. (${seen.size} من 2)`); g.targets([[a, 'الإيقاف', 0], [b, 'التشغيل', 1]].filter(q => !seen.has(q[2])).map(([u, n, i]) => ({ id: `b${i}`, label: `اضغط ${n}`, big: true, at: u.cap, tap: () => hit(u, i) }))); };
    const why = () => g.say('سؤال مهم: لماذا الإيقاف مغلق في الراحة؟ تخيّل أن سلكه انقطع والمحرك يعمل.', ['يتوقف المحرك', () => { g.sound('ok'); done('صحيح.'); }], ['لا يتأثر', () => { g.sound('dead'); done('بل يتوقف.'); }]), done = q => g.say(`${q} السلك المقطوع مثل الضغط على الإيقاف: يقطع الدائرة، فتكتشف العطل والمحرك واقف. ولو كان الإيقاف NO لانقطع سلكه دون أن يعلم أحد، ثم تضغطه وقت الحاجة فلا يستجيب.`, ['إلى المخطط', g.next]);
    tour(0);
  } };
  const draw = { name: 'المخطط', enter() {
    reset(1); w.view(716.5, 1.7, 21, 20, true); LAD.show({ b: 1, stop: 0, start: 0, km: 0 });
    const Q = [['اقرأه من أعلى إلى أسفل', 'القاطع C6، ثم الإيقاف، ثم التشغيل، ثم الملف KM، ثم المحايد. السلك الأحمر في المخطط وصلته الكهرباء، والرمادي لم تصله.', {}, ['', 'التالي']], ['أرقام الأسلاك', 'كل نقاط متصلة ببعضها لها رقم واحد. 1 بعد القاطع، و2 بعد الإيقاف، و3 بعد التشغيل. نكتب الرقم على طرفي السلك، أما الأرقام البيضاء فهي أرقام الأطراف على القطع.', {}, ['', 'التالي']], ['الفرع الثاني', '⁦KM 13-14⁩ هو التلامس المساعد في الكونتاكتور، وهو موازٍ لضاغط التشغيل: طريقان بين 2 و3.', {}, ['', 'اضغط التشغيل']], ['أنت تضغط التشغيل', 'وصلت الكهرباء إلى الملف، فجذب، فأُغلق معه ⁦13-14⁩.', { start: 1, km: 1 }, ['clack', 'ارفع إصبعك']], ['تركت الزر', 'فتح ضاغط التشغيل، لكن الكهرباء تمر من ⁦13-14⁩. الكونتاكتور يغذي نفسه: هذا هو التثبيت الذاتي (الإبقاء الذاتي).', { start: 0 }, ['pick', 'اضغط الإيقاف']], ['أنت تضغط الإيقاف', 'انقطع الطريقان معًا لأن الإيقاف قبلهما. سقط الملف، وفتح ⁦13-14⁩.', { stop: 1, km: 0 }, ['clack', 'ارفع إصبعك']], ['تركت زر الإيقاف', 'عاد الإيقاف مغلقًا، والرقم 2 حي من جديد. لكن الطريقين مفتوحان، فلا يعمل شيء حتى تضغط التشغيل.', { stop: 0 }, ['pick', 'إلى اللوحة']]];
    const step = i => { if (i === Q.length) { g.next(); return; } const [n, x, o, [snd, btn]] = Q[i]; if (snd) g.sound(snd); LAD.show(o); if ('km' in o) g.hum(o.km); g.say(`${i + 1} من ${Q.length} · ${n}\n${x}`, [btn, () => step(i + 1)]); }; step(0);
  } };
  const mount = { name: 'التركيب على الباب', enter() {
    reset(1, Math.PI); w.view(3, -14.6, 13, 13, true); heads.forEach((o, i) => { o.visible = true; o.position.set(BX[i], BY - 4.4, 1.5); });
    const cap = i => () => dz.localToWorld(heads[i].position.clone().add(v3(0, 0, -1))), push = i => { g.targets([]); const a = heads[i].position.clone(), b = v3(BX[i], BY, 5); w.anim(0.5, k => heads[i].position.lerpVectors(a, b, k), () => { g.sound('snap'); if (i) w.wait(0.3, back); else { g.say('والآن رأس التشغيل الأخضر في الثقب المجاور.'); g.targets([{ id: 'h1', label: 'رأس التشغيل', big: true, at: cap(1), tap: () => push(1) }]); } }); };
    g.say('الباب مغلق، وفي أسفله ثقبان متجاوران قطرهما 22 مم. تركنا المساحة فوقهما للمبات البيان. الرأس يدخل من الخارج، والتوصيل كله من الخلف، فلا يصل من يضغط الزر إلى أي طرف مكهرب. أدخل رأس الإيقاف الأحمر.'); g.targets([{ id: 'h0', label: 'رأس الإيقاف', big: true, at: cap(0), tap: () => push(0) }]);
    const back = () => { g.say('نفتح الباب لنركّب من الخلف…'); three[0].visible = three[1].visible = three[2].visible = runs[0].visible = runs[1].visible = runs[2].visible = true; w.view(14.5, -9, 34, 24, false, 3); swing(0, () => { w.view(...DV); collars.forEach(o => { o.visible = true; }); g.sound('turn'); ask(); }); };
    const ask = () => g.say('ثبّتنا كل رأس بحلقة من الخلف. أي كتلة تركّب خلف الأحمر (الإيقاف)؟', ['NC الحمراء', () => { g.sound('ok'); drop(0, () => drop(1, () => g.say(`NC خلف الإيقاف، وNO خلف التشغيل. طقّت الكتلتان في مكانيهما، ووصلت الأسلاك الثلاثة من اللوحة.`, ['ما الكنكتور الجانبي؟', konTour]))); }], ['NO الخضراء', () => { g.sound('dead'); g.say('مع NO تبقى الدائرة مفتوحة دائمًا، فلا يعمل المحرك إلا إذا ضغطت الإيقاف والتشغيل معًا! الإيقاف يحتاج تلامسًا مغلقًا في الراحة.', ['اختر من جديد', ask]); }]);
    const konTour = () => { w.view(7.6, -6, 17.5, 17, false, 4, 0.55); g.notes(tag('الكنكتور الجانبي', v3(14.4, C.RY[1] + 3.7, 5), 'org')); g.say('الكنكتور الجانبي (أطراف التجميع)\nيجمع أسلاك التحكم الخارجة من اللوحة إلى الباب في مكان واحد. أما أسلاك المحرك فلها كنكتور خاص على السكة السفلية، تراه في مرحلة المحرك. يسهّل الترتيب وتتبّع السلك وفك القطعة عند الصيانة. ما يدخل من جهة يخرج من الجهة المقابلة بالرقم نفسه. التوصيل بدونه صحيح أيضًا، بأن يذهب السلك من القطعة إلى القطعة مباشرة، وبعض الفنيين لا يستخدمونه.', ['إلى التوصيل', g.next]); };
    const drop = (i, f) => { const o = blocks[i]; o.visible = true; o.position.z = 11; w.anim(0.45, k => { o.position.z = 11 - 4.9 * k; }, () => { g.sound('snap'); w.wait(0.25, f); }); };
  } };
  const judge = (d, c, i) => { const v = holdVerdict(d, c); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نجرّب هذا التوصيل: نرفع القاطع، ثم نضغط التشغيل، ثم الإيقاف…'); g.sound('breaker'); w.wait(1, () => { g.sound(v.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(v, i)); }); };
  const wd = wiring(g, w, dc, dh, at => judge(at, HOLD.cab, 4), { name: 'توصيل الباب', view: () => DV, reset() { reset(2); dScr.forEach(s => s.turn(0)); } });
  const wc = wiring(g, w, cc, ch, at => judge(HOLD.door, at, 5), { name: 'توصيل الكونتاكتور', view: () => CV, reset() { reset(3); fix(cc, ch, HOLD.cab, false); cScr.forEach(s => s.turn(0)); } });
  const go = wc.enter; wc.enter = () => { go(); g.notes(tag('من الكنكتور الجانبي', v3(1, -1.4, 3), 'org')); };
  // رحلة السلك في الشرح: نقاط مضيئة تمشي على طريقه الحقيقي، والكاميرا تتبعها
  const bead = Array.from({ length: 7 }, (_, i) => { const o = new T.Mesh(new T.SphereGeometry(0.3 - i * 0.025, 14, 10), new T.MeshBasicMaterial({ color: 0xffe27a, toneMapped: false, depthTest: false, transparent: true, opacity: 1 - i * 0.11 })); o.renderOrder = 9; o.visible = false; S.add(o); return o; }), stopTour = () => { if (!bead[0].visible) return; w.tick = null; bead.forEach(o => { o.visible = false; }); g.notes(); g.veil(true); live({}); };
  const along = (m, back) => { const q = m.geometry.parameters.path.getPoints(60).map(v => m.parent.localToWorld(v)); return back ? q.reverse() : q; }, tour = i => {
    const c = dc[[0, 1, 3][i]], h = dh[[0, 1, 3][i]], end = h.at(), n = [['القاطع C6', 'الكنكتور الجانبي', 'إلى الباب', 'الطرف 1 في الإيقاف'], ['الطرف 2 في الإيقاف', 'الكنكتور الجانبي', 'إلى الباب', 'الطرف 13 في الكونتاكتور'], ['الطرف 4 في التشغيل', 'الكنكتور الجانبي', 'إلى الباب', 'الملف A1']][i]; c.at = h.id; c.tip.copy(end); c.dir.copy(h.dir); c.draw(1); dw.updateMatrixWorld(true);
    const root = c.root.clone(), lead = [end, ...i ? [] : [v3(end.x - 0.1, end.y + 1.4, end.z + 0.3)], root], door = [...lead, ...along(three[i].on, 1), ...along(three[i].bend, 1)], stop = i ? P(i === 1 ? 1.32 : -1.2, i === 1 ? 2.5 : 3.35, 3) : null, way = i ? [...door, ...along(runs[i]), stop] : door.reverse(), pts = i ? way : [...along(runs[0]), ...way], len = [0]; pts.forEach((v, k) => { if (k) len.push(len[k - 1] + v.distanceTo(pts[k - 1])); }); const sum = len.at(-1);
    const at = (d, o) => { let k = 1; while (k < pts.length - 1 && d > len[k]) k++; return o.lerpVectors(pts[k - 1], pts[k], Math.min(1, Math.max(0, (d - len[k - 1]) / (len[k] - len[k - 1] || 1)))); };
    [M1, M2, M3].forEach((m, k) => { m.emissiveIntensity = k === i ? 0.75 : 0; }); const near = i ? stop : v3(-3, 2.8, 3); g.veil(false); g.notes(tag(n[i ? 3 : 0], near.clone().add(v3(i ? 3.6 : 1.6, i ? 0.2 : -0.9, 0)), i ? 'org' : 'src'), tag(n[1], v3(14.4, C.RY[1] + 3.4, 5)), tag(n[2], dz.localToWorld(v3(18.9, -13.6, 6.5))), tag(n[i ? 0 : 3], end.clone().add(v3(i ? 1.6 : 0.6, i ? -1.9 : 3.1, 0)), i ? 'src' : 'org'));
    const p = v3(); let t0; const follow = d => { at(d, p); w.view(p.x, p.y - 1.6, 12, 15, false, 3.2); bead.forEach((o, k) => { o.visible = true; at(Math.max(0, d - k * 0.42), o.position); }); }; if (w.still) { follow(sum); w.view(14.5, -7, 34, 24); return; }
    follow(0); w.tick = t => { t0 ??= t; follow(Math.min(sum, Math.max(0, t - t0 - 1.6) * 5.2)); };
  }; g.room = { view() {}, live(q) { stopTour(); if (q.length) tour(+q[0][1] - 1); } };
  const tight = { name: 'شدّ الأطراف', enter() { reset(4); lid.visible = false; cScr.forEach(s => s.turn(0)); const B = tighten(g, w, '', 'ثم أطراف الكونتاكتور الثلاثة.', cScr, () => [K[0], -7, 9, 10.5]); tighten(g, w, '', 'أطراف الضاغطين أولًا. لا تترك نحاسًا مكشوفًا خارج الطرف.', dScr, () => [28.8, -13.6, 11.5, 11], () => B.enter()).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(4); w.view(...WK);
    g.notes(km.note(0)); g.say('السلك يضيء حين تصله الكهرباء. ارفع القاطع.'); once('breaker', 'مقبض القاطع', lev, () => { g.sound('breaker'); cb.set(true); live({ b: 1 }); g.say('لم يعمل شيء، وهذا صحيح. الكهرباء تنتظر عند التشغيل وعند الطرف 13. أغلق الباب.', ['أغلق الباب', () => { w.view(14.5, -7, 34, 24, false, 3); g.say('…'); swing(Math.PI, () => { g.sound('snap'); glass(0.13); w.view(...CL); g.say('جعلنا الباب شفافًا لترى ما خلفه. اضغط التشغيل.'); press(1, 'زر التشغيل', 'طقّ الكونتاكتور، وغاص زره البرتقالي. ما زلت ضاغطًا على الزر.', 'بقي يعمل بعد أن تركت الزر! الكهرباء تمر الآن من ⁦13-14⁩، لا من الزر.', q => g.say(q, ['التالي', stop])); }); }]); });
    const stop = () => { g.say('الآن اضغط الإيقاف.'); press(0, 'زر الإيقاف', 'انقطع الأسود 2 والأسود 3 معًا، وسقط الكونتاكتور.', 'لم يعد إلى العمل: 13-14 مفتوح، والتشغيل مفتوح. لا بد من ضغطة جديدة.', q => g.say(q, ['التالي', power])); };
    const power = () => { g.say('اختبار انقطاع الكهرباء: شغّله أولًا.'); press(1, 'زر التشغيل', 'يعمل.', '', () => g.say('يعمل وحده. والآن…', ['اقطع كهرباء المبنى', () => { live({ b: 0 }); w.dimTo(0.5); coil(() => g.say('انقطعت الكهرباء، فسقط الكونتاكتور.', ['أعد الكهرباء', () => { live({ b: 1 }); w.dimTo(0); coil(() => { g.sound('ok'); g.say('عادت الكهرباء والمحرك واقف. لا يعود وحده فجأة على من يعمل قربه. هذه فائدة كبيرة للتثبيت الذاتي (الإبقاء الذاتي) على المفتاح العادي.', ['التالي', cut]); }); }])); }])); };
    const cut = () => g.say('آخر تجربة: ماذا لو انفك السلك 2 من الطرف 13؟', ['جرّب', () => { cc[1].show(false); live({ cut: 1 }); g.say('انفك السلك. اضغط التشغيل.'); press(1, 'زر التشغيل', 'يعمل ما دمت ضاغطًا على الزر.', 'توقف لحظة تركت الزر: لا يوجد طريق ثانٍ. إن رأيت هذا العطل، فافحص ⁦13-14⁩ وسلكيه أولًا.', q => g.say(q, ['أنزل القاطع', () => { g.sound('breaker'); cb.set(false); live({ b: 0 }); coil(() => g.say('القاطع نازل. تأكد بالقياس، ثم أعد السلك.', ['أعد السلك', () => { live({ cut: 0 }); fix(cc, ch, HOLD.cab, true); g.sound('connect'); w.wait(0.6, () => g.win({ title: 'الإيقاف والتشغيل جاهزان', text: 'القاطع، ثم الإيقاف NC، ثم التشغيل NO، ثم A1، ومعه ⁦13-14⁩ للتثبيت الذاتي (الإبقاء الذاتي). هذه الدائرة أساس تشغيل أغلب المحركات. المرحلة القادمة: لمبات البيان على الباب.' })); }])); }])); }]);
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); w.tick = null; f(); }; return s; };
  return [undo, open, draw, mount, wd, wc, tight, run].map(s => s === wc ? s : plain(s));
}

/* ---------- المرحلة 4: لمبات البيان ---------- */
/** كتلة نقاط مساعدة تُركَّب على واجهة الكونتاكتور: 53NO و61NC و71NC و83NO. */
export function auxBlock() {
  const cream = std(0xe9e6dc, { roughness: 0.45 }), dark = std(0x2b2f35, { roughness: 0.6 }), g = group(slab(3.6, 2.04, 1.5, 0.08, cream, [0, 0, 0]), slab(1.2, 0.5, 0.03, 0.03, M.dark(), [0, 0, 1.5], [], 0.005)), scr = {}, XS = [-1.32, -0.44, 0.44, 1.32];
  for (const [y, h] of [[0.2, 0.05], [-0.2, 0.05]]) g.add(slab(0.8, h, 0.3, 0.02, dark, [0, y, 1.5], [], 0.01)); for (const x of [-0.4, 0.4]) g.add(slab(0.05, 0.4, 0.3, 0.02, dark, [x, 0, 1.5], [], 0.01));
  [['53NO', '54NO'], ['61NC', '62NC'], ['71NC', '72NC'], ['83NO', '84NO']].forEach((n, i) => [1, -1].forEach((s, j) => { const q = screw([XS[i], s * 0.74, 1.56], 0.2, 0.12); g.add(rod(0.25, 0.03, M.dark(), [XS[i], s * 0.74, 1.53]), q, rod(0.18, 0.06, M.dark(), [XS[i], s * 1.02, 0.9], 'y'), words(n[j], 0.74, [XS[i], s * 0.36, 1.52], n[j].endsWith('NC') ? '#b3261e' : '#1d3a63', 150)); scr[n[j].slice(0, 2)] = q; }));
  const m = M.orange(), flag = slab(0.62, 0.3, 0.45, 0.05, m, [0, 0, 1.55]); g.add(flag); g.scr = scr; g.pull = k => { flag.position.z = 1.55 - 0.42 * k; m.color.set(0xf28c1e).lerp(new T.Color(0xb8560a), k); }; g.pull(0); return g;
}
/** رأس لمبة: طوق معدني وعدسة ملونة تضيء. */
export function lampHead(hue, back = false) {
  const m = std(hue, { roughness: 0.25, emissive: hue, emissiveIntensity: 0 }), dome = new T.Mesh(new T.SphereGeometry(0.88, 24, 12, 0, 6.3, 0, 1.57), m); dome.rotation.x = back ? Math.PI / 2 : -Math.PI / 2; dome.scale.y = 0.55; dome.position.z = back ? 0.3 : -0.32; const g = group(rod(1.2, 0.35, M.steel(), [0, 0, back ? 0.15 : -0.18]), dome); g.lit = k => { m.emissiveIntensity = k ? 1.5 : 0; m.color.set(hue).multiplyScalar(k ? 1 : 0.42); }; g.lit(0); return g;
}
/** مخطط اللمبتين: فرعان من الرقم 1 يلتقيان في المحايد. */
function lampPlan(S, X) {
  const d = sheet(S, X, 14, 18, 0.6), pw = power(S, X, 14, 18, 0.6, ['KM']), a = -3.4, b = 2.8;
  d.end('1', -5.4, 7); d.wire('1', [-5.2, 7], [b, 7]); d.dot('1', a, 7); d.end('N', -5.4, -4.6); d.wire('N', [-5.2, -4.6], [b, -4.6]); d.dot('N', a, -4.6);
  [[a, 'no', '4', ['53', '54'], 'يعمل', 0x35e07a, 0x14402a], [b, 'nc', '5', ['61', '62'], 'متوقف', 0xff3b30, 0x4a1717]].forEach(([x, kind, n, t, name, on, off]) => {
    d.wire('1', [x, 7], [x, 4.8]); d.contact(n, x, 4.2, { kind, name: 'KM', t }); d.wire(n, [x, 3.6], [x, -0.3]); d.lamp(n, x, -1, name, on, off); d.wire('N', [x, -1.7], [x, -4.6]); d.num(n, x - 0.7, 1.6); });
  return { show(k) { d.show({ 1: 1, 4: k, 5: !k }, { 4: k, 5: !k }, { 4: k, 5: !k }); pw.show([k]); }, p: d.p };
}

const lGame = (g, w, more) => pGame(g, w, Z => {
  const { S, cb, K, km, pr, dw, dz, UPZ, BX, turn, swing, glass, live, coil, press, mk, fix, tag, once, lev, wireM, runs, lid, WK, C, rope } = Z, LY = -0.6, PLAN = lampPlan(S, 180), zz = z => z + UPZ;
  const aux = auxBlock(), AP = v3(K[0], K[1], K[2] + 3.6); S.add(aux); const pull0 = km.pull; km.pull = k => { pull0(k); aux.pull(k); }; km.note = on => [on ? 'جاذب: الزر غاطس' : 'مرتاح: الزر بارز', () => aux.visible ? v3(K[0] + 3.4, K[1], 5) : v3(K[0], K[1] - 0.85, 4.8), on ? 'org' : 'src'];
  const M1 = wireM(0), M4 = ctl(), M5 = ctl(), blue = std(0x2a62c8, { roughness: 0.4 });
  // الأسلاك الجديدة داخل اللوحة: 1 من أسفل القاطع إلى 53، والمحايد من الروزتة الثالثة، و4 و5 من أسفل الكتلة إلى الباب
  const feed = tube([[-2.85, 2.8, 1.9], [-2.3, 1.8, 2], [-2, 0.9, 2], [-2, 0, 2.1], [-2.3, -1.5, 2.25], [-3, -2, 2.3], [-4.6, -2, 2.3], [-5.2, -2.3, 2.35], [-5.2, -3, 2.5]], 0.14, M1), neut = laid([[4, 3.8, 1.8], [4.2, 0.3, 2], [11.3, 0.3, 2], [11.3, 2.7, 2], [13.8, 2.7, C.up.pt(2, -3.1)[2]], ...C.up.via(2).reverse()], 0.14, blue), rise = (i, x0, y, x, z, y1, m) => laid([[x0, -10.8, 1.8], [x0, -12.5, 1.3], [x0, y, 0.7], [x, y, z], [x, y1, z], [13.8, y1, C.down.pt(i, 3.1)[2]], ...C.down.via(i)], 0.14, m), r4 = rise(3, -8.1, -18.6, 11.7, 0.8, -3.5, M4), r5 = rise(4, -7.6, -18, 11.2, 0.8, -3.2, M5), news = [feed, neut, r4, r5]; S.add(...news);
  const cc = [mk(S, 'F1', 'C', M1, [-5.2, -2.9, 2.5], [-7.6, -4.6, 5.6], [0, -1, 0.5], [-0.2, -1, 0.1], '1', 'الأحمر 1 القادم من القاطع', 0.5), mk(S, 'B1', 'B1', M1, [K[0] - 1.5, K[1] + 1.15, 5.3], [-3.4, -3.4, 6.4], [0, 1, 0.3], [1, 0.4, 0.1], '1', 'الكبري الأحمر 1 الخارج من 53', 0.5), mk(S, 'R4', 'W4', M4, [-8.1, -10.9, 1.8], [-7.8, -9.4, 5.6], [0, 1, 0.6], [-0.2, 1, 0.1], '4', 'الأسود 4 الذاهب إلى اللمبة الخضراء', 0.5), mk(S, 'R5', 'W5', M5, [-7.6, -10.9, 1.8], [-2.4, -11.3, 5.8], [0, 1, 0.6], [0.2, 1, 0.1], '5', 'الأسود 5 الذاهب إلى اللمبة الحمراء', 0.5)];
  const ch = [['A53', '53', 'الطرف 53', -1.32, 1, DN], ['A61', '61', 'الطرف 61', -0.44, 1, DN], ['A54', '54', 'الطرف 54', -1.32, -1, UP], ['A62', '62', 'الطرف 62', -0.44, -1, UP]].map(([id, tg, label, x, s, dir]) => ({ id, tag: tg, label, dir, at: () => v3(K[0] + x, K[1] + s * 1.08, 5.3), mark: () => v3(K[0] + x * 1.35, K[1] + s * 2.6, 5.3) }));
  guide(cc[2], ch[2], [[-8.1, -9.5, 4.4], [-5.82, -9.5, 5.1]], 0.5); guide(cc[3], ch[3], [[-7.6, -9.95, 4.4], [-4.94, -9.95, 5.1]], 0.5);
  // إلى اللمبتين فوق الضاغطين: 4 و5 من الكنكتور السفلي، والمحايد من العلوي
  const lines = [rope(M4, C.down.pt(3, -3.1), [[17.4, -11.14, 6.1], [18.7, -9.9, 6.3], [19.8, -7.4, 6.2], [21.1, -5, 6.1]]), rope(M5, C.down.pt(4, -3.1), [[17.4, -10.72, 6.1], [18.4, -9.3, 6.3], [19.3, -6.6, 6.2], [21.1, -4.4, 6.1]]), rope(blue, C.up.pt(2, 3.1), [[17.4, 5.6, 6.1], [18.8, 5, 6.3], [20, 3.8, 6.2], [21.1, 3, 6.1]])], branch = { set visible(k) { lines.forEach(o => { o.visible = k; }); } };
  const HU = [0xe03026, 0x22b455], fronts = BX.map((x, i) => { const o = lampHead(HU[i]); o.position.set(x, LY, 5); const q = words(i ? 'يعمل' : 'متوقف', 2.4, [x, LY + 1.95, 4.96], '#1d3a63', 200); q.rotation.y = Math.PI; dz.add(o, q, rod(1.02, 0.62, M.dark(), [x, LY, 5.25])); return o; });
  const backs = BX.map((x, i) => { const cap = std(HU[i], { roughness: 0.4, emissive: HU[i], emissiveIntensity: 0 }), o = group(slab(3, 3, 0.55, 0.15, std(0x3a4048), [0, 0, -0.55]), slab(1.9, 3.3, 1.3, 0.08, std(0xe4e2da, { roughness: 0.5 }), [0, 0, 0.1]), slab(1.3, 0.9, 0.2, 0.05, cap, [0, 0, 1.4]), words('230V~', 1.2, [0, 0, 1.62], '#ffffff', 180)); o.scr = [1, -1].map((s, j) => { const q = screw([0, s * 1.15, 1.44], 0.3, 0.12); o.add(rod(0.37, 0.03, M.brass(), [0, s * 1.15, 1.41]), q, rod(0.24, 0.05, M.dark(), [0, s * 1.65, 0.8], 'y'), words(j ? 'X1' : 'X2', 0.75, [0.62, s * 1.15, 1.43], '#1d3a63', 110)); return q; }); o.cap = cap; o.position.set(x, LY, 6.1); dz.add(o); return o; });
  const dc = [mk(dw, 'D4', 'W4', M4, [21.1, -5, zz(6.1)], [28.8, -4.4, zz(8.2)], [1, 0, 0.3], [0.3, 1, 0.1], '4', 'الأسود 4 القادم من 54', 0.5), mk(dw, 'D5', 'W5', M5, [21.1, -4.4, zz(6.1)], [24.4, -3, zz(8.2)], [1, 0.2, 0.3], [0.4, 0.8, 0.1], '5', 'الأسود 5 القادم من 62', 0.6), mk(dw, 'DN', 'N', blue, [21.1, 3, zz(6.1)], [33.2, 2.4, zz(8.2)], [1, 0.3, 0.3], [0.1, -1, 0.1], 'N', 'الأزرق القادم من المحايد', 0.7), mk(dw, 'JN', 'JN', blue, [BX[1] - 0.35, LY + 1.7, zz(7)], [28.8, 3.4, zz(8.2)], [0, 1, 0.3], [-1, 0.2, 0.1], 'N', 'الكبري الأزرق بين اللمبتين', 0.6)];
  { const at = (x, y) => () => v3(K[0] + x, K[1] + y, 5.3), door = i => () => dz.localToWorld(v3(BX[i], LY, 6));
    cc[0].from = () => cb.position.clone(); cc[2].from = door(1); cc[3].from = door(0); dc[0].from = at(-1.32, -1.08); dc[1].from = at(-0.44, -1.08); dc[2].from = () => v3(4, 3.8, 1.8); }
  const dh = [['GX1', 1, -1, 'X1', 'الطرف X1 في الخضراء', UP], ['GX2', 1, 1, 'X2', 'الطرف X2 في الخضراء', DN], ['RX1', 0, -1, 'X1', 'الطرف X1 في الحمراء', UP], ['RX2', 0, 1, 'X2', 'الطرف X2 في الحمراء', DN]].map(([id, i, s, tg, label, dir]) => ({ id, tag: tg, label, dir, at: () => v3(BX[i], LY + s * 1.75, zz(7)) }));
  guide(dc[0], dh[0], [[30.9, -5, zz(6.4)]]); guide(dc[1], dh[2], [[26.7, -4.4, zz(6.4)]]); guide(dc[2], dh[1], [[30.9, 3.2, zz(6.4)]]); guide(dc[3], dh[3], [[30.55, 2.2, zz(7.6)], [26.7, 2.2, zz(7.4)]]);
  g.why = { 'C>A53': 'يأخذ من أسفل القاطع مباشرة، أي قبل ضاغط الإيقاف. لذلك تبقى للمبتين كهرباء حتى والمحرك متوقف.', 'B1>A61': 'النقطتان تحتاجان المصدر نفسه، فيكفي كبري قصير بدل سلك ثانٍ من القاطع. ورقمه 1 أيضًا.', 'W4>A54': 'النقطة ⁦53-54⁩ مفتوحة في الراحة. تصل الكهرباء إلى هذا السلك حين يجذب الكونتاكتور فقط: علامة التشغيل.', 'W5>A62': 'النقطة ⁦61-62⁩ مغلقة في الراحة. فتصل الكهرباء إلى هذا السلك ما دام الكونتاكتور مرتاحًا: علامة التوقف.', 'W4>GX1': 'السلك 4 حي أثناء العمل، فيضيء الخضراء.', 'W5>RX1': 'السلك 5 حي أثناء التوقف، فيضيء الحمراء.', 'N>GX2': 'كل لمبة تحتاج طريق عودة. المحايد يصل دائمًا إلى X2.', 'JN>RX2': 'كبري المحايد إلى اللمبة الثانية، مثل كباري الروزتات تمامًا.' };
  const CV = [K[0], -7, 11.5, 12.5], DV = [28.4, -1.2, 15, 13], CL = [0.6, -6.6, 15, 20], aScr = ['53', '61', '54', '62'].map(k => aux.scr[k]), dScr = [backs[0].scr[0], backs[0].scr[1], backs[1].scr[0], backs[1].scr[1]];
  let blown = 0, joined = 0; Z.onLive(s => { const on = joined && s.b, l4 = on && s.km, l5 = on && !s.km; M1.emissiveIntensity = s.b ? 0.75 : 0; M4.emissiveIntensity = l4 ? 0.9 : 0; M5.emissiveIntensity = l5 ? 0.9 : 0; [l5, l4].forEach((q, i) => { const lit = q && !(blown && i); fronts[i].lit(lit); backs[i].cap.emissiveIntensity = lit ? 1.2 : 0; }); });
  /** n: ‏0 لوحة المرحلة الثالثة، 1 مع كتلة النقاط، 2 مع اللمبتين، 3 الكتلة موصولة، 4 كل شيء. */
  const reset = n => { blown = 0; joined = n > 3 ? 1 : 0; Z.reset(4, 0); aux.visible = n > 0; aux.position.copy(AP); aux.pull(0); [...fronts, ...backs].forEach(o => { o.visible = n > 1; }); fronts.forEach((o, i) => o.position.set(BX[i], LY, 5)); backs.forEach((o, i) => o.position.set(BX[i], LY, 6.1)); [feed, r4, r5].forEach(o => { o.visible = n > 0; }); neut.visible = n > 1; [branch].forEach(o => { o.visible = n > 1; }); fix(cc, ch, LAMP.cab, n > 2); fix(dc, dh, LAMP.door, n > 3); [...Object.values(aux.scr), ...dScr].forEach(s => s.turn(1)); live({}); };

  if (more) return more(Object.assign(Z, { LY, branch }), reset);
  const block = { name: 'نقاط مساعدة إضافية', enter() {
    reset(0); w.view(-2, -9, 13, 16, true); turn(Math.PI);
    g.say('الباب مغلق، والسؤال: هل المحرك يعمل الآن أم لا؟ من يقف أمام اللوحة لا يرى الكونتاكتور. نحتاج لمبتين: خضراء للتشغيل، وحمراء للتوقف.', ['التالي', () => { w.view(14.5, -7, 34, 24, false, 3); g.say('نفتح الباب…'); swing(0, () => { w.view(...CV); need(); }); }]);
    const need = () => { g.notes(tag('⁦13-14⁩ مشغول', () => v3(K[0] + 3.2, K[1] + 2.2, 4))); g.say('من يخبر اللمبتين؟ نقاط الكونتاكتور المساعدة، لأنها تتحرك معه. لكن ⁦13-14⁩ مشغول بالتثبيت الذاتي (الإبقاء الذاتي)، ولا نقاط غيره.', ['أضف نقاطًا', () => { g.notes(); aux.visible = true; aux.position.set(K[0] + 0.6, K[1] - 0.4, 9.5); g.say('هذه كتلة نقاط مساعدة تُركَّب على واجهة الكونتاكتور. اسحبها إلى مكانها أو المسها.'); once('aux', 'كتلة النقاط المساعدة', () => aux.position.clone().add(v3(0, 0, 1.6)), () => { const a = aux.position.clone(); w.anim(0.5, k => aux.position.lerpVectors(a, AP, k), () => { g.sound('snap'); w.view(K[0], K[1], 6.5, 9); w.wait(0.5, () => read(0)); }); }); }]); };
    const R = [['53NO و83NO', 'نقطتان مفتوحتان في الراحة، وتغلقان عند الجذب. الرقم الأول ترتيب النقطة، والثاني نوعها: 3 و4 تعني مفتوحة.', -1.3, 1.9], ['61NC و71NC', 'نقطتان مغلقتان في الراحة، وتفتحان عند الجذب. 1 و2 تعني مغلقة، مثل ضاغط الإيقاف.', 0, 1.9], ['الزر البرتقالي', 'الكتلة مرتبطة بالجزء المتحرك في الكونتاكتور. اضغط لترى زرها يغوص معه، والنقاط الأربع تنقلب معًا.', 0, 0]];
    const read = i => { if (i === R.length) { let k = 0; const flip = () => { k = 1 - k; w.anim(0.12, q => km.pull(k ? q : 1 - q), () => { g.sound('clack'); g.say(k ? 'جذب: 53-54 و⁦83-84⁩ أُغلقا، و⁦61-62⁩ و⁦71-72⁩ انفتحا.' : 'ارتاح: رجع كل شيء كما كان.', [k ? 'اتركه' : 'التالي', k ? flip : g.next]); }); }; flip(); return; } const [n, x, a, b] = R[i]; g.notes([n, () => v3(K[0] + a, K[1] + b, 6), 'org']); g.say(`${i + 1} من ${R.length} · ${n}\n${x}`, [i === 2 ? 'اجذبه' : 'التالي', () => { g.notes(); read(i + 1); }]); };
  } };
  const plan = { name: 'المخطط', enter() {
    reset(1); w.view(176.3, 0.6, 20.6, 18, true); PLAN.show(0);
    const Q = [['فرعان من الرقم 1', 'الكهرباء تنزل من 1 في فرعين. كل فرع: نقطة مساعدة، ثم لمبة، ثم المحايد. وهما مستقلان عن دائرة الضاغطين.', 0, 'التالي'], ['الكونتاكتور مرتاح', '⁦61-62⁩ مغلقة، فتضيء الحمراء: متوقف. و⁦53-54⁩ مفتوحة، فالخضراء مطفأة.', 0, 'شغّل الكونتاكتور'], ['الكونتاكتور جاذب', 'انقلبت النقطتان معًا: أضاءت الخضراء وانطفأت الحمراء. لا يمكن أن تضيئا معًا.', 1, 'أوقفه'], ['لماذا ليست على A1؟', 'يمكن وصل الخضراء بالتوازي مع الملف، وهو أسهل. لكنها عندئذ تقول: وصلت الكهرباء إلى الملف. أما النقطة المساعدة فتقول: الكونتاكتور تحرك فعلًا. وهذا أصدق.', 0, 'التالي'], ['معنى الألوان', 'الأخضر للعمل والأحمر للتوقف شائع في لوحات كثيرة. أما المعيار الدولي IEC 60204-1 فيجعل الأحمر للخطر، والأخضر للحالة العادية، والأبيض للمعلومة المحايدة. اتبع المعمول به في موقعك، واكتب المعنى تحت كل لمبة.', 0, 'إلى الباب']];
    const step = i => { if (i === Q.length) { g.next(); return; } const [n, x, k, b] = Q[i]; if (i && Q[i - 1][2] !== k) g.sound('clack'); g.hum(k); PLAN.show(k); g.say(`${i + 1} من ${Q.length} · ${n}\n${x}`, [b, () => step(i + 1)]); }; step(0);
  } };
  const mount = { name: 'تركيب اللمبتين', enter() {
    reset(1); turn(Math.PI); w.view(3, -5.5, 13, 20, true); fronts.forEach((o, i) => { o.visible = true; o.position.set(BX[i], LY - 5, 1); }); const at = i => () => dz.localToWorld(fronts[i].position.clone().add(v3(0, 0, -1)));
    const put = i => { g.targets([]); const a = fronts[i].position.clone(), b = v3(BX[i], LY, 5); w.anim(0.5, k => fronts[i].position.lerpVectors(a, b, k), () => { g.sound('snap'); if (i) { g.say('والآن الحمراء فوق ضاغط الإيقاف.'); g.targets([{ id: 'l0', label: 'اللمبة الحمراء', big: true, at: at(0), tap: () => put(0) }]); } else w.wait(0.3, back); }); };
    g.say('اللمبتان فوق الضاغطين: الخضراء فوق التشغيل، والحمراء فوق الإيقاف. فيرى المشغّل النتيجة فوق الزر الذي ضغطه. أدخل الخضراء.'); g.targets([{ id: 'l1', label: 'اللمبة الخضراء', big: true, at: at(1), tap: () => put(1) }]);
    const back = () => { g.say('نفتح الباب لنركّب من الخلف…'); w.view(14.5, -5, 34, 24, false, 3); [branch].forEach(o => { o.visible = true; }); neut.visible = true; swing(0, () => { w.view(...DV); const drop = (i, f) => { const o = backs[i]; o.visible = true; w.anim(0.45, k => { o.position.z = 11 - 4.9 * k; }, () => { g.sound('snap'); w.wait(0.25, f); }); }; drop(0, () => drop(1, () => { g.notes(tag('إضاءة LED', () => dz.localToWorld(v3(28.8, LY + 3, 8)), 'org')); g.say('خلف كل عدسة وحدة LED بطرفين: X1 للكهرباء وX2 للمحايد. وجهدها مكتوب عليها: 230 فولت، مثل دائرة التحكم.', ['إلى التوصيل', g.next]); })); }); };
  } };
  const judge = (c, d, i) => { const v = pilotVerdict(c, d); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نجرّب هذا التوصيل: نرفع القاطع، ثم نشغّل، ثم نوقف، ونراقب اللمبتين…'); g.sound('breaker'); w.wait(1, () => { g.sound(v.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(v, i)); }); };
  const wa = wiring(g, w, cc, ch, at => judge(at, LAMP.door, 3), { name: 'توصيل النقاط المساعدة', view: () => CV, reset() { reset(2); lid.visible = false; aScr.forEach(s => s.turn(0)); } });
  const wb = wiring(g, w, dc, dh, at => judge(LAMP.cab, at, 4), { name: 'توصيل اللمبتين', view: () => DV, reset() { reset(3); dScr.forEach(s => s.turn(0)); } });
  const tight = { name: 'شدّ الأطراف', enter() { reset(4); lid.visible = false; dScr.forEach(s => s.turn(0)); aScr.forEach(s => s.turn(0)); const B = tighten(g, w, '', 'ثم أطراف الكتلة الأربعة.', aScr, () => [K[0], -7, 7.5, 9.5]); tighten(g, w, '', 'أطراف اللمبتين أولًا.', dScr, () => [28.8, -0.8, 11.5, 11], () => B.enter()).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(4); w.view(...WK); g.notes(km.note(0)); g.say('ارفع القاطع.'); once('breaker', 'مقبض القاطع', lev, () => { g.sound('breaker'); cb.set(true); live({ b: 1 }); w.view(14.5, -7, 34, 24, false, 3); g.say('أضاءت الحمراء فورًا. نغلق الباب…'); w.wait(0.8, () => swing(Math.PI, () => { g.sound('snap'); glass(0.16); w.view(...CL); g.notes(); g.say('الحمراء تقول: اللوحة فيها كهرباء، والكونتاكتور متوقف. اضغط التشغيل.'); press(1, 'زر التشغيل', 'انقلبت النقاط: انطفأت الحمراء وأضاءت الخضراء.', 'بقيت الخضراء بعد أن تركت الزر، لأن الكونتاكتور ثابت على ⁦13-14⁩.', q => g.say(q, ['التالي', stop])); })); });
    const stop = () => { g.say('الآن أوقفه.'); press(0, 'زر الإيقاف', 'سقط الكونتاكتور، فعادت الحمراء في اللحظة نفسها.', 'من أمام الباب عرفت الحالة دون أن تفتحه.', q => g.say(q, ['التالي', dark])); };
    const dark = () => g.say('اختبار: اقطع كهرباء اللوحة.', ['اقطعها', () => { live({ b: 0 }); g.sound('breaker'); g.say('اللمبتان مطفأتان معًا. ماذا تفهم؟', ['لا كهرباء، أو لمبة تالفة', () => { g.sound('ok'); after('صحيح.'); }], ['اللوحة آمنة للمس', () => { g.sound('warn'); after('لا! وهذا خطأ خطير.'); }]); }]), after = q => g.say(`${q} اللمبة قد تحترق أو ينفك سلكها والكهرباء موجودة. لا تعتمد على لمبة مطفأة لتلمس الأسلاك: افصل المصدر، ثم قِس بنفسك.`, ['التالي', burnt]);
    const burnt = () => { live({ b: 1 }); blown = 1; live({}); g.say('آخر تجربة: شغّل وراقب الخضراء.'); press(1, 'زر التشغيل', 'الكونتاكتور جاذب، لكن الخضراء مطفأة، والحمراء مطفأة أيضًا!', 'المحرك يعمل واللمبة لا تخبرك.', q => g.say(`${q} من أين تبدأ الفحص؟`, ['أقيس على X1 وX2', () => { g.sound('beep'); g.meter('230 V', 'على طرفي اللمبة', 1); g.say('الجهد واصل إلى اللمبة وهي لا تضيء: إذن هي التالفة، والتوصيل سليم.', ['أنزل القاطع', () => { g.sound('breaker'); cb.set(false); live({ b: 0 }); coil(() => { g.meter('0 V', 'لا يوجد جهد', 1); g.say('فصلنا المصدر وتأكدنا بالقياس. الآن تغيير اللمبة آمن.', ['غيّر اللمبة', () => { g.meter(); blown = 0; live({}); g.sound('snap'); w.wait(0.8, () => g.win({ title: 'اللوحة تتكلم الآن', text: 'حمراء من النقطة المغلقة ⁦61-62⁩ عند التوقف، وخضراء من المفتوحة ⁦53-54⁩ عند العمل. وبقيت نقطتان فائضتان ⁦71-72⁩ و⁦83-84⁩ للمراحل القادمة. المرحلة التالية: محرك حقيقي على أطراف القدرة.' })); }]); }); }]); }])); };
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); w.tick = null; f(); }; return s; };
  return [block, plan, mount, wa, wb, tight, run].map(plain);
});

/* ---------- المرحلة 5: محرك بكونتاكتور ---------- */
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * Math.PI * 2, i)), copperM = i => std(PH[i], { roughness: 0.4, emissive: [0xff8a3a, 0x5aa0ff, 0xd8e4ee][i], emissiveIntensity: 0 });
/** محرك ثلاثي الطور يواجهك عموده: هيكل مزعنف وقدمان وبكرة، وفوقه علبة الأطراف. */
export function motorUnit(at) {
  const blue = std(0x2f5f8f, { roughness: 0.5, metalness: 0.2 }), deep = std(0x274f78, { roughness: 0.55 }), st = M.steel(), g = group(rod(3.1, 4.6, blue, [0, 0, 2.7]), rod(3.2, 0.5, deep, [0, 0, 5]), rod(1.2, 0.5, deep, [0, 0, 5.4]), rod(0.42, 2.6, st, [0, 0, 6.4])); g.position.set(...at);
  ring(28, a => { if (Math.sin(a) > 0.86) return; const f = slab(0.7, 0.13, 4.2, 0.03, blue, [Math.cos(a) * 3.35, Math.sin(a) * 3.35, 0.6], [], 0.01); f.rotation.z = a; g.add(f); });
  ring(4, a => g.add(rod(0.2, 0.2, st, [Math.cos(a + 0.78) * 2.7, Math.sin(a + 0.78) * 2.7, 5.3])));
  for (const s of [-1, 1]) g.add(slab(2, 0.5, 4, 0.08, deep, [s * 2.5, -3.75, 0.8]), slab(0.7, 1.6, 3.6, 0.08, deep, [s * 2.3, -2.9, 1])); g.add(slab(11, 0.5, 6, 0.1, std(0x6d747a, { roughness: 0.7 }), [0, -4.25, 0]));
  // البكرة: علامة برتقالية تبيّن الدوران واتجاهه
  const p = group(rod(2, 0.7, std(0x3a4048, { roughness: 0.5 }), [0, 0, 0]), rod(1.6, 0.1, std(0x59616b, { roughness: 0.5 }), [0, 0, 0.36]), rod(0.75, 0.3, st, [0, 0, 0.42]), slab(0.5, 1.15, 0.1, 0.05, M.orange(), [0, 1.25, 0.4], [], 0.01), ...ring(4, a => rod(0.32, 0.06, M.dark(), [Math.cos(a + 0.78) * 1.15, Math.sin(a + 0.78) * 1.15, 0.42]))); p.position.z = 7; g.add(p);
  // علبة الأطراف: صف علوي W2 U2 V2 وصف سفلي U1 V1 W1
  const by = 5.6, bk = std(0x1f2429, { roughness: 0.6 }), br = M.brass(), box = group(slab(6, 4.6, 0.3, 0.2, deep, [0, by, 1]), ...[-1, 1].map(s => slab(0.3, 4.6, 2.6, 0.08, deep, [s * 2.9, by, 1])), ...[-1, 1].map(s => slab(6, 0.3, 2.6, 0.08, deep, [0, by + s * 2.2, 1])), slab(4.8, 2.7, 0.6, 0.08, bk, [0, by + 0.45, 1.3]), rod(0.62, 0.7, M.dark(), [-3.3, by - 1.45, 2.3], 'x')); g.add(box);
  const nut = (x, y) => { const n = new T.Mesh(new T.CylinderGeometry(0.33, 0.33, 0.22, 6), br); n.rotation.x = Math.PI / 2; n.position.set(x, y, 2.32); return group(rod(0.15, 1.2, br, [x, y, 2.3]), n); }, XB = [-1.55, 0, 1.55], y1 = by - 0.15, y2 = by + 1.1;
  XB.forEach((x, i) => g.add(nut(x, y1), nut(x, y2), words(['U1', 'V1', 'W1'][i], 0.8, [x + 0.62, y1 - 0.12, 1.93], '#ffffff', 128), words(['W2', 'U2', 'V2'][i], 0.7, [x + 0.62, y2 + 0.48, 1.93], '#ffc27a', 128)));
  const plate = std(0xe0b24c, { metalness: 0.85, roughness: 0.3 }), star = slab(3.8, 0.5, 0.1, 0.12, plate, [0, y2, 2.05], [], 0.02), delta = group(...XB.map(x => slab(0.5, 1.9, 0.1, 0.12, plate, [x, (y1 + y2) / 2, 2.05], [], 0.02))), cover = group(slab(6.1, 4.7, 0.35, 0.25, blue, [0, by, 3.6]), ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => screw([a * 2.6, by + b * 1.9, 3.97], 0.22, 0.08))); g.add(star, delta, cover);
  g.link = k => { star.visible = k === 'Y'; delta.visible = k === 'D'; }; g.lid = k => { cover.visible = k; }; g.stud = i => v3(at[0] + XB[i], at[1] + y1 - 0.36, at[2] + 2.35); g.spin = p; g.by = by; return g;
}
/** مقطع المحرك: ملفات ثلاثة أطوار في الجزء الثابت، ودوّار في الوسط، ومغناطيس يدور. */
function motorCut(S, X) {
  const g = group(slab(16, 20, 0.1, 0.4, std(0x202a3a), [0, 0, 0])), steel = std(0x8f979d, { metalness: 0.6, roughness: 0.45 }), dark = std(0x5b636a, { metalness: 0.5, roughness: 0.5 }); g.position.set(X, 0, 0); S.add(g);
  const tor = new T.Mesh(new T.RingGeometry(3.3, 6.2, 72), steel); tor.position.z = 0.7; g.add(rod(6.5, 0.5, std(0x2f5f8f), [0, 0, 0.35]), tor, rod(3.3, 0.1, M.dark(), [0, 0, 0.66]));
  const cm = [0, 1, 2].map(copperM); ring(6, (a, i) => { const p = [0, 2, 1][i % 3], q = Math.PI / 2 - a, o = slab(1.7, 1.5, 0.9, 0.25, cm[p], [0, 0, 0]); o.position.set(Math.cos(q) * 4.6, Math.sin(q) * 4.6, 0.8); o.rotation.z = q; g.add(o, words(['U1', 'W2', 'V1', 'U2', 'W1', 'V2'][i], 1, [Math.cos(q) * 4.6, Math.sin(q) * 4.6, 1.75], '#ffffff', 128)); });
  const rot = group(rod(3, 0.7, dark, [0, 0, 1.05]), rod(0.8, 1, M.steel(), [0, 0, 1.3]), ...ring(16, a => rod(0.23, 0.1, std(0xd5dade, { metalness: 0.7, roughness: 0.3 }), [Math.cos(a) * 2.6, Math.sin(a) * 2.6, 1.42])), slab(0.35, 1, 0.08, 0.05, M.orange(), [0, 1.6, 1.42], [], 0.01)); g.add(rot);
  const am = new T.MeshBasicMaterial({ color: 0xffd34a, toneMapped: false, transparent: true, opacity: 0.85 }), head = new T.Mesh(new T.ConeGeometry(0.5, 1.1, 16), am), arrow = group(box3(0.26, 4, 0.1, am, [0, 0.2, 0]), head); head.position.y = 2.5; arrow.position.z = 2.1; g.add(arrow);
  let a = 0, b = 0, last = null, mode = { coils: 0, field: 0, dir: 1 };
  return { set(o) { mode = { ...mode, ...o }; arrow.visible = !!mode.field; if (!mode.coils) cm.forEach(m => { m.emissiveIntensity = 0; }); }, tick(t) { const dt = Math.min(0.05, t - (last ?? t)); last = t; if (mode.field) { a -= mode.dir * dt * 1.7; b -= mode.dir * dt * 1.45; } arrow.rotation.z = a; rot.rotation.z = b; if (mode.coils) cm.forEach((m, i) => { m.emissiveIntensity = Math.cos(a + [0, 2, 1][i] * Math.PI / 3) ** 2 * 1.5; }); }, at: (x, y) => v3(X + x, y, 2) };
}
/** بطاقة المحرك. */
function motorPlate(S, X) {
  const g = group(slab(16, 20, 0.1, 0.4, std(0x202a3a), [0, 0, 0]), slab(12, 9, 0.15, 0.3, std(0xc9ced2, { metalness: 0.5, roughness: 0.4 }), [0, 1, 0.2]), ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => rod(0.2, 0.1, M.steel(), [a * 5.5, 1 + b * 4, 0.4]))); g.position.set(X, 0, 0); S.add(g);
  [['3~ Mot.', -2.9, 4.2, 3.4], ['1.5 kW', 2.7, 4.2, 3.2], ['230/400 V', -2.4, 2.2, 4.6], ['Δ/Y', 3, 2.2, 2.4], ['5.9/3.4 A', -2.4, 0.4, 4.2], ['50 Hz', 3, 0.4, 2.7], ['1430 /min', -2.4, -1.4, 4.2], ['IP55', 3, -1.4, 2.2]].forEach(([s, x, y, wd]) => g.add(words(s, wd, [x, y, 0.4], '#152235', 220))); return { at: (x, y) => v3(X + x, y, 1) };
}

export const mGame = (g, w, more) => lGame(g, w, (Z, before) => {
  const { S, cb, Q1, K, km, turn, swing, glass, live, press, coil, mk, fix, P, tag, once, lev, lid, WK } = Z, AT = [0, -40.4, 0], mot = motorUnit(AT), CUT = motorCut(S, 240), PLT = motorPlate(S, 300); S.add(mot); g.room = { live() {}, view() {} };
  const H = [0, 1, 2].map(phase), FS = motorStrip(S, 5, ['U', 'V', 'W'], -23), X1 = FS.terms, low = [];
  // من الثلاثي إلى الكونتاكتور، ثم في المجرى إلى كنكتور المحرك على السكة السفلية، ثم إلى الجلبة. كل سلك يعبر المجرى من فتحة
  [[[-8.1, 2.8, 1.8], [-8.3, 1.6, 1.8], [-8.4, 0.6, 1.7], [-8.3, 0, 1.63], [-7.9, -0.4, 1.65], [-7.3, -1.1, 2.1], [-6.8, -1.8, 2.05], [-6.8, -2.7, 2.05]], [[-6.7, 2.8, 1.8], [-6.8, 1.6, 1.8], [-6.8, 0.6, 1.7], [-6.6, 0, 1.63], [-6.2, -0.4, 1.65], [-5.2, -1.1, 2.1], [-4.5, -1.7, 1.85], [-4.4, -2.7, 1.85]], [[-5.3, 2.8, 1.8], [-5.2, 1.6, 1.8], [-5.2, 0.6, 1.7], [-5.1, 0, 1.63], [-4.8, -0.4, 1.65], [-4.1, -1.05, 2.25], [-3.65, -1.7, 2], [-3.6, -2.7, 1.95]]].forEach((p, i) => S.add(tube(p, 0.17, H[i])));
  [-4.4, -3.6, -2.8].forEach((a, i) => { const y = -19.7 + i * 0.35, b = -26.1 - i * 0.35, gx = -2.3 + i * 0.3; low.push(laid([[a, -11.2, 2.1], [a, y, 2.1], [a, y, 0.6], [FS.x(i), y, 0.6], ...FS.top(i)], 0.15, H[i])); S.add(laid([...FS.out(i).slice(0, 2), [FS.x(i), b, 1.8], [gx, b, 1.8], [gx, -28, 2.1], [gx, -28.8, 2.4]], 0.15, H[i])); }); S.add(...low);
  const by = AT[1] + mot.by; S.add(tube([[-2, -29.4, 2.4], [-2.2, -30.8, 2.4], [-4.4, -32.2, 2.4], [-5.3, -34, 2.4], [-5, by - 1.35, 2.35], [-4.2, by - 1.45, 2.3], [-3.2, by - 1.45, 2.3]], 0.42, std(0x30343a, { roughness: 0.7 })));
  const cc = [mk(S, 'L1', 'L1', H[0], [-6.8, -2.6, 2.05], [-8.3, -5.8, 4.4], [0, -1, 0.5], [-0.3, -1, 0.1], 'L1', 'البني L1 القادم من الثلاثي', 0.5), mk(S, 'L2', 'L2', H[1], [-4.4, -2.6, 1.85], [-8.2, -3.4, 5.2], [0, -1, 0.7], [-1, -0.4, 0.1], 'L2', 'البني L2 القادم من الثلاثي', 0.5), mk(S, 'L3', 'L3', H[2], [-3.6, -2.6, 1.95], [-0.8, -4.6, 4.8], [0, -1, 0.7], [0.5, -1, 0.1], 'L3', 'البني L3 القادم من الثلاثي', 0.5), mk(S, 'U', 'U', H[0], [-4.4, -11.3, 2.1], [-8.1, -10.2, 5], [0, 1, 0.4], [-0.6, 1, 0.1], 'U', 'البني الذاهب إلى U', 0.5), mk(S, 'V', 'V', H[1], [-3.6, -11.3, 2.1], [-3.4, -12.8, 5], [0, 0.2, 1], [0.3, 1, 0.1], 'V', 'البني الذاهب إلى V', 0.5), mk(S, 'W', 'W', H[2], [-2.8, -11.3, 2.1], [-0.6, -11, 5], [0.2, 0.2, 1], [0.4, 1, 0.1], 'W', 'البني الذاهب إلى W', 0.5)];
  const ch = [['K1', '1', '1/L1', 0, 1], ['K3', '3', '3/L2', 1, 1], ['K5', '5', '5/L3', 2, 1], ['K2', '2', '2/T1', 0, -1], ['K4', '4', '4/T2', 1, -1], ['K6', '6', '6/T3', 2, -1]].map(([id, t, n, i, s]) => ({ id, tag: t, label: `الطرف \u2066${n}\u2069`, dir: s > 0 ? DN : UP, at: () => P([-1.32, -0.44, 0.44][i], s * 2.5, 3.2), mark: () => P([-1.32, -0.44, 0.44][i] * 1.25, s * 4.4, 3.2) })), cScr = ['1/L1', '3/L2', '5/L3', '2/T1', '4/T2', '6/T3'].map(k => km.screws[k]);
  const root = i => [-2.7, by - 1.3 - i * 0.32, 2.3], bc = [mk(S, 'MU', 'U', H[0], root(0), [-2.6, by - 3.1, 5.8], [1, 0, 0.3], [0, -1, 0.1], 'U', 'البني القادم من U', 0.5), mk(S, 'MV', 'V', H[1], root(1), [0, by - 3.4, 5.8], [1, 0, 0.3], [0.2, -1, 0.1], 'V', 'البني القادم من V', 0.5), mk(S, 'MW', 'W', H[2], root(2), [2.6, by - 3.1, 5.8], [1, 0, 0.3], [0.5, -1, 0.1], 'W', 'البني القادم من W', 0.5)], bh = ['U1', 'V1', 'W1'].map((n, i) => ({ id: n, tag: n, label: `الطرف ${n} في المحرك`, dir: UP, at: () => mot.stud(i) }));
  cc.slice(0, 3).forEach((c, i) => { c.from = () => Q1.poles[i].position.clone().add(Q1.position); });
  g.why = { 'L1>K1': 'أطراف القدرة العلوية هي المدخل. الطور الأول L1 يدخل من الطرف 1 المكتوب عليه L1.', 'L2>K3': 'الطور الثاني إلى الطرف 3، المكتوب عليه L2.', 'L3>K5': 'الطور الثالث إلى الطرف 5، المكتوب عليه L3. الآن تقف الأطوار الثلاثة عند تلامسات مفتوحة، تنتظر جذب الكونتاكتور.', 'U>K2': 'الطرف 2 يقابل الطرف 1: ما يدخل من 1 يخرج من 2 عند الجذب. ومنه إلى كنكتور المحرك U.', 'V>K4': 'الطرف 4 يقابل الطرف 3، ومنه إلى كنكتور المحرك V.', 'W>K6': 'الطرف 6 يقابل الطرف 5، ومنه إلى كنكتور المحرك W.', 'U>U1': 'بداية الملف الأول، ويصلها L1.', 'V>V1': 'بداية الملف الثاني، ويصلها L2.', 'W>W1': 'بداية الملف الثالث، ويصلها L3. بهذا الترتيب يدور المحرك مع عقارب الساعة وأنت تنظر إلى عموده.' };
  const CV = [K[0], -7, 12, 13.5], BV = [0, by - 0.7, 8.6, 9], RV = [0, -21.5, 22, 48], MV = [0, -38.4, 12, 16], all = [...X1.flatMap(q => q.screws), ...Q1.poles.flatMap(q => q.screws)], m = { v: 0, dir: 1, lost: 0, q: 0 };
  /** n: ‏0 القدرة غير موصولة، 1 الكونتاكتور موصول، 2 كل شيء. */
  const reset = n => { before(4); Q1.set(false); Object.assign(m, { v: 0, dir: 1, lost: 0, q: 0, on: 0, slow: 0 }); mot.link(n ? 'Y' : ''); mot.lid(n > 1); mot.spin.rotation.z = 0; mot.position.x = AT[0]; fix(cc, ch, POWER.cab, n > 0); fix(bc, bh, POWER.box, n > 1); all.forEach(s => s.turn(1)); };
  // المحرك يتسارع ويتباطأ، ومع فقد طور يطن ولا يدور
  let last = null; const spin = t => { const dt = Math.min(0.05, t - (last ?? t)); last = t; const on = m.q && Z.st.km; if (on !== m.on) { m.on = on; g.hum(on ? 1 : 0, 'motor'); if (!on && Z.st.km) g.hum(1); } m.v += ((on && (!m.lost || m.slow) ? 9 * m.dir * (m.slow || 1) : 0) - m.v) * (1 - Math.exp(-dt * (on ? 2.2 : 0.9))); mot.spin.rotation.z -= m.v * dt; mot.position.x = AT[0] + (on && m.lost && !w.still ? Math.sin(t * 90) * 0.04 : 0); };

  if (more) return more(Object.assign(Z, { mot, H, m, spin, FS, low, power: cc, BV, RV, MV }), reset);
  const inside = { name: 'المحرك من الداخل', enter() {
    reset(0); w.view(240, 0.4, 14, 16, true); CUT.set({ coils: 0, field: 0, dir: 1 }); w.tick = CUT.tick;
    const Q = [['الجزء الثابت', 'ثلاثة ملفات من النحاس، ملف لكل طور: U وV وW. لكل ملف بداية رقمها 1 ونهاية رقمها 2، وكل ملف موزّع على جهتين متقابلتين.', { coils: 0, field: 0 }, [0, -7.6]], ['الدوّار', 'كتلة حديد فيها قضبان معدنية مقفلة على نفسها. لا يصلها أي سلك ولا فرش. وهي مثبتة على العمود الذي يدير الحِمل.', {}, [0, -2]], ['المغناطيس الدوّار', 'الأطوار الثلاثة لا تبلغ أقصاها معًا، بل واحدًا بعد آخر. فتقوى الملفات بالتناوب، وينتج مغناطيس يدور. السهم يبيّن اتجاهه.', { coils: 1, field: 1 }, [0, 4.6]], ['لماذا يدور العمود؟', 'المغناطيس الدوّار يولّد تيارًا في القضبان، فيجرّها خلفه. ويبقى الدوّار أبطأ منه قليلًا: لو لحقه لما تولّد تيار ولا قوة.', {}, [0, 0]], ['عكس الاتجاه', 'بدّلنا مكان طورين فقط. انعكس ترتيب الأطوار، فانعكس الدوران.', { dir: -1 }, [0, 4.6]]];
    const step = i => { if (i === Q.length) { g.next(); return; } const [n, x, o, p] = Q[i]; CUT.set(o); g.notes(i < 2 ? [n, () => CUT.at(...p), 'org'] : ['اتجاه المغناطيس', () => CUT.at(0, -7.6), 'org']); if (i > 1) g.sound('contact'); g.say(`${i + 1} من ${Q.length} · ${n}\n${x}`, [i === 3 ? 'بدّل طورين' : i === 4 ? 'إلى البطاقة' : 'التالي', () => step(i + 1)]); }; step(0);
  } };
  const plate = { name: 'البطاقة والجسور', enter() {
    reset(0); w.view(300, 0.6, 14, 14, true);
    const Q = [['\u2066230/400 V · Δ/Y\u2069', 'جهدان لتوصيلين: مثلث Δ إذا كان بين الطورين 230 فولت، ونجمة Y إذا كان بينهما 400. في الحالتين يصل إلى كل ملف 230 فولت.', -1, 2.2], ['\u20665.9/3.4 A\u2069', 'تيار المحرك في كل حالة. عندنا 400 فولت، فتياره 3.4 أمبير. والكونتاكتور مكتوب عليه 9 أمبير AC-3، فهو كافٍ.', -2.4, 0.4], ['1.5 kW · 1430', 'القدرة الميكانيكية على العمود، وعدد الدورات في الدقيقة. المغناطيس يدور 1500 دورة، والعمود 1430: هذا هو التأخر الذي رأيته.', -2.4, -1.4]];
    const step = i => { if (i === Q.length) { box(); return; } const [n, x, a, b] = Q[i]; g.notes([n, () => PLT.at(0, 6.8), 'org']); g.say(`${i + 1} من ${Q.length} · ${n}\n${x}`, [i === 2 ? 'افتح علبة الأطراف' : 'التالي', () => step(i + 1)]); };
    const box = () => { w.view(...BV, true); mot.lid(false); g.sound('turn'); g.notes(tag('النهايات', v3(0, by + 2.5, 3), 'org'), tag('البدايات', v3(0, by - 1.5, 3), 'src')); g.say('تحت الغطاء ستة أطراف. الصف السفلي بدايات الملفات U1 وV1 وW1، والعلوي نهاياتها W2 وU2 وV2. الجسور النحاسية تحدد التوصيل، ويصل المصدر إلى الصف السفلي في الحالتين.', ['التالي', ask]); };
    const ask = () => { g.notes(); mot.link(''); g.say('بين كل طورين في لوحتنا 400 فولت، والبطاقة \u2066230/400 V Δ/Y\u2069. كيف نركّب الجسور؟', ['نجمة Y', () => { mot.link('Y'); g.sound('snap'); g.say('صحيح. جسر واحد أفقي يجمع النهايات الثلاث في نقطة واحدة، فيصل إلى كل ملف 230 فولت. وانتبه: محرك مكتوب عليه \u2066400/690 V\u2069 يُوصَل مثلثًا على الشبكة نفسها. اقرأ البطاقة دائمًا.', ['إلى التوصيل', g.next]); }], ['مثلث Δ', () => { let here = true; mot.link('D'); g.sound('snap'); w.wait(0.7, () => { if (!here) return; g.sound('zap'); w.spark(v3(0, by, 3.2), 'bang'); g.meter('400 V', 'على ملف صُنع لـ 230', 0); }); g.say('ثلاثة جسور عمودية تضع 400 فولت على كل ملف. يرتفع التيار كثيرًا، ويسخن المحرك وقد يحترق.', ['اختر من جديد', () => { here = false; g.meter(); ask(); }]); }]); };
    step(0);
  } };
  const judge = (c, b, i) => { const v = powerVerdict(c, b); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نجرّب هذا التوصيل: نرفع القاطعين، ثم نضغط التشغيل…'); g.sound('breaker'); w.wait(1, () => { g.sound('clack'); if (v.kind === 'trip') { g.sound('bang'); g.flash(); w.spark(P(0, 0, 4), 'bang'); } else { w.view(...MV); m.q = 1; m.dir = v.title === 'يدور بالعكس' ? -1 : 1; Z.st.km = true; w.tick = spin; } w.wait(v.kind === 'trip' ? 0.7 : 2.4, () => { m.q = 0; Z.st.km = false; g.fail(v, i); }); }); };
  const wa = wiring(g, w, cc, ch, at => judge(at, POWER.box, 2), { name: 'توصيل دائرة القدرة', view: () => CV, reset() { reset(0); mot.link('Y'); lid.visible = false; cScr.forEach(s => s.turn(0)); } });
  let met = 0; const goA = wa.enter; wa.enter = () => { if (met++) { goA(); return; } reset(0); lid.visible = false; w.view(1.5, -20, 15, 16); g.notes(tag('كنكتور المحرك', v3(5, -20.2, 4), 'org')); g.say('كنكتور المحرك\nثلاثة أطراف على السكة السفلية تحت الكونتاكتور: U وV وW. يدخلها السلك القادم من الكونتاكتور من فوق، ويخرج من تحت إلى كبل المحرك. فصلناه عن الكنكتور الجانبي لأن الجانبي لدائرة التحكم، وهذا لدائرة القدرة. والتوصيل بدون كنكتور صحيح أيضًا.', ['إلى التوصيل', () => { g.notes(); goA(); }]); };
  const wb = wiring(g, w, bc, bh, at => judge(POWER.cab, at, 3), { name: 'توصيل المحرك', view: () => BV, reset() { reset(1); } });
  const tight = { name: 'شدّ الأطراف', enter() { reset(2); mot.lid(false); lid.visible = false; tighten(g, w, '', 'شدّ أطراف القدرة الستة. الطرف المرتخي يسخن مع تيار المحرك وقد يحترق.', cScr, () => CV, () => { w.view(...BV); g.say('وشددنا صواميل المحرك الثلاث. أغلق علبة الأطراف كي لا يدخلها ماء ولا غبار.', ['أغلق العلبة', () => { mot.lid(true); g.sound('snap'); w.wait(0.8, g.next); }]); }).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(2); last = null; w.tick = spin; w.view(...WK); g.notes(km.note(0)); g.say('ارفع القاطع الثلاثي أولًا: دائرة القدرة.');
    once('q1', 'مقبض القاطع الثلاثي', () => v3(-6.7, 6, 4.4), () => { g.sound('breaker'); Q1.set(true); m.q = 1; g.say('وصلت الأطوار الثلاثة إلى الكونتاكتور ووقفت عنده. الآن قاطع التحكم.'); once('breaker', 'مقبض قاطع التحكم', lev, () => { g.sound('breaker'); cb.set(true); live({ b: 1 }); g.say('نغلق الباب…'); w.view(11.5, -14, 36, 40, false, 3); w.wait(0.5, () => swing(Math.PI, () => { g.sound('snap'); glass(0.16); w.view(...RV); g.say('المحرك تحت اللوحة. اضغط التشغيل.'); press(1, 'زر التشغيل', 'جذب الكونتاكتور، فمرّت الأطوار الثلاثة، ودار المحرك.', 'بقي يدور بالتثبيت الذاتي (الإبقاء الذاتي).', near); })); }); });
    const near = q => { w.view(...MV); g.notes(tag('مع عقارب الساعة', v3(0, AT[1] + 3.1, 7), 'org')); g.say(`${q} تيار صغير في الضاغط والملف يتحكم بتيار المحرك كله. وعند البدء يسحب المحرك عدة أضعاف تياره لحظات، ثم يهدأ.`, ['التالي', stop]); };
    const stop = () => { g.notes(); w.view(...RV); g.say('الآن أوقفه.'); press(0, 'زر الإيقاف', 'انفتحت التلامسات الثلاثة معًا. المحرك يتباطأ.', 'لا يقف العمود فورًا: يكمل بقصوره الذاتي. لا تلمسه حتى يسكن.', q => g.say(q, ['التالي', rev])); };
    const cutOff = f => { g.sound('breaker'); Q1.set(false); cb.set(false); m.q = 0; live({ b: 0 }); m.v = 0; f(); }, power = () => { g.sound('breaker'); Q1.set(true); cb.set(true); m.q = 1; live({ b: 1 }); };
    const rev = () => g.say('تجربة: المحرك يدور عكس المطلوب. ماذا نفعل؟', ['نبدّل طورين', () => cutOff(() => { g.notes(); w.view(...BV); mot.lid(false); g.say('فصلنا القاطعين أولًا. الآن نبدّل سلكي V وW في علبة المحرك.', ['بدّلهما', () => { g.sound('connect'); fix(bc, bh, { U1: 'MU', V1: 'MW', W1: 'MV' }, true); m.dir = -1; g.say('تبادل السلكان V وW مكانيهما.', ['شغّل', () => { mot.lid(true); power(); w.view(...RV); g.say('اضغط التشغيل وراقب الاتجاه.'); press(1, 'زر التشغيل', 'انعكس الدوران: صار عكس عقارب الساعة.', 'تبديل أي طورين يعكس الاتجاه. أما تبديل الثلاثة بالتناوب فلا يغيّره.', q => { w.view(...MV); g.say(q, ['أعدهما', () => cutOff(() => { coil(); fix(bc, bh, POWER.box, true); m.dir = 1; g.sound('connect'); lose(); })]); }); }]); }]); })], ['نقلب الجسور', () => { g.sound('dead'); g.say('الجسور تحدد الجهد على الملفات لا الاتجاه. وقلبها إلى مثلث هنا يحرق المحرك.', ['اختر من جديد', rev]); }]);
    const lose = () => { w.view(...RV); g.say('آخر تجربة: ماذا لو انقطع طور واحد والمحرك واقف؟', ['اقطع L2', () => { cc[1].show(false); m.lost = 1; power(); g.say('انفك السلك البني L2. اضغط التشغيل.'); press(1, 'زر التشغيل', 'طنين واهتزاز، والعمود لا يدور!', '', () => { w.view(...MV); g.meter('17 A', 'والمكتوب 3.4', 0); g.say('بطورين لا يتكوّن مغناطيس دوّار، فيقف ويسحب نحو خمسة أضعاف تياره ويسخن. والقاطع C16 قد يتأخر في الفصل، لأنه يحمي الأسلاك من القصر لا المحرك.', ['أوقفه بسرعة', () => cutOff(() => { coil(); g.meter(); m.lost = 0; fix(cc, ch, POWER.cab, true); g.sound('connect'); w.view(...RV); w.wait(0.8, () => g.win({ title: 'أول محرك يعمل من لوحتك', text: 'القدرة: القاطع الثلاثي، ثم الكونتاكتور، ثم U1 وV1 وW1. والتحكم يقرر متى تمر. بقي للمحرك حارس يحس بارتفاع تياره ويوقفه: الأوفرلود، في المرحلة القادمة.' })); })]); }); }]); };
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); w.tick = null; f(); }; return s; };
  return [inside, plate, wa, wb, tight, run].map(plain);
});
export const CONTROL = { cbreaker: { holes: [], build: cbGame }, contactor: { holes: [], build: kGame }, startstop: { holes: [], build: (g, w) => pGame(g, w) }, lamps: { holes: [], build: (g, w) => lGame(g, w) }, motor: { holes: [], build: (g, w) => mGame(g, w) } };
