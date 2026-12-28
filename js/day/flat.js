// شقة «كهربائي الحي»: صالة ومدخل، وكل قياساتها بالمتر. تُبنى هنا مرة للعبة (js/day/play.js) ومرة لحساب الضوء (tools/bake-day.js).
// x إلى اليمين، y إلى أعلى، z نحو باب الشقة. جدار النافذة عند z = 0، والجدار بين الصالة والمدخل عند x = 0.
import { rooms } from './rooms.js';
import { ball, box, disc, edge, lathe, raw, sashes, sheet, soft, surf, tube } from './geo.js';

export const H = 2.8, ROOM = [0, 0, 5.2, 4.4], WIDER = 0.9, HALL = [-1.95 - WIDER, 0, -0.12, 4.4], WIN = [1.5, 0.9, 3.7, 2.25], DOOR = [3.25, 4.15], EXIT = [-1.5, -0.6], KIT = [-1.5, -0.65], DH = 2.08;
/** المناطق: 0 المدخل، 1 الصالة، 2 المطبخ، 3 غرفة النوم، 4 الحمام. */
export const KROOM = [-1.95, -3, 1.2, -0.12], BROOM = [-6.1, 2.02, -2.07, 5.4], TROOM = [-4.3, -0.3, -2.07, 1.9];
export const zoneAt = (x, z) => x > -0.06 && z > -0.06 ? 1 : x > -2.01 ? z < -0.06 ? 2 : 0 : z < 1.96 ? 4 : 3;
/** نافذة كل منطقة ومستوى جدارها. كلها إلى الشمال، فالشمس واحدة. */
export const WINS = [null, { w: WIN, z: 0 }, { w: [-0.7, 1.15, 0.5, 2.1], z: -3 }, { w: [-5.7, 0.95, -4.7, 2.15], z: 2.02 }, null];
/** الأبواب الداخلية: المنطقة، ومحور الجدار، ووجهه من جهة المدخل ومن جهة الغرفة، والفتحة، والمفصل عند أولها أو آخرها. rot زاوية بناء الورقة، وopen زاوية فتحها، وback آخر الجيب الضيق خلف الورقة المفتوحة. */
export const DOORS = [
  { id: 'door', name: 'باب الصالة', z: 1, ax: 0, hall: -0.12, room: 0, span: DOOR, end: 1, rot: 0, open: -1.5, back: 4.4 },
  { id: 'kitchen', name: 'باب المطبخ', z: 2, ax: 2, hall: 0, room: -0.12, span: KIT, end: 0, rot: -Math.PI / 2, open: 1.5, back: -1.95 },
  { id: 'bed', name: 'باب غرفة النوم', z: 3, ax: 0, hall: -1.95, room: -2.07, span: [3.3, 4.15], end: 1, rot: 0, open: 1.5 },
  { id: 'bath', name: 'باب الحمام', z: 4, ax: 0, hall: -1.95, room: -2.07, span: [0.25, 1.0], end: 0, rot: Math.PI, open: -1.5, back: -0.3 },
];
/** اتجاه الشمس من الداخل إليها. */
export const SUN = [-0.30, 0.62, -0.72].map((k, _, a) => k / Math.hypot(...a));
/** اللمبات: مركز ونصف قطر. */
export const LAMPS = { hall: [-1.48, 2.58, 2.0, 0.13], room: [2.6, 2.32, 2.2, 0.17], kitchen: [-0.4, 2.67, -1.45, 0.13], bed: [-3.9, 2.66, 3.6, 0.15], bath: [-3.0, 2.68, 0.75, 0.12] }, LAMP = Object.keys(LAMPS);
export const EYE = 1.62, START = { x: -1.05, z: 3.75, yaw: 0, pitch: -0.04 };
/** لوحة الكهرباء على جدار المدخل الغربي: مركزها وترتيب قواطعها. */
/** المنظر من النوافذ: at موضع الالتقاط داخل البيت، وr نصف قطر الأسطوانة، وup وlow ظل الزاوية فوق النظر وتحته، وk شدة الالتقاط. */
/** ضلفتان تُفتحان معًا في كل نافذة: z منطقتها، x وy فتحة القفز، wz جدارها، leaves: ‏[من، إلى، المفصلة: 1 يمين و-1 يسار]. jump: واسعة وقريبة من الأرض. */
const half = ({ w: [a, b, c, d], z }, o) => ({ x: [(a + c) / 2 + 0.055, c - 0.075], leaves: [[(a + c) / 2 + 0.055, c - 0.075, 1], [a + 0.075, (a + c) / 2 - 0.055, -1]], y: [b + 0.055, d - 0.075], wz: z, mat: 'pvc', ...o });
export const SASH = { winRoom: half(WINS[1], { z: 1, jump: true, name: 'نافذة الغرفة' }), winKitchen: half(WINS[2], { z: 2, name: 'نافذة المطبخ' }), winBed: half(WINS[3], { z: 3, name: 'نافذة غرفة النوم' }) }, BACK = -18.2;
export const VIEW = { img: 'view-home', at: [-0.5, 1.62, -3.4], r: 22, half: 1.5, up: 0.8, low: 0.9, k: 0.5 };
/** أماكن الجلوس: at ما تراه، وto موضع العين، وyaw جهة النظر. */
export const SEATS = { seatA: { z: 1, f: [-1, 0], at: [4.5, 0.55, 1.79], to: [4.62, 1.17, 1.79], yaw: Math.PI / 2, name: 'الكنبة' }, seatB: { z: 1, f: [-1, 0], at: [4.5, 0.55, 2.71], to: [4.62, 1.17, 2.71], yaw: Math.PI / 2, name: 'الكنبة' }, seatBed: { z: 3, f: [1, 0], at: [-4.3, 0.5, 3.75], to: [-4.4, 1.22, 3.75], yaw: -Math.PI / 2, name: 'السرير' } };
export const BOARD = { x: -1.95, y: 1.5, z: 1.55 };
const W1 = 0.036, SLOT = [2, 2, 1, 1, 1, 1];   // عرض القاطع الواحد 18 مم في الحقيقة، وهنا ضعفه ليُقرأ على الجوال
export const BREAKERS = [['main', 'الرئيسي', '63A'], ['rcd', 'حماية التسرب', '30mA'], ['light', 'الإنارة', 'C10'], ['socket', 'المقابس', 'C16'], ['ac', 'المكيف', 'C20'], ['stove', 'الموقد', 'C32']].map(([id, name, tag], i) => { const from = SLOT.slice(0, i).reduce((a, b) => a + b, 0), all = SLOT.reduce((a, b) => a + b, 0); return { id, name, tag, w: SLOT[i] * W1, z: BOARD.z - (from + SLOT[i] / 2 - all / 2) * W1 }; });
/** ما يُلمس: موضعه، ومن أين يُرى. */
export const POINTS = { door: [0.02, 1.0, 3.36], kitchen: [-0.76, 1.02, -0.06], bed: [-2.01, 1.02, 3.41], bath: [-2.01, 1.02, 0.89], swHall: [-0.36, 1.2, 4.38], swRoom: [0.02, 1.2, 3.02], swKitchen: [-0.43, 1.2, -0.14], swBed: [-2.09, 1.2, 3.08], swBath: [-1.93, 1.2, 1.2], board: [BOARD.x + 0.09, BOARD.y, BOARD.z], tv: [0.5, 1.1, 1.55], exit: [-0.7, 1.02, 4.36] };
/** عوائق المشي: مستطيلات [x0, z0, x1, z1]. */
export const SOLID = [
  [5.2, -4, 7, 7], [1.2, -4, 7, 0], [-0.65, -0.12, 1.2, 0], [-1.95, -0.12, -1.5, 0], [-0.12, 0, 0, DOOR[0]], [-0.12, DOOR[1], 0, 4.4], [-1.95, 4.4, 7, 7],
  [-8, -4, 7, -3], [-2.07, -3, -1.95, 0.25], [-2.07, 1, -1.95, 3.3], [-2.07, 4.15, -1.95, 5.4], [-8, -4, -2.07, -0.3], [-8, -4, -4.3, 2.02], [-4.3, 1.9, -2.07, 2.02], [-8, 2, -6.1, 7], [-8, 5.4, -1.95, 7],
  [4.2, 1.1, 5.2, 3.42], [2.1, 1.75, 3.2, 2.65], [0, 0.55, 0.46, 2.55], [3.35, 4.08, 5.2, 4.4], [4.55, 0, 5.2, 1.1], [-1.95, 2.1, -1.62, 3.02], [0.95, 3.98, 2.1, 4.4],
  [-1.95, -3, 1.2, -2.36], [-6.1, 2.86, -4.04, 4.64], [-6.1, 2.4, -5.66, 2.86], [-5, 4.84, -2.9, 5.4], [-4.3, -0.3, -3.45, 0.95], [-4.3, 0.95, -3.68, 1.9], [-3.68, 1.2, -2.85, 1.9], [-3.3, -0.3, -2.6, 0.16],
];

/** يبني الشقة. k يخشّن الشبكة: 1 للعبة، وأكبر منه لحساب الظلال. يرجع قطعًا: ‏{mat, dyn, side, shade, ...شكل}. */
export function build(k = 1) {
  const parts = [], n = (a, m = 3) => Math.max(m, Math.round(a / Math.min(k, 3))), s = a => a * k;
  const add = (mat, f, o = {}) => { const g = raw(); f(g); parts.push({ mat, z: 1, shade: true, ...o, ...g }); };
  const [rx0, rz0, rx1, rz1] = ROOM, [hx0, hz0, hx1, hz1] = HALL, hall = { z: 0 };

  const SK = [0.089, 0.094], P9 = (c, w = 0.086) => [c - w / 2, c + w / 2], TR = ([a, b]) => [a - 0.07, b + 0.07], TOP = [DH + 0.069, DH + 0.075], fine = k < 2;   // حواف ما يلامس الجدران
  const LN = fine ? { win: [edge([WIN[0] - 0.06, WIN[2] + 0.06]), [...SK, ...edge([WIN[1] - 0.045, WIN[1]])]], south: [edge(P9(2.4)), [...SK, ...edge(P9(0.3))]], west: [[], [...SK, ...TOP, ...edge(P9(0.3), P9(1.2))], edge(TR(DOOR), P9(3.02), P9(2.72))], accent: [[], [...SK, ...edge(P9(0.3), [1.32, 2.12], [1.26, 2.18], [1.39, 2.05])], edge(P9(3.62), P9(1.62, 0.62), P9(2.45, 0.74), P9(3.24, 0.5))], hw: [[], [...SK, ...TOP, ...edge([BOARD.y - 0.17, BOARD.y + 0.17], P9(1.2))], edge(P9(BOARD.z, 0.42), P9(BOARD.z, 0.06), TR(DOORS[2].span), TR(DOORS[3].span), P9(1.2))], he: [[], [...SK, ...TOP, ...edge(P9(0.3))], edge(TR(DOOR), P9(2.4))], hn: [edge(TR(KIT)), [...SK, ...TOP]], hs: [edge(TR(EXIT), P9(-0.36)), [...SK, ...TOP, ...edge(P9(1.2))]], floor: [edge([1.45, 3.85]), [], edge([1.35, 3.05])], tile: [edge([-1.5, -0.6]), [], edge([3.72, 4.26])] } : {};
  /* الأرضيات والسقف والجدران */
  add('floor', g => sheet(g, 1, 0, 1, rx0, rz0, rx1, rz1, s(0.045), [], LN.floor)); add('floor', g => sheet(g, 1, 0, 1, hx1, DOOR[0], rx0, DOOR[1], s(0.045)), { sill: true });
  add('tile', g => sheet(g, 1, 0, 1, hx0, hz0 - 0.02, hx1, hz1 + 0.02, s(0.05), [], LN.tile), hall);
  add('ceil', g => sheet(g, 1, H, -1, rx0, rz0, rx1, rz1, s(0.09))); add('ceil', g => sheet(g, 1, H, -1, hx0, hz0, hx1, hz1, s(0.09)), hall);
  add('wall', g => { sheet(g, 2, 0, 1, rx0, 0, rx1, H, s(0.06), [WIN], LN.win); sheet(g, 2, rz1, -1, rx0, 0, rx1, H, s(0.06), [], LN.south); sheet(g, 0, 0, 1, rz0, 0, rz1, H, s(0.06), [[DOOR[0], 0, DOOR[1], DH]], LN.west); });
  add('accent', g => sheet(g, 0, rx1, -1, rz0, 0, rz1, H, s(0.06), [], LN.accent));
  add('entry', g => { sheet(g, 0, hx0, 1, hz0, 0, hz1, H, s(0.06), [2, 3].map(i => [DOORS[i].span[0], 0, DOORS[i].span[1], DH]), LN.hw); sheet(g, 0, hx1, -1, hz0, 0, hz1, H, s(0.06), [[DOOR[0], 0, DOOR[1], DH]], LN.he); sheet(g, 2, hz0, 1, hx0, 0, hx1, H, s(0.06), [[KIT[0], 0, KIT[1], DH]], LN.hn); sheet(g, 2, hz1, -1, hx0, 0, hx1, H, s(0.06), [[EXIT[0], 0, EXIT[1], DH]], LN.hs); }, hall);
  /* وزرات وإطارات أبواب */
  const skirt = (g, ax, c, d, a, b) => ax === 0 ? box(g, Math.min(c, c + d), 0, a, Math.max(c, c + d), 0.09, b, s(0.1), '-y') : box(g, a, 0, Math.min(c, c + d), b, 0.09, Math.max(c, c + d), s(0.1), '-y');
  add('paint', g => { skirt(g, 2, 0, 0.014, rx0, rx1); skirt(g, 2, rz1, -0.014, rx0, rx1); skirt(g, 0, 0, 0.014, 0, DOOR[0] - 0.07); skirt(g, 0, 0, 0.014, DOOR[1] + 0.07, rz1); skirt(g, 0, rx1, -0.014, 0, rz1); });
  add('paint', g => { for (const [a, b] of [[0, 0.18], [1.07, 3.23], [4.22, hz1]]) skirt(g, 0, hx0, 0.014, a, b); skirt(g, 0, hx1, -0.014, 0, DOOR[0] - 0.07); skirt(g, 0, hx1, -0.014, DOOR[1] + 0.07, hz1); for (const [z, d, [a, b]] of [[0, 0.014, KIT], [hz1, -0.014, EXIT]]) { skirt(g, 2, z, d, hx0, a - 0.07); skirt(g, 2, z, d, b + 0.07, hx1); } }, hall);
  for (const { z, ax, hall: c0, room: c1, span: [a, b] } of DOORS) { const B = (g, p, q, u0, u1, y0, y1, st = 0.1) => { const [m, M] = [Math.min(p, q), Math.max(p, q)]; ax === 0 ? box(g, m, y0, u0, M, y1, u1, s(st)) : box(g, u0, y0, m, u1, y1, M, s(st)); }, out = Math.sign(c1 - c0);
    for (const [c, d, zone] of [[c1, 0.018 * out, z], [c0, -0.018 * out, 0]]) add('paint', g => { B(g, c, c + d, a - 0.07, a, 0, DH + 0.07); B(g, c, c + d, b, b + 0.07, 0, DH + 0.07); B(g, c, c + d, a, b, DH, DH + 0.07); }, { z: zone });
    add('paint', g => { B(g, c0, c1, a, a + 0.012, 0, DH, 0.08); B(g, c0, c1, b - 0.012, b, 0, DH, 0.08); B(g, c0, c1, a, b, DH - 0.012, DH, 0.08); }, { z, sill: true }); }
  for (const [z, d, [a, b], mat] of [[hz1, -1, EXIT, 'exit']]) {
    const zz = (p, q) => d > 0 ? [z + p, z + q] : [z - q, z - p], B = (g, x0, y0, x1, y1, p, q, l) => { const [u, v] = zz(p, q); box(g, x0, y0, u, x1, y1, v, s(0.1), '', fine ? l : []); };
    add('paint', g => { B(g, a - 0.07, 0, a, DH + 0.07, -0.02, 0.018); B(g, b, 0, b + 0.07, DH + 0.07, -0.02, 0.018); B(g, a, DH, b, DH + 0.07, -0.02, 0.018); }, hall);
    add(mat, g => { B(g, a, 0, b, DH, -0.06, -0.02, [edge([a + 0.13, b - 0.13]), edge([0.18, 0.92], [1.1, 1.92])]); for (const [y0, y1] of [[0.18, 0.92], [1.1, 1.92]]) { B(g, a + 0.13, y0, b - 0.13, y1, -0.02, -0.012, [edge([a + 0.17, b - 0.17]), edge([y0 + 0.04, y1 - 0.04])]); B(g, a + 0.17, y0 + 0.04, b - 0.17, y1 - 0.04, -0.012, -0.004); } }, { ...hall, dyn: 'out', at: [EXIT[0], 0, hz1 + 0.04] });
    add('steel', g => { const hx = b - 0.075; soft(g, hx, 1.02, z - d * 0.016, 0.045, 0.2, 0.014, 0.006, { n: 1 }); tube(g, [hx, 1.05, z - d * 0.02], [hx, 1.05, z + d * 0.035], 0.009, 10); soft(g, hx - 0.055, 1.05, z + d * 0.038, 0.14, 0.02, 0.016, 0.008, { n: 2 }); }, { ...hall, dyn: 'out', at: [EXIT[0], 0, hz1 + 0.04] });
  }

  /* النافذة والمنظر والستائر */
  const [wx0, wy0, wx1, wy1] = WIN, wm = (wx0 + wx1) / 2;
  add('paint', g => { box(g, wx0 - 0.06, wy0 - 0.045, -0.14, wx1 + 0.06, wy0, 0.05, s(0.06)); box(g, wx0, wy0, -0.14, wx0 + 0.02, wy1, 0, s(0.06)); box(g, wx1 - 0.02, wy0, -0.14, wx1, wy1, 0, s(0.06)); box(g, wx0, wy1 - 0.02, -0.14, wx1, wy1, 0, s(0.06)); });
  add('pvc', g => { for (const [a, b] of [[wx0 + 0.02, wx0 + 0.075], [wm - 0.055, wm + 0.055], [wx1 - 0.075, wx1 - 0.02]]) box(g, a, wy0, -0.12, b, wy1 - 0.02, -0.069, s(0.08)); for (const [a, b] of [[wx0 + 0.02, wm], [wm, wx1 - 0.02]]) {  box(g, a, wy0, -0.12, b, wy0 + 0.055, -0.07, s(0.08)); box(g, a, wy1 - 0.075, -0.12, b, wy1 - 0.02, -0.07, s(0.08)); } });
  add('view', g => surf(g, (u, v) => [-26 + u * 38, -2.6 + v * 9.5, -7], 1, 1, { su: 2 }), { shade: false, glow: true });
  add('drape', g => { for (const [a, b] of [[0.98, 1.62], [3.58, 4.22]]) surf(g, (u, v) => { const x = a + (b - a) * u + 0.012 * Math.sin(v * 5 + u * 9), y = 0.03 + v * 2.5, f = 0.6 + 0.4 * (1 - v); return [x, y, 0.12 + 0.036 * f * Math.sin(u * Math.PI * 2 * 6.5) + 0.01 * Math.sin(u * 23 + v * 3)]; }, n(104, 50), n(26, 4), { su: 1.2, sv: 2.5, both: true }); });
  add('steel', g => { tube(g, [0.86, 2.56, 0.105], [4.34, 2.56, 0.105], 0.012, 10, n(24)); for (const x of [0.86, 4.34]) ball(g, x, 2.56, 0.105, 0.024, 12); for (const x of [1.0, 2.6, 4.2]) tube(g, [x, 2.56, 0], [x, 2.56, 0.105], 0.008, 8); });

  /* الكنبة والوسائد */
  add('sofa', g => { soft(g, 4.68, 0.25, 2.25, 0.92, 0.24, 2.26, 0.05, { n: n(10) }); soft(g, 5.0, 0.6, 2.25, 0.24, 0.62, 2.2, 0.07, { n: n(10) }); for (const z of [1.2, 3.3]) soft(g, 4.68, 0.42, z, 0.94, 0.44, 0.2, 0.07, { n: n(8) }); for (const z of [1.79, 2.71]) { soft(g, 4.58, 0.445, z, 0.7, 0.17, 0.9, 0.05, { n: n(9), puff: 0.025 }); soft(g, 4.83, 0.7, z, 0.17, 0.44, 0.88, 0.06, { n: n(9), puff: 0.035, }); } });
  add('pillowA', g => { soft(g, 4.66, 0.72, 1.5, 0.4, 0.4, 0.12, 0.05, { n: n(8), puff: 0.05, turn: -1.15, tip: 0.26 }); }); add('pillowB', g => { soft(g, 4.65, 0.71, 3.0, 0.38, 0.38, 0.12, 0.05, { n: n(8), puff: 0.05, turn: -1.95, tip: 0.24 }); });
  add('darkwood', g => { for (const x of [4.3, 5.06]) for (const z of [1.2, 3.3]) lathe(g, x, 0, z, [[0.015, 0], [0.024, 0.13]], 10); });
  /* السجادة والطاولة */
  add('rug', g => { const a = 1.45, b = 1.35, w = 2.4, d = 1.7; const i = g.p.length / 3; sheet(g, 1, 0.012, 1, a, b, a + w, b + d, s(0.045)); for (let q = i; q < g.p.length / 3; q++) { g.t[q * 2] = (g.p[q * 3] - a) / w; g.t[q * 2 + 1] = (g.p[q * 3 + 2] - b) / d; } });
  add('sofaedge', g => box(g, 1.45, 0, 1.35, 3.85, 0.0118, 3.05, s(0.1), '-y+y'));
  add('wood', g => { soft(g, 2.65, 0.4, 2.2, 1.1, 0.036, 0.62, 0.012, { n: n(16) }); soft(g, 2.65, 0.15, 2.2, 0.94, 0.022, 0.48, 0.008, { n: n(10) }); }); add('darkwood', g => { for (const x of [2.17, 3.13]) for (const z of [1.96, 2.44]) tube(g, [x, 0.012, z], [x > 2.6 ? x - 0.03 : x + 0.03, 0.385, z > 2.2 ? z - 0.02 : z + 0.02], 0.017, 10, n(5)); });
  add('book1', g => soft(g, 2.42, 0.433, 2.14, 0.26, 0.03, 0.19, 0.004, { n: 2, turn: 0.2 })); add('book2', g => soft(g, 2.43, 0.461, 2.145, 0.23, 0.025, 0.17, 0.004, { n: 2, turn: 0.38 }));
  add('ceramic', g => { lathe(g, 2.93, 0.418, 2.24, [[0.03, 0], [0.036, 0.004], [0.038, 0.085], [0.034, 0.085], [0.032, 0.01], [0.0001, 0.008]], 22); surf(g, (u, v) => { const a = -Math.PI / 2 + u * Math.PI, b = v * Math.PI * 2, r = 0.026 + 0.005 * Math.cos(b); return [2.965 + Math.cos(a) * r, 0.462 + Math.sin(a) * r, 2.24 + 0.005 * Math.sin(b)]; }, 12, 6, {}); });
  /* التلفزيون ووحدته */
  add('wood', g => { soft(g, 0.24, 0.33, 1.55, 0.42, 0.36, 1.9, 0.008, { n: n(14) }); }); add('front', g => { for (const z of [0.93, 1.55, 2.17]) soft(g, 0.455, 0.33, z, 0.018, 0.3, 0.6, 0.004, { n: 4 }); }); add('steel', g => { for (const z of [0.93, 1.55, 2.17]) soft(g, 0.474, 0.44, z, 0.014, 0.012, 0.16, 0.005, { n: 1 }); }); add('darkwood', g => { for (const x of [0.09, 0.4]) for (const z of [0.7, 2.4]) lathe(g, x, 0, z, [[0.013, 0], [0.02, 0.15]], 10); });
  add('black', g => { soft(g, 0.225, 0.905, 1.55, 0.03, 0.72, 1.26, 0.008, { n: 6 }); for (const z of [1.2, 1.9]) { soft(g, 0.24, 0.52, z, 0.22, 0.012, 0.03, 0.005, { n: 1 }); tube(g, [0.225, 0.52, z], [0.225, 0.56, z], 0.01, 8); } }); add('tv', g => sheet(g, 0, 0.2412, 1, 0.94, 0.57, 2.16, 1.255, 0.3), { glow: true });
  add('black', g => soft(g, 0.3, 0.54, 0.82, 0.2, 0.05, 0.28, 0.01, { n: 2 }));
  /* رف كتب صغير عند الباب، وخزانة منخفضة */
  add('wood', g => { const x0 = 3.4, x1 = 4.7, z0 = 4.1, z1 = 4.385; for (const y of [0.05, 0.42, 0.79, 1.16, 1.53]) box(g, x0, y, z0, x1, y + 0.025, z1, s(0.07)); for (const x of [x0, x1 - 0.025]) box(g, x, 0, z0, x + 0.025, 1.555, z1, s(0.07)); }); add('front', g => sheet(g, 2, 4.384, -1, 3.425, 0.05, 4.675, 1.53, s(0.07)));
  const cols = ['book1', 'book2', 'book3', 'book4', 'book5']; let q = 11; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647, shelves = cols.map(() => []);
  for (const y of [0.445, 0.815, 1.185]) { let x = 3.45; while (x < 4.5) { const w = 0.018 + rnd() * 0.03, h = 0.2 + rnd() * 0.1; if (rnd() < 0.1) x += 0.12; shelves[Math.floor(rnd() * 5)].push([x, y, w, h, 0.15 + rnd() * 0.05]); x += w + 0.002; } }
  cols.forEach((c, i) => add(c, g => shelves[i].forEach(([x, y, w, h, d]) => soft(g, x + w / 2, y + h / 2, 4.37 - d / 2, w, h, d, 0.004, { n: 1 }))));
  add('ceramic', g => { lathe(g, 3.72, 1.555, 4.24, [[0.0001, 0], [0.05, 0], [0.085, 0.07], [0.09, 0.12], [0.05, 0.2], [0.032, 0.25], [0.045, 0.28], [0.04, 0.28], [0.026, 0.25]], 26); }); add('pillowA', g => { soft(g, 3.9, 0.16, 4.24, 0.5, 0.16, 0.24, 0.02, { n: 3 }); }); add('pillowB', g => soft(g, 4.42, 0.16, 4.24, 0.4, 0.16, 0.24, 0.02, { n: 3 }));
  add('front', g => { soft(g, 1.52, 0.42, 4.19, 1.1, 0.7, 0.4, 0.01, { n: n(9) }); }); add('wood', g => soft(g, 1.52, 0.785, 4.18, 1.14, 0.03, 0.43, 0.008, { n: n(9) })); add('steel', g => { for (const x of [1.44, 1.6]) soft(g, x, 0.5, 3.98, 0.012, 0.14, 0.014, 0.005, { n: 1 }); }); add('black', g => sheet(g, 2, 3.989, -1, 1.518, 0.09, 1.522, 0.75, 1)); add('darkwood', g => { for (const x of [1.04, 2.0]) for (const z of [4.05, 4.33]) lathe(g, x, 0, z, [[0.013, 0], [0.018, 0.075]], 8); });
  /* نبتة في ركنها */
  add('ceramic', g => lathe(g, 4.82, 0, 0.38, [[0.0001, 0], [0.13, 0], [0.17, 0.3], [0.185, 0.34], [0.17, 0.34], [0.155, 0.3]], 28)); add('soil', g => disc(g, 4.82, 0.3, 0.38, 0.156));
  add('leaf', g => { for (let i = 0; i < 30; i++) { const a = i * 2.39996, up = 0.35 + (i / 30) * 0.85, len = 0.3 + rnd() * 0.2, lean = 0.95 - i / 30 * 0.6, w = 0.065 + rnd() * 0.035, ca = Math.cos(a), sa = Math.sin(a); surf(g, (u, v) => { const t = v * len, bend = lean * (0.5 + 0.9 * v), r = 0.05 + t * Math.sin(bend), y = up + t * Math.cos(bend) - 0.12 * v * v * lean, k = (u - 0.5) * 2 * w * Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.94)) ** 0.7; let x = 4.82 + ca * r - sa * k, z = 0.38 + sa * r + ca * k; x = Math.min(5.17, x); z = Math.max(0.03, z); return [x, y + Math.abs(u - 0.5) * 0.05, z]; }, 4, n(7), { both: true }); } }); add('stem', g => { for (let i = 0; i < 30; i += 2) { const a = i * 2.39996, up = 0.35 + (i / 30) * 0.85; tube(g, [4.82 + Math.cos(a) * 0.03, 0.29, 0.38 + Math.sin(a) * 0.03], [4.82 + Math.cos(a) * 0.05, up + 0.02, 0.38 + Math.sin(a) * 0.05], 0.006, 6, 4); } });
  /* لوحات فوق الكنبة، ومكيف */
  [[1.62, 0.62, 0.8, 'art1'], [2.45, 0.74, 0.92, 'art2'], [3.24, 0.5, 0.66, 'art3']].forEach(([z, w, h, a]) => { add('darkwood', g => { const y = 1.72; box(g, 5.17, y - h / 2, z - w / 2, 5.198, y - h / 2 + 0.025, z + w / 2, s(0.1)); box(g, 5.17, y + h / 2 - 0.025, z - w / 2, 5.198, y + h / 2, z + w / 2, s(0.1)); box(g, 5.17, y - h / 2, z - w / 2, 5.198, y + h / 2, z - w / 2 + 0.025, s(0.1)); box(g, 5.17, y - h / 2, z + w / 2 - 0.025, 5.198, y + h / 2, z + w / 2, s(0.1)); }); add(a, g => { const i = g.p.length / 3, y = 1.72; sheet(g, 0, 5.185, -1, z - w / 2, y - h / 2, z + w / 2, y + h / 2, s(0.12)); for (let j = i; j < g.p.length / 3; j++) { g.t[j * 2] = (g.p[j * 3 + 2] - z) / w + 0.5; g.t[j * 2 + 1] = (g.p[j * 3 + 1] - y) / h + 0.5; } }); });
  add('pvc', g => { soft(g, 1.52, 2.32, 4.29, 0.9, 0.29, 0.21, 0.05, { n: n(8) }); }); add('black', g => soft(g, 1.52, 2.2, 4.19, 0.8, 0.022, 0.03, 0.006, { n: 2 })); add('led', g => sheet(g, 2, 4.183, -1, 1.815, 2.303, 1.865, 2.319, 1), { glow: true });
  /* اللمبتان */
  const [lx, ly, lz, lr] = LAMPS.room, [ax, ay, az, ar] = LAMPS.hall;
  add('globeR', g => ball(g, lx, ly, lz, lr, 32), { shade: false, glow: true }); add('brass', g => { lathe(g, lx, ly + lr - 0.035, lz, [[0.075, 0], [0.075, 0.03], [0.02, 0.06], [0.012, 0.09]], 22); lathe(g, lx, H - 0.03, lz, [[0.0001, 0], [0.055, 0.002], [0.055, 0.03]], 24); tube(g, [lx, ly + lr, lz], [lx, H - 0.02, lz], 0.006, 8, n(6)); }, { shade: false });
  add('globeH', g => ball(g, ax, ay, az, ar, 28), { shade: false, glow: true, z: 0 }); add('brass', g => lathe(g, ax, ay + ar - 0.03, az, [[0.07, 0], [0.085, 0.02], [0.085, H - ay - ar + 0.03]], 26), { shade: false, z: 0 });

  /* المدخل: خزانة أحذية ومرآة وممسحة */
  add('wood', g => { soft(g, -1.79, 0.46, 2.56, 0.3, 0.9, 0.86, 0.008, { n: n(9) }); }, hall); add('front', g => { for (const y of [0.25, 0.67]) soft(g, -1.633, y, 2.56, 0.016, 0.39, 0.8, 0.004, { n: 4 }); }, hall); add('steel', g => { for (const y of [0.4, 0.82]) soft(g, -1.617, y, 2.56, 0.012, 0.012, 0.2, 0.004, { n: 1 }); }, hall);
  add('clock', g => { const i = g.p.length / 3; disc(g, -1.93, 1.72, 2.56, 0.2, 0, 1, 48); for (let j = i; j < g.p.length / 3; j++) { g.t[j * 2] = 0.5 - (g.p[j * 3 + 2] - 2.56) / 0.4; g.t[j * 2 + 1] = 0.5 + (g.p[j * 3 + 1] - 1.72) / 0.4; } }, hall); add('darkwood', g => surf(g, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, r = 0.205 + 0.016 * Math.cos(b); return [-1.935 + 0.016 * Math.sin(b), 1.72 + Math.cos(a) * r, 2.56 + Math.sin(a) * r]; }, 56, 8, { flip: true }), hall); add('ceramic', g => lathe(g, -1.8, 0.91, 2.78, [[0.0001, 0], [0.04, 0], [0.07, 0.03], [0.075, 0.045], [0.07, 0.045], [0.04, 0.01]], 24), hall);
  add('mat', g => { sheet(g, 1, 0.012, 1, -1.5, 3.72, -0.6, 4.26, s(0.06)); box(g, -1.5, 0, 3.72, -0.6, 0.0118, 4.26, 0.3, '-y+y'); }, hall);

  /* المفاتيح والمقابس */
  const plate = (g, ax, c, d, u, y, w = 0.086, h = 0.086) => ax === 0 ? soft(g, c + d * 0.006, y, u, 0.012, h, w, 0.005, { n: 2 }) : soft(g, u, y, c + d * 0.006, w, h, 0.012, 0.005, { n: 2 });
  add('switch', g => { plate(g, 0, 0, 1, 3.02, 1.2); plate(g, 0, 0, 1, 2.72, 0.3); plate(g, 2, 4.4, -1, 2.4, 0.3); plate(g, 0, 5.2, -1, 3.62, 0.3); }); add('switch', g => { plate(g, 2, 4.4, -1, -0.36, 1.2); plate(g, 0, -0.12, -1, 2.4, 0.3); plate(g, 0, -1.95, 1, 1.2, 1.2); }, hall);
  const pins = (g, ax, c, d, u, y) => { for (const [a, b, w, h] of [[0, 0.017, 0.007, 0.012], [-0.016, -0.011, 0.012, 0.006], [0.016, -0.011, 0.012, 0.006]]) ax === 0 ? soft(g, c + d * 0.0122, y + b, u + a, 0.0012, h, w, 0.0004, { n: 1 }) : soft(g, u + a, y + b, c + d * 0.0122, w, h, 0.0012, 0.0004, { n: 1 }); };
  add('black', g => { pins(g, 0, 0, 1, 2.72, 0.3); pins(g, 2, 4.4, -1, 2.4, 0.3); pins(g, 0, 5.2, -1, 3.62, 0.3); }); add('black', g => pins(g, 0, -0.12, -1, 2.4, 0.3), hall);
  add('rocker', g => soft(g, 0.0135, 1.2, 3.02, 0.009, 0.056, 0.05, 0.002, { n: 2 }), { dyn: 'swRoom', at: [0.012, 1.2, 3.02] }); add('rocker', g => soft(g, -0.36, 1.2, 4.3865, 0.05, 0.056, 0.009, 0.002, { n: 2 }), { dyn: 'swHall', at: [-0.36, 1.2, 4.388], z: 0 });

  /* أوراق الأبواب: تُبنى حول مفصلها ممتدة إلى ‎-z ثم تُدار إلى جدارها. وجه للغرفة ووجه للمدخل، ولكل منهما ضوء منطقته */
  for (const { id, z, ax, room, hall: hc, span: [a, b], end, rot } of DOORS) {
    const w = b - a - 0.028, out = Math.sign(room - hc), edgeU = end ? b - 0.014 : a + 0.014, at = ax === 0 ? [room - out * 0.004, 0, edgeU] : [edgeU, 0, room - out * 0.004], C = Math.cos(rot), S = Math.sin(rot);
    /* سماكة الورقة إلى جهة المدخل بعيدًا عن المفصل: اتجاهها قبل الدوران */
    const hx = ax === 0 ? -out * C : out * S, x0 = hx > 0 ? 0 : -0.04, x1 = x0 + 0.04, mid = x0 + 0.02, zone = i => (i - mid) * hx > 0 ? 0 : z;
    const put = f => g => { const l = raw(); f(l); for (let i = 0; i < l.p.length; i += 3) { g.p.push(at[0] + l.p[i] * C + l.p[i + 2] * S, l.p[i + 1], at[2] - l.p[i] * S + l.p[i + 2] * C); g.n.push(l.n[i] * C + l.n[i + 2] * S, l.n[i + 1], -l.n[i] * S + l.n[i + 2] * C); (g.zs ||= []).push(zone(l.p[i])); } g.t.push(...l.t); g.i.push(...l.i); }, o = { dyn: id, at, z, face: ax };
    add('door', put(g => { const z0 = -w; box(g, x0, 0.008, z0, x1, DH - 0.015, 0, s(0.08), '', fine ? [[], edge([0.18, 0.92], [1.1, 1.92]), edge([z0 + 0.12, -0.12])] : []); for (const [y0, y1] of [[0.18, 0.92], [1.1, 1.92]]) for (const d of [1, -1]) { const f = d > 0 ? x1 : x0, P = (e0, e1, k) => box(g, Math.min(f + d * e0, f + d * e1), y0 + k, z0 + 0.12 + k, Math.max(f + d * e0, f + d * e1), y1 - k, -0.12 - k, s(0.1), '', fine && !k ? [[], edge([y0 + 0.04, y1 - 0.04]), edge([z0 + 0.16, -0.16])] : []); P(0, 0.008, 0); P(0.008, 0.015, 0.04); } }), o);
    add('steel', put(g => { const h = -w + 0.065; for (const x of [x0 - 0.005, x1 + 0.005]) soft(g, x, 1.02, h, 0.01, 0.2, 0.045, 0.004, { n: 1 }); tube(g, [x0 - 0.046, 1.05, h], [x1 + 0.046, 1.05, h], 0.009, 10); for (const x of [x0 - 0.046, x1 + 0.046]) soft(g, x, 1.05, h + 0.055, 0.016, 0.02, 0.14, 0.008, { n: 2 }); }), o);
  }
  rooms({ add, s, n, fine, edge, skirt, lab });

  /* لوحة الكهرباء */
  const { x: bx, y: by, z: bz } = BOARD, bw = 0.42, bh = 0.34, D = 0.075, X = a => bx + a, panel = { z: 0 };
  add('pvc', g => { box(g, bx, by - bh / 2, bz - bw / 2, X(D), by + bh / 2, bz - bw / 2 + 0.012, s(0.05)); box(g, bx, by - bh / 2, bz + bw / 2 - 0.012, X(D), by + bh / 2, bz + bw / 2, s(0.05)); box(g, bx, by - bh / 2, bz - bw / 2, X(D), by - bh / 2 + 0.012, bz + bw / 2, s(0.05)); box(g, bx, by + bh / 2 - 0.012, bz - bw / 2, X(D), by + bh / 2, bz + bw / 2, s(0.05)); sheet(g, 0, X(0.045), 1, bz - bw / 2, by - bh / 2, bz + bw / 2, by + bh / 2, s(0.02), [[bz - 4.05 * W1, by - 0.045, bz + 4.05 * W1, by + 0.045]]); }, panel);
  add('switch', g => BREAKERS.forEach(b => { soft(g, X(0.045), by, b.z, 0.034, 0.088, b.w - 0.002, 0.003, { n: 2 }); }), panel);
  BREAKERS.forEach(b => { add(b.id === 'main' ? 'red' : 'navy', g => soft(g, X(0.07), by + 0.006, b.z, 0.022, 0.016, Math.min(0.05, b.w * 0.6), 0.004, { n: 2 }), { dyn: 'br-' + b.id, at: [X(0.058), by, b.z], z: 0 }); add('txt:' + b.tag, g => { sheet(g, 0, X(0.0628), 1, b.z - Math.min(b.w, 0.05) / 2, by - 0.036, b.z + Math.min(b.w, 0.05) / 2, by - 0.036 + Math.min(b.w, 0.05) / 2, 1); lab(g); }, panel); add('txt:' + b.name, g => { const w = b.w * 0.96, h = w * 0.5; sheet(g, 0, X(0.0456), 1, b.z - w / 2, by - 0.066 - h / 2, b.z + w / 2, by - 0.066 + h / 2, 1); lab(g); }, panel); });
  add('lid', g => { box(g, X(D), by - bh / 2, bz - bw / 2, X(D + 0.012), by + bh / 2, bz + bw / 2, s(0.05)); }, { dyn: 'lid', at: [X(D), by, bz + bw / 2], z: 0 }); add('txt:⚡', g => { sheet(g, 0, X(D + 0.0126), 1, bz - 0.06, by - 0.03, bz + 0.06, by + 0.03, 1); lab(g); }, { dyn: 'lid', at: [X(D), by, bz + bw / 2], z: 0 }); add('black', g => soft(g, X(D + 0.014), by, bz - bw / 2 + 0.03, 0.008, 0.05, 0.018, 0.003, { n: 1 }), { dyn: 'lid', at: [X(D), by, bz + bw / 2], z: 0 });
  add('pvc', g => box(g, bx, by + bh / 2, bz - 0.03, bx + 0.025, H, bz + 0.03, s(0.08)), panel);
  /* لمبة فوق مرآة الحمام. أُضيفت بعد حساب الضوء، فتبقى آخر القطع */
  sashes(add, SASH);
  add('white', g => soft(g, -2.95, 2.06, -0.285, 0.5, 0.07, 0.03, 0.01, { n: 2 }), { z: 4, bare: true, shade: false }); add('globe4', g => { for (const x of [-3.11, -2.95, -2.79]) ball(g, x, 2.06, -0.215, 0.05, 20); }, { z: 4, bare: true, shade: false, glow: true });
  return parts;
}
/** إحداثيات ملصق على مستوى يواجه +x: النص يُقرأ من اليسار إلى اليمين عند z المتناقصة. */
function lab(g) { const Z = [], Y = []; for (let i = 0; i < g.p.length; i += 3) { Z.push(g.p[i + 2]); Y.push(g.p[i + 1]); } const a = Math.min(...Z), b = Math.max(...Z), c = Math.min(...Y), d = Math.max(...Y); g.t = Z.flatMap((z, i) => [(b - z) / (b - a), (Y[i] - c) / (d - c)]); }
