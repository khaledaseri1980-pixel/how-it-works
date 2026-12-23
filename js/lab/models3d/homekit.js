// قطع مشتركة بين مجسمات الأجهزة: هياكل، لوحات إلكترونية، محركات، مراوح، سخانات.
import { box, cyl, flat, helix, many, one, screw, T, to, torus, tube, wire } from './kit.js';
export * from './kit.js';
const TAU = Math.PI * 2;
export const v3 = (p, x, y, z) => [p[0] + x, p[1] + y, p[2] + z];
/** هيكل صندوقي مفتوح من الأمام. */
export const shell = (w, h, d, c, p = [0, 0, 0], t = 0.1) => one(box(w, h, t, c, v3(p, 0, 0, -d / 2)), ...[-1, 1].flatMap(s => [box(t, h, d, c, v3(p, s * w / 2, 0, 0)), box(w, t, d, c, v3(p, 0, s * h / 2, 0))]));
/** لوح أمامي بفتحات. */
export const pan = (w, h, c, p, holes = [], t = 0.12) => flat([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], t, c, p, holes);
export const four = (w, h) => [[w, h], [-w, h], [w, -h], [-w, -h]];
/** أربعة براغٍ في زوايا مستطيل على وجه Z. */
export const scr4 = (d, w, h, z, l = 0.5, r = 0.07, [x0, y0] = [0, 0]) => four(w, h).map(([x, y]) => screw(d, [x + x0, y + y0, z], l, r));
/** لوحة إلكترونية ثم عناصرها، وجهها في الاتجاه d (f أو u). */
export const board = (d, w, h, p, n = 3) => {
  const up = d === 'u', q = (a, b, c) => up ? v3(p, a, c, b) : v3(p, a, b, c), bx = (a, b, c, col, at) => up ? box(a, c, b, col, at) : box(a, b, c, col, at);
  return [to(d, bx(w, h, 0.08, 'pcb', p)), to(d, one(...many(n, i => bx(w * 0.16, h * 0.22, 0.14, 'black', q(-w * 0.32 + i * w * 0.64 / Math.max(1, n - 1), h * 0.2, 0.12))))), to(d, one(...many(2, i => cyl(Math.min(w, h) * 0.1, 0.4, i ? 'blue' : 'navy', q(-w * 0.25 + i * w * 0.3, -h * 0.22, 0.25), up ? 'y' : 'z')), bx(w * 0.18, h * 0.2, 0.3, 'white', q(w * 0.3, -h * 0.22, 0.2))))];
};
const axisP = (ax, p, k) => ax === 'x' ? v3(p, k, 0, 0) : ax === 'y' ? v3(p, 0, k, 0) : v3(p, 0, 0, k);
/** محرك كامل: ساكن، ملفات، دوّار، عمود. d جهة خروج الدوّار. */
export const motorSet = (d, p, r, l, ax, c = 'steel') => [
  to(d, tube(r, r * 0.62, l, c, p, ax)),
  to(d, one(...[-1, 1].map(s => torus(r * 0.78, r * 0.13, 'copper', axisP(ax, p, s * l * 0.58), ax)))),
  to(d, cyl(r * 0.55, l * 0.95, 'iron', p, ax)),
  to(d, cyl(r * 0.13, l * 2.1, 'dark', axisP(ax, p, l * 0.3), ax))];
/** مروحة محورية على Z. */
export const fanZ = (n, r, c, p, w = 0.6, tilt = 0.5) => one(cyl(r * 0.2, 0.4, c, p, 'z'), ...many(n, i => { const t = i / n * TAU, b = box(r * 0.82, r * w, 0.05, c, v3(p, r * 0.58 * Math.cos(t), r * 0.58 * Math.sin(t), 0)); b.rotation.set(tilt, 0, t, 'ZYX'); return b; }));
/** دولاب نفخ أسطواني بريش على محيطه. */
export const drumFan = (r, l, c, p, ax = 'x', n = 24) => one(...[-1, 1].map(s => cyl(r, 0.05, c, axisP(ax, p, s * l / 2), ax)), ...many(n, i => { const t = i / n * TAU, a = r * 0.92 * Math.cos(t), b = r * 0.92 * Math.sin(t); return ax === 'x' ? box(l, 0.05, 0.05, c, v3(p, 0, a, b)) : ax === 'z' ? box(0.06, 0.06, l, c, v3(p, a, b, 0)) : box(0.06, l, 0.06, c, v3(p, a, 0, b)); }));
/** سلك متعرج: n ثنية بعرض w وارتفاع h في مستوى XY. */
export const zig = (w, h, n, r, c, p) => { const a = []; for (let i = 0; i <= n; i++) { const y = -h / 2 + i / n * h, s = i % 2 ? 1 : -1; a.push(v3(p, -s * w / 2, y, 0), v3(p, s * w / 2, y, 0)); } return wire(a, r, c); };
/** ملف حلزوني مسطح في مستوى XZ. */
export const spiral = (r0, r1, n, w, c, p) => { const k = n * 14; return wire(many(k + 1, i => { const t = i / k, a = t * n * TAU, r = r0 + (r1 - r0) * t; return v3(p, r * Math.cos(a), 0, r * Math.sin(a)); }), w, c); };
/** مبادل حراري: زعانف وأنبوب متعرج، على وجه Z. */
export const exchanger = (d, w, h, p, n = 26, dp = 0.35) => [to(d, one(...many(n, i => box(0.02, h, dp, 'alu', v3(p, -w / 2 + i * w / (n - 1), 0, 0))))), to(d, zig(w + 0.25, h * 0.86, 6, 0.06, 'copper', p))];
/** ضاغط تبريد مغلق قائم. */
export const comp = (d, p, r = 0.7, h = 1.5) => [to(d, one(cyl(r, h * 0.7, 'black', p), torus(r * 0.97, 0.06, 'dark', p), cyl(r * 0.75, h * 0.25, 'black', v3(p, 0, h * 0.45, 0), 'y', r), box(r * 2.3, 0.08, r * 1.8, 'dark', v3(p, 0, -h * 0.42, 0)))), to(d, one(wire([v3(p, r * 0.4, h * 0.5, 0), v3(p, r * 0.5, h * 0.9, 0), v3(p, r * 1.3, h, 0)], 0.06, 'copper'))), to('f', box(r * 0.6, r * 0.6, 0.25, 'ink', v3(p, 0, 0, r + 0.12)))];
/** نابض. */
export const spring = (d, r, l, p, ax = 'y', n = 7) => to(d, helix(r, l, n, r * 0.16, 'steel', p, ax));
export const cord = (c, ...pts) => wire(pts, 0.09, c);
export { T, TAU };
