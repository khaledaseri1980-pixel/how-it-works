// المرحلة 8 من دوائر التحكم: التتابع اليدوي. المحرك 2 لا يعمل إلا والمحرك 1 يعمل. لوحة مستقلة مبسّطة، والأحكام في rules.js.
import { power, sheet } from './plan.js';
import { M, T, cord, group, rod, screw, slab, v3, words } from './scene.js';
import { auxBlock, breaker, cabinet, contactor, ctl, route, laid, motorUnit, RED, supply, tube } from './control.js';
import { SEQ, seqVerdict } from './rules.js';
import { tighten, wiring } from './levels.js';

const std = M.std, UP = v3(0, 1, 0), DN = v3(0, -1, 0), box = (w, h, d, m, p) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(...p); return o; };

/** المخطط: دائرة المحرك 1 على اليسار، ودائرة المحرك 2 على اليمين وفيها تلامس 53-54 من K1. */
function plan(S, X) {
  const d = sheet(S, X, 17, 22), pw = power(S, X, 17, 22, 0.4, ['K1', 'K2']), a = -5, ah = -2, b = 2.9, bh = 6;
  d.end('L', a, 10.8); d.wire('L', [a, 10.6], [a, 10.1]); d.contact('cb', a, 9.5, { act: 'cut', name: 'C6', t: ['1', '2'] });
  d.wire('1', [a, 8.9], [a, 6.6]); d.wire('1', [a, 8], [b, 8], [b, 6.6]); d.dot('1', a, 8);
  d.contact('s1', a, 6, { kind: 'nc', act: 'push', name: 'STOP 1', hue: '#ff8a8a', t: ['1', '2'] }); d.contact('s2', b, 6, { kind: 'nc', act: 'push', name: 'STOP 2', hue: '#ff8a8a', t: ['1', '2'] });
  [[a, ah, '2', '3', 'p1', 'h1', 'START 1', 'K1'], [b, bh, '4', '5', 'p2', 'h2', 'START 2', 'K2']].forEach(([x, hx, top, low, p, hd, name, k]) => {
    d.wire(top, [x, 5.4], [x, 3]); d.wire(top, [x, 4.2], [hx, 4.2], [hx, 3]); d.dot(top, x, 4.2);
    d.contact(p, x, 2.4, { act: 'push', name, hue: '#7fe0a0', t: ['3', '4'] }); d.contact(hd, hx, 2.4, { name: k, t: ['13', '14'] });
    d.wire(low, [hx, 1.8], [hx, 0.6], [x, 0.6]); d.dot(low, x, 0.6); d.num(top, x - 0.7, 4.55); });
  d.wire('3', [a, 1.8], [a, -5]); d.coil('k1', a, -5.6, 'K1');
  d.wire('5', [b, 1.8], [b, -1]); d.contact('aux', b, -1.6, { name: 'K1', hue: '#ffc27a', t: ['53', '54'] }); d.wire('6', [b, -2.2], [b, -5]); d.coil('k2', b, -5.6, 'K2');
  d.wire('N', [a, -6.2], [a, -8.4], [b, -8.4], [b, -6.2]); d.end('N', -6.8, -8.4); d.wire('N', [-6.6, -8.4], [a, -8.4]); d.dot('N', a, -8.4);
  d.num('1', a - 0.7, 7.5); d.num('3', a - 0.7, -1.6); d.num('5', b - 0.7, -0.2); d.num('6', b - 0.7, -3.6);
  return { show({ s1, p1, k1, s2, p2, k2 }) { const l1 = !s1, l3 = l1 && (p1 || k1), m1 = !s2, m2 = m1 && (p2 || k2), m3 = m2 && k1; d.show({ L: 1, 1: 1, 2: l1, 3: l3, 4: m1, 5: m2, 6: m3 }, { cb: 1, s1: !s1, s2: !s2, p1, p2, h1: k1, h2: k2, aux: k1 }, { k1: l3, k2: m3 }); pw.show([l3, m3]); } };
}

/** طبلون مرحلتي التتابع، أعرض وله مجاري طولية: كل سلك يمشي أفقيًا في المجاري العرضية، ورأسيًا في الطولية (±13.6) أو بين الكونتاكتورين. */
export function board(S) {
  const C = cabinet(S, 10, ['U1', 'V1', 'W1', 'U2', 'V2', 'W2', 'PE']), { terms } = supply(S, C), cb = breaker('C6'); cb.position.set(-3, C.RY[0], 0.75); S.add(cb, tube([[-5.08, 9.2, 1.9], [-4.9, 10.6, 2.4], [-3.5, 10.7, 2.3], [-3, 9.2, 1.8]], 0.15, brown()), tube([[2, 11.3, 1.6], [2, 10.2, 1.8], [1.9, 9.2, 1.8], [1.9, 8.2, 1.8]], 0.15, blue()));
  const K = [[-6, C.RY[1], 0.75], [4, C.RY[1], 0.75]], km = K.map((p, i) => { const k = contactor(); k.position.set(...p); S.add(k, words(`K${i + 1}`, 1.6, [p[0] + 2.8, p[1] + 1, 1.2], '#1d3a63', 160)); return k; });
  const aux = auxBlock(); aux.position.set(K[0][0], K[0][1], K[0][2] + 3.6); S.add(aux);
  // القدرة: من الثلاثي إلى 1 و3 و5 عبر المجرى العلوي، ومن أسفل الكونتاكتور إلى المحرك عبر المجرى السفلي ثم الطولي
  // قاعدة المجاري هنا: الأفقي منخفض (z ‏0.55 أو 1.2) ولكل سلك ارتفاعه، والرأسي يعبر فوقه، فلا يتقاطع سلكان
  K.forEach((p, i) => [-1.32, -0.44, 0.44].forEach((x, j) => { const q = -8.1 + j * 1.4, y = (i ? 0.5 : -0.4) - j * 0.3, X = p[0] + x, a = q + (i ? 0.17 : -0.17); S.add(laid([[q, 2.8, 1.8], [a, 1.9, 1.9], [a, y, 1.9], [a, y, 0.55], [X, y, 0.55], [X, y, 2.3], [X, -3.2, 2.8], [X, p[1] + 1.6, 3.2]], 0.14, brown())); }));
  const mot = [-7, 7].map((x, i) => { const o = motorUnit([0, 0, 0]); o.scale.setScalar(0.55); o.position.set(x, -36, 0.5); o.link('Y'); o.lid(true); S.add(o, words(`محرك ${i + 1}`, 3, [x, -40.2, 1], '#1d3a63', 240)); return o; });
  // من أسفل الكونتاكتورين إلى المجرى الطولي، فالكنكتور، ثم إلى جلبتي المحركين
  K.forEach((p, i) => [-1.32, -0.44, 0.44].forEach((x, j) => { const n = i * 3 + j, y = -11.75 - n * 0.35, X = 15 - n * 0.35, ye = -15 - n * 0.22, zi = C.down.pt(n, 3.1)[2], yb = -24.2 - n * 0.36, s = i ? 1 : -1, gx = s * 6 + (j - 1) * 0.32;
    S.add(laid([[p[0] + x, p[1] - 1.6, 3.2], [p[0] + x, -11, 2.9], [p[0] + x, y, 2.9], [p[0] + x, y, 0.55], [X, y, 0.55], [X, ye, 0.55], [15.4, ye, 0.55], [16.5, ye, zi], ...C.down.via(n), [16.5, -22.6 - n * 0.1, zi], [15.2 - n * 0.1, yb, 0.55], [gx, yb, 0.55], [gx, -27.2, 1.4], [gx, -29, 2.4]], 0.13, brown())); }));
  [-1, 1].forEach(s => S.add(tube([[s * 6, -29.4, 2.4], [s * 6, -31, 2.4], [s * 6.2, -33, 1.6], [s * 4.8, -34.4, 2]], 0.4, std(0x30343a, { roughness: 0.7 }))));
  return { C, cb, terms, K, km, aux, mot };
}
/** ضاغطا المحرك 1 (أو المحركين) موصولان داخل علبة على السكة السفلية. */
export function station(S, title) {
  S.add(slab(6, 6.4, 1.4, 0.3, std(0xf2c230, { roughness: 0.45 }), [-6, -19, 0.8]), words(title, 3.6, [-6, -16.6, 2.3], '#1d3a63', 260), words('موصول', 2, [-6, -21.2, 2.3], '#1d3a63', 180));
  return [[-7.4, 0xc62828, 'إيقاف'], [-4.5, 0x2e9e4a, 'تشغيل']].map(([x, c, t]) => { const cap = rod(0.95, 0.8, std(c, { roughness: 0.35 }), [x, -19.1, 3.3]); S.add(rod(1.25, 0.35, M.steel(), [x, -19.1, 2.9]), cap, words(t, 1.9, [x, -17.8, 2.3], '#1d3a63', 180)); cap.x = x; return cap; });
}
/** أسلاك K1 وضاغطيه الموصولة: الأحمر 1 من القاطع، و2 للتثبيت، و3 إلى A1. */
export function wired(S) {
  const M1 = ctl(RED), M2 = ctl(), M3 = ctl();
  S.add(laid([[-3, 2.8, 1.8], [-3.17, 1.9, 1.9], [-3.17, -2.15, 1.9], [-3.17, -2.15, 0.55], [-13.1, -2.15, 0.55], [-13.1, -13.6, 1.3], [-8, -13.6, 1.3], [-8, -16, 1.8]], 0.15, M1));
  S.add(laid([[-6.4, -16, 1.8], [-6.4, -14.1, 1.2], [-1.6, -14.1, 1.2], [-1.6, -5.4, 1.2], [-1.6, -5.4, 3.2], [-4.68, -5.4, 3.2]], 0.13, M2));
  S.add(laid([[-4.8, -16, 1.8], [-4.8, -13.2, 1.8], [-4.8, -13.2, 1.3], [-12.6, -13.2, 1.3], [-12.6, -2.5, 0.55], [-7.3, -2.5, 0.55], [-7.3, -4.12, 2]], 0.13, M3));
  S.add(laid([[-4.68, -8.6, 3.2], [-4.68, -9.3, 3], [-2.6, -9.3, 3], [-2.6, -9.3, 1.2], [-2.6, -2.5, 1.2], [-6.9, -2.5, 1.2], [-6.9, -4.12, 2.2]], 0.12, M3));
  return { M1, M2, M3 };
}
const brown = () => std(0x7b4a26, { roughness: 0.45 }), blue = () => std(0x2a62c8, { roughness: 0.4 });
/** أطراف الملفين A2 من روزتة المحايد. */
export const neutrals = S => { S.add(laid([[1.9, 3.8, 1.8], [1.9, 1.4, 1.5], [1.9, -0.7, 1.2], [-4.8, -0.7, 1.2], [-4.8, -0.7, 2.1], [-4.8, -4.12, 2]], 0.13, blue()), laid([[2.95, 3.8, 1.8], [2.95, 1.4, 1.5], [2.95, -0.7, 1.2], [5.2, -0.7, 1.2], [5.2, -0.7, 2.1], [5.2, -4.12, 2]], 0.13, blue())); };

const qGame = (g, w) => {
  const S = w.S, PL = plan(S, 200); g.room = { live() {}, view() {} };
  const B = board(S), { cb, K, km, aux, mot } = B; neutrals(S);
  const heads = station(S, 'المحرك 1');
  S.add(words('المحرك 2', 3, [5.5, -15.6, 2.4], '#1d3a63', 240));
  const XB = [3.5, 7.5];
  const blocks = [0, 1].map(i => { const n = i ? ['3', '4'] : ['1', '2'], o = group(slab(2, 3.8, 1.2, 0.08, std(0x2b2f35), [0, 0, 0]), slab(1.4, 1, 0.3, 0.05, std(i ? 0x2e9e4a : 0xc62828, { roughness: 0.45 }), [0, 0, 1.3]), words(i ? 'NO' : 'NC', 1.3, [0, 0, 1.62], '#ffffff', 128)); o.scr = [1, -1].map((s, j) => { const q = screw([0, s * 1.3, 1.36], 0.32, 0.12); o.add(rod(0.39, 0.03, M.brass(), [0, s * 1.3, 1.33]), q, words(n[j], 0.8, [0.68, s * 1.3, 1.35], '#ffffff', 110)); return q; }); o.position.set(XB[i], -19, 1); S.add(o); return o; });
  const caps2 = [0xc62828, 0x2e9e4a].map((c, i) => rod(0.95, 0.8, std(c, { roughness: 0.35 }), [XB[i], -19, 4.3])), cover = group(slab(6.4, 6, 0.7, 0.3, std(0xf2c230, { roughness: 0.45 }), [5.5, -19, 3.1]), ...XB.map(x => rod(1.25, 0.35, M.steel(), [x, -19, 3.9])), ...caps2, words('المحرك 2', 3, [5.5, -16.9, 3.85], '#1d3a63', 240), words('إيقاف', 1.9, [XB[0], -21, 3.85], '#1d3a63', 180), words('تشغيل', 1.9, [XB[1], -21, 3.85], '#1d3a63', 180)); S.add(cover);
  const { M1, M2, M3 } = wired(S);
  const Mw = [ctl(RED), ctl(), ctl(), ctl(), ctl(), ctl()], P = (x, y, z) => v3(K[1][0] + x, K[1][1] + y, z), Q = (x, y, z) => v3(K[0][0] + x, K[0][1] + y, z);
  const mk = (id, k, m, root, home, lead, free, tag, name) => { const c = cord(S, { root, home, hue: 'R', lead, free, r: 0.15 }); c.body.material = m; return Object.assign(c, { id, k, tag, name }); };
  const wires = [mk('C1', 'Y1', Mw[0], [-3, 2.8, 2], [0.5, -1, 5], [0, -1, 0.4], [0.3, -1, 0.1], '1', 'الأحمر 1 القادم من القاطع'), mk('J4', 'Y4', Mw[1], [3.8, -20.3, 2.5], [2, -24.5, 5], [0, -0.6, 1], [0.4, -0.6, 0.1], '4', 'الأسود 4 من الإيقاف إلى التشغيل'), mk('H4', 'Y9', Mw[2], [3.5, -20.4, 2.3], [10, -24.8, 5], [-0.6, -0.4, 1], [0.6, 1, 0.1], '4', 'الأسود 4 من الإيقاف إلى 13'), mk('P5', 'Y5', Mw[3], [7.5, -20.3, 2.5], [9.5, -23, 5], [0, -0.6, 1], [0.6, 0.8, 0.1], '5', 'الأسود 5 من التشغيل إلى 14'), mk('J5', 'Y8', Mw[4], [5.4, -8.7, 4], [1.8, -12.5, 6], [0, -0.4, 1], [-1, -0.2, 0.1], '5', 'الكبري الأسود 5 من 14'), mk('C6', 'Y6', Mw[5], [-7.32, -7.85, 5.4], [-9.5, -12.8, 6], [-0.6, -0.3, 1], [-0.2, -1, 0.1], '6', 'الأسود 6 الخارج من 54 في K1')];
  // بعد وصوله إلى طرفه يمشي السلك في مسار مرتب حول القطع، لا فوقها
  const WAY = { C1: [[-2.83, 1.9, 1.9], [-2.83, -1.4, 1.9], [-2.83, -1.4, 0.8], [-1, -1.4, 0.8], [-1, -14, 1.2], [3.5, -14, 1.4]], J4: [[3.8, -24.4, 1.5], [12.9, -24.4, 1.5], [12.9, -13.9, 1.5], [7.5, -13.9, 1.5]], H4: [[3.5, -24.9, 1.5], [13.4, -24.9, 1.5], [13.4, -1.6, 1.5], [7.4, -1.6, 1.5], [7.4, -4, 2.6], [5.32, -4, 3]], P5: [[7.5, -23.9, 2.3], [14, -23.9, 2.3], [14, -10.8, 2.3], [7.4, -10.8, 2.4], [7.4, -10.2, 3.2], [5.6, -10.2, 3.2]], J5: [[5.4, -10.2, 4.2], [5.4, -12.4, 1.9], [0.6, -12.4, 1.9], [0.6, -12.85, 1.9], [-12.1, -12.85, 1.9], [-12.1, -4.6, 2.2], [-9.5, -4.6, 4.9], [-7.32, -4.6, 5.2]], C6: [[-7.32, -9.3, 5.2], [-8.8, -9.3, 4.6], [-8.8, -11.4, 1.9], [-0.3, -11.4, 1.9], [-0.3, -1.4, 1.2], [2.8, -1.4, 1.2]] };
  wires.forEach(c => { const plain = c.draw; let shown = false; c.draw = force => { const home = Object.keys(SEQ).find(h => SEQ[h] === c.id), done = c.at === home && holes && c.tip.distanceTo(holes.find(q => q.id === home).at()) < 0.05; if (!done) { plain(force || shown); shown = false; return; } if (shown) return; shown = true; const end = c.tip.clone().addScaledVector(c.dir, -0.8); c.body.geometry.dispose(); c.body.geometry = new T.TubeGeometry(c.curve = route([c.root.clone(), ...WAY[c.id], end, c.tip.clone()]), 260, 0.15, 8); c.end.position.copy(c.tip).addScaledVector(c.dir, 0.24); c.end.quaternion.setFromUnitVectors(UP, c.dir); }; });
  const at = (id, tag, label, dir, f, mark) => ({ id, tag, label, dir, at: f, mark });
  const holes = [at('S1', '1', 'الطرف 1 في إيقاف 2', DN, () => v3(XB[0], -17.7, 2.6)), at('P3', '3', 'الطرف 3 في تشغيل 2', DN, () => v3(XB[1], -17.7, 2.6)), at('X13', '13', 'الطرف 13 في K2', DN, () => P(1.32, 1.6, 3.2), () => P(2.6, 2.6, 3.2)), at('X14', '14', 'الطرف 14 في K2', UP, () => P(1.32, -1.6, 3.2), () => P(2.6, -2.6, 3.2)), at('K53', '53', 'الطرف 53 في K1', DN, () => Q(-1.32, 1.08, 5.3), () => Q(-2.8, 1.6, 5.4)), at('A1', 'A1', 'طرف الملف A1 في K2', DN, () => P(-1.2, 2.88, 1.95), () => P(-2.4, 3.6, 1.95))];
  g.why = { 'Y1>S1': 'دائرة المحرك 2 تبدأ بإيقافه الخاص، ومصدرها السلك 1 نفسه.', 'Y4>P3': 'ما بعد الإيقاف رقمه 4، وأول من يحتاجه ضاغط التشغيل.', 'Y9>X13': 'ومن الرقم 4 نفسه يأخذ 13، ليكون التثبيت موازيًا للضاغط.', 'Y5>X14': 'خرج التشغيل هو 5، ويلتقي مع 14: هذا هو التثبيت.', 'Y8>K53': 'السلك 5 لا يذهب إلى الملف مباشرة. يمر أولًا بنقطة من K1.', 'Y6>A1': 'بعد ⁦53-54⁩ يصل إلى ملف K2. فلا يجذب K2 إلا وK1 جاذب: هذا هو التتابع.' };
  const WV = [0, -10, 31, 31], all = [...blocks.flatMap(b => b.scr), km[1].screws['13NO'], km[1].screws['14NO'], km[1].screws.A1, aux.scr['53']];
  let st = {}, k = [0, 0], spinT = null, v = [0, 0];
  const lights = () => { const b = st.b, k1 = k[0], l = b && !st.s2, m = l && (st.p2 || k[1]); M1.emissiveIntensity = Mw[0].emissiveIntensity = b ? 0.75 : 0; M2.emissiveIntensity = b && !st.s1 ? 0.75 : 0; M3.emissiveIntensity = b && k1 ? 0.75 : 0; [Mw[1], Mw[2]].forEach(q => { q.emissiveIntensity = l ? 0.75 : 0; }); [Mw[3], Mw[4]].forEach(q => { q.emissiveIntensity = m ? 0.75 : 0; }); Mw[5].emissiveIntensity = m && k1 ? 0.75 : 0; };
  /** يحدّث الملفين من حالة الضواغط، ثم يحرّك الكونتاكتورين. */
  const update = f => { const k1 = !!(st.b && !st.s1 && (st.p1 || k[0])), k2 = !!(st.b && !st.s2 && (st.p2 || k[1]) && k1), was = [...k]; k = [k1 ? 1 : 0, k2 ? 1 : 0]; lights(); if (was[0] === k[0] && was[1] === k[1]) { f?.(); return; } g.hum(k[0] || k[1]); w.anim(0.12, q => k.forEach((n, i) => { if (n !== was[i]) { km[i].pull(n ? q : 1 - q); if (!i) aux.pull(n ? q : 1 - q); } }), () => { g.sound('clack'); f?.(); }); };
  const spin = t => { const dt = Math.min(0.05, t - (spinT ?? t)); spinT = t; v = v.map((s, i) => s + ((k[i] ? 9 : 0) - s) * (1 - Math.exp(-dt * (k[i] ? 2.2 : 0.9)))); v.forEach((s, i) => { mot[i].spin.rotation.z -= s * dt; }); };
  const fix = on => wires.forEach(c => { c.show(true); c.at = on ? Object.keys(SEQ).find(h => SEQ[h] === c.id) : ''; if (on) { const h = holes.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); } else { c.tip.copy(c.home); c.dir.copy(c.free); } c.draw(1); });
  const reset = n => { w.lights(1); w.dimTo(0); w.tick = null; st = {}; k = [0, 0]; v = [0, 0]; km.forEach(q => q.pull(0)); aux.pull(0); fix(n > 0); all.forEach(s => s.turn(1)); lights(); heads.forEach(h => { h.position.z = 3.3; }); caps2.forEach(c => { c.position.z = 4.3; }); cover.visible = false; cb.set(false); };

  const why = { name: 'لماذا التتابع؟', enter() {
    reset(0); w.view(-1, -13, 35, 53); g.notes(['K1 · موصول', () => v3(-6, -3, 6), 'src'], ['K2 · ستوصّله', () => v3(4, -3, 6), 'org']);
    g.say('سيران ناقلان: الأول يأخذ الحبوب بعيدًا، والثاني يصب عليه. لو دار الثاني والأول واقف لتكدّست الحبوب. ماذا نريد؟', ['المحرك 2 لا يعمل إلا والأول يعمل', () => { g.sound('ok'); g.say('صحيح. هذا هو التتابع. نحققه بنقطة مساعدة مفتوحة من K1 في طريق ملف K2.', ['إلى المخطط', g.next]); }], ['المحركان يعملان معًا بضغطة', () => { g.sound('dead'); g.say('هذا تشغيل معًا، لا تتابع. نريد ضاغطًا لكل محرك، مع منع الثاني قبل الأول.', ['إلى المخطط', g.next]); }]);
  } };
  const draw = { name: 'المخطط', enter() {
    reset(0); w.view(194.8, 0.4, 27.4, 22, true); PL.show({});
    const Q2 = [['دائرتان', 'كل محرك له إيقاف وتشغيل وتثبيت، مثلما تعلمت. الجديد تلامس واحد: ⁦K1 53-54⁩ قبل ملف K2.', {}, 'اضغط تشغيل 2'], ['الثاني أولًا؟', 'ضغطنا تشغيل 2 والأول واقف: وصلت الكهرباء إلى 53 ووقفت هناك.', { p2: 1 }, 'اترك الزر وشغّل الأول'], ['الأول يعمل', 'جذب K1، فأغلق معه ⁦53-54⁩. الطريق إلى K2 صار جاهزًا.', { k1: 1 }, 'اضغط تشغيل 2'], ['الثاني يعمل', 'جذب K2 وثبّت نفسه.', { k1: 1, k2: 1 }, 'أوقف الأول'], ['إيقاف الأول', 'سقط K1، ففتح ⁦53-54⁩ وسقط K2 معه. ولا يعود K2 وحده.', { s1: 1 }, 'التالي'], ['ما لم نرسمه', 'الأوفرلود محذوف من رسم هذه المرحلة للتبسيط، ولا يُحذف في الواقع: لكل محرك أوفرلود.', {}, 'إلى اللوحة']];
    const step = i => { if (i === Q2.length) { g.next(); return; } const [n, x, o, b] = Q2[i]; if (i) g.sound('clack'); PL.show(o); g.say(`${i + 1} من ${Q2.length} · ${n}\n${x}`, [b, () => step(i + 1)]); }; step(0);
  } };
  const judge = c => { const r = seqVerdict(c); if (r.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نجرّب هذا التوصيل: نشغّل الثاني أولًا، ثم الأول، ثم الثاني، ثم نوقف…'); g.sound('breaker'); w.wait(1, () => { g.sound(r.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(r, 2)); }); };
  const wa = wiring(g, w, wires, holes, judge, { name: 'توصيل دائرة المحرك 2', view: () => WV, reset() { reset(0); all.forEach(s => s.turn(0)); } });
  const go = wa.enter; wa.enter = () => { go(); g.notes(['القاطع مفصول. تأكد بالقياس قبل اللمس', () => v3(-2, 3.5, 3), 'org']); };
  const tight = { name: 'شدّ الأطراف', enter() { reset(1); all.forEach(s => s.turn(0)); tighten(g, w, '', 'شدّ أطراف دائرة المحرك 2 الثمانية.', all, () => WV).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(1); w.view(-1, -13, 35, 53); w.tick = spin;
    const press = (n, i, label, say, after, then) => { g.targets([{ id: `b${n}`, label, at: () => i < 0 ? v3(heads[n].x, -19.1, 4) : v3(XB[i], -19, 5), tap() { g.targets([]); g.sound('contact'); const h = i < 0 ? heads[n] : caps2[i], up = i < 0 ? 3.3 : 4.3; h.position.z = up - 0.25; st[n === 0 ? 's1' : n === 1 ? 'p1' : n === 2 ? 's2' : 'p2'] = 1; lights(); w.wait(0.1, () => update(() => g.say(say, ['ارفع إصبعك', () => { h.position.z = up; st[n === 0 ? 's1' : n === 1 ? 'p1' : n === 2 ? 's2' : 'p2'] = 0; update(() => g.say(after, ['التالي', then])); }]))); } }]); };
    const p1 = (s, a, f) => press(1, -1, 'تشغيل المحرك 1', s, a, f), s1 = (s, a, f) => press(0, -1, 'إيقاف المحرك 1', s, a, f), p2 = (s, a, f) => press(3, 1, 'تشغيل المحرك 2', s, a, f), s2 = (s, a, f) => press(2, 0, 'إيقاف المحرك 2', s, a, f);
    cover.visible = true; g.say('ركّبنا غطاء برأسين على ضواغط المحرك 2. ارفع القاطع.'); g.targets([{ id: 'cb', label: 'مقبض القاطع', at: () => v3(-3, 6, 4), tap() { g.targets([]); cb.set(true); st.b = 1; g.sound('breaker'); lights(); a(); } }]);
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
