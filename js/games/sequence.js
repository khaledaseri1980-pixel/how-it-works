// المرحلة 8 من دوائر التحكم: التتابع اليدوي. المحرك 2 لا يعمل إلا والمحرك 1 يعمل. لوحة مستقلة مبسّطة، والأحكام في rules.js.
import { power, sheet } from './plan.js';
import { M, T, cord, group, rod, screw, slab, v3, words } from './scene.js';
import { auxBlock, breaker, cabinet, contactor, ctl, motorStrip, route, guide, laid, motorUnit, RED, supply, tube } from './control.js';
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
export function board(S, low, solo, high) {   // solo: محرك واحد في الوسط، وقدرة K2 تُترك للمرحلة
  const C = cabinet(S, 10, low, high), { Q1, terms } = supply(S, C), cb = breaker('C6'); cb.position.set(-3, C.RY[0], 0.75); S.add(cb, tube([[-5.08, 9.2, 1.9], [-4.9, 10.6, 2.4], [-3.5, 10.7, 2.3], [-3, 9.2, 1.8]], 0.15, brown()), tube([[2, 11.3, 1.6], [2, 10.2, 1.8], [1.9, 9.2, 1.8], [1.9, 8.2, 1.8]], 0.15, blue()));
  const K = [[-6, C.RY[1], 0.75], [4, C.RY[1], 0.75]], km = K.map((p, i) => { const k = contactor(); k.position.set(...p); S.add(k, words(`K${i + 1}`, 1.6, [p[0] + 2.8, p[1] + 1, 1.2], '#1d3a63', 160)); return k; });
  const aux = auxBlock(); aux.position.set(K[0][0], K[0][1], K[0][2] + 3.6); S.add(aux);
  // القدرة: من الثلاثي إلى 1 و3 و5 عبر المجرى العلوي، ومن أسفل الكونتاكتور إلى المحرك عبر المجرى السفلي ثم الطولي
  // قاعدة المجاري هنا: الأفقي منخفض (z ‏0.55 أو 1.2) ولكل سلك ارتفاعه، والرأسي يعبر فوقه، فلا يتقاطع سلكان
  const Ks = solo ? [K[0]] : K; Ks.forEach((p, i) => [-1.32, -0.44, 0.44].forEach((x, j) => { const q = -8.1 + j * 1.4, y = (i ? 0.5 : -0.4) - j * 0.3, X = p[0] + x, a = q + (i ? 0.17 : -0.17); S.add(laid([[q, 2.8, 1.8], [a, 1.9, 1.9], [a, y, 1.9], [a, y, 0.55], [X, y, 0.55], [X, y, 2.3], [X, -3.2, 2.8], [X, p[1] + 1.6, 3.2]], 0.14, brown())); }));
  const mot = (solo ? [-1] : [-7, 7]).map((x, i) => { const o = motorUnit([0, 0, 0]); o.scale.setScalar(0.55); o.position.set(x, -36, 0.5); o.link('Y'); o.lid(true); S.add(o, words(solo ? 'المحرك' : `محرك ${i + 1}`, 3, [x, -40.2, 1], '#1d3a63', 240)); return o; });
  // من أسفل كل كونتاكتور عبر المجرى إلى كنكتور محركه على السكة السفلية، ثم إلى الجلبة. الكنكتور الجانبي للتحكم وحده
  Ks.forEach((p, i) => { const F = motorStrip(S, i ? 10.4 : -0.4, ['U', 'V', 'W'].map(t => t + (i + 1))); [-1.32, -0.44, 0.44].forEach((x, j) => { const y = (i ? -13.5 : -12.45) + j * 0.35, b = -24.3 - j * 0.35, a = p[0] + x, gx = (solo ? -2 : i ? 6 : -6) + (j - 1) * 0.32;
    S.add(laid([[a, p[1] - 1.6, 3.2], [a, -11, 2.9], [a, y, 2.9], [a, y, 0.55], [F.x(j), y, 0.55], ...F.top(j)], 0.13, brown()), laid([...F.out(j), [F.x(j), b, 0.55], [gx, b, 0.55], [gx, -27.2, 1.4], [gx, -29, 2.4]], 0.13, brown())); }); });
  (solo ? [[-2, -1.8, -3.2]] : [[-6, -6.2, -4.8], [6, 6.2, 4.8]]).forEach(([a, b, c]) => S.add(tube([[a, -29.4, 2.4], [a, -31, 2.4], [b, -33, 1.6], [c, -34.4, 2]], 0.4, std(0x30343a, { roughness: 0.7 }))));
  return { C, Q1, cb, terms, K, km, aux, mot };
}
export const BY = -15.5, LANE = i => -18.4 - i * 0.4;   // ارتفاع الضواغط على الباب، ومسار كل سلك تحتها
/** ضواغط على الباب، لكل محرك زوج. الإحداثيات بإحداثيات المشهد والباب مفتوح تمامًا. الأسلاك تصلها من الكنكتور الجانبي السفلي حرّة عند المفصلات. */
export function doorPanel(S, C, pairs) {
  const D = C.door, H = D.position.x, UPZ = D.position.z - 5, dw = group(), dz = group(), ropes = []; let ajar = 0; dw.position.set(-H, 6, -D.position.z); dz.position.z = UPZ; D.add(dw); dw.add(dz);
  const plate = (t, wd, x, y, z, back) => { const o = words(t, wd, [x, y, z], '#1d3a63', 300); if (back) o.rotation.y = Math.PI; dz.add(o); };
  const sets = pairs.map(([title, x]) => { const c = (x[0] + x[1]) / 2; plate(title, 4.6, c, BY + 5.2, 5.7); plate(title, 4.6, c, BY + 3.9, 4.96, true);
    return [0xc62828, 0x2e9e4a].map((hue, i) => {
      const cap = rod(0.86, 0.75, std(hue, { roughness: 0.35 }), [0, 0, -0.55]), o = group(rod(1.2, 0.35, M.steel(), [0, 0, -0.18]), cap); o.position.set(x[i], BY, 5); dz.add(o, rod(1.02, 0.62, M.dark(), [x[i], BY, 5.25]), slab(2.9, 3, 0.55, 0.15, std(0x3a4048), [x[i], BY, 5.55])); plate(i ? 'تشغيل' : 'إيقاف', 2.3, x[i], BY + 1.95, 4.96, true);
      const b = group(slab(1.9, 3.3, 1.5, 0.08, std(0x2b2f35), [0, 0, 0.6]), slab(1.3, 1, 0.3, 0.05, std(hue, { roughness: 0.45 }), [0, 0, 2.1]), words(i ? 'NO' : 'NC', 1.2, [0, 0, 2.42], '#ffffff', 128)), scr = [1, -1].map((s, j) => { const q = screw([0, s * 1.15, 2.14], 0.3, 0.12); b.add(rod(0.37, 0.03, M.brass(), [0, s * 1.15, 2.11]), q, words((i ? ['3', '4'] : ['1', '2'])[j], 0.75, [0.62, s * 1.15, 2.13], '#ffffff', 110)); return q; }); b.position.set(x[i], BY, 6.1); dz.add(b);
      return { x: x[i], scr, push(k) { cap.position.z = k ? -0.3 : -0.55; }, at: () => dz.localToWorld(v3(x[i], BY, 3.9)) }; }); });
  /** سلك حر من فتحة الكنكتور i إلى ظهر الباب، ثم في مساره إلى x. ينثني مع حركة الباب. */
  const rope = (m, i, x) => { const a = v3(...C.down.pt(i, -3.1)), d = v3(H + 3.4, LANE(i), 6.2), bend = new T.Mesh(new T.BufferGeometry(), m); bend.castShadow = true; S.add(bend); dz.add(laid([d.toArray(), [x, LANE(i), 6.2]], 0.13, m));
    ropes.push(() => { const e = dz.localToWorld(d.clone()), dy = a.y - 0.95 - i * 0.42, p = [a, v3(a.x + 0.05, dy + 0.45, a.z), v3(H - 0.85, dy, a.z + 0.55), v3(H - 0.8, (dy + e.y) / 2 - 0.5, 5.5 + i * 0.34), v3(H - 0.5, e.y - 0.35, 7.3 + i * 0.3).lerp(e, 0.15), e]; bend.geometry.dispose(); bend.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'centripetal'), 44, 0.13, 8); }); };
  /** زوج موصول: 1 إلى أعلى الإيقاف، و2 من أسفله، وكبري إلى أعلى التشغيل، و3 من أسفل التشغيل. n: أول طرف في الكنكتور. */
  const join = (p, n, [a, b, c]) => { const [s, t] = p.map(q => q.x), z = 6.2; rope(a, n, s - 1.9); rope(b, n + 1, s); rope(c, n + 2, t);
    dz.add(laid([[s - 1.9, LANE(n), z], [s - 1.9, BY + 2.6, z], [s, BY + 2.6, z], [s, BY + 1.7, 7.1]], 0.13, a), laid([[s, LANE(n + 1), z], [s, BY - 2.4, z + 0.3], [s, BY - 1.7, 7.1]], 0.13, b), laid([[t, LANE(n + 2), z], [t, BY - 2.4, z + 0.3], [t, BY - 1.7, 7.1]], 0.13, c), laid([[s + 0.35, BY - 1.7, 7.2], [s + 0.35, BY - 2.4, 7], [(s + t) / 2, BY - 2.4, 6.8], [(s + t) / 2, BY + 2.6, 6.5], [t, BY + 2.6, 6.5], [t, BY + 1.7, 7.1]], 0.13, b)); };
  const turn = a => { D.rotation.y = -a; D.updateMatrixWorld(true); ajar = (1 + Math.cos(a)) / 2; ropes.forEach(f => f()); }, glass = k => C.skin.forEach(m => { m.transparent = k < 1; m.opacity = k; m.depthWrite = k === 1; m.needsUpdate = true; });
  return { sets, dw, dz, zz: z => z + UPZ, rope, join, turn, glass, swing(w, a, f) { const b = Math.abs(D.rotation.y); w.anim(1.3, k => turn(b + (a - b) * k), f); } };
}
/** بداية التشغيل: الثلاثي، ثم قاطع التحكم والباب مفتوح، ثم إغلاق الباب. بعده يأتي الضاغط. */
export function energize(g, w, { Q1, cb }, DP, FV, live, then) {
  const lift = (id, label, x, q, f) => g.targets([{ id, label, at: () => v3(x, 6, 4), tap() { g.targets([]); q.set(true); g.sound('breaker'); f(); } }]);
  w.view(-3, 2, 18, 18); g.say('اكتمل التوصيل. ارفع القاطع الثلاثي أولًا: دائرة القدرة.');
  lift('q1', 'مقبض القاطع الثلاثي', -6.7, Q1, () => { g.say('والآن قاطع التحكم C6.'); lift('cb', 'مقبض قاطع التحكم', -3, cb, () => { live();
    g.say('وصلت الكهرباء، ولم يعمل شيء قبل الضغط. نغلق الباب، ونراه شفافًا لتتابع ما خلفه.', ['أغلق الباب', () => { g.say('…'); w.view(...FV); DP.swing(w, Math.PI, () => { DP.glass(0.16); g.sound('snap'); then(); }); }]); }); });
}
/** داخل اللوحة: كل سلك من المجرى إلى فتحة الكنكتور الجانبي العليا. n: موضعه في المجرى الطولي، i: فتحة الكنكتور. */
export const toStrip = (C, n, i) => { const x = 14.7 - n * 0.35, b = -14.5 - n * 0.3, a = C.down.pt(i, 3.1); return { x, way: [[x, b, 1.2], [15.4, b, 1.2], [15.4, b, a[2]], [a[0], b, a[2]]], hole: C.down.pt(i, 2.2) }; };
/** دائرة K1 الموصولة: 1 من القاطع إلى الكنكتور، و2 من 13، و3 من A1، كلها عبر المجاري إلى الكنكتور ثم الباب. */
export function wired(S, C) {
  const M1 = ctl(RED), M2 = ctl(), M3 = ctl(), end = (n, i) => { const q = toStrip(C, n, i); return [...q.way, ...C.down.via(i)]; };
  S.add(laid([[-3, 2.8, 1.8], [-3.17, 1.9, 1.9], [-3.17, -1.3, 1.9], [-3.17, -1.3, 0.55], [14.7, -1.3, 0.55], [14.7, -1.3, 1.2], ...end(0, 0)], 0.13, M1));
  S.add(laid([[-4.68, -5.4, 3.2], [-1.6, -5.4, 3.2], [-1.6, -5.4, 1.2], [-1.6, -13.75, 1.2], [13.3, -13.75, 1.2], ...end(4, 1)], 0.13, M2));
  S.add(laid([[-7.3, -4.12, 2], [-7.3, -2.5, 0.55], [-12.6, -2.5, 0.55], [-12.6, -2.5, 1.2], [-12.6, -14.1, 1.2], [12.95, -14.1, 1.2], ...end(5, 2)], 0.13, M3));
  S.add(laid([[-4.68, -8.6, 3.2], [-4.68, -9.3, 3], [-2.6, -9.3, 3], [-2.6, -9.3, 1.2], [-2.6, -2.5, 1.2], [-6.9, -2.5, 1.2], [-6.9, -4.12, 2.2]], 0.12, M3));
  return { M1, M2, M3 };
}
const brown = () => std(0x7b4a26, { roughness: 0.45 }), blue = () => std(0x2a62c8, { roughness: 0.4 });
/** أطراف الملفين A2 من روزتة المحايد. */
export const neutrals = S => { S.add(laid([[1.9, 3.8, 1.8], [1.9, 1.4, 1.5], [1.9, -0.7, 1.2], [-4.8, -0.7, 1.2], [-4.8, -0.7, 2.1], [-4.8, -4.12, 2]], 0.13, blue()), laid([[2.95, 3.8, 1.8], [2.95, 1.4, 1.5], [2.95, -0.7, 1.2], [5.2, -0.7, 1.2], [5.2, -0.7, 2.1], [5.2, -4.12, 2]], 0.13, blue())); };

const qGame = (g, w) => {
  const S = w.S, PL = plan(S, 200); g.room = { live() {}, view() {} };
  const B = board(S, ['1', '2', '3', '1', '4', '5', '6']), { C, cb, K, km, aux, mot } = B; neutrals(S);
  // الضواغط كلها على الباب: زوج المحرك 1 موصول، وزوج المحرك 2 يوصّله اللاعب عبر الكنكتور الجانبي
  const DP = doorPanel(S, C, [['المحرك 1', [27.5, 31.2]], ['المحرك 2', [36, 39.7]]]), { zz } = DP, [one, two] = DP.sets, heads = [...one, ...two], { M1, M2, M3 } = wired(S, C); DP.join(one, 0, [M1, M2, M3]);
  const Mc = ctl(RED), m4 = ctl(), m5 = ctl(), mJ = ctl(), m6 = ctl(), P = (x, y, z) => v3(K[1][0] + x, K[1][1] + y, z), Q = (x, y, z) => v3(K[0][0] + x, K[0][1] + y, z);
  const mk = (sc, id, k, m, root, home, lead, free, tag, name) => { const c = cord(sc, { root, home, hue: 'R', lead, free, r: 0.14 }); c.body.material = m; return Object.assign(c, { id, k, tag, name }); };
  const at = (id, tag, label, dir, f, mark) => ({ id, tag, label, dir, at: f, mark });
  // 1) داخل اللوحة: أطراف K2 ونقطة K1. السلكان 4 و5 يمشيان في المجرى نحو الكنكتور
  const T1 = toStrip(C, 1, 3), T4 = toStrip(C, 2, 4), T5 = toStrip(C, 3, 5);
  S.add(laid([[-3, 2.8, 2], [-2.83, 1.9, 1.9], [-2.83, -1.65, 1.9], [-2.83, -1.65, 0.55], [T1.x, -1.65, 0.55], [T1.x, -1.65, 1.2], [T1.x, -12.4, 1.2]], 0.13, Mc), laid([[7.4, -12.6, 1.2], [7.4, -13.05, 1.2], [T4.x, -13.05, 1.2], [T4.x, -13.5, 1.2]], 0.13, m4), laid([[6.9, -12.9, 1.2], [6.9, -13.4, 1.2], [T5.x, -13.4, 1.2], [T5.x, -13.9, 1.2]], 0.13, m5));
  const wCab = [mk(S, 'W4', 'Y4', m4, [7.4, -12.6, 1.2], [9.6, -3.6, 5], [0, 0.6, 1], [-0.4, 1, 0.1], '4', 'الأسود 4 القادم من ضاغط إيقاف 2 على الباب'), mk(S, 'W5', 'Y5', m5, [6.9, -12.9, 1.2], [9.8, -9.6, 5], [0, 0.6, 1], [-0.4, 1, 0.1], '5', 'الأسود 5 القادم من ضاغط تشغيل 2 على الباب'), mk(S, 'J5', 'Y8', mJ, [5.4, -8.7, 4], [1.2, -12.6, 6], [0, -0.4, 1], [-1, -0.2, 0.1], '5', 'الكبري الأسود 5 من 14'), mk(S, 'C6', 'Y6', m6, [-7.32, -7.85, 5.4], [-9.3, -12.4, 6], [-0.6, -0.3, 1], [-0.2, -1, 0.1], '6', 'الأسود 6 الخارج من 54 في K1')];
  const hCab = [at('X13', '13', 'الطرف 13 في K2', DN, () => P(1.32, 1.6, 3.2), () => P(2.6, 2.6, 3.2)), at('X14', '14', 'الطرف 14 في K2', UP, () => P(1.32, -1.6, 3.2), () => P(2.6, -2.6, 3.2)), at('K53', '53', 'الطرف 53 في K1', DN, () => Q(-1.32, 1.08, 5.3), () => Q(-2.8, 1.6, 5.4)), at('A1', 'A1', 'طرف الملف A1 في K2', DN, () => P(-1.2, 2.88, 1.95), () => P(-2.4, 3.6, 1.95))];
  guide(wCab[0], hCab[0], [[7.4, -4.4, 1.2], [7.4, -4.4, 3], [5.32, -4.4, 3.1]], 0.5); guide(wCab[1], hCab[1], [[6.9, -10.2, 1.4], [6.9, -10.2, 3.1], [5.4, -10.2, 3.2]], 0.6);
  guide(wCab[2], hCab[2], [[5.4, -10.2, 4.2], [5.4, -12.4, 1.9], [0.6, -12.4, 1.9], [0.6, -12.85, 1.9], [-12.1, -12.85, 1.9], [-12.1, -4.6, 2.2], [-9.5, -4.6, 4.9], [-7.32, -4.6, 5.2]], 0.8); guide(wCab[3], hCab[3], [[-7.32, -9.3, 5.2], [-8.8, -9.3, 4.6], [-8.8, -11.4, 1.9], [-0.3, -11.4, 1.9], [-0.3, -1.4, 1.2], [2.8, -1.4, 1.2]], 0.8);
  // 2) إلى الكنكتور: 1 من القاطع، و4 من 13، و5 من 14
  const wCon = [['C1', 'Y1', Mc, T1, -12.4, [12.6, -11.6, 4.6], '1', 'الأحمر 1 القادم من القاطع'], ['C4', 'Z4', m4, T4, -13.5, [13.4, -12.7, 6.2], '4', 'الأسود 4 القادم من 13 في K2'], ['C5', 'Z5', m5, T5, -13.9, [13.8, -14.1, 7.2], '5', 'الأسود 5 القادم من 14 في K2']].map(([id, k, m, t, y, home, tag, name]) => mk(S, id, k, m, [t.x, y, 1.2], home, [-0.3, -0.3, 1], [0.6, -0.6, 0.1], tag, name));
  const hCon = [['T1', '1', 3, T1], ['T4', '4', 4, T4], ['T5', '5', 5, T5]].map(([id, tag, i, t]) => at(id, tag, `الطرف ${tag} في الكنكتور الجانبي`, DN, () => v3(...t.hole), () => v3(...t.hole).add(v3(0, 1.9 + (i === 4 ? 0.9 : 0), 0))));
  [T1, T4, T5].forEach((t, i) => guide(wCon[i], hCon[i], t.way, 0.2));
  // 3) من الكنكتور إلى الباب
  const [XS, XP] = two.map(q => q.x); [Mc, m4, m5].forEach((m, i) => { DP.rope(m, i + 3, 33.4); S.add(laid(C.down.via(i + 3).slice(1), 0.13, m)); });
  const dr = i => [33.4, LANE(i), zz(6.2)], wDoor = [mk(DP.dw, 'D1', 'V1', Mc, dr(3), [33.9, -13.4, zz(8.3)], [0.3, 0.2, 1], [0.3, 1, 0.1], '1', 'الأحمر 1 القادم من الطرف 1 في الكنكتور الجانبي'), mk(DP.dw, 'D4', 'V4', m4, dr(4), [33.4, -22.6, zz(8.3)], [0.4, -0.3, 1], [0.6, 0.6, 0.1], '4', 'الأسود 4 القادم من الطرف 4 في الكنكتور الجانبي'), mk(DP.dw, 'J4', 'V9', m4, [XS + 0.35, BY - 1.7, zz(7.2)], [37.85, -20.6, zz(8.3)], [0.2, -1, 0.3], [0.2, 1, 0.1], '4', 'الكبري الأسود 4 بين الضاغطين'), mk(DP.dw, 'D5', 'V5', m5, dr(5), [41.6, -21.8, zz(8.3)], [0.6, -0.4, 1], [0, 1, 0.1], '5', 'الأسود 5 القادم من الطرف 5 في الكنكتور الجانبي')];
  const hDoor = [['S1', '1', 'الطرف 1 في إيقاف 2', XS, 1], ['S2', '2', 'الطرف 2 في إيقاف 2', XS, -1], ['P3', '3', 'الطرف 3 في تشغيل 2', XP, 1], ['P4', '4', 'الطرف 4 في تشغيل 2', XP, -1]].map(([id, tag, label, x, q]) => at(id, tag, label, q > 0 ? DN : UP, () => v3(x, BY + q * 1.75, zz(7))));
  guide(wDoor[0], hDoor[0], [[34.1, LANE(3), zz(6.2)], [34.1, BY + 2.6, zz(6.2)], [XS, BY + 2.6, zz(6.3)]], 0.3); guide(wDoor[1], hDoor[1], [[XS, LANE(4), zz(6.2)], [XS, BY - 2.6, zz(6.4)]], 0.3); guide(wDoor[2], hDoor[2], [[XS + 0.35, BY - 2.4, zz(7.1)], [37.85, BY - 2.4, zz(6.8)], [37.85, BY + 2.6, zz(6.5)], [XP, BY + 2.6, zz(6.5)]], 0.3); guide(wDoor[3], hDoor[3], [[XP, LANE(5), zz(6.2)], [XP, BY - 2.6, zz(6.4)]], 0.3);
  g.why = { 'Y4>X13': 'السلك 4 هو ما بعد إيقاف 2. يأتي من الباب عبر الكنكتور الجانبي إلى 13، ليكون التثبيت موازيًا لضاغط التشغيل.', 'Y5>X14': 'السلك 5 هو خرج التشغيل. يأتي من الباب عبر الكنكتور الجانبي، ويلتقي مع 14: هذا هو التثبيت.', 'Y8>K53': 'السلك 5 لا يذهب إلى الملف مباشرة. يمر أولًا بنقطة من K1.', 'Y6>A1': 'بعد ⁦53-54⁩ يصل إلى ملف K2. فلا يجذب K2 إلا وK1 جاذب: هذا هو التتابع.',
    'Y1>T1': 'السلك من القاطع يمشي في المجرى وينتهي هنا. والكنكتور الجانبي قريب من الباب، فيكمل منه إلى الضاغط سلك قصير.', 'Z4>T4': 'من 13 إلى المجرى ثم إلى هنا، بدل سلك يعبر اللوحة كلها إلى الباب.', 'Z5>T5': 'من 14 إلى المجرى ثم إلى هنا. رقم الطرف هو رقم السلك، فيسهل التتبّع.',
    'V1>S1': 'دائرة المحرك 2 تبدأ بإيقافه الخاص، ومصدرها السلك 1 نفسه.', 'V4>S2': 'ما بعد الإيقاف رقمه 4. يرجع من هنا إلى الكنكتور الجانبي، ثم إلى 13.', 'V9>P3': 'كبري قصير يعطي الرقم 4 نفسه لضاغط التشغيل المجاور.', 'V5>P4': 'خرج التشغيل هو 5. يرجع إلى الكنكتور الجانبي، ثم إلى 14 و53.' };
  const WV = [-0.4, -7.6, 23, 17], CV = [15.9, -16.2, 5.6, 5.6, false, 4, 2.7], DV = [37.1, -16.6, 16, 13], FV = [-1, -13, 35, 53], cScr = [km[1].screws['13NO'], km[1].screws['14NO'], km[1].screws.A1, aux.scr['53']], dScr = two.flatMap(q => q.scr), all = [...cScr, ...dScr];
  let st = {}, k = [0, 0], spinT = null, v = [0, 0];
  const lights = () => { const b = st.b, k1 = k[0], l = b && !st.s2, m = l && (st.p2 || k[1]); M1.emissiveIntensity = Mc.emissiveIntensity = b ? 0.75 : 0; M2.emissiveIntensity = b && !st.s1 ? 0.75 : 0; M3.emissiveIntensity = b && k1 ? 0.75 : 0; m4.emissiveIntensity = l ? 0.75 : 0; [m5, mJ].forEach(q => { q.emissiveIntensity = m ? 0.75 : 0; }); m6.emissiveIntensity = m && k1 ? 0.75 : 0; };
  /** يحدّث الملفين من حالة الضواغط، ثم يحرّك الكونتاكتورين. */
  const update = f => { const k1 = !!(st.b && !st.s1 && (st.p1 || k[0])), k2 = !!(st.b && !st.s2 && (st.p2 || k[1]) && k1), was = [...k]; k = [k1 ? 1 : 0, k2 ? 1 : 0]; lights(); if (was[0] === k[0] && was[1] === k[1]) { f?.(); return; } g.hum(k[0] || k[1]); w.anim(0.12, q => k.forEach((n, i) => { if (n !== was[i]) { km[i].pull(n ? q : 1 - q); if (!i) aux.pull(n ? q : 1 - q); } }), () => { g.sound('clack'); f?.(); }); };
  const spin = t => { const dt = Math.min(0.05, t - (spinT ?? t)); spinT = t; v = v.map((s, i) => s + ((k[i] ? 9 : 0) - s) * (1 - Math.exp(-dt * (k[i] ? 2.2 : 0.9)))); v.forEach((s, i) => { mot[i].spin.rotation.z -= s * dt; }); };
  const fix = (cs, hs, map, on) => cs.forEach(c => { c.show(true); c.at = on ? Object.keys(map).find(h => map[h] === c.id) : ''; if (on) { const h = hs.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); } else { c.tip.copy(c.home); c.dir.copy(c.free); } c.draw(1); });
  /** n: كم خطوة توصيل اكتملت (داخل اللوحة، ثم الكنكتور، ثم الباب). shut: الباب مغلق وشفاف. */
  const reset = (n, shut) => { w.lights(1); w.dimTo(0); w.tick = null; st = {}; k = [0, 0]; v = [0, 0]; km.forEach(q => q.pull(0)); aux.pull(0); DP.turn(shut ? Math.PI : 0); DP.glass(shut ? 0.16 : 1); fix(wCab, hCab, SEQ.cab, n > 0); fix(wCon, hCon, SEQ.con, n > 1); fix(wDoor, hDoor, SEQ.door, n > 2); all.forEach(s => s.turn(1)); lights(); heads.forEach(h => h.push(0)); cb.set(false); B.Q1.set(false); };

  const why = { name: 'لماذا التتابع؟', enter() {
    reset(0, 1); [...wCab, ...wCon, ...wDoor].forEach(c => c.show(false)); w.view(...FV); g.notes(['K1 · موصول', () => v3(-6, -3, 6), 'src'], ['K2 · ستوصّله', () => v3(4, -3, 6), 'org']);
    g.say('سيران ناقلان: الأول يأخذ الحبوب بعيدًا، والثاني يصب عليه. لو دار الثاني والأول واقف لتكدّست الحبوب. ماذا نريد؟', ['المحرك 2 لا يعمل إلا والأول يعمل', () => { g.sound('ok'); g.say('صحيح. هذا هو التتابع. نحققه بنقطة مساعدة مفتوحة من K1 في طريق ملف K2.', ['إلى المخطط', g.next]); }], ['المحركان يعملان معًا بضغطة', () => { g.sound('dead'); g.say('هذا تشغيل معًا، لا تتابع. نريد ضاغطًا لكل محرك، مع منع الثاني قبل الأول.', ['إلى المخطط', g.next]); }]);
  } };
  const draw = { name: 'المخطط', enter() {
    reset(0); w.view(194.8, 0.4, 27.4, 22, true); PL.show({});
    const Q2 = [['دائرتان', 'كل محرك له إيقاف وتشغيل وتثبيت، مثلما تعلمت. الجديد تلامس واحد: ⁦K1 53-54⁩ قبل ملف K2.', {}, 'اضغط تشغيل 2'], ['الثاني أولًا؟', 'ضغطنا تشغيل 2 والأول واقف: وصلت الكهرباء إلى 53 ووقفت هناك.', { p2: 1 }, 'اترك الزر وشغّل الأول'], ['الأول يعمل', 'جذب K1، فأغلق معه ⁦53-54⁩. الطريق إلى K2 صار جاهزًا.', { k1: 1 }, 'اضغط تشغيل 2'], ['الثاني يعمل', 'جذب K2 وثبّت نفسه.', { k1: 1, k2: 1 }, 'أوقف الأول'], ['إيقاف الأول', 'سقط K1، ففتح ⁦53-54⁩ وسقط K2 معه. ولا يعود K2 وحده.', { s1: 1 }, 'التالي'], ['ما لم نرسمه', 'الأوفرلود محذوف من رسم هذه المرحلة للتبسيط، ولا يُحذف في الواقع: لكل محرك أوفرلود.', {}, 'إلى اللوحة']];
    const step = i => { if (i === Q2.length) { g.next(); return; } const [n, x, o, b] = Q2[i]; if (i) g.sound('clack'); PL.show(o); g.say(`${i + 1} من ${Q2.length} · ${n}\n${x}`, [b, () => step(i + 1)]); }; step(0);
  } };
  const judge = back => c => { const r = seqVerdict({ ...SEQ.cab, ...SEQ.con, ...SEQ.door, ...c }); if (r.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نجرّب هذا التوصيل: نشغّل الثاني أولًا، ثم الأول، ثم الثاني، ثم نوقف…'); g.sound('breaker'); w.wait(1, () => { g.sound(r.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(r, back)); }); };
  const off = (s, p) => { const go = s.enter; s.enter = () => { go(); g.notes(['القاطع مفصول. تأكد بالقياس قبل اللمس', () => v3(...p), 'org']); }; return s; };
  const wa = off(wiring(g, w, wCab, hCab, judge(2), { name: 'داخل اللوحة', view: () => WV, reset() { reset(0); cScr.forEach(s => s.turn(0)); } }), [-2, 3.5, 3]);
  const wb = wiring(g, w, wCon, hCon, judge(3), { name: 'إلى الكنكتور الجانبي', view: () => CV, reset() { reset(1); } });
  const wc = wiring(g, w, wDoor, hDoor, judge(4), { name: 'من الكنكتور الجانبي إلى الضاغطين', view: () => DV, reset() { reset(2); dScr.forEach(s => s.turn(0)); } });
  const tight = { name: 'شدّ الأطراف', enter() { reset(3); all.forEach(s => s.turn(0)); tighten(g, w, '', 'شدّ أطراف K2 ونقطة K1.', cScr, () => [-0.4, -6.6, 18, 12], () => tighten(g, w, '', 'والآن أطراف الضاغطين على الباب.', dScr, () => [37.4, BY, 9, 8]).enter()).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(3); w.view(4, -10, 40, 48); w.tick = spin;
    const press = (n, label, say, after, then) => { g.targets([{ id: `b${n}`, label, at: heads[n].at, tap() { g.targets([]); g.sound('contact'); const h = heads[n]; h.push(1); st[n === 0 ? 's1' : n === 1 ? 'p1' : n === 2 ? 's2' : 'p2'] = 1; lights(); w.wait(0.1, () => update(() => g.say(say, ['ارفع إصبعك', () => { h.push(0); st[n === 0 ? 's1' : n === 1 ? 'p1' : n === 2 ? 's2' : 'p2'] = 0; update(() => g.say(after, ['التالي', then])); }]))); } }]); };
    const p1 = (s, a, f) => press(1, 'تشغيل المحرك 1', s, a, f), s1 = (s, a, f) => press(0, 'إيقاف المحرك 1', s, a, f), p2 = (s, a, f) => press(3, 'تشغيل المحرك 2', s, a, f), s2 = (s, a, f) => press(2, 'إيقاف المحرك 2', s, a, f);
    energize(g, w, B, DP, FV, () => { st.b = 1; lights(); }, () => a());
    const a = () => { g.say('جرّب العكس: اضغط تشغيل المحرك 2 أولًا.'); p2('لم يحدث شيء: ⁦53-54⁩ في K1 مفتوح.', 'هذا هو المطلوب.', b); };
    const b = () => { g.say('الآن شغّل المحرك 1.'); p1('جذب K1 ودار المحرك 1.', 'ثبّت نفسه.', c); };
    const c = () => { g.say('والآن المحرك 2.'); p2('جذب K2 ودار المحرك 2.', 'المحركان يعملان.', d); };
    const d = () => { g.say('أوقف المحرك 1، وراقب الثاني.'); s1('سقط K1، وسقط K2 معه.', 'توقف المحركان معًا، فلا يصب الثاني على سير واقف.', e); };
    const e = () => { g.say('شغّل المحرك 1 من جديد.'); p1('دار المحرك 1 وحده.', 'المحرك 2 لم يعد من نفسه.', f); };
    const f = () => { g.say('شغّل المحرك 2.'); p2('دار.', 'والآن أوقف الثاني وحده.', h); };
    const h = () => { g.say('اضغط إيقاف المحرك 2.'); s2('توقف المحرك 2 فقط.', 'الأول مستمر: التتابع في اتجاه واحد.', () => g.win({ title: 'التتابع اليدوي يعمل', text: 'نقطة ⁦53-54⁩ من K1 في طريق ملف K2: لا يعمل الثاني إلا والأول يعمل، وإيقاف الأول يوقف الاثنين. المرحلة القادمة: التتابع الآلي بمؤقت.' })); };
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); g.meter(); w.tick = null; f(); }; return s; };
  return [why, draw, wa, wb, wc, tight, run].map(plain);
};
export const SEQUENCE = { manualseq: { holes: [], build: qGame } };
