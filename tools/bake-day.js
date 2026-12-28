// يحسب ضوء شقة «كهربائي الحي» بتتبع المسارات، ويكتبه في img/day/flat.bin. التشغيل بعد أي تعديل في js/day/flat.js أو geo.js: node tools/bake-day.js ، وبيت أم ليلى: PLACE=salon node tools/bake-day.js
// لكل نقطة أربع قيم مستقلة: نافذة غرفتها، ولمبتها، ولمبة المدخل، وهل تصلها الشمس. ونقاط المدخل لها نافذة الصالة ولمبتها، ثم ثلاث قيم لما يصل من لمبات المطبخ والنوم والحمام. فيُطفأ كل ضوء وحده داخل اللعبة بلا حساب جديد.
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
const NAME = process.env.PLACE || 'flat', { LAMP, LAMPS, SUN, WINS, build } = await import(`../js/day/${NAME === 'flat' ? 'home' : NAME}.js`);

const ALB = { floor: .36, tile: .62, ceil: .85, wall: .74, accent: .42, entry: .72, paint: .8, pvc: .8, wood: .4, darkwood: .15, front: .6, sofa: .4, rug: .4, drape: .6, black: .05, door: .7, exit: .3, leaf: .22, kwall: .7, bwall: .5, btile: .75, white: .8, linen: .75, blanket: .3, stone: .6, basin: .85, kfront: .45, mirror: .6, mosaic: .45, plaster: .72, dado: .3, stone2: .62, velvet: .14, majlis: .16, persian: .22, gold: .45, stripe: .4, teal: .2, brass: .5, cream: .76, clay: .42, sage: .58, mint: .4, ochre: .45, sofaY: .5, stripeB: .5, rugB: .45, toyR: .3, toyB: .25, toyY: .55, art7: .7, art8: .7, art9: .7 };
const FAST = +process.env.FAST || 1, DIRECT = 64 / FAST, PATHS = 96 / FAST, BOUNCE = 4;

function scene() {
  const T = [], A = []; for (const p of build(8)) { if (!p.shade || p.dyn) continue; const a = ALB[p.mat] ?? .45; for (let i = 0; i < p.i.length; i += 3) { for (let j = 0; j < 3; j++) { const v = p.i[i + j] * 3; T.push(p.p[v], p.p[v + 1], p.p[v + 2]); } A.push(a); } }
  const n = A.length, P = new Float64Array(T), id = Uint32Array.from({ length: n }, (_, i) => i), C = new Float64Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) C[i * 3 + k] = (P[i * 9 + k] + P[i * 9 + 3 + k] + P[i * 9 + 6 + k]) / 3;
  const box = [], node = []; const make = (a, b) => { const me = node.length; node.push(0, 0); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], cl = [1e9, 1e9, 1e9], ch = [-1e9, -1e9, -1e9]; for (let i = a; i < b; i++) for (let k = 0; k < 3; k++) { for (let j = 0; j < 3; j++) { const v = P[id[i] * 9 + j * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } const c = C[id[i] * 3 + k]; if (c < cl[k]) cl[k] = c; if (c > ch[k]) ch[k] = c; } box.push(...lo, ...hi);
    if (b - a <= 4) { node[me] = -a - 1; node[me + 1] = b; return; } const ax = [0, 1, 2].sort((x, y) => ch[y] - cl[y] - ch[x] + cl[x])[0], m = (a + b) >> 1; id.subarray(a, b).sort((x, y) => C[x * 3 + ax] - C[y * 3 + ax]); make(a, m); node[me] = 1; node[me + 1] = node.length; make(m, b); };
  make(0, n); return { P, id, A, B: new Float64Array(box), N: new Int32Array(node) };
}
const S = scene(), stack = new Int32Array(80), hit = { t: 0, i: -1 };
function trace(ox, oy, oz, dx, dy, dz, tmax, any) {
  const { P, id, B, N } = S, ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let sp = 0, best = tmax, who = -1; stack[sp++] = 0;
  while (sp) { const m = stack[--sp], b = m * 3; let a = (B[b] - ox) * ix, c = (B[b + 3] - ox) * ix, lo = Math.min(a, c), hi = Math.max(a, c); a = (B[b + 1] - oy) * iy; c = (B[b + 4] - oy) * iy; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c)); a = (B[b + 2] - oz) * iz; c = (B[b + 5] - oz) * iz; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c)); if (!(hi >= Math.max(0, lo)) || lo > best) continue;
    const l = N[m], r = N[m + 1]; if (l > 0) { stack[sp++] = r; stack[sp++] = m + 2; continue; }
    for (let q = -l - 1; q < r; q++) { const k = id[q] * 9, ax = P[k], ay = P[k + 1], az = P[k + 2], e1 = P[k + 3] - ax, e2 = P[k + 4] - ay, e3 = P[k + 5] - az, f1 = P[k + 6] - ax, f2 = P[k + 7] - ay, f3 = P[k + 8] - az, h1 = dy * f3 - dz * f2, h2 = dz * f1 - dx * f3, h3 = dx * f2 - dy * f1, d = e1 * h1 + e2 * h2 + e3 * h3; if (d > -1e-12 && d < 1e-12) continue; const g = 1 / d, s1 = ox - ax, s2 = oy - ay, s3 = oz - az, u = g * (s1 * h1 + s2 * h2 + s3 * h3); if (u < 0 || u > 1) continue; const q1 = s2 * e3 - s3 * e2, q2 = s3 * e1 - s1 * e3, q3 = s1 * e2 - s2 * e1, v = g * (dx * q1 + dy * q2 + dz * q3); if (v < 0 || u + v > 1) continue; const t = g * (f1 * q1 + f2 * q2 + f3 * q3); if (t > 1e-4 && t < best) { best = t; who = id[q]; if (any) return true; } } }
  if (any) return false; hit.t = best; hit.i = who; return who >= 0;
}
let seed = 1; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, vdc = (i, b) => { let r = 0, f = 1; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const LS = LAMP.map(k => LAMPS[k]), SUNE = 7, C = 6;
/** مصادر كل منطقة: النافذة، ثم [رقم اللمبة، خانتها]. */
const SRC = [{ win: 1, lamps: [[1, 1], [0, 2], [2, 3], [3, 4], [4, 5]].filter(([i]) => LS[i]) }, ...[1, 2, 3, 4].map(z => ({ win: WINS[z] ? z : 0, lamps: [[z, 1], [0, 2]].filter(([i]) => LS[i]) }))];
/** ضوء مباشر عند نقطة: النافذة، ثم اللمبتان. o يُجمع عليه بوزن k. */
function direct(Q, o, k, px, py, pz, nx, ny, nz, a, b, sun) {
  const W = Q.win && WINS[Q.win], [x0, y0, x1, y1] = W ? W.w : [0, 0, 0, 0], AREA = (x1 - x0) * (y1 - y0), WZ = W ? W.z - 0.13 : 0;
  if (W) { const lx = x0 + (x1 - x0) * a, ly = y0 + (y1 - y0) * b, dx = lx - px, dy = ly - py, dz = WZ - pz, r2 = dx * dx + dy * dy + dz * dz, r = Math.sqrt(r2), c = (dx * nx + dy * ny + dz * nz) / r, e = -dz / r; if (c > 0 && e > 0 && !trace(px, py, pz, dx / r, dy / r, dz / r, r - 1e-3, true)) o[0] += k * (0.75 + 0.9 * Math.max(0, dy / r)) * c * e * AREA / Math.max(r2, 0.02); }
  for (const [i, to] of Q.lamps) { const L = LS[i], z = 1 - 2 * a, f = b * Math.PI * 2, s = Math.sqrt(1 - z * z), dx = L[0] + L[3] * s * Math.cos(f) - px, dy = L[1] + L[3] * z - py, dz = L[2] + L[3] * s * Math.sin(f) - pz, r2 = dx * dx + dy * dy + dz * dz, r = Math.sqrt(r2), c = (dx * nx + dy * ny + dz * nz) / r; if (c > 0 && !trace(px, py, pz, dx / r, dy / r, dz / r, r, true)) o[to] += k * c / Math.max(r2, 0.02); }
  if (sun && W) { const c = SUN[0] * nx + SUN[1] * ny + SUN[2] * nz; if (c > 0) { const t = (pz - WZ) / -SUN[2], hx = px + SUN[0] * t, hy = py + SUN[1] * t; if (hx > x0 && hx < x1 && hy > y0 && hy < y1 && !trace(px, py, pz, ...SUN, t, true)) o[0] += k * SUNE * c; } }
}
function light(p, n, out, no, zone) {
  const Q = SRC[zone];
  const [px, py, pz] = p, [nx, ny, nz] = n, d = [0, 0, 0, 0, 0, 0], h = Math.abs(ny) > .9 ? [1, 0, 0] : [0, 1, 0]; let tx = ny * h[2] - nz * h[1], ty = nz * h[0] - nx * h[2], tz = nx * h[1] - ny * h[0]; const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl; const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
  for (let i = 0; i < DIRECT; i++) direct(Q, d, 1 / DIRECT, px, py, pz, nx, ny, nz, (i + .5) / DIRECT, vdc(i, 2), false);
  const D = [...d]; let near = 0; seed = no * 7919 + 7; const j1 = rnd(), j2 = rnd();
  let M = PATHS; for (let i = 0; i < M; i++) { if (i === PATHS - 1 && M === PATHS && PATHS / near < .2) { M = PATHS * 4; } let ox = px, oy = py, oz = pz, r = Math.sqrt((vdc(i, 3) + j1) % 1), f = (vdc(i, 2) + j2) * Math.PI * 2, z = Math.sqrt(1 - r * r), c = Math.cos(f) * r, s = Math.sin(f) * r, dx = tx * c + bx * s + nx * z, dy = ty * c + by * s + ny * z, dz = tz * c + bz * s + nz * z, w = 1;
    for (let q = 0; q < BOUNCE; q++) { const r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd(); if (!trace(ox, oy, oz, dx, dy, dz, 50, false)) break; const t = hit.t, k = hit.i * 9; if (!q) near += 1 / Math.max(t, .02); const P = S.P; w *= S.A[hit.i]; let a = [P[k + 3] - P[k], P[k + 4] - P[k + 1], P[k + 5] - P[k + 2]], b = [P[k + 6] - P[k], P[k + 7] - P[k + 1], P[k + 8] - P[k + 2]], m = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...m) * (m[0] * dx + m[1] * dy + m[2] * dz > 0 ? -1 : 1); m = m.map(v => v / l); ox += dx * t + m[0] * .002; oy += dy * t + m[1] * .002; oz += dz * t + m[2] * .002; direct(Q, d, w, ox, oy, oz, ...m, r1, r2, true);
      const zz = 1 - 2 * r3, sp = Math.sqrt(1 - zz * zz), g = r4 * Math.PI * 2; dx = m[0] + sp * Math.cos(g); dy = m[1] + zz; dz = m[2] + sp * Math.sin(g); const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L; } }
  for (let c = 0; c < C; c++) d[c] = (d[c] - D[c]) / M; let v = 0; if (zone && Q.win && pz - WINS[zone].z > .1) { const t = (pz - WINS[zone].z - .17) / -SUN[2]; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, e = .012; v += t <= 0 || !trace(px, py, pz, SUN[0] + Math.cos(a) * e, SUN[1] + Math.sin(a) * e, SUN[2], t, true) ? .125 : 0; } }
  out.push(...D, ...d, v, M / Math.max(near, 1e-6));
}
const verts = () => { const V = []; for (const p of build(1).filter(p => !p.bare)) { const n = p.p.length / 3, c = new Float64Array(n * 4); for (let i = 0; i < p.i.length; i += 3) for (let j = 0; j < 3; j++) { const v = p.i[i + j]; for (let q = 0; q < 3; q++) for (let k = 0; k < 3; k++) c[v * 4 + k] += p.p[p.i[i + q] * 3 + k] / 3; c[v * 4 + 3]++; }
  for (let i = 0; i < n; i++) { const P = p.p.slice(i * 3, i * 3 + 3), N = p.n.slice(i * 3, i * 3 + 3), m = c[i * 4 + 3]; if (m) { let d = P.map((v, k) => c[i * 4 + k] / m - v); const l = Math.hypot(...d); if (l > 1e-6) d = d.map(v => v * Math.min(.5, .012 / l)); const q = d[0] * N[0] + d[1] * N[1] + d[2] * N[2]; for (let k = 0; k < 3; k++) P[k] += d[k] - q * N[k]; } V.push([P.map((v, k) => v + N[k] * .0025), N, p.glow, p.zs ? p.zs[i] : p.z]); } } return V; };
/** ينعّم الضوء المرتدّ وحده بين نقاط متجاورة لها الاتجاه نفسه، بمدى يصغر قرب الأجسام حتى يبقى ظل التماس. */
function smooth(F, E, X) {
  const V = verts(), G = .06, key = (x, y, z) => (Math.floor(x / G) + 100) * 1e6 + (Math.floor(y / G) + 100) * 1e3 + Math.floor(z / G) + 100, grid = new Map(); V.forEach(([p], i) => { const k = key(...p); (grid.get(k) || grid.set(k, []).get(k)).push(i); });
  for (let i = 0; i < V.length; i++) { const [p, n, , zi] = V[i], r = Math.min(.24, Math.max(.075, F[i * 14 + 13] * .6)), m = Math.ceil(r / G), s = [0, 0, 0, 0, 0, 0]; let w = 0;
    for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) for (let c = -m; c <= m; c++) { const L = grid.get(key(p[0] + a * G, p[1] + b * G, p[2] + c * G)); if (!L) continue; for (const j of L) { const [q, o, g, zj] = V[j]; if (g || zi !== zj) continue; const nn = n[0] * o[0] + n[1] * o[1] + n[2] * o[2]; if (nn < .85) continue; const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], d2 = dx * dx + dy * dy + dz * dz, off = Math.abs(dx * n[0] + dy * n[1] + dz * n[2]); if (d2 > r * r || off > .02 + .15 * Math.sqrt(d2)) continue; const k = Math.exp(-d2 / (r * r) * 3) * (nn - .8); w += k; for (let c = 0; c < C; c++) s[c] += k * F[j * 14 + C + c]; } }
    const v = c => F[i * 14 + c] + (w ? s[c] / w : F[i * 14 + C + c]); for (let c = 0; c < 3; c++) E[i * 4 + c] = v(c); E[i * 4 + 3] = F[i * 14 + 12]; if (!zi) X.push(v(3), v(4), v(5)); }
}
if (!isMainThread) { const { from, of } = workerData, V = verts(), out = []; for (let i = from; i < V.length; i += of) V[i][2] ? out.push(...Array(14).fill(0)) : light(V[i][0], V[i][1], out, i, V[i][3]); parentPort.postMessage(Float32Array.from(out)); }
else {
  const of = Math.max(1, cpus().length), n = verts().length, F = new Float32Array(n * 14), E = new Float32Array(n * 4), X = []; console.time('bake');
  await Promise.all(Array.from({ length: of }, (_, from) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { from, of } }); w.on('error', no); w.on('message', a => { for (let i = 0; i < a.length / 14; i++) F.set(a.subarray(i * 14, i * 14 + 14), (from + i * of) * 14); ok(); }); })));
  smooth(F, E, X);
  const max = [0, 1, 2, 3].map(c => { const v = []; for (let i = c; i < E.length; i += 4) v.push(E[i]); v.sort((a, b) => a - b); return c === 3 ? 1 : v[Math.floor(v.length * .9995)]; });
  const buf = Buffer.alloc(32 + n * 8 + X.length * 2), top = [0, 1, 2].map(c => { const v = X.filter((_, i) => i % 3 === c).sort((a, b) => a - b); return v[Math.floor(v.length * .9995)] || 1; }); buf.writeUInt32LE(n, 0); max.forEach((m, i) => buf.writeFloatLE(m, 4 + i * 4)); for (let i = 0; i < n * 4; i++) buf.writeUInt16LE(Math.round(Math.sqrt(Math.min(1, E[i] / max[i % 4])) * 65535), 20 + i * 2);
  top.forEach((m, i) => buf.writeFloatLE(m, 20 + n * 8 + i * 4)); X.forEach((v, i) => buf.writeUInt16LE(Math.round(Math.sqrt(Math.min(1, v / top[i % 3])) * 65535), 32 + n * 8 + i * 2));
  writeFileSync(new URL(`../img/day/${NAME}.bin`, import.meta.url), buf); console.timeEnd('bake'); console.log(n, 'نقطة', max.map(m => m.toFixed(2)).join(' '), (buf.length / 1e6).toFixed(2) + ' MB');
}
