// الآلات: محوّل، محرك حثي، محرك مستمر، مولد، ضاغط، مضخة.
import { ball, bearing, box, cyl, flat, glass, helix, many, m, mat, nut, one, part, screw, T, to, torus, tube, wire } from './kit.js';
const ringX = (n, r, x, f, a0 = 0) => many(n, i => { const t = a0 + i / n * 2 * Math.PI; return f([x, r * Math.cos(t), r * Math.sin(t)], t, i); });
/** رقاقة دائرية بمجارٍ، محورها X. */
const lam = (ro, ri, n, slot, w, mt, x, inner) => {
  const pts = [], k = n * 4, R = inner ? ri : ro, cut = inner ? ri + slot : ro - slot;
  for (let i = 0; i < n; i++) for (const [q, r] of [[0, R], [0.5, R], [0.5, cut], [1, cut]]) { const t = (i + q) / n * 2 * Math.PI; pts.push([r * Math.cos(t), r * Math.sin(t)]); }
  const s = new T.Shape(); if (inner) { s.absarc(0, 0, ro, 0, Math.PI * 2, false); s.holes.push(new T.Path(pts.reverse().map(p => new T.Vector2(...p)))); } else { s.setFromPoints(pts.map(p => new T.Vector2(...p))); s.closePath(); const h = new T.Path(); h.absarc(0, 0, ri, 0, Math.PI * 2, true); s.holes.push(h); }
  const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 40 }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); const o = new T.Mesh(g, m(mt)); o.position.x = x; return o;
};
export function transformer() {
  const EI = [[-2.6, -2.2], [2.6, -2.2], [2.6, 1.4], [1.75, 1.4], [1.75, -1.35], [0.85, -1.35], [0.85, 1.4], [-0.85, 1.4], [-0.85, -1.35], [-1.75, -1.35], [-1.75, 1.4], [-2.6, 1.4]];
  const F = z => flat([[-2.8, -2.6], [2.8, -2.6], [2.8, 2.4], [-2.8, 2.4]], 0.1, 'steel', [0, 0, z], [[0, 0, 1.6], [-2.2, -1.8, 0.14], [2.2, -1.8, 0.14], [-2.2, 1.85, 0.14], [2.2, 1.85, 0.14]]);
  return { view: [5, 3, 9], parts: [
    part('bobbin', null, one(tube(1.12, 1.02, 2.5, 'white', [0, 0, 0]), box(3.1, 0.08, 3.2, 'white', [0, 1.27, 0]), box(3.1, 0.08, 3.2, 'white', [0, -1.27, 0]))),
    part('primary', 'u', to('u', helix(1.19, 2.3, 26, 0.04, 'copper', [0, 0, 0])), to('u', helix(1.28, 2.3, 26, 0.04, 'copper', [0, 0, 0]))),
    part('insulation', 'u', to('u', tube(1.36, 1.34, 2.4, 'yellow', [0, 0, 0]))),
    part('secondary', 'u', to('u', helix(1.47, 2.2, 10, 0.1, mat(0xe08a4a), [0, 0, 0])), to('u', tube(1.62, 1.6, 2.4, 'yellow', [0, 0, 0]))),
    part('ecore', 'd', many(7, i => to('d', flat(EI, 0.18, 'iron', [0, 0, -0.6 + i * 0.2])))),
    part('icore', 'r', many(7, i => to('r', box(5.2, 0.85, 0.18, 'iron', [0, 1.85, -0.6 + i * 0.2])))),
    part('frame', 'f', to('b', F(-1.75)), to('f', F(1.75))),
    part('bolts', 'f', [[-2.2, -1.8], [2.2, -1.8], [-2.2, 1.85], [2.2, 1.85]].flatMap(([x, y]) => [screw('f', [x, y, 1.85], 4, 0.11), nut('b', [x, y, -1.95], 0.24, 0.16)])),
    part('terminals', 'l', to('l', box(0.5, 0.5, 2.8, 'cream', [-3.2, 1.2, 0])), many(4, i => screw('l', [-3.45, 1.2, -1.05 + i * 0.7], 0.4, 0.1)), many(4, i => to('u', wire([[-1.4, 1.2, -0.6 + i * 0.4], [-2.2, 2.2, -0.9 + i * 0.6], [-3.1, 1.5, -1.05 + i * 0.7]], 0.05, i < 2 ? 'red' : 'blue')))) ] };
}
export function motor() {
  const a0 = Math.PI * 0.55, arc = Math.PI * 1.5, n = 'navy';
  const fins = many(24, i => { const t = a0 + arc * (i + 0.5) / 24, f = box(4, 0.28, 0.07, n); f.position.set(0, 2.16 * Math.cos(t), 2.16 * Math.sin(t)); f.rotation.x = t; return f; });
  const frame = one(tube(2.05, 1.92, 4.2, n, [0, 0, 0], 'x'), ...[1.3, -1.3].map(z => box(3, 0.7, 0.6, n, [0, -2.15, z])));
  frame.children[0].geometry.dispose(); const g = tube(2.05, 1.92, 4.2, n, [0, 0, 0], 'x', 0, arc); g.geometry.rotateY(-a0 + Math.PI / 2 * 0); frame.children[0] = g; g.parent = frame;
  const shield = x => one(tube(2.05, 0.8, 0.2, n, [x, 0, 0], 'x'), ...many(4, i => { const t = i * Math.PI / 2 + 0.78; return cyl(0.2, 0.22, n, [x, 2.05 * Math.cos(t), 2.05 * Math.sin(t)], 'x'); }));
  const bolts = (x, d) => many(4, i => { const t = i * Math.PI / 2 + 0.78; return screw(d, [x, 2.05 * Math.cos(t), 2.05 * Math.sin(t)], 0.7, 0.07); });
  return { view: [5.5, 4, 8], spin: ['rotor', 'bars', 'shaft', 'fan'], parts: [
    part('stator', null, many(8, i => to(i < 4 ? 'l' : 'r', lam(1.9, 1.28, 24, 0.3, 0.34, 'steel', -1.4 + i * 0.4, true))).sort((a, b) => Math.abs(a.position.x) - Math.abs(b.position.x))),
    part('coils', 'u', ['red', 'yellow', 'blue'].flatMap((c, k) => many(2, h => { const t = k * Math.PI / 3 + h * Math.PI, q = o => { o.rotation.set(0, 0, -Math.PI / 2); o.geometry.rotateY(-t); return o; };
      return to(['u', 'f', 'b'][k], one(q(torus(1.55, 0.14, c, [-1.78, 0, 0], 'y', 0.95)), q(torus(1.55, 0.14, c, [1.78, 0, 0], 'y', 0.95)), ...[0, 0.95].map(d => cyl(0.1, 3.5, c, [0, 1.55 * Math.sin(t + d + Math.PI / 2), 1.55 * Math.cos(t + d + Math.PI / 2)], 'x')))); }))),
    part('rotor', 'd', many(6, i => to('d', lam(1.2, 0.36, 20, 0.13, 0.46, 'iron', -1.25 + i * 0.5)))),
    part('bars', 'd', to('d', one(...ringX(20, 1.14, 0, p => cyl(0.055, 3.1, 'alu', p, 'x')))), to('d', one(tube(1.2, 0.75, 0.18, 'alu', [1.62, 0, 0], 'x'), ...ringX(6, 1, 1.85, (p, t) => box(0.3, 0.35, 0.06, 'alu', p)))), to('d', tube(1.2, 0.75, 0.18, 'alu', [-1.62, 0, 0], 'x'))),
    part('shaft', 'f', to('f', one(cyl(0.34, 7.2, 'steel', [0.5, 0, 0], 'x'))), to('f', box(0.9, 0.16, 0.16, 'dark', [3.6, 0.36, 0]))),
    part('bearings', 'r', bearing('l', [-2.3, 0, 0], 0.78, 0.35, 0.32), bearing('r', [2.3, 0, 0], 0.78, 0.35, 0.32)),
    part('caps', 'r', to('l', shield(-2.55)), to('r', shield(2.55)), bolts(-2.7, 'l'), bolts(2.7, 'r')),
    part('seal', 'r', to('r', tube(0.6, 0.35, 0.12, 'rubber', [2.8, 0, 0], 'x'))),
    part('frame', 'b', to('b', one(frame, ...fins))),
    part('box', 'u', to('u', box(1.5, 0.12, 1.3, n, [0, 2.4, 0])), to('u', box(1.1, 0.2, 0.9, 'cream', [0, 2.6, 0])), many(6, i => to('u', cyl(0.06, 0.4, 'gold', [-0.35 + (i % 3) * 0.35, 2.85, i < 3 ? -0.2 : 0.2]))), many(3, i => to('u', box(0.12, 0.05, 0.6, 'copper', [-0.35 + i * 0.35, 3.1, 0]))), to('u', one(box(1.5, 0.12, 1.3, n, [0, 3.7, 0]), box(1.5, 0.8, 0.1, n, [0, 3.3, 0.65]), box(1.5, 0.8, 0.1, n, [0, 3.3, -0.65]))), [[0.65, 0.55], [-0.65, 0.55], [0.65, -0.55], [-0.65, -0.55]].map(([x, z]) => screw('u', [x, 3.8, z], 0.4, 0.06))),
    part('fan', 'l', to('l', one(cyl(0.5, 0.3, 'orange', [-3.05, 0, 0], 'x'), ...ringX(7, 0.95, -3.05, (p, t) => { const b = box(0.4, 1, 0.07, 'orange', p); b.rotation.x = t; return b; }))), to('l', torus(0.4, 0.04, 'steel', [-3.3, 0, 0], 'x'))),
    part('cowl', 'l', to('l', one(tube(2.12, 2.05, 1, 'dark', [-3.2, 0, 0], 'x'), ...many(5, i => tube(0.5 + i * 0.36, 0.42 + i * 0.36, 0.05, 'dark', [-3.7, 0, 0], 'x')), box(0.05, 4.2, 0.1, 'dark', [-3.7, 0, 0]), box(0.05, 0.1, 4.2, 'dark', [-3.7, 0, 0]))), [0.78, 2.35, 3.9, 5.5].map(t => { const c = Math.cos(t), s = Math.sin(t); return screw(Math.abs(c) > Math.abs(s) ? (c > 0 ? 'u' : 'd') : s > 0 ? 'f' : 'b', [-2.9, 2.15 * c, 2.15 * s], 0.25, 0.06); })) ] };
}
export function dcmotor() {
  const slots = [0, 1, 2, 3, 4].map(i => i * 2 * Math.PI / 5);
  return { view: [5, 3, 8], spin: ['armature', 'winding', 'commutator', 'shaft'], parts: [
    part('armature', null, many(5, i => to(i < 2 ? 'l' : 'r', lam(1.15, 0.2, 5, 0.42, 0.42, 'iron', -0.9 + i * 0.45))).sort((a, b) => Math.abs(a.position.x) - Math.abs(b.position.x))),
    part('winding', 'u', slots.map((t, i) => to(['u', 'f', 'd', 'd', 'b'][i], (() => { const o = helix(0.26, 2.3, 1, 0.01, 'copper'); const g = one(...many(4, k => { const w = wire([[-1.15 - k * 0.04, 0.55, -0.22], [-1.15 - k * 0.04, 0.55, 0.22], [1.15 + k * 0.04, 0.55, 0.22], [1.15 + k * 0.04, 0.55, -0.22], [-1.15 - k * 0.04, 0.55, -0.22]], 0.045, 'copper'); w.position.y = k * 0.08; return w; })); g.rotation.x = t; return g; })()))),
    part('commutator', 'r', slots.map((t, i) => { const s = tube(0.42, 0.24, 0.8, 'copper', [1.95, 0, 0], 'x', t + 0.08, 1.1); return to('r', s); }), to('r', tube(0.23, 0.2, 0.85, 'brown', [1.95, 0, 0], 'x'))),
    part('shaft', 'f', to('f', cyl(0.19, 6.2, 'steel', [0.2, 0, 0], 'x')), to('f', torus(0.21, 0.04, 'steel', [-2.2, 0, 0], 'x'))),
    part('brushes', 'u', to('u', box(0.4, 0.55, 0.3, 'ink', [1.95, 0.72, 0])), to('u', helix(0.13, 0.5, 6, 0.03, 'steel', [1.95, 1.25, 0])), to('u', box(0.5, 0.06, 0.4, 'gold', [1.95, 1.55, 0])), to('d', box(0.4, 0.55, 0.3, 'ink', [1.95, -0.72, 0])), to('d', helix(0.13, 0.5, 6, 0.03, 'steel', [1.95, -1.25, 0])), to('d', box(0.5, 0.06, 0.4, 'gold', [1.95, -1.55, 0]))),
    part('magnets', 'f', to('f', tube(1.65, 1.28, 2.4, 'red', [0, 0, 0], 'x', Math.PI * 1.1, Math.PI * 0.8)), to('b', tube(1.65, 1.28, 2.4, 'blue', [0, 0, 0], 'x', Math.PI * 0.1, Math.PI * 0.8))),
    part('bearings', 'l', bearing('l', [-1.95, 0, 0], 0.5, 0.19, 0.25, 7), bearing('r', [2.75, 0, 0], 0.5, 0.19, 0.25, 7)),
    part('can', 'l', to('l', one(tube(1.78, 1.68, 4.4, 'alu', [0.2, 0, 0], 'x', 0, 4.6), tube(1.78, 0.52, 0.1, 'alu', [-2.05, 0, 0], 'x')))),
    part('endcap', 'r', to('r', tube(1.78, 0.52, 0.18, 'black', [2.6, 0, 0], 'x')), screw('r', [2.7, 1.4, 0], 0.4, 0.07), screw('r', [2.7, -1.4, 0], 0.4, 0.07)),
    part('terminals', 'r', to('r', box(0.7, 0.3, 0.05, 'copper', [3.2, 0.9, 0.6])), to('r', box(0.7, 0.3, 0.05, 'copper', [3.2, -0.9, 0.6]))) ] };
}
export function generator() {
  const pole = s => one(box(2.4, 0.9, 0.8, 'iron', [0, s * 0.75, 0]), (() => { const o = tube(1.42, 1.2, 2.4, 'iron', [0, 0, 0], 'x', 0, 1.5); o.geometry.rotateY(s > 0 ? -Math.PI / 2 * 0 - 0.75 + Math.PI / 2 * 0 : Math.PI - 0.75); return o; })());
  return { view: [5.5, 4, 8], spin: ['poles', 'field', 'shaft', 'rings'], parts: [
    part('shaft', null, cyl(0.38, 8, 'steel', [0.4, 0, 0], 'x'), to('f', box(0.9, 0.16, 0.16, 'dark', [4, 0.38, 0]))),
    part('poles', 'u', to('u', pole(1)), to('d', pole(-1))),
    part('field', 'u', to('u', helix(0.72, 0.7, 7, 0.07, 'copper', [0, 0.72, 0])), to('d', helix(0.72, 0.7, 7, 0.07, 'copper', [0, -0.72, 0]))),
    part('stator', 'b', many(6, i => to('b', lam(2.25, 1.52, 24, 0.35, 0.4, 'steel', -1.1 + i * 0.44, true)))),
    part('windings', 'f', ['red', 'yellow', 'blue'].map((c, k) => { const t = k * 2 * Math.PI / 3; const q = x => { const o = torus(1.85, 0.13, c, [x, 0, 0], 'y', 1.6); o.rotation.set(0, 0, -Math.PI / 2); o.geometry.rotateY(-t); return o; }; return to('f', one(q(-1.65), q(1.65), ...[0, 1.6].map(d => cyl(0.1, 3.3, c, [0, 1.85 * Math.sin(t + d + Math.PI / 2), 1.85 * Math.cos(t + d + Math.PI / 2)], 'x')))); })),
    part('rings', 'r', to('r', tube(0.62, 0.4, 0.25, 'copper', [2.2, 0, 0], 'x')), to('r', tube(0.6, 0.4, 0.12, 'white', [2.4, 0, 0], 'x')), to('r', tube(0.62, 0.4, 0.25, 'copper', [2.6, 0, 0], 'x'))),
    part('brushes', 'u', [2.2, 2.6].flatMap((x, i) => [to(i ? 'u' : 'd', box(0.2, 0.4, 0.3, 'ink', [x, i ? 0.85 : -0.85, 0])), to(i ? 'u' : 'd', helix(0.09, 0.35, 5, 0.025, 'steel', [x, i ? 1.25 : -1.25, 0]))])),
    part('bearings', 'l', bearing('l', [-2.6, 0, 0], 0.85, 0.39, 0.34), bearing('r', [3.1, 0, 0], 0.85, 0.39, 0.34)),
    part('frame', 'd', to('d', one(tube(2.5, 2.3, 3.6, 'green', [0, 0, 0], 'x', 2.4, 4.6), box(3, 0.4, 0.6, 'green', [0, -2.6, 1.1]), box(3, 0.4, 0.6, 'green', [0, -2.6, -1.1]), box(3, 0.7, 0.2, 'green', [0, -2.2, 1.1]), box(3, 0.7, 0.2, 'green', [0, -2.2, -1.1])))),
    part('shields', 'r', to('l', tube(2.5, 0.88, 0.2, 'green', [-2.6, 0, 0], 'x')), to('r', tube(2.5, 0.88, 0.2, 'green', [3.1, 0, 0], 'x')), ringX(4, 2.2, 3.25, p => screw('r', p, 0.6, 0.09), 0.78), ringX(4, 2.2, -2.75, p => screw('l', p, 0.6, 0.09), 0.78)),
    part('fan', 'l', to('l', one(cyl(0.6, 0.3, 'orange', [-3.2, 0, 0], 'x'), ...ringX(9, 1.2, -3.2, (p, t) => { const b = box(0.35, 1.3, 0.07, 'orange', p); b.rotation.x = t; return b; })))),
    part('avr', 'u', to('u', box(1.6, 0.8, 1.2, 'grey', [0, 3.1, 0])), to('u', one(box(1.2, 0.08, 0.9, 'pcb', [0, 3.6, 0]), box(0.4, 0.3, 0.4, 'black', [0.2, 3.8, 0])))) ] };
}
export function compressor() {
  return { view: [5, 3, 8], parts: [
    part('crank', null, one(cyl(0.22, 3.6, 'steel', [0, 0.2, 0]), cyl(0.36, 0.4, 'steel', [0.16, 1.75, 0]), cyl(0.18, 0.3, 'steel', [0, 2.1, 0]), box(0.9, 0.25, 0.7, 'dark', [-0.45, 1.4, 0]))),
    part('rotor', 'd', to('d', cyl(0.85, 1.4, 'iron', [0, -0.6, 0])), to('d', tube(0.85, 0.5, 0.12, 'alu', [0, -1.38, 0])), to('u', tube(0.85, 0.5, 0.12, 'alu', [0, 0.18, 0]))),
    part('stator', 'd', many(4, i => to('d', tube(1.65, 0.95, 0.3, 'steel', [0, -1.1 + i * 0.33, 0])))),
    part('coils', 'd', to('d', torus(1.25, 0.24, 'copper', [0, 0.35, 0])), to('d', torus(1.25, 0.24, 'copper', [0, -1.55, 0]))),
    part('rod', 'r', to('r', one(tube(0.52, 0.37, 0.35, 'alu', [0.16, 1.75, 0]), box(1, 0.2, 0.2, 'alu', [1.1, 1.75, 0]), tube(0.24, 0.13, 0.3, 'alu', [1.75, 1.75, 0], 'z'))), to('f', cyl(0.12, 0.65, 'steel', [1.75, 1.75, 0], 'z'))),
    part('piston', 'r', to('r', one(tube(0.45, 0.36, 0.7, 'grey', [1.85, 1.75, 0], 'x'), cyl(0.45, 0.1, 'grey', [2.2, 1.75, 0], 'x'))), many(2, i => to('r', torus(0.46, 0.025, 'dark', [2 + i * 0.14, 1.75, 0], 'x')))),
    part('cylinder', 'u', to('u', one(tube(0.75, 0.48, 1.4, 'lead', [2, 1.75, 0], 'x'), box(2.4, 0.3, 2, 'lead', [0.2, 1.05, 0])))),
    part('valves', 'r', to('r', cyl(0.72, 0.08, 'steel', [2.8, 1.75, 0], 'x')), to('r', box(0.03, 0.7, 0.25, 'orange', [2.88, 1.75, 0.2])), to('r', box(0.03, 0.7, 0.25, 'blue', [2.88, 1.75, -0.2])), to('r', tube(0.72, 0.6, 0.04, 'rubber', [2.92, 1.75, 0], 'x'))),
    part('head', 'r', to('r', cyl(0.75, 0.35, 'lead', [3.15, 1.75, 0], 'x')), many(4, i => screw('r', [3.35, 1.75 + 0.55 * Math.cos(i * 1.571 + 0.78), 0.55 * Math.sin(i * 1.571 + 0.78)], 0.7, 0.07))),
    part('pipes', 'l', to('f', wire([[3.1, 2.1, 0.2], [2.6, 2.8, 1.4], [0, 2.7, 2], [-1, 2.4, 2.6]], 0.1, 'copper')), to('l', cyl(0.18, 1.2, 'copper', [-3.2, 1.6, 0], 'x'))),
    part('mounts', 'd', [[1.1, 1.1], [-1.1, 1.1], [1.1, -1.1], [-1.1, -1.1]].map(([x, z]) => to('d', helix(0.18, 0.6, 5, 0.045, 'steel', [x, -2, z])))),
    part('oil', 'd', cyl(1.6, 0.25, glass(0xe0a020, 0.5), [0, -2.6, 0])),
    part('shell', 'u', to('u', new T.Mesh(new T.SphereGeometry(3.6, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.04, 0.85, 0.9).translate(0, 0.02, 0), glass(0x39434f, 0.45))), to('d', new T.Mesh(new T.SphereGeometry(3.6, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.04, 0.85, 0.9).translate(0, 0, 0), m('black')))),
    part('terminal', 'b', to('b', cyl(0.4, 0.2, 'grey', [0, 0, -3.2], 'z')), many(3, i => to('b', cyl(0.05, 0.8, 'gold', [0.2 * Math.cos(i * 2.1), 0.2 * Math.sin(i * 2.1), -3.6], 'z')))) ] };
}
export function pump() {
  const vane = i => { const c = i * 2 * Math.PI / 6, pts = many(8, k => { const r = 0.5 + k * 0.15, a = c - k * 0.13; return [2.4, r * Math.cos(a), r * Math.sin(a)]; }); return one(...pts.slice(1).map((p, k) => { const q = pts[k], b = box(0.4, Math.hypot(p[1] - q[1], p[2] - q[2]) + 0.03, 0.07, 'gold', [2.4, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]); b.rotation.x = Math.atan2(p[2] - q[2], p[1] - q[1]); return b; })); };
  return { view: [5, 3, 8], spin: ['impeller', 'shaft'], parts: [
    part('shaft', null, cyl(0.24, 6.5, 'steel', [-0.2, 0, 0], 'x'), to('f', box(0.5, 0.12, 0.12, 'dark', [2.2, 0.24, 0]))),
    part('impeller', 'r', to('r', one(cyl(1.65, 0.1, 'gold', [2.15, 0, 0], 'x'), ...many(6, vane), cyl(0.4, 0.5, 'gold', [2.35, 0, 0], 'x'))), nut('r', [3, 0, 0], 0.3, 0.25)),
    part('seal', 'l', to('l', tube(0.55, 0.26, 0.15, 'ink', [1.7, 0, 0], 'x')), to('l', tube(0.55, 0.26, 0.15, 'white', [1.52, 0, 0], 'x')), to('l', helix(0.42, 0.45, 4, 0.04, 'steel', [1.2, 0, 0], 'x')), to('l', torus(0.3, 0.05, 'rubber', [0.9, 0, 0], 'x'))),
    part('volute', 'r', to('r', one(tube(2.3, 1.75, 0.9, 'blue', [2.4, 0, 0], 'x'), cyl(0.75, 1.8, 'blue', [2.4, 2.6, -1.2]), tube(1, 0.6, 0.2, 'blue', [2.4, 3.5, -1.2]), tube(2.2, 0.7, 0.15, 'blue', [2.95, 0, 0], 'x')))),
    part('gasket', 'l', tube(2.25, 1.8, 0.05, 'red', [1.9, 0, 0], 'x')),
    part('back', 'l', tube(2.3, 0.6, 0.2, 'blue', [1.75, 0, 0], 'x')),
    part('inlet', 'r', to('r', one(tube(0.75, 0.6, 1, 'blue', [3.6, 0, 0], 'x'), tube(1.2, 0.6, 0.2, 'blue', [4.1, 0, 0], 'x')))),
    part('bearings', 'l', bearing('l', [0.2, 0, 0], 0.7, 0.25, 0.3), bearing('l', [-1.9, 0, 0], 0.7, 0.25, 0.3)),
    part('housing', 'u', to('u', tube(1, 0.74, 2.8, 'navy', [-0.85, 0, 0], 'x', 0, 4.6)), to('u', cyl(0.12, 0.4, 'red', [-0.85, 1.2, 0]))),
    part('coupling', 'l', to('l', cyl(0.75, 0.45, 'steel', [-3.2, 0, 0], 'x')), to('l', one(...ringX(6, 0.5, -3.55, p => box(0.25, 0.25, 0.25, 'orange', p)))), to('l', cyl(0.75, 0.45, 'steel', [-3.9, 0, 0], 'x'))),
    part('foot', 'd', to('d', box(3, 0.2, 2.4, 'navy', [-0.5, -1.6, 0])), [[0.7, 0.9], [-1.7, 0.9], [0.7, -0.9], [-1.7, -0.9]].map(([x, z]) => screw('d', [x, -1.75, z], 0.6, 0.1))),
    part('bolts', 'r', ringX(6, 2.05, 3.05, p => screw('r', p, 1.3, 0.09), 0.4)) ] };
}
