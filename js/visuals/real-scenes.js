// مشاهد من الواقع لدروس «من الصفر». كل مشهد: مجموعة مجسمات، وأزرار، وأسماء معلّقة على القطع، ودالة تغيّر الحالة.
import { T, ball, box, cyl, flat, glass, m, many, mat, one, torus, tube, wire } from '../lab/models3d/kit.js';

const V = p => new T.Vector3(...p);
const put = (o, p, r) => { o.position.set(...p); if (r) o.rotation.set(...r); return o; };
/** سلك مستقيم المقاطع بين نقاط. */
function run(pts, r, mt) {
  const g = new T.Group(), M = typeof mt === 'string' ? m(mt) : mt;
  pts.forEach((p, i) => { const a = V(p), s = new T.Mesh(new T.SphereGeometry(r, 12, 8), M); s.position.copy(a); g.add(s); if (!i) return; const b = V(pts[i - 1]), d = a.clone().sub(b), c = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 14), M); c.position.copy(b).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); g.add(c); });
  return g;
}
const along = (pts, t) => { const L = pts.slice(1).map((p, i) => V(p).distanceTo(V(pts[i]))), all = L.reduce((a, b) => a + b, 0); let d = ((t % 1) + 1) % 1 * all; for (let i = 0; i < L.length; i++) { if (d <= L[i]) return V(pts[i]).lerp(V(pts[i + 1]), d / L[i]); d -= L[i]; } return V(pts.at(-1)); };
/** الأرضي: أخضر عليه حلقات صفراء. */
const earth = (pts, r) => { const g = run(pts, r, 'green'), len = pts.slice(1).reduce((s, p, i) => s + V(p).distanceTo(V(pts[i])), 0), n = Math.round(len / 0.32), Y = mat(0xffd43b); for (let i = 0; i < n; i++) { const a = along(pts, (i + 0.3) / n), b = along(pts, (i + 0.32) / n), c = new T.Mesh(new T.CylinderGeometry(r * 1.12, r * 1.12, 0.13, 12), Y); c.position.copy(a); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()); g.add(c); } return g; };
/** كرات تمشي مع السلك وتمثل حركة الكهرباء. */
function flow(pts, n, r, color = 0xffa22e) {
  const g = new T.Group(), M = new T.MeshBasicMaterial({ color, depthTest: false, transparent: true }); g.renderOrder = 5; let at = 0;
  for (let i = 0; i < n; i++) { const b = new T.Mesh(new T.SphereGeometry(r, 10, 8), M); b.renderOrder = 5; g.add(b); }
  g.step = d => { at += d; g.children.forEach((b, i) => b.position.copy(along(pts, at + i / n))); }; g.step(0); return g;
}
const fade = (g, op) => g.traverse(o => { if (!o.isMesh) return; const M = o.material; M.userData.o0 ??= [M.opacity, M.transparent, M.depthWrite]; const [a, t, d] = M.userData.o0; M.opacity = a * op; M.transparent = op < 1 || t; M.depthWrite = op < 1 ? false : d; M.needsUpdate = true; });
const glow = (M, k, c = 0xffc030) => { M.emissive.set(c); M.emissiveIntensity = k; };

/** لمبة فتيل قاعدتها عند الأصل ورأسها إلى أعلى. */
function bulb(s = 1) {
  const G = glass(0xfff3d0, 0.35), F = m('orange'), g = one(cyl(0.3, 0.5, 'steel', [0, 0.25, 0]), torus(0.31, 0.03, 'iron', [0, 0.15, 0]), torus(0.31, 0.03, 'iron', [0, 0.3, 0]), cyl(0.3, 0.35, G, [0, 0.66, 0], 'y', 0.5), ball(0.62, G, [0, 1.2, 0]), wire([[-0.1, 0.5, 0], [-0.2, 1.1, 0], [-0.1, 1.25, 0], [0, 1.1, 0], [0.1, 1.25, 0], [0.2, 1.1, 0], [0.1, 0.5, 0]], 0.022, F));
  const halo = ball(0.95, new T.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: 0, depthWrite: false }), [0, 1.2, 0]); g.add(halo); g.scale.setScalar(s);
  g.light = k => { glow(G, k * 0.9); G.opacity = 0.35 + 0.4 * Math.min(1, k); glow(F, k * 2); halo.material.opacity = 0.22 * Math.min(1.5, k); }; g.light(0); return g;
}
/** بطارية قلم ممددة على محور س، طرفها الموجب يمينًا. */
const cell = () => one(cyl(0.36, 2.0, 'ink', [-0.25, 0, 0], 'x'), cyl(0.365, 0.62, 'orange', [1.02, 0, 0], 'x'), cyl(0.36, 0.04, 'steel', [1.35, 0, 0], 'x'), cyl(0.13, 0.14, 'steel', [1.43, 0, 0], 'x'), cyl(0.3, 0.05, 'steel', [-1.27, 0, 0], 'x'));

const ON = ['on', 'المفتاح', [['', 'أطفئ'], ['1', 'شغّل']]];
/** مواد الفجوة: الاسم، وهل توصل، والجملة. */
const GAP = { open: ['لا شيء', 0, 'الهواء عازل: الطريق مقطوع عند الفجوة.'], copper: ['نحاس', 1, 'النحاس موصل ممتاز، فاكتمل الطريق وأضاءت اللمبة.'], spoon: ['ملعقة معدن', 1, 'الملعقة معدن، والمعادن موصلة. لذلك لا تقرّب معدنًا من المقبس أبدًا.'], wood: ['خشب جاف', 0, 'الخشب الجاف عازل. إذا ابتل صار يمرر شيئًا من التيار.'], plastic: ['بلاستيك', 0, 'البلاستيك عازل، ولذلك تُغلّف به الأسلاك.'] };
const SRC = { none: 'الطريق كامل، لكن لا شيء يدفع، فلا تيار.', batt: 'البطارية تدفع دفعًا صغيرًا: 1.5V. فالضوء ضعيف.', wall: 'المقبس يدفع بقوة كبيرة: 230V. لمبته غير لمبة البطارية. والسلكان في الواقع داخل كابل واحد مغلف، ولا تلمسهما.' };
/** مشهدان في مجسم واحد: الدائرة، ومعها القطعة من قرب. s.in يختار بينهما. */
function pair(A, B, label, opts) {
  const g = new T.Group(), sub = s => ({ in: s.in === '2' ? '1' : '' }); g.add(A.g, B.g);
  const o = { pair: true, g, view: A.view, c: A.c, R: A.R, ctl: [...A.ctl, ['in', label, opts]], init: { ...A.init, in: '' }, views: s => (s.in ? B : A).view,
    set(s) { const X = s.in ? B : A; A.g.visible = !s.in; B.g.visible = !!s.in; o.c = X.c; o.R = X.R; A.set(s); B.set(sub(s)); }, tick: dt => (A.g.visible ? A : B).tick(dt), labels: s => s.in ? B.labels(sub(s)) : A.labels(s), say: s => s.in ? B.say(sub(s)) : A.say(s) };
  return o;
}
/** دائرة حقيقية على طاولة. kind: sw بمفتاح، volts بمصدر يُضبط جهده ومقاومة تُختار، gap بفجوة توضع فيها مادة، src بمصدر يتغير. */
function table(kind) {
  const g = new T.Group(), lamp = put(bulb(0.95), [2.3, 0.42, -0.9]), two = kind === 'volts', y = 0.2;
  g.add(box(8, 0.22, 5, mat(0xc89b66), [0, -0.12, 0]), ...many(4, i => box(8, 0.012, 0.02, 'brown', [0, 0, -1.8 + i * 1.2])));
  const c1 = put(cell(), [-1.6, 0.5, 1.2]), knob = one(cyl(0.2, 0.14, 'ink', [0, 0, 0], 'z'), box(0.05, 0.18, 0.04, 'orange', [0, 0.1, 0.08])); knob.position.set(-0.55, 0.72, 1.98);
  if (two) g.add(box(3, 1.3, 1.5, 'grey', [-1.5, 0.66, 1.2]), box(1.35, 0.6, 0.04, 'ink', [-1.95, 0.78, 1.97]), box(1.15, 0.42, 0.04, 'green', [-1.95, 0.78, 1.98]), knob); else g.add(c1);
  const gap = kind === 'gap', src = kind === 'src', H = [-1.42, 0.36, -1.5], MAT = gap ? { copper: cyl(0.09, 1.5, 'copper', H, 'x'), spoon: one(cyl(0.05, 1.2, 'steel', [-1.62, 0.38, -1.5], 'x'), ball(0.24, 'steel', [-0.9, 0.36, -1.5])), wood: box(1.5, 0.16, 0.24, 'brown', H), plastic: box(1.5, 0.14, 0.3, 'red', H) } : {}; if (gap) { MAT.spoon.children[1].scale.set(1.3, 0.35, 0.8); g.add(...Object.values(MAT)); }
  const wallOut = src ? one(box(2.5, 2.5, 0.2, mat(0xe9dfcc), [-1.5, 1.25, 0.55]), box(1.5, 1.5, 0.1, 'white', [-1.5, 1.3, 0.7]), box(0.75, 0.75, 0.3, 'white', [-1.5, 1.3, 0.9]), run([[-1.5, 1, 1.02], [-1.5, 0.25, 1.5], [-3.05, 0.2, 1.2]], 0.075, 'ink'), run([[-1.4, 1, 1.02], [-1.4, 0.25, 1.5], [0.02, 0.2, 1.2]], 0.075, 'red')) : null; if (wallOut) g.add(wallOut);
  const xR = 0.02, hold = one(box(0.08, 0.7, 0.6, 'steel', [xR, 0.45, 1.2]), box(0.08, 0.7, 0.6, 'steel', [-3.05, 0.45, 1.2])); if (!two) hold.add(box(3, 0.2, 1, 'black', [-1.6, 0.1, 1.2])); g.add(hold);
  g.add(cyl(0.55, 0.3, 'black', [2.3, 0.16, -0.9]), cyl(0.38, 0.2, 'gold', [2.3, 0.38, -0.9]), lamp);
  // المفتاح السكيني على اليسار الخلفي
  const base = box(2, 0.14, 0.8, 'cream', [-1.4, 0.08, -1.5]), arm = new T.Group(); arm.add(box(1.5, 0.07, 0.2, 'copper', [0.72, 0, 0]), box(0.45, 0.16, 0.26, 'red', [1.35, 0.08, 0])); arm.position.set(-2.1, 0.36, -1.5);
  g.add(base, box(0.2, 0.36, 0.36, 'copper', [-2.1, 0.26, -1.5]), box(0.2, 0.2, 0.36, 'copper', [-0.75, 0.22, -1.5]), arm);
  if (gap) arm.visible = false;
  const pL = [[-3.05, y, 1.2], [-3.4, y, 0.6], [-3.4, y, -1.5], [-2.2, y, -1.5]], pM = [[-0.7, y, -1.5], [1.2, y, -1.5], [1.8, y, -1]], pR = [[2.8, y, -0.8], [3.4, y, -0.4], [3.4, y, 0.9], [xR, y, 1.2]];
  g.add(run(pL, 0.075, 'ink'), run(pM, 0.075, 'ink'));
  g.add(run(pR, 0.075, 'red'));
  // التيار الاصطلاحي يخرج من الموجب (اليمين) إلى اللمبة ثم المفتاح ثم السالب
  const path = [[xR, 0.5, 1.2], pR[2], pR[1], pR[0], [2.3, 0.3, -0.9], pM[2], pM[1], pM[0], [-2.1, 0.36, -1.5], pL[2], pL[1], [-3.05, 0.5, 1.2]], f = flow(path, 34, 0.085); g.add(f);
  let live = 0; const amp = s => s.v / s.r;
  return {
    g, view: [0.35, 0.72], c: [0, 0.3, 0], R: 4.5,
    ctl: two ? [['v', 'جهد المصدر', ['0', '3', '6', '9', '12'].map(v => [v, v + 'V'])], ['r', 'مقاومة اللمبة', [['12', 'كبيرة 12Ω'], ['6', 'متوسطة 6Ω'], ['3', 'صغيرة 3Ω']]]] : gap ? [['x', 'ضع في الفجوة', Object.entries(GAP).map(([k, [n]]) => [k, n])]] : src ? [['x', 'المصدر', [['none', 'بلا مصدر'], ['batt', 'بطارية'], ['wall', 'مقبس']]]] : [ON], init: gap ? { x: 'copper' } : src ? { x: 'batt' } : two ? { v: '6', r: '6' } : { on: '' },
    set(s) { live = two ? amp(s) : gap ? (GAP[s.x][1] ? 1.4 : 0) : src ? { none: 0, batt: 0.7, wall: 2 }[s.x] : s.on ? 1.4 : 0; const closed = two || gap || src || s.on; for (const k in MAT) MAT[k].visible = k === s.x; if (src) { c1.visible = s.x === 'batt'; hold.visible = s.x !== 'wall'; wallOut.visible = !hold.visible; } knob.rotation.z = 2.3 - s.v / 12 * 4.6; arm.rotation.z = closed ? 0 : 0.62; f.visible = live > 0; lamp.light(two ? live * 0.38 : live * 0.65); },
    tick: dt => { if (live) f.step(dt * 0.055 * live); return live > 0; },
    labels: s => [two ? [`المصدر ${s.v} V`, [-1.5, 1.6, 1.2]] : src && s.x === 'wall' ? ['المقبس', [-1.5, 2.7, 0.7]] : src && s.x === 'none' ? ['مكان المصدر', [-1.6, 0.75, 1.2]] : ['بطارية', [-1.6, 0.95, 1.2]], gap ? [`الفجوة: ${GAP[s.x][0]}`, [-1.4, 1.1, -1.5]] : ['مفتاح', [-1.4, 1.25, -1.5]], ['لمبة', [2.3, 2.6, -0.9]], [two ? `${+amp(s).toFixed(2)} A` : 'سلك', [3.4, 0.4, 0.4]]],
    say: s => gap ? GAP[s.x][2] : src ? SRC[s.x] : two ? (live ? `التيار = ${s.v} ÷ ${s.r} = ${+amp(s).toFixed(2)} أمبير. ${live < 0.6 ? 'تيار قليل، فالضوء خافت.' : live < 2 ? 'زد الجهد أو قلل المقاومة يقوَ الضوء.' : 'تيار كبير، فالضوء قوي.'}` : 'الجهد صفر: لا دفع، فلا تيار ولا ضوء.') : s.on ? 'اكتمل الطريق: من + إلى اللمبة، ثم المفتاح، ثم −.' : 'ذراع المفتاح مرفوعة: الطريق مقطوع عندها.',
  };
}
/** تكبير تخيلي: إلكترونات داخل سلك النحاس. */
function electrons() {
  const g = new T.Group(), skin = tube(1.5, 1.25, 4.2, 'navy', [-1.4, 0, 0], 'x'), cu = cyl(1.22, 7, glass(0xd98244, 0.3), [0, 0, 0], 'x'), rnd = i => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
  const es = many(46, i => { const a = rnd(i) * 6.28, r = Math.sqrt(rnd(i + 99)) * 0.95, o = ball(0.13, 'blue', [0, 0, 0]); glow(o.material, 0.5, 0x3a78d0); o.userData = { x: rnd(i + 50) * 6.6, y: r * Math.cos(a), z: r * Math.sin(a), p: i }; return o; });
  fade(skin, 0.28); g.add(cu, ...es, skin); let on = 0, t = 0;
  const step = dt => { t += dt; for (const o of es) { const u = o.userData; if (on) u.x = (u.x + dt * 0.8) % 6.6; o.position.set(u.x - 3.3, u.y + 0.05 * Math.sin(t * 5 + u.p), u.z + 0.05 * Math.cos(t * 6 + u.p * 2)); } return true; }; step(0);
  return { g, view: [0.45, 0.25], c: [0, 0, 0], R: 3.7, ctl: [['on', 'الإلكترونات', [['', 'بلا مصدر'], ['1', 'مع مصدر']]]], init: { on: '' }, set: s => { on = s.on ? 1 : 0; }, tick: step,
    labels: () => [['إلكترون', [1.6, 0.4, 0.8]], ['نحاس', [3.2, 1.3, 0]], ['غلاف بلاستيك', [-2.4, 1.65, 0]]],
    say: s => (s.on ? 'المصدر يدفعها فتمشي كلها في اتجاه واحد.' : 'بلا مصدر تهتز في مكانها ولا تتقدم.') + ' تكبير تخيلي: الإلكترونات الحقيقية أصغر بكثير من أن تُرى، وحركتها أبطأ.' };
}
function cable() {
  const g = new T.Group(), core = (mt, y, z, w) => { const c = w ? earth([[-1.2, y, z], [1.3, y, z]], 0.34) : cyl(0.34, 2.5, mt, [0.05, y, z], 'x'); return [c, ...many(7, i => { const a = i * 1.047, r = i ? 0.16 : 0; return cyl(0.078, 1.5, 'copper', [2, y + r * Math.cos(a), z + r * Math.sin(a)], 'x'); })]; };
  const sheath = cyl(1.05, 3, 'grey', [-2.6, 0, 0], 'x'); g.add(sheath, ...core('brown', 0.42, 0.1), ...core('blue', -0.28, 0.42), ...core('green', -0.26, -0.42, true));
  return { g, view: [0.55, 0.35], c: [-0.6, 0, 0], R: 3.7, ctl: [['in', 'الغلاف الخارجي', [['', 'كما هو'], ['1', 'شفاف']]]], init: { in: '' }, set: s => fade(sheath, s.in ? 0.18 : 1), tick: () => false,
    labels: () => [['غلاف خارجي', [-2.8, 1.25, 0]], ['عازل ملوّن', [0.2, 0.95, 0.1]], ['نحاس', [2.3, 0.85, 0.1]]], say: () => 'سلك جهاز كما تراه لو قُشر: النحاس يحمل الكهرباء، والبلاستيك يمنعها أن تخرج إليك.' };
}
function batteries() {
  const g = new T.Group(), shell = one(cyl(0.95, 3.9, 'ink', [0, -0.35, 0]), cyl(0.96, 1.1, 'orange', [0, 2.1, 0])), aa = one(tube(0.88, 0.6, 4.6, 'black', [0, 0.15, 0], 'y', -0.35, 3.84), tube(0.6, 0.54, 4.6, 'cream', [0, 0.15, 0], 'y', -0.1, 3.4), cyl(0.53, 4.4, glass(0x9fb2c8, 0.55), [0, 0.15, 0]), cyl(0.07, 3.6, 'gold', [0, -0.5, 0]));
  g.add(aa, shell, cyl(0.9, 0.08, 'steel', [0, 2.68, 0]), cyl(0.34, 0.3, 'steel', [0, 2.84, 0]), cyl(0.85, 0.12, 'steel', [0, -2.36, 0])); g.position.x = -1.6;
  const nine = put(one(box(2, 2.9, 1.2, 'navy', [0, 0, 0]), box(2.02, 0.8, 1.22, 'steel', [0, 1.1, 0]), cyl(0.24, 0.22, 'steel', [-0.5, 1.6, 0]), cyl(0.34, 0.2, 'steel', [0.5, 1.6, 0], 'y', 0.24)), [3.9, -0.9, 0]); g.add(nine);
  return { g, view: [0.4, 0.25], c: [0, 0.1, 0], R: 3.9, ctl: [['in', 'البطارية', [['', 'من الخارج'], ['1', 'من الداخل']]]], init: { in: '' }, set: s => fade(shell, s.in ? 0.12 : 1), tick: () => false,
    labels: s => s.in ? [['+', [-1.6, 3.35, 0]], ['−', [-1.6, -2.75, 0]], ['مسحوق أسود', [-2.5, 1.1, 0.3]], ['هلام الزنك', [-0.7, -0.6, 0.4]]] : [['+', [-1.6, 3.35, 0]], ['−', [-1.6, -2.75, 0]], ['بطارية 1.5V', [-1.6, 0, 1]], ['بطارية 9V', [2.3, -0.9, 0.7]]],
    say: s => s.in ? 'مادتان بينهما فاصل: مسحوق أسود (ثاني أكسيد المنغنيز) وهلام زنك. تفاعلهما هو ما يدفع الكهرباء. لا تفتح بطارية حقيقية، ففيها مادة كاوية.' : 'الطرف البارز في بطارية القلم هو +، والطرف المسطح هو −.' };
}
const PLATE = [[-1.7, -1.7], [1.7, -1.7], [1.7, 1.7], [-1.7, 1.7]];
const wall = (w, h, p, holes) => flat([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], 0.2, mat(0xe9dfcc), p, holes);
const LID = ['in', 'الغطاء', [['', 'كما تراه'], ['1', 'شفاف']]];
function wallSwitch() {
  const g = new T.Group(), front = one(wall(6.4, 5.6, [0, 0, -0.12], [[0, 0, 2.7, 2.7]]), flat(PLATE, 0.2, 'white', [0, 0, 0.1], [[0, 0, 1.24, 2.04]])), key = one(box(1.18, 1.98, 0.3, 'white', [0, 0, 0]), box(0.5, 0.05, 0.04, 'red', [0, 0.72, 0.16])); key.position.z = 0.22;
  const back = box(2.6, 2.6, 1.9, glass(0x8fa3bd, 0.16), [0, 0, -1.1]), arm = new T.Group(); arm.add(box(0.42, 1.7, 0.09, 'copper', [0, 0.85, 0]), cyl(0.13, 0.12, 'gold', [0, 1.6, -0.08], 'z')); arm.position.set(0, -0.8, -0.65);
  g.add(back, box(0.7, 0.35, 0.5, 'gold', [0, -0.95, -0.75]), box(0.7, 0.35, 0.5, 'gold', [0, 0.85, -1.4]), cyl(0.13, 0.12, 'gold', [0, 0.8, -1.12], 'z'), arm);
  const a = [[-0.9, -2.75, -1.3], [-0.9, -1.4, -1.3], [0, -0.95, -0.9]], b = [[0, 0.85, -1.5], [0.9, 1.3, -1.5], [0.9, 2.75, -1.5]];
  g.add(run(a, 0.11, 'brown'), run(b, 0.11, 'brown'), front, key); const f = flow([...a, [0, 0.8, -1.05], ...b], 26, 0.09); g.add(f); let on;
  return { g, view: [0.5, 0.2], c: [0, 0, -0.4], R: 3.3, ctl: [ON, LID], init: { on: '', in: '' }, views: s => s.in ? [1.12, 0.16] : [0.5, 0.2],
    set(s) { on = !!s.on; key.rotation.x = on ? 0.12 : -0.12; arm.rotation.x = on ? -0.24 : 0; f.visible = on && !!s.in; fade(front, s.in ? 0.14 : 1); fade(key, s.in ? 0.25 : 1); }, tick: dt => { if (on) f.step(dt * 0.07); return f.visible; },
    labels: s => s.in ? [['ذراع متحركة', [0, 0, 1.1]], ['نقطة التلامس', [0, 0.8, -2.7]], ['سلك قادم', [-0.9, -2, 0]], ['إلى اللمبة', [0.9, 2.2, -2.7]]] : [['زر المفتاح', [0, 0, 0.5]], ['الجدار', [-2.5, 2.1, 0]]],
    say: s => s.in ? (on ? 'الذراع لامست نقطة التلامس، فاكتمل الطريق إلى اللمبة.' : 'بين الذراع ونقطة التلامس فراغ، فالطريق مقطوع. السلك القادم ما زالت فيه 230V.') : 'هذا ما تراه في غرفتك. اجعل الغطاء شفافًا لترى ما يحدث خلفه.' };
}
const HOLE = [[0, 0.72, 0.34, 0.66], [-0.62, -0.5, 0.62, 0.3], [0.62, -0.5, 0.62, 0.3]];
function plug() { const g = one(box(2.3, 2.3, 0.75, 'white', [0, 0, 0.45]), cyl(0.2, 0.7, 'white', [0, -1.4, 0.45]), box(0.26, 0.56, 1.25, 'gold', [0, 0.72, -0.5]), box(0.5, 0.2, 0.95, 'gold', [-0.62, -0.5, -0.38]), box(0.5, 0.2, 0.95, 'gold', [0.62, -0.5, -0.38])); g.add(wire([[0, -1.7, 0.45], [0, -2.5, 0.5], [0.4, -3.1, 1], [1.4, -3.4, 1.6]], 0.17, 'white')); return g; }
function wallSocket() {
  const g = new T.Group(), front = one(wall(6.8, 6, [0, 0, -0.12], [[0, 0, 2.7, 2.7]]), flat(PLATE, 0.2, 'white', [0, 0, 0.1], HOLE), cyl(0.13, 0.06, 'steel', [-1.45, 0, 0.22], 'z'), cyl(0.13, 0.06, 'steel', [1.45, 0, 0.22], 'z')), shut = one(box(0.8, 0.45, 0.04, 'red', [-0.62, -0.5, -0.06]), box(0.8, 0.45, 0.04, 'red', [0.62, -0.5, -0.06]));
  const p = plug(), wires = one(earth([[0, 0.72, -0.9], [0, 1.4, -1.4], [0, 2.95, -1.4]], 0.12), run([[-0.62, -0.5, -0.9], [-0.9, 0.4, -1.3], [-0.9, 2.95, -1.3]], 0.12, 'blue'), run([[0.62, -0.5, -0.9], [0.9, 0.4, -1.3], [0.9, 2.95, -1.3]], 0.12, 'brown'), box(0.5, 0.8, 0.7, 'gold', [0, 0.72, -0.6]), box(0.72, 0.45, 0.6, 'gold', [-0.62, -0.5, -0.6]), box(0.72, 0.45, 0.6, 'gold', [0.62, -0.5, -0.6])), dark = box(2.6, 2.6, 0.05, 'black', [0, 0, -1.9]);
  g.add(dark, wires, shut, front, p); let k = 1, to = 1;
  return { g, view: [0.45, 0.22], c: [0, -0.7, 0.3], R: 4.5, ctl: [['on', 'القابس', [['', 'مفصول'], ['1', 'موصول']]], LID], init: { on: '', in: '' }, views: s => s.in ? [0.85, 0.25] : [0.45, 0.22],
    set(s) { to = s.on ? 0 : 1; fade(front, s.in ? 0.14 : 1); fade(shut, s.in ? 0.6 : 1); }, tick: dt => { const d = to - k, h = Math.max(0, k * 2 - 1); k = Math.abs(d) < 0.01 ? to : k + d * Math.min(1, dt * 5); p.position.set(-0.7 * h, -2.7 * h, 0.22 + k * 2.4); shut.position.y = k < 0.36 ? -0.5 * Math.min(1, (0.36 - k) * 5) : 0; return k !== to; },
    labels: s => s.in ? [['أرضي: أخضر وأصفر', [0, 3.3, -1.4]], ['نيوترال: أزرق', [-2.8, 1.5, -1.3]], ['طور: بني', [2.1, 1.9, -1.3]]] : s.on ? [['القابس', [0, 0.3, 1.2]]] : [['أرضي', [0, 1.38, 0.25]], ['نيوترال', [-0.95, -1.05, 0.25]], ['طور', [0.95, -1.05, 0.25]], ['القابس', [-0.7, -2.6, 3.4]]],
    say: s => s.on ? 'دخل طرف الأرضي أولًا لأنه الأطول، فانفتح الحاجز عن فتحتي الطور والنيوترال.' : 'خلف فتحتي الطور والنيوترال حاجز أحمر في الرسم، يبقى مغلقًا حتى يدخل القابس. الهدف حماية الأطفال.' };
}
function loads() {
  const g = new T.Group(), B = put(bulb(2), [0, -1.8, 0]), blades = new T.Group(); blades.add(cyl(0.3, 0.4, 'navy', [0, 0, 0], 'z'), ...many(3, i => { const h = new T.Group(); h.add(put(box(0.75, 1.15, 0.06, 'blue', [0, 0.85, 0]), [0, 0.85, 0], [0, 0.45, 0])); h.rotation.z = i * 2.094; return h; })); blades.position.set(0, 0.8, 0.5);
  const F = one(cyl(1.1, 0.25, 'white', [0, -2.1, 0]), cyl(0.14, 2.2, 'grey', [0, -1, 0]), cyl(0.45, 0.8, 'white', [0, 0.8, -0.1], 'z'), ...[0.6, 1.1, 1.6].map(r => torus(r, 0.025, 'steel', [0, 0.8, 0.85], 'z')), torus(1.62, 0.06, 'steel', [0, 0.8, 0.45], 'z'), ...many(8, i => { const a = i * 0.785; return run([[0.3 * Math.cos(a), 0.8 + 0.3 * Math.sin(a), 0.88], [1.6 * Math.cos(a), 0.8 + 1.6 * Math.sin(a), 0.7]], 0.02, 'steel'); }), blades);
  const el = torus(0.75, 0.09, 'red', [0, -1.55, 0]); glow(el.material, 1.2, 0xff3010); const steam = many(7, () => ball(0.2, new T.MeshBasicMaterial({ color: 0xb9c6d8, transparent: true, opacity: 0.4, depthWrite: false }), [0, 0, 0]));
  const K = one(cyl(1.3, 0.3, 'black', [0, -2.1, 0]), cyl(0.95, 2.6, glass(0xbcd8f5, 0.3), [0, -0.6, 0], 'y', 1.2), cyl(1, 1.6, glass(0x58a6e8, 0.4), [0, -1, 0], 'y', 1.12), cyl(0.9, 0.16, 'black', [0, 0.78, 0]), wire([[1, 0.6, 0], [1.9, 0.5, 0], [2, -0.8, 0], [1.2, -1.5, 0]], 0.16, 'black'), box(0.7, 0.25, 0.4, 'steel', [-1.1, 0.5, 0]), el, ...steam); g.add(B, F, K); let t = 0, now;
  return { g, view: [0.35, 0.15], c: [0, 0.1, 0], R: 3.4, ctl: [['x', 'الجهاز', [['b', 'لمبة'], ['f', 'مروحة'], ['k', 'غلاية']]]], init: { x: 'f' }, set(s) { now = s.x; B.visible = now === 'b'; F.visible = now === 'f'; K.visible = now === 'k'; B.light(1); },
    tick(dt) { t += dt; if (now === 'f') blades.rotation.z -= dt * 7; if (now === 'k') steam.forEach((o, i) => { const k = (t * 0.4 + i / 7) % 1; o.position.set(-1.35 - k * 0.5 + 0.12 * Math.sin(t * 2 + i), 0.7 + k * 1.6, 0); o.scale.setScalar(0.5 + k); o.material.opacity = 0.4 * (1 - k); }); return now !== 'b'; },
    labels: s => ({ b: [['الفتيل', [0.3, 0.6, 0.3]], ['زجاج', [-1, 1.2, 0]]], f: [['ريش', [0.6, 1.5, 0.9]], ['محرك', [-0.5, 0.8, -0.5]]], k: [['ماء', [-0.6, -0.8, 0.9]], ['سلك يسخن', [0.5, -1.55, 0.9]]] })[s.x],
    say: s => ({ b: 'كهرباء تصير ضوءًا: فتيل رفيع يسخن حتى يتوهج.', f: 'كهرباء تصير حركة: محرك يدير الريش.', k: 'كهرباء تصير حرارة: قطعة تسخن في القاع فتغلي الماء.' })[s.x] };
}
function panel() {
  const g = new T.Group(), N = 6, lever = i => { const l = new T.Group(); l.add(box(0.34, 0.5, 0.3, i ? 'ink' : 'red', [0, 0.18, 0.12])); l.position.set(-2 + i * 0.8, 0, 0.62); return l; }, ls = many(N, lever);
  const door = put(box(6.2, 4.6, 0.1, glass(0xbcd0e8, 0.22), [3.1, 0, 0]), [3.1, 0, 0]), hinge = new T.Group(); hinge.add(door); hinge.position.set(-3.1, 0, 0.95); hinge.rotation.y = -1.9;
  g.add(box(6.4, 4.8, 0.2, 'white', [0, 0, -0.3]), ...[[0, 2.3, 6.4, 0.2], [0, -2.3, 6.4, 0.2]].map(([x, y, w, h]) => box(w, h, 1.1, 'white', [x, y, 0.25])), box(0.2, 4.8, 1.1, 'white', [-3.1, 0, 0.25]), box(0.2, 4.8, 1.1, 'white', [3.1, 0, 0.25]), ...many(N, i => one(box(0.74, 1.9, 0.7, i ? 'grey' : 'white', [-2 + i * 0.8, 0, 0.2]), box(0.4, 0.8, 0.02, 'dark', [-2 + i * 0.8, 0, 0.56]))), ...ls, ...many(N, i => run([[-2 + i * 0.8, -0.95, 0.2], [-2 + i * 0.8, -2.1, 0.1]], 0.08, 'brown')), run([[-2, 0.95, 0.2], [-2, 1.7, 0.1], [2, 1.7, 0.1]], 0.1, 'copper'), hinge);
  let bad = false, a = 0;
  return { g, view: [0.2, 0.15], c: [0, 0, 0.3], R: 4.1, ctl: [['x', 'الحالة', [['', 'كل شيء يعمل'], ['1', 'قصر في المطبخ']]]], init: { x: '' }, set: s => { bad = !!s.x; }, tick(dt) { const to = bad ? 1 : 0; a = Math.abs(to - a) < 0.02 ? to : a + (to - a) * Math.min(1, dt * 14); ls.forEach((l, i) => { const k = i === 3 ? a : 0; l.scale.y = 1 - 2 * k || 0.01; }); glow(ls[3].children[0].material, a, 0xff5a10); return a !== to; },
    labels: s => [['القاطع الرئيسي', [-2, 1.35, 0.6]], ['قاطع لكل دائرة', [1.2, -1.45, 0.6]], ...(s.x ? [['نزل وحده', [0.4, 0.95, 0.8]]] : [])], say: s => s.x ? 'فصل قاطع المطبخ وحده، وبقيت الغرف الأخرى تعمل.' : 'هذه لوحة البيت. كل ذراع مرفوعة تعني أن دائرتها موصولة.' };
}
/** غرفة كاملة بأسلاكها داخل الجدار. kind: lamp أو outlet. */
function room(kind) {
  const g = new T.Group(), isL = kind === 'lamp', W = mat(0xeadfca), back = box(10, 6, 0.16, W, [0, 0, 0]), ceil = box(10, 0.16, 4.5, mat(0xf4efe4), [0, 3.08, 2.17]), z = -0.18, r = 0.055;
  g.add(box(10, 0.16, 4.5, mat(0xb98f62), [0, -3.08, 2.17]), back); if (isL) g.add(ceil);
  g.add(one(box(1.5, 1.9, 0.25, 'white', [-3.6, 0.9, 0.15]), ...many(4, i => box(0.24, 0.5, 0.12, i ? 'dark' : 'red', [-4.05 + i * 0.3, 1.1, 0.32]))));
  let f, f2, bad, lamp, key, p, off, body, good, live = false;
  if (isL) {
    const sx = 2.9, sy = -0.5, top = 2.75, cz = 2.2, cy = 3.2; lamp = bulb(0.95); lamp.rotation.x = Math.PI; lamp.position.set(0.4, 2.1, cz); key = box(0.34, 0.6, 0.1, 'white', [sx, sy, 0.2]);
    const l1 = [[-3.6, 1.4, z], [-3.6, top, z], [sx - 0.12, top, z], [sx - 0.12, sy + 0.2, z]], l2 = [[sx + 0.12, sy + 0.2, z], [sx + 0.12, cy, z], [sx + 0.12, cy, cz], [0.52, cy, cz], [0.52, 2.2, cz]], n = [[-3.9, 1.4, z], [-3.9, cy, z], [-3.9, cy, cz], [0.28, cy, cz], [0.28, 2.2, cz]];
    good = one(run(l1, r, 'brown'), run(l2, r, 'brown'), run(n, r, 'blue')); bad = one(run(l1, r, 'blue'), run(l2, r, 'blue'), run(n, r, 'brown')); // الخطأ: السلكان نفساهما، لكن المفتاح في النيوترال
    g.add(good, bad, earth([[-3.3, 1.4, z], [-3.3, cy, z], [-3.3, cy, cz - 0.35], [0.4, cy, cz - 0.35], [0.4, 2.4, cz - 0.1]], r), box(0.9, 0.9, 0.1, 'white', [sx, sy, 0.12]), key, cyl(0.4, 0.12, 'white', [0.4, 2.95, cz]), cyl(0.06, 0.8, 'white', [0.4, 2.5, cz]), cyl(0.36, 0.4, 'steel', [0.4, 2.1, cz]), lamp);
    f = flow([...l1, ...l2, [0.4, 1.2, cz], ...[...n].reverse()], 70, 0.085);
  } else {
    const sx = 3.7, sy = -1.3, l = [[-3.4, 0.4, z], [-3.4, -2.2, z], [sx + 0.15, -2.2, z], [sx + 0.15, sy - 0.1, z]], n = [[-3.7, 0.4, z], [-3.7, -2.45, z], [sx - 0.15, -2.45, z], [sx - 0.15, sy - 0.1, z]];
    const cord = [[sx, sy - 0.2, 0.55], [sx, -2.4, 0.9], [1.9, -2.6, 1.7], [1.25, -1.24, 1.95], [0.4, -1.18, 2]];
    g.add(run(l, r, 'brown'), run(n, r, 'blue'), earth([[-4, 0.4, z], [-4, -2.7, z], [sx, -2.7, z], [sx, sy + 0.15, z]], r), box(1, 1, 0.1, 'white', [sx, sy, 0.12]), box(0.1, 0.2, 0.02, 'ink', [sx, sy + 0.2, 0.18]), box(0.2, 0.1, 0.02, 'ink', [sx - 0.18, sy - 0.15, 0.18]), box(0.2, 0.1, 0.02, 'ink', [sx + 0.18, sy - 0.15, 0.18]));
    p = one(box(0.66, 0.66, 0.3, 'white', [sx, sy, 0.36]), wire(cord, 0.06, 'white')); off = one(box(0.66, 0.3, 0.66, 'white', [2.5, -2.85, 1.7]), wire([[2.2, -2.85, 1.7], [1.7, -2.8, 1.8], [1.25, -1.24, 1.95], [0.4, -1.18, 2]], 0.06, 'white')); g.add(p, off);
    // طاولة وغلاية
    const kx = -0.3, kz = 2; lamp = torus(0.42, 0.06, 'red', [kx, -0.95, kz]); g.add(box(3, 0.14, 1.8, mat(0xa97848), [kx, -1.3, kz]), ...[[-1.35, -0.8], [1.35, -0.8], [-1.35, 0.8], [1.35, 0.8]].map(([a, b]) => box(0.14, 1.7, 0.14, 'brown', [kx + a, -2.2, kz + b])), cyl(0.75, 0.16, 'black', [kx, -1.14, kz]), body = cyl(0.5, 1.5, glass(0xc9d8ea, 0.45), [kx, -0.32, kz], 'y', 0.66), cyl(0.5, 0.1, 'black', [kx, 0.46, kz]), wire([[kx + 0.5, 0.35, kz], [kx + 1, 0.3, kz], [kx + 1, -0.5, kz], [kx + 0.62, -0.85, kz]], 0.08, 'black'), box(0.4, 0.15, 0.24, 'steel', [kx - 0.6, 0.3, kz]), lamp);
    f = flow([...l, ...cord, [kx, -0.95, kz], ...[...cord].reverse(), ...[...n].reverse()], 60, 0.085);
    f2 = flow([...l, ...cord, [kx, -0.95, kz], [kx + 0.5, 0.3, kz], ...[...cord].reverse(), [sx, -2.7, z], [-4, -2.7, z], [-4, 0.4, z]], 60, 0.1, 0xff3010); g.add(f2);
  }
  g.add(f);
  return { g, view: [-0.35, 0.16], c: [0, 0, 1.2], R: 5.4, ctl: [isL ? ['on', 'المفتاح', [['', 'أطفئ'], ['1', 'شغّل'], ['b', 'مكان خاطئ']]] : ['on', 'القابس', [['', 'مفصول'], ['1', 'موصول'], ['f', 'عطل في الجهاز']]], ['in', 'الجدار', [['', 'كما تراه'], ['1', 'شفاف']]]], init: { on: '', in: '1', trip: '' },
    set(s) { live = s.on === '1'; const hit = s.on === 'f'; fade(back, s.in ? 0.22 : 1); if (isL) { fade(ceil, s.in ? 0.2 : 1); lamp.light(live ? 1 : 0); bad.visible = s.on === 'b'; good.visible = !bad.visible; key.rotation.x = live ? 0.15 : -0.15; } else { p.visible = !!s.on; off.visible = !s.on; glow(body.material, hit && !s.trip ? 0.9 : 0, 0xff3010); f2.visible = hit && !s.trip && !!s.in; glow(lamp.material, live ? 1.4 : 0, 0xff3010); } f.visible = live && !!s.in; }, tick: dt => { if (f.visible) f.step(dt * 0.035); if (f2?.visible) f2.step(dt * 0.12); return f.visible || !!f2?.visible; },
    labels: s => [...(!s.in ? [['لوحة البيت', [-3.6, 2.1, 0.4]]] : isL ? [['القاطع', [-3.7, 1.1, 0.4]]] : [['القاطع', [-3.3, 1.95, 0.4]], ['قاطع التسرب', [-4, 0.3, 0.4]]]), ...(isL ? [['المفتاح', [2.9, -1.2, 0.3]], ['اللمبة', [0.4, 0.45, 2.2]], ...(s.in ? [[s.on === 'b' ? 'نيوترال' : 'طور', [-1.4, 2.6, 0]], [s.on === 'b' ? 'طور' : 'نيوترال', [-1.9, 3.3, 2.2]], ['إلى اللمبة', [3, 1.5, 0]], ['أرضي', [-3.3, 3.3, 0.6]]] : [])] : [['المقبس', [3.7, -0.5, 0.3]], ['غلاية', [-0.3, 0.85, 2]], ['القابس', s.on ? [3.7, -2, 0.5] : [2.5, -2.5, 1.7]], ...(s.in ? [['طور', [-2.9, -1.7, 0]], ['نيوترال', [-1.7, -2.3, 0]], ['أرضي', [-2.9, -2.9, 0]]] : [])])],
    say: s => s.on === 'b' ? 'خطأ! المفتاح في سلك النيوترال: اللمبة مطفأة، لكن 230V ما زالت واصلة إليها.' : s.on === 'f' ? (s.trip ? 'فصلت الحماية في لحظة، فلم يبق على جسم الغلاية جهد. لا تُعد التشغيل قبل إصلاحها.' : 'عطل! لمس الطور جسم الغلاية، فاندفع التيار في الأرضي بدل أن يعود من النيوترال.') : !s.in ? 'هكذا تبدو الغرفة: الأسلاك مخفية داخل الجدار.' : isL ? (live ? 'من اللوحة إلى المفتاح (بني)، ثم إلى اللمبة، ثم تعود من الأزرق.' : 'الطور يصل إلى المفتاح ويقف عنده. النيوترال يذهب إلى اللمبة مباشرة.') : live ? 'تخرج من البني، وتمر في الغلاية، وتعود من الأزرق. الأرضي ينتظر للطوارئ.' : 'ثلاثة أسلاك تأتي من اللوحة إلى المقبس مباشرة. فيه جهد، لكن لا تيار لأن الطريق لم يكتمل.' };
}
export const SCENES = { power: electrons, circuit: () => table('sw'), source: () => pair(table('src'), batteries(), 'اعرض', [['', 'الدائرة'], ['1', 'البطارية من الخارج'], ['2', 'البطارية من الداخل']]), wire: () => pair(table('gap'), cable(), 'اعرض', [['', 'جرّب المواد'], ['1', 'سلك مقشور'], ['2', 'غلافه شفاف']]), switch: wallSwitch, load: loads, three: () => table('volts'), socket: wallSocket, short: panel, draw: () => table('sw'), lamp: () => room('lamp'), outlet: () => room('outlet') };
export { along, bulb, cell, earth, fade, flow, glow, put, run, table, V };
