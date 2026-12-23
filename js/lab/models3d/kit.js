// أدوات بناء المجسمات. النموذج قائمة أجزاء، والجزء قائمة قطع. القطعة هي ما تمسكه بيدك: برغي، رقاقة، كرة…
import * as T from '../../../vendor/three.module.min.js';
export { T };
export const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, metalness: 0.08, roughness: 0.5, side: T.DoubleSide, ...o });
const C = { steel: [0xaeb9c8, 0.16, 0.38], dark: [0x55657d], iron: [0x8593a8, 0.14], copper: [0xc9743a, 0.15, 0.36], gold: [0xf0c050, 0.18, 0.28], navy: [0x1d4480], black: [0x2a313c], grey: [0xc9d2de], white: [0xf2efe6], orange: [0xf57c14], red: [0xd9483b], yellow: [0xe0a020], blue: [0x3a78d0], green: [0x2f8f5b], pcb: [0x1f6b4a], cream: [0xf5ecd2], alu: [0xd5dbe4, 0.16, 0.4], rubber: [0x20262f, 0, 0.9], brown: [0x8a5a34], lead: [0x6b7a90], ink: [0x10233f] };
/** مادة جديدة في كل مرة، لأن الإبراز يغيّر شفافية كل قطعة وحدها. */
export const m = n => mat(C[n][0], { metalness: C[n][1] ?? 0.05, roughness: C[n][2] ?? 0.55 });
export const glass = (c = 0xbcd8f5, o = 0.22) => mat(c, { transparent: true, opacity: o, depthWrite: false, metalness: 0, roughness: 0.15 });
const at = (geo, mt, p = [0, 0, 0], ax = 'y') => { const o = new T.Mesh(geo, typeof mt === 'string' ? m(mt) : mt); o.position.set(...p); if (ax === 'x') o.rotation.z = -Math.PI / 2; if (ax === 'z') o.rotation.x = Math.PI / 2; return o; };
export const box = (w, h, d, mt, p) => at(new T.BoxGeometry(w, h, d), mt, p);
export const cyl = (r, l, mt, p, ax, r2 = r) => at(new T.CylinderGeometry(r, r2, l, 40), mt, p, ax);
export const ball = (r, mt, p) => at(new T.SphereGeometry(r, 24, 16), mt, p);
export const torus = (r, t, mt, p, ax, arc = Math.PI * 2) => { const g = new T.TorusGeometry(r, t, 12, 44, arc); g.rotateX(Math.PI / 2); return at(g, mt, p, ax); };
/** أنبوب على محوره، ويمكن قص قطاع منه: a0 بداية القوس وa طوله. */
export function tube(ro, ri, l, mt, p, ax, a0 = 0, a = Math.PI * 2) {
  const s = new T.Shape(); s.absarc(0, 0, ro, a0, a0 + a, false);
  if (a > 6.28) { const h = new T.Path(); h.absarc(0, 0, ri, 0, Math.PI * 2, true); s.holes.push(h); } else { s.absarc(0, 0, ri, a0 + a, a0, true); s.closePath(); }
  const g = new T.ExtrudeGeometry(s, { depth: l, bevelEnabled: false, curveSegments: 36 }); g.translate(0, 0, -l / 2); g.rotateX(-Math.PI / 2);
  return at(g, mt, p, ax);
}
/** شكل مسطح من نقاط [س، ص] بسماكة d على محور Z، وholes دوائر [س، ص، نق] أو مستطيلات [س، ص، عرض، ارتفاع]. */
export function flat(pts, d, mt, p, holes = []) {
  const s = new T.Shape(pts.map(q => new T.Vector2(...q))); for (const [x, y, r, k] of holes) { const h = new T.Path(); if (k) { const a = r / 2, b = k / 2; h.moveTo(x - a, y - b); h.lineTo(x - a, y + b); h.lineTo(x + a, y + b); h.lineTo(x + a, y - b); h.closePath(); } else h.absarc(x, y, r, 0, Math.PI * 2, true); s.holes.push(h); }
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 20 }); g.translate(0, 0, -d / 2); return at(g, mt, p);
}
export const wire = (pts, r, mt) => at(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), Math.max(24, pts.length * 5), r, 8), mt);
/** سلك ملفوف: n لفة بنصف قطر r على طول l. */
export const helix = (r, l, n, w, mt, p = [0, 0, 0], ax = 'y') => { const k = Math.max(24, Math.round(n * 14)), a = []; for (let i = 0; i <= k; i++) { const t = i / k * n * 2 * Math.PI; a.push(new T.Vector3(r * Math.cos(t), (i / k - 0.5) * l, r * Math.sin(t))); } return at(new T.TubeGeometry(new T.CatmullRomCurve3(a), k, w, 7), mt, p, ax); };
/** قطعة واحدة مكوّنة من عدة أشكال ملتحمة. */
export const one = (...a) => { const g = new T.Group(); g.add(...a); return g; };
/** اتجاه خروج القطعة عند التفكيك: r l يمين يسار، u d أعلى أسفل، f b أمام خلف. */
export const to = (d, o) => { o.userData.dir = d; return o; };
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i, n));
/** برغي رأسه في الجهة d، وفيها يخرج. */
export function screw(d, p, l = 0.5, r = 0.09) {
  const ax = { r: 'x', l: 'x', u: 'y', d: 'y', f: 'z', b: 'z' }[d], s = 'ruf'.includes(d) ? 1 : -1, i = { x: 0, y: 1, z: 2 }[ax], q = k => p.map((v, j) => j === i ? v + s * k : v);
  const slot = [0.03, 0.03, 0.03]; slot[(i + 1) % 3] = r * 2.6; slot[i] = r * 0.5;
  return to(d, one(cyl(r, l, 'steel', q(-l / 2), ax), cyl(r * 2, r * 1.1, 'dark', q(r * 0.5), ax), box(...slot, 'ink', q(r * 1))));
}
export const nut = (d, p, r = 0.17, h = 0.12) => { const ax = { r: 'x', l: 'x', u: 'y', d: 'y', f: 'z', b: 'z' }[d]; return to(d, at(new T.CylinderGeometry(r, r, h, 6), 'steel', p, ax)); };
/** محمل كريات مفكك: حلقة خارجية وداخلية وقفص وكريات. */
export function bearing(d, p, ro, ri, w, n = 9) {
  const ax = 'rl'.includes(d) ? 'x' : 'ud'.includes(d) ? 'y' : 'z', mid = (ro + ri) / 2, br = (ro - ri) * 0.22;
  const ring = many(n, i => { const t = i / n * 2 * Math.PI, a = mid * Math.cos(t), b = mid * Math.sin(t); return ball(br, 'gold', ax === 'x' ? [p[0], p[1] + a, p[2] + b] : ax === 'y' ? [p[0] + a, p[1], p[2] + b] : [p[0] + a, p[1] + b, p[2]]); });
  return [to(d, tube(ro, mid + br * 0.6, w, 'steel', p, ax)), to(d, one(...ring)), to(d, tube(mid + br * 0.35, mid - br * 0.35, w * 0.35, 'brown', p, ax)), to(d, tube(mid - br * 0.6, ri, w, 'steel', p, ax))];
}
export const part = (key, dir, ...pieces) => ({ key, dir, pieces: pieces.flat(3) });

const DIR = { r: ['x', 1], l: ['x', -1], u: ['y', 1], d: ['y', -1], f: ['z', 1], b: ['z', -1] };
const OPP = { r: 'l', l: 'r', u: 'd', d: 'u', f: 'b', b: 'f' };
/** يحسب موضع كل قطعة مرتين: s1 الأجزاء مفصولة وكل جزء متماسك (وما كان على جهتين يخرج من جهتيه)، وs2 كل قطعة وحدها. لا تتداخل قطعتان في s2. */
export function layout(parts) {
  const all = new T.Box3(), v = new T.Vector3();
  for (const p of parts) { p.box = new T.Box3(); for (const o of p.pieces) { o.updateMatrixWorld(true); o.userData.box = new T.Box3().setFromObject(o); p.box.union(o.userData.box); } all.union(p.box); }
  const gap = all.getSize(v).length() * 0.022;
  const push = (box, dir, start, placed) => {
    const off = start.clone(); if (!dir) return off; const [a, s] = DIR[dir];
    for (let n = 0; n < 400; n++) {
      const b = box.clone().translate(off), hit = placed.find(q => ['x', 'y', 'z'].every(k => b.min[k] < q.max[k] + gap * 0.5 && b.max[k] > q.min[k] - gap * 0.5));
      if (!hit) break; off[a] += s > 0 ? hit.max[a] + gap - b.min[a] : hit.min[a] - gap - b.max[a];
    }
    return off;
  };
  const p1 = [], p2 = [];
  parts.forEach((p, i) => {
    const back = p.dir && OPP[p.dir], side = [p.pieces.filter(o => !back || o.userData.dir !== back), p.pieces.filter(o => back && o.userData.dir === back)];
    side.forEach((list, n) => {
      if (!list.length) return; const b = new T.Box3(); list.forEach(o => b.union(o.userData.box));
      const s1 = push(b, n ? back : p.dir || (i ? 'u' : null), new T.Vector3(), p1); p1.push(b.translate(s1)); list.forEach(o => { o.userData.s1 = s1; });
    });
  });
  parts.forEach((p, i) => p.pieces.forEach((o, k) => { const d = o.userData.dir || p.dir || (i || k ? 'u' : null); o.userData.home = o.position.clone(); o.userData.s2 = push(o.userData.box, d, o.userData.s1, p2); p2.push(o.userData.box.clone().translate(o.userData.s2)); }));
  return parts;
}
