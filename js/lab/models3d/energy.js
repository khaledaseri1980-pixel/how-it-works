// الإضاءة والطاقة والمحركات الخاصة وأجهزة أخرى.
import { ball, bearing, board, box, cord, cyl, fanZ, flat, four, glass, helix, many, mat, motorSet, nut, one, pan, part, scr4, screw, shell, spring, T, to, torus, tube, wire, zig } from './homekit.js';
const ringZ = (n, r, z, f, a0 = 0) => many(n, i => { const t = a0 + i / n * 6.2832, o = f(i, t); o.position.set(r * Math.cos(t), r * Math.sin(t), z); o.rotation.z = t; return o; });
const gear = (r, h, n, c, p) => one(cyl(r, h, c, p), ...many(n, i => { const t = i / n * 6.2832, o = box(r * 0.24, h, r * 0.2, c, [p[0] + r * Math.cos(t), p[1], p[2] + r * Math.sin(t)]); o.rotation.y = -t; return o; }));
const coreEI = (w, h, d, p) => one(box(w, h * 0.18, d, 'iron', [p[0], p[1] - h * 0.41, p[2]]), box(w, h * 0.18, d, 'iron', [p[0], p[1] + h * 0.41, p[2]]), ...[-1, 0, 1].map(s => box(w * (s ? 0.16 : 0.28), h * 0.66, d, 'iron', [p[0] + s * w * 0.42, p[1], p[2]])));
const vent = (n, w, p, c = 'dark') => many(n, i => box(w, 0.06, 0.06, c, [p[0], p[1] + i * 0.18, p[2]]));
export const ledlamp = () => ({ view: [4, 3, 8], parts: [
  part('heatsink', null, one(cyl(1.05, 1.4, 'alu', [0, 0, 0], 'y', 0.6), ...many(18, i => { const t = i / 18 * 6.283, o = box(0.28, 1.3, 0.05, 'alu', [0.92 * Math.cos(t), 0, 0.92 * Math.sin(t)]); o.rotation.y = -t; return o; }))),
  part('paste', 'u', to('u', cyl(0.9, 0.04, 'white', [0, 0.74, 0]))),
  part('board', 'u', to('u', cyl(0.95, 0.06, 'cream', [0, 0.82, 0])), ...[-0.4, 0.4].map(x => screw('u', [x, 0.88, 0], 0.4, 0.05))),
  part('chips', 'u', many(8, i => to('u', one(box(0.2, 0.06, 0.2, 'white', [0.65 * Math.cos(i * 0.785), 0.9, 0.65 * Math.sin(i * 0.785)]), cyl(0.07, 0.05, 'yellow', [0.65 * Math.cos(i * 0.785), 0.92, 0.65 * Math.sin(i * 0.785)]))))),
  part('dome', 'u', to('u', (() => { const o = new T.Mesh(new T.SphereGeometry(1.2, 32, 16, 0, 6.2832, 0, Math.PI * 0.6), mat(0xffffff, { transparent: true, opacity: 0.5, depthWrite: false })); o.position.y = 1.25; return o; })())),
  part('driver', 'd', to('d', one(box(0.7, 1.1, 0.06, 'pcb', [0, -1.25, 0]), cyl(0.18, 0.5, 'navy', [-0.12, -1.05, 0.22]), box(0.3, 0.3, 0.3, 'yellow', [0.1, -1.5, 0.18]), box(0.15, 0.2, 0.1, 'black', [0.2, -1, 0.08])))),
  part('insulator', 'd', to('d', tube(0.62, 0.55, 0.9, 'white', [0, -1.3, 0]))),
  part('cap', 'd', to('d', one(cyl(0.5, 0.8, 'alu', [0, -2.1, 0]), ...many(4, i => torus(0.5, 0.05, 'alu', [0, -1.85 - i * 0.17, 0])))), to('d', one(cyl(0.3, 0.12, 'ink', [0, -2.58, 0]), cyl(0.13, 0.08, 'gold', [0, -2.68, 0])))) ] });
export const tubelight = () => ({ view: [3, 3, 9], parts: [
  part('tube', null, one(cyl(0.32, 6, mat(0xffffff, { transparent: true, opacity: 0.55, depthWrite: false }), [0, 0, 0], 'x'))),
  part('filaments', 'l', ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', one(helix(0.07, 0.35, 7, 0.02, 'orange', [s * 2.75, 0, 0]), ...[-0.18, 0.18].map(y => cyl(0.025, 0.4, 'steel', [s * 2.95, y, 0], 'x')))))),
  part('caps', 'r', ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', one(cyl(0.34, 0.3, 'alu', [s * 3.15, 0, 0], 'x'), ...[-0.13, 0.13].map(y => cyl(0.04, 0.25, 'gold', [s * 3.4, y, 0], 'x')))))),
  part('holders', 'r', ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', one(box(0.2, 1, 0.5, 'white', [s * 3.65, 0.2, 0]))))),
  part('ballast', 'u', to('u', coreEI(1.6, 0.6, 0.6, [-1, 1, 0])), to('u', one(tube(0.3, 0.24, 0.35, 'copper', [-1, 1, 0])))),
  part('starter', 'u', to('u', one(cyl(0.18, 0.6, 'white', [1, 1, 0]))), to('u', one(cyl(0.11, 0.4, glass(0xffd0a0, 0.5), [1.6, 1, 0]), box(0.05, 0.25, 0.02, 'copper', [1.6, 1, 0])))),
  part('capacitor', 'u', to('u', cyl(0.2, 0.9, 'alu', [2.4, 1, 0], 'x'))),
  part('fixture', 'u', to('u', one(box(7.6, 0.08, 1.2, 'white', [0, 1.5, 0]), ...[-1, 1].map(s => box(7.6, 0.8, 0.06, 'white', [0, 1.1, s * 0.6]))))) ] });
export const charger = () => ({ view: [5, 3, 8], open: [7, 5, 7], parts: [
  part('pcb', null, box(3, 0.08, 2, 'pcb', [0, 0, 0])),
  part('input', 'u', to('u', cyl(0.11, 0.5, 'dark', [-1.3, 0.2, -0.7], 'z')), to('u', box(0.3, 0.35, 0.45, 'yellow', [-1.3, 0.25, 0.3]))),
  part('bridge', 'u', to('u', box(0.35, 0.15, 0.4, 'black', [-0.8, 0.12, -0.6]))),
  part('bulk', 'u', to('u', cyl(0.28, 0.9, 'navy', [-0.7, 0.35, 0.45], 'x'))),
  part('switcher', 'u', to('u', box(0.35, 0.1, 0.4, 'black', [-0.15, 0.1, -0.5])), to('u', box(0.3, 0.3, 0.1, 'black', [0.2, 0.2, -0.85]))),
  part('transformer', 'u', to('u', one(box(0.8, 0.15, 0.7, 'ink', [0.4, 0.15, 0.35]), box(0.8, 0.15, 0.7, 'ink', [0.4, 0.85, 0.35]), ...[-0.33, 0.33].map(x => box(0.14, 0.6, 0.7, 'ink', [0.4 + x, 0.5, 0.35])))), to('f', one(tube(0.24, 0.12, 0.5, 'yellow', [0.4, 0.5, 0.35])))),
  part('opto', 'u', to('u', one(box(0.25, 0.15, 0.3, 'white', [0.45, 0.13, -0.5])))),
  part('output', 'u', to('u', box(0.3, 0.1, 0.3, 'black', [1, 0.1, -0.5])), to('u', cyl(0.17, 0.5, 'alu', [1.05, 0.3, 0.6]))),
  part('usb', 'r', to('r', one(...[-1, 1].flatMap(s => [box(0.6, 0.04, 0.7, 'steel', [1.55, 0.25 + s * 0.15, 0]), box(0.6, 0.3, 0.04, 'steel', [1.55, 0.25, s * 0.35])]), box(0.5, 0.06, 0.5, 'ink', [1.5, 0.25, 0])))),
  part('case', 'd', to('u', one(box(3.6, 0.1, 2.4, 'white', [0, 1.25, 0]), ...[-1, 1].map(s => box(3.6, 0.88, 0.08, 'white', [0, 0.8, s * 1.2])))), to('d', one(box(3.6, 0.1, 2.4, 'white', [0, -0.35, 0]), ...[-1, 1].map(s => box(3.6, 0.7, 0.08, 'white', [0, 0, s * 1.2])))), to('l', one(...[-0.5, 0.5].map(z => cyl(0.12, 1.1, 'gold', [-2.3, 0.3, z], 'x')), box(0.1, 1.5, 2.3, 'white', [-1.8, 0.45, 0])))) ] });
export const leadacid = () => ({ view: [5, 4, 8], parts: [
  part('negative', null, many(4, i => to('b', one(box(1.3, 1.8, 0.07, 'lead', [0, 0, -0.45 + i * 0.3]), box(0.2, 0.2, 0.07, 'lead', [-0.45, 1, -0.45 + i * 0.3]))))),
  part('separator', 'u', many(4, i => to('u', box(1.4, 1.95, 0.03, glass(0xffffff, 0.75), [0, 0, -0.37 + i * 0.22])))),
  part('positive', 'f', many(3, i => to('f', one(box(1.3, 1.8, 0.07, 'brown', [0, 0, -0.3 + i * 0.3]), box(0.2, 0.2, 0.07, 'brown', [0.45, 1, -0.3 + i * 0.3]))))),
  part('cells', 'r', ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', one(...many(7, i => box(1.3, 1.8, 0.07, i % 2 ? 'brown' : 'lead', [s * 1.6, 0, -0.45 + i * 0.15])))))),
  part('straps', 'u', ...[-0.8, 0.8].map(x => to('u', one(box(0.9, 0.16, 0.9, 'lead', [x, 1.15, 0]))))),
  part('acid', 'd', to('d', box(4.9, 0.9, 1.3, glass(0x9ad2f0, 0.4), [0, -0.6, 0]))),
  part('box', 'd', to('d', one(box(5.2, 0.12, 1.7, glass(0x3a78d0, 0.55), [0, -1.2, 0]), ...[-1, 1].flatMap(s => [box(5.2, 2.6, 0.08, glass(0x3a78d0, 0.3), [0, 0.1, s * 0.85]), box(0.08, 2.6, 1.7, glass(0x3a78d0, 0.45), [s * 2.6, 0.1, 0]), box(0.06, 2.4, 1.6, glass(0x3a78d0, 0.45), [s * 0.8, 0, 0])])))),
  part('cover', 'u', to('u', box(5.3, 0.25, 1.8, 'ink', [0, 1.5, 0])), many(3, i => to('u', one(cyl(0.2, 0.2, 'yellow', [-1.4 + i * 1.4, 1.75, 0.35]), box(0.3, 0.05, 0.05, 'ink', [-1.4 + i * 1.4, 1.87, 0.35]))))),
  part('posts', 'u', ...[-1, 1].map(s => to('u', one(cyl(0.2, 0.6, 'lead', [s * 2.1, 1.85, -0.4]), torus(0.28, 0.05, s > 0 ? 'red' : 'black', [s * 2.1, 1.66, -0.4]))))) ] });
export const lithium = () => ({ view: [5, 3, 8], parts: [
  part('mandrel', null, tube(0.16, 0.11, 4, 'steel', [0, 0, 0])),
  part('cathode', 'l', to('l', tube(0.55, 0.45, 3.8, 'alu', [0, 0, 0], 'y', 0, 4.9)), to('u', box(0.12, 0.9, 0.04, 'alu', [0.3, 2.3, 0]))),
  part('separator', 'f', to('f', tube(0.68, 0.6, 4, glass(0xffffff, 0.75), [0, 0, 0], 'y', 0, 4.9))),
  part('anode', 'r', to('r', tube(0.84, 0.73, 3.8, 'ink', [0, 0, 0], 'y', 0, 4.9)), to('d', box(0.12, 0.7, 0.04, 'copper', [0.5, -2.2, 0]))),
  part('can', 'd', to('d', one(tube(1, 0.93, 4.8, 'steel', [0, 0, 0], 'y', 0, 4.9), cyl(1, 0.08, 'steel', [0, -2.45, 0])))),
  part('safety', 'u', to('u', torus(0.8, 0.07, 'dark', [0, 2.5, 0])), to('u', tube(0.75, 0.3, 0.06, 'orange', [0, 2.65, 0])), to('u', cyl(0.6, 0.05, 'alu', [0, 2.75, 0]))),
  part('cap', 'u', to('u', one(cyl(0.75, 0.08, 'steel', [0, 2.9, 0]), cyl(0.4, 0.2, 'steel', [0, 3, 0])))),
  part('bms', 'd', to('d', one(cyl(0.95, 0.06, 'pcb', [0, -2.8, 0]), box(0.4, 0.12, 0.3, 'black', [-0.3, -2.88, 0.1]), box(0.25, 0.12, 0.3, 'black', [0.35, -2.88, 0.1])))),
  part('wrap', 'b', to('b', tube(1.08, 1.04, 5.7, mat(0x2f8f5b, { transparent: true, opacity: 0.9 }), [0, -0.15, 0], 'y', 0, 4.9))) ] });
export const ups = () => ({ view: [5, 3, 8], open: [8, 4, 6], parts: [
  part('transformer', null, to('f', coreEI(1.4, 1.3, 0.9, [0, -1.3, 1.1])), to('f', one(tube(0.42, 0.24, 0.8, 'copper', [0, -1.3, 1.1])))),
  part('battery', 'b', to('b', one(box(1.6, 1.4, 2, 'ink', [0, -1.3, -1]), ...[-0.5, 0.5].map((x, i) => box(0.2, 0.2, 0.1, i ? 'red' : 'black', [x, -0.55, -1.7]))))),
  part('board', 'u', to('u', box(1.8, 0.08, 3.4, 'pcb', [0, 0, 0])), to('u', one(...many(3, i => cyl(0.2, 0.6, 'navy', [-0.5 + i * 0.5, 0.35, -1.2]))))),
  part('mosfets', 'u', to('u', one(...many(4, i => box(0.25, 0.35, 0.1, 'black', [-0.6 + i * 0.4, 0.25, 0.3])))), to('u', one(box(1.6, 0.7, 0.08, 'alu', [0, 0.4, 0.45]), ...many(7, i => box(0.05, 0.7, 0.4, 'alu', [-0.75 + i * 0.25, 0.4, 0.68]))))),
  part('relay', 'u', ...[-0.4, 0.4].map(x => to('u', box(0.5, 0.45, 0.4, 'blue', [x, 0.27, -0.4])))),
  part('controller', 'u', to('u', box(0.4, 0.1, 0.4, 'black', [0.4, 0.1, 1.3])), to('u', cyl(0.2, 0.18, 'dark', [-0.4, 0.14, 1.3]))),
  part('front', 'f', to('f', one(box(0.9, 0.5, 0.08, mat(0x1b4f8f), [0, 1.2, 2]), box(1.1, 0.8, 0.05, 'pcb', [0, 1.2, 1.93]))), to('f', cyl(0.2, 0.15, 'green', [0, 0.4, 2.2], 'z'))),
  part('outlets', 'b', many(3, i => to('b', one(box(0.8, 0.5, 0.25, 'black', [0, 1.4 - i * 0.65, -2.1]), ...[-0.15, 0.15].map(x => cyl(0.05, 0.05, 'grey', [x, 1.4 - i * 0.65, -2.25], 'z')))))),
  part('case', 'u', to('f', pan(2.3, 4.4, 'dark', [0, 0, 2.5], [[0, 1.2, 1, 0.6], [0, 0.4, 0.22]])), to('u', one(box(2.3, 0.1, 4.7, 'dark', [0, 2.2, 0.1]))), ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', one(box(0.08, 4.4, 4.7, 'dark', [s * 1.15, 0, 0.1])))), to('d', box(2.3, 0.1, 4.7, 'dark', [0, -2.2, 0.1])), to('b', pan(2.3, 4.4, 'dark', [0, 0, -2.45], [[0, 0.75, 0.9, 1.9]]))) ] });
export const solar = () => ({ view: [5, 5, 7], parts: [
  part('cells', null, many(12, i => to('u', one(box(0.95, 0.04, 0.95, mat(0x1b3f86, { roughness: 0.25 }), [-1.5 + i % 4, 0, -1 + (i / 4 | 0)]), ...[-0.22, 0.22].map(x => box(0.03, 0.05, 0.93, 'steel', [-1.5 + i % 4 + x, 0, -1 + (i / 4 | 0)])))))),
  part('ribbons', 'u', to('u', one(...many(4, i => box(0.06, 0.02, 3, 'steel', [-1.5 + i, 0.06, 0])), ...[-1, 1].map(s => box(3.2, 0.02, 0.06, 'steel', [0, 0.06, s * 1.55]))))),
  part('eva', 'u', to('u', box(4.2, 0.04, 3.2, glass(0xffffff, 0.4), [0, 0.12, 0])), to('d', box(4.2, 0.04, 3.2, glass(0xffffff, 0.4), [0, -0.1, 0]))),
  part('glass', 'u', to('u', box(4.3, 0.1, 3.3, glass(0xbcd8f5, 0.4), [0, 0.22, 0]))),
  part('back', 'd', to('d', box(4.3, 0.05, 3.3, 'white', [0, -0.18, 0]))),
  part('frame', 'r', ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', box(0.14, 0.5, 3.5, 'alu', [s * 2.25, 0, 0]))), ...[-1, 1].map(s => to(s < 0 ? 'b' : 'f', box(4.6, 0.5, 0.14, 'alu', [0, 0, s * 1.75])))),
  part('junction', 'd', to('d', box(1, 0.1, 0.8, 'black', [0, -0.3, -0.9])), to('d', box(1.05, 0.25, 0.85, 'black', [0, -0.55, -0.9]))),
  part('bypass', 'd', many(3, i => to('d', one(cyl(0.07, 0.3, 'dark', [-0.3 + i * 0.3, -0.42, -0.9], 'z'), cyl(0.02, 0.6, 'steel', [-0.3 + i * 0.3, -0.42, -0.9], 'z'))))),
  part('cables', 'd', ...[-1, 1].map(s => to('d', one(cord(s < 0 ? 'black' : 'red', [s * 0.4, -0.6, -0.8], [s * 0.8, -0.8, 0], [s * 1.2, -0.8, 0.8]), cyl(0.14, 0.5, 'black', [s * 1.2, -0.8, 1], 'z'))))) ] });
export const inverter = () => ({ view: [4, 3, 9], open: [8, 4, 6], parts: [
  part('board', null, box(3.8, 3, 0.08, 'pcb', [0, 0, 0])),
  part('capacitors', 'f', many(4, i => to('f', cyl(0.28, 0.9, 'navy', [-1.4 + i * 0.65, 1, 0.5], 'z')))),
  part('boost', 'f', to('f', one(torus(0.42, 0.18, 'ink', [-1.2, -0.3, 0.3], 'z'), ...many(14, i => { const o = torus(0.21, 0.035, 'copper', [-1.2 + 0.42 * Math.cos(i * 0.449), -0.3 + 0.42 * Math.sin(i * 0.449), 0.3], 'x'); o.rotation.set(0, 0, i * 0.449); return o; }))), to('f', box(0.3, 0.4, 0.12, 'black', [-0.4, -0.3, 0.12]))),
  part('bridge', 'b', many(4, i => to('b', box(0.45, 0.6, 0.14, 'black', [-1.05 + i * 0.7, 0, -0.14])))),
  part('filter', 'f', to('f', one(coreEI(1, 0.9, 0.5, [0.9, -0.4, 0.35]), tube(0.27, 0.18, 0.55, 'copper', [0.9, -0.4, 0.35]))), to('f', box(0.5, 0.45, 0.4, 'yellow', [1.5, 0.6, 0.25]))),
  part('controller', 'f', to('f', box(0.5, 0.5, 0.1, 'black', [0.6, 1.1, 0.1]))),
  part('relay', 'f', ...[0.6, 1.3].map(x => to('f', box(0.45, 0.35, 0.4, 'blue', [x, -1.2, 0.25])))),
  part('heatsink', 'b', to('b', one(box(4, 3.2, 0.15, 'alu', [0, 0, -0.4]), ...many(16, i => box(0.06, 3.2, 0.6, 'alu', [-1.95 + i * 0.26, 0, -0.75]))))),
  part('display', 'f', to('f', one(box(1.2, 0.7, 0.08, mat(0x1b4f8f), [0, 0.7, 1.3]), box(1.4, 0.9, 0.05, 'pcb', [0, 0.7, 1.22])))),
  part('case', 'u', to('f', pan(4.4, 3.9, 'white', [0, -0.2, 1.5], [[0, 0.9, 1.2, 0.7]])), ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', box(0.1, 3.9, 1.8, 'white', [s * 2.2, -0.2, 0.6]))), to('u', box(4.4, 0.1, 1.8, 'white', [0, 1.75, 0.6])), to('d', one(box(4.4, 0.1, 1.8, 'white', [0, -2.15, 0.6])))),
  part('connectors', 'd', ...[-1.6, -1.1].map((x, i) => to('d', cyl(0.13, 0.5, i ? 'black' : 'red', [x, -2.4, 0.5]))), to('d', cyl(0.25, 0.5, 'dark', [1.3, -2.4, 0.5]))) ] });
export const stabilizer = () => ({ view: [5, 4, 8], open: [7, 5, 7], parts: [
  part('core', null, torus(1.05, 0.38, 'iron', [0, 0, 0])),
  part('winding', 'u', to('u', one(...many(48, i => { const t = i * 0.1309, o = torus(0.45, 0.035, 'copper', [1.05 * Math.cos(t), 0, 1.05 * Math.sin(t)], 'x'); o.rotation.set(0, -t + Math.PI / 2, -Math.PI / 2, 'YXZ'); return o; })))),
  part('brush', 'u', to('u', one(box(1.15, 0.12, 0.25, 'alu', [0.6, 0.75, 0]), cyl(0.2, 0.3, 'alu', [0, 0.75, 0]))), to('u', box(0.25, 0.25, 0.15, 'ink', [1.05, 0.58, 0]))),
  part('servo', 'u', to('u', cyl(0.08, 1.6, 'steel', [0, 1.2, 0])), motorSet('u', [0, 1.7, 0], 0.4, 0.5, 'y')),
  part('buck', 'b', to('b', coreEI(1.8, 1.6, 0.8, [0, 0.2, -2.1])), to('b', one(tube(0.5, 0.3, 1, 'red', [0, 0.2, -2.1])))),
  part('board', 'r', to('r', one(box(0.08, 1.4, 1.6, 'pcb', [1.9, 0.6, 0]), ...many(3, i => box(0.25, 0.3, 0.3, i ? 'black' : 'blue', [2.05, 0.9 - i * 0.4, 0.2]))))),
  part('limits', 'l', ...[-0.4, 0.4].map(z => to('l', one(box(0.25, 0.4, 0.3, 'black', [-1.75, 0.8, z]), box(0.2, 0.05, 0.1, 'steel', [-1.55, 1.02, z]))))),
  part('breaker', 'l', to('l', one(box(0.5, 1, 0.4, 'white', [-1.8, -0.3, -1.9]), box(0.15, 0.25, 0.15, 'blue', [-1.8, -0.2, -1.63])))),
  part('meters', 'f', ...[-0.8, 0.8].map(x => to('f', one(box(1, 0.8, 0.15, 'white', [x, 1.2, 1.9]), box(0.03, 0.5, 0.03, 'red', [x + 0.1, 1.2, 2]))))),
  part('case', 'u', to('f', pan(4.6, 4, 'grey', [0, 0.7, 2.2], [[-0.8, 0.5, 0.9, 0.7], [0.8, 0.5, 0.9, 0.7]])), ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', one(box(0.08, 4, 5.2, 'grey', [s * 2.3, 0.7, -0.4]), ...vent(6, 0.1, [s * 2.36, 0.4, 0])))), to('u', box(4.6, 0.1, 5.2, 'grey', [0, 2.7, -0.4])), to('d', box(4.6, 0.12, 5.2, 'dark', [0, -1.3, -0.4]))) ] });
export const evcharger = () => ({ view: [4, 3, 9], open: [8, 3, 6], parts: [
  part('board', null, box(2, 2.4, 0.08, 'pcb', [0, 0.3, 0])),
  part('contactor', 'f', to('f', one(box(0.9, 0.7, 0.6, 'dark', [-0.4, 0.9, 0.35]), ...many(3, i => cyl(0.08, 0.1, 'gold', [-0.7 + i * 0.3, 1.3, 0.35]))))),
  part('leak', 'f', to('f', torus(0.35, 0.12, 'ink', [0.5, -0.4, 0.3], 'z')), to('f', one(...['brown', 'blue'].map((c, i) => cyl(0.09, 1.2, c, [0.42 + i * 0.17, -0.4, 0.3], 'z'))))),
  part('pilot', 'f', to('f', box(0.45, 0.45, 0.1, 'black', [-0.5, -0.4, 0.1])), to('f', one(box(0.6, 0.35, 0.12, 'steel', [0.5, 0.9, 0.1])))),
  part('meter', 'f', to('f', one(box(0.6, 0.45, 0.35, 'blue', [-0.4, 0.2, 0.22])))),
  part('terminals', 'd', to('d', one(...['brown', 'blue', 'green'].map((c, i) => box(0.35, 0.5, 0.45, c, [-0.4 + i * 0.4, -1.3, 0.2]))))),
  part('light', 'f', to('f', one(torus(0.5, 0.06, 'green', [0, 0.9, 1.1], 'z'), cyl(0.42, 0.06, 'pcb', [0, 0.9, 1.05], 'z')))),
  part('case', 'f', to('f', pan(2.8, 4, 'white', [0, 0, 1.35], [[0, 0.9, 0.6]])), to('b', shell(2.8, 4, 1.6, 'dark', [0, 0, 0.45])), scr4('f', 1.2, 1.8, 1.45, 0.6)),
  part('cable', 'd', to('d', one(cyl(0.2, 0.4, 'rubber', [0, -2.3, 0.4]), wire([[0, -2.4, 0.4], [0, -3.3, 0.5], [1.5, -3.6, 0.6], [2.6, -2.6, 0.6], [2.8, -1.4, 0.6]], 0.15, 'black')))),
  part('plug', 'r', to('r', one(cyl(0.55, 0.8, 'ink', [2.8, -0.7, 0.6]), wire([[2.8, -0.9, 0.6], [2.9, -1.3, 0.6], [2.8, -1.7, 0.6]], 0.22, 'ink'))), to('u', one(...many(7, i => cyl(i ? 0.07 : 0.09, 0.4, 'gold', [2.8 + (i ? 0.33 * Math.cos(i * 1.047) : 0), -0.2, 0.6 + (i ? 0.33 * Math.sin(i * 1.047) : 0)]))))) ] });
export const bldc = () => ({ view: [4, 3, 8], open: [7, 4, 7], spin: ['rotor', 'magnets'], axis: 'z', parts: [
  part('stator', null, one(tube(0.6, 0.35, 0.8, 'iron', [0, 0, 0], 'z'), ...ringZ(12, 0.95, 0, () => box(0.7, 0.18, 0.8, 'iron', [0, 0, 0])), ...ringZ(12, 1.3, 0, () => box(0.1, 0.5, 0.8, 'iron', [0, 0, 0])))),
  part('windings', 'f', ...['red', 'yellow', 'blue'].map((c, k) => to('f', one(...many(4, j => { const t = (k + j * 3) / 12 * 6.2832, o = box(0.42, 0.34, 1, c, [0.95 * Math.cos(t), 0.95 * Math.sin(t), 0]); o.rotation.z = t; return o; }))))),
  part('hall', 'b', to('b', one(tube(1.1, 0.5, 0.06, 'pcb', [0, 0, -0.65], 'z'), ...many(3, i => box(0.18, 0.12, 0.12, 'black', [0.95 * Math.cos(i * 0.7), 0.95 * Math.sin(i * 0.7), -0.56]))))),
  part('magnets', 'f', many(2, k => to(k ? 'r' : 'l', one(...ringZ(14, 1.5, 0, () => box(0.12, 0.6, 0.9, 'grey', [0, 0, 0])).filter((_, i) => i % 2 === k).map(o => { o.material = mat(k ? 0xd9483b : 0x3a78d0); return o; }))))),
  part('rotor', 'f', to('f', one(tube(1.72, 1.6, 1.1, 'dark', [0, 0, 0.05], 'z'), tube(1.72, 1.2, 0.1, 'dark', [0, 0, 0.65], 'z'), ...ringZ(6, 0.8, 0.65, () => box(1, 0.25, 0.1, 'dark', [0, 0, 0])))), to('f', cyl(0.12, 2.6, 'steel', [0, 0, 0.3], 'z'))),
  part('bearings', 'b', bearing('f', [0, 0, 0.45], 0.33, 0.13, 0.18), bearing('b', [0, 0, -0.45], 0.33, 0.13, 0.18)),
  part('mount', 'b', to('b', one(cyl(1.2, 0.12, 'alu', [0, 0, -0.95], 'z'), tube(0.36, 0.33, 0.5, 'alu', [0, 0, -0.7], 'z'))), many(4, i => screw('b', [0.9 * Math.cos(i * 1.57), 0.9 * Math.sin(i * 1.57), -1.05], 0.4, 0.06))),
  part('esc', 'd', to('d', one(box(1.5, 0.12, 1, 'pcb', [0, -2.3, -0.6]), ...many(6, i => box(0.25, 0.1, 0.25, 'black', [-0.45 + i % 3 * 0.45, -2.2, -0.8 + (i / 3 | 0) * 0.4])))), to('d', one(...['red', 'yellow', 'blue'].map((c, i) => cord(c, [-0.3 + i * 0.3, -1.1, -0.8], [-0.4 + i * 0.4, -1.7, -1.1], [-0.4 + i * 0.4, -2.2, -0.9]))))) ] });
export const stepper = () => { const tooth = (r, n, z, l, c, a0 = 0) => one(cyl(r, l, c, [0, 0, z], 'z'), ...ringZ(n, r, z, () => box(0.1, 0.06, l, c, [0, 0, 0]), a0)); return { view: [5, 4, 8], spin: ['cups', 'magnet', 'shaft'], axis: 'z', parts: [
  part('magnet', null, cyl(0.6, 0.3, 'red', [0, 0, 0], 'z')),
  part('cups', 'f', to('f', tooth(0.78, 40, 0.45, 0.5, 'steel')), to('b', tooth(0.78, 40, -0.45, 0.5, 'steel', 0.0785))),
  part('shaft', 'f', to('f', cyl(0.16, 4, 'steel', [0, 0, 0.7], 'z'))),
  part('bearings', 'f', bearing('f', [0, 0, 1.15], 0.45, 0.17, 0.22), bearing('b', [0, 0, -1.15], 0.45, 0.17, 0.22)),
  part('stator', 'u', to('u', one(pan(3.4, 3.4, 'iron', [0, 0, 0], [[0, 0, 1.5]], 1.3), ...ringZ(8, 1.2, 0, () => box(0.65, 0.25, 1.3, 'iron', [0, 0, 0]))))),
  part('coils', 'r', ...[0, 1].map(k => to(k ? 'r' : 'l', one(...ringZ(8, 1.22, 0, i => box(0.4, 0.5, 1.6, i % 2 ? 'copper' : 'blue', [0, 0, 0])).filter((_, i) => i % 2 === k))))),
  part('caps', 'f', to('f', one(pan(3.4, 3.4, 'alu', [0, 0, 1.45], [[0, 0, 0.3]], 0.4), cyl(0.85, 0.1, 'alu', [0, 0, 1.7], 'z'))), to('b', pan(3.4, 3.4, 'alu', [0, 0, -1.45], [], 0.4))),
  part('bolts', 'b', scr4('b', 1.45, 1.45, -1.7, 3.2, 0.08)),
  part('wires', 'd', to('d', one(...['red', 'blue', 'green', 'black'].map((c, i) => cord(c, [-0.3 + i * 0.2, -1.7, -1.2], [-0.4 + i * 0.27, -2.4, -1.3], [-0.5 + i * 0.33, -3, -1]))))) ] }; };
export const servo = () => ({ view: [5, 4, 8], parts: [
  part('motor', null, to('d', one(cyl(0.55, 1.4, 'steel', [-0.7, -0.7, 0]), cyl(0.07, 0.4, 'steel', [-0.7, 0.2, 0])))),
  part('pot', 'd', to('d', one(cyl(0.45, 0.35, 'blue', [0.8, -0.3, 0]), cyl(0.1, 0.5, 'gold', [0.8, 0.05, 0]), ...many(3, i => box(0.06, 0.3, 0.03, 'steel', [0.65 + i * 0.15, -0.6, 0.3]))))),
  part('pcb', 'd', to('d', one(box(2.4, 0.08, 1.2, 'pcb', [0, -1.7, 0]), box(0.5, 0.12, 0.4, 'black', [-0.4, -1.8, 0]), ...many(4, i => box(0.18, 0.1, 0.2, 'black', [0.2 + i * 0.25, -1.8, 0.2]))))),
  part('plate', 'u', to('u', one(box(3, 0.12, 1.5, 'black', [0, 0.35, 0])))),
  part('gears', 'u', to('u', gear(0.18, 0.3, 9, 'gold', [-0.7, 0.6, 0])), to('u', one(gear(0.5, 0.12, 24, 'steel', [-0.05, 0.62, 0]), gear(0.2, 0.2, 10, 'steel', [-0.05, 0.78, 0]))), to('u', one(gear(0.5, 0.14, 24, 'gold', [-0.6, 0.98, 0]), gear(0.2, 0.2, 10, 'gold', [-0.6, 1.14, 0]))), to('u', one(gear(0.6, 0.16, 28, 'steel', [0.8, 1.15, 0]), cyl(0.2, 1, 'steel', [0.8, 1.7, 0])))),
  part('bearing', 'u', bearing('u', [0.8, 1.85, 0], 0.42, 0.21, 0.18)),
  part('case', 'u', to('u', one(box(3, 0.12, 1.5, 'navy', [0, 1.7, 0]), ...[-1, 1].flatMap(s => [box(3, 1.2, 0.08, 'navy', [0, 1.1, s * 0.75]), box(0.08, 1.2, 1.5, 'navy', [s * 1.5, 1.1, 0])]))), to('r', one(...[-1, 1].map(s => box(3, 2.2, 0.08, 'navy', [0, -0.75, s * 0.75])), ...[-1, 1].map(s => box(0.5, 0.15, 1.5, 'navy', [s * 1.75, 0, 0])))), to('d', box(3, 0.12, 1.5, 'navy', [0, -2, 0]))),
  part('horn', 'u', to('u', one(cyl(0.32, 0.25, 'white', [0.8, 2.25, 0]), box(1.9, 0.12, 0.35, 'white', [1.6, 2.3, 0]))), screw('u', [0.8, 2.5, 0], 0.5, 0.08)),
  part('screws', 'd', ...[[1.3, 0.6], [-1.3, 0.6], [1.3, -0.6], [-1.3, -0.6]].map(([x, z]) => screw('d', [x, -2.1, z], 3.2, 0.06))),
  part('cable', 'l', to('l', one(...['red', 'brown', 'orange'].map((c, i) => cord(c, [-1.4, -1.6, -0.15 + i * 0.15], [-2.4, -1.7, -0.2 + i * 0.2], [-3.2, -1.3, -0.2 + i * 0.2])), box(0.5, 0.25, 0.7, 'black', [-3.4, -1.3, 0])))) ] });
export const softstart = () => ({ view: [4, 3, 9], open: [8, 4, 6], parts: [
  part('heatsink', null, one(box(3, 4, 0.2, 'alu', [0, 0, -0.6]), ...many(13, i => box(0.08, 4, 0.8, 'alu', [-1.45 + i * 0.24, 0, -1.1])))),
  part('thyristors', 'f', many(3, i => to('f', one(box(0.75, 1.6, 0.45, 'black', [-0.95 + i * 0.95, 0.2, -0.25]), ...[-0.5, 0.5].map(y => cyl(0.12, 0.1, 'gold', [-0.95 + i * 0.95, 0.2 + y, 0.02], 'z')))))),
  part('bypass', 'f', many(3, i => to('f', one(box(0.7, 0.8, 0.5, 'cream', [-0.95 + i * 0.95, -1.2, 0.3]), box(0.4, 0.1, 0.1, 'copper', [-0.95 + i * 0.95, -0.75, 0.3]))))),
  part('ct', 'f', ...[-0.95, 0.95].map(x => to('f', torus(0.3, 0.1, 'blue', [x, -1.2, 0.85], 'z')))),
  part('busbars', 'u', many(3, i => to('u', one(box(0.35, 1.2, 0.1, 'copper', [-0.95 + i * 0.95, 1.7, 0.2]), cyl(0.1, 0.12, 'steel', [-0.95 + i * 0.95, 2.1, 0.28], 'z'))))),
  part('control', 'f', board('f', 2.6, 1.6, [0, 0.6, 0.9])),
  part('fan', 'd', to('d', (() => { const g = one(shell(1.8, 1.8, 0.4, 'black', [0, 0, 0], 0.06), fanZ(7, 0.8, 'dark', [0, 0, 0])); g.rotation.x = Math.PI / 2; g.position.set(0, -2.3, -0.9); return g; })())),
  part('panel', 'f', to('f', one(box(1.3, 0.8, 0.12, 'dark', [0, 0.9, 1.7]), box(1, 0.35, 0.05, mat(0x1e7a4c), [0, 1.05, 1.78]), ...many(3, i => box(0.22, 0.15, 0.06, 'grey', [-0.35 + i * 0.35, 0.67, 1.78]))))),
  part('case', 'f', to('f', pan(3.2, 4.2, 'grey', [0, 0, 1.55], [[0, 0.9, 1.3, 0.8]])), ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', box(0.08, 4.2, 2.1, 'grey', [s * 1.6, 0, 0.5]))), scr4('f', 1.4, 1.9, 1.65, 0.5)) ] });
export const elevator = () => ({ view: [6, 3, 9], parts: [
  part('sheave', null, to('f', one(torus(0.8, 0.1, 'iron', [0, 3, 0], 'z'), tube(0.78, 0.6, 0.3, 'iron', [0, 3, 0], 'z'), ...many(5, i => { const o = box(0.7, 0.1, 0.1, 'iron', [0.35 * Math.cos(i * 1.257), 3 + 0.35 * Math.sin(i * 1.257), 0]); o.rotation.z = i * 1.257; return o; })))),
  part('motor', 'b', motorSet('b', [0, 3, -1], 0.6, 0.9, 'z', 'navy')),
  part('brake', 'f', to('f', cyl(0.5, 0.12, 'steel', [0, 3, 0.5], 'z')), ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', box(0.25, 0.7, 0.3, 'red', [s * 0.65, 3, 0.5])))),
  part('ropes', 'l', to('l', one(...many(3, i => cyl(0.03, 3.6, 'dark', [-0.85, 1.2, -0.12 + i * 0.12])))), to('r', one(...many(3, i => cyl(0.03, 2.6, 'dark', [0.85, 1.7, -0.12 + i * 0.12]))))),
  part('cabin', 'd', to('d', one(shell(2.2, 2.6, 2, glass(0xc9d2de, 0.75), [-0.85, -1.9, 0], 0.08), box(1.4, 0.1, 0.2, 'orange', [-0.85, -0.45, 0])))),
  part('doors', 'f', ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', one(box(1, 2.3, 0.08, 'steel', [-0.85 + s * 0.52, -1.95, 1.2])))), motorSet('f', [-0.85, -0.5, 1.2], 0.18, 0.4, 'x').slice(0, 1)),
  part('counter', 'r', to('r', one(...many(6, i => box(0.8, 0.22, 1, 'iron', [1.4, -0.9 + i * 0.24, 0])), box(0.08, 1.7, 1.1, 'yellow', [0.98, -0.3, 0]), box(0.08, 1.7, 1.1, 'yellow', [1.82, -0.3, 0])))),
  part('governor', 'l', to('l', one(torus(0.35, 0.06, 'yellow', [-2.4, 3, 0], 'z'), cyl(0.02, 5.5, 'dark', [-2.75, 0.2, 0]))), to('l', one(...[-0.3, 0.3].map(z => box(0.3, 0.4, 0.2, 'red', [-2.1, -3.4, z]))))),
  part('rails', 'b', ...[-2.05, 0.35].map(x => to('b', one(box(0.1, 6.2, 0.3, 'steel', [x, -0.6, -1.3]), box(0.35, 6.2, 0.06, 'steel', [x, -0.6, -1.45]))))),
  part('buffer', 'd', to('d', one(helix(0.3, 0.7, 5, 0.06, 'steel', [-0.85, -3.8, 0]), cyl(0.4, 0.08, 'dark', [-0.85, -4.2, 0])))),
  part('controller', 'b', to('b', one(shell(1.3, 1.8, 0.5, 'grey', [2, 3, -1]), box(1, 0.6, 0.1, 'pcb', [2, 3.4, -1.1]), ...many(3, i => box(0.28, 0.4, 0.3, 'black', [1.65 + i * 0.35, 2.6, -1.05]))))) ] });
export const welder = () => ({ view: [5, 3, 8], open: [8, 5, 6], parts: [
  part('igbt', null, to('u', one(box(1.6, 0.1, 1.2, 'pcb', [0, 0, 0]), ...many(4, i => box(0.28, 0.12, 0.4, 'black', [-0.55 + i * 0.37, 0.12, 0]))))),
  part('rectifier', 'l', to('l', one(box(0.7, 0.35, 0.7, 'black', [-1.5, 0.1, 0]), ...many(4, i => box(0.08, 0.15, 0.15, 'steel', [-1.7 + (i % 2) * 0.4, 0.35, -0.2 + (i / 2 | 0) * 0.4])))), ...[-0.35, 0.35].map(z => to('l', cyl(0.32, 0.9, 'navy', [-2.2, 0.4, z * 1.1])))),
  part('transformer', 'r', to('r', one(box(1.1, 0.25, 0.9, 'ink', [1.6, -0.2, 0]), box(1.1, 0.25, 0.9, 'ink', [1.6, 0.8, 0]), ...[-0.42, 0.42].map(x => box(0.25, 0.8, 0.9, 'ink', [1.6 + x, 0.3, 0])))), to('f', tube(0.28, 0.12, 0.65, 'copper', [1.6, 0.3, 0]))),
  part('diodes', 'r', many(3, i => to('r', box(0.35, 0.4, 0.12, 'black', [2.5, 0.2, -0.4 + i * 0.4])))),
  part('choke', 'r', to('r', one(torus(0.35, 0.15, 'yellow', [3.2, 0.2, 0], 'x'), ...many(8, i => { const o = cyl(0.045, 0.45, 'copper', [3.2, 0.2 + 0.35 * Math.cos(i * 0.785), 0.35 * Math.sin(i * 0.785)], 'x'); return o; })))),
  part('heatsink', 'd', to('d', one(box(3.6, 0.12, 1.4, 'alu', [0.9, -0.5, 0]), ...many(12, i => box(3.6, 0.5, 0.05, 'alu', [0.9, -0.8, -0.65 + i * 0.118]))))),
  part('fan', 'l', to('l', (() => { const g = one(shell(1.9, 1.9, 0.4, 'black', [0, 0, 0], 0.06), fanZ(7, 0.85, 'dark', [0, 0, 0])); g.rotation.y = Math.PI / 2; g.position.set(-3.1, 0.1, 0); return g; })())),
  part('control', 'u', board('u', 2, 1.2, [0.6, 1.4, 0]), to('r', cyl(0.3, 0.3, 'orange', [4, 0.9, 0], 'x'))),
  part('outputs', 'r', ...[-0.6, 0.6].map((z, i) => to('r', one(tube(0.25, 0.13, 0.5, i ? 'red' : 'ink', [4.1, -0.6, z], 'x'), cyl(0.12, 0.4, 'gold', [4, -0.6, z], 'x'))))),
  part('leads', 'r', to('r', one(cord('black', [4.6, -0.6, 0.6], [5.3, -0.8, 0.9], [5.6, 0.2, 1.2]), box(0.3, 1.1, 0.25, 'red', [5.6, 0.7, 1.2]), cyl(0.05, 1.3, 'grey', [6.1, 1.2, 1.2], 'x')))),
  part('case', 'u', to('u', one(box(7.2, 0.08, 2.3, 'orange', [0.4, 2.1, 0]), ...[-1, 1].map(s => box(7.2, 3.3, 0.06, 'orange', [0.4, 0.45, s * 1.15])), wire([[-1.5, 2.1, 0], [-1.3, 2.7, 0], [2, 2.7, 0], [2.2, 2.1, 0]], 0.13, 'black'))), to('d', box(7.2, 0.1, 2.3, 'dark', [0.4, -1.25, 0]))) ] });
export const meter = () => ({ view: [4, 2, 9], open: [8, 3, 6], parts: [
  part('board', null, box(2.6, 3.2, 0.08, 'pcb', [0, 0.3, 0])),
  part('shunt', 'b', to('b', one(box(1, 0.35, 0.12, mat(0xb9966a), [-0.6, -0.9, -0.4]), ...[-1.15, -0.05].map(x => box(0.25, 1.4, 0.12, 'copper', [x, -1.3, -0.4]))))),
  part('divider', 'f', many(4, i => to('f', one(cyl(0.07, 0.32, 'cream', [0.4 + i * 0.22, -0.9, 0.15]), cyl(0.02, 0.6, 'steel', [0.4 + i * 0.22, -0.9, 0.15]))))),
  part('chip', 'f', to('f', box(0.6, 0.6, 0.1, 'black', [-0.4, 0, 0.1])), to('f', box(0.3, 0.12, 0.14, 'steel', [0.5, 0, 0.1]))),
  part('supply', 'f', to('f', box(0.6, 0.4, 0.4, 'yellow', [0.8, -0.35, 0.25])), to('f', cyl(0.2, 0.4, 'navy', [0.8, 0.4, 0.25], 'z'))),
  part('relay', 'b', to('b', one(box(0.9, 0.8, 0.45, 'white', [0.7, -0.6, -0.4])))),
  part('comm', 'f', to('f', one(box(0.7, 0.5, 0.1, 'pcb', [-0.8, 0.8, 0.15]), box(0.4, 0.3, 0.08, 'steel', [-0.8, 0.8, 0.22]))), to('f', one(cyl(0.2, 0.08, 'steel', [0.9, 0.95, 0.12], 'z')))),
  part('display', 'f', to('f', one(box(2, 0.6, 0.12, mat(0xa9bfa0), [0, 1.4, 0.35]), ...many(6, i => box(0.16, 0.35, 0.03, 'ink', [-0.75 + i * 0.3, 1.4, 0.43])))), to('f', cyl(0.07, 0.15, 'red', [0.9, 0.85, 0.4], 'z'))),
  part('terminals', 'd', many(4, i => to('d', one(box(0.55, 0.8, 0.9, 'dark', [-0.95 + i * 0.63, -2.1, 0]), cyl(0.12, 0.1, 'gold', [-0.95 + i * 0.63, -2, 0.48], 'z'))))),
  part('case', 'f', to('f', one(pan(3.1, 3.7, glass(0xdfe8f2, 0.45), [0, 0.3, 0.95], [], 0.08))), to('f', pan(3.1, 1.1, 'grey', [0, -2.15, 0.95], [], 0.1)), to('b', shell(3.1, 4.9, 1.6, 'grey', [0, -0.2, 0], 0.1))),
  part('seal', 'f', ...[-1.35, 1.35].map(x => to('f', one(cyl(0.12, 0.12, 'red', [x, -1.4, 1.1], 'z'), torus(0.15, 0.02, 'steel', [x, -1.25, 1.1], 'z'))))) ] });
export const smoke = () => ({ view: [5, -4, 7], parts: [
  part('pcb', null, cyl(1.7, 0.08, 'pcb', [0, 0, 0])),
  part('led', 'd', to('d', one(cyl(0.12, 0.35, 'red', [-0.5, -0.35, 0.3], 'x'), box(0.4, 0.3, 0.3, 'ink', [-0.55, -0.35, 0.3])))),
  part('photo', 'd', to('d', one(cyl(0.12, 0.35, 'black', [0.35, -0.35, -0.35], 'z'), box(0.3, 0.3, 0.4, 'ink', [0.35, -0.35, -0.4])))),
  part('chamber', 'd', to('d', one(...many(18, i => { const t = i / 18 * 6.283, o = box(0.35, 0.6, 0.05, 'black', [0.95 * Math.cos(t), -0.4, 0.95 * Math.sin(t)]); o.rotation.y = -t + 0.8; return o; }), cyl(1.1, 0.06, 'black', [0, -0.72, 0]))), to('d', tube(1.2, 1.17, 0.5, glass(0xd5dbe4, 0.6), [0, -0.4, 0]))),
  part('chip', 'u', to('u', box(0.6, 0.12, 0.4, 'black', [0.5, 0.1, -0.7])), to('u', cyl(0.12, 0.3, 'navy', [-0.2, 0.2, -1]))),
  part('horn', 'd', to('d', one(cyl(0.4, 0.05, 'gold', [1.25, -0.25, 0.85]), tube(0.45, 0.38, 0.3, 'dark', [1.25, -0.4, 0.85])))),
  part('battery', 'u', to('u', one(box(1.5, 0.5, 0.8, 'ink', [0, 0.45, 0.4]), ...[-0.15, 0.15].map(z => cyl(0.1, 0.1, 'steel', [0.8, 0.45, 0.4 + z], 'x'))))),
  part('button', 'd', to('d', cyl(0.35, 0.25, 'white', [-1.05, -1, -0.6])), spring('d', 0.12, 0.3, [-1.05, -0.6, -0.6])),
  part('cover', 'd', to('d', one(cyl(1.95, 0.2, 'white', [0, -1.15, 0], 'y', 1.4), ...many(24, i => { const t = i / 24 * 6.283; return box(0.08, 0.9, 0.08, 'white', [1.95 * Math.cos(t), -0.6, 1.95 * Math.sin(t)]); }), tube(2, 1.9, 0.2, 'white', [0, -0.1, 0])))),
  part('base', 'u', to('u', one(cyl(2, 0.12, 'cream', [0, 0.9, 0]), tube(2, 1.9, 0.5, 'cream', [0, 0.65, 0]))), ...[-1, 1].map(s => screw('d', [s * 1.2, 0.7, 0], 0.7, 0.08))) ] });
export const bell = () => ({ view: [4, 3, 8], parts: [
  part('core', null, cyl(0.16, 2.2, 'iron', [0, 0, 0], 'x')),
  part('coil', 'u', to('u', one(helix(0.38, 1.4, 22, 0.05, 'copper', [0, 0, 0], 'x'), ...[-0.8, 0.8].map(x => tube(0.5, 0.2, 0.06, 'cream', [x, 0, 0], 'x'))))),
  part('plunger', 'r', to('r', one(cyl(0.13, 0.7, 'steel', [1.5, 0, 0], 'x'), cyl(0.2, 0.15, 'cream', [1.9, 0, 0], 'x'))), to('l', one(cyl(0.13, 0.7, 'steel', [-1.5, 0, 0], 'x'), cyl(0.2, 0.15, 'cream', [-1.9, 0, 0], 'x')))),
  part('spring', 'l', spring('l', 0.24, 0.5, [-1.25, 0, 0], 'x', 5)),
  part('ding', 'r', to('r', box(0.12, 3.6, 1.1, 'gold', [2.25, 0, 0]))), part('dong', 'l', to('l', box(0.12, 3, 1.1, 'gold', [-2.25, 0, 0]))),
  part('rubber', 'u', ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', one(...[-1.2, 1.2].map(y => cyl(0.12, 0.3, 'rubber', [s * 2.02, y, 0], 'x')))))),
  part('transformer', 'd', to('d', one(coreEI(1.2, 1, 0.7, [0, -1.7, 0]), tube(0.33, 0.2, 0.6, 'red', [0, -1.7, 0]))), to('d', one(...['red', 'blue'].map((c, i) => cord(c, [-0.3 + i * 0.6, -1.2, 0.4], [-0.5 + i, -0.8, 0.5], [-0.6 + i * 1.2, -0.4, 0.3]))))),
  part('button', 'f', to('f', one(box(0.9, 1.3, 0.12, 'white', [0, -1.6, 2]), cyl(0.28, 0.2, 'orange', [0, -1.6, 2.15], 'z'))), spring('f', 0.15, 0.3, [0, -1.6, 1.7], 'z', 4), to('f', one(...[-0.12, 0.12].map(x => box(0.15, 0.5, 0.04, 'copper', [x, -1.6, 1.45]))))),
  part('case', 'u', to('b', one(box(5, 4.8, 0.12, 'white', [0, -0.2, -0.9]))), to('f', one(pan(5, 4.8, 'white', [0, -0.2, 1], many(5, i => [-1.2 + i * 0.6, 1.5, 0.2, 1])), ...[-1, 1].map(s => box(0.1, 4.8, 1.7, 'white', [s * 2.5, -0.2, 0.2]))))) ] });
export const lock = () => ({ view: [5, 3, 8], parts: [
  part('plunger', null, one(cyl(0.2, 1.8, 'steel', [0, 0, 0], 'x'), box(0.12, 0.5, 0.3, 'steel', [0.95, 0.1, 0]))),
  part('coil', 'u', to('u', one(helix(0.42, 1.2, 18, 0.05, 'copper', [-0.3, 0, 0], 'x'), ...[-1, 0.4].map(x => tube(0.55, 0.24, 0.07, 'cream', [x, 0, 0], 'x'))))),
  part('yoke', 'b', to('b', one(box(1.7, 1.3, 0.1, 'iron', [-0.3, 0, -0.65]), ...[-1.12, 0.52].map(x => box(0.08, 1.3, 1.2, 'iron', [x, 0, 0]))))),
  part('spring', 'l', spring('l', 0.17, 0.6, [-1.5, 0, 0], 'x', 6)),
  part('lever', 'r', to('r', one(box(0.2, 1.5, 0.25, 'gold', [1.15, 0.5, 0]), cyl(0.1, 0.5, 'steel', [1.15, 1.1, 0], 'z')))),
  part('bolt', 'r', to('r', one(box(1.2, 0.7, 0.5, 'steel', [1.9, 0.2, 0]))), spring('r', 0.15, 0.5, [1.45, -0.4, 0], 'x', 5)),
  part('strike', 'r', to('r', one(pan(0.8, 2.2, 'alu', [0, 0, 0], [[0, 0.1, 0.45, 0.8]], 0.1).rotateY(Math.PI / 2).translateZ(2.9))), ...[-0.8, 0.8].map(y => screw('l', [2.75, y, 0], 0.5, 0.07))),
  part('sensor', 'd', to('d', one(cyl(0.09, 0.6, glass(0xdfe8f2, 0.7), [1.6, -0.9, 0], 'x'), ...[-1, 1].map(s => box(0.25, 0.03, 0.06, 'steel', [1.6 + s * 0.12, -0.9, 0])))), to('d', box(0.5, 0.2, 0.2, 'dark', [1.6, -1.2, 0]))),
  part('board', 'd', board('f', 1.6, 0.9, [-0.4, -1.4, 0.1], 2).map(o => to('d', o)), to('d', one(cyl(0.06, 0.25, 'dark', [-1.4, -1.3, 0.2], 'x')))),
  part('keypad', 'f', to('f', one(box(1.6, 2.2, 0.15, 'ink', [0, 0, 1.9]), ...many(12, i => cyl(0.16, 0.08, 'grey', [-0.45 + i % 3 * 0.45, 0.7 - (i / 3 | 0) * 0.45, 2.02], 'z'))))),
  part('case', 'u', to('f', pan(4.2, 3.6, 'steel', [0.3, -0.3, 1], [], 0.08)), to('b', shell(4.2, 3.6, 1.7, 'steel', [0.3, -0.3, 0.05], 0.08)), scr4('f', 1.9, 1.6, 1.1, 0.5, 0.07, [0.3, -0.3])) ] });
export const speaker = () => ({ view: [5, 3, 7], open: [7, 3, 6], parts: [
  part('voice', null, one(helix(0.52, 0.5, 9, 0.03, 'copper', [0, 0, 0], 'z'), tube(0.49, 0.46, 0.9, 'cream', [0, 0, 0.15], 'z'))),
  part('spider', 'f', to('f', one(...many(5, i => torus(0.6 + i * 0.13, 0.045, 'yellow', [0, 0, 0.55], 'z'))))),
  part('cone', 'f', to('f', (() => { const g = new T.CylinderGeometry(1.75, 0.55, 1.1, 40, 1, true); const o = new T.Mesh(g, mat(0x39424f)); o.rotation.x = Math.PI / 2; o.position.z = 1.2; return o; })())),
  part('surround', 'f', to('f', torus(1.88, 0.14, 'rubber', [0, 0, 1.8], 'z'))),
  part('dome', 'f', to('f', (() => { const o = new T.Mesh(new T.SphereGeometry(0.6, 24, 10, 0, 6.2832, 0, Math.PI / 2), mat(0x20262f)); o.rotation.x = Math.PI / 2; o.position.z = 1.05; return o; })())),
  part('frame', 'b', to('f', one(torus(2.1, 0.13, 'dark', [0, 0, 1.85], 'z'))), to('b', one(...many(6, i => { const t = i / 6 * 6.283; return wire([[1.1 * Math.cos(t), 1.1 * Math.sin(t), -0.2], [1.6 * Math.cos(t), 1.6 * Math.sin(t), 0.6], [2.05 * Math.cos(t), 2.05 * Math.sin(t), 1.7]], 0.09, 'dark'); }), tube(1.25, 0.62, 0.1, 'dark', [0, 0, -0.25], 'z')))),
  part('plate', 'b', to('b', tube(1.15, 0.58, 0.15, 'steel', [0, 0, -0.42], 'z'))),
  part('magnet', 'b', to('b', tube(1.4, 0.75, 0.6, 'ink', [0, 0, -0.85], 'z'))),
  part('pole', 'b', to('b', one(cyl(0.42, 1.2, 'steel', [0, 0, -0.75], 'z'), cyl(1.2, 0.15, 'steel', [0, 0, -1.3], 'z')))),
  part('terminals', 'd', to('d', one(box(0.7, 0.4, 0.08, 'brown', [0, -1.75, 0.2]), ...[-0.2, 0.2].map(x => box(0.12, 0.4, 0.04, 'gold', [x, -1.95, 0.25])))), to('d', one(...['red', 'black'].map((c, i) => cord(c, [-0.2 + i * 0.4, -2.1, 0.25], [-0.3 + i * 0.6, -2.6, 0], [-0.4 + i * 0.8, -3, -0.6]))))) ] });
