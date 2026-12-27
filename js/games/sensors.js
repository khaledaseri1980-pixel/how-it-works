// المرحلة 10 من دوائر التحكم: الحساس الحثي والسعوي. خط فرز: السعوي يكشف أي قطعة، والحثي يكشف المعدن وحده. الأحكام في rules.js.
import { sheet } from './plan.js';
import { M, T, cord, group, rod, screw, slab, v3, words } from './scene.js';
import { breaker, cabinet, ctl, guide, laid, RED, supply, tube } from './control.js';
import { PROX, proxVerdict, SORT, sortState, sortVerdict } from './rules.js';
import { tighten, wiring } from './levels.js';

const std = M.std, UP = v3(0, 1, 0), DN = v3(0, -1, 0), blue = () => std(0x2a62c8, { roughness: 0.4 }), lamp = (c, k = 0) => std(c, { emissive: c, emissiveIntensity: k, roughness: 0.4 });

/** المخطط: على اليسار دائرة 24 فولت (الحساسان وملفا الريليهين)، وعلى اليمين دائرة 230 فولت (التلامسات واللمبتان). */
function plan(S, X) {
  const a = sheet(S, X - 5.6, 14.6, 20), c = sheet(S, X + 7.6, 11.2, 20), H = 7.4, Z = -6.4;
  a.txt('دائرة 24 فولت', 0, 9.5, 4.4, '#ffc27a', 300); c.txt('دائرة 230 فولت', 0, 9.5, 4.6, '#ffc27a', 300);
  a.end('+', -6, H); a.wire('+', [-5.8, H], [1.5, H]); a.end('–', -6, Z); a.wire('N', [-5.8, Z], [4.4, Z]);
  [[-4.6, -2.2, 'B1', 'KA1', 'حثي', 'S1'], [1.5, 4.4, 'B2', 'KA2', 'سعوي', 'S2']].forEach(([x, k, b, name, t, s], i) => {
    a.wire('+', [x, H], [x, 4.3]); a.sensor(b, x, 3.1, b, i); a.wire('N', [x, 1.9], [x, Z]); a.wire(s, [x + 1.2, 3.1], [k, 3.1], [k, -1.9]); a.coil(name, k, -2.5, name); a.wire('N', [k, -3.1], [k, Z]);
    a.dot('N', x, Z); if (!i) { a.dot('+', x, H); a.dot('N', k, Z); } a.txt(t, x - (i ? 1.9 : 0.9), i ? 3.1 : 0.9, 1.8, '#aab6c8', 160); a.num(s, k + 0.8, 1); });
  const x = -2.4, r = 2.6; c.end('L', x, 7.9); c.wire('L', [x, 7.7], [x, 7.2]); c.contact('cb', x, 6.6, { act: 'cut', name: 'C6', t: ['1', '2'] }); c.wire('1', [x, 6], [x, 4.4]); c.contact('c14', x, 3.8, { name: 'KA2', t: ['11', '14'] });
  c.wire('2', [x, 3.2], [x, 0.6]); c.wire('2', [x, 1.6], [r, 1.6], [r, 0.6]); c.dot('2', x, 1.6); c.contact('a14', x, 0, { name: 'KA1', t: ['11', '14'] }); c.contact('a12', r, 0, { kind: 'nc', name: 'KA1', t: ['11', '12'] });
  c.wire('3', [x, -0.6], [x, -2.7]); c.wire('4', [r, -0.6], [r, -2.7]); c.lamp('g', x, -3.4, 'معدن', 0x2fd36b, 0x123a22); c.lamp('w', r, -3.4, 'بلاستيك', 0xfff2c8, 0x3a3a34);
  c.wire('N', [x, -4.1], [x, Z], [r, Z], [r, -4.1]); c.end('N', -4.4, Z); c.wire('N', [-4.2, Z], [x, Z]); c.dot('N', x, Z);
  c.num('1', x - 0.75, 5.2); c.num('2', x - 0.75, 2.4); c.num('3', x - 0.75, -1.7); c.num('4', r - 0.75, -1.7);
  return { show(k1, k2) { const s = sortState(SORT, k1, k2); a.show({ '+': 1, S1: k1, S2: k2 }, {}, { B1: k1, B2: k2, KA1: k1, KA2: k2 }); c.show({ L: 1, 1: 1, 2: k2, 3: s.metal, 4: s.plastic }, { cb: 1, c14: k2, a14: k1, a12: !k1 }, { g: s.metal, w: s.plastic }); } };
}

/** حساس أسطواني مقلوظ وجهه إلى الأسفل عند الأصل. kind: ‏0 حثي بجسم معدني، 1 سعوي ومعه برغي الحساسية. */
function sensor(kind) {
  const r = kind ? 0.95 : 0.62, len = 3.6, skin = kind ? std(0x3d444d, { roughness: 0.5 }) : std(0xc9cdd1, { metalness: 0.75, roughness: 0.3 }), nut = std(0xb0b6bc, { metalness: 0.8, roughness: 0.3 }), led = std(0x4a3a20, { emissive: 0xffa51a, emissiveIntensity: 0 });
  const g = group(rod(r * 0.93, 0.35, kind ? std(0xe07a1f, { roughness: 0.5 }) : std(0x2466b8, { roughness: 0.5 }), [0, 0.17, 0], 'y'), rod(r * 0.92, len, skin, [0, 0.35 + len / 2, 0], 'y'), ...Array.from({ length: 13 }, (_, i) => rod(r, 0.1, skin, [0, 0.55 + i * 0.21, 0], 'y')), ...[1.3, 2.35].map(y => { const o = new T.Mesh(new T.CylinderGeometry(r * 1.5, r * 1.5, 0.34, 6), nut); o.position.y = y; o.castShadow = true; return o; }), rod(r * 0.95, 0.28, led, [0, 3.65, 0], 'y'), rod(r * 0.45, 0.5, M.dark(), [0, 4.2, 0], 'y'));
  if (kind) { const pot = screw([0, 3.15, r + 0.02], 0.22, 0.1); g.add(rod(0.3, 0.06, M.brass(), [0, 3.15, r - 0.02]), pot); g.pot = pot; }
  g.lit = k => { led.emissiveIntensity = k ? 1.4 : 0; }; return g;
}

/** الريليه من الداخل: ملف يجذب ذراعًا، وطرف الذراع (11) ينتقل من 12 إلى 14. set(k): ‏0 مرتاح، 1 جاذب. */
function relayCut(S, X) {
  const g = group(slab(18, 19, 0.1, 0.4, std(0x202a3a), [0, 0, 0])), iron = std(0x8d949b, { metalness: 0.7, roughness: 0.4 }), hot = () => std(0xd9a441, { metalness: 0.6, roughness: 0.35, emissive: 0xff3a10, emissiveIntensity: 0 }), arm = hot(), up = hot(), low = hot(), cu = std(0xb8692e, { metalness: 0.6, roughness: 0.4, emissive: 0xffa51a, emissiveIntensity: 0 }), l12 = lamp(0xf0ead6), l14 = lamp(0x2fae5a), W = '#ffffff';
  g.position.set(X, 0, 0); S.add(g);
  const turns = Array.from({ length: 11 }, (_, i) => { const o = new T.Mesh(new T.TorusGeometry(1.35, 0.17, 8, 28), cu); o.rotation.x = Math.PI / 2; o.position.set(-3.4, -5.6 + i * 0.35, 1.6); return o; });
  g.add(rod(0.85, 5, iron, [-3.4, -4, 1.6], 'y'), rod(1.25, 0.3, iron, [-3.4, -1.65, 1.6], 'y'), slab(5.6, 0.5, 1.4, 0.05, iron, [-4.9, -6.6, 0.9]), slab(0.5, 6.2, 1.4, 0.05, iron, [-7.4, -3.8, 0.9]), ...turns);
  const lever = group(slab(6, 0.4, 1.3, 0.05, iron, [3, 0, -0.65]), slab(4.6, 0.22, 0.7, 0.03, arm, [7.6, 0.05, -0.35]), rod(0.35, 0.3, arm, [9.6, 0.25, 0], 'y'), rod(0.35, 0.3, arm, [9.6, -0.2, 0], 'y'), rod(0.3, 1.6, M.steel(), [0, 0, 0])); lever.position.set(-7.2, -0.75, 1.6); g.add(lever);
  // النابض يرفع الذراع: من الذراع إلى حامل ثابت أعلاه
  const helix = new T.Curve(); helix.getPoint = (t, o = v3()) => o.set(Math.cos(t * 50) * 0.36, t, Math.sin(t * 50) * 0.36); const spring = new T.Mesh(new T.TubeGeometry(helix, 160, 0.06, 6), M.steel()); spring.position.set(-5.6, 0, 1.6); g.add(spring, slab(1.6, 0.35, 1.2, 0.05, iron, [-5.6, 2.9, 1]));
  // التلامسان الثابتان ولمبة على كل منهما
  g.add(rod(0.35, 0.35, up, [2.4, 1.05, 1.6], 'y'), slab(3.6, 0.22, 0.7, 0.03, up, [4, 1.33, 1.25]), rod(0.35, 0.35, low, [2.4, -1.62, 1.6], 'y'), slab(3.6, 0.22, 0.7, 0.03, low, [4, -1.9, 1.25]), rod(1, 0.5, l12, [6.8, 1.33, 1.6]), rod(1, 0.5, l14, [6.8, -1.9, 1.6]));
  g.add(words('12', 1.2, [4.2, 2.1, 1.7], '#ffb3ab', 110), words('14', 1.2, [4.2, -2.75, 1.7], '#a9f0c2', 110), words('11', 1.2, [-0.9, 0.95, 2.2], W, 110), words('ملف', 1.4, [-0.9, -4, 1.8], '#ffd9b0', 130), words('نابض', 1.6, [-3.6, 1.9, 1.8], W, 150), words('A1', 1, [-4.1, -8.4, 1.8], W, 100), words('A2', 1, [-2.7, -8.4, 1.8], W, 100), rod(0.14, 1.8, std(0x1c1f24), [-4.1, -7, 2.4], 'y'), rod(0.14, 1.8, blue(), [-2.7, -7, 2.4], 'y'));
  const set = k => { const a = 0.095 - 0.14 * k; lever.rotation.z = a; const y = -0.55 + 1.6 * a; spring.position.y = y; spring.scale.y = 2.75 - y; cu.emissiveIntensity = 0.55 * k; const on = k > 0.95, off = k < 0.05; arm.emissiveIntensity = 0.6; up.emissiveIntensity = off ? 0.6 : 0; low.emissiveIntensity = on ? 0.6 : 0; l12.emissiveIntensity = off ? 0.9 : 0; l14.emissiveIntensity = on ? 1 : 0; };
  set(0); return { set, at: (x, y) => v3(X + x, y, 2.4) };
}

/** رسم الداخل: أعلى الحثي بملفه ومجاله المغناطيسي، وأسفل السعوي بصفيحته ومجاله الكهربائي، وقطعة تقترب من الوجه. */
function inside(S, X) {
  const g = group(slab(18, 19, 0.1, 0.4, std(0x202a3a), [0, 0, 0])); g.position.set(X, 0, 0); S.add(g); const U = [];
  [[4.4, 0x5fb4ff, 'الحثي: مجال مغناطيسي'], [-4.4, 0xffb35c, 'السعوي: مجال كهربائي']].forEach(([y, hue, t], i) => {
    const led = std(0x4a3a20, { emissive: 0xffa51a, emissiveIntensity: 0 }), field = std(hue, { emissive: hue, emissiveIntensity: 0.8 }), shell = i ? std(0x59626d) : std(0xc9cdd1, { metalness: 0.6, roughness: 0.35 });
    g.add(slab(8.4, 0.3, 1.2, 0.05, shell, [-3.6, y + 1.7, 0.2]), slab(8.4, 0.3, 1.2, 0.05, shell, [-3.6, y - 1.7, 0.2]), slab(0.3, 3.1, 1.2, 0.05, shell, [-7.7, y, 0.2]), slab(0.35, 3.1, 0.9, 0.05, std(i ? 0xe07a1f : 0x2466b8), [0.45, y, 0.2]), slab(3.6, 2, 0.15, 0.06, std(0x1f7a4a), [-4.6, y, 0.3]), ...[-5.6, -4.6, -3.7].map(x => slab(0.55, 0.45, 0.25, 0.04, M.dark(), [x, y + (x === -4.6 ? 0.45 : -0.4), 0.45])), rod(0.3, 0.2, led, [-6.9, y + 1, 0.8]), words(t, 6.6, [-3.4, y + 2.6, 0.4], '#ffffff', 340), words('الإلكترونيات', 2.4, [-4.6, y - 1.25, 0.6], '#cfe0f5', 220));
    [[0.35, 0xc62f2b], [-0.05, 0x7b4a26], [-0.45, 0x2a62c8]].forEach(([d, c], j) => g.add(rod(0.11, 1, std([0x7b4a26, 0x1c1f24, 0x2a62c8][j]), [-8.2, y + d, 0.6], 'x')));
    if (i) g.add(slab(0.25, 2.3, 0.8, 0.04, M.copper(), [-0.35, y, 0.35]), words('صفيحة', 1.5, [-1.5, y + 0.9, 0.6], '#ffd9b0', 160));
    else { g.add(slab(1.5, 0.7, 0.7, 0.05, std(0x4a4f57), [-0.8, y, 0.3])); for (let k = 0; k < 5; k++) g.add(slab(0.17, 2.1, 0.8, 0.06, M.copper(), [-1.35 + k * 0.28, y, 0.4])); g.add(words('ملف', 1.2, [-2.2, y + 0.9, 0.6], '#ffd9b0', 130)); }
    const arcs = [0.75, 1.25, 1.75].map(r => { const o = new T.Mesh(new T.TorusGeometry(r, 0.05, 8, 40, Math.PI), field); o.rotation.z = -Math.PI / 2; o.scale.y = 1.15; o.position.set(0.7, y, 0.6); g.add(o); return o; });
    U.push({ y, field, arcs, lit: k => { led.emissiveIntensity = k ? 1.6 : 0; } });
  });
  const skins = { steel: std(0x8f989f, { metalness: 0.8, roughness: 0.35 }), alu: std(0xdfe4e8, { metalness: 0.7, roughness: 0.3 }), plastic: std(0x3aa6a0, { roughness: 0.6 }) }, piece = slab(1.6, 2.8, 1, 0.1, skins.steel, [0, 0, 0]), tag = {}; piece.position.set(7, 4.4, 0.4); g.add(piece); piece.visible = false;
  return { U, piece, skin: k => { piece.material = skins[k]; }, tick: t => U.forEach((u, i) => u.arcs.forEach((a, j) => { const k = 0.94 + 0.08 * Math.sin(t * 5 - j * 1.1); a.scale.set(k, k * 1.15, 1); })), at: (x, y) => v3(X + x, y, 2) };
}

const sGame = (g, w) => {
  const S = w.S, PL = plan(S, 200), IN = inside(S, 300), RC = relayCut(S, 400); g.room = { live() {}, view() {} };
  const C = cabinet(S, 10, ['3', '4', 'N', '5', '6', '7', '8'], ['+1', '–1', 'S1', '+2', '–2', 'S2', '9']); supply(S, C); const cb = breaker('C6'); cb.position.set(-3, C.RY[0], 0.75);
  S.add(cb, tube([[-5.08, 9.2, 1.9], [-4.9, 10.6, 2.4], [-3.5, 10.7, 2.3], [-3, 9.2, 1.8]], 0.15, std(0x7b4a26, { roughness: 0.45 })), tube([[2, 11.3, 1.6], [2, 10.2, 1.8], [1.9, 9.2, 1.8], [1.9, 8.2, 1.8]], 0.15, blue()));
  /* مصدر 24 فولت: خرجه أعلاه ودخله أسفله. والريليه على قاعدته: التلامسات أعلاه والملف أسفله */
  const RY = C.RY[1], scr = {}, port = {}, ends = (cx, list) => list.forEach(([id, t, x, s]) => { const q = screw([cx + x, RY + s * 2.35, 2.05], 0.3, 0.12); scr[id] = q; port[id] = [cx + x, RY + s * 3.15, 1.2]; S.add(rod(0.38, 0.04, M.brass(), [cx + x, RY + s * 2.35, 2]), q, rod(0.24, 0.06, M.dark(), [cx + x, RY + s * 3.16, 1.2], 'y'), words(t, 0.95, [cx + x, RY + s * 1.62, 2.06], '#1d3a63', 110)); });
  const okLed = std(0x24402e, { emissive: 0x2fd36b, emissiveIntensity: 0 }), PX = -6.5, KX = [-0.5, 4.5], leds = [];
  S.add(slab(5.6, 6.3, 1.7, 0.12, std(0xe9ebec, { roughness: 0.45 }), [PX, RY, 0.3]), rod(0.17, 0.1, okLed, [PX + 1.9, RY + 0.4, 2.05]), words('24V ⎓ 2.5A', 3.2, [PX - 0.6, RY + 0.4, 2.04], '#1d3a63', 260), words('مصدر 24 فولت', 3.4, [PX, RY - 0.5, 2.04], '#5b6470', 260));
  ends(PX, [['VP1', '+V', -2, 1], ['VP2', '+V', -0.67, 1], ['VN1', '–V', 0.67, 1], ['VN2', '–V', 2, 1], ['PL', 'L', -0.7, -1], ['PN', 'N', 0.7, -1]]);
  const cubes = KX.map((x, i) => { const led = std(0x24402e, { emissive: 0x2fd36b, emissiveIntensity: 0 }); leds.push(led); S.add(slab(3.2, 6.3, 1.7, 0.1, std(0x30363d, { roughness: 0.55 }), [x, RY, 0.3]), slab(3, 0.8, 0.05, 0.03, std(0xdfe3e6), [x, RY + 1.62, 2], [], 0.01), slab(3, 0.8, 0.05, 0.03, std(0xdfe3e6), [x, RY - 1.62, 2], [], 0.01), slab(2.4, 2.1, 1.6, 0.1, std(0x5d7fa8, { transparent: true, opacity: 0.85, roughness: 0.25 }), [x, RY, 2]), rod(0.13, 0.1, led, [x + 0.85, RY + 0.7, 3.65]), words(`KA${i + 1}`, 1.7, [x - 0.15, RY + 0.25, 3.64], '#ffffff', 150), words('24V', 1.1, [x, RY - 0.55, 3.64], '#ffffff', 120)); return led; });
  ends(KX[0], [['A12', '12', -1, 1], ['A11', '11', 0, 1], ['A14', '14', 1, 1], ['KA1', 'A1', -0.8, -1], ['Z1', 'A2', 0.8, -1]]); ends(KX[1], [['C12', '12', -1, 1], ['C11', '11', 0, 1], ['C14', '14', 1, 1], ['KA2', 'A1', -0.8, -1], ['Z2', 'A2', 0.8, -1]]);
  const px = id => port[id][0], top = (id, y, z = 1.9) => [[px(id), y, z], [px(id), RY + 3.9, z], port[id]], low = (id, y) => [[px(id), y, 1.9], [px(id), RY - 3.9, 1.9], port[id]];
  /* الجاهز: تغذية المصدر، وخط السالب إلى A2، ومحايد اللمبتين */
  const Mp = [ctl(RED), blue(), ctl(), ctl(RED), blue(), ctl()], W = [ctl(RED), ctl(), ctl(), ctl()], M0 = ctl(RED);
  S.add(laid([[-3.2, 2.8, 1.8], [-3.2, -0.35, 1.9], [-3.2, -0.35, 1.2], [-13, -0.35, 1.2], [-13, -12.4, 1.2], [-13, -12.4, 0.55], [px('PL'), -12.4, 0.55], ...low('PL', -12.4)], 0.13, M0), laid([[1.9, 3.8, 1.8], [1.9, 0, 1.9], [1.9, 0, 1.2], [-13.4, 0, 1.2], [-13.4, -12.75, 1.2], [-13.4, -12.75, 0.55], [px('PN'), -12.75, 0.55], ...low('PN', -12.75)], 0.13, blue()));
  { const n = px('VN1'); S.add(laid([[n - 0.32, RY + 3.15, 1.2], [n - 0.32, -2.05, 1.9], [n - 0.32, -2.05, 1.2], [-12.6, -2.05, 1.2], [-12.6, -12.05, 1.2], [-12.6, -12.05, 0.55], [px('Z2'), -12.05, 0.55], ...low('Z2', -12.05)], 0.13, blue()), laid([[px('Z1'), -12.05, 0.55], ...low('Z1', -12.05)], 0.13, blue())); }
  S.add(laid([[4, 3.8, 1.8], [4, -1.3, 1.9], [4, -1.3, 0.55], [13.4, -1.3, 0.55], [13.4, -1.3, 1.2], [13.4, -15.2, 1.2], [15, -15.2, C.down.pt(2, 3.1)[2]], ...C.down.via(2)], 0.13, blue()));
  /* أسلاك الحساسين: من الكنكتور الجانبي العلوي، فالمجرى الطولي، فالعرضي. آخر جزء من كل سلك بيد اللاعب */
  const LAY = { BN1: [0, 5, 0.1, 'VP1'], BU1: [1, 3, -0.6, 'VN1'], BK1: [2, 1, -12.75, 'KA1'], BN2: [3, 4, -0.25, 'VP2'], BU2: [4, 2, -0.95, 'VN2'], BK2: [5, 0, -13.1, 'KA2'] }, ids = Object.keys(LAY);
  ids.forEach((id, n) => { const [i, k, y, h] = LAY[id], x = 14.6 - k * 0.4, a = C.up.pt(i, 3.1), t = 9.1 + k * 0.35; S.add(laid([...C.up.via(i).reverse(), [a[0], t, a[2]], [15.2, t, a[2]], [15.2, t, 1.2], [x, t, 1.2], [x, y, 1.2], [x, y, 0.55], [px(h), y, 0.55]], 0.13, Mp[n])); });
  const mk = (id, k, m, root, home, lead, free, tag, name) => { const c = cord(S, { root, home, hue: 'R', lead, free, r: 0.14 }); c.body.material = m; return Object.assign(c, { id, k, tag, name }); };
  const HOME = { BN1: [-9.9, -4.7, 5], BN2: [-8.4, 0.9, 5], BU1: [-5.6, 1.3, 5], BU2: [-2.9, 0.5, 5], BK1: [-3, -14.6, 5], BK2: [2.2, -14.6, 5] };
  const wa_ = [['BN1', 'PW', '+1', 'الأحمر +1 القادم من بني الحساس الحثي'], ['BU1', 'M0', '–1', 'الأزرق –1 القادم من أزرق الحساس الحثي'], ['BK1', 'S1', 'S1', 'الأسود S1: إشارة الحساس الحثي'], ['BN2', 'PW', '+2', 'الأحمر +2 القادم من بني الحساس السعوي'], ['BU2', 'M0', '–2', 'الأزرق –2 القادم من أزرق الحساس السعوي'], ['BK2', 'S2', 'S2', 'الأسود S2: إشارة الحساس السعوي']].map(([id, k, tag, name], n) => mk(id, k, Mp[n], [px(LAY[id][3]), LAY[id][2], 0.55], HOME[id], [0, id[1] === 'K' ? -0.3 : 0.3, 1], [0, id[1] === 'K' ? 1 : -1, 0.1], tag, name));
  const hole = (id, tag, label, dir, sx = 1) => { const c = id[0] === 'V' ? PX : id === 'KA1' || id[0] === 'A' ? KX[0] : KX[1]; return { id, tag, label, dir, at: () => v3(...port[id]), mark: () => v3(c + (port[id][0] - c) * sx, port[id][1] - dir.y * 0.9, 1.6) }; };
  const ha = [hole('VP1', '+', 'الطرف الأول +V في المصدر', DN, 1.35), hole('VP2', '+', 'الطرف الثاني +V في المصدر', DN, 1.35), hole('VN1', '–', 'الطرف الأول –V في المصدر', DN, 1.35), hole('VN2', '–', 'الطرف الثاني –V في المصدر', DN, 1.35), hole('KA1', 'A1', 'الطرف A1 في الريليه KA1', UP), hole('KA2', 'A1', 'الطرف A1 في الريليه KA2', UP)];
  wa_.forEach(c => { const h = LAY[c.id][3], y = LAY[c.id][2]; guide(c, ha.find(q => q.id === h), [[px(h), y, 1.9], [px(h), RY + (y > -5 ? 3.9 : -3.9), 1.9]], 0.3); });
  /* أسلاك التلامسات: 1 من القاطع، و2 بين الريليهين، و3 و4 إلى اللمبتين عبر الكنكتور السفلي */
  S.add(laid([[-2.8, 2.8, 1.8], [-2.8, -1.3, 1.9], [-2.8, -1.3, 1.2], [px('C11'), -1.3, 1.2]], 0.13, W[0]));
  [['A14', 2, -1.65, 13, 0, -15.55], ['A12', 3, -2, 12.6, 1, -15.9]].forEach(([h, m, y, x, i, b]) => S.add(laid([[px(h), y, 0.55], [x, y, 0.55], [x, y, 1.2], [x, b, 1.2], [15, b, C.down.pt(i, 3.1)[2]], ...C.down.via(i)], 0.13, W[m])));
  const wb_ = [mk('W1', 'W1', W[0], [px('C11'), -1.3, 1.2], [3.1, 0.7, 5], [0, 0.3, 1], [0, -1, 0.1], '1', 'الأحمر 1 القادم من القاطع'), mk('W2', 'W2', W[1], port.C14, [8, -3.4, 5], [0, 1, 0.5], [-0.2, -1, 0.1], '2', 'الأسود 2 الخارج من 14 في KA2'), mk('W3', 'W3', W[2], [px('A14'), -1.65, 0.55], [1.2, 0.7, 5], [0, 0.3, 1], [0, -1, 0.1], '3', 'الأسود 3 الذاهب إلى لمبة المعدن'), mk('W4', 'W4', W[3], [px('A12'), -2, 0.55], [-3.2, 0.2, 5], [0, 0.3, 1], [0, -1, 0.1], '4', 'الأسود 4 الذاهب إلى لمبة البلاستيك')];
  const hb = [hole('A12', '12', 'الطرف 12 في KA1', DN, 1.5), hole('A11', '11', 'المشترك 11 في KA1', DN, 1.5), hole('A14', '14', 'الطرف 14 في KA1', DN, 1.5), hole('C12', '12', 'الطرف 12 في KA2', DN, 1.5), hole('C11', '11', 'المشترك 11 في KA2', DN, 1.5)];
  guide(wb_[0], hb[4], top('C11', -1.3).slice(0, 2), 0.3); guide(wb_[1], hb[1], [[px('C14'), RY + 3.9, 1.9], [px('C14'), -0.95, 1.9], [px('C14'), -0.95, 1.2], [px('A11'), -0.95, 1.2], [px('A11'), -0.95, 1.9], [px('A11'), RY + 3.9, 1.9]], 0.3); guide(wb_[2], hb[2], top('A14', -1.65).slice(0, 2), 0.3); guide(wb_[3], hb[0], top('A12', -2).slice(0, 2), 0.3);

  /* خارج اللوحة: سير دلافين، والسعوي من أعلى، والحثي من أسفل بين دلفينين، وبرج إشارة */
  const FY = -39.3, grey = std(0x59616b, { roughness: 0.55 }), rolls = Array.from({ length: 8 }, (_, i) => { const o = group(rod(0.7, 5, std(0xb9c0c6, { metalness: 0.6, roughness: 0.35 }), [0, 0, 2]), rod(0.12, 0.05, M.dark(), [0, 0.4, 4.55])); o.position.set(-10.5 + i * 3, FY - 0.7, 1); S.add(o); return o; });
  S.add(slab(24, 0.8, 0.5, 0.1, grey, [0, FY - 1.9, 0.2]), slab(24, 0.8, 0.4, 0.1, grey, [0, FY - 1.9, 4.6]), ...[-10, 10].map(x => slab(0.9, 6, 0.6, 0.1, grey, [x, FY - 5, 1.6])), slab(0.7, 9, 0.5, 0.08, grey, [-3.2, FY + 2, -0.2]), slab(4.4, 0.45, 2.6, 0.06, M.steel(), [-1.4, FY + 5.55, 0.3]), slab(3, 0.45, 2.6, 0.06, M.steel(), [0, FY - 2.35, 1.6]));
  const B = [0, 1].map(i => { const o = sensor(i); o.position.set(0, i ? FY + 3.7 : FY - 0.25, i ? 2.4 : 2.9); if (!i) o.rotation.z = Math.PI; S.add(o); return o; });
  S.add(words('B2 · سعوي', 3, [3.1, FY + 6, 2.6], '#1d3a63', 240), words('B1 · حثي', 3, [3.2, FY - 4, 2.9], '#1d3a63', 240));
  const TX = 14.5, lens = { g: lamp(0x2fae5a), w: lamp(0xf0ead6) }; S.add(rod(1.5, 0.5, M.dark(), [TX, FY - 3.4, 2], 'y'), rod(0.35, 4, M.steel(), [TX, FY - 1.3, 2], 'y'), rod(1.15, 0.4, M.dark(), [TX, FY + 0.8, 2], 'y'), rod(1.1, 1.9, lens.g, [TX, FY + 1.95, 2], 'y'), rod(1.15, 0.25, M.dark(), [TX, FY + 3, 2], 'y'), rod(1.1, 1.9, lens.w, [TX, FY + 4.1, 2], 'y'), rod(1.15, 0.5, M.dark(), [TX, FY + 5.3, 2], 'y'), words('معدن', 1.7, [TX, FY + 1.95, 3.15], '#0c2a18', 160), words('بلاستيك', 1.9, [TX, FY + 4.1, 3.15], '#3a3526', 190));
  /* كبل كل حساس رمادي وفيه ثلاثة أسلاك: بني وأزرق وأسود كما تأتي من المصنع */
  const coat = std(0x6d757e, { roughness: 0.7 }), tail = [[0, 1, 2], [3, 4, 5]].map((q, s) => { const z = C.up.pt(q[1], 0)[2], xx = C.up.pt(0, 0)[0], zc = s ? 5.6 : 4.7; q.forEach((i, j) => { const a = C.up.pt(i, -3.1); S.add(tube([a, [a[0], a[1] - 0.8, a[2]], [xx - 0.2, 1.7, z + (j - 1) * 0.16], [xx - 0.2, 0.9, z + (j - 1) * 0.12]], 0.12, std([0x7b4a26, 0x2a62c8, 0x1c1f24][j], { roughness: 0.4 }))); });
    S.add(tube([[xx - 0.2, 1.1, z], [xx - 0.2, -1, z], [15.7, -6, zc], [15.7, -14, zc], [15.7, -24, zc], ...(s ? [[15, -26.6, zc], [12.5, -27.3, zc], [5, -27.4, 5], [2.3, -28, 4.2], [2, -29.2, 2.4]] : [[15, -26.2, zc], [12.5, -26.9, 4], [4, -26.9, 3], [-1, -26.9, 3], [-1.9, -27.6, 2.7], [-2, -29.2, 2.4]]), ...(s ? [[2, -30.8, 2.4], [0.6, -31.6, 2.4], [0, FY + 7.4, 2.4], [0, FY + 7.9 - 0.2, 2.4]].slice(0, 3) : [[-2, -31, 1], [-4.6, -32.4, -0.6], [-4.8, -38, -0.8], [-4.8, -44, -0.6], [-2.6, FY - 6.2, 1.6], [-0.4, FY - 6, 2.9], [0, FY - 4.7, 2.9]])], 0.27, coat)); return 0; });
  { const xx = C.down.pt(0, 0)[0], z = C.down.pt(1, 0)[2]; [0, 1, 2].forEach(i => { const a = C.down.pt(i, -3.1); S.add(tube([a, [a[0], a[1] - 0.6, a[2]], [xx, -23.3, z + (i - 1) * 0.16], [xx, -24, z + (i - 1) * 0.12]], 0.12, i === 2 ? blue() : W[2 + i])); }); S.add(tube([[xx, -23.8, z], [xx, -25.4, z], [15.4, -27.4, z], [9, -27.6, z], [6.6, -27.9, 2.2], [6, -29.2, 2.4], [6.2, -31, 2.2], [9, -32.4, 0.6], [16.8, -33.6, -0.4], [17.4, -39, 0], [16.6, FY - 3.2, 1.4], [15.6, FY - 3.3, 1.8]], 0.27, coat)); }
  const skins = { metal: std(0x8f989f, { metalness: 0.8, roughness: 0.35 }), plastic: std(0x3aa6a0, { roughness: 0.6 }) }, part = slab(4, 3, 3, 0.15, skins.metal, [0, 0, 0]); part.position.set(-14, FY + 1.5, 1.4); S.add(part);

  /* الحالة: من في مدى الحساسين، والحساسية، والقاطع */
  const st = { b: 0, kind: '', near: 0, wide: 0 }, was = [0, 0]; let roll = null, move = 0;
  const live = () => { const k = [st.b && st.near && st.kind === 'metal', st.b && (st.near || st.wide)].map(q => (q ? 1 : 0)), s = st.b ? sortState(SORT, ...k) : {}; okLed.emissiveIntensity = st.b ? 1.2 : 0; B.forEach((o, i) => o.lit(k[i])); leds.forEach((l, i) => { l.emissiveIntensity = k[i] ? 1.3 : 0; }); lens.g.emissiveIntensity = s.metal ? 1 : 0; lens.w.emissiveIntensity = s.plastic ? 0.9 : 0;
    [M0, Mp[0], Mp[3], W[0]].forEach(m => { m.emissiveIntensity = st.b ? 0.6 : 0; }); [[Mp[2], k[0]], [Mp[5], k[1]], [W[1], k[1]], [W[2], s.metal], [W[3], s.plastic]].forEach(([m, on]) => { m.emissiveIntensity = on ? 0.8 : 0; }); if (k[0] !== was[0] || k[1] !== was[1]) { if (st.b) g.sound('clack'); [was[0], was[1]] = k; } return s; };
  const spin = t => { const dt = Math.min(0.05, t - (roll ?? t)); roll = t; if (move) rolls.forEach(o => { o.rotation.z -= dt * 5; }); };
  const fix = (cs, hs, map, on) => cs.forEach(c => { c.show(true); c.at = on ? Object.keys(map).find(h => map[h] === c.id) : ''; if (on) { const h = hs.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); } else { c.tip.copy(c.home); c.dir.copy(c.free); } c.draw(1); });
  const s24 = ['VP1', 'VP2', 'VN1', 'VN2', 'KA1', 'KA2'].map(k => scr[k]), s230 = ['A12', 'A11', 'A14', 'C11', 'C14'].map(k => scr[k]);
  /** n: ‏0 لا شيء موصول، 1 الحساسان موصولان، 2 التلامسات أيضًا. */
  const reset = n => { w.lights(1); w.dimTo(0); w.tick = null; g.hum(0); roll = null; move = 0; Object.assign(st, { b: 0, kind: '', near: 0, wide: 0 }); was[0] = was[1] = 0; cb.set(false); part.visible = false; fix(wa_, ha, PROX, n > 0); fix(wb_, hb, SORT, n > 1); wb_.forEach(c => c.show(n > 0)); [...s24, ...s230].forEach(q => q.turn(1)); live(); };
  const VF = [2.6, FY + 1.2, 30, 18], VA = [-2.6, -6.6, 21, 20], VB = [2, -3.6, 13.5, 11];

  const why = { name: 'من يرى القطعة؟', enter() {
    reset(0); part.visible = true; part.material = skins.metal; part.position.x = -7; w.view(...VF); g.notes(['الحساس السعوي', () => v3(-4.6, FY + 8, 3), 'org'], ['الحساس الحثي', () => v3(-4.4, FY - 4.4, 5), 'src']);
    g.say('سير ينقل قطعًا من المعدن والبلاستيك. نريد أن تعرف اللوحة نوع كل قطعة دون أن تلمسها. هل يصلح ضاغط أو مفتاح يد؟', ['لا، نحتاج حساسًا', () => { g.sound('ok'); two('صحيح.'); }], ['نعم', () => { g.sound('dead'); two('الضاغط يحتاج يدًا عند كل قطعة.'); }]);
    const two = q => g.say(`الحساس\n${q}\nالحساس مفتاح بلا لمس: يغلق دائرته حين تقترب القطعة من وجهه.\nالحثي يكشف المعدن فقط.\nالسعوي يكشف أغلب المواد: المعدن والبلاستيك والخشب والماء.`, ['لماذا؟ انظر داخلهما', g.next]);
  } };
  const see = { name: 'داخل الحساسين', enter() {
    reset(0); w.view(300, 0, 19, 19, true); w.tick = IN.tick; const done = new Set(), MAT = { steel: 'حديد', alu: 'ألومنيوم', plastic: 'بلاستيك' };
    const TELL = [{ steel: [1, 5, 'المجال المغناطيسي يولّد في الحديد تيارات صغيرة، فيضعف المجال، فتلاحظ الإلكترونيات ذلك وتشغّل الخرج.'], alu: [1, 3.1, 'كشفه أيضًا، لكن من مسافة أقرب: نحو نصف مسافة الحديد أو أقل. راجع كتالوج الحساس.'], plastic: [0, 2.6, 'لم يره أبدًا مهما اقترب. البلاستيك لا يمر فيه تيار، فلا يتأثر المجال المغناطيسي.'] }, { steel: [1, 5, 'اقتراب أي مادة يغيّر سعة الصفيحة، أي قدرتها على تخزين الشحنة. فيشتغل الخرج.'], alu: [1, 5, 'كشفه كما كشف الحديد.'], plastic: [1, 3.4, 'كشف البلاستيك أيضًا، من مسافة أقرب من المعدن. لذلك فيه برغي لضبط الحساسية.'] }];
    const ask = i => { IN.piece.visible = false; IN.U.forEach(u => u.lit(0)); const left = Object.keys(MAT).filter(k => !done.has(i + k)); if (!left.length) { if (i) { end(); return; } ask(1); return; }
      g.say(`${i ? 'السعوي: صفيحة تصنع مجالًا كهربائيًا أمام الوجه.' : 'الحثي: ملف يصنع مجالًا مغناطيسيًا أمام الوجه.'} قرّب إليه قطعة وراقب اللمبة الصغيرة.`, ...left.map(k => [MAT[k], () => { done.add(i + k); go(i, k); }])); };
    const go = (i, k) => { const [on, x, t] = TELL[i][k]; g.say('…'); IN.skin(k); IN.piece.visible = true; const y = IN.U[i].y; w.anim(1.1, q => IN.piece.position.set(8 + (x - 1.6 - 8 + 0.2) * q, y, 0.4), () => { IN.U[i].lit(on); g.sound(on ? 'beep' : 'dead'); g.say(`${MAT[k]}: ${on ? 'كُشف' : 'لم يُكشف'}\n${t}`, ['التالي', () => ask(i)]); }); };
    const end = () => g.say('أسلاك كل حساس ثلاثة، وألوانها من المصنع:\nالبني: موجب 24 فولت.\nالأزرق: السالب.\nالأسود: الإشارة. يخرج منه موجب حين يكشف. هذا النوع اسمه PNP مفتوح في الراحة NO.', ['ولماذا الريليه؟', () => g.say('خرج الحساس ضعيف: 24 فولت ونحو 0.2 أمبير. فنجعله يشغّل ملف ريليه، وتلامس الريليه يشغّل لمبة 230 فولت. وبهذا تنفصل الدائرتان كهربائيًا.', ['انظر داخل الريليه', g.next])]);
    ask(0);
  } };
  const core = { name: 'داخل الريليه', enter() {
    reset(0); RC.set(0); w.view(400, -1.4, 18.6, 17, true);
    const move = (a, b, f) => { g.targets([]); g.say('…'); w.anim(0.5, k => RC.set(a + (b - a) * k), () => { g.sound('clack'); f(); }); };
    g.say('الريليه مرتاح:\nالريليه مفتاح يحرّكه مغناطيس.\nالنابض يرفع الذراع، فيلامس 11 الطرف 12.\nاللمبة الموصولة على 12 مضيئة، والتي على 14 مطفأة.', ['أعطِ الملف 24 فولت', () => move(0, 1, () => g.say('الريليه جاذب:\nمرّ التيار في الملف من A1 إلى A2، فصار مغناطيسًا وجذب الذراع.\nترك 11 الطرف 12 ولامس 14.\nانطفأت لمبة وأضاءت الأخرى.', ['اقطع عن الملف', () => move(1, 0, () => g.say('رجع إلى مكانه:\nاختفى المغناطيس، فرفع النابض الذراع إلى 12.\nالملف والتلامس لا يتصلان كهربائيًا: 24 فولت هنا، و230 فولت هناك.', ['لماذا ليس كونتاكتورًا؟', swap]))]))]);
    const swap = () => g.say('لماذا ريليه لا كونتاكتور؟\nالملف: كونتاكتور لوحتنا ملفه 230 فولت، والحساس يخرج 24 فقط.\nالتيار: قد يسحب ملف الكونتاكتور 24 فولت أكثر مما يتحمله خرج الحساس.\nالتلامس: نحتاج طرفًا ينتقل بين 12 و14 ليختار اللمبة.\nولو كان الحمل محركًا: الحساس يشغّل الريليه، والريليه يشغّل الكونتاكتور.', ['إلى المخطط', g.next]);
  } };
  const draw = { name: 'المخطط', enter() {
    reset(0); w.view(199.8, 0, 27.6, 21, true); PL.show(0, 0);
    const Q = [['دائرتان منفصلتان', 'يسار: 24 فولت، فيها الحساسان وملفا KA1 وKA2. يمين: 230 فولت، فيها تلامسات الريليهين واللمبتان.', 0, 0, 'أدخل قطعة بلاستيك'], ['بلاستيك', 'السعوي وحده كشفها، فجذب KA2 وأغلق ⁦11-14⁩. وKA1 مرتاح، فتلامسه ⁦11-12⁩ مغلق. أضاءت لمبة البلاستيك.', 0, 1, 'أدخل قطعة معدن'], ['معدن', 'كشفها الحساسان، فجذب الريليهان. انتقل KA1 من 12 إلى 14، فانطفأت لمبة البلاستيك وأضاءت لمبة المعدن.', 1, 1, 'أبعد القطعة'], ['لا قطعة', 'ارتاح KA2 فانقطع الطريق عن اللمبتين معًا. لذلك وضعناه أولًا.', 0, 0, 'إلى اللوحة']];
    const step = i => { if (i === Q.length) { g.next(); return; } const [n, x, a, b, t] = Q[i]; if (i) g.sound('clack'); PL.show(a, b); g.say(`${i + 1} من ${Q.length} · ${n}\n${x}`, [t, () => step(i + 1)]); }; step(0);
  } };
  const judge = (f, back, text) => c => { const r = f(c); if (r.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say(text); g.sound('breaker'); w.wait(1, () => { g.sound(r.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(r, back)); }); };
  const off = s => { const go = s.enter; s.enter = () => { go(); g.notes(['القاطع مفصول. تأكد بالقياس قبل اللمس', () => v3(-2, 3.6, 3), 'org']); }; return s; };
  const wa = off(wiring(g, w, wa_, ha, judge(proxVerdict, 4, 'نشغّل مصدر 24 فولت، ونمرّر قطعة معدن…'), { name: 'توصيل الحساسين', view: () => VA, reset() { reset(0); s24.forEach(q => q.turn(0)); } }));
  const wb = off(wiring(g, w, wb_, hb, judge(sortVerdict, 5, 'نرفع القاطع، ونمرّر القطعتين…'), { name: 'توصيل التلامسات', view: () => VB, reset() { reset(1); s230.forEach(q => q.turn(0)); } }));
  const tight = { name: 'شدّ الأطراف', enter() { reset(2); [...s24, ...s230].forEach(q => q.turn(0)); tighten(g, w, '', 'شدّ أطراف 24 فولت أولًا.', s24, () => [-2.6, RY, 15.5, 11], () => tighten(g, w, '', 'والآن أطراف التلامسات.', s230, () => [2, RY + 2, 9.5, 8]).enter()).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(2); w.tick = spin; w.view(-1, -2, 20, 22); st.wide = 1; g.say('ارفع القاطع.'); g.targets([{ id: 'cb', label: 'مقبض القاطع', at: () => v3(-3, 6, 4), tap() { g.targets([]); cb.set(true); g.sound('breaker'); st.b = 1; live(); w.wait(0.9, tune); } }]);
    const tune = () => { w.view(...VF); g.say('لا قطعة على السير، ومع ذلك أضاءت لمبة البلاستيك! حساسية السعوي عالية، فهو يرى الدلافين نفسها. أدر برغي الحساسية فيه.'); g.targets([{ id: 'pot', label: 'برغي الحساسية', cls: 'scr', at: () => B[1].pot.getWorldPosition(v3()), tap() { g.targets([]); g.sound('turn'); w.anim(0.8, k => { B[1].pot.rotation.z = -k * 2; }, () => { st.wide = 0; live(); g.say('انطفأت. صار يكشف القطعة ولا يكشف ما خلفها. هكذا يُضبط السعوي في مكانه بعد كل تركيب.', ['التالي', pick]); }); } }]); };
    const tried = new Set(), NAME = { metal: 'قطعة معدن', plastic: 'قطعة بلاستيك' };
    const pick = () => { const l = Object.keys(NAME).filter(k => !tried.has(k)); if (!l.length) { third(); return; } g.say(tried.size ? 'والآن الأخرى.' : 'أدخل قطعة، وراقب الحساسين والبرج.', ...l.map(k => [NAME[k], () => { tried.add(k); pass(k); }])); };
    const pass = k => { g.say('…'); st.kind = k; part.material = skins[k]; part.visible = true; move = 1; g.hum(1); let hit = 0; const go = (a, b, t, f) => w.anim(t, q => { part.position.x = a + (b - a) * q; const n = Math.abs(part.position.x) < 2 ? 1 : 0; if (n !== st.near) { st.near = n; live(); } }, f);
      go(-14, 0, 2.2, () => { move = 0; g.hum(0); hit = 1; g.say(k === 'metal' ? 'كشفها الاثنان: أضاءت لمبتا الحساسين، وجذب KA1 وKA2. البرج: معدن. أوقفنا السير لحظة لترى.' : 'كشفها السعوي وحده، والحثي لم يرها. جذب KA2 فقط. البرج: بلاستيك.', ['أكمل السير', () => { move = 1; g.hum(1); g.say('…'); go(0, 14, 2, () => { move = 0; g.hum(0); part.visible = false; pick(); }); }]); }); };
    const third = () => g.say('سؤال أخير: خزان بلاستيك، ونريد أن نعرف من خارجه هل وصل الماء إلى مستوى معيّن. أي حساس؟', ['السعوي', () => { g.sound('ok'); g.win({ title: 'الحساسان يفرزان القطع', text: 'الحثي للمعدن فقط، والسعوي لأغلب المواد، حتى الماء خلف جدار بلاستيك رقيق. البني موجب، والأزرق سالب، والأسود إشارة إلى A1 في الريليه. وتلامس الريليه يشغّل الحمل.' }); }], ['الحثي', () => { g.sound('dead'); g.say('الحثي يحتاج معدنًا، والماء والبلاستيك ليسا كذلك.', ['اختر من جديد', third]); }]);
  } };
  g.why = { 'PW>VP1': 'البني في الحساس يحتاج الموجب ليعمل الحساس. وطرفا +V متصلان في الداخل، فلا فرق بينهما.', 'PW>VP2': 'البني في الحساس يحتاج الموجب ليعمل الحساس. وطرفا +V متصلان في الداخل، فلا فرق بينهما.', 'M0>VN1': 'الأزرق يرجع إلى السالب، وبه تكتمل تغذية الحساس.', 'M0>VN2': 'الأزرق يرجع إلى السالب، وبه تكتمل تغذية الحساس.', 'S1>KA1': 'حين يكشف الحثي معدنًا يخرج موجب من الأسود، فيصل إلى A1 ويجذب KA1. وA2 موصول بالسالب.', 'S2>KA2': 'حين يكشف السعوي أي قطعة يخرج موجب من الأسود، فيجذب KA2.', 'W1>C11': 'الكهرباء تنتظر عند المشترك 11 في KA2، ولا تعبر حتى تأتي قطعة.', 'W2>A11': 'لا يصل السلك 2 إلى KA1 إلا وهناك قطعة. ومن المشترك 11 يختار KA1 الطريق.', 'W3>A14': '14 يُغلق حين يجذب KA1، أي حين تكون القطعة معدنًا.', 'W4>A12': '12 مغلق في الراحة. فإن جاءت قطعة ولم يجذب KA1 فهي ليست معدنًا.' };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); g.meter(); w.tick = null; f(); }; return s; };
  return [why, see, core, draw, wa, wb, tight, run].map(plain);
};
export const SENSORS = { proximity: { holes: [], build: sGame } };
