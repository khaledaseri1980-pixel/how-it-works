// أثاث المشاهد الواقعية: أجهزة جاهزة من مختبر المجسمات، وطاولة وجدار وشخص.
import { BUILD } from '../lab/models3d/index.js';
import { T, ball, box, cyl, m, many, mat, one } from '../lab/models3d/kit.js';
import { fade, flow, glow, put, run } from './real-scenes.js';

export const WOOD = 0xc89b66, WALL = 0xe9dfcc;
/** جهاز جاهز: أكبر أبعاده size، وقاعدته عند p. */
export function prop(id, size, p = [0, 0, 0], ry = 0) {
  const d = BUILD[id](), g = new T.Group(), inner = new T.Group(), parts = {}; g.add(inner);
  for (const q of d.parts) { const h = new T.Group(); h.add(...q.pieces); parts[q.key] = h; inner.add(h); }
  const b = new T.Box3().setFromObject(inner), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), k = size / Math.max(s.x, s.y, s.z);
  inner.scale.setScalar(k); inner.position.set(-c.x * k, -b.min.y * k, -c.z * k); put(g, p, [0, ry, 0]);
  g.userData.prop = id; return Object.assign(g, { parts, turn: a => (d.spin || []).forEach(x => { parts[x].rotation[d.axis || 'x'] += a; }), h: s.y * k });
}
export const desk = (w = 8, d = 5) => one(box(w, 0.2, d, mat(WOOD), [0, -0.1, 0]), ...many(3, i => box(w, 0.012, 0.02, 'brown', [0, 0, (i - 1) * d / 4])));
export const ground = (w, d, c = 0xb98f62, y = 0) => box(w, 0.16, d, mat(c), [0, y - 0.08, 0]);
export const wallAt = (w, h, z, y = 0, x = 0) => box(w, h, 0.12, mat(WALL), [x, y + h / 2, z]);
/** لمبة بيان صغيرة تضيء. */
export function pilot(c, p, r = 0.16) { const o = ball(r, mat(c), p); o.on = k => glow(o.material, k ? 1.3 : 0, c); return o; }
/** سهم أو شريط يدل على مقدار. */
export function bar(c, p, w = 0.5) { const o = box(w, 1, w, mat(c), [0, 0.5, 0]), g = one(o); g.position.set(...p); g.to = h => { g.scale.y = Math.max(0.02, h); }; return g; }
export function person(p, reach = [1.5, 3.2, 0]) {
  const skin = mat(0xc98f68), sh = [0.42, 3.3, 0], body = one(ball(0.42, skin, [0, 4.25, 0]), cyl(0.16, 0.3, skin, [0, 3.8, 0]), cyl(0.5, 1.6, 'blue', [0, 2.9, 0], 'y', 0.42), cyl(0.19, 2, 'ink', [-0.24, 1.15, 0]), cyl(0.19, 2, 'ink', [0.24, 1.15, 0]), box(0.32, 0.16, 0.6, 'black', [-0.24, 0.08, 0.1]), box(0.32, 0.16, 0.6, 'black', [0.24, 0.08, 0.1]), run([[-0.45, 3.45, 0], [-0.75, 2.6, 0], [-0.7, 1.9, 0.15]], 0.13, skin), run([sh, reach], 0.13, skin), ball(0.17, skin, reach));
  body.position.set(...p); return body;
}
/** مسار متكرر من السرعة: dots.live يحدد هل تظهر وتتحرك. */
export function dots(pts, n = 24, r = 0.08, c) { const f = flow(pts, n, r, c); f.live = 1; f.visible = true; f.go = k => { f.live = k; f.visible = k !== 0; }; f.run = dt => { if (f.live) f.step(dt * 0.07 * f.live); }; return f; }
/** يجمع القطع في مشهد بقيم افتراضية. */
export const make3 = (items, o) => { const g = new T.Group(); g.add(...items.flat(2).filter(Boolean)); return { g, view: [0.35, 0.28], c: [0, 1, 0], R: 4, tick: () => false, set() {}, ...o }; };
export const onOff = (label, off, on, key = 'on') => [key, label, [['', off], ['1', on]]];
export { T, ball, box, cyl, fade, glow, m, many, mat, one, put, run };
