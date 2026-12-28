// المشي في «كهربائي الحي»: تصادم دائرة مع مستطيلات، وطريق إلى نقطة. منطق فقط بلا رسوم.
import * as FLAT from './home.js';
export const R = 0.24;
/** أدوات المشي لمكان: جدرانه وأبوابه ومناطقه. AREA: ‏[x0, z0, عدد الخانات عرضًا وطولًا، ومقاس الخانة، وأبعد خانة تُختصر إليها الطريق]. */
export function walker({ DOORS, SOLID, zoneAt, AREA = [-6.2, -3.1, 115, 86, 0.1] }) {
/** عوائق اللحظة: الباب المغلق يسد الفتحة، والمفتوح ورقته بجانب الجدار. */
const walls = open => [...SOLID, ...DOORS.map(d => (open === true || open?.[d.id] ? leaf : shut)(d))];
const shut = ({ ax, hall, room, span: [a, b] }) => { const m = Math.min(hall, room) + 0.03, M = Math.max(hall, room) - 0.03; return ax === 0 ? [m, a, M, b] : [a, m, b, M]; };
const leaf = ({ ax, hall, room, span: [a, b], end, back }) => { const o = Math.sign(room - hall), u = end ? [b - 0.03, back ?? b + 0.02] : [back ?? a - 0.02, a + 0.03], w = b - a - 0.02, m = Math.min(room, room + o * w), M = Math.max(room, room + o * w); return ax === 0 ? [m, u[0], M, u[1]] : [u[0], m, u[1], M]; };
/** هل يعبر النظر من a إلى b فتحة هذا الباب؟ */
const through = ({ ax, hall, room, span: [u0, u1] }, a, b) => { const i = ax === 0 ? 0 : 1; for (const c of [hall, room]) { const d = b[i] - a[i]; if (!d) return false; const t = (c - a[i]) / d, u = a[1 - i] + (b[1 - i] - a[1 - i]) * t; if (t > -0.35 && t < 1.35 && (t < 0 || t > 1)) continue; if (t < 0 || t > 1 || u < u0 || u > u1) return false; } return true; };
/** من يقف في مسار ورقة الباب يتنحى إلى أقرب مكان خالٍ في غرفته، فلا يُحشر خلفها. */
function aside(x, z, door, open) {
  const { ax, hall, room, span: [a, b], end } = door, rects = walls(open), o = Math.sign(room - hall), h = end ? b : a, w = b - a + R, own = zoneAt(x, z);
  const bad = (p, q) => { const [n, u] = ax === 0 ? [p, q] : [q, p], k = (n - room) * o; return (k > -0.1 && Math.hypot(n - room, u - h) < w && (end ? u < h + 0.3 : u > h - 0.3)) || !free(p, q, rects, R); };
  if (!bad(x, z)) return null; for (let r = 0.05; r < 1.8; r += 0.05) for (let i = 0; i < 32; i++) { const p = x + Math.cos(i * Math.PI / 16) * r, q = z + Math.sin(i * Math.PI / 16) * r; if (zoneAt(p, q) === own && !bad(p, q)) return [p, q]; } return null;
}
/** يدفع الدائرة خارج كل مستطيل تلامسه. */
function push(x, z, rects, r = R) {
  for (let k = 0; k < 24; k++) { let hit = false; for (const [a, b, c, d] of rects) { const qx = Math.max(a, Math.min(c, x)), qz = Math.max(b, Math.min(d, z)), dx = x - qx, dz = z - qz, l = Math.hypot(dx, dz); if (l >= r - 1e-9) continue; hit = true; if (l > 1e-6) { x = qx + dx / l * r; z = qz + dz / l * r; } else { const o = [x - a, c - x, z - b, d - z], m = o.indexOf(Math.min(...o)); if (m === 0) x = a - r; else if (m === 1) x = c + r; else if (m === 2) z = b - r; else z = d + r; } } if (!hit) break; }
  return [x, z];
}
/** خطوة بمقدار (dx, dz): على أجزاء صغيرة حتى لا تُقفز الجدران. */
function step(x, z, dx, dz, rects, r = R) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.08)); for (let i = 0; i < n; i++) [x, z] = push(x + dx / n, z + dz / n, rects, r); return [x, z]; }
const free = (x, z, rects, r) => rects.every(([a, b, c, d]) => Math.hypot(x - Math.max(a, Math.min(c, x)), z - Math.max(b, Math.min(d, z))) >= r);
const clear = (a, b, rects, r) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 0.05); for (let i = 1; i < n; i++) if (!free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, rects, r)) return false; return true; };
/** يشطب خانات كل مستطيل وحدها، فلا تُفحص كل خانة مع كل المستطيلات. */
const stamp = (g, rects, r) => { const [X0, Z0, W, D, G] = AREA; for (const [a, b, c, d] of rects) for (let j = Math.max(0, Math.ceil((b - r - Z0) / G)); j < D && Z0 + j * G < d + r; j++) for (let i = Math.max(0, Math.ceil((a - r - X0) / G)); i < W && X0 + i * G < c + r; i++) { const x = X0 + i * G, z = Z0 + j * G; if (Math.hypot(x - Math.max(a, Math.min(c, x)), z - Math.max(b, Math.min(d, z))) < r) g[j * W + i] = 0; } };
/** الخانات الخالية، وتُحفظ لكل حالة من حالات الأبواب. */
const seen = new Map(), grid = (rects, r, n, xy) => { const key = r + ':' + rects.slice(SOLID.length).flat().map(v => v.toFixed(2)).join(); let g = seen.get(key); if (!g) { g = new Uint8Array(n).fill(1); stamp(g, rects, r); seen.set(key, g); } return g; };
/** أقصر طريق من a إلى b على شبكة 10 سم، ثم تُحذف النقاط الزائدة. إن كان الهدف داخل عائق يُختار أقرب مكان إليه. null إن سُدّ الطريق. */
function path(a, b, rects, r = R + 0.01) {
  const [X0, Z0, W, D, G, FAR = 1e9] = AREA, at = (x, z) => [Math.round((x - X0) / G), Math.round((z - Z0) / G)], xy = k => [X0 + (k % W) * G, Z0 + Math.floor(k / W) * G], ok = grid(rects, r, W * D, xy);
  const zb = zoneAt(...b), near = (p, set) => { let best = -1, d = 1e9; for (let k = 0; k < W * D; k++) if (set ? set[k] < 1e9 : ok[k]) { const q = xy(k), l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < d && (!set || zoneAt(...q) === zb)) { d = l; best = k; } } return best; };
  const s = near(a), dist = new Float64Array(W * D).fill(1e9), from = new Int32Array(W * D).fill(-1), Q = [[0, s, 0]], goal = W * D > 60000 ? near(b) : -1, gi = goal % W, gj = Math.floor(goal / W), H = q => goal < 0 ? 0 : Math.hypot(q % W - gi, Math.floor(q / W) - gj); if (s < 0) return null; dist[s] = 0;
  while (Q.length) { const [, k, d] = Q[0], e = Q.pop(); if (Q.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= Q.length) break; if (c + 1 < Q.length && Q[c + 1][0] < Q[c][0]) c++; if (Q[c][0] >= e[0]) break; Q[i] = Q[c]; i = c; } Q[i] = e; } if (d > dist[k]) continue; if (k === goal) break; const i = k % W, j = Math.floor(k / W); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const x = i + u, y = j + v, q = y * W + x; if ((!u && !v) || x < 0 || y < 0 || x >= W || y >= D || !ok[q] || (u && v && (!ok[j * W + x] || !ok[y * W + i]))) continue; const e = d + Math.hypot(u, v); if (e < dist[q] - 1e-9) { dist[q] = e; from[q] = k; const f = e + H(q); let i = Q.length; while (i) { const h = (i - 1) >> 1; if (Q[h][0] <= f) break; Q[i] = Q[h]; i = h; } Q[i] = [f, q, e]; } } }
  let t = near(b, dist); if (t < 0) return null; const end = xy(t); if (Math.hypot(end[0] - b[0], end[1] - b[1]) > 1.2 + G) return null; const L = []; while (t >= 0) { L.unshift(xy(t)); t = from[t]; } L[0] = [...a]; if (free(...b, rects, r)) L.push([...b]);
  const out = [L[0]]; let i = 0; while (i < L.length - 1) { let j = Math.min(L.length - 1, i + FAR); while (j > i + 1 && !clear(L[i], L[j], rects, r)) j--; out.push(L[j]); i = j; } return out.slice(1);
}
return { renew: () => seen.clear(), walls, through, aside, push, step, path };
}
export const { walls, through, aside, push, step, path } = walker(FLAT);
