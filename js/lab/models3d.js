// مجسمات إجرائية. كل دالة ترجع {key: [Group, اتجاه التفكيك]}. المحور الطولي للمحرك هو X.
import * as T from '../../vendor/three.module.min.js';

const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, metalness: 0.35, roughness: 0.5, side: T.DoubleSide, ...o, metalness: Math.min(0.18, o.metalness ?? 0.1) });
const STEEL = () => mat(0xaeb9c8, { metalness: 0.7, roughness: 0.38 }), COPPER = () => mat(0xc9743a, { metalness: 0.6, roughness: 0.35 }), NAVY = () => mat(0x1d4480), GOLD = () => mat(0xf0c050, { metalness: 0.8, roughness: 0.25 });
const group = (...m) => { const g = new T.Group(); if (m.length) g.add(...m); return g; };
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); return o; };
const cylX = (r, l, m, x = 0, y = 0, z = 0) => { const o = mesh(new T.CylinderGeometry(r, r, l, 48), m, x, y, z); o.rotation.z = Math.PI / 2; return o; };
const cylY = (r, l, m, x = 0, y = 0, z = 0) => mesh(new T.CylinderGeometry(r, r, l, 48), m, x, y, z);
const box = (w, h, d, m, x = 0, y = 0, z = 0) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
/** أنبوب على محور X، ويمكن قصّ قطاع منه: a0 بداية القوس وa طوله. */
function tube(ro, ri, l, m, x = 0, a0 = 0, a = Math.PI * 2) {
  const s = new T.Shape(); s.absarc(0, 0, ro, a0, a0 + a, false);
  if (a >= Math.PI * 2 - 1e-6) { const h = new T.Path(); h.absarc(0, 0, ri, 0, Math.PI * 2, true); s.holes.push(h); } else { s.absarc(0, 0, ri, a0 + a, a0, true); s.closePath(); }
  const g = new T.ExtrudeGeometry(s, { depth: l, bevelEnabled: false, curveSegments: 48 }); g.translate(0, 0, -l / 2); g.rotateY(Math.PI / 2);
  return mesh(g, m, x);
}
const spring = (pts, r, m) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), Math.max(24, pts.length * 4), r, 10), m);

function motor() {
  const n = NAVY(), a0 = Math.PI, arc = Math.PI * 1.5;   // ربع مقصوص من الهيكل
  const frame = group(tube(2.05, 1.9, 4.2, n, 0, a0, arc), box(3, 0.18, 0.7, n, 0, -2.45, 1.3), box(3, 0.18, 0.7, n, 0, -2.45, -1.3), box(2.8, 0.5, 0.2, n, 0, -2.2, 1.15), box(2.8, 0.5, 0.2, n, 0, -2.2, -1.15), box(1.5, 0.55, 1.1, n, 0, 1.55, -1.75));
  for (let i = 0; i < 30; i++) { const t = a0 + arc * (i + 0.5) / 30, f = box(4.1, 0.26, 0.06, n); f.position.set(0, 2.14 * Math.sin(t), -2.14 * Math.cos(t)); f.rotation.x = -(Math.PI - t) - Math.PI / 2; frame.add(f); }
  const st = STEEL(), stator = group(tube(1.88, 1.3, 3, st));
  for (let i = -7; i <= 7; i++) stator.add(tube(1.885, 1.86, 0.02, mat(0x6b7a90), i * 0.2));
  const coils = group();
  [0xd9483b, 0xe0a020, 0x3a78d0].forEach((c, k) => { for (const x of [-1.72, 1.72]) for (const h of [0, Math.PI]) { const m = mesh(new T.TorusGeometry(1.55, 0.17, 14, 20, Math.PI / 3 - 0.06), mat(c, { roughness: 0.4 }), x); m.rotation.set(0, Math.PI / 2, 0); m.rotateZ(k * Math.PI / 3 + h); coils.add(m); } });
  const al = mat(0xd5dbe4, { metalness: 0.6 }), rotor = group(cylX(1.2, 3, mat(0x8593a8, { metalness: 0.6 })), tube(1.18, 0.7, 0.18, al, 1.59), tube(1.18, 0.7, 0.18, al, -1.59));
  for (let i = 0; i < 20; i++) { const t = i / 20 * 2 * Math.PI, b = box(3.02, 0.1, 0.06, al); b.position.set(0, 1.2 * Math.sin(t), 1.2 * Math.cos(t)); b.rotation.set(-t, 0, 0.06); rotor.add(b); }
  const shaft = group(cylX(0.34, 7.2, STEEL(), 0.5), box(0.9, 0.12, 0.16, mat(0x55657d), 3.6, 0.36));
  const bearings = group();
  for (const x of [-2.15, 2.15]) { bearings.add(tube(0.78, 0.66, 0.32, STEEL(), x), tube(0.47, 0.35, 0.32, STEEL(), x)); for (let i = 0; i < 9; i++) { const t = i / 9 * 2 * Math.PI; bearings.add(mesh(new T.SphereGeometry(0.1, 16, 12), GOLD(), x, 0.565 * Math.sin(t), 0.565 * Math.cos(t))); } }
  const right = group(tube(2.05, 0.8, 0.2, n, 2.25)), left = group(tube(2.05, 0.8, 0.2, n, -2.25)), caps = group(right, left);
  const fan = group(cylX(0.5, 0.3, mat(0xf57c14), -2.9));
  for (let i = 0; i < 7; i++) { const t = i / 7 * 2 * Math.PI, b = box(0.4, 1.1, 0.07, mat(0xf57c14)); b.position.set(-2.9, 1 * Math.sin(t), 1 * Math.cos(t)); b.rotation.x = Math.PI / 2 - t; fan.add(b); }
  return { parts: { frame: [frame, [0, 0, 0]], stator: [stator, [0, 4.3, 0]], coils: [coils, [0, 4.3, 0]], rotor: [rotor, [4.6, 0, 0]], shaft: [shaft, [4.6, 0, 0]], bearings: [bearings, [0, 0, 0], [[0, 9, -3.1], [10, 99, 6.4]]], caps: [caps, [0, 0, 0], [[0, 0, 7.4], [1, 1, -2.4]]], fan: [fan, [-4.4, 0, 0]] }, spin: ['rotor', 'shaft', 'fan'], view: [5.5, 4, 8] };
}
function relay() {
  const base = group(box(5.4, 0.35, 3, mat(0x22344f)));
  for (const [x, z] of [[-1.7, 1], [-1.7, -1], [1.7, 1], [1.7, 0], [1.7, -1]]) base.add(box(0.12, 0.9, 0.32, STEEL(), x, -0.6, z));
  const cu = COPPER(), coil = group(cylY(1.02, 0.12, mat(0xf2efe6), -0.7, 0.4), cylY(1.02, 0.12, mat(0xf2efe6), -0.7, 2.6), cylY(0.86, 2.1, cu, -0.7, 1.5));
  for (let i = 0; i < 17; i++) { const t = mesh(new T.TorusGeometry(0.87, 0.06, 8, 40), cu, -0.7, 0.54 + i * 0.12); t.rotation.x = Math.PI / 2; coil.add(t); }
  const core = group(cylY(0.32, 2.7, STEEL(), -0.7, 1.45), cylY(0.5, 0.1, STEEL(), -0.7, 2.84));
  const yoke = group(box(0.16, 2.95, 1.6, STEEL(), -2, 1.68), box(1.9, 0.14, 1.6, STEEL(), -1.1, 0.25));
  const arm = group(box(2.9, 0.12, 1.4, STEEL(), -0.55, 3.06), box(1.7, 0.05, 0.4, COPPER(), 1.5, 3.02)); arm.children.forEach(m => m.geometry.translate(0, 0, 0));
  const contacts = group(cylY(0.17, 0.12, GOLD(), 2.2, 3.08), cylY(0.17, 0.1, GOLD(), 2.2, 3.42), box(0.9, 0.05, 0.4, COPPER(), 2.45, 3.5), box(0.06, 3.3, 0.4, COPPER(), 2.88, 1.85), cylY(0.17, 0.1, GOLD(), 2.2, 2.62), box(0.55, 0.05, 0.4, COPPER(), 2.3, 2.54), box(0.06, 2.4, 0.4, COPPER(), 2.55, 1.36));
  const cover = group(box(5.3, 3.9, 2.9, mat(0xbcd8f5, { transparent: true, opacity: 0.2, depthWrite: false, metalness: 0 }), 0, 2.13));
  return { parts: { base: [base, [0, -1.6, 0]], coil: [coil, [0, 0, 3]], core: [core, [0, 0, -0.01], null, [0, 3.2, 3]], yoke: [yoke, [-2.6, 0, 0]], armature: [arm, [0, 2.3, 0]], contacts: [contacts, [2.4, 0, 0]], cover: [cover, [0, 6, 0]] }, view: [5, 4, 9] };
}
function capacitor() {
  const cut = [Math.PI * 0.25, Math.PI * 1.5], shell = (r, h, m, open) => mesh(new T.CylinderGeometry(r, r, h, 56, 1, open, cut[0], cut[1]), m);
  const can = group(shell(1.5, 4.6, mat(0xd6dce5, { metalness: 0.8, roughness: 0.3 }), true)); const top = mesh(new T.CylinderGeometry(1.5, 1.5, 0.08, 56), mat(0xd6dce5, { metalness: 0.8, roughness: 0.3 }), 0, 2.32); can.add(top, box(2, 0.03, 0.07, mat(0x6b7a90), 0, 2.37), box(0.07, 0.03, 2, mat(0x6b7a90), 0, 2.37));
  const sleeve = group(shell(1.56, 4.3, NAVY(), true)); const strip = mesh(new T.CylinderGeometry(1.575, 1.575, 4.3, 12, 1, true, Math.PI * 0.95, 0.5), mat(0xe8edf5)); sleeve.add(strip);
  // لفائف حلزونية متداخلة
  const roll = (r0, h, m) => { const p = []; for (let i = 0; i <= 260; i++) { const t = i / 260 * Math.PI * 9, r = r0 + t * 0.034; p.push([r * Math.cos(t), r * Math.sin(t)]); } const g = new T.BufferGeometry(), v = [], idx = []; p.forEach(([x, z], i) => { v.push(x, -h / 2, z, x, h / 2, z); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } }); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals(); return group(mesh(g, m)); };
  const leads = group(cylY(0.07, 2.2, STEEL(), 0.55, -3.5), cylY(0.07, 1.7, STEEL(), -0.55, -3.25));
  return { parts: { sleeve: [sleeve, [0, 0, -3.4], null, [-4.6, 0, 0]], can: [can, [0, 4.4, 0]], anode: [roll(0.3, 3.6, mat(0xf0a13c, { metalness: 0.6 })), [0, 0.4, 0]], paper: [roll(0.334, 3.9, mat(0xf5ecd2, { metalness: 0, roughness: 0.9 })), [3.4, 0.4, 0]], cathode: [roll(0.368, 3.6, mat(0x93a1b5, { metalness: 0.7 })), [6.6, 0.4, 0]], seal: [group(cylY(1.42, 0.5, mat(0x20262f, { roughness: 0.9, metalness: 0 }), 0, -2.15)), [0, -1.4, 0]], leads: [leads, [0, -2.6, 0]] }, view: [5, 3.5, 8] };
}
function led() {
  const clear = mat(0xff5a3c, { transparent: true, opacity: 0.32, depthWrite: false, metalness: 0, roughness: 0.15 });
  const lens = group(cylY(1.5, 2.2, clear, 0, 0.9), mesh(new T.SphereGeometry(1.5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), clear, 0, 2), cylY(1.75, 0.3, clear, 0, -0.3));
  const cup = group(mesh(new T.CylinderGeometry(0.62, 0.34, 0.5, 40, 1, true), STEEL(), 0.35, 1.5), cylY(0.34, 0.06, STEEL(), 0.35, 1.27));
  const chip = group(box(0.34, 0.2, 0.34, new T.MeshStandardMaterial({ color: 0xffd23c, emissive: 0xff5a1c, emissiveIntensity: 0.9 }), 0.35, 1.4));
  return { parts: { lens: [lens, [0, 3.6, 0]], wire: [group(spring([[-0.62, 1.72, 0], [-0.4, 2.2, 0], [0, 2.15, 0], [0.35, 1.5, 0]], 0.025, GOLD())), [0, 2.1, 0]], chip: [chip, [0, 1.3, 0]], cup: [cup, [0.8, 0.3, 0]], anode: [group(box(0.16, 6, 0.16, STEEL(), -0.62, -1.4), box(0.5, 0.5, 0.16, STEEL(), -0.66, 1.4)), [-1.4, 0, 0]], cathode: [group(box(0.16, 5, 0.16, STEEL(), 0.45, -1.25), box(0.7, 0.4, 0.16, STEEL(), 0.4, 1.02)), [0.8, 0, 0]] }, view: [3.5, 2.5, 8] };
}
export const BUILD = { motor, relay, capacitor, led };
export { T };
