// الحماية والتحكم: فيوز، قاطع، RCD، مرحل حراري، ريليه، كونتاكتور، PLC.
import { ball, box, cyl, flat, glass, helix, many, m, mat, nut, one, part, screw, T, to, torus, tube, wire } from './kit.js';

export function fuse() {
  const strip = flat([[-2.3, -0.3], [-1.1, -0.3], [-1, -0.08], [-0.9, -0.3], [-0.1, -0.3], [0, -0.08], [0.1, -0.3], [0.9, -0.3], [1, -0.08], [1.1, -0.3], [2.3, -0.3], [2.3, 0.3], [1.1, 0.3], [1, 0.08], [0.9, 0.3], [0.1, 0.3], [0, 0.08], [-0.1, 0.3], [-0.9, 0.3], [-1, 0.08], [-1.1, 0.3], [-2.3, 0.3]], 0.05, 'grey');
  return { view: [3, 3, 8], parts: [
    part('element', null, strip), part('spot', 'f', to('f', cyl(0.12, 0.08, 'lead', [0.45, 0, 0.07], 'z'))),
    part('sand', 'd', to('d', one(...many(60, i => ball(0.09, 'cream', [-1.9 + (i * 0.37) % 3.8, 0.62 * Math.sin(i * 2.4), 0.62 * Math.cos(i * 2.4)]))))),
    part('discs', 'l', to('l', tube(0.86, 0.36, 0.08, 'white', [-2.1, 0, 0], 'x')), to('r', tube(0.86, 0.36, 0.08, 'white', [2.1, 0, 0], 'x'))),
    part('body', 'u', to('u', tube(1.05, 0.9, 4.4, 'white', [0, 0, 0], 'x', 0.2, 4.7))),
    part('caps', 'l', to('l', one(tube(1.14, 1.07, 0.9, 'copper', [-2.1, 0, 0], 'x'), cyl(1.14, 0.08, 'copper', [-2.55, 0, 0], 'x'))), to('r', one(tube(1.14, 1.07, 0.9, 'copper', [2.1, 0, 0], 'x'), cyl(1.14, 0.08, 'copper', [2.55, 0, 0], 'x')))),
    part('striker', 'r', to('r', helix(0.12, 0.4, 5, 0.025, 'steel', [2.8, 0, 0], 'x')), to('r', cyl(0.1, 0.5, 'red', [3.1, 0, 0], 'x'))) ] };
}
export function breaker() {
  const side = [[-2.2, -3], [2.2, -3], [2.2, 1.2], [1.4, 1.2], [1.4, 2.2], [-1.2, 2.2], [-1.2, 1.2], [-2.2, 1.2]];
  return { view: [3, 2.5, 9], parts: [
    part('case', null, to('b', flat(side, 0.12, 'grey', [0, 0, -0.55])), to('f', flat(side, 0.12, glass(0xdfe8f2, 0.35), [0, 0, 0.55]))),
    part('terminals', 'l', to('l', one(box(0.5, 0.6, 0.6, 'steel', [-1.8, 0.5, 0]), box(0.4, 0.08, 0.5, 'copper', [-1.8, 0.75, 0]))), screw('u', [-1.8, 1.1, 0], 0.5, 0.11), to('r', one(box(0.5, 0.6, 0.6, 'steel', [1.8, 0.5, 0]), box(0.4, 0.08, 0.5, 'copper', [1.8, 0.75, 0]))), screw('u', [1.8, 1.1, 0], 0.5, 0.11)),
    part('coil', 'u', to('u', helix(0.32, 0.9, 6, 0.08, 'copper', [-0.8, 0.6, 0], 'x')), to('u', cyl(0.2, 0.7, 'steel', [-0.95, 0.6, 0], 'x')), to('u', cyl(0.06, 0.6, 'red', [-0.4, 0.6, 0], 'x'))),
    part('bimetal', 'r', to('r', one(box(0.05, 1.7, 0.4, 'gold', [1.1, -0.2, 0]), box(0.05, 1.7, 0.4, 'steel', [1.15, -0.2, 0]))), screw('r', [1.45, -0.9, 0], 0.35, 0.08)),
    part('fixed', 'd', to('d', one(box(1.2, 0.08, 0.4, 'copper', [-1.1, -0.35, 0]), cyl(0.13, 0.12, 'grey', [-0.6, -0.42, 0])))),
    part('moving', 'd', to('d', one(box(0.1, 1.2, 0.35, 'copper', [0.1, -0.2, 0]), cyl(0.13, 0.12, 'grey', [-0.02, -0.6, 0], 'x')))),
    part('braid', 'f', to('f', wire([[0.1, 0.3, 0.1], [0.5, 0.5, 0.2], [0.9, 0.2, 0.15], [1.1, 0.55, 0.05]], 0.07, 'copper'))),
    part('latch', 'f', to('f', flat([[0, 0], [0.7, 0.2], [0.8, 0.5], [0.1, 0.4]], 0.15, 'yellow', [0.1, 0.6, 0.1])), to('f', helix(0.09, 0.6, 7, 0.02, 'steel', [0.5, 1.25, 0.1], 'x')), to('f', cyl(0.05, 0.8, 'steel', [0.1, 0.7, 0], 'z'))),
    part('handle', 'u', to('u', one(cyl(0.42, 0.7, 'navy', [0.1, 1.6, 0], 'z'), box(0.35, 1, 0.6, 'navy', [0.1, 2.3, 0])))),
    part('chute', 'd', many(9, i => to('d', flat([[-0.45, -0.5], [0.45, -0.5], [0.45, 0.5], [0.12, 0.5], [0, 0.1], [-0.12, 0.5], [-0.45, 0.5]], 0.05, 'steel', [-1 + i * 0.17, -1.8, 0]).rotateY(Math.PI / 2)))),
    part('runner', 'd', to('d', wire([[-0.6, -0.5, 0], [-1.2, -0.9, 0], [-1.3, -1.6, 0], [-1.3, -2.4, 0]], 0.05, 'copper'))),
    part('din', 'd', to('d', one(box(1.6, 0.15, 0.7, 'orange', [0.4, -3.15, 0]), box(0.15, 0.3, 0.7, 'orange', [-0.4, -3.05, 0])))),
    part('rivets', 'f', [[-1.9, -2.7], [1.9, -2.7], [-1.9, -0.5], [1.9, -0.5], [1, 1.8]].map(([x, y]) => to('f', one(cyl(0.08, 1.3, 'steel', [x, y, 0], 'z'), cyl(0.15, 0.06, 'steel', [x, y, 0.68], 'z'))))) ] };
}
export function rcd() {
  return { view: [4, 4, 8], parts: [
    part('toroid', null, one(...many(5, i => tube(1.1, 0.7, 0.14, 'iron', [0, -0.3 + i * 0.15, 0])))),
    part('primary', 'u', to('u', cyl(0.18, 3.4, 'brown', [0.28, 0, 0])), to('u', cyl(0.18, 3.4, 'blue', [-0.28, 0, 0]))),
    part('sense', 'l', to('l', one(...many(9, i => { const t = 2.4 + i * 0.17, o = torus(0.42, 0.045, 'copper', [0.9 * Math.cos(t), 0, 0.9 * Math.sin(t)], 'x'); o.rotation.set(0, -t, 0); o.rotateX(Math.PI / 2); return o; })))),
    part('trip', 'r', to('r', one(box(0.9, 1, 0.8, 'black', [2, -0.2, 0]))), to('r', helix(0.25, 0.7, 9, 0.04, 'copper', [2.75, -0.2, 0], 'x')), to('r', box(0.2, 0.7, 0.5, 'steel', [3.3, -0.2, 0]))),
    part('mech', 'f', to('f', box(1.6, 0.25, 0.4, 'yellow', [0, 1.9, 0.9])), to('f', helix(0.12, 0.8, 8, 0.03, 'steel', [0.2, 1.4, 1.1], 'x'))),
    part('contacts', 'u', [0.6, -0.6].map((x, i) => [to('u', one(box(0.3, 0.08, 1.2, 'copper', [x, 2.3, 0]), cyl(0.12, 0.1, 'grey', [x, 2.4, 0.45]))), to('u', one(box(0.3, 0.08, 0.7, 'copper', [x, 2.7, 0.6]), cyl(0.12, 0.1, 'grey', [x, 2.6, 0.45])))])),
    part('test', 'f', to('f', box(0.6, 0.5, 0.3, 'orange', [-1.5, 0.8, 1.7])), to('f', one(cyl(0.12, 0.5, 'cream', [-1.5, 0, 1.5], 'x'), cyl(0.03, 1.2, 'steel', [-1.5, 0, 1.5], 'x')))),
    part('terminals', 'd', [0.7, -0.7].flatMap(x => [to('d', box(0.7, 0.6, 0.7, 'steel', [x, -2, 0])), screw('f', [x, -2, 0.5], 0.5, 0.12), to('u', box(0.7, 0.6, 0.7, 'steel', [x, 3.4, 0])), screw('f', [x, 3.4, 0.5], 0.5, 0.12)])),
    part('handle', 'f', to('f', one(cyl(0.4, 1, 'navy', [0.6, 1.2, 1.6], 'x'), box(0.9, 0.3, 0.9, 'navy', [0.6, 1.2, 2.2])))),
    part('case', 'b', to('b', box(4.4, 6.6, 0.15, 'white', [0.7, 0.7, -1.4])), to('f', one(box(4.4, 6.6, 0.12, glass(0xdfe8f2, 0.3), [0.7, 0.7, 2.7]), box(0.12, 6.6, 4, glass(0xdfe8f2, 0.3), [-1.45, 0.7, 0.7]), box(0.12, 6.6, 4, glass(0xdfe8f2, 0.3), [3.6, 0.7, 0.7])))) ] };
}
export function overload() {
  const X = [-1.4, 0, 1.4];
  return { view: [4, 4, 8], parts: [
    part('bimetal', null, X.map(x => one(box(0.45, 2, 0.05, 'gold', [x, 0, 0]), box(0.45, 2, 0.05, 'steel', [x, 0, 0.05])))),
    part('heater', 'b', X.map(x => to('b', helix(0.32, 1.3, 7, 0.05, 'copper', [x, -0.1, 0])))),
    part('slider', 'f', to('f', one(box(4, 0.2, 0.12, 'yellow', [0.2, 0.8, 0.35]), ...X.map(x => box(0.12, 0.5, 0.2, 'yellow', [x + 0.32, 0.8, 0.3]))))),
    part('comp', 'r', to('r', one(box(0.05, 1.5, 0.4, 'gold', [2.5, 0.6, 0.35]), box(0.05, 1.5, 0.4, 'steel', [2.55, 0.6, 0.35])))),
    part('snap', 'r', to('r', helix(0.12, 0.9, 8, 0.03, 'steel', [3, 0.2, 0.35])), to('r', box(0.1, 1.2, 0.3, 'copper', [3.3, 0.5, 0.35]))),
    part('contacts', 'f', to('u', one(box(0.5, 0.06, 0.3, 'copper', [2.6, 2, 1]), cyl(0.1, 0.08, 'grey', [2.4, 2.06, 1]))), to('u', one(box(0.5, 0.06, 0.3, 'copper', [3.3, 2, 1]), cyl(0.1, 0.08, 'grey', [3.5, 2.06, 1])))),
    part('dial', 'f', to('f', one(cyl(0.45, 0.3, 'white', [1.6, 1.7, 1.6], 'z'), box(0.6, 0.1, 0.06, 'ink', [1.6, 1.7, 1.78]))), to('f', cyl(0.2, 0.6, 'steel', [1.6, 1.7, 1.2], 'z'))),
    part('buttons', 'f', to('f', cyl(0.3, 0.5, 'blue', [0.4, 1.7, 1.7], 'z')), to('f', cyl(0.3, 0.5, 'red', [-0.6, 1.7, 1.7], 'z')), to('f', helix(0.16, 0.4, 5, 0.03, 'steel', [0.4, 1.7, 1.2], 'z')), to('f', helix(0.16, 0.4, 5, 0.03, 'steel', [-0.6, 1.7, 1.2], 'z'))),
    part('pins', 'u', X.map(x => to('u', box(0.3, 1.8, 0.12, 'copper', [x, 2.1, -0.5])))),
    part('terminals', 'd', X.flatMap(x => [to('d', box(0.7, 0.5, 0.8, 'steel', [x, -1.8, 0])), screw('f', [x, -1.8, 0.55], 0.5, 0.12)])),
    part('case', 'b', to('b', box(5.6, 5, 0.15, 'black', [0.8, 0, -1.1])), to('f', one(box(5.6, 5, 0.1, glass(0xcfd8e4, 0.28), [0.8, 0, 2.1]), box(0.1, 5, 3.1, glass(0xcfd8e4, 0.28), [-2, 0, 0.5]), box(0.1, 5, 3.1, glass(0xcfd8e4, 0.28), [3.6, 0, 0.5])))) ] };
}
export function relay() {
  return { view: [5, 4, 9], parts: [
    part('bobbin', null, one(cyl(1.02, 0.12, 'white', [-0.7, 0.4, 0]), cyl(1.02, 0.12, 'white', [-0.7, 2.6, 0]), tube(0.46, 0.36, 2.1, 'white', [-0.7, 1.5, 0]))),
    part('coil', 'f', to('f', helix(0.6, 2, 24, 0.045, 'copper', [-0.7, 1.5, 0])), to('f', helix(0.75, 2, 24, 0.045, 'copper', [-0.7, 1.5, 0])), to('f', helix(0.9, 2, 24, 0.045, 'copper', [-0.7, 1.5, 0]))),
    part('core', 'b', to('b', one(cyl(0.32, 2.6, 'steel', [-0.7, 1.45, 0]), cyl(0.5, 0.1, 'steel', [-0.7, 2.8, 0])))),
    part('yoke', 'l', to('l', one(box(0.16, 2.95, 1.6, 'steel', [-2, 1.68, 0]), box(1.9, 0.14, 1.6, 'steel', [-1.1, 0.25, 0])))),
    part('armature', 'u', to('u', box(2.9, 0.12, 1.4, 'steel', [-0.55, 3.06, 0])), to('u', box(0.5, 0.25, 0.5, 'white', [0.8, 3.24, 0]))),
    part('spring', 'l', to('l', helix(0.14, 1.1, 8, 0.03, 'steel', [-2.35, 2.5, 0])), to('l', box(0.3, 0.05, 0.4, 'steel', [-2.3, 3.15, 0]))),
    part('com', 'r', to('u', one(box(1.7, 0.05, 0.4, 'copper', [1.6, 3.42, 0]), cyl(0.17, 0.12, 'gold', [2.2, 3.46, 0])))),
    part('contacts', 'r', to('r', one(cyl(0.17, 0.1, 'gold', [2.2, 3.72, 0]), box(0.9, 0.05, 0.4, 'copper', [2.45, 3.8, 0]), box(0.06, 3.6, 0.4, 'copper', [2.88, 2, 0]))), to('r', one(cyl(0.17, 0.1, 'gold', [2.2, 3.12, 0]), box(0.55, 0.05, 0.4, 'copper', [2.3, 3.04, 0]), box(0.06, 2.85, 0.4, 'copper', [2.55, 1.62, 0])))),
    part('base', 'd', box(5.4, 0.35, 3, 'navy', [0, 0, 0])),
    part('pins', 'd', [[-1.7, 1], [-1.7, -1], [1.7, 1], [1.7, 0], [1.7, -1]].map(([x, z]) => to('d', box(0.12, 0.9, 0.32, 'steel', [x, -0.65, z])))),
    part('cover', 'u', one(box(5.3, 0.06, 2.9, glass(), [0, 4.15, 0]), box(5.3, 4, 0.06, glass(), [0, 2.15, 1.45]), box(5.3, 4, 0.06, glass(), [0, 2.15, -1.45]), box(0.06, 4, 2.9, glass(), [2.65, 2.15, 0]), box(0.06, 4, 2.9, glass(), [-2.65, 2.15, 0]))) ] };
}
export function contactor() {
  const X = [-1.5, 0, 1.5], E = s => [[-1.7, 0], [1.7, 0], [1.7, s * 1.4], [1.1, s * 1.4], [1.1, s * 0.6], [0.45, s * 0.6], [0.45, s * 1.4], [-0.45, s * 1.4], [-0.45, s * 0.6], [-1.1, s * 0.6], [-1.1, s * 1.4], [-1.7, s * 1.4]];
  return { view: [5, 4, 9], parts: [
    part('coil', null, one(box(2, 0.1, 1.9, 'white', [0, -0.85, 0]), box(2, 0.1, 1.9, 'white', [0, 0.35, 0])), to('f', helix(0.85, 1, 14, 0.05, 'copper', [0, -0.25, 0])), to('r', box(0.5, 0.1, 0.4, 'copper', [1.6, 0.2, 1.3])), to('l', box(0.5, 0.1, 0.4, 'copper', [-1.6, 0.2, 1.3]))),
    part('core', 'd', many(6, i => to('d', flat(E(1), 0.16, 'iron', [0, -1.9, -0.45 + i * 0.18])))),
    part('rings', 'l', [-1.4, 1.4].map(x => to(x < 0 ? 'l' : 'r', torus(0.24, 0.05, 'copper', [x, -0.45, 0])))),
    part('springs', 'f', [-1.4, 1.4].map(x => to('f', helix(0.18, 0.9, 6, 0.04, 'steel', [x, 0.2, 1])))),
    part('armature', 'u', many(6, i => to('u', flat(E(-1), 0.16, 'iron', [0, 1.6, -0.45 + i * 0.18])))),
    part('carrier', 'u', one(box(4.6, 0.35, 0.8, 'black', [0, 1.95, 0]), ...X.map(x => box(0.5, 1, 0.5, 'black', [x, 2.6, 0])))),
    part('bridges', 'u', X.flatMap(x => [to('u', one(box(0.35, 0.09, 2, 'copper', [x, 3.2, 0]), cyl(0.16, 0.1, 'grey', [x, 3.12, 0.85]), cyl(0.16, 0.1, 'grey', [x, 3.12, -0.85]))), to('u', helix(0.13, 0.4, 5, 0.03, 'steel', [x, 3.5, 0]))])),
    part('fixed', 'f', X.flatMap(x => [1, -1].map(s => to(s > 0 ? 'f' : 'b', one(box(0.4, 0.1, 1.4, 'copper', [x, 2.85, s * 1.5]), cyl(0.16, 0.1, 'grey', [x, 2.95, s * 0.95])))))),
    part('screws', 'f', X.flatMap(x => [screw('u', [x, 3.15, 1.95], 0.5, 0.13), screw('u', [x, 3.15, -1.95], 0.5, 0.13)])),
    part('chutes', 'u', X.flatMap(x => many(4, i => to('u', box(1, 0.05, 0.7, 'steel', [x, 3.95 + i * 0.16, 0]))))),
    part('aux', 'r', to('r', box(0.9, 1.6, 2, 'grey', [2.95, 2.6, 0])), to('r', one(box(0.2, 0.06, 1.2, 'copper', [3.6, 2.9, 0]), cyl(0.08, 0.08, 'gold', [3.6, 2.84, 0.5]), cyl(0.08, 0.08, 'gold', [3.6, 2.84, -0.5])))),
    part('housing', 'd', to('d', one(box(4.8, 0.2, 2.6, 'black', [0, -2.1, 0]), box(0.15, 1.6, 2.6, 'black', [2.3, -1.3, 0]), box(0.15, 1.6, 2.6, 'black', [-2.3, -1.3, 0]))), to('u', one(box(4.8, 0.12, 4.2, glass(0x9fb0c8, 0.3), [0, 4.75, 0]), box(4.8, 1.5, 0.12, glass(0x9fb0c8, 0.3), [0, 4, 2.1]), box(4.8, 1.5, 0.12, glass(0x9fb0c8, 0.3), [0, 4, -2.1]))), screw('u', [2.1, 4.95, 1.8], 1, 0.09), screw('u', [-2.1, 4.95, -1.8], 1, 0.09)) ] };
}
export function plc() {
  const board = (x, w, n) => one(box(w, 0.08, 3.6, 'pcb', [x, 0, 0]), ...n.map(([dx, dz, a, b, c, h = 0.16]) => box(a, h, b, c, [x + dx, 0.04 + h / 2, dz])));
  return { view: [4, 5, 8], parts: [
    part('cpu', null, board(0, 1.8, [[0, 0, 0.9, 0.9, 'black'], [-0.4, 1.1, 0.6, 0.4, 'black'], [0.4, 1.1, 0.4, 0.4, 'ink'], [0, -1.2, 0.8, 0.5, 'steel', 0.4]])),
    part('psu', 'l', to('l', board(-2.2, 1.6, [[0, 0.8, 0.8, 0.8, 'yellow', 0.7], [0.3, -0.6, 0.4, 0.8, 'alu', 0.6]])), to('l', cyl(0.3, 0.8, 'navy', [-2.6, 0.5, -0.9]))),
    part('inputs', 'r', to('r', board(2, 1.4, many(4, i => [-0.2, -1.2 + i * 0.75, 0.4, 0.4, 'white']))), many(4, i => to('u', box(0.1, 0.1, 0.1, mat(0x3fdc7f, { emissive: 0x20c060, emissiveIntensity: 0.8 }), [2.5, 0.2, -1.2 + i * 0.75])))),
    part('outputs', 'r', to('r', board(3.6, 1.4, [])), many(4, i => to('u', box(0.7, 0.6, 0.55, 'blue', [3.6, 0.4, -1.2 + i * 0.75])))),
    part('bus', 'd', to('d', box(6.6, 0.1, 0.4, 'copper', [0.7, -0.3, 1.9]))),
    part('memory', 'u', to('u', box(0.7, 0.1, 0.9, 'orange', [-0.3, 0.7, 1.1])), to('u', cyl(0.35, 0.12, 'steel', [0.5, 0.4, 0.4]))),
    part('terminals', 'f', many(8, i => to('f', box(0.6, 0.6, 0.6, 'green', [-1.9 + i * 0.75, 0.3, 2.5]))), many(8, i => screw('u', [-1.9 + i * 0.75, 0.75, 2.5], 0.4, 0.09))),
    part('port', 'b', to('b', one(box(0.9, 0.7, 0.9, 'steel', [-0.3, 0.4, -2.1]), box(0.6, 0.4, 0.05, 'ink', [-0.3, 0.4, -2.56])))),
    part('case', 'd', to('d', box(7.2, 0.15, 5.2, 'grey', [0.7, -0.6, 0.1])), to('u', one(box(7.2, 0.1, 5.2, glass(0xdfe8f2, 0.3), [0.7, 1.4, 0.1]), box(0.1, 1.9, 5.2, glass(0xdfe8f2, 0.3), [-2.9, 0.4, 0.1]), box(0.1, 1.9, 5.2, glass(0xdfe8f2, 0.3), [4.3, 0.4, 0.1])))),
    part('din', 'd', to('d', one(box(7.6, 0.08, 1.2, 'steel', [0.7, -1, 0]), box(7.6, 0.3, 0.08, 'steel', [0.7, -0.9, 0.6]), box(7.6, 0.3, 0.08, 'steel', [0.7, -0.9, -0.6]))), to('b', box(0.8, 0.12, 0.8, 'orange', [0.7, -0.75, -1.4]))) ] };
}
