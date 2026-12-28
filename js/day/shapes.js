// لكل مبنى هيئة تميّزه عن جاره: برج دائري، قبة، سقف مثلث أو مقوّس، طوابق متدرجة... فوق المستطيل الأصلي، وما برز عن الواجهة يبدأ فوق رأس المارّ.
import { ball, box, lathe, surf, tube } from './geo.js';
const P = 'paintwork', W0 = '#fffdf6', GOLD = '#ffc21f';
const ROOF = ['#e8343c', '#2467b5', '#12a89a', '#7a4fd0', '#f07f22', '#1c7a3d', '#d42f77'];
export const SHAPES = ['tower', 'gable', 'dome', 'arc', 'steps', 'twin', 'barrel', 'bay', 'drum', 'wave', 'spire'];
const SHOP = ['gable', 'twin', 'arc', 'tower', 'steps', 'wave'];
/** أي هيئة لأي مبنى (رقمه): لا يتكرر الشكل على جارين. بيت سعد وبيت أم ليلى لهما شكلهما. */
export const shapeOf = (i, k) => k === 'saad' || k === 'layla' ? null : k === 'shop' ? SHOP[i % SHOP.length] : SHAPES[(i * 4 + 1) % SHAPES.length];
export function shaped(add, { shape, n, W, H, d, base, trim, shop }) {
  const R = ROOF[n % ROOF.length], y = H + 0.16, s = n % 2 ? 1 : -1;
  /* برج دائري معلق على الركن، بقاعدة مخروطية ونوافذ وسقف مدبب */
  const turret = (x, r, top, hat) => {
    add('plaster', base, g => lathe(g, x, 3.75, 0, [[0.05, 0], [r * 0.55, 0.45], [r, 1.0], [r, top - 3.75]], 16)); add('plaster', trim, g => { for (const h of [4.7, (4.7 + top) / 2, top - 0.3]) lathe(g, x, h, 0, [[r + 0.02, 0], [r + 0.16, 0.08], [r + 0.16, 0.22], [r + 0.02, 0.3]], 16); });
    add('glass', '#ffffff', g => { for (let h = 5.25; h + 1.3 < top; h += 2.6) for (const a of [-0.75, 0, 0.75]) surf(g, (u, v) => { const b = a + (u - 0.5) * 0.42; return [x + Math.sin(b) * (r + 0.03), h + v * 1.3, Math.cos(b) * (r + 0.03)]; }, 3, 1, { both: true }); });
    add(P, R, g => lathe(g, x, top, 0, hat === 'dome' ? [[r + 0.25, 0], [r + 0.1, 0.5], [r * 0.75, 1.15], [r * 0.3, 1.55], [0.0001, 1.65]] : [[r + 0.3, 0], [r * 0.6, 1.1], [0.0001, hat === 'spire' ? 4.6 : 2.6]], 16)); add('brass', GOLD, g => { const t = top + (hat === 'dome' ? 1.65 : hat === 'spire' ? 4.6 : 2.6); tube(g, [x, t - 0.1, 0], [x, t + 0.8, 0], 0.04, 5); ball(g, x, t + 0.85, 0, 0.14, 8); });
  };
  /* واجهة علوية بشكل ما: top(u) ارتفاعها عند كل موضع، مع حافة ملونة */
  const crown = (w, top, N = 28, cx = 0) => {
    const X = u => cx - w + u * 2 * w;
    add('plaster', base, g => { for (const z of [-0.3, 0.08]) surf(g, (u, v) => [X(u), y + top(u) * v, z], N, 1, { both: true }); });
    add(P, R, g => { surf(g, (u, v) => [X(u), y + top(u), -0.45 + v * 0.7], N, 1, { both: true }); surf(g, (u, v) => [X(u), y + top(u) - 0.26 * v, 0.25], N, 1, { both: true }); });
  };
  const oculus = (cy, r) => { add(P, W0, g => surf(g, (u, v) => [Math.cos(u * 6.2832) * r * v, cy + Math.sin(u * 6.2832) * r * v, 0.1], 24, 1, { both: true })); add('glass', '#ffffff', g => surf(g, (u, v) => [Math.cos(u * 6.2832) * r * 0.72 * v, cy + Math.sin(u * 6.2832) * r * 0.72 * v, 0.12], 24, 1, { both: true })); add(P, R, g => { tube(g, [-r * 0.72, cy, 0.14], [r * 0.72, cy, 0.14], 0.045, 5); tube(g, [0, cy - r * 0.72, 0.14], [0, cy + r * 0.72, 0.14], 0.045, 5); }); };
  /* المحل مجسمه في الوسط، فتكون هيئته على طرفيه */
  if (shop) { const e2 = [-1, 1]; if (shape === 'twin') for (const e of e2) turret(e * (W - 0.3), 1.2, H + 0.9, 'dome'); else if (shape === 'tower') for (const e of e2) turret(e * (W - 0.3), 1.05, H + 1.8, 'spire'); else for (const e of e2) crown(1.7, { gable: u => 0.4 + 2.5 * (1 - Math.abs(u * 2 - 1)), arc: u => 0.5 + 2.1 * Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2)), wave: u => 1.1 + 0.6 * Math.sin(u * Math.PI * 4 - Math.PI / 2), steps: u => 2.6 - 1.6 * Math.round(Math.abs(u * 2 - 1) * 1.4) / 1 * 0.6 }[shape], shape === 'gable' ? 2 : 36, e * (W - 1.75)); return; }
  if (shape === 'tower') turret(s * (W - 0.35), 1.6, H + 1.6, 'cone');
  else if (shape === 'spire') { turret(s * (W - 0.35), 1.25, H + 2.4, 'spire'); crown(W * 0.45, u => 0.7 + 0.9 * (1 - Math.abs(u * 2 - 1)), 2); }
  else if (shape === 'twin') for (const e of [-1, 1]) turret(e * (W - 0.3), 1.2, H + 0.9, 'dome');
  else if (shape === 'gable') { crown(W, u => 0.55 + 3.1 * (1 - Math.abs(u * 2 - 1)), 2); oculus(y + 1.7, 0.85); }
  else if (shape === 'arc') { crown(W * 0.75, u => 0.6 + 2.9 * Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2))); oculus(y + 1.7, 0.95); }
  else if (shape === 'wave') crown(W, u => 1.35 + 0.75 * Math.sin(u * Math.PI * 5 - Math.PI / 2), 50);
  else if (shape === 'steps') { [[0.72, 0, 1.5], [0.46, 1.5, 1.3], [0.22, 2.8, 1.1]].forEach(([k, h, t]) => { add('plaster', base, g => box(g, -W * k, y + h, -1.7, W * k, y + h + t, 0.1, 4)); add(P, R, g => box(g, -W * k - 0.15, y + h + t - 0.16, -1.85, W * k + 0.15, y + h + t + 0.06, 0.26, 4)); }); oculus(y + 1.9, 0.6); }
  else if (shape === 'barrel') { const r = 2.7, a = u => Math.PI * u; add(P, R, g => surf(g, (u, v) => [-Math.cos(a(u)) * (W - 0.4), y + Math.sin(a(u)) * r, 0.2 - v * d * 0.8], 20, 6, { both: true })); add('plaster', base, g => surf(g, (u, v) => [-Math.cos(a(u)) * (W - 0.6), y + Math.sin(a(u)) * (r - 0.2) * v, 0.05], 20, 1, { both: true })); add(P, W0, g => { for (let i = 1; i < 8; i++) tube(g, [0, y, 0.09], [-Math.cos(a(i / 8)) * (W - 0.7), y + Math.sin(a(i / 8)) * (r - 0.3), 0.09], 0.06, 5); }); }
  else if (shape === 'dome') { const r = Math.min(3.4, W * 0.55), z = -r - 0.4; add('plaster', trim, g => lathe(g, 0, y, z, [[r, 0], [r, 1.2], [r + 0.25, 1.3], [r + 0.25, 1.5]], 24)); add(P, R, g => lathe(g, 0, y + 1.5, z, [[r, 0], [r * 0.95, r * 0.35], [r * 0.75, r * 0.66], [r * 0.45, r * 0.88], [0.25, r], [0.0001, r + 0.05]], 24)); add('glass', '#ffffff', g => { for (let i = -2; i <= 2; i++) surf(g, (u, v) => { const b = i * 0.42 + (u - 0.5) * 0.2; return [Math.sin(b) * (r + 0.03), y + 0.3 + v * 0.75, z + Math.cos(b) * (r + 0.03)]; }, 2, 1, { both: true }); }); add('brass', GOLD, g => { tube(g, [0, y + 1.5 + r, z], [0, y + 2.6 + r, z], 0.06, 6); ball(g, 0, y + 2.65 + r, z, 0.2, 8); }); }
  else if (shape === 'drum') { const r = 2.4, z = -r; add('plaster', base, g => lathe(g, s * (W - r), y, z, [[r, 0], [r, 2.6]], 8)); add('glass', '#ffffff', g => lathe(g, s * (W - r), y + 0.8, z, [[r + 0.03, 0], [r + 0.03, 1.2]], 8)); add(P, R, g => lathe(g, s * (W - r), y + 2.6, z, [[r + 0.4, 0], [r + 0.4, 0.25], [0.0001, 1.9]], 8)); crown(W * 0.3, () => 0.9, 1); }
  else if (shape === 'bay') { const x = s * W * 0.0, r = 2.1; add('plaster', base, g => lathe(g, x, 3.75, -0.55, [[0.3, 0], [r, 0.7], [r, H - 3.2]], 6)); add('glass', '#ffffff', g => { for (let h = 4.75; h + 1.5 < H + 0.4; h += 3.15) lathe(g, x, h, -0.55, [[r + 0.03, 0], [r + 0.03, 1.35]], 6); }); add('plaster', trim, g => { for (let h = 4.5; h < H + 0.5; h += 3.15) lathe(g, x, h, -0.55, [[r + 0.05, 0], [r + 0.2, 0.1], [r + 0.05, 0.2]], 6); }); add(P, R, g => lathe(g, x, H + 0.55, -0.55, [[r + 0.35, 0], [0.0001, 2.3]], 6)); }
}
