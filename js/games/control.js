// قسم دوائر التحكم: لوحة واحدة تكبر مع المراحل. المرحلة 1: القاطع. الأحكام في rules.js.
import { M, T, cord, group, mark, orb, rod, screw, slab, v3, words } from './scene.js';
import { coilVerdict, ctlCbVerdict, HOLD, holdVerdict } from './rules.js';
import { cover, probe, tighten, wiring } from './levels.js';

const std = M.std, grey = () => std(0x7f898f, { roughness: 0.6 }), zinc = () => std(0xe0cf92, { metalness: 0.7, roughness: 0.4 }), UP = v3(0, 1, 0), DN = v3(0, -1, 0);
const tube = (pts, r, mt) => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => v3(...p)), false, 'centripetal'), pts.length * 12, r, 10), mt); m.castShadow = m.receiveShadow = true; return m; };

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
export function cabinet(S) {
  const box = std(0xc4c8c9, { roughness: 0.5 }), RY = [6, -7, -19], DY = [13, -1, -13, -25], paint = std(0xd3dbe0, { roughness: 0.45 });
  S.add(slab(27, 46, 0.3, 0.3, box, [0, -6, 0]), slab(22.6, 42, 0.2, 0.1, paint, [0, -6, 0.2]), ...[-13.3, 13.3].map(x => slab(0.5, 46, DEEP, 0.1, box, [x, -6, 0])), ...[17, -29].map(y => slab(27, 0.5, DEEP, 0.1, box, [0, y, 0])), ...RY.map(y => rail(y)), ...DY.map(y => duct(y)));
  const skin = [std(0xc4c8c9, { roughness: 0.5 }), std(0xb4b9bb)], door = group(slab(26, 46, 0.5, 0.3, skin[0], [-13, 0, 0]), slab(24, 44, 0.05, 0.2, skin[1], [-13, 0, 0.5], [], 0.01)); door.position.set(-13.4, -6, DEEP); door.rotation.y = 1.25; S.add(door);
  for (const x of [-6, -2, 2, 6]) S.add(rod(0.9, 0.6, M.dark(), [x, -29.2, 2.4], 'y'), rod(0.6, 0.7, M.steel(), [x, -29.4, 2.4], 'y'));
  return { RY, DY, door, skin };
}

/** المصدر: ثلاثة أطوار تدخل أعلى القاطع الثلاثي، وبجانبه روزتات المحايد تجمعها كباري. */
function supply(S, C) {
  const Q1 = breaker3('C16'); Q1.position.set(-6.7, C.RY[0], 0.75); S.add(Q1);
  // تدخل من جلبة أعلى اللوحة، وتعبر المجرى العلوي من فتحاته
  const blk = std(0x23262c, { roughness: 0.45 }); S.add(rod(1, 0.7, M.dark(), [-6.6, 16.7, 1.7], 'y'), rod(0.75, 0.9, M.steel(), [-6.6, 16.6, 1.7], 'y'));
  S.add(tube([[-7.1, 16.6, 1.7], [-7.6, 15.4, 1.6], [-7.6, 14, 1.4], [-8.4, 12.4, 1.4], [-8.4, 11, 1.6], [-8.1, 10.2, 1.8], [-8.1, 9.1, 1.8]], 0.19, blk), tube([[-6.7, 16.6, 1.7], [-6.8, 15.4, 1.6], [-6.8, 14, 1.4], [-6.8, 12.4, 1.4], [-6.8, 11, 1.6], [-6.7, 10.2, 1.8], [-6.7, 9.1, 1.8]], 0.19, blk), tube([[-6.4, 16.6, 1.7], [-6, 15.4, 1.6], [-6, 14, 1.4], [-5.2, 12.4, 1.4], [-5.2, 11, 1.6], [-5.3, 10.2, 1.8], [-5.3, 9.1, 1.8]], 0.19, blk));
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
  const S = w.S, C = cabinet(S), CB = [-3, C.RY[0], 0.75], cb = breaker('C6'), { terms } = supply(S, C), IN = inside(S, 60), pr = probe(); S.add(cb, pr); w.probe = pr;
  g.room = { live() {}, view() {} };
  const red = std(0xc62f2b, { roughness: 0.4 }), END = v3(0.4, 3, 2.2), stub = tube([[0.4, 2.7, 2.2], [0.4, 1.3, 1.8], [0.4, 0, 1.4], [-0.1, -0.9, 1.1], [-1.2, -1.1, 1], [-2.3, -0.9, 1.1], [-2.8, 0, 1.4], [-2.8, 0.9, 1.6]], 0.13, red); S.add(stub, rod(0.09, 0.5, M.steel(), [0.4, 2.95, 2.2], 'y'), rod(0.19, 0.3, std(0xc62f2b), [0.4, 2.65, 2.2], 'y'));
  const T1 = v3(-3, C.RY[0] + 3.25, 1.8), T2 = v3(-3, C.RY[0] - 3.25, 1.8), mk = (id, k, hue, root, home, lead, free, name) => Object.assign(cord(S, { root, home, hue, lead, free, r: 0.15 }), { id, k, name });
  const cords = [mk('L', 'P', 'B', [-5.08, 9.15, 1.9], [-3.9, 10.9, 3.6], [0.1, 1, 0.35], [0.5, -0.8, 0.1], 'كبري الطور L3'), mk('CT', 'C', 'R', [-2.8, 0.8, 1.6], [-5.6, 1.5, 3.4], [0, 1, 0.3], [-0.2, 1, 0.1], 'الأحمر الذاهب إلى التحكم'), mk('N', 'N', 'N', [2, 11.2, 1.6], [3.9, 10.7, 3.2], [0, -1, 0.3], [-0.2, -1, 0.1], 'الأزرق القادم من المصدر')];
  const holes = [{ id: 'T1', tag: '1', label: 'الطرف 1 أعلى القاطع', dir: DN, at: () => T1.clone() }, { id: 'T2', tag: '2', label: 'الطرف 2 أسفل القاطع', dir: UP, at: () => T2.clone() }, { id: 'NT', tag: 'N', label: 'روزتة المحايد', dir: DN, at: () => v3(1.9, C.RY[0] + 2.25, 1.8) }], OK = { L: 'T1', CT: 'T2', N: 'NT' };
  g.why = { 'L>T1': 'التحكم يحتاج طورًا واحدًا، فنأخذه بكبري قصير من أحد الأطوار الثلاثة، ويدخل من أعلى القاطع. هكذا يعرف كل فني يفتح اللوحة أن الأعلى حي دائمًا، والأسفل يموت عند الفصل.', 'C>T2': 'الخارج من أسفل القاطع هو كهرباء محمية. كل ما بعدها من ضواغط وكونتاكتور يأخذ منها.', 'N>NT': 'المحايد لا يمر بهذا القاطع الأحادي. يُثبَّت على الروزتات الزرقاء بجانبه، وبينها كباري توصلها ببعضها، ومنها تأخذ كل الملفات واللمبات محايدها.' };
  g.home = [-1.1, 6.2, 17, 13.4]; const FULL = [0, -6, 27, 47], lids = C.DY.map(y => { const o = group(slab(20, 3.1, 0.14, 0.05, grey(), [0, 0, 0], [], 0.03)); o.position.set(0, y, 2.6); S.add(o); return o; });
  const reset = (n, on = false) => { w.lights(1); w.dimTo(0); w.tick = null; pr.visible = false; cb.visible = n > 0; cb.position.set(...CB); cb.rotation.x = 0; cb.set(on); red.emissive.set(0); red.emissiveIntensity = 0; lids.forEach(l => { l.visible = n > 2; }); cords.forEach(c => { c.at = n > 1 ? OK[c.id] : ''; c.show(n > 1); if (n > 1) { const h = holes.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); c.draw(1); } }); [...cb.screws, ...terms.flatMap(t => t.screws)].forEach(s => s.turn(1)); };
  g.reset = () => { reset(1); [...cb.screws, terms[0].screws[0]].forEach(s => s.turn(0)); };
  const tag = (t, x, y, k, z = 3) => [t, () => v3(x, y, z), k], drop = f => { g.sound('breaker'); cb.set(false); f?.(); };

  const intro = { name: 'اللوحة', enter() {
    reset(0); lids.forEach(l => { l.visible = false; }); w.view(...FULL, g.first);
    const P = [['لوحة التحكم', 'هذه اللوحة سترافقك في كل مراحل القسم. في كل مرحلة تضيف إليها قطعة وتوصّلها، حتى تشغّل محركات كاملة. القدرة والتحكم معًا في اللوحة نفسها.', FULL], ['السكة', 'سكة معدنية عرضها 35 مم. كل القطع تُعلَّق عليها بلا براغٍ: القاطع والكونتاكتور والريليه والمؤقت.', [0, 6, 15, 8]], ['المجرى', 'قناة بلاستيكية تمشي فيها الأسلاك، وتخرج من بين أسنانها عند القطعة المطلوبة. ولها غطاء.', [0, -1, 13, 8]], ['القاطع الثلاثي', 'المصدر ثلاثة أطوار، تدخل أعلاه عند L1 وL2 وL3. هذا قاطع دائرة القدرة: سيغذي المحرك لاحقًا. ومن أحد أطواره نأخذ كبري إلى قاطع التحكم.', [-5.6, 7, 11, 10]], ['روزتات المحايد', 'الأطراف الزرقاء بجانب القاطع كلها للمحايد N. السلك القادم يدخل الأولى فقط، ومنها كبري إلى الثانية، ثم كبري إلى الثالثة، فتصير الثلاث نقطة واحدة. دائرة التحكم هنا طور ومحايد فقط. أما هيكل اللوحة المعدني فله تأريضه المستقل.', [2.4, 6, 9, 9]]];
    const step = i => { if (i === P.length) { g.next(); return; } const [t, x, v] = P[i]; w.view(...v, !i && g.first); g.notes(...(i ? [] : [tag('سكة', 6, 6), tag('مجرى', 6, -1), tag('الباب', -12, -6, 'src')])); g.say(`${i + 1} من ${P.length} · ${t}\n${x}`, ['التالي', () => step(i + 1)]); }; step(0);
  } };
  const open = { name: 'داخل القاطع', enter() {
    reset(0); const V = [60, 0, 11.4, 15]; w.view(...V, true); IN.set(1); IN.heat(0); IN.coil(0); IN.flow(0); IN.arc.forEach(a => { a.visible = false; }); w.tick = IN.tick; const seen = new Set();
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
    const R = [['C6', 'الرقم 6: التيار المقنن بالأمبير، أي ما يحمله باستمرار. والحرف C: مقدار التيار الذي يفصل عنده فورًا. النوع B أكثر حساسية، وD أقل حساسية لأحمال بدؤها قوي.', 1.15], ['230V~', 'الجهد الذي صُمم له. والعلامة ~ تعني تيارًا مترددًا.', -0.85], ['6000', 'أكبر تيار قصر يستطيع قطعه بأمان: 6000 أمبير. لا علاقة له بتيار التشغيل.', -1.25], ['1 و2', 'رقما الطرفين. 1 أعلى و2 أسفل، وتجدهما بالأرقام نفسها في المخطط.', 2.85]];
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
  ['التلامس المساعد ⁦13-14⁩', 'صغير، لدائرة التحكم فقط. حروفه NO تعني: مفتوح في الراحة. به سنجعل المحرك يستمر بعد رفع إصبعك عن الزر.', 3.75, 4.5],
];

function kGame(g, w) {
  const S = w.S, C = cabinet(S), { terms } = supply(S, C), cb = breaker('C6'), K = [-4.5, C.RY[1], 0.75], km = contactor(), IN = magnet(S, 60), pr = probe(); cb.position.set(-3, C.RY[0], 0.75); S.add(cb, km, pr); w.probe = pr; g.room = { live() {}, view() {} };
  const blk = std(0x23262c, { roughness: 0.45 }), blu = std(0x2a62c8, { roughness: 0.4 }), red = std(0xc62f2b, { roughness: 0.4 });
  // المنجز في المرحلة الأولى، ومسار السلكين في المجرى حتى يخرجا فوق الكونتاكتور
  S.add(tube([[-5.08, 9.2, 1.9], [-4.9, 10.6, 2.4], [-3.5, 10.7, 2.3], [-3, 9.2, 1.8]], 0.15, blk), tube([[2, 11.3, 1.6], [2, 10.2, 1.8], [1.9, 9.2, 1.8], [1.9, 8.2, 1.8]], 0.15, blu));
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
    reset(0); w.view(60, 0, 13.6, 16, true); IN.set(0); IN.power(0); w.tick = IN.tick; const seen = new Set(), power = (q, h) => { IN.power(q, h); g.hum(q === 1); };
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
    const read = (p, ok, t, f) => { pr.visible = true; w.anim(0.6, k => pr.position.copy(p).add(v3(1.5 * (1 - k), -0.3 - 2 * (1 - k), 0.2 + 2 * (1 - k))), () => { g.sound(ok ? 'beep' : 'pick'); g.meter(ok ? '0 Ω' : 'OL', ok ? 'متصل' : 'مفتوح', ok); g.say(t, ['التالي', () => { pr.visible = false; g.meter(); f(); }]); }); };
    const flip = (k, f) => { w.view(...V); once('breaker', 'مقبض القاطع', lev, () => { g.sound('breaker'); cb.set(k); w.wait(0.12, () => w.anim(0.12, q => km.pull(k ? q : 1 - q), () => { g.sound('clack'); g.hum(k); g.notes(km.note(k)); w.wait(0.8, f); })); }); };
    near(); g.notes(km.note(0)); g.say('أطراف القدرة غير موصولة بشيء بعد، فنستطيع قياس الاستمرارية عليها. ابدأ بين ⁦1/L1⁩ و⁦2/T1⁩ والملف بلا كهرباء.');
    once('m1', 'بين 1 و2', () => top, () => read(top, false, 'مفتوح. في الراحة لا يمر شيء إلى المحرك.', () => { g.say('ارفع القاطع لتصل الكهرباء إلى الملف، واستمع.'); flip(true, () => { near(); g.say('طقّة واحدة، وغاص الزر البرتقالي داخل إطاره: الملف جاذب. قِس مرة أخرى.'); once('m2', 'بين 1 و2', () => top, () => read(top, true, 'أُغلق. ومثله ⁦3-4⁩ و⁦5-6⁩ في اللحظة نفسها، فتصل الأطوار الثلاثة إلى المحرك معًا.', () => { g.say('والآن التلامس المساعد.'); once('m3', 'بين 13 و14', () => aux, () => read(aux, true, 'أُغلق أيضًا. احفظ هذا: سنستعمله في المرحلة القادمة ليبقى الكونتاكتور عاملًا بعد رفع إصبعك.', () => { g.say('أنزل القاطع.'); flip(false, () => { g.sound('ok'); g.say('انفتح وحده بالنابض. لكن هل يصح أن نشغّل محركًا بمقبض قاطع كل مرة؟', ['لا، نحتاج ضواغط', done], ['نعم', () => g.say('القاطع صُنع للحماية، لا للتشغيل المتكرر. وإذا عادت الكهرباء بعد انقطاعها عاد المحرك وحده فجأة، وهذا خطر.', ['فهمت', done])]); }); })); })); }); }));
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
  [[-3.4, 0xc62828, ['11', '12'], 'NC', 0.7], [3.4, 0x2e9e4a, ['13', '14'], 'NO', -0.9]].forEach(([x, hue, n, kind, pad], i) => {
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
  const g = group(slab(15, 21, 0.1, 0.4, std(0x14202f), [0, 0, 0])), mat = k => new T.MeshBasicMaterial({ color: k, toneMapped: false }), nets = [0, 1, 2, 3].map(() => mat(0x64748b)), nn = mat(0x3f7fe0), ink = mat(0xe8eef7), L = 0.13; g.position.set(X, 0, 0); S.add(g);
  const V = (x, a, b, m) => g.add(box3(L, Math.abs(a - b), L, m, [x, (a + b) / 2, 0.3])), H = (a, b, y, m) => g.add(box3(Math.abs(a - b) + L, L, L, m, [(a + b) / 2, y, 0.3])), txt = (s, x, y, w = 1.6, c = '#e8eef7', px = 128) => g.add(words(s, w, [x, y, 0.4], c, px));
  const x0 = -1.6, x1 = 2.6; V(x0, 9, 7.6, nets[0]); V(x0, 6.2, 5, nets[1]); V(x0, 3.6, 1.2, nets[2]); H(x0, x1, 2.2, nets[2]); V(x1, 2.2, 1.2, nets[2]); V(x0, -0.2, -2.7, nets[3]); H(x0, x1, -1.3, nets[3]); V(x1, -0.2, -1.3, nets[3]); V(x0, -4.3, -6, nn);
  // تلامس: طرفه السفلي ثابت، وذراعه يميل حين يفتح
  const arm = (x, lo) => { const o = group(box3(L, 1.5, L, ink, [0, 0.7, 0])); o.position.set(x, lo, 0.3); g.add(o); return o; }, A = [arm(x0, 6.2), arm(x0, 3.6), arm(x0, -0.2), arm(x1, -0.2)]; g.add(box3(0.7, L, L, ink, [x0 + 0.28, 5, 0.3])); 
  const push = (y, c) => { const o = group(box3(0.9, L, L, ink, [-0.6, 0, 0]), box3(0.22, 0.9, 0.22, mat(c), [-1.1, 0, 0])); o.position.set(x0, y, 0.3); g.add(o); return o; }, B = [push(4.3, 0xff5a5a), push(0.5, 0x4fd67a)], coil = mat(0x2b3a50); g.add(box3(2.4, 1.6, 0.1, ink, [x0, -3.5, 0.25]), box3(2.15, 1.35, 0.12, coil, [x0, -3.5, 0.28]));
  txt('L3', x0, 9.5); txt('N', x0, -6.6, 1.6, '#7fb0ff'); txt('C6', x0 - 1.7, 6.9); txt('11', x0 + 0.95, 5.35, 1.2); txt('12', x0 + 0.95, 3.35, 1.2); txt('13', x0 + 0.9, 1.45, 1.2); txt('14', x0 + 0.9, -0.5, 1.2); txt('13', x1 + 0.9, 1.45, 1.2); txt('14', x1 + 0.9, -0.5, 1.2); txt('A1', x0 + 1.9, -2.7, 1.3); txt('A2', x0 + 1.9, -4.4, 1.3); txt('KM', x0, -3.5, 1.7); txt('KM', x1 + 1.5, 0.5, 1.6); txt('STOP', x0 - 3.1, 4.3, 2.2, '#ff8a8a', 180); txt('START', x0 - 3.2, 0.5, 2.4, '#7fe0a0', 200);
  txt('1', x0 + 0.5, 5.75, 1, '#ff8a7a', 96); txt('2', 0.5, 2.7, 1.1, '#ffc93a', 96); txt('3', 0.5, -0.8, 1.1, '#d59bff', 96);
  let s0 = { b: 1, stop: 0, start: 0, km: 0 };
  return { show(o) { const s = s0 = { ...s0, ...o }, l2 = s.b && !s.stop, l3 = l2 && (s.start || s.km); [1, s.b, l2, l3].forEach((on, i) => nets[i].color.set(on ? [0xe8eef7, 0xff5a4a, 0xffc62a, 0xc56bff][i] : 0x64748b)); coil.color.set(l3 ? 0xc65a12 : 0x2b3a50); A[0].rotation.z = s.b ? 0 : 0.42; A[1].rotation.z = s.stop ? -0.36 : -0.06; A[2].rotation.z = s.start ? 0 : 0.42; A[3].rotation.z = s.km ? 0 : 0.42; B[0].position.x = x0 + (s.stop ? 0.3 : 0); B[1].position.x = x0 + (s.start ? 0.25 : -0.25); }, p: (x, y) => v3(X + x, y, 1) };
}

/** لون لكل رقم سلك: 1 أحمر، 2 أصفر، 3 بنفسجي. الأزرق للمحايد والأسود للقدرة. */
const HUE3 = [0xc62f2b, 0xf0b400, 0x9b3fc4];
function pGame(g, w) {
  const S = w.S, C = cabinet(S), { terms } = supply(S, C), cb = breaker('C6'), K = [-4.5, C.RY[1], 0.75], km = contactor(), CUT = buttonCut(S, 60), LAD = ladder(S, 120), pr = probe(); cb.position.set(-3, C.RY[0], 0.75); km.position.set(...K); S.add(cb, km, pr); w.probe = pr; g.room = { live() {}, view() {} };
  const wireM = (c = 0) => std(HUE3[c], { roughness: 0.4, emissive: HUE3[c], emissiveIntensity: 0 }), blk = std(0x23262c, { roughness: 0.45 }), blu = std(0x2a62c8, { roughness: 0.4 });
  S.add(tube([[-5.08, 9.2, 1.9], [-4.9, 10.6, 2.4], [-3.5, 10.7, 2.3], [-3, 9.2, 1.8]], 0.15, blk), tube([[2, 11.3, 1.6], [2, 10.2, 1.8], [1.9, 9.2, 1.8], [1.9, 8.2, 1.8]], 0.15, blu), tube([[2.95, 3.8, 1.8], [2.9, 1.8, 1.8], [2.8, 0.9, 1.6], [2.8, 0, 1.4], [2.2, -1, 1.1], [0.8, -1.3, 1], [-2, -1.3, 1], [-3.1, -1.4, 1.1], [-3.6, -2, 1.4], [-3.6, -2.8, 1.6], [-3.3, -3.8, 1.85]], 0.15, blu));
  const temp = tube([[-3, 2.8, 1.8], [-2.9, 1.8, 1.8], [-2.8, 0.9, 1.6], [-2.8, 0, 1.4], [-3.3, -0.6, 1.1], [-4.4, -0.7, 1], [-5.5, -0.9, 1.1], [-6, -1.8, 1.4], [-6, -2.8, 1.6], [-5.7, -3.8, 1.85]], 0.15, wireM()); S.add(temp);
  // الأسلاك الثلاثة: تمشي في المجرى إلى حافة اللوحة، ثم تعبر إلى الباب في لفافة مرنة
  const M1 = wireM(0), M2 = wireM(1), M3 = wireM(2), n1 = tube([[-3, 2.8, 1.8], [-2.9, 1.8, 1.8], [-2.8, 0.9, 1.6], [-2.8, 0, 1.4], [-3.3, -0.4, 1.2], [-4.6, -0.4, 1.1], [-9, -0.4, 1.1], [-10.8, -0.7, 1.6], [-11.4, -1, 2]], 0.15, M1), n3 = tube([[-11.4, -1, 2], [-10.6, -1.4, 1.5], [-8.5, -1.7, 1.1], [-6.8, -1.7, 1.1], [-6.1, -2, 1.3], [-6, -2.9, 1.6]], 0.15, M3), n2 = tube([[-11.4, -1, 2], [-10.6, -1.1, 1.6], [-9, -1.1, 1.6], [-4.2, -1, 1.9], [-3.2, -1.1, 1.9], [-2.8, -1.7, 1.9], [-2.8, -2.9, 1.8]], 0.15, M2), hold = tube([[-5.55, -3.7, 1.95], [-5.95, -3.05, 2.1], [-6.9, -3.4, 2.2], [-7.1, -5, 2], [-7.1, -9, 2], [-6.6, -10.6, 2]], 0.13, M3), runs = [n1, n2, n3]; S.add(...runs, hold);
  const lid = group(slab(20, 3.1, 0.14, 0.05, grey(), [0, 0, 0], [], 0.03)); lid.position.set(0, C.DY[1], 2.6); S.add(lid);
  // الباب: كل ما عليه داخل dw بإحداثيات المشهد والباب مفتوح تمامًا (زاويته صفر)
  const D = C.door, dw = group(); dw.position.set(13.4, 6, -DEEP); D.add(dw); const UPZ = DEEP - 5, dz = group(), BX = [-28.6, -24.4], BY = -14, wrap = std(0x30343a, { roughness: 0.7 }), sleeve = tube([[-15, -2.2, 6.1], [-16, -4.2, 6.1], [-17, -8.6, 6.1], [-18.6, -10.2, 6.1], [-21, -10.4, 6.1], [-26.3, -10.4, 6.3]], 0.42, wrap), hinge = new T.Mesh(new T.BufferGeometry(), wrap); hinge.castShadow = true; S.add(hinge); dz.position.z = UPZ; dw.add(dz); dz.add(sleeve, ...[-19.6, -23.6].map(x => slab(0.4, 1.3, 0.2, 0.04, M.white(), [x, -10.4, 6.4], [], 0.02)));
  const turn = a => { D.rotation.y = a; D.updateMatrixWorld(true); const e = dz.localToWorld(v3(-15, -2.2, 6.1)), o = (1 + Math.cos(a)) / 2; hinge.geometry.dispose(); hinge.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([v3(-11.4, -1, 2), v3(-12.4, -2, 3 + 3.6 * o), v3(-13.1, -2.4, 3.8 + 4.2 * o).lerp(e, 0.25), e]), 40, 0.42, 10); }, glass = k => C.skin.forEach(m => { m.transparent = k < 1; m.opacity = k; m.depthWrite = k === 1; m.needsUpdate = true; });
  const swing = (a, f) => { const b = D.rotation.y; w.anim(1.3, k => turn(b + (a - b) * k), f); };
  const heads = [0xc62828, 0x2e9e4a].map((c, i) => { const cap = rod(0.86, 0.75, std(c, { roughness: 0.35 }), [0, 0, -0.55]), o = group(rod(1.2, 0.35, M.steel(), [0, 0, -0.18]), cap); o.cap = cap; o.position.set(BX[i], BY, 5); dz.add(o, rod(1.02, 0.62, M.dark(), [BX[i], BY, 5.25])); const wd = words(i ? 'تشغيل' : 'إيقاف', 2.3, [BX[i], BY + 1.95, 4.96], '#1d3a63', 200); wd.rotation.y = Math.PI; dz.add(wd); return o; });
  const blocks = [0, 1].map(i => { const c = std(i ? 0x2e9e4a : 0xc62828, { roughness: 0.45 }), n = i ? ['13', '14'] : ['11', '12'], o = group(slab(1.9, 3.3, 1.5, 0.08, std(0x2b2f35), [0, 0, 0.6]), slab(1.3, 1, 0.3, 0.05, c, [0, 0, 2.1]), words(i ? 'NO' : 'NC', 1.2, [0, 0, 2.42], '#ffffff', 128)); o.scr = [1, -1].map((s, j) => { const q = screw([0, s * 1.15, 2.14], 0.3, 0.12); o.add(rod(0.37, 0.03, M.brass(), [0, s * 1.15, 2.11]), q, rod(0.24, 0.05, M.dark(), [0, s * 1.65, 1.4], 'y'), words(n[j], 0.75, [0.62, s * 1.15, 2.13], '#ffffff', 110)); return q; }); o.position.set(BX[i], BY, 5.55); dz.add(o); return o; });
  const collars = BX.map(x => { const o = group(slab(3, 3, 0.55, 0.15, std(0x3a4048), [x, BY, 5.55]), rod(1.1, 0.1, M.steel(), [x, BY, 6.12])); dz.add(o); return o; });
  const mk = (sc, id, k, m, root, home, lead, free, tag, name, slack = 1) => { const c = cord(sc, { root, home, hue: 'R', lead, free, r: 0.15 }), show = c.show; c.body.material = m; return Object.assign(c, { id, k, tag, name, show(q) { show(q); c.slack = slack; } }); };
  const zz = z => z + UPZ, dc = [mk(dw, 'W1', 'C', M1, [-26.4, -10.3, zz(6.4)], [-30.7, -12.4, zz(8.3)], [-1, 0.1, 0.25], [-0.6, -0.8, 0.1], '1', 'الأحمر 1 القادم من القاطع', 0.7), mk(dw, 'W2', 'W2', M2, [-26.5, -10.5, zz(6.4)], [-26.5, -13.8, zz(8.3)], [0, -1, 0.3], [0, -1, 0.1], '2', 'الأصفر 2 الذاهب إلى 13 في الكونتاكتور', 0.7), mk(dw, 'J2', 'J2', M2, [BX[0] - 0.35, BY - 1.7, zz(7)], [-26.4, -17.4, zz(8.3)], [0.1, -1, 0.3], [0.9, -0.3, 0.1], '2', 'الكبري الأصفر 2 بين الضاغطين', 0.75), mk(dw, 'W3', 'W3', M3, [-21.9, -10.6, zz(6.4)], [-21.6, -16.4, zz(8.3)], [0, -1, 0.25], [0, -1, 0.1], '3', 'البنفسجي 3 الذاهب إلى A1', 0.8)];
  const dh = [['S11', '11', 'الطرف 11 في الإيقاف', 0, 1, DN], ['S12', '12', 'الطرف 12 في الإيقاف', 0, -1, UP], ['P13', '13', 'الطرف 13 في التشغيل', 1, 1, DN], ['P14', '14', 'الطرف 14 في التشغيل', 1, -1, UP]].map(([id, tag, label, i, s, dir]) => ({ id, tag, label, dir, at: () => v3(BX[i] + (id === 'S12' ? 0.3 : 0), BY + s * 1.75, zz(7)) }));
  const P = (x, y, z) => v3(K[0] + x, K[1] + y, z), cc = [mk(S, 'V3', 'V3', M3, [-6, -2.8, 1.6], [-8.6, -4.8, 3.6], [0, -1, 0.15], [0, -1, 0.1], '3', 'البنفسجي 3 القادم من التشغيل', 0.42), mk(S, 'V2', 'V2', M2, [-2.8, -2.8, 1.8], [-0.4, -4.8, 3.8], [0, -1, 0.3], [0, -1, 0.1], '2', 'الأصفر 2 القادم من الإيقاف', 0.42), mk(S, 'G3', 'G3', M3, [-6.6, -10.6, 2], [-4.9, -11.4, 4], [0.7, -0.6, 0.2], [1, 0.1, 0.1], '3', 'وصلة التثبيت البنفسجية 3 الخارجة من A1', 0.6)];
  const ch = [['A1', 'A1', 'طرف الملف A1', -1.2, 3.35, 1.85, DN], ['X13', '13', 'الطرف 13 في الكونتاكتور', 1.32, 2.5, 3.2, DN], ['X14', '14', 'الطرف 14 في الكونتاكتور', 1.32, -2.5, 3.2, UP]].map(([id, tag, label, x, y, z, dir]) => ({ id, tag, label, dir, at: () => P(x, y, z) }));
  g.why = { 'C>S11': 'كهرباء القاطع تدخل الإيقاف أولًا. فإذا ضغطته انقطعت عن كل ما بعده: التشغيل والتثبيت والملف.', 'W2>S12': 'بعد الإيقاف نحتاج الكهرباء في مكانين: ضاغط التشغيل، والطرف 13 في الكونتاكتور. هذا السلك يأخذها إلى 13.', 'J2>P13': 'كبري قصير يكمل النقطة نفسها إلى مدخل التشغيل. لذلك له الرقم 2 أيضًا.', 'W3>P14': 'لا تصل الكهرباء إلى هنا إلا وأنت ضاغط على التشغيل. ومن هنا تذهب إلى A1.', 'V3>A1': 'الآن يأتي A1 من ضاغط التشغيل، لا من القاطع مباشرة.', 'V2>X13': 'الطرف 13 ينتظر وعليه كهرباء جاهزة من بعد الإيقاف.', 'G3>X14': 'حين يُغلق ⁦13-14⁩ تعبر الكهرباء منه إلى A1، فيغذي الكونتاكتور نفسه بنفسه. هذا هو التثبيت الذاتي.' };
  const DV = [-26.2, -13.4, 14.8, 13], CV = [K[0], -7, 12, 13], CL = [-2.2, -9.4, 13.5, 16], WV = [-3.4, -0.6, 14.5, 23], fix = (cs, hs, map, on) => cs.forEach(c => { c.show(on); c.at = on ? Object.keys(map).find(k => map[k] === c.id) : ''; if (on) { const h = hs.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); c.draw(1); } });
  const all = [...cb.screws, ...Object.values(km.screws), ...terms.flatMap(q => q.screws), ...blocks.flatMap(b => b.scr)], dScr = [blocks[0].scr[0], blocks[0].scr[1], blocks[1].scr[0], blocks[1].scr[1]], cScr = [km.screws.A1, km.screws['13NO'], km.screws['14NO']];
  let st = {}; const live = o => { st = { ...st, ...o }; const l2 = st.b && !st.stop, l3 = l2 && (st.start || (st.km && !st.cut)); if (!st.old) { [st.b, l2, l3].forEach((q, i) => { [M1, M2, M3][i].emissiveIntensity = q ? 0.75 : 0; }); } return !!l3; };
  /** n: ‏0 السلك المؤقت موجود، 1 نُزع، 2 الضاغطان على الباب، 3 الباب موصول، 4 اللوحة موصولة. */
  const reset = (n, a = n > 1 ? 0 : 1.25) => { w.lights(1); w.dimTo(0); w.tick = null; pr.visible = false; glass(1); turn(a); st = {}; live({ b: 0, stop: 0, start: 0, km: 0 }); temp.visible = n < 1; temp.position.set(0, 0, 0); cb.set(false); km.pull(0); lid.visible = n > 3; heads.forEach((o, i) => { o.visible = n > 1; o.position.set(BX[i], BY, 5); o.cap.position.z = -0.55; }); blocks.forEach((o, i) => { o.visible = n > 1; o.position.set(BX[i], BY, 6.1); }); collars.forEach(o => { o.visible = n > 1; }); const wires = n > 1; runs.forEach(o => { o.visible = wires; }); hinge.visible = sleeve.visible = wires; hold.visible = wires; fix(dc, dh, HOLD.door, n > 2); fix(cc, ch, HOLD.cab, n > 3); all.forEach(s => s.turn(1)); };
  const tag = (q, p, k) => [q, typeof p === 'function' ? p : () => p.clone(), k], once = (id, label, at, tap) => g.targets([{ id, label, at, tap() { g.targets([]); tap(); } }]), lev = () => v3(-3, 6, 4.2);

  const undo = { name: 'فك السلك المؤقت', enter() {
    reset(0); w.view(...WV, g.first); cb.set(true); km.pull(1); g.hum(1); temp.material.emissiveIntensity = 0.7;
    g.notes(tag('سلك مؤقت', v3(-7.2, -1, 3), 'org'), km.note(1)); g.say('هذه لوحتك من المرحلة الثانية: القاطع مرفوع، والسلك المؤقت يغذي A1 مباشرة، فالكونتاكتور يعمل طوال الوقت. سنضع في طريقه ضاغطين: الإيقاف ثم التشغيل. ابدأ بإنزال القاطع.');
    once('breaker', 'مقبض القاطع', lev, () => { g.sound('breaker'); cb.set(false); temp.material.emissiveIntensity = 0; g.hum(0); w.anim(0.12, k => km.pull(1 - k), () => { g.sound('clack'); g.notes(km.note(0)); w.view(K[0], -5.4, 10, 11); g.say('قبل لمس أي سلك: تأكد بالقياس على A1.'); once('m1', 'الطرف A1', () => P(-1.2, 2.88, 3), () => { pr.visible = true; pr.position.copy(P(-1.2, 2.88, 2.3)); w.wait(0.5, () => { g.sound('beep'); g.meter('0 V', 'لا يوجد جهد', false); g.say('ميت. الآن فك السلك المؤقت.', ['فكّ السلك', () => { pr.visible = false; g.meter(); w.drive(km.screws.A1, () => g.sound('turn'), () => { g.sound('pick'); w.anim(0.7, k => { temp.position.set(-2 * k, -5 * k, 9 * k); }, () => { temp.visible = false; g.notes(); g.say('رجع الملف بلا كهرباء. الطريق الجديد: القاطع، ثم الإيقاف، ثم التشغيل، ثم A1.', ['التالي', g.next]); }); }); }]); }); }); }); });
  } };
  const open = { name: 'داخل الضاغطين', enter() {
    reset(1); const V = [60, 0.2, 14.4, 17], [a, b] = CUT.u; w.view(...V, true); a.set(0); b.set(0); w.tick = CUT.tick; const seen = new Set();
    const T3 = [['ضاغط الإيقاف: NC', 'مغلق في الراحة: التيار يمر من 11 إلى 12 وأنت لا تلمسه. الضغط يفتحه. NC تعني Normally Closed.', () => a.mid()], ['ضاغط التشغيل: NO', 'مفتوح في الراحة: لا يمر شيء بين 13 و14. الضغط يغلقه. NO تعني Normally Open.', () => b.mid()], ['كيف تعرفهما؟', 'من آخر رقم على الطرف: 1 و2 مغلق، و3 و4 مفتوح. وكتلة NC حمراء غالبًا، وكتلة NO خضراء.', () => v3(60, -5, 2)]];
    const tour = i => { if (i === T3.length) { play(); return; } const [n, x, p] = T3[i]; g.notes([n.split(':')[0], p, 'org']); g.say(`${i + 1} من ${T3.length} · ${n}\n${x}`, ['التالي', () => tour(i + 1)]); };
    const hit = (u, i) => { g.targets([]); g.sound('pick'); w.anim(0.15, k => u.set(k), () => { g.sound('contact'); g.say(i ? 'أغلق ومرّ التيار، ما دام إصبعك عليه.' : 'انفتح وانقطع التيار، ما دام إصبعك عليه.', ['ارفع إصبعك', () => { w.anim(0.15, k => u.set(1 - k), () => { g.sound('contact'); seen.add(i); play(); }); }]); }); };
    const play = () => { g.notes(); if (seen.size === 2) { g.targets([]); why(); return; } g.say(`اضغط كل واحد وراقب الجسر النحاسي. النابض يرجعه حين ترفع إصبعك. (${seen.size} من 2)`); g.targets([[a, 'الإيقاف', 0], [b, 'التشغيل', 1]].filter(q => !seen.has(q[2])).map(([u, n, i]) => ({ id: `b${i}`, label: `اضغط ${n}`, big: true, at: u.cap, tap: () => hit(u, i) }))); };
    const why = () => g.say('سؤال مهم: لماذا الإيقاف مغلق في الراحة؟ تخيّل أن سلكه انقطع والمحرك يعمل.', ['يتوقف المحرك', () => { g.sound('ok'); done('صحيح.'); }], ['لا يتأثر', () => { g.sound('dead'); done('بل يتوقف.'); }]), done = q => g.say(`${q} السلك المقطوع مثل الضغط على الإيقاف: يقطع الدائرة، فتكتشف العطل والمحرك واقف. ولو كان الإيقاف NO لانقطع سلكه دون أن يعلم أحد، ثم تضغطه وقت الحاجة فلا يستجيب.`, ['إلى المخطط', g.next]);
    tour(0);
  } };
  const draw = { name: 'المخطط', enter() {
    reset(1); w.view(120, 1.7, 14, 20, true); LAD.show({ b: 1, stop: 0, start: 0, km: 0 });
    const Q = [['اقرأه من أعلى إلى أسفل', 'القاطع C6، ثم الإيقاف، ثم التشغيل، ثم الملف KM، ثم المحايد. السلك الملوّن وصلته الكهرباء، والرمادي لم تصله.', {}, ['', 'التالي']], ['أرقام الأسلاك', 'كل نقاط متصلة ببعضها لها رقم واحد. 1 بعد القاطع، و2 بعد الإيقاف، و3 بعد التشغيل. نكتب الرقم على طرفي السلك، ونعطي هنا كل رقم لونًا.', {}, ['', 'التالي']], ['الفرع الثاني', '⁦KM 13-14⁩ هو التلامس المساعد في الكونتاكتور، وهو موازٍ لضاغط التشغيل: طريقان بين 2 و3.', {}, ['', 'اضغط التشغيل']], ['إصبعك على التشغيل', 'وصلت الكهرباء إلى الملف، فجذب، فأُغلق معه ⁦13-14⁩.', { start: 1, km: 1 }, ['clack', 'ارفع إصبعك']], ['رفعت إصبعك', 'فتح ضاغط التشغيل، لكن الكهرباء تمر من ⁦13-14⁩. الكونتاكتور يغذي نفسه: هذا هو التثبيت الذاتي.', { start: 0 }, ['pick', 'اضغط الإيقاف']], ['إصبعك على الإيقاف', 'انقطع الطريقان معًا لأن الإيقاف قبلهما. سقط الملف، وفتح ⁦13-14⁩.', { stop: 1, km: 0 }, ['clack', 'ارفع إصبعك']], ['رفعت إصبعك عن الإيقاف', 'عاد الإيقاف مغلقًا، والرقم 2 حي من جديد. لكن الطريقين مفتوحان، فلا يعمل شيء حتى تضغط التشغيل.', { stop: 0 }, ['pick', 'إلى اللوحة']]];
    const step = i => { if (i === Q.length) { g.next(); return; } const [n, x, o, [snd, btn]] = Q[i]; if (snd) g.sound(snd); LAD.show(o); if ('km' in o) g.hum(o.km); g.say(`${i + 1} من ${Q.length} · ${n}\n${x}`, [btn, () => step(i + 1)]); }; step(0);
  } };
  const mount = { name: 'التركيب على الباب', enter() {
    reset(1, Math.PI); w.view(-0.3, -14.6, 13, 13, true); heads.forEach((o, i) => { o.visible = true; o.position.set(BX[i], BY - 4.4, 1.5); });
    const cap = i => () => dz.localToWorld(heads[i].position.clone().add(v3(0, 0, -1))), push = i => { g.targets([]); const a = heads[i].position.clone(), b = v3(BX[i], BY, 5); w.anim(0.5, k => heads[i].position.lerpVectors(a, b, k), () => { g.sound('snap'); if (i) w.wait(0.3, back); else { g.say('والآن رأس التشغيل الأخضر في الثقب المجاور.'); g.targets([{ id: 'h1', label: 'رأس التشغيل', big: true, at: cap(1), tap: () => push(1) }]); } }); };
    g.say('الباب مغلق، وفي أسفله ثقبان متجاوران قطرهما 22 مم. تركنا المساحة فوقهما للمبات البيان. الرأس يدخل من الخارج، والتوصيل كله من الخلف، فلا يصل من يضغط الزر إلى أي طرف مكهرب. أدخل رأس الإيقاف الأحمر.'); g.targets([{ id: 'h0', label: 'رأس الإيقاف', big: true, at: cap(0), tap: () => push(0) }]);
    const back = () => { g.say('نفتح الباب لنركّب من الخلف…'); hinge.visible = sleeve.visible = runs[0].visible = runs[1].visible = runs[2].visible = true; w.view(-13, -9, 34, 24, false, 3); swing(0, () => { w.view(...DV); collars.forEach(o => { o.visible = true; }); g.sound('turn'); ask(); }); };
    const ask = () => g.say('ثبّتنا كل رأس بحلقة من الخلف. أي كتلة تركّب خلف الأحمر (الإيقاف)؟', ['NC الحمراء', () => { g.sound('ok'); drop(0, () => drop(1, () => g.say('NC خلف الإيقاف، وNO خلف التشغيل. طقّت الكتلتان في مكانيهما، ووصلت لفافة الأسلاك الثلاثة من اللوحة.', ['إلى التوصيل', g.next]))); }], ['NO الخضراء', () => { g.sound('dead'); g.say('مع NO تبقى الدائرة مفتوحة دائمًا، فلا يعمل المحرك إلا إذا ضغطت الإيقاف والتشغيل معًا! الإيقاف يحتاج تلامسًا مغلقًا في الراحة.', ['اختر من جديد', ask]); }]);
    const drop = (i, f) => { const o = blocks[i]; o.visible = true; o.position.z = 11; w.anim(0.45, k => { o.position.z = 11 - 4.9 * k; }, () => { g.sound('snap'); w.wait(0.25, f); }); };
  } };
  const judge = (d, c, i) => { const v = holdVerdict(d, c); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نجرّب هذا التوصيل: نرفع القاطع، ثم نضغط التشغيل، ثم الإيقاف…'); g.sound('breaker'); w.wait(1, () => { g.sound(v.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(v, i)); }); };
  const wd = wiring(g, w, dc, dh, at => judge(at, HOLD.cab, 4), { name: 'توصيل الباب', view: () => DV, reset() { reset(2); dScr.forEach(s => s.turn(0)); } });
  const wc = wiring(g, w, cc, ch, at => judge(HOLD.door, at, 5), { name: 'توصيل الكونتاكتور', view: () => CV, reset() { reset(3); fix(cc, ch, HOLD.cab, false); cScr.forEach(s => s.turn(0)); } });
  const go = wc.enter; wc.enter = () => { go(); g.notes(tag('من الباب', v3(-9, -1, 3), 'org')); };
  const tight = { name: 'شدّ الأطراف', enter() { reset(4); lid.visible = false; cScr.forEach(s => s.turn(0)); const B = tighten(g, w, '', 'ثم أطراف الكونتاكتور الثلاثة.', cScr, () => [K[0], -7, 9, 10.5]); tighten(g, w, '', 'أطراف الضاغطين أولًا. لا تترك نحاسًا مكشوفًا خارج الطرف.', dScr, () => [-26.5, -13.6, 11.5, 11], () => B.enter()).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(4); w.view(...WV); const cap = i => () => dz.localToWorld(v3(BX[i], BY, 3.9)), finger = (i, k) => { heads[i].cap.position.z = k ? -0.3 : -0.55; g.sound('contact'); }, coil = f => { const on = live({}); if (on === !!st.km) { f?.(); return; } st.km = on; g.hum(on); w.anim(0.12, k => km.pull(on ? k : 1 - k), () => { g.sound('clack'); g.notes(km.note(on)); live({}); f?.(); }); };
    const press = (i, label, say, up, then) => once(`p${i}`, label, cap(i), () => { finger(i, 1); live(i ? { start: 1 } : { stop: 1 }); w.wait(0.1, () => coil(() => g.say(say, ['ارفع إصبعك', () => { finger(i, 0); live(i ? { start: 0 } : { stop: 0 }); coil(() => then(up)); }]))); });
    g.notes(km.note(0)); g.say('السلك يضيء حين تصله الكهرباء. ارفع القاطع.'); once('breaker', 'مقبض القاطع', lev, () => { g.sound('breaker'); cb.set(true); live({ b: 1 }); g.say('لم يعمل شيء، وهذا صحيح. الكهرباء تنتظر عند التشغيل وعند الطرف 13. أغلق الباب.', ['أغلق الباب', () => { w.view(-12, -7, 34, 24, false, 3); g.say('…'); swing(Math.PI, () => { g.sound('snap'); glass(0.22); w.view(...CL); g.say('جعلنا الباب شفافًا لترى ما خلفه. اضغط التشغيل.'); press(1, 'زر التشغيل', 'طقّ الكونتاكتور، وغاص زره البرتقالي. إصبعك ما زال على الزر.', 'بقي يعمل بعد رفع إصبعك! الكهرباء تمر الآن من ⁦13-14⁩، لا من الزر.', q => g.say(q, ['التالي', stop])); }); }]); });
    const stop = () => { g.say('الآن اضغط الإيقاف.'); press(0, 'زر الإيقاف', 'انقطع الأصفر 2 والبنفسجي 3 معًا، وسقط الكونتاكتور.', 'لم يعد إلى العمل: 13-14 مفتوح، والتشغيل مفتوح. لا بد من ضغطة جديدة.', q => g.say(q, ['التالي', power])); };
    const power = () => { g.say('اختبار انقطاع الكهرباء: شغّله أولًا.'); press(1, 'زر التشغيل', 'يعمل.', '', () => g.say('يعمل وحده. والآن…', ['اقطع كهرباء المبنى', () => { live({ b: 0 }); w.dimTo(0.5); coil(() => g.say('انقطعت الكهرباء، فسقط الكونتاكتور.', ['أعد الكهرباء', () => { live({ b: 1 }); w.dimTo(0); coil(() => { g.sound('ok'); g.say('عادت الكهرباء والمحرك واقف. لا يعود وحده فجأة على من يعمل قربه. هذه فائدة كبيرة للتثبيت الذاتي على المفتاح العادي.', ['التالي', cut]); }); }])); }])); };
    const cut = () => g.say('آخر تجربة: ماذا لو انفك السلك 2 من الطرف 13؟', ['جرّب', () => { cc[1].show(false); live({ cut: 1 }); g.say('انفك السلك. اضغط التشغيل.'); press(1, 'زر التشغيل', 'يعمل ما دام إصبعك على الزر.', 'توقف لحظة رفع إصبعك: لا يوجد طريق ثانٍ. إن رأيت هذا العطل، فافحص ⁦13-14⁩ وسلكيه أولًا.', q => g.say(q, ['أعد السلك', () => { live({ cut: 0 }); fix(cc, ch, HOLD.cab, true); g.sound('connect'); w.wait(0.6, () => g.win({ title: 'الإيقاف والتشغيل جاهزان', text: 'القاطع، ثم الإيقاف NC، ثم التشغيل NO، ثم A1، ومعه ⁦13-14⁩ للتثبيت الذاتي. هذه الدائرة أساس تشغيل أغلب المحركات. المرحلة القادمة: لمبات البيان على الباب.' })); }])); }]);
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); w.tick = null; f(); }; return s; };
  return [undo, open, draw, mount, wd, wc, tight, run].map(s => s === wc ? s : plain(s));
}
export const CONTROL = { cbreaker: { holes: [], build: cbGame }, contactor: { holes: [], build: kGame }, startstop: { holes: [], build: pGame } };
