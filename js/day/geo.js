// أشكال «كهربائي الحي» بوحدة المتر: كل شكل نقاط ووجوه جاهزة لخبز الضوء. يعمل في المتصفح وفي Node معًا (tools/bake-day.js).
/** شكل خام: مواضع p ونواظم n وإحداثيات خامة t (بالمتر) ووجوه i. */
export const raw = () => ({ p: [], n: [], t: [], i: [] });   // وقد يحمل zs: منطقة كل نقطة
const cuts = (a, b, step, extra = []) => { const n = Math.max(1, Math.ceil((b - a) / step - 1e-6)), s = new Set([a, b]); for (let i = 1; i < n; i++) s.add(a + (b - a) * i / n); let l = [...s].sort((x, y) => x - y); const E = extra.filter(e => e > a + 1e-4 && e < b - 1e-4); l = l.filter(x => x === a || x === b || E.every(e => Math.abs(x - e) > Math.min(0.03, step * 0.35))); return [...new Set([...l, ...E])].sort((x, y) => x - y); };
/** خطوط شبكة على حافتي جسم يلامس السطح، حتى لا يتسرب ظله إلى ما حوله. */
export const edge = (...l) => l.flatMap(([a, b]) => [a - 0.004, a + 0.001, b - 0.001, b + 0.004]);
/** مستوى متعامد مع محور ax عند c، يواجه الجهة s، من (u0,v0) إلى (u1,v1)، وتُستثنى منه الفتحات [u0,v0,u1,v1]. */
export function sheet(o, ax, c, s, u0, v0, u1, v1, step = 0.05, holes = [], lines = []) {
  if (LOD < 1) step *= 4;   // الأسطح المستوية لا تحتاج تقسيمًا دقيقًا في الشارع
  const [U, V] = ax === 0 ? [2, 1] : ax === 1 ? [0, 2] : [0, 1], A = cuts(u0, u1, step, [...holes.flatMap(h => [h[0], h[2]]), ...lines[U] || []]), B = cuts(v0, v1, step, [...holes.flatMap(h => [h[1], h[3]]), ...lines[V] || []]), at = o.p.length / 3, W = A.length;
  for (const v of B) for (const u of A) { const q = [0, 0, 0], n = [0, 0, 0]; q[ax] = c; q[U] = u; q[V] = v; n[ax] = s; o.p.push(...q); o.n.push(...n); o.t.push(u, v); }
  const flip = (ax === 2 ? 1 : -1) * s < 0;
  for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < W - 1; i++) {
    const x = (A[i] + A[i + 1]) / 2, y = (B[j] + B[j + 1]) / 2; if (holes.some(h => x > h[0] && x < h[2] && y > h[1] && y < h[3])) continue;
    const a = at + j * W + i, b = a + 1, d = a + W, e = d + 1; o.i.push(...flip ? [a, d, b, b, d, e] : [a, b, d, b, e, d]);
  }
  return o;
}
/** صندوق من ركن إلى ركن. skip: أوجه لا تُرى، مثل '-y'. */
export function box(o, x0, y0, z0, x1, y1, z1, step = 0.12, skip = '', lines = []) {
  const f = (k, ...a) => skip.includes(k) || sheet(o, ...a, step, [], lines);
  f('-x', 0, x0, -1, z0, y0, z1, y1); f('+x', 0, x1, 1, z0, y0, z1, y1); f('-y', 1, y0, -1, x0, z0, x1, z1); f('+y', 1, y1, 1, x0, z0, x1, z1); f('-z', 2, z0, -1, x0, y0, x1, y1); f('+z', 2, z1, 1, x0, y0, x1, y1); return o;
}
/** سطح مقسّم من دالة f(u,v) ترجع موضعًا. النواظم تُحسب من الميل. */
/** تفصيل الدوائر والمنحنيات: يُخفَّض أثناء بناء الشارع ليخف على الجوال. */
let LOD = 1; export const detail = k => { LOD = k; }; const cut = (n, min) => LOD === 1 ? n : Math.max(Math.min(n, min), Math.round(n * LOD));
export function surf(o, f, nu, nv, { su = 1, sv = 1, flip = false, both = false } = {}) {
  const at = o.p.length / 3, e = 1e-3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, q = f(u, v), a = f(Math.min(1, u + e), v), b = f(Math.max(0, u - e), v), c = f(u, Math.min(1, v + e)), d = f(u, Math.max(0, v - e)), X = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], Y = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
    let n = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; let l = Math.hypot(...n); if (l < 1e-12) { const m = f(u, v < 0.5 ? v + 0.02 : v - 0.02), k = f(u < 0.5 ? u + 0.02 : u - 0.02, v < 0.5 ? v + 0.02 : v - 0.02); n = [q[0] - (m[0] + k[0]) / 2, q[1] - (m[1] + k[1]) / 2, q[2] - (m[2] + k[2]) / 2]; if (flip) n = n.map(x => -x); l = Math.hypot(...n) || 1; }
    const s = (flip ? -1 : 1) / l; o.p.push(...q); o.n.push(n[0] * s, n[1] * s, n[2] * s); o.t.push(u * su, v * sv);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = at + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; o.i.push(...flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c]); }
  if (both) { const n = (nu + 1) * (nv + 1), k = o.p.length / 3; for (let i = 0; i < n; i++) { o.p.push(...o.p.slice((at + i) * 3, (at + i) * 3 + 3)); o.n.push(...o.n.slice((at + i) * 3, (at + i) * 3 + 3).map(x => -x)); o.t.push(...o.t.slice((at + i) * 2, (at + i) * 2 + 2)); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = k + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; o.i.push(...flip ? [a, b, c, b, d, c] : [a, c, b, b, c, d]); } }
  return o;
}
/** صندوق مدوّر الحواف مركزه (x,y,z). puff انتفاخ الوجوه كالوسادة، turn دوران حول الرأسي. */
export function soft(o, x, y, z, w, h, d, r = 0.03, { n = 6, puff = 0, turn = 0, tip = 0 } = {}) {
  if (LOD < 1 && !puff) n = 1;
  r = Math.min(r, w / 2, h / 2, d / 2) * 0.999; const H = [w / 2, h / 2, d / 2], C = Math.cos(turn), S = Math.sin(turn), c2 = Math.cos(tip), s2 = Math.sin(tip);
  const line = L => { const m = [], q = r < 0.009 ? 1 : 3; for (let i = 0; i <= q; i++) m.push(-L + r * (1 - Math.cos(i / q * Math.PI / 2)) ); for (let i = 1; i < n; i++) m.push((-L + r) + (2 * L - 2 * r) * i / n); for (let i = q; i >= 0; i--) m.push(L - r * (1 - Math.cos(i / q * Math.PI / 2))); return m; };
  for (const [ax, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
    const [U, V] = ax === 0 ? [2, 1] : ax === 1 ? [0, 2] : [0, 1], A = line(H[U]), B = line(H[V]), at = o.p.length / 3;
    for (const b of B) for (const a of A) {
      const q = [0, 0, 0]; q[ax] = s * H[ax]; q[U] = a; q[V] = b; const c = q.map((k, i) => Math.max(-H[i] + r, Math.min(H[i] - r, k))); let v = q.map((k, i) => k - c[i]); const l = Math.hypot(...v) || 1; v = v.map(k => k / l);
      const e = puff * (1 - (a / H[U]) ** 2) * (1 - (b / H[V]) ** 2); let g = c.map((k, i) => k + v[i] * r); g[ax] += s * e;
      let N = [...v]; N[U] += 2 * puff * a / H[U] ** 2 * (1 - (b / H[V]) ** 2); N[V] += 2 * puff * b / H[V] ** 2 * (1 - (a / H[U]) ** 2); const nl = Math.hypot(...N); N = N.map(k => k / nl);
      const R = k => { const y1 = k[1] * c2 - k[2] * s2, z1 = k[1] * s2 + k[2] * c2; return [k[0] * C + z1 * S, y1, -k[0] * S + z1 * C]; }; g = R(g); o.p.push(g[0] + x, g[1] + y, g[2] + z); o.n.push(...R(N)); o.t.push(a, b);
    }
    const W = A.length, flip = (ax === 2 ? 1 : -1) * s < 0; for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < W - 1; i++) { const a = at + j * W + i, b = a + 1, k = a + W, e = k + 1; o.i.push(...flip ? [a, k, b, b, k, e] : [a, b, k, b, e, k]); }
  }
  return o;
}
/** مخروط: نقاط [نصف قطر، ارتفاع] من أسفل إلى أعلى حول محور رأسي. */
export const lathe = (o, x, y, z, pts, n = 20, both = false) => { n = cut(n, 8); const m = pts.length - 1; return surf(o, (u, v) => { const k = Math.min(m - 1e-6, v * m), i = Math.floor(k), f = k - i, r = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, h = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, a = -u * Math.PI * 2; return [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r]; }, n, m, { su: 1, sv: 1, both }); };
export const ball = (o, x, y, z, r, n = 20) => (n = LOD < 1 && r < 0.11 ? 4 : cut(n, 6), surf(o, (u, v) => { const a = -u * Math.PI * 2, b = (v - 0.5) * Math.PI; return [x + Math.cos(a) * Math.cos(b) * r, y + Math.sin(b) * r, z + Math.sin(a) * Math.cos(b) * r]; }, n, Math.round(n / 2)));
/** أسطوانة بين نقطتين (بلا غطاءين). */
export const tube = (o, a, b, r, n = 12, m = 1) => { n = LOD < 1 && r < 0.03 ? 3 : cut(n, 5); const d = b.map((k, i) => k - a[i]), l = Math.hypot(...d), t = d.map(k => k / l), h = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = [t[1] * h[2] - t[2] * h[1], t[2] * h[0] - t[0] * h[2], t[0] * h[1] - t[1] * h[0]], ul = Math.hypot(...u), U = u.map(k => k / ul), V = [t[1] * U[2] - t[2] * U[1], t[2] * U[0] - t[0] * U[2], t[0] * U[1] - t[1] * U[0]]; return surf(o, (p, q) => { const g = p * Math.PI * 2, c = Math.cos(g) * r, s = Math.sin(g) * r; return a.map((k, i) => k + d[i] * q + U[i] * c + V[i] * s); }, n, m, { su: 1, sv: l }); };
/** قرص يواجه المحور ax. */
export const disc = (o, x, y, z, r, ax = 1, s = 1, n = 24) => (n = cut(n, r < 0.4 ? 7 : 10), surf(o, (u, v) => { const a = u * Math.PI * 2, c = Math.cos(a) * r * v, d = Math.sin(a) * r * v; return ax === 1 ? [x + c, y, z + d] : ax === 0 ? [x, y + c, z + d] : [x + c, y + d, z]; }, n, 2, { flip: ax === 2 ? s > 0 ? false : true : s > 0 }));
/** إطارا الضلفتين في كل نافذة، ومقبض بينهما. لا يدخلان في الضوء المحسوب، فلا يغيّران عدد نقاطه. */
export function sashes(add, SASH) {
  for (const [id, { leaves, y: [b, d], wz, z, mat }] of Object.entries(SASH)) leaves.forEach(([a, c, h]) => { const o = { z, bare: mat === 'pvc' ? 17000 : 11000, shade: false, dyn: id + (h > 0 ? 'R' : 'L'), at: [h > 0 ? c : a, 0, wz - 0.1] }, t = 0.045, q = wz - 0.115, r = wz - 0.075;
    add(mat, g => { for (const [e, f, k, i] of [[a, b, a + t, d], [c - t, b, c, d], [a + t, b, c - t, b + t], [a + t, d - t, c - t, d]]) box(g, e, f, q, k, i, r, 3); }, o); if (h > 0) add('steel', g => { const y = (b + d) / 2; box(g, a + 0.012, y - 0.03, r, a + 0.034, y + 0.03, r + 0.012, 3); box(g, a + 0.014, y - 0.09, r + 0.012, a + 0.032, y + 0.012, r + 0.026, 3); }, o); });
}
