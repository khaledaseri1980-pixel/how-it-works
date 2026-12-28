// مناطق الحي خارج البيوت والمحلات: الحديقة الترفيهية غربًا، والمنطقة الصناعية شرقًا، ولافتة عند مدخل كل منطقة. يُمشى فيها كلها.
import { ball, box, lathe, sheet, surf, tube } from './geo.js';
export const WEST = -108, EAST = 294;
export const BENCHES = [[-72, -10.6, 1], [-80, -10.6, 1], [-72, -25.4, -1], [-80, -25.4, -1], [-66, 10.4, -1]];
export const TREES = [[-59, -13, 1.2], [-60, -27, 1.4], [-95, -12, 1.3], [-101, -22, 1.1], [-88, -27, 1.5], [-62, -28, 1], [-59, 25, 1.1], [-61, 12, 0.9], [-80, 28, 1.2], [-103, 8, 1], [-64, 28, 1.3]];
/** أي منطقة أنت فيها الآن؟ */
export const zoneName = (x, z) => x < -49 ? 'المنطقة الترفيهية' : x > 175 ? 'المنطقة الصناعية' : Math.abs(z) > 55 ? (z < 0 ? 'الحي الشمالي' : 'الحي الجنوبي') : Math.abs(x - 65) < 9 && Math.abs(z) > 10 ? 'الحي السكني' : 'المنطقة التجارية';
const POSTS = [[-57.5, -8.4], [-57.5, 8.4], [178.5, -8.4], [178.5, 8.4], [57.6, -11], [72.4, -11], [57.6, 11], [72.4, 11]];
const FOUNTAIN = [-76, -18], CONTAINERS = [[186, 22, '#d8433b', 0], [186, 25, '#2f78c4', 0], [186, 22, '#f0a326', 1], [197, 23.5, '#2f9a62', 0]], TRUCKS = [[192, -9.5, '#e8433b'], [214, 9.5, '#2f78c4']];
const DRUMS = [[205, 14], [208, 15.5], [206.5, 18]], PYLON = [222, 22];
const rect = (x, z, a, b) => [x - a, z - b, x + a, z + b];
export const SOLID = [
  ...POSTS.map(([x, z]) => rect(x, z, 0.2, 0.2)),
  ...[[-68, -22], [-84, -22], [-68, -13.6], [-84, -13.6], [-92, -18], [-64, -18]].map(([x, z]) => rect(x, z, 1.15, 1.15)),
  /* الحديقة: النافورة والألعاب والمرمى وعربة المثلجات */
  rect(...FOUNTAIN, 3.6, 3.6), [-99.5, 9.5, -98.9, 14.6], [-92.6, 13.6, -87.4, 15.4], [-77.2, 15.2, -74.8, 16.8], [-70.4, 19.7, -65.6, 20.3], [-103.6, 16.6, -102.6, 21.4], [-85.4, 16.6, -84.4, 21.4], rect(-62, -11, 1.2, 0.7),
  /* الصناعية: المستودعان والمصنع والحاويات والشاحنات والرافعة والمحول */
  [178, -30, 196, -15], [200, -30, 218, -15], [200, 20, 201, 21], [214, 20, 215, 21], [200, 29, 201, 30], [214, 29, 215, 30], [182.9, 20.7, 189.1, 26.3], [193.9, 22.2, 200.1, 24.8], ...TRUCKS.map(([x, z]) => [x - 3.9, z - 1.3, x + 3.4, z + 1.3]), ...DRUMS.map(([x, z]) => rect(x, z, 1, 0.7)), rect(...PYLON, 3.4, 3.4), rect(178, 12, 1.4, 1.1),
];
export function zones(add) {
  const A = seg => (mat, col, f) => add(mat, col, f, seg), park = A('park'), ind = A('ind'), st = A('arch');
  const flat = (a, mat, col, x0, z0, x1, z1, y, n = 8) => a(mat, col, g => sheet(g, 1, y, 1, x0, z0, x1, z1, n));
  const cube = (a, mat, col, x0, y0, z0, x1, y1, z1, n = 4) => a(mat, col, g => box(g, x0, y0, z0, x1, y1, z1, n));
  /* لافتة فوق الطريق تُقرأ من الجهتين. axis: اتجاه المشي تحتها */
  const arch = (name, color, at, c, axis, span) => {
    const P = axis === 'x' ? (d, u, y) => [at + d, y, c + u] : (d, u, y) => [c + u, y, at + d];
    for (const e of [-1, 1]) st('metal', '#2b3a55', g => { tube(g, P(0, e * span, 0), P(0, e * span, 6.4), 0.17, 8); ball(g, ...P(0, e * span, 6.5), 0.25, 8); });
    st('metal', '#2b3a55', g => { for (const y of [4.75, 6.15]) tube(g, P(0, -span, y), P(0, span, y), 0.07, 6); });
    for (const s of [-1, 1]) { const flip = axis === 'x' ? -s : s; const t = st('sign:' + name + ':' + color, '#ffffff', g => surf(g, (u, v) => P(s * 0.05, (u - 0.5) * 6.4 * flip, 4.8 + v * 1.3), 1, 1)); t.t.splice(0, t.t.length, 0, 0, 1, 0, 0, 1, 1, 1); }
  };
  arch('المنطقة الترفيهية', '#23803a', -57.5, 0, 'x', 8.4); arch('المنطقة الصناعية', '#8a4a1f', 178.5, 0, 'x', 8.4); arch('الحي السكني', '#1d4f9a', -11, 65, 'z', 7.4); arch('الحي السكني', '#1d4f9a', 11, 65, 'z', 7.4);

  /* === الحديقة === */
  flat(park, 'grass', '#ffffff', WEST, -30, -56, -9, 0.05); flat(park, 'grass', '#ffffff', WEST, 9, -56, 30, 0.05);
  flat(park, 'paving', '#ffffff', -100, -19.4, -56, -16.6, 0.08); flat(park, 'paving', '#ffffff', -77.4, -29, -74.6, -9, 0.085); flat(park, 'paving', '#e9dcc2', -83, -25, -69, -11, 0.09);
  const [fx, fz] = FOUNTAIN;
  park('stone', '#e8e2d4', g => { lathe(g, fx, 0.09, fz, [[3.5, 0], [3.5, 0.7], [3.2, 0.75], [3.1, 0.3], [0.001, 0.3]], 30); lathe(g, fx, 0.3, fz, [[0.5, 0], [0.32, 1.5], [1.5, 1.75], [1.55, 2], [1.3, 1.95], [0.25, 1.85], [0.2, 2.8], [0.7, 3], [0.6, 3.15], [0.001, 3.1]], 24); });
  park('paintwork', '#35b8e8', g => { sheet(g, 1, 0.62, 1, fx - 2.2, fz - 2.2, fx + 2.2, fz + 2.2, 3); lathe(g, fx, 2.2, fz, [[1.4, 0], [0.001, 0.02]], 22); });
  park('ceramic', '#bfeaff', g => { ball(g, fx, 3.6, fz, 0.22, 8); for (let i = 0; i < 40; i++) { const a = i * 0.785, k = (i % 5 + 1) / 5; ball(g, fx + Math.cos(a) * k * 2.3, 3.5 + Math.sin(k * 2.6) * 0.8 - k * k * 2.6, fz + Math.sin(a) * k * 2.3, 0.07, 5); } });
  for (const [c, x, z] of [['#e8343c', -68, -22], ['#ffd23f', -84, -22], ['#d9708d', -68, -13.6], ['#9270e6', -84, -13.6], ['#ff9430', -92, -18], ['#e8343c', -64, -18]]) { park('brick', '#cfa070', g => lathe(g, x, 0.06, z, [[1.3, 0], [1.3, 0.3], [1.1, 0.32], [0.001, 0.32]], 16)); park('leaf', '#4a7a38', g => { for (let i = 0; i < 14; i++) ball(g, x + Math.cos(i * 2.4) * (i % 4) * 0.28, 0.45, z + Math.sin(i * 2.4) * (i % 4) * 0.28, 0.2, 6); }); park('paintwork', c, g => { for (let i = 0; i < 22; i++) ball(g, x + Math.cos(i * 1.9) * (i % 5) * 0.23, 0.63, z + Math.sin(i * 1.9) * (i % 5) * 0.23, 0.09, 5); }); }
  /* عربة المثلجات */
  cube(park, 'paintwork', '#ff9ccc', -63.1, 0.45, -11.6, -60.9, 1.35, -10.4); park('paintwork', '#ffffff', g => { for (const x of [-63, -61]) tube(g, [x, 1.3, -11], [x, 2.5, -11], 0.04, 6); }); park('paintwork', '#e0447f', g => lathe(g, -62, 2.45, -11, [[1.6, 0], [0.9, 0.35], [0.001, 0.55]], 12)); park('rubber', '#202225', g => { for (const x of [-62.7, -61.3]) for (const z of [-11.65, -10.35]) ball(g, x, 0.35, z, 0.3, 10); });
  /* ساحة الألعاب: زحليقة وأرجوحة وميزان ومتسلق */
  flat(park, 'paintwork', '#e8603c', -101, 8, -72, 22, 0.07); flat(park, 'paintwork', '#3f9fee', -96, 10, -82, 20, 0.075);
  park('metal', '#c9d2d8', g => { for (const x of [-99.4, -99]) { tube(g, [x, 0, 9.7], [x, 2.6, 10.8], 0.06, 6); } for (let i = 1; i < 8; i++) tube(g, [-99.4, i * 0.32, 9.7 + i * 0.137], [-99, i * 0.32, 9.7 + i * 0.137], 0.035, 5); });
  park('paintwork', '#ffd23f', g => { box(g, -99.5, 2.5, 10.7, -98.9, 2.62, 11.5, 2); surf(g, (u, v) => [-99.5 + u * 0.6, 2.58 - 2.35 * Math.sin(v * Math.PI / 2), 11.5 + v * 3], 3, 10, { both: true }); for (const x of [-99.5, -98.9]) surf(g, (u, v) => [x, 2.6 - 2.35 * Math.sin(v * Math.PI / 2) + u * 0.25, 11.5 + v * 3], 1, 10, { both: true }); });
  park('paintwork', '#e8343c', g => { for (const x of [-92.4, -87.6]) for (const e of [-0.8, 0.8]) tube(g, [x, 0, 14.5 + e], [x, 3, 14.5], 0.09, 8); tube(g, [-92.6, 3, 14.5], [-87.4, 3, 14.5], 0.1, 8); });
  park('metal', '#4b5257', g => { for (const x of [-91.2, -88.8]) for (const e of [-0.35, 0.35]) tube(g, [x + e, 3, 14.5], [x + e, 0.7, 14.5], 0.025, 5); }); park('wood', '#e0b070', g => { for (const x of [-91.2, -88.8]) box(g, x - 0.45, 0.62, 14.3, x + 0.45, 0.7, 14.7, 2); });
  park('paintwork', '#35c46a', g => { tube(g, [-77.2, 0.9, 16], [-74.8, 0.45, 16], 0.11, 8); lathe(g, -76, 0, 16, [[0.3, 0], [0.12, 0.66], [0.001, 0.7]], 10); }); park('paintwork', '#9270e6', g => { for (const x of [-77.2, -74.8]) ball(g, x, x < -76 ? 0.98 : 0.55, 16, 0.2, 8); });
  park('paintwork', '#2dbfa6', g => { for (let x = -70.2; x <= -65.7; x += 1.1) tube(g, [x, 0, 20], [x, 2.4, 20], 0.06, 6); for (const y of [0.6, 1.2, 1.8, 2.4]) tube(g, [-70.2, y, 20], [-65.8, y, 20], 0.05, 6); });
  /* ملعب صغير بمرميين */
  flat(park, 'grass', '#c8ff9a', -104, 15, -84, 29, 0.09); park('paint', '#ffffff', g => { for (const [a, b, c, d] of [[-103.6, 15.4, -84.4, 15.5], [-103.6, 28.5, -84.4, 28.6], [-103.6, 15.4, -103.5, 28.6], [-84.5, 15.4, -84.4, 28.6], [-94.05, 15.4, -93.95, 28.6]]) sheet(g, 1, 0.1, 1, a, b, c, d, 4); });
  park('ceramic', '#ffffff', g => { for (const x of [-103.1, -84.9]) { for (const z of [16.8, 21.2]) tube(g, [x, 0, z], [x, 2, z], 0.08, 8); tube(g, [x, 2, 16.8], [x, 2, 21.2], 0.08, 8); } ball(g, -93, 0.3, 22, 0.24, 10); });

  /* === المنطقة الصناعية === */
  for (const [a, b] of [[177, 226], [238, 281]]) { flat(ind, 'paving', '#b9bec2', a, -30, b, -9, 0.05, 10); flat(ind, 'paving', '#b9bec2', a, 9, b, 30, 0.05, 10); }
  const shed = (x0, x1, c, door) => { cube(ind, 'plaster', c, x0, 0, -30, x1, 6, -15, 5); ind('metal', '#8d9aa5', g => surf(g, (u, v) => [x0 - 0.3 + u * (x1 - x0 + 0.6), 6 + Math.sin(v * Math.PI) * 2.6, -14.6 - v * 15.8], 24, 10, { both: true })); cube(ind, 'metal', door, x0 + 5, 0, -15, x1 - 5, 4.4, -14.9); ind('metal', '#5b636b', g => { for (let y = 0.35; y < 4.3; y += 0.35) box(g, x0 + 5, y, -14.9, x1 - 5, y + 0.05, -14.86, 3); }); ind('paint', '#ffd23f', g => { for (let x = x0 + 4.6; x < x1 - 4.6; x += 0.8) sheet(g, 1, 0.07, 1, x, -14.4, x + 0.4, -13.9, 2); }); for (const x of [x0 + 2.4, x1 - 2.4]) cube(ind, 'glass', '#ffffff', x - 1, 3.4, -15, x + 1, 4.8, -14.95); };
  shed(178, 196, '#e8c07a', '#2f78c4'); shed(200, 218, '#9fd0c8', '#c8553a');
  const container = (x, z, c, up) => { const y = up * 2.6; cube(ind, 'paintwork', c, x - 3, y, z - 1.2, x + 3, y + 2.55, z + 1.2); ind('metal', '#00000055'.slice(0, 7), g => { for (let e = -2.6; e < 2.7; e += 0.45) for (const s of [-1.22, 1.2]) box(g, x + e, y + 0.15, z + s, x + e + 0.1, y + 2.4, z + s + 0.02, 2); }); };
  for (const [x, z, c, up] of CONTAINERS) container(x, z, c, up);
  for (const [x, z, c] of TRUCKS) { cube(ind, 'paintwork', c, x + 1.5, 0.8, z - 1.15, x + 3.4, 3, z + 1.15); cube(ind, 'glass', '#ffffff', x + 3.4, 1.9, z - 1, x + 3.43, 2.75, z + 1); cube(ind, 'metal', '#dfe6ea', x - 3.9, 1.1, z - 1.2, x + 1.2, 3.4, z + 1.2); cube(ind, 'metal', '#2b2f33', x - 3.8, 0.55, z - 0.9, x + 3.2, 0.85, z + 0.9); ind('rubber', '#17181a', g => { for (const a of [-3, -1.8, 2.4]) for (const e of [-1.15, 0.85]) surf(g, (u, v) => { const b = u * Math.PI * 2, r = 0.55 * Math.min(1, v * 2, (1 - v) * 8 + 0.6); return [x + a + Math.cos(b) * r, 0.55 + Math.sin(b) * r, z + e + v * 0.3]; }, 14, 4, { both: true }); }); }
  /* رافعة جسرية صفراء */
  ind('paintwork', '#f5b91e', g => { for (const x of [200.5, 214.5]) for (const z of [20.5, 29.5]) box(g, x - 0.3, 0, z - 0.3, x + 0.3, 7, z + 0.3, 4); for (const z of [20.5, 29.5]) box(g, 200.2, 6.6, z - 0.25, 214.8, 7.2, z + 0.25, 5); box(g, 206.6, 7.2, 20.2, 208.2, 7.9, 29.8, 4); }); ind('metal', '#2b2f33', g => { tube(g, [207.4, 7.2, 25], [207.4, 3, 25], 0.05, 6); }); cube(ind, 'crate', '#ffffff', 206.4, 1.6, 24, 208.4, 3, 26);
  for (const [x, z] of DRUMS) { ind('wood', '#d99a55', g => { for (const e of [-0.6, 0.5]) surf(g, (u, v) => { const b = u * Math.PI * 2, r = v * 0.9; return [x + Math.cos(b) * r, 0.9 + Math.sin(b) * r, z + e + 0.05]; }, 16, 2, { both: true }); }); ind('rubber', '#202225', g => tube(g, [x, 0.9, z - 0.5], [x, 0.9, z + 0.5], 0.6, 14)); }
  cube(ind, 'paintwork', '#f5b91e', 176.8, 0.35, 11, 178.8, 1.4, 13); ind('metal', '#2b2f33', g => { for (const z of [11.2, 12.8]) { tube(g, [179, 0.1, z], [179, 3, z], 0.07, 6); box(g, 179, 0.12, z - 0.12, 180.1, 0.2, z + 0.12, 2); tube(g, [177, 1.4, z], [177, 2.6, z], 0.05, 6); } box(g, 176.8, 2.6, 11.1, 178.6, 2.72, 12.9, 2); }); ind('rubber', '#17181a', g => { for (const x of [177.2, 178.4]) for (const z of [11, 13]) ball(g, x, 0.32, z, 0.3, 8); });
  /* محطة محولات خلف سور، وبرج كهرباء: عالم سعد */
  const [px, pz] = PYLON;
  ind('metal', '#8d9aa5', g => { for (let e = -3.2; e <= 3.21; e += 0.4) for (const [a, b] of [[e, -3.2], [e, 3.2], [-3.2, e], [3.2, e]]) tube(g, [px + a, 0, pz + b], [px + a, 1.8, pz + b], 0.025, 4); for (const y of [0.3, 1.7]) for (const s of [-3.2, 3.2]) { tube(g, [px - 3.2, y, pz + s], [px + 3.2, y, pz + s], 0.035, 4); tube(g, [px + s, y, pz - 3.2], [px + s, y, pz + 3.2], 0.035, 4); } for (const a of [-1, 1]) for (const b of [-1, 1]) tube(g, [px + a * 2, 0, pz + b * 2], [px + a * 0.4, 14, pz + b * 0.4], 0.11, 5); for (let y = 2; y < 13; y += 2.2) { const k = 2 - 1.6 * y / 14; for (const s of [-1, 1]) { tube(g, [px - k, y, pz + s * k], [px + k, y + 2.2, pz + s * k], 0.05, 4); tube(g, [px + s * k, y, pz - k], [px + s * k, y + 2.2, pz + k], 0.05, 4); } } for (const y of [11, 13.4]) tube(g, [px - 3, y, pz], [px + 3, y, pz], 0.09, 5); });
  cube(ind, 'paintwork', '#6f8f6a', px - 1.3, 0, pz - 1, px + 1.3, 1.8, pz + 1); ind('paintwork', '#ffd23f', g => box(g, px - 0.55, 0.8, pz - 3.26, px + 0.55, 1.6, pz - 3.22, 2)); ind('paintwork', '#16181a', g => { box(g, px - 0.08, 1.05, pz - 3.28, px + 0.08, 1.45, pz - 3.26, 1); box(g, px - 0.08, 0.9, pz - 3.28, px + 0.08, 0.98, pz - 3.26, 1); });
}
