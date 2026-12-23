// الدائرة البسيطة: لمبة، بطارية، مفتاح، كابل، LED.
import { ball, box, cyl, flat, glass, helix, many, m, mat, one, part, screw, T, to, torus, tube, wire } from './kit.js';

export function bulb() {
  const prof = [[0.72, -1.7], [0.78, -1.2], [1.1, -0.4], [1.62, 0.7], [1.7, 1.5], [1.35, 2.35], [0.7, 2.85], [0.01, 3]].map(q => new T.Vector2(...q)), smooth = new T.SplineCurve(prof).getPoints(40).map(q => new T.Vector2(Math.max(q.x, 0.001), q.y));
  const thread = one(tube(0.8, 0.74, 1.2, 'alu', [0, -2.35, 0]), helix(0.82, 1.05, 4, 0.07, 'alu', [0, -2.35, 0]));
  return { view: [4, 1.5, 8], parts: [
    part('support', null, one(cyl(0.2, 1.6, glass(0xcfe3f7, 0.55), [0, -0.9, 0]), cyl(0.5, 0.25, glass(0xcfe3f7, 0.55), [0, -1.65, 0], 'y', 0.65)), to('r', wire([[0.05, -0.1, 0], [0.1, 0.5, 0.1], [0.2, 0.95, 0.2]], 0.03, 'steel')), to('l', wire([[-0.05, -0.1, 0], [-0.1, 0.5, 0.1], [-0.2, 0.95, 0.2]], 0.03, 'steel'))),
    part('filament', 'u', (() => { const h = helix(0.09, 1.5, 22, 0.025, mat(0xffc04a, { emissive: 0xff8a1c, emissiveIntensity: 1 }), [0, 1.05, 0], 'x'); return h; })()),
    part('leads', 'f', to('r', wire([[0.18, -1.7, 0], [0.45, -0.6, 0], [0.75, 1.05, 0]], 0.04, 'copper')), to('l', wire([[-0.18, -1.7, 0], [-0.45, -0.6, 0], [-0.75, 1.05, 0]], 0.04, 'copper')), to('l', wire([[-0.18, -1.75, 0], [-0.5, -2, 0], [-0.7, -2.3, 0]], 0.035, 'copper')), to('r', wire([[0.18, -1.75, 0], [0.1, -2.4, 0], [0, -3.1, 0]], 0.035, 'copper'))),
    part('globe', 'u', new T.Mesh(new T.LatheGeometry(smooth, 56), glass(0xdcebfa, 0.25))),
    part('cap', 'd', thread), part('insul', 'd', cyl(0.74, 0.3, 'black', [0, -3.1, 0], 'y', 0.4)), part('contact', 'd', cyl(0.3, 0.12, 'lead', [0, -3.32, 0], 'y', 0.2)),
    part('gas', 'r', to('r', one(...many(9, i => ball(0.07, glass(0x7ab6f0, 0.8), [Math.cos(i * 2.1) * (0.5 + (i % 3) * 0.25), 0.3 + i * 0.22, Math.sin(i * 2.1) * 0.7]))))) ] };
}
export function battery() {
  const a = [Math.PI * 0.2, Math.PI * 1.55];
  return { view: [5, 3, 8], parts: [
    part('collector', null, one(cyl(0.09, 4.2, 'gold', [0, -0.2, 0]), cyl(0.42, 0.06, 'gold', [0, -2.35, 0]))),
    part('anode', 'l', tube(0.78, 0.12, 3.8, m('lead'), [0, 0.05, 0])),
    part('separator', 'l', tube(0.86, 0.8, 4.1, 'white', [0, 0, 0])),
    part('cathode', 'r', many(4, i => tube(1.32, 0.88, 0.98, 'ink', [0, 1.5 - i, 0]))),
    part('seal', 'd', to('d', tube(1.3, 0.12, 0.22, 'blue', [0, -2.12, 0])), to('d', tube(0.5, 0.1, 0.08, 'steel', [0, -2.27, 0]))),
    part('can', 'u', tube(1.42, 1.35, 4.5, 'steel', [0, 0, 0], 'y', ...a), to('u', one(cyl(1.42, 0.08, 'steel', [0, 2.29, 0]), cyl(0.42, 0.3, 'steel', [0, 2.45, 0])))),
    part('jacket', 'b', to('b', tube(1.48, 1.44, 3.2, 'navy', [0, -0.6, 0], 'y', ...a)), to('b', tube(1.48, 1.44, 1.2, 'orange', [0, 1.65, 0], 'y', ...a))),
    part('neg', 'd', cyl(1.2, 0.08, 'steel', [0, -2.45, 0])) ] };
}
export function wallswitch() {
  const term = (x, y) => [one(box(0.7, 0.55, 0.5, 'gold', [x, y, -0.75]), box(0.5, 0.2, 0.1, 'copper', [x, y, -0.45])), screw('b', [x, y, -1.05], 0.35, 0.1)];
  return { view: [4, 3, 8], open: [9, 3, 5], parts: [
    part('body', null, one(box(3, 3, 0.16, 'white', [0, 0, -1.2]), box(3, 0.16, 1.1, 'white', [0, 1.42, -0.6]), box(3, 0.16, 1.1, 'white', [0, -1.42, -0.6]), box(0.16, 2.7, 1.1, 'white', [1.42, 0, -0.6]), box(0.16, 2.7, 1.1, 'white', [-1.42, 0, -0.6]))),
    part('terminals', 'b', term(-0.8, 0.95).map(o => to('u', o)), term(-0.8, -0.95).map(o => to('d', o))),
    part('fixed', 'r', to('u', one(box(0.5, 0.7, 0.06, 'copper', [0.2, 0.7, -0.55]), cyl(0.13, 0.1, 'grey', [0.2, 0.45, -0.48], 'z')))),
    part('moving', 'r', one(box(0.4, 1.7, 0.07, 'copper', [0.2, -0.3, -0.3]), cyl(0.13, 0.1, 'grey', [0.2, 0.45, -0.36], 'z')), to('d', cyl(0.06, 0.7, 'steel', [0.2, -0.35, -0.38], 'x'))),
    part('spring', 'f', helix(0.13, 0.55, 6, 0.028, 'steel', [0.2, 0, 0], 'z'), ball(0.13, 'steel', [0.2, 0, 0.36])),
    part('rocker', 'f', flat([[-1.1, -0.06], [0, 0.12], [1.1, 0.3], [1.1, 0.45], [-1.1, 0.12]], 1.9, 'white', [0, 0, 0.5]).rotateX(0).rotateY(Math.PI / 2), to('r', cyl(0.07, 2.3, 'steel', [0, 0, 0.42], 'x'))),
    part('frame', 'f', to('f', flat([[-2, -2], [2, -2], [2, 2], [-2, 2]], 0.12, 'steel', [0, 0, 0.05], [[-1.75, 0, 0.12], [1.75, 0, 0.12], [0, 0, 1.38]])), to('f', one(box(4, 0.8, 0.2, 'grey', [0, 1.65, 0.25]), box(4, 0.8, 0.2, 'grey', [0, -1.65, 0.25]), box(0.8, 2.5, 0.2, 'grey', [1.65, 0, 0.25]), box(0.8, 2.5, 0.2, 'grey', [-1.65, 0, 0.25])))),
    part('screws', 'f', screw('f', [-1.75, 0, 0.45], 0.9, 0.08), screw('f', [1.75, 0, 0.45], 0.9, 0.08)) ] };
}
export function cable() {
  const core = (c, i) => { const t = i * 2 * Math.PI / 3 + Math.PI / 2, y = 0.62 * Math.sin(t), z = 0.62 * Math.cos(t), d = ['u', 'f', 'b'][i];
    return { ins: to(d, tube(0.5, 0.33, 4.4, c, [-0.6, y, z], 'x')), st: many(7, k => { const a = k * Math.PI / 3, r = k ? 0.21 : 0; return to(d, cyl(0.1, 6.2, 'copper', [0, y + r * Math.sin(a), z + r * Math.cos(a)], 'x')); }) }; };
  const c = [core('brown', 0), core('blue', 1), core('green', 2)];
  return { view: [5, 3, 6], parts: [
    part('strands', null, c.map(x => x.st)), part('insulation', 'f', c.map(x => x.ins)),
    part('earth', 'b', to('b', tube(0.505, 0.5, 4.3, 'yellow', [-0.6, 0.62 * Math.sin(Math.PI * 4 / 3 + Math.PI / 2), 0.62 * Math.cos(Math.PI * 4 / 3 + Math.PI / 2)], 'x', 0.6, 1.2))),
    part('filler', 'l', many(3, i => { const t = i * 2 * Math.PI / 3 - Math.PI / 2; return to('l', cyl(0.18, 3.6, 'cream', [-1, 0.95 * Math.sin(t), 0.95 * Math.cos(t)], 'x')); })),
    part('tape', 'l', to('l', tube(1.24, 1.19, 3.2, glass(0xdfe8f2, 0.5), [-1.3, 0, 0], 'x'))),
    part('armour', 'd', to('d', one(...many(28, i => { const t = i / 28 * 2 * Math.PI; return cyl(0.07, 2.8, 'steel', [-1.6, 1.34 * Math.sin(t), 1.34 * Math.cos(t)], 'x'); })))),
    part('sheath', 'l', to('l', tube(1.62, 1.45, 2.4, 'black', [-1.9, 0, 0], 'x'))),
    part('ferrule', 'r', c.map((_, i) => { const t = i * 2 * Math.PI / 3 + Math.PI / 2; return to('r', one(tube(0.36, 0.31, 0.9, 'alu', [2.9, 0.62 * Math.sin(t), 0.62 * Math.cos(t)], 'x'), tube(0.48, 0.34, 0.35, 'red', [2.3, 0.62 * Math.sin(t), 0.62 * Math.cos(t)], 'x'))); })) ] };
}
export function led() {
  const clear = glass(0xff5a3c, 0.32);
  return { view: [3.5, 2.5, 8], parts: [
    part('cup', null, one(cyl(0.62, 0.5, mat(0xaeb9c8, { roughness: 0.3 }), [0.35, 1.5, 0], 'y', 0.34), box(0.7, 0.4, 0.16, 'steel', [0.4, 1.02, 0]))),
    part('cathode', 'r', box(0.16, 5, 0.16, 'steel', [0.45, -1.7, 0])), part('anode', 'l', one(box(0.16, 6, 0.16, 'steel', [-0.62, -1.4, 0]), box(0.5, 0.5, 0.16, 'steel', [-0.66, 1.4, 0]))),
    part('glue', 'u', cyl(0.2, 0.05, 'grey', [0.35, 1.79, 0])),
    part('chip', 'u', box(0.4, 0.1, 0.4, mat(0x7a5cc0), [0.35, 1.87, 0]), box(0.4, 0.05, 0.4, mat(0xffd23c, { emissive: 0xff5a1c, emissiveIntensity: 1 }), [0.35, 1.95, 0]), box(0.4, 0.08, 0.4, mat(0xc05c7a), [0.35, 2.02, 0]), cyl(0.07, 0.03, 'gold', [0.35, 2.08, 0])),
    part('wire', 'u', wire([[-0.62, 1.68, 0], [-0.4, 2.35, 0], [0, 2.45, 0], [0.35, 2.12, 0]], 0.025, 'gold')),
    part('lens', 'u', one(cyl(1.5, 2.2, clear, [0, 0.9, 0]), new T.Mesh(new T.SphereGeometry(1.5, 40, 20, 0, 7, 0, Math.PI / 2).translate(0, 2, 0), clear), cyl(1.75, 0.3, clear, [0, -0.3, 0]))) ] };
}
