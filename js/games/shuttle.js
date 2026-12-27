// المرحلة 13 من دوائر التحكم: عكس دوران المحرك بنهاية المشوار. عربة تذهب وترجع بين مفتاحين. الأحكام في rules.js.
import { sheet } from './plan.js';
import { M, cord, group, rod, screw, slab, v3, words } from './scene.js';
import { auxBlock, ctl, guide, laid, RED, tube } from './control.js';
import { board, doorPanel, energize, neutrals, toStrip, BY, LANE } from './sequence.js';
import { buttons, powerPlan } from './reverse.js';
import { SHUT, shutVerdict } from './rules.js';
import { tighten, wiring } from './levels.js';

const std = M.std, UP = v3(0, 1, 0), DN = v3(0, -1, 0), brown = () => std(0x7b4a26, { roughness: 0.45 });

/** المخطط: في كل فرع تشغيل وتثبيت ومفتوح مفتاح الطرف الآخر، ثم مغلق مفتاح طرفه، ثم مغلق الكونتاكتور الآخر. */
function plan(S, X) {
  const d = sheet(S, X, 22.8, 22), pw = powerPlan(S, X, 22.8), a = -8.4, b = 2.4;
  d.end('L', a, 10.9); d.wire('L', [a, 10.7], [a, 10.3]); d.contact('cb', a, 9.7, { act: 'cut', name: 'C6', t: ['1', '2'] }); d.wire('1', [a, 9.1], [a, 7.6]);
  d.contact('s1', a, 7, { kind: 'nc', act: 'push', name: 'إيقاف', hue: '#ff8a8a', t: ['1', '2'] }); d.wire('2', [a, 6.4], [a, 4.4]); d.wire('2', [a, 5.2], [b + 6.9, 5.2], [b + 6.9, 4.4]); [a + 3, a + 6.9, b, b + 3].forEach(x => { d.wire('2', [x, 5.2], [x, 4.4]); d.dot('2', x, 5.2); }); d.dot('2', a, 5.2);
  [[a, 'pf', 'h1', 'o2', 'n1', 'i1', 'c1', 'أمام', 'LS1', 'LS2', 'K1', 'K2', '3', '4', '7'], [b, 'pr', 'h2', 'o1', 'n2', 'i2', 'c2', 'خلف', 'LS2', 'LS1', 'K2', 'K1', '5', '6', '8']].forEach(([x, p, h, o, n, i, c, me, own, far, k, ok, A, B, C]) => {
    d.contact(p, x, 3.8, { act: 'push', name: me, hue: '#7fe0a0', t: ['3', '4'] }); d.contact(h, x + 3, 3.8, { name: k, t: ['13', '14'] }); d.contact(o, x + 6.9, 3.8, { act: 'limit', name: far, hue: '#ffc27a', t: ['13', '14'] });
    d.wire(A, [x, 3.2], [x, 1.2]); [3, 6.9].forEach(q => d.wire(A, [x + q, 3.2], [x + q, 2.2], [x, 2.2])); d.dot(A, x, 2.2); d.dot(A, x + 3, 2.2);
    d.contact(n, x, 0.6, { kind: 'nc', act: 'limit', name: own, hue: '#ffc27a', t: ['21', '22'] }); d.wire(B, [x, 0], [x, -1.8]); d.contact(i, x, -2.4, { kind: 'nc', name: ok, t: ['61', '62'] }); d.wire(C, [x, -3], [x, -5.2]); d.coil(c, x, -5.8, k); d.wire('N', [x, -6.4], [x, -8.4]);
    d.num(A, x - 0.7, 2.1); d.num(B, x - 0.7, -1.2); d.num(C, x - 0.7, -4.1); });
  d.wire('N', [-9.8, -8.4], [b, -8.4]); d.end('N', -10, -8.4); d.dot('N', a, -8.4); d.num('1', a - 0.7, 8.35); d.num('2', a - 0.7, 5.6);
  return { show({ s1, pf, pr, k1, k2, e1, e2 }) { const l = !s1, n3 = l && (pf || k1 || e2), n4 = n3 && !e1, c1 = n4 && !k2, n5 = l && (pr || k2 || e1), n6 = n5 && !e2, c2 = n6 && !k1; d.show({ L: 1, 1: 1, 2: l, 3: n3, 4: n4, 7: c1, 5: n5, 6: n6, 8: c2 }, { cb: 1, s1: l, pf, pr, h1: k1, h2: k2, o1: e1, o2: e2, n1: !e1, n2: !e2, i1: !k2, i2: !k1 }, { c1, c2 }); pw.show(k1, k2); } };
}

/** مفتاح نهاية مشوار بذراع وبكرة (على شكل EN 50047): جسم وغطاء، ورأس معدني، ونقطتان ⁦21-22⁩ و⁦13-14⁩. act(k): ميل الذراع، موجب لليمين. */
function limitSwitch(name) {
  const body = std(0x30363d, { roughness: 0.55 }), zam = std(0xa9b0b6, { metalness: 0.7, roughness: 0.4 }), g = group(slab(3.5, 5.2, 0.5, 0.2, body, [0, 0, 0]), ...[-1, 1].map(s => slab(0.22, 5.2, 2, 0.06, body, [s * 1.64, 0, 0])), slab(3.5, 0.22, 2, 0.06, body, [0, 2.49, 0]), slab(3.5, 0.22, 2, 0.06, body, [0, -2.49, 0]), slab(2.4, 1.3, 2.2, 0.15, zam, [0, 3.2, 0]), rod(0.45, 0.8, M.dark(), [0, -2.9, 1], 'y'), slab(2.5, 3.1, 0.5, 0.08, std(0xe2ded2, { roughness: 0.5 }), [0, 0.25, 0.5])), scr = {};
  [['21', -1, 1], ['22', -1, -1], ['13', 1, 1], ['14', 1, -1]].forEach(([t, x, y]) => { const q = screw([x * 0.85, 0.25 + y, 1.42], 0.27, 0.12); scr[t] = q; g.add(slab(0.7, 0.62, 0.35, 0.04, M.brass(), [x * 0.85, 0.25 + y, 1]), q, slab(0.3, 0.3, 0.2, 0.03, M.brass(), [x * 0.42, 0.25 + y * 0.8, 1]), words(t, 0.62, [x * 0.85, 0.25 + y * 0.45, 1.04], x < 0 ? '#b3261e' : '#1d3a63', 110)); });
  // جسر كل نقطة: ينتقل الاثنان معًا بضغطة واحدة
  const cu = M.copper(), nc = slab(0.16, 1.9, 0.2, 0.03, cu, [-0.42, 0.25, 1.3]), no = slab(0.16, 1.9, 0.2, 0.03, cu, [0.1, 0.25, 1.3]), lever = group(slab(0.42, 2, 0.22, 0.12, zam, [0, 0.85, 0]), rod(0.32, 0.4, zam, [0, 0, 0]), rod(0.42, 0.45, std(0x1c1f24, { roughness: 0.5 }), [0, 1.7, 0.35]), rod(0.14, 0.55, M.steel(), [0, 1.7, 0.4])); lever.position.set(0, 3.2, 2.4);
  const lid = group(slab(3.5, 5.2, 0.3, 0.2, body, [0, 0, 2]), words(name, 2.4, [0, 0.4, 2.33], '#ffffff', 200), ...[-1, 1].map(s => screw([s * 1.25, -s * 2.1, 2.33], 0.2, 0.08))); g.add(nc, no, lever, lid);
  g.scr = scr; g.lid = k => { lid.visible = k; }; g.act = a => { lever.rotation.z = -a; const p = Math.min(1, Math.abs(a) / 0.22) > 0.99 ? 1 : 0; nc.position.x = -0.42 + 0.32 * p; no.position.x = 0.1 + 0.32 * p; return p; }; g.act(0); return g;
}

const nGame = (g, w) => {
  const S = w.S, PL = plan(S, 200); g.room = { live() {}, view() {} };
  const B = board(S, ['1', '2', '3', '5', '·', '·', '·'], true, ['2', '3', '4', '5', '6', '·', '·']), { C, cb, K, km, aux, mot } = B, RY = C.RY[1]; neutrals(S); const aux2 = auxBlock(); aux2.position.set(K[1][0], K[1][1], K[1][2] + 3.6); S.add(aux2); const ax = [aux, aux2];
  const m1 = ctl(RED), [m2, m3, m4, m5, m6, m7, m8] = Array.from({ length: 7 }, () => ctl()), lay = (m, ...p) => S.add(laid(p, 0.13, m)), end = (n, i) => [...toStrip(C, n, i).way, ...C.down.via(i)], pole = j => K[1][0] + [-1.32, -0.44, 0.44][j];
  /* القدرة جاهزة: K2 يبدّل L1 وL3، والخرجان يلتقيان على كنكتور المحرك */
  [0, 1, 2].forEach(j => { const y = -12.8 - j * 0.35, x = -0.4 + (j - 1) * 0.88 + 0.3, q = -8.1 + j * 1.4, a = q + 0.17, u = 0.5 - j * 0.3, X = pole(2 - j); S.add(laid([[pole(j), RY - 1.6, 3.2], [pole(j), -11, 2.9], [pole(j), y, 2.9], [pole(j), y, 1.2], [x, y, 1.2], [x, y, 0.55], [x, -15.9, 0.7], [x, -16.4, 1.68], [x, -17.2, 1.68]], 0.13, brown()), laid([[q, 2.8, 1.8], [a, 1.9, 1.9], [a, u, 1.9], [a, u, 0.55], [X, u, 0.55], [X, u, 2.3], [X, -3.2, 2.8], [X, RY + 1.6, 3.2]], 0.14, brown())); });
  /* التحكم الجاهز: 1 و2 و3 و5 إلى الكنكتور الجانبي السفلي، والتثبيتان، و7 و8 من 62 إلى الملفين */
  lay(m1, [-3, 2.8, 1.8], [-3.17, 1.9, 1.9], [-3.17, -1.3, 1.9], [-3.17, -1.3, 0.55], [14.7, -1.3, 0.55], [14.7, -1.3, 1.2], ...end(0, 0));
  lay(m2, [-4.68, -5.4, 3.2], [-1.6, -5.4, 3.2], [-1.6, -5.4, 1.2], [-1.6, -13.75, 1.2], [13.3, -13.75, 1.2], ...end(4, 1)); lay(m2, [5.45, -5.3, 3.3], [5.65, -4.2, 3], [5.65, -2.05, 2.1], [5.65, -2.05, 1.2], [-1.6, -2.05, 1.2], [-1.6, -5.2, 1.2]);
  lay(m3, [-4.68, -8.6, 3.2], [-4.68, -9.3, 3], [-2.6, -9.3, 3], [-2.6, -9.3, 1.2], [-2.6, -14.1, 1.2], [12.95, -14.1, 1.2], ...end(5, 2)); lay(m5, [5.32, -8.6, 3.2], [5.4, -10.2, 3.1], [7.4, -10.2, 3.1], [7.4, -10.2, 1.4], [7.4, -13.05, 1.2], [14, -13.05, 1.2], ...end(2, 3));
  lay(m7, [-7.2, -4.12, 2.3], [-7.2, -3.7, 2.1], [-8.4, -3.7, 2.1], [-8.4, -11.4, 1.9], [-8.4, -11.4, 0.55], [1.1, -11.4, 0.55], [1.1, -10.6, 1.9], [1.1, -9.9, 5.6], [3.56, -9.9, 5.6], [3.56, RY - 1.08, 5.3]);
  lay(m8, [2.8, -4.12, 2.3], [2.8, -3.2, 1.6], [2.8, -2.5, 0.55], [-0.4, -2.5, 0.55], [-0.4, -2.5, 1.2], [-0.4, -10.4, 1.2], [-0.4, -10.4, 5.4], [-6.44, -10.2, 5.6], [-6.44, RY - 1.08, 5.3]);
  /* من الكنكتور الجانبي العلوي إلى داخل اللوحة. k: موضع السلك في المجرى الطولي */
  const drop = (m, i, k, ...p) => { const a = C.up.pt(i, 3.1), t = 9.1 + k * 0.35, x = 14.6 - k * 0.4; S.add(laid([...C.up.via(i).reverse(), [a[0], t, a[2]], [15.2, t, a[2]], [15.2, t, 1.2], [x, t, 1.2], [x, p[0][1], 1.2], ...p], 0.13, m)); };
  drop(m2, 0, 5, [12.6, -0.95, 0.55], [6.2, -0.95, 0.55], [6.2, -0.95, 1.9], [6.2, -4.2, 2.8], [5.7, -4.5, 3.9], [5.32, RY + 1.6, 3.95]); drop(m4, 2, 4, [13, -1.65, 0.55], [7.6, -1.65, 0.55]); drop(m6, 4, 3, [13.4, -2, 0.55], [-2.6, -2, 0.55]); drop(m3, 1, 2, [13.8, -11.9, 0.55], [6.7, -11.9, 0.55], [6.2, -11.9, 1.2], [-0.9, -11.9, 1.2]); drop(m5, 3, 1, [8.6, -12.25, 1.2]);
  const mk = (sc, id, k, m, root, home, lead, free, tag, name) => { const c = cord(sc, { root, home, hue: 'R', lead, free, r: 0.14 }); c.body.material = m; return Object.assign(c, { id, k, tag, name }); }, at = (id, tag, label, dir, f, mark) => ({ id, tag, label, dir, at: f, mark: mark || f });
  // 1) داخل اللوحة
  const wC = [mk(S, 'W4', 'C4', m4, [7.6, -1.65, 0.55], [8.6, -3.4, 6], [0, 0.4, 1], [0, -1, 0.1], '4', 'الأسود 4 القادم من 22 في LS1'), mk(S, 'W6', 'C6', m6, [-2.6, -2, 0.55], [-2.6, -2.9, 6], [0, 0.4, 1], [0, -1, 0.1], '6', 'الأسود 6 القادم من 22 في LS2'), mk(S, 'W3', 'C3', m3, [-0.9, -11.9, 1.2], [-1.4, -12.8, 6], [0, -0.3, 1], [0, 1, 0.1], '3', 'الأسود 3 الذاهب إلى LS1 وLS2'), mk(S, 'W5', 'C5', m5, [8.6, -12.25, 1.2], [8.6, -13, 6], [0, -0.3, 1], [0, 1, 0.1], '5', 'الأسود 5 الذاهب إلى LS1 وLS2')];
  const hC = [0, 1].flatMap(i => [at(`${'AB'[i]}61`, '61', `الطرف 61 في K${i + 1}`, DN, () => v3(K[i][0] - 0.44, RY + 1.08, 5.3), () => v3(K[i][0] - 0.44, RY + 2.4, 5.4)), at(`${'AB'[i]}14`, '14', `الطرف 14 في K${i + 1}`, UP, () => v3(K[i][0] + 1.32, RY - 1.6, 3.95), () => v3(K[i][0] + 2.3, RY - 2.5, 4.4))]), by = (l, id) => l.find(h => h.id === id);
  guide(wC[0], by(hC, 'B61'), [[7.6, -1.65, 1.9], [7.4, -4.1, 5.4], [3.56, -4.3, 5.6]], 0.4); guide(wC[1], by(hC, 'A61'), [[-2.9, -2, 1.6], [-2.9, -4.3, 5.6], [-6.44, -4.3, 5.6]], 0.4);
  guide(wC[2], by(hC, 'A14'), [[-0.9, -11.2, 1.6], [-0.9, -11.2, 4.4], [-4.4, -11, 4.4]], 0.4); guide(wC[3], by(hC, 'B14'), [[8.6, -11, 1.6], [8.6, -11, 4.6], [5.5, -10.7, 4.4]], 0.4);
  // الباب: إيقاف وأمام وخلف، كلها موصولة
  const DP = doorPanel(S, C, []), { dz } = DP, lz = (m, ...p) => dz.add(laid(p, 0.13, m)), X0 = 26.5, XF = 31.8, XR = 36.6, heads = buttons(DP, [[X0, 0xc62828, 'إيقاف', [[X0, 0]]], [XF, 0x2e9e4a, 'أمام', [[XF, 1]]], [XR, 0x2e9e4a, 'خلف', [[XR, 1]]]], []);
  [[m1, X0 - 1.9], [m2, X0], [m3, XF], [m5, XR]].forEach(([m, x], i) => { DP.rope(m, i, x); if (i) lz(m, [x, LANE(i), 6.2], [x, BY - 2.4, 6.5], [x, BY - 1.7, 7.1]); });
  lz(m1, [X0 - 1.9, LANE(0), 6.2], [X0 - 1.9, BY + 2.6, 6.2], [X0, BY + 2.6, 6.2], [X0, BY + 1.7, 7.1]); lz(m2, [X0 + 0.35, BY - 1.7, 7.2], [X0 + 0.35, BY - 2.4, 7], [29.1, BY - 2.4, 6.8], [29.1, BY + 2.6, 6.2], [XR, BY + 2.6, 6.2], [XR, BY + 1.7, 7.1]); lz(m2, [XF, BY + 2.6, 6.2], [XF, BY + 1.7, 7.1]);
  // العربة: سير يديره المحرك بين بكرتين، وسكة فوقه، وذراعان يضغطان المفتاحين
  const CX = -1, MY = -36, Z = 4.35, END = 7.4, iron = std(0x59616b, { roughness: 0.55 }), rubber = std(0x23272c, { roughness: 0.8 }), idle = [-8.6, 8.6].map(x => { const o = group(rod(1.1, 0.8, std(0x8f989f, { metalness: 0.6, roughness: 0.4 }), [0, 0, 0]), rod(0.3, 0.1, M.dark(), [0, 0.6, 0.42])); o.position.set(CX + x, MY, Z); S.add(o); return o; });
  S.add(...[1, -1].map(s => slab(17.2, 0.14, 0.7, 0.05, rubber, [CX, MY + s * 1.16, Z - 0.35])), slab(20.4, 0.32, 1.5, 0.06, M.steel(), [CX, MY + 1.75, Z - 0.75]), ...[-9.9, 9.9].map(x => slab(0.5, 6.4, 0.5, 0.06, iron, [CX + x, MY - 1.1, Z - 1.2])));
  const hood = std(0xe0912f, { roughness: 0.5 }), wheels = [-1.4, 1.4].map(x => { const o = group(rod(0.45, 1.5, M.dark(), [0, 0, 0]), rod(0.1, 0.05, M.steel(), [0, 0.25, 0.77])); o.position.set(x, MY + 2.36, Z); return o; }), cart = group(slab(4.4, 1.5, 2, 0.15, hood, [0, MY + 3.4, Z - 1]), slab(3.2, 0.7, 1.4, 0.12, std(0xb98f5a, { roughness: 0.8 }), [0, MY + 4.5, Z - 0.7]), ...wheels, ...[-1, 1].map(s => slab(2.2, 0.4, 0.5, 0.08, M.steel(), [s * 3.1, MY + 4.9, 2.7])), slab(4.2, 0.4, 0.5, 0.05, M.steel(), [0, MY + 4.9, 2.7])); S.add(cart);
  const LX = [CX + 12, CX - 12], LYY = MY, LS = LX.map((x, i) => { const o = limitSwitch(`LS${i + 1}`); o.position.set(x, LYY, 0.6); S.add(o); return o; });
  // كبل كل مفتاح: من الكنكتور الجانبي العلوي، بجانب الجدار، إلى جلبة أسفل اللوحة، ثم إلى المفتاح
  const coat = std(0x6d757e, { roughness: 0.7 }), nets = [m2, m3, m4, m5, m6]; [[0, 1, 2, 3], [0, 1, 3, 4]].forEach((q, s) => { const xx = C.up.pt(0, 0)[0], z = C.up.pt(s ? 3 : 1, 0)[2], zc = s ? 5.6 : 4.7, L = LX[s];
    q.forEach((i, j) => { const a = C.up.pt(i, -3.1), dz_ = (s ? -1 : 1) * 0.14, dx = s ? -0.55 : -0.1; S.add(tube([[a[0], a[1] + 0.5, a[2] + dz_], [a[0] + (s ? -0.42 : 0.12), a[1] - 0.35, a[2] + dz_], [xx + dx, 1.7 - s * 0.5, z + (j - 1.5) * 0.16], [xx + dx, 0.7 - s * 0.5, z + (j - 1.5) * 0.12]], 0.09, nets[i])); });
    S.add(tube([[xx + (s ? -0.55 : -0.1), 0.9 - s * 0.5, z], [xx + (s ? -0.55 : -0.1), -1.2, z], [15.7, -6, zc], [15.7, -14, zc], [15.7, -24, zc], ...(s ? [[15, -26.2, zc], [12.5, -26.7, 5.6], [4, -26.8, 4.2], [-3, -26.9, 3], [-5.9, -27.8, 2.7], [-6, -29.2, 2.4], [-6.1, -30.8, 1.8], [-8, -34, -0.3], [-9, -38.4, -0.3], [-11, -40.2, 0.8]] : [[15, -26.6, zc], [12.5, -27.3, zc], [8.5, -27.5, 4.4], [6.3, -28, 3.6], [6, -29.2, 2.4], [6, -30.8, 1.8], [6.6, -34, -0.3], [7.4, -38.4, -0.3], [9.2, -40.2, 0.8]]), [L, -40.2, 1.6], [L, LYY - 3.2, 1.6]], 0.27, coat)); });
  // 2) و3) أطراف المفتاحين
  const field = (i, pre, list, ms) => { const L = LX[i], hs = [['21', -1, 1], ['22', -1, -1], ['13', 1, 1], ['14', 1, -1]].map(([t, x, y]) => at(pre + t, t, `الطرف ${t} في LS${i + 1}`, y > 0 ? v3(-x, 0, 0) : UP, () => v3(L + x * (y > 0 ? 1.2 : 0.85), LYY + 0.25 + (y > 0 ? 1 : -1.3), 1.95), () => v3(L + x * (y > 0 ? 1.75 : 1.15), LYY + (y > 0 ? 1.25 : -2), 2.6)));
    const cs = list.map(([id, k, name], j) => mk(S, id, k, ms[j], [L + (j - 1.5) * 0.4, LYY - 2.2, 1.9], [L + (j - 1.5) * 1.9, LYY - 4 - (j % 3 ? 0.9 : 0), 5], [0, -0.3, 1], [0, 1, 0.1], id[1], name)); cs.forEach((c, j) => hs.forEach(h => { const x = h.at().x - L, up = h.id[2] === '1' && h.id[1] === '2' || h.id[1] === '1' && h.id[2] === '3'; guide(c, h, up ? [[L + Math.sign(x) * 1.4, LYY - 1.9, 2], [L + Math.sign(x) * 1.4, LYY + 1.25, 2]] : [[L + x, LYY - 1.9, 2]], 0.12); })); return [cs, hs]; };
  const [w1, h1] = field(0, 'P', [['A3', 'P3', 'السلك 3 القادم من 14 في K1'], ['A4', 'P4', 'السلك 4 الراجع إلى 61 في K2'], ['A2', 'P2', 'السلك 2 القادم من الإيقاف'], ['A5', 'P5', 'السلك 5 الذاهب إلى 14 في K2']], [m3, m4, m2, m5]);
  const [w2, h2] = field(1, 'R', [['B5', 'R5', 'السلك 5 القادم من 14 في K2'], ['B6', 'R6', 'السلك 6 الراجع إلى 61 في K1'], ['B2', 'R2', 'السلك 2 القادم من الإيقاف'], ['B3', 'R3', 'السلك 3 الذاهب إلى 14 في K1']], [m5, m6, m2, m3]);
  g.why = { 'C4>B61': 'طريق ملف K1 يرجع من LS1 باسم 4، ثم يمر بمغلق K2: القفل الكهربائي كما تعلمته.', 'C6>A61': 'وطريق ملف K2 يرجع من LS2 باسم 6، ثم يمر بمغلق K1.', 'C3>A14': 'السلك 3 هو أمر «أمام». يأخذه LS1 ليقطعه، ويعطيه LS2 ليبدأه.', 'C5>B14': 'السلك 5 هو أمر «خلف». يأخذه LS2 ليقطعه، ويعطيه LS1 ليبدأه.',
    'P3>P21': 'أمر «أمام» يدخل النقطة المغلقة. فإذا وصلت العربة انقطع هنا.', 'P4>P22': 'ويخرج إلى اللوحة نحو ملف K1.', 'P2>P13': 'السلك 2 ينتظر عند نقطة مفتوحة.', 'P5>P14': 'حين تضغط العربة المفتاح يصل 2 إلى 5، كأنك ضغطت «خلف».',
    'R5>R21': 'أمر «خلف» يدخل النقطة المغلقة في LS2.', 'R6>R22': 'ويخرج إلى اللوحة نحو ملف K2.', 'R2>R13': 'السلك 2 ينتظر عند النقطة المفتوحة.', 'R3>R14': 'حين تصل العربة يصل 2 إلى 3، كأنك ضغطت «أمام».' };
  const FV = [-0.5, -14, 36, 56], SV = i => [LX[i], LYY - 0.7, 8.6, 10.5], sC = [aux.scr['61'], aux2.scr['61'], km[0].screws['14NO'], km[1].screws['14NO']], sL = LS.map(o => ['21', '22', '13', '14'].map(t => o.scr[t])), all = [...sC, ...sL.flat()];
  let st = {}, k = [0, 0], spinT = null, v = 0, p = 0, e = [0, 0], hit = null, run_ = 0;
  const lights = () => { const { b, s1, pf, pr } = st, set = (m, q) => { m.emissiveIntensity = q ? 0.75 : 0; }, l = b && !s1, n3 = l && (pf || k[0] || e[1]), n5 = l && (pr || k[1] || e[0]); set(m1, b); set(m2, l); set(m3, n3); set(m4, n3 && !e[0]); set(m7, n3 && !e[0] && !k[1]); set(m5, n5); set(m6, n5 && !e[1]); set(m8, n5 && !e[1] && !k[0]); };
  const pull = (a, f) => { const was = [...k]; k = a; lights(); g.hum(k[0] || k[1]); w.anim(0.12, q => k.forEach((n, i) => { if (n !== was[i]) [km[i], ax[i]].forEach(o => o.pull(n ? q : 1 - q)); }), () => { g.sound('clack'); f?.(); }); };
  /** يضع العربة عند q من الوسط، ويميل ذراع المفتاح إن وصلته. */
  const place = q => { const d = q - p; p = q; cart.position.x = CX + p; wheels.forEach(o => { o.rotation.z -= d / 0.45; }); idle.forEach(o => { o.rotation.z -= d / 1.1; }); [1, -1].forEach((s, i) => { const over = s * p + 4.2 - (12 - 0.42), a = over > 0 ? Math.asin(Math.min(0.9, over / 1.7)) : 0, on = LS[i].act(s * a); if (on !== e[i]) { e[i] = on; lights(); if (on) hit?.(i); } }); };
  const spin = t => { const dt = Math.min(0.05, t - (spinT ?? t)); spinT = t; const to = k[0] ? 3.2 : k[1] ? -3.2 : 0; v += (to - v) * (1 - Math.exp(-dt * 7)); mot[0].spin.rotation.z -= v * dt; place(Math.max(-END - 0.9, Math.min(END + 0.9, p + v * 1.1 * dt))); };
  const fix = (cs, hs, map, done, show) => cs.forEach(c => { c.show(show); c.at = done ? Object.keys(map).find(h => map[h] === c.id) : ''; if (done) { const h = hs.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); } else { c.tip.copy(c.home); c.dir.copy(c.free); } c.draw(1); });
  /** n: كم خطوة توصيل اكتملت (اللوحة، ثم LS1، ثم LS2). a: زاوية الباب. */
  const reset = (n, a = 1.25) => { run_++; hit = null; w.lights(1); w.dimTo(0); w.tick = null; st = {}; k = [0, 0]; v = 0; [...km, ...ax].forEach(q => q.pull(0)); place(0); DP.turn(a); DP.glass(a === Math.PI ? 0.16 : 1); fix(wC, hC, SHUT.cab, n > 0, true); fix(w1, h1, SHUT.l1, n > 1, n > 0); fix(w2, h2, SHUT.l2, n > 2, n > 1); LS.forEach((o, i) => o.lid(i ? n !== 2 : n !== 1)); all.forEach(s => s.turn(1)); lights(); heads.forEach(h => h.push(0)); cb.set(false); B.Q1.set(false); };

  const why = { name: 'من يعكس الدوران؟', enter() {
    reset(0, Math.PI); wC.forEach(c => c.show(false)); w.view(...FV); g.notes(['LS2', () => v3(LX[1], MY + 6.6, 4), 'src'], ['LS1', () => v3(LX[0], MY + 6.6, 4), 'org']);
    const two = q => g.say(`${q} مفتاح نهاية المشوار:\nيُثبّت في آخر الطريق، وله ذراع وبكرة.\nتصل العربة فتدفع الذراع، فتتبدل نقطتاه.\nواحدة توقف الاتجاه الحالي، والأخرى تبدأ الاتجاه الآخر.`, ['شاهده من الداخل', g.next]);
    g.say('عربة تنقل المواد بين طرفين طوال اليوم. في المرحلة السابقة عكست الدوران بيدك. من يعكسه هنا؟', ['مفتاح تضغطه العربة نفسها', () => { g.sound('ok'); two('صحيح.'); }], ['عامل يقف عند كل طرف', () => { g.sound('dead'); two('لو تأخر العامل لحظة اصطدمت العربة. نحتاج ما يعمل وحده.'); }]);
  } };
  const see = { name: 'المفتاح من الداخل', enter() {
    reset(0); LS[0].lid(false); w.view(LX[0], MY + 0.6, 9.5, 11.5); const tilt = (a, b, f) => w.anim(0.5, q => { e[0] = LS[0].act(a + (b - a) * q); }, () => { g.sound('contact'); f(); });
    g.notes(['مغلقة NC', () => v3(LX[0] - 3, MY - 0.2, 3), 'src'], ['مفتوحة NO', () => v3(LX[0] + 2.9, MY - 0.2, 3), 'org']); g.say('رفعنا الغطاء. فيه نقطتان منفصلتان:\n⁦21-22⁩ يصل بينهما جسر: مغلقة في الراحة.\n⁦13-14⁩ جسرها بعيد: مفتوحة في الراحة.\nاضغط على البكرة كأن العربة وصلت.');
    g.targets([{ id: 'rl', label: 'بكرة الذراع', at: () => v3(LX[0], MY + 4.9, 3.6), tap() { g.targets([]); tilt(0, 0.5, () => { g.notes(['انفتحت', () => v3(LX[0] - 3, MY - 0.2, 3), 'src'], ['أُغلقت', () => v3(LX[0] + 2.9, MY - 0.2, 3), 'org']); g.say('مال الذراع فانتقل الجسران معًا: انفتحت ⁦21-22⁩ وأُغلقت ⁦13-14⁩.', ['ابتعدت العربة', () => tilt(0.5, 0, () => { g.notes(); g.say('رجع الذراع بنابضه، ورجعت النقطتان كما كانتا. لذلك نحتاج تثبيت الكونتاكتور ليكمل الطريق.', ['إلى المخطط', g.next]); })]); }); } }]);
  } };
  const draw = { name: 'المخطط', enter() {
    reset(0); w.view(194.8, 0.4, 33.8, 22, true); PL.show({});
    const Q = [['الدائرة', 'فرع لكل اتجاه. المثلث الصغير يعني مفتاح نهاية المشوار. لكل مفتاح نقطتان: مغلقة في فرعه، ومفتوحة في الفرع الآخر.', {}, 'اضغط «أمام»'], ['إلى الأمام', 'مر السلك 3 بمغلق LS1، ثم بمغلق K2، فجذب K1 وثبّت نفسه.', { k1: 1 }, 'وصلت العربة إلى LS1'], ['عند الطرف', 'انفتحت ⁦21-22⁩ في LS1 فسقط K1. وأُغلقت ⁦13-14⁩ فوصل السلك 2 إلى 5، فجذب K2.', { e1: 1, k2: 1 }, 'ابتعدت عن LS1'], ['الرجوع', 'رجع LS1 كما كان، وK2 ثابت بنقطته ⁦13-14⁩.', { k2: 1 }, 'وصلت إلى LS2'], ['من جديد', 'LS2 أسقط K2 وشغّل K1. وهكذا تتكرر الحركة.', { e2: 1, k1: 1 }, 'اضغط إيقاف'], ['الإيقاف', 'انقطع السلك 2 عن كل الفروع فتوقفت العربة.', { s1: 1 }, 'التالي'], ['انتبه', 'لو رجعت الكهرباء والعربة واقفة على مفتاح، تحركت وحدها، لأن ⁦13-14⁩ فيه مغلقة. في الواقع نضيف ريليه يحفظ أمر التشغيل، كما في مرحلة التناوب.', { e1: 1, k2: 1 }, 'التالي'], ['أمان إضافي', 'يوضع بعد كل طرف مفتاح أمان ثانٍ. لو تعطل الأول فصل الثاني كل شيء.', {}, 'التالي'], ['ما لم نرسمه', 'الأوفرلود محذوف من الرسم للتبسيط، ولا يُحذف في الواقع: أوفرلود واحد يكفي الاتجاهين.', {}, 'إلى اللوحة']];
    const step = i => { if (i === Q.length) { g.next(); return; } const [n, x, o, b] = Q[i]; if (i) g.sound('clack'); PL.show(o); g.say(`${i + 1} من ${Q.length} · ${n}\n${x}`, [b, () => step(i + 1)]); }; step(0);
  } };
  const judge = (part, back) => c => { const r = shutVerdict({ ...Object.assign({}, ...Object.keys(SHUT).filter(q => q !== part).map(q => SHUT[q])), ...c }); if (r.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نجرّب هذا التوصيل: «أمام»، ثم الطرف الأول، ثم الثاني، ثم إيقاف…'); g.sound('breaker'); w.wait(1, () => { g.sound(r.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(r, back)); }); };
  const off = (s, f) => { const go = s.enter; s.enter = () => { go(); g.notes(['القاطع مفصول. تأكد بالقياس قبل اللمس', f, 'org']); }; return s; };
  const wa = off(wiring(g, w, wC, hC, judge('cab', 3), { name: 'داخل اللوحة', view: () => [0.9, -7, 20.5, 16], reset() { reset(0); sC.forEach(s => s.turn(0)); } }), () => v3(-2, 3.5, 3));
  const wb = wiring(g, w, w1, h1, judge('l1', 4), { name: 'المفتاح LS1', view: () => SV(0), reset() { reset(1); sL[0].forEach(s => s.turn(0)); } }), wc = wiring(g, w, w2, h2, judge('l2', 5), { name: 'المفتاح LS2', view: () => SV(1), reset() { reset(2); sL[1].forEach(s => s.turn(0)); } });
  const tight = { name: 'شدّ الأطراف', enter() { reset(3); all.forEach(s => s.turn(0)); LS.forEach(o => o.lid(false)); tighten(g, w, '', 'شدّ أطراف اللوحة.', sC, () => [-0.5, RY, 16, 10], () => tighten(g, w, '', 'ثم أطراف LS1، ونعيد غطاءه.', sL[0], () => SV(0), () => { LS[0].lid(true); tighten(g, w, '', 'ثم أطراف LS2، ونعيد غطاءه.', sL[1], () => SV(1)).enter(); }).enter()).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(3); w.tick = spin; const me = run_;
    const press = (n, key, f) => g.targets([{ id: `b${n}`, label: ['زر الإيقاف', 'زر «أمام»'][n], at: heads[n].at, tap() { g.targets([]); g.sound('contact'); heads[n].push(1); st[key] = 1; lights(); f(() => { heads[n].push(0); st[key] = 0; lights(); }); } }]);
    energize(g, w, B, DP, FV, () => { st.b = 1; lights(); }, () => { g.say('اضغط «أمام» مرة واحدة، ثم راقب العربة.'); press(1, 'pf', up => pull([1, 0], () => { g.say('K1 جاذب، والعربة تذهب نحو LS1.'); w.wait(0.4, up); })); });
    const T_ = ['ضغطت العربة LS1: سقط K1 وجذب K2، فانعكس الدوران وحده.', 'وصلت إلى LS2: سقط K2 وجذب K1. لم تضغط أي زر.']; let n = 0;
    hit = i => { if (me !== run_ || !k[i]) return; g.sound('contact'); pull([0, 0], () => { if (me !== run_ || st.end) return; w.wait(0.08, () => { if (me !== run_ || st.end) return; pull(i ? [1, 0] : [0, 1], () => { if (n < 2) g.say(T_[i]); if (++n === 2) w.wait(1.6, stop); }); }); }); };
    const stop = (t = 'العربة تذهب وترجع وحدها حتى توقفها.\nاضغط الإيقاف وهي في وسط الطريق.') => { g.say(t); press(0, 's1', up => { st.end = 1; pull([0, 0], () => w.wait(0.6, () => { if (me !== run_) return; up();
      // من أوقفها فوق المفتاح: نقطته المفتوحة مغلقة، فتتحرك من جديد حين يترك الزر
      if (e[0] || e[1]) { const at_ = e[1] ? 'LS2' : 'LS1'; st.end = 0; pull(e[1] ? [1, 0] : [0, 1], () => w.wait(1.6, () => stop(`وقفت العربة على ${at_} نفسه، فلما تركت الزر تحركت وحدها.\nلذلك نضيف في الواقع ريليه يحفظ أمر التشغيل.\nاضغط الإيقاف وهي في وسط الطريق.`))); return; }
      hit = null; g.say('توقفت العربة في وسط الطريق، ولا تتحرك إلا بضغطة.', ['إنهاء', () => g.win({ title: 'العربة تذهب وترجع وحدها', text: 'مغلق المفتاح ⁦21-22⁩ يوقف اتجاهه، ومفتوحه ⁦13-14⁩ يبدأ الاتجاه الآخر. والقفل الكهربائي يمنع أن يجذب K1 وK2 معًا.' })]); })); }); };
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); g.meter(); w.tick = null; f(); }; return s; };
  return [why, see, draw, wa, wb, wc, tight, run].map(plain);
};
export const SHUTTLE = { shuttle: { holes: [], build: nGame } };
