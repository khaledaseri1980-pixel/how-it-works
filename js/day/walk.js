// المشي في «كهربائي الحي»: تصادم دائرة مع مستطيلات، وطريق إلى نقطة. منطق فقط بلا رسوم.
import { DOOR, SOLID } from './flat.js';
export const R = 0.24;
/** عوائق اللحظة: الباب المغلق يسد الفتحة، والمفتوح ورقته بجانب الجدار. */
export const walls = open => [...SOLID, open ? [0, DOOR[1] - 0.03, 0.88, DOOR[1] + 0.02] : [-0.08, DOOR[0], 0.01, DOOR[1]]];
/** يدفع الدائرة خارج كل مستطيل تلامسه. */
export function push(x, z, rects, r = R) {
  for (let k = 0; k < 24; k++) { let hit = false; for (const [a, b, c, d] of rects) { const qx = Math.max(a, Math.min(c, x)), qz = Math.max(b, Math.min(d, z)), dx = x - qx, dz = z - qz, l = Math.hypot(dx, dz); if (l >= r - 1e-9) continue; hit = true; if (l > 1e-6) { x = qx + dx / l * r; z = qz + dz / l * r; } else { const o = [x - a, c - x, z - b, d - z], m = o.indexOf(Math.min(...o)); if (m === 0) x = a - r; else if (m === 1) x = c + r; else if (m === 2) z = b - r; else z = d + r; } } if (!hit) break; }
  return [x, z];
}
/** خطوة بمقدار (dx, dz): على أجزاء صغيرة حتى لا تُقفز الجدران. */
export function step(x, z, dx, dz, rects, r = R) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.08)); for (let i = 0; i < n; i++) [x, z] = push(x + dx / n, z + dz / n, rects, r); return [x, z]; }
const free = (x, z, rects, r) => rects.every(([a, b, c, d]) => Math.hypot(x - Math.max(a, Math.min(c, x)), z - Math.max(b, Math.min(d, z))) >= r);
const clear = (a, b, rects, r) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 0.05); for (let i = 1; i < n; i++) if (!free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, rects, r)) return false; return true; };
/** أقصر طريق من a إلى b على شبكة 10 سم، ثم تُحذف النقاط الزائدة. إن كان الهدف داخل عائق يُختار أقرب مكان إليه. null إن سُدّ الطريق. */
export function path(a, b, rects, r = R + 0.01) {
  const G = 0.1, X0 = -2, Z0 = 0, W = 73, D = 45, at = (x, z) => [Math.round((x - X0) / G), Math.round((z - Z0) / G)], xy = k => [X0 + (k % W) * G, Z0 + Math.floor(k / W) * G], ok = new Uint8Array(W * D); for (let k = 0; k < W * D; k++) ok[k] = free(...xy(k), rects, r) ? 1 : 0;
  const near = (p, set) => { let best = -1, d = 1e9; for (let k = 0; k < W * D; k++) if (set ? set[k] < 1e9 : ok[k]) { const q = xy(k), l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < d) { d = l; best = k; } } return best; };
  const s = near(a), dist = new Float64Array(W * D).fill(1e9), from = new Int32Array(W * D).fill(-1), Q = [[0, s]]; if (s < 0) return null; dist[s] = 0;
  while (Q.length) { let m = 0; for (let i = 1; i < Q.length; i++) if (Q[i][0] < Q[m][0]) m = i; const [d, k] = Q[m]; Q[m] = Q.at(-1); Q.pop(); if (d > dist[k]) continue; const i = k % W, j = Math.floor(k / W); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const x = i + u, y = j + v, q = y * W + x; if ((!u && !v) || x < 0 || y < 0 || x >= W || y >= D || !ok[q] || (u && v && (!ok[j * W + x] || !ok[y * W + i]))) continue; const e = d + Math.hypot(u, v); if (e < dist[q] - 1e-9) { dist[q] = e; from[q] = k; Q.push([e, q]); } } }
  let t = near(b, dist); const end = xy(t); if (Math.hypot(end[0] - b[0], end[1] - b[1]) > 1.2) return null; const L = []; while (t >= 0) { L.unshift(xy(t)); t = from[t]; } L[0] = [...a]; if (free(...b, rects, r)) L.push([...b]);
  const out = [L[0]]; let i = 0; while (i < L.length - 1) { let j = L.length - 1; while (j > i + 1 && !clear(L[i], L[j], rects, r)) j--; out.push(L[j]); i = j; } return out.slice(1);
}
