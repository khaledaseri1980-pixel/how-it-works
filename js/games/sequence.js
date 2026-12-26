// المرحلة 8 من دوائر التحكم: التتابع اليدوي. المحرك 2 لا يعمل إلا والمحرك 1 يعمل. لوحة مستقلة مبسّطة، والأحكام في rules.js.
import { M, T, cord, group, rod, screw, slab, v3, words } from './scene.js';
import { auxBlock, breaker, contactor, ctl, motorUnit, RED, tube } from './control.js';
import { SEQ, seqVerdict } from './rules.js';
import { tighten, wiring } from './levels.js';

const std = M.std, UP = v3(0, 1, 0), DN = v3(0, -1, 0), box = (w, h, d, m, p) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(...p); return o; };

/** المخطط: دائرة المحرك 1 على اليسار، ودائرة المحرك 2 على اليمين وفيها تلامس 53-54 من K1. */
function plan(S, X) {
  const g = group(slab(16, 22, 0.1, 0.4, std(0x14202f), [0, 0, 0])), mat = k => new T.MeshBasicMaterial({ color: k, toneMapped: false }), OFF = 0x64748b, ON = 0xff5a4a, nets = Array.from({ length: 6 }, () => mat(OFF)), nn = mat(0x3f7fe0), ink = mat(0xe8eef7), coils = [mat(0x2b3a50), mat(0x2b3a50)], L = 0.13; g.position.set(X, 0, 0); S.add(g);
  const V = (x, a, b, m) => g.add(box(L, Math.abs(a - b), L, m, [x, (a + b) / 2, 0.3])), H = (a, b, y, m) => g.add(box(Math.abs(a - b) + L, L, L, m, [(a + b) / 2, y, 0.3])), txt = (s, x, y, w = 1.4, c = '#e8eef7', px = 128) => g.add(words(s, w, [x, y, 0.4], c, px)), arm = (x, lo) => { const o = group(box(L, 1.5, L, ink, [0, 0.7, 0])); o.position.set(x, lo, 0.3); g.add(o); return o; };
  const [top, a1, a3, b1, b2, b3] = nets; H(-4.5, 1.5, 9, top); V(-4.5, 9, 7.6, top); V(1.5, 9, 7.6, top);
  // المحرك 1: إيقاف، ثم تشغيل و13-14، ثم الملف
  V(-4.5, 6.2, 3.5, a1); H(-4.5, -2.3, 4.6, a1); V(-2.3, 4.6, 3.5, a1); V(-4.5, 2.1, -4, a3); V(-2.3, 2.1, 0.8, a3); H(-4.5, -2.3, 0.8, a3); V(-4.5, -5.6, -8, nn);
  // المحرك 2: إيقاف، ثم تشغيل و13-14، ثم K1 53-54، ثم الملف
  V(1.5, 6.2, 3.5, b1); H(1.5, 3.7, 4.6, b1); V(3.7, 4.6, 3.5, b1); V(1.5, 2.1, 0.1, b2); V(3.7, 2.1, 0.8, b2); H(1.5, 3.7, 0.8, b2); V(1.5, -1.3, -4, b3); V(1.5, -5.6, -8, nn); H(-4.5, 1.5, -8, nn);
  const A = [arm(-4.5, 6.2), arm(-4.5, 2.1), arm(-2.3, 2.1), arm(1.5, 6.2), arm(1.5, 2.1), arm(3.7, 2.1), arm(1.5, -1.3)];
  g.add(box(0.7, L, L, ink, [-4.22, 7.6, 0.3]), box(0.7, L, L, ink, [1.78, 7.6, 0.3]));
  [-4.5, 1.5].forEach((x, i) => g.add(box(2.4, 1.6, 0.1, ink, [x, -4.8, 0.25]), box(2.15, 1.35, 0.12, coils[i], [x, -4.8, 0.28])));
  txt('K1', -4.5, -4.8, 1.7); txt('K2', 1.5, -4.8, 1.7); txt('STOP 1', -6.4, 6.9, 2.2, '#ff8a8a', 200); txt('START 1', -6.4, 2.8, 2.2, '#7fe0a0', 210); txt('STOP 2', -0.3, 6.9, 2.2, '#ff8a8a', 200); txt('START 2', -0.3, 2.8, 2.2, '#7fe0a0', 210); txt('K1', -0.9, 2.8, 1.2); txt('K2', 5.1, 2.8, 1.2); txt('K1 53-54', 4, -0.6, 2.8, '#ffc27a', 230); txt('N', -5.4, -8, 1.4, '#7fb0ff'); txt('1', -5.1, 9.2, 1.1, '#ff8a7a', 96);
  txt('2', -5.1, 5, 1.1, '#ff8a7a', 96); txt('3', -5.1, -2.4, 1.1, '#ff8a7a', 96); txt('4', 0.9, 5, 1.1, '#ff8a7a', 96); txt('5', 0.9, 0.5, 1.1, '#ff8a7a', 96); txt('6', 0.9, -2.6, 1.1, '#ff8a7a', 96);
  return { show({ s1, p1, k1, s2, p2, k2 }) { const l1 = !s1, l3 = l1 && (p1 || k1), m1 = !s2, m2 = m1 && (p2 || k2), m3 = m2 && k1; [1, l1, l3, m1, m2, m3].forEach((on, i) => nets[i].color.set(on ? ON : OFF)); [l3, m3].forEach((on, i) => coils[i].color.set(on ? 0xc65a12 : 0x2b3a50)); [s1 ? -0.4 : -0.06, p1 ? 0 : 0.42, k1 ? 0 : 0.42, s2 ? -0.4 : -0.06, p2 ? 0 : 0.42, k2 ? 0 : 0.42, k1 ? 0 : 0.42].forEach((r, i) => { A[i].rotation.z = r; }); } };
}

const qGame = (g, w) => {
  const S = w.S, K = [[-3.2, 5, 0.75], [3.2, 5, 0.75]], PL = plan(S, 200); g.room = { live() {}, view() {} };
  S.add(slab(19, 36, 0.3, 0.5, std(0xc9ccd0, { roughness: 0.7 }), [0, -2.5, -0.6]));
  const km = K.map((p, i) => { const k = contactor(); k.position.set(...p); S.add(k, words(`K${i + 1}`, 1.8, [p[0], p[1] + 4.6, 0.2], '#1d3a63', 160)); return k; });
  const aux = auxBlock(), AP = v3(K[0][0], K[0][1], K[0][2] + 3.6); aux.position.copy(AP); S.add(aux);
  // ضواغط المحرك 1 داخل علبة مغلقة لأنها موصولة، وضواغط المحرك 2 مفتوحة للتوصيل
  S.add(slab(6, 6.4, 1, 0.3, std(0xf2c230, { roughness: 0.45 }), [-3.4, -4, 0.2]), words('المحرك 1', 3, [-3.4, -1.7, 1.25], '#1d3a63', 240), words('موصول', 2, [-3.4, -6.2, 1.25], '#1d3a63', 180), words('المحرك 2', 3, [3.4, -0.9, 0.2], '#1d3a63', 240));
  const XB = [1.8, 5], heads = [[0, -4.8, 0xc62828, 'إيقاف'], [1, -1.9, 0x2e9e4a, 'تشغيل']].map(([i, x, c, t]) => { const cap = rod(0.95, 0.8, std(c, { roughness: 0.35 }), [x, -4.1, 2.2]); S.add(rod(1.25, 0.35, M.steel(), [x, -4.1, 1.8]), cap, words(t, 1.9, [x, -2.8, 1.25], '#1d3a63', 180)); cap.x = x; return cap; });
  const blocks = [0, 1].map(i => { const n = i ? ['3', '4'] : ['1', '2'], o = group(slab(2, 3.8, 1.2, 0.08, std(0x2b2f35), [0, 0, 0]), slab(1.4, 1, 0.3, 0.05, std(i ? 0x2e9e4a : 0xc62828, { roughness: 0.45 }), [0, 0, 1.3]), words(i ? 'NO' : 'NC', 1.3, [0, 0, 1.62], '#ffffff', 128)); o.scr = [1, -1].map((s, j) => { const q = screw([0, s * 1.3, 1.36], 0.32, 0.12); o.add(rod(0.39, 0.03, M.brass(), [0, s * 1.3, 1.33]), q, words(n[j], 0.8, [0.68, s * 1.3, 1.35], '#ffffff', 110)); return q; }); o.position.set(XB[i], -4.1, 1); S.add(o); return o; });
  const caps2 = [0xc62828, 0x2e9e4a].map((c, i) => rod(0.95, 0.8, std(c, { roughness: 0.35 }), [XB[i], -4.1, 4.3])), cover = group(slab(6.4, 6, 0.7, 0.3, std(0xf2c230, { roughness: 0.45 }), [3.4, -4, 3.1]), ...XB.map(x => rod(1.25, 0.35, M.steel(), [x, -4.1, 3.9])), ...caps2, words('المحرك 2', 3, [3.4, -1.9, 3.85], '#1d3a63', 240), words('إيقاف', 1.9, [XB[0], -6, 3.85], '#1d3a63', 180), words('تشغيل', 1.9, [XB[1], -6, 3.85], '#1d3a63', 180)); S.add(cover);
  // مصدر التحكم والمحايد
  const src = screw([-7.4, 0.9, 1.4], 0.4, 0.15); S.add(slab(2, 2, 1.2, 0.1, std(0x8c9499), [-7.4, 0.9, 0.3]), src, words('1 · من القاطع', 2.6, [-7, -0.6, 0.6], '#1d3a63', 220));
  const blue = std(0x2a62c8, { roughness: 0.4 });
  S.add(tube([[-8.6, 11.4, 1], [2, 11.4, 1], [4.4, 11, 1.4], [4.4, 8.2, 2]], 0.15, blue), tube([[-2.6, 11.4, 1], [-2, 11, 1.4], [-2, 8.2, 2]], 0.15, blue), words('N', 0.9, [-8.2, 12.2, 1], '#1d3a63', 90));
  const cb = breaker('C6'); cb.scale.setScalar(0.62); cb.position.set(-7.4, 4.2, 0.75); S.add(cb, tube([[-7.4, 2.2, 1.4], [-7.4, 1.5, 1.6], [-7.4, 0.9, 1.6]], 0.16, ctl(RED)), tube([[-7.4, 12.6, 1], [-7.4, 6.2, 1.4]], 0.16, std(0x7b4a26, { roughness: 0.45 })));
  // تغذية القدرة من القاطع الثلاثي (خارج الرسم) إلى 1 و3 و5
  K.forEach(p => [-1.32, -0.44, 0.44].forEach(x => S.add(tube([[p[0] + x, 13, 1], [p[0] + x, 9.6, 2.4], [p[0] + x, 7.6, 3.5], [p[0] + x, 6.65, 3.2]], 0.15, std(0x7b4a26, { roughness: 0.45 })))));
  S.add(words('من القاطع الثلاثي', 4.4, [0, 13.2, 1], '#1d3a63', 320));
  const M2 = ctl(); S.add(tube([[-2.4, -0.9, 0.6], [-0.6, 0, 2], [-0.35, 3, 2.8], [-0.45, 7.2, 3.4], [-1.3, 7.5, 3.6], [-1.88, 6.65, 3.2]], 0.13, M2));
  // المحرك 1 موصول: الأحمر إلى علبته، ومنها السلك إلى A1، وتثبيته 13-14
  const M1 = ctl(RED), M3 = ctl(), feed = tube([[-7.4, 0.9, 1.6], [-6.8, -0.2, 1.4], [-5.4, -0.9, 1], [-4.8, -1.4, 0.6]], 0.16, M1), out = tube([[-2.6, -0.9, 0.6], [-1.2, 0.4, 2], [-0.9, 3, 2.4], [-1.2, 7.4, 3], [-3, 9, 3], [-4.4, 8.4, 2.4], [-4.4, 7.9, 2]], 0.15, M3), hold = tube([[-4.4, 7.9, 2.2], [-5.6, 8, 2.6], [-5.6, 5, 2.6], [-5.4, 2.6, 3], [-1.9, 3, 3.6], [-1.9, 3.4, 3.8]], 0.13, M3); S.add(feed, out, hold);
  // القدرة: كبل بني من أسفل كل كونتاكتور إلى محركه، على الطرفين
  const brown = std(0x7b4a26, { roughness: 0.45 }), side = s => tube([[s * 3.2, 1.8, 2], [s * 4.4, 0.2, 0.8], [s * 7.4, -0.8, 0.5], [s * 8.3, -4, 0.5], [s * 8.3, -8.6, 0.5], [s * 6.4, -10, 1], [s * 4.6, -10, 2]], 0.3, brown);
  S.add(side(-1), side(1));
  const mot = [-4.4, 4.4].map((x, i) => { const o = motorUnit([0, 0, 0]); o.scale.setScalar(0.55); o.position.set(x, -13.5, 0.5); o.link('Y'); o.lid(true); S.add(o, words(`محرك ${i + 1}`, 3, [x, -17.6, 1], '#1d3a63', 240)); return o; });
  const Mw = [ctl(RED), ctl(), ctl(), ctl(), ctl(), ctl()], P = (x, y, z) => v3(K[1][0] + x, K[1][1] + y, z), Q = (x, y, z) => v3(K[0][0] + x, K[0][1] + y, z);
  const mk = (id, k, m, root, home, lead, free, tag, name) => { const c = cord(S, { root, home, hue: 'R', lead, free, r: 0.15 }); c.body.material = m; return Object.assign(c, { id, k, tag, name }); };
  const wires = [mk('C1', 'Y1', Mw[0], [-7.4, 0.9, 1.6], [-0.6, -0.6, 5], [1, 0.2, 0.6], [0.2, -1, 0.1], '1', 'الأحمر 1 القادم من القاطع'), mk('J4', 'Y4', Mw[1], [1.8, -5.4, 2.5], [7, -6.6, 5], [0, -0.6, 1], [0.4, -0.6, 0.1], '4', 'الأسود 4 من الإيقاف إلى التشغيل'), mk('H4', 'Y9', Mw[2], [1.8, -5.6, 2.3], [7.2, -1.2, 5], [-0.6, -0.4, 1], [0.6, 1, 0.1], '4', 'الأسود 4 من الإيقاف إلى 13'), mk('P5', 'Y5', Mw[3], [5, -5.4, 2.5], [7.6, -3.8, 5], [0, -0.6, 1], [0.6, 0.8, 0.1], '5', 'الأسود 5 من التشغيل إلى 14'), mk('J5', 'Y8', Mw[4], [4.55, 3.4, 4], [0.6, 2, 6], [0, -0.4, 1], [-1, -0.2, 0.1], '5', 'الكبري الأسود 5 من 14'), mk('C6', 'Y6', Mw[5], [-4.55, 3.55, 5.4], [-7.2, 6.4, 5.6], [-0.6, -0.3, 1], [-0.2, 1, 0.1], '6', 'الأسود 6 الخارج من 54 في K1')];
  // بعد وصوله إلى طرفه يمشي السلك في مسار مرتب حول القطع، لا فوقها
  const WAY = { C1: [[-6.4, 0, 2], [-1, -0.4, 1.6], [1.8, -1.2, 2.2]], J4: [[3.2, -5.9, 2.4], [3.4, -3, 2.4], [4, -1.9, 2.6]], H4: [[2.6, -6.8, 1.6], [6.9, -6.4, 1.4], [6.9, 6.4, 2], [5.6, 8, 3]], P5: [[6, -5.8, 2], [6.2, -2, 1.6], [6, 2, 2.2]], J5: [[3.2, 1.4, 3], [0.2, 2, 2], [0.2, 7.6, 2.4], [-3.4, 8.4, 4.6], [-4.5, 7.4, 5.6]], C6: [[-5.6, 2.8, 4.6], [-5.8, 6, 3], [-5.4, 9.7, 2], [0, 10, 2], [2, 9.2, 2.4]] };
  wires.forEach(c => { const plain = c.draw; let shown = false; c.draw = force => { const home = Object.keys(SEQ).find(h => SEQ[h] === c.id), done = c.at === home && holes && c.tip.distanceTo(holes.find(q => q.id === home).at()) < 0.05; if (!done) { plain(force || shown); shown = false; return; } if (shown) return; shown = true; const end = c.tip.clone().addScaledVector(c.dir, -0.8); c.body.geometry.dispose(); c.body.geometry = new T.TubeGeometry(c.curve = new T.CatmullRomCurve3([c.root.clone(), ...WAY[c.id].map(q => v3(...q)), end, c.tip.clone()], false, 'catmullrom', 0.25), 90, 0.15, 10); c.end.position.copy(c.tip).addScaledVector(c.dir, 0.24); c.end.quaternion.setFromUnitVectors(UP, c.dir); }; });
  const at = (id, tag, label, dir, f, mark) => ({ id, tag, label, dir, at: f, mark });
  const holes = [at('S1', '1', 'الطرف 1 في إيقاف 2', DN, () => v3(1.8, -2.8, 2.6)), at('P3', '3', 'الطرف 3 في تشغيل 2', DN, () => v3(5, -2.8, 2.6)), at('X13', '13', 'الطرف 13 في K2', DN, () => P(1.32, 1.6, 3.2), () => P(1.6, 3.3, 3.2)), at('X14', '14', 'الطرف 14 في K2', UP, () => P(1.32, -1.6, 3.2), () => P(1.6, -3.3, 3.2)), at('K53', '53', 'الطرف 53 في K1', DN, () => Q(-1.32, 1.02, 5.4), () => Q(-1.8, 2.3, 5.4)), at('A1', 'A1', 'طرف الملف A1 في K2', DN, () => P(-1.2, 2.88, 1.95), () => P(-1.8, 4.2, 1.95))];
  g.why = { 'Y1>S1': 'دائرة المحرك 2 تبدأ بإيقافه الخاص، ومصدرها السلك 1 نفسه.', 'Y4>P3': 'ما بعد الإيقاف رقمه 4، وأول من يحتاجه ضاغط التشغيل.', 'Y9>X13': 'ومن الرقم 4 نفسه يأخذ 13، ليكون التثبيت موازيًا للضاغط.', 'Y5>X14': 'خرج التشغيل هو 5، ويلتقي مع 14: هذا هو التثبيت.', 'Y8>K53': 'السلك 5 لا يذهب إلى الملف مباشرة. يمر أولًا بنقطة من K1.', 'Y6>A1': 'بعد ⁦53-54⁩ يصل إلى ملف K2. فلا يجذب K2 إلا وK1 جاذب: هذا هو التتابع.' };
  const WV = [0, 2, 17.5, 21], all = [...blocks.flatMap(b => b.scr), km[1].screws['13NO'], km[1].screws['14NO'], km[1].screws.A1, aux.scr['53']];
  let st = {}, k = [0, 0], spinT = null, v = [0, 0];
  const lights = () => { const b = st.b, k1 = k[0], l = b && !st.s2, m = l && (st.p2 || k[1]); M1.emissiveIntensity = Mw[0].emissiveIntensity = b ? 0.75 : 0; M2.emissiveIntensity = b && !st.s1 ? 0.75 : 0; M3.emissiveIntensity = b && k1 ? 0.75 : 0; [Mw[1], Mw[2]].forEach(q => { q.emissiveIntensity = l ? 0.75 : 0; }); [Mw[3], Mw[4]].forEach(q => { q.emissiveIntensity = m ? 0.75 : 0; }); Mw[5].emissiveIntensity = m && k1 ? 0.75 : 0; };
  /** يحدّث الملفين من حالة الضواغط، ثم يحرّك الكونتاكتورين. */
  const update = f => { const k1 = !!(st.b && !st.s1 && (st.p1 || k[0])), k2 = !!(st.b && !st.s2 && (st.p2 || k[1]) && k1), was = [...k]; k = [k1 ? 1 : 0, k2 ? 1 : 0]; lights(); if (was[0] === k[0] && was[1] === k[1]) { f?.(); return; } g.hum(k[0] || k[1]); w.anim(0.12, q => k.forEach((n, i) => { if (n !== was[i]) { km[i].pull(n ? q : 1 - q); if (!i) aux.pull(n ? q : 1 - q); } }), () => { g.sound('clack'); f?.(); }); };
  const spin = t => { const dt = Math.min(0.05, t - (spinT ?? t)); spinT = t; v = v.map((s, i) => s + ((k[i] ? 9 : 0) - s) * (1 - Math.exp(-dt * (k[i] ? 2.2 : 0.9)))); v.forEach((s, i) => { mot[i].spin.rotation.z -= s * dt; }); };
  const fix = on => wires.forEach(c => { c.show(true); c.at = on ? Object.keys(SEQ).find(h => SEQ[h] === c.id) : ''; if (on) { const h = holes.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); } else { c.tip.copy(c.home); c.dir.copy(c.free); } c.draw(1); });
  const reset = n => { w.lights(1); w.dimTo(0); w.tick = null; st = {}; k = [0, 0]; v = [0, 0]; km.forEach(q => q.pull(0)); aux.pull(0); fix(n > 0); all.forEach(s => s.turn(1)); lights(); heads.forEach(h => { h.position.z = 2.2; }); caps2.forEach(c => { c.position.z = 4.3; }); cover.visible = false; cb.set(false); };

  const why = { name: 'لماذا التتابع؟', enter() {
    reset(0); w.view(0, -3, 19, 34); g.notes(['K1 · موصول', () => v3(-3.2, 10, 4), 'src'], ['K2 · ستوصّله', () => v3(3.2, 10, 4), 'org']);
    g.say('سيران ناقلان: الأول يأخذ الحبوب بعيدًا، والثاني يصب عليه. لو دار الثاني والأول واقف لتكدّست الحبوب. ماذا نريد؟', ['المحرك 2 لا يعمل إلا والأول يعمل', () => { g.sound('ok'); g.say('صحيح. هذا هو التتابع. نحققه بنقطة مساعدة مفتوحة من K1 في طريق ملف K2.', ['إلى المخطط', g.next]); }], ['المحركان يعملان معًا بضغطة', () => { g.sound('dead'); g.say('هذا تشغيل معًا، لا تتابع. نريد ضاغطًا لكل محرك، مع منع الثاني قبل الأول.', ['إلى المخطط', g.next]); }]);
  } };
  const draw = { name: 'المخطط', enter() {
    reset(0); w.view(200, 0.4, 17, 22, true); PL.show({});
    const Q2 = [['دائرتان', 'كل محرك له إيقاف وتشغيل وتثبيت، مثلما تعلمت. الجديد تلامس واحد: ⁦K1 53-54⁩ قبل ملف K2.', {}, 'اضغط تشغيل 2'], ['الثاني أولًا؟', 'ضغطنا تشغيل 2 والأول واقف: وصلت الكهرباء إلى 53 ووقفت هناك.', { p2: 1 }, 'اترك الزر وشغّل الأول'], ['الأول يعمل', 'جذب K1، فأغلق معه ⁦53-54⁩. الطريق إلى K2 صار جاهزًا.', { k1: 1 }, 'اضغط تشغيل 2'], ['الثاني يعمل', 'جذب K2 وثبّت نفسه.', { k1: 1, k2: 1 }, 'أوقف الأول'], ['إيقاف الأول', 'سقط K1، ففتح ⁦53-54⁩ وسقط K2 معه. ولا يعود K2 وحده.', { s1: 1 }, 'التالي'], ['ما لم نرسمه', 'الأوفرلود محذوف من رسم هذه المرحلة للتبسيط، ولا يُحذف في الواقع: لكل محرك أوفرلود. والقاطع الثلاثي خارج الرسم.', {}, 'إلى اللوحة']];
    const step = i => { if (i === Q2.length) { g.next(); return; } const [n, x, o, b] = Q2[i]; if (i) g.sound('clack'); PL.show(o); g.say(`${i + 1} من ${Q2.length} · ${n}\n${x}`, [b, () => step(i + 1)]); }; step(0);
  } };
  const judge = c => { const r = seqVerdict(c); if (r.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نجرّب هذا التوصيل: نشغّل الثاني أولًا، ثم الأول، ثم الثاني، ثم نوقف…'); g.sound('breaker'); w.wait(1, () => { g.sound(r.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(r, 2)); }); };
  const wa = wiring(g, w, wires, holes, judge, { name: 'توصيل دائرة المحرك 2', view: () => WV, reset() { reset(0); all.forEach(s => s.turn(0)); } });
  const go = wa.enter; wa.enter = () => { go(); g.notes(['القاطع مفصول. تأكد بالقياس قبل اللمس', () => v3(0, 10.4, 2), 'org']); };
  const tight = { name: 'شدّ الأطراف', enter() { reset(1); all.forEach(s => s.turn(0)); tighten(g, w, '', 'شدّ أطراف دائرة المحرك 2 الثمانية.', all, () => WV).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(1); w.view(0, -3, 19, 34); w.tick = spin;
    const press = (n, i, label, say, after, then) => { g.targets([{ id: `b${n}`, label, at: () => i < 0 ? v3(heads[n].x, -4.1, 3) : v3(XB[i], -4.1, 5), tap() { g.targets([]); g.sound('contact'); const h = i < 0 ? heads[n] : caps2[i], up = i < 0 ? 2.2 : 4.3; h.position.z = up - 0.25; st[n === 0 ? 's1' : n === 1 ? 'p1' : n === 2 ? 's2' : 'p2'] = 1; lights(); w.wait(0.1, () => update(() => g.say(say, ['ارفع إصبعك', () => { h.position.z = up; st[n === 0 ? 's1' : n === 1 ? 'p1' : n === 2 ? 's2' : 'p2'] = 0; update(() => g.say(after, ['التالي', then])); }]))); } }]); };
    const p1 = (s, a, f) => press(1, -1, 'تشغيل المحرك 1', s, a, f), s1 = (s, a, f) => press(0, -1, 'إيقاف المحرك 1', s, a, f), p2 = (s, a, f) => press(3, 1, 'تشغيل المحرك 2', s, a, f), s2 = (s, a, f) => press(2, 0, 'إيقاف المحرك 2', s, a, f);
    cover.visible = true; g.say('ركّبنا غطاء برأسين على ضواغط المحرك 2. ارفع القاطع.'); g.targets([{ id: 'cb', label: 'مقبض القاطع', at: () => v3(-7.4, 4.2, 3), tap() { g.targets([]); cb.set(true); st.b = 1; g.sound('breaker'); lights(); a(); } }]);
    const a = () => { g.say('جرّب العكس: اضغط تشغيل المحرك 2 أولًا.'); p2('لم يحدث شيء: ⁦53-54⁩ في K1 مفتوح.', 'هذا هو المطلوب.', b); };
    const b = () => { g.say('الآن شغّل المحرك 1.'); p1('جذب K1 ودار المحرك 1.', 'ثبّت نفسه.', c); };
    const c = () => { g.say('والآن المحرك 2.'); p2('جذب K2 ودار المحرك 2.', 'المحركان يعملان.', d); };
    const d = () => { g.say('أوقف المحرك 1، وراقب الثاني.'); s1('سقط K1، وسقط K2 معه.', 'توقف المحركان معًا، فلا يصب الثاني على سير واقف.', e); };
    const e = () => { g.say('شغّل المحرك 1 من جديد.'); p1('دار المحرك 1 وحده.', 'المحرك 2 لم يعد من نفسه.', f); };
    const f = () => { g.say('شغّل المحرك 2.'); p2('دار.', 'والآن أوقف الثاني وحده.', h); };
    const h = () => { g.say('اضغط إيقاف المحرك 2.'); s2('توقف المحرك 2 فقط.', 'الأول مستمر: التتابع في اتجاه واحد.', () => g.win({ title: 'التتابع اليدوي يعمل', text: 'نقطة ⁦53-54⁩ من K1 في طريق ملف K2: لا يعمل الثاني إلا والأول يعمل، وإيقاف الأول يوقف الاثنين. المرحلة القادمة: التتابع الآلي بمؤقت.' })); };
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); g.meter(); w.tick = null; f(); }; return s; };
  return [why, draw, wa, tight, run].map(plain);
};
export const SEQUENCE = { manualseq: { holes: [], build: qGame } };
