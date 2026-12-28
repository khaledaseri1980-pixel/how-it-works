// نوافذ «كهربائي الحي»: زجاجها، وضلفتها من خارج البيت، ومسار القفز منها. أماكنها SASH في flat.js وsalon.js.
import { T } from './look.js';
import { GATES, UP } from './gate.js';
import * as FLAT from './home.js';
import * as SALON from './salon.js';
/** يدير الضلفتين معًا إلى الخارج. */
export const swing = (dyn, id, k) => { dyn[id + 'R'].rotation.y = -1.75 * k; dyn[id + 'L'].rotation.y = 1.75 * k; };
const HOMES = { home: FLAT, layla: SALON };
/** كل النوافذ التي يُقفز منها: مكانها من الخارج على جدار البيت الخلفي. */
export const OUTER = Object.entries(HOMES).flatMap(([house, F]) => Object.entries(F.SASH).filter(([, o]) => o.jump).map(([id, o]) => ({ id, house, o, dx: GATES[house].b[0] - GATES[house].a[0], back: F.BACK })));
const glass = () => new T.MeshBasicMaterial({ color: 0xdcebf2, transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide });
/** زجاج النوافذ من الداخل: لوح مع الضلفة، ولوح لكل فتحة ثابتة. */
export function glaze(W, { SASH, WINS }) {
  const m = glass(), pane = (a, b, c, d, z, to) => { const o = new T.Mesh(new T.PlaneGeometry(c - a, d - b), m); o.position.set((a + c) / 2, (b + d) / 2, z); to.add(o); };
  for (const [id, { leaves, y: [b, d], wz }] of Object.entries(SASH)) {
    const to = W.dyn[id + 'R'].parent, w = WINS.find(q => q && q.z === wz && q.w[0] < leaves[1][0] && q.w[2] > leaves[0][1]).w, a = leaves[1][0], c = leaves[0][1];
    for (const [p, q, h] of leaves) { const e = h > 0 ? q : p; pane(p - e + 0.04, b + 0.04, q - e - 0.04, d - 0.04, 0.005, W.dyn[id + (h > 0 ? 'R' : 'L')]); }
    if (a - w[0] > 0.2) pane(w[0], w[1], a, w[3], wz - 0.1, to); if (w[2] - c > 0.2) pane(c, w[1], w[2], w[3], wz - 0.1, to); if (w[3] - d > 0.2) pane(a, d, c, w[3], wz - 0.1, to);
  }
  return () => m.dispose();
}
/** النوافذ كما تُرى من الحديقة الخلفية. */
export function outside(S) {
  const frame = new T.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.6 }), wood = new T.MeshStandardMaterial({ color: 0x5a3d2a, roughness: 0.6 }), dark = new T.MeshBasicMaterial({ color: 0x5e5042 }), pane = new T.MeshStandardMaterial({ color: 0x38454e, roughness: 0.06, metalness: 0.35, envMapIntensity: 1.35, side: T.DoubleSide }), all = {}, made = [frame, wood, dark, pane];
  for (const { id, house, o, dx, back } of OUTER) {
    const L = o.leaves.map(([p, q, h]) => [p + dx, q + dx, h]), a = L[1][0], c = L[0][1], n0 = L[1][1], n1 = L[0][0], [b, d] = o.y.map(y => y + UP), W = HOMES[house].WIN, [e, f, g, h] = [W[0] + dx, W[1] + UP, W[2] + dx, W[3] + UP], m = house === 'home' ? frame : wood, root = new T.Group();
    const box = (x0, y0, z0, x1, y1, z1, mat, to = root) => { const q = new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat); q.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); q.castShadow = q.receiveShadow = true; to.add(q); return q; };
    box(e, f, back - 0.012, g, h, back - 0.004, dark); for (const [x0, y0, x1, y1] of [[e - 0.07, f - 0.05, a, h + 0.07], [c, f - 0.05, g + 0.07, h + 0.07], [a, h - 0.02, c, h + 0.07], [a, f - 0.05, c, b], ...(n1 - n0 > 0.05 ? [[n0, b, n1, d]] : [])]) box(x0, y0, back - 0.06, x1, y1, back - 0.012, m);
    if (h - d > 0.2) box(a, d, back - 0.06, c, d + 0.05, back - 0.012, m); box(e - 0.12, f - 0.1, back - 0.16, g + 0.12, f - 0.04, back, frame);
    const fixed = (x0, y0, x1, y1) => { if (x1 - x0 > 0.2 && y1 - y0 > 0.2) box(x0, y0, back - 0.066, x1, y1, back - 0.061, pane); }; fixed(e + 0.05, f + 0.05, a - 0.06, h - 0.05); fixed(c + 0.06, f + 0.05, g - 0.05, h - 0.05); fixed(a, d + 0.07, c, h - 0.05);
    for (const [p, q, side] of L) { const leaf = new T.Group(), w = q - p, u = side > 0 ? -w : 0, v = u + w; leaf.position.set(side > 0 ? q : p, 0, back - 0.07); root.add(leaf); all[id + (side > 0 ? 'R' : 'L')] = leaf; for (const [x0, y0, x1, y1] of [[u, b, u + 0.045, d], [v - 0.045, b, v, d], [u, b, v, b + 0.045], [u, d - 0.045, v, d]]) box(x0, y0, -0.02, x1, y1, 0.02, m, leaf); box(u + 0.04, b + 0.04, -0.004, v - 0.04, d - 0.04, 0.004, pane, leaf); } S.add(root);
  }
  return { turn(id, k) { if (all[id + 'R']) swing(all, id, k); }, dispose() { made.forEach(m => m.dispose()); } };
}
const mix = (P, t) => { let i = 1; while (i < P.length - 1 && P[i][0] < t) i++; const [a, ...p] = P[i - 1], [b, ...q] = P[i], k = Math.min(1, Math.max(0, (t - a) / (b - a))), e = k * k * (3 - 2 * k); return p.map((v, j) => v + (q[j] - v) * e); };
/** مسار العين في القفزة، في نصفين: قبل عبور الجدار وبعده. from موضع العين الآن. يرجع [النصف الأول، والثاني، والوقوف بعده]. */
export function leap(w, from, out) {
  const { o, dx, back } = w, cx = (o.x[0] + o.x[1]) / 2, sill = o.y[0], X = cx + dx;
  if (out) return [t => mix([[0, ...from], [0.45, cx, 1.42, 0.36], [0.85, cx, sill + 0.72, -0.02], [1, cx, sill + 0.7, -0.2]], t), t => mix([[0, X, sill + 0.7 + UP, back - 0.2], [0.42, X, 1.3, back - 0.85], [1, X, 1.75, back - 1]], t), [X, back - 1]];
  return [t => mix([[0, ...from], [0.45, X, 1.6, back - 0.4], [0.85, X, sill + 0.72 + UP, back - 0.05], [1, X, sill + 0.7 + UP, back]], t), t => mix([[0, cx, sill + 0.7, 0], [0.5, cx, 1.28, 0.42], [1, cx, 1.62, 0.52]], t), [cx, 0.52]];
}
