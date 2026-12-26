// قسم دوائر التحكم: لوحة واحدة تكبر مع المراحل. المرحلة 1: القاطع. الأحكام في rules.js.
import { M, T, cord, group, mark, orb, rod, screw, slab, v3, words } from './scene.js';
import { ctlCbVerdict } from './rules.js';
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
/** مجرى أسلاك بأسنان على جانبيه، وله غطاء منفصل. */
export function duct(y, w = 20, h = 3) {
  const mt = grey(), g = group(slab(w, h, 0.12, 0.03, mt, [0, 0, 0], [], 0.02)), n = Math.floor(w / 0.8), I = new T.InstancedMesh(new T.BoxGeometry(0.5, 0.12, 2.1), mt, n * 2), o = new T.Object3D();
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
export function cabinet(S) {
  const box = std(0xc4c8c9, { roughness: 0.5 }), RY = [6, -7, -19], DY = [13, -1, -13, -25], paint = std(0xd3dbe0, { roughness: 0.45 });
  S.add(slab(27, 46, 0.3, 0.3, box, [0, -6, 0]), slab(22.6, 42, 0.2, 0.1, paint, [0, -6, 0.2]), ...[-13.3, 13.3].map(x => slab(0.5, 46, 5, 0.1, box, [x, -6, 0])), ...[17, -29].map(y => slab(27, 0.5, 5, 0.1, box, [0, y, 0])), ...RY.map(y => rail(y)), ...DY.map(y => duct(y)));
  const door = group(slab(26, 46, 0.5, 0.3, box, [-13, 0, 0]), slab(24, 44, 0.05, 0.2, std(0xb4b9bb), [-13, 0, 0.5], [], 0.01)); door.position.set(-13.4, -6, 5); door.rotation.y = 1.25; S.add(door);
  for (const x of [-6, -2, 2, 6]) S.add(rod(0.9, 0.6, M.dark(), [x, -29.2, 2.4], 'y'), rod(0.6, 0.7, M.steel(), [x, -29.4, 2.4], 'y'));
  return { RY, DY, door };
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
  const S = w.S, C = cabinet(S), CB = [-3, C.RY[0], 0.75], cb = breaker('C6'), Q1 = breaker3('C16'), IN = inside(S, 60), pr = probe(); Q1.position.set(-6.7, C.RY[0], 0.75); S.add(cb, Q1, pr);
  // المصدر: ثلاثة أطوار تدخل أعلى القاطع الثلاثي، ومن L3 يخرج الكبري إلى قاطع التحكم
  for (const x of [-8.1, -6.7, -5.3]) S.add(tube([[x, 12.6, 1.2], [x, 11.6, 1.5], [x, 10.4, 1.8], [x, 9.1, 1.8]], 0.2, std(0x23262c, { roughness: 0.45 }))); w.probe = pr;
  g.room = { live() {}, view() {} };
  // روزتات المحايد بجانب القاطع، ومشط نحاسي يجمعها في نقطة واحدة
  const terms = [1.9, 2.95, 4].map(x => { const q = terminal(0x2a62c8, 'N'); q.position.set(x, C.RY[0], 0.75); S.add(q); return q; }); S.add(slab(0.5, 3.4, 1.6, 0.08, grey(), [4.95, C.RY[0], 0.9]), slab(2.7, 0.22, 0.12, 0.03, M.brass(), [2.95, C.RY[0] - 0.55, 2.95], [], 0.02));
  const red = std(0xc62f2b, { roughness: 0.4 }), END = v3(0.3, 3, 2.2), stub = tube([[0.3, 2.7, 2.2], [0.3, 1.4, 1.8], [0.2, 0, 1.4], [-0.5, -0.9, 1.2], [-1.6, -0.9, 1.2], [-2.9, -0.4, 1.3], [-3, 0.6, 1.5]], 0.13, red); S.add(stub, rod(0.09, 0.5, M.steel(), [0.3, 2.95, 2.2], 'y'), rod(0.19, 0.3, std(0xc62f2b), [0.3, 2.65, 2.2], 'y'));
  const T1 = v3(-3, C.RY[0] + 3.25, 1.8), T2 = v3(-3, C.RY[0] - 3.25, 1.8), mk = (id, k, hue, root, home, lead, free, name) => Object.assign(cord(S, { root, home, hue, lead, free, r: 0.15 }), { id, k, name });
  const cords = [mk('L', 'P', 'B', [-5.08, 9.15, 1.9], [-3.9, 10.9, 3.6], [0.1, 1, 0.35], [0.5, -0.8, 0.1], 'كبري الطور L3'), mk('CT', 'C', 'R', [-3, 0.6, 1.5], [-5.6, 1.5, 3.4], [0, 1, 0.3], [-0.2, 1, 0.1], 'الأحمر الذاهب إلى التحكم'), mk('N', 'N', 'N', [1.9, 11.6, 1.5], [3.9, 10.7, 3.2], [0, -1, 0.3], [-0.2, -1, 0.1], 'الأزرق القادم من المصدر')];
  const holes = [{ id: 'T1', tag: '1', label: 'الطرف 1 أعلى القاطع', dir: DN, at: () => T1.clone() }, { id: 'T2', tag: '2', label: 'الطرف 2 أسفل القاطع', dir: UP, at: () => T2.clone() }, { id: 'NT', tag: 'N', label: 'روزتة المحايد', dir: DN, at: () => v3(1.9, C.RY[0] + 2.25, 1.8) }], OK = { L: 'T1', CT: 'T2', N: 'NT' };
  g.why = { 'L>T1': 'التحكم يحتاج طورًا واحدًا، فنأخذه بكبري قصير من أحد الأطوار الثلاثة، ويدخل من أعلى القاطع. هكذا يعرف كل فني يفتح اللوحة أن الأعلى حي دائمًا، والأسفل يموت عند الفصل.', 'C>T2': 'الخارج من أسفل القاطع هو كهرباء محمية. كل ما بعدها من ضواغط وكونتاكتور يأخذ منها.', 'N>NT': 'المحايد لا يمر بهذا القاطع الأحادي. يُثبَّت على الروزتات الزرقاء بجانبه، وهي موصولة ببعضها، ومنها تأخذ كل الملفات واللمبات محايدها.' };
  g.home = [-1.1, 6.2, 17, 13.4]; const FULL = [0, -6, 27, 47], lids = C.DY.map(y => { const o = group(slab(20, 3.1, 0.14, 0.05, grey(), [0, 0, 0], [], 0.03)); o.position.set(0, y, 2.6); S.add(o); return o; });
  const reset = (n, on = false) => { w.lights(1); w.dimTo(0); w.tick = null; pr.visible = false; cb.visible = n > 0; cb.position.set(...CB); cb.rotation.x = 0; cb.set(on); red.emissive.set(0); red.emissiveIntensity = 0; lids.forEach(l => { l.visible = n > 2; }); cords.forEach(c => { c.at = n > 1 ? OK[c.id] : ''; c.show(n > 1); if (n > 1) { const h = holes.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); c.draw(1); } }); [...cb.screws, ...terms.flatMap(t => t.screws)].forEach(s => s.turn(1)); };
  g.reset = () => { reset(1); [...cb.screws, terms[0].screws[0]].forEach(s => s.turn(0)); };
  const tag = (t, x, y, k, z = 3) => [t, () => v3(x, y, z), k], drop = f => { g.sound('breaker'); cb.set(false); f?.(); };

  const intro = { name: 'اللوحة', enter() {
    reset(0); lids.forEach(l => { l.visible = false; }); w.view(...FULL, g.first);
    const P = [['لوحة التحكم', 'هذه اللوحة سترافقك في كل مراحل القسم. في كل مرحلة تضيف إليها قطعة وتوصّلها، حتى تشغّل محركات كاملة. القدرة والتحكم معًا في اللوحة نفسها.', FULL], ['السكة', 'سكة معدنية عرضها 35 مم. كل القطع تُعلَّق عليها بلا براغٍ: القاطع والكونتاكتور والريليه والمؤقت.', [0, 6, 15, 8]], ['المجرى', 'قناة بلاستيكية تمشي فيها الأسلاك، وتخرج من بين أسنانها عند القطعة المطلوبة. ولها غطاء.', [0, -1, 13, 8]], ['القاطع الثلاثي', 'المصدر ثلاثة أطوار، تدخل أعلاه عند L1 وL2 وL3. هذا قاطع دائرة القدرة: سيغذي المحرك لاحقًا. ومن أحد أطواره نأخذ كبري إلى قاطع التحكم.', [-5.6, 7, 11, 10]], ['روزتات المحايد', 'الأطراف الزرقاء بجانب القاطع كلها للمحايد N، يصل بينها مشط معدني. دائرة التحكم هنا طور ومحايد فقط. أما هيكل اللوحة المعدني فله تأريضه المستقل.', [2.4, 6, 9, 9]]];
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
  }, { name: 'التوصيل' }); const go = wire.enter; wire.enter = () => { go(); g.notes(tag('المصدر: 3 أطوار', -4.4, 13, 'src'), tag('إلى دائرة التحكم', 1.4, 2.6, 'org')); };
  const tight = tighten(g, w, 'شدّ الأطراف', 'اسحب كل سلك برفق للتأكد، ثم شدّ برغيه.', [...cb.screws, terms[0].screws[0]], () => [0.8, 6.2, 12.5, 10]), tgo = tight.enter; tight.enter = () => { reset(2); tgo(); };
  const shut = { name: 'غطاء المجرى', enter() { reset(2); cover(g, w, '', 'الأسلاك مرتبة داخل المجرى. اسحب غطاءه وأغلقه.', lids[1], [1.5, -6.5, 5], [0, C.DY[1], 2.6], () => [0, -0.6, 17, 15]).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(3); w.view(-2.4, 6, 14, 11.5); const once = (id, label, at, tap) => g.targets([{ id, label, at, tap() { g.targets([]); tap(); } }]), lev = () => v3(-3, 6, 4.2), read = (p, v, t, f) => { pr.visible = true; w.anim(0.6, k => pr.position.copy(p).add(v3(1.5 * (1 - k), -0.3 - 2 * (1 - k), 0.5 + 2 * (1 - k))), () => { g.sound('beep'); g.meter(`${v} V`, v ? 'يوجد جهد' : 'لا يوجد جهد', !!v); g.say(t, ['التالي', () => { pr.visible = false; g.meter(); f(); }]); }); };
    const top = v3(-3, 8.35, 2.9), bot = v3(-3, 3.65, 2.9), x1 = END.clone().add(v3(0, 0.1, 0.1));
    g.say('وصل المصدر، والقاطعان مفصولان. قِس الطرف العلوي أولًا.'); once('m1', 'الطرف العلوي', () => top, () => read(top, 230, 'العلوي حي مع أن القاطعين مفصولان! الكبري مأخوذ من أعلى الثلاثي، أي قبل القاطعين. فإيقاف الثلاثي لا يفصل التحكم، ولا بد من فصل المصدر نفسه قبل لمس الكبري.', () => { g.say('والآن الطرف السفلي.'); once('m2', 'الطرف السفلي', () => bot, () => read(bot, 0, 'السفلي ميت، ومثله كل دائرة التحكم. هذا ما نريده قبل العمل عليها.', () => { g.say('ارفع القاطع.'); once('breaker', 'مقبض القاطع', lev, () => { g.sound('breaker'); cb.set(true); g.say('قِس نهاية السلك الأحمر، حيث ستبدأ دائرة التحكم.'); w.wait(0.4, () => once('m3', 'نهاية السلك الأحمر', () => x1, () => read(x1, 230, 'وصلت الكهرباء المحمية. هذا السلك سيذهب في المراحل القادمة إلى ضاغط الإيقاف، ثم التشغيل، ثم ملف الكونتاكتور.', fault))); }); })); }));
    const link = tube([[0.3, 3.1, 2.3], [0.7, 2.7, 3], [1.5, 2.8, 3], [1.9, 3.8, 2.3]], 0.12, std(0x23262c)); S.add(link); link.visible = false; const go2 = () => { const f = () => { g.sound('breaker'); cb.set(true); w.wait(0.25, () => { if (link.visible) { g.sound('bang'); g.flash(); w.spark(v3(1.1, 2.8, 3.1), 'bang'); drop(() => g.say('فصل مرة أخرى في لحظته، ومع كل محاولة شرارة جديدة تتلف التلامس والسلك. ما الذي يجب فعله؟', ['أبحث عن السبب', find])); } else { g.sound('ok'); w.wait(0.7, () => g.win({ title: 'قاطع التحكم جاهز', text: 'المصدر على الأطوار الثلاثة، والكبري من أحدها إلى قاطع التحكم، والمصدر من فوق، والمحمي من تحت، والقاطع مناسب للسلك. المرحلة القادمة: الكونتاكتور، يُعلَّق على السكة الثانية ويأخذ ملفه كهرباءه من هذا القاطع.' })); } }); }; f(); };
    const find = () => { g.say('سلك أسود عارٍ يصل الأحمر بالمحايد. القاطع مفصول، فأزله بأمان.'); once('link', 'السلك العاري', () => v3(1.1, 2.8, 3.1), () => { g.sound('pick'); w.anim(0.4, k => { link.position.set(0, -3 * k, 2 * k); }, () => { link.visible = false; g.say('زال السبب. الآن ارفع القاطع.'); once('breaker', 'مقبض القاطع', lev, go2); }); }); };
    const fault = () => { g.say('بقي اختبار أخير: ماذا لو لمس سلك عارٍ الأحمر والمحايد معًا؟', ['جرّب القصر', () => { link.position.set(0, 0, 0); link.visible = true; g.say('…'); w.wait(0.4, () => { g.sound('bang'); g.flash(); w.spark(v3(1.1, 2.8, 3.1), 'bang'); drop(); w.wait(1.1, () => g.say('فصل القاطع وحده فورًا، ونزل مقبضه. ماذا تفعل الآن؟', ['أبحث عن السبب', find], ['أرفعه فورًا', go2])); }); }]); };
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); w.tick = null; f(); }; return s; };
  return [intro, open, pick, mount, wire, tight, shut, run].map(s => s === wire ? s : plain(s));
}
export const CONTROL = { cbreaker: { holes: [], build: cbGame } };
