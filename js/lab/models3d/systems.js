// أجهزة القياس، وإلكترونيات القدرة، والأنظمة الصناعية.
import { ball, bearing, box, cyl, flat, glass, helix, many, m, mat, nut, one, part, screw, T, to, torus, tube, wire } from './kit.js';
const lcd = p => [box(2.6, 1.1, 0.06, glass(0xbfe0ff, 0.45), [p[0], p[1], p[2] + 0.4]), box(2.4, 1, 0.12, mat(0xa9bfa0), p)];
const frontCase = (w, h, d, z, c, holes) => one(flat([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], 0.14, c, [0, 0, z], holes), box(0.14, h, d, c, [w / 2, 0, z - d / 2]), box(0.14, h, d, c, [-w / 2, 0, z - d / 2]), box(w, 0.14, d, c, [0, h / 2, z - d / 2]), box(w, 0.14, d, c, [0, -h / 2, z - d / 2]));
const corners = (w, h) => [[w, h], [-w, h], [w, -h], [-w, -h]];

export function multimeter() {
  return { view: [4, 3, 9], open: [9, 3, 5], parts: [
    part('pcb', null, box(3.4, 6, 0.1, 'pcb', [0, 0, 0]), to('f', box(0.8, 0.8, 0.14, 'black', [0.6, 0.6, 0.12])), to('f', box(0.5, 0.35, 0.14, 'black', [-0.8, 0.7, 0.12]))),
    part('shunt', 'b', to('b', wire([[1.1, -2.2, -0.1], [1.1, -2.2, -0.7], [-0.2, -2.2, -0.7], [-0.2, -2.2, -0.1]], 0.09, 'copper'))),
    part('fuses', 'b', to('b', one(cyl(0.2, 1.1, 'white', [0.6, -1.2, -0.35], 'x'), cyl(0.22, 0.25, 'steel', [0.05, -1.2, -0.35], 'x'), cyl(0.22, 0.25, 'steel', [1.15, -1.2, -0.35], 'x'))), to('b', one(cyl(0.12, 0.7, glass(0xdfe8f2, 0.6), [-1, -1.2, -0.3], 'x'), cyl(0.14, 0.18, 'steel', [-1.35, -1.2, -0.3], 'x'), cyl(0.14, 0.18, 'steel', [-0.65, -1.2, -0.3], 'x')))),
    part('varistor', 'b', [-0.4, 0.5].map(x => to('b', cyl(0.3, 0.14, 'blue', [x, -0.2, -0.3], 'z')))),
    part('buzzer', 'b', to('b', cyl(0.45, 0.25, 'black', [-0.9, 0.9, -0.3], 'z'))),
    part('jacks', 'd', [-1.2, -0.4, 0.4, 1.2].map((x, i) => to('d', tube(0.22, 0.13, 0.9, 'gold', [x, -2.7, 0.5], 'z')))),
    part('switch', 'f', to('f', one(tube(0.95, 0.2, 0.06, 'gold', [0, -0.9, 0.15], 'z'))), many(3, i => to('f', box(0.12, 0.4, 0.05, 'gold', [0.6 * Math.cos(i * 2.1), -0.9 + 0.6 * Math.sin(i * 2.1), 0.28]))), to('f', cyl(0.9, 0.3, 'white', [0, -0.9, 0.5], 'z'))),
    part('lcd', 'f', to('f', lcd([0, 1.9, 0.45])[1]), to('f', box(2.2, 0.15, 0.3, 'orange', [0, 1.3, 0.2])), to('f', lcd([0, 1.9, 0.45])[0])),
    part('knob', 'f', to('f', one(cyl(0.95, 0.4, 'dark', [0, -0.9, 1.5], 'z'), box(0.25, 1.7, 0.3, 'dark', [0, -0.9, 1.75])))),
    part('case', 'f', to('f', frontCase(3.9, 6.6, 2.2, 1.15, 'yellow', [[0, 1.9, 2.4, 1], [0, -0.9, 0.98], [-1.2, -2.7, 0.24], [-0.4, -2.7, 0.24], [0.4, -2.7, 0.24], [1.2, -2.7, 0.24]])), to('b', box(3.9, 6.6, 0.14, 'dark', [0, 0, -1.2]))),
    part('battery', 'b', to('b', one(box(1, 1.7, 0.7, 'ink', [0.7, 1.9, -0.65]), cyl(0.12, 0.12, 'steel', [0.45, 2.8, -0.65]), cyl(0.12, 0.12, 'steel', [0.95, 2.8, -0.65]))), to('b', box(1.5, 2.1, 0.1, 'dark', [0.7, 1.9, -1.35]))),
    part('screws', 'b', corners(1.6, 2.9).map(([x, y]) => screw('b', [x, y, -1.35], 1, 0.08))) ] };
}
export function clamp() {
  const jaw = (a0, c, ro, ri, w) => tube(ro, ri, w, c, [0, 2.4, 0], 'z', a0, Math.PI - 0.12);
  return { view: [4, 3, 9], open: [9, 3, 5], parts: [
    part('conductor', null, one(cyl(0.3, 4, 'copper', [0, 2.4, 0], 'z'), tube(0.42, 0.31, 3, 'red', [0, 2.4, 0], 'z'))),
    part('core', 'r', many(3, i => to('l', jaw(Math.PI / 2 + 0.06, 'iron', 1.45, 1.15, 0.14).translateY(0))).map((o, i) => { o.position.z = -0.16 + i * 0.16; return o; }), many(3, i => to('r', jaw(-Math.PI / 2 + 0.06, 'iron', 1.45, 1.15, 0.14))).map((o, i) => { o.position.z = -0.16 + i * 0.16; return o; })),
    part('hall', 'u', to('u', box(0.1, 0.3, 0.4, 'ink', [0, 3.72, 0]))),
    part('coils', 'd', [-1, 1].map(s => { const o = helix(0.3, 0.7, 9, 0.04, 'copper', [s * 1.3, 2.4, 0]); return to(s < 0 ? 'l' : 'r', o); })),
    part('jaws', 'l', to('l', jaw(Math.PI / 2 + 0.06, 'orange', 1.75, 1, 0.8)), to('r', jaw(-Math.PI / 2 + 0.06, 'orange', 1.75, 1, 0.8))),
    part('trigger', 'r', to('r', one(box(0.35, 1.4, 0.5, 'orange', [1.75, 0.4, 0]))), to('r', helix(0.14, 0.7, 7, 0.035, 'steel', [1.1, 0.5, 0], 'x')), to('f', cyl(0.08, 1, 'steel', [0.9, 0.8, 0], 'z'))),
    part('pcb', 'd', to('d', one(box(2, 4, 0.1, 'pcb', [0, -1.6, 0]), box(0.6, 0.6, 0.15, 'black', [0.2, -1, 0.12])))),
    part('dial', 'f', to('f', cyl(0.6, 0.3, 'dark', [0, -0.4, 0.8], 'z'))), part('lcd', 'f', to('f', box(1.5, 0.9, 0.1, mat(0xa9bfa0), [0, -2, 0.4]))),
    part('case', 'f', to('f', frontCase(2.6, 5, 1.45, 0.75, 'dark', [[0, 1.1, 0.62], [0, -0.5, 1.5, 0.9]]).translateY(-1.5)), to('b', box(2.6, 5, 0.14, 'dark', [0, -1.5, -0.8]))),
    part('batteries', 'b', [-0.4, 0.4].map(x => to('b', one(cyl(0.25, 1.4, 'ink', [x, -2.6, -0.45]), cyl(0.1, 0.12, 'steel', [x, -1.85, -0.45]))))),
    part('screws', 'b', corners(1.05, 2.1).map(([x, y]) => screw('b', [x, y - 1.5, -0.95], 0.9, 0.07))) ] };
}
export function megger() {
  return { view: [4, 4, 8], open: [9, 4, 5], parts: [
    part('pcb', null, box(5, 3.6, 0.12, 'pcb', [0, 0, 0]), to('f', box(0.8, 0.8, 0.16, 'black', [1.2, -0.6, 0.14]))),
    part('hv', 'b', to('b', one(box(1.2, 1.1, 0.4, 'iron', [-1.4, 0.6, -0.4]), cyl(0.5, 0.45, 'copper', [-1.4, 0.6, -0.4], 'z'))), many(4, i => to('b', one(cyl(0.12, 0.35, 'black', [-0.2 + i * 0.35, 1.2, -0.3]), cyl(0.03, 0.7, 'steel', [-0.2 + i * 0.35, 1.2, -0.3])))), many(4, i => to('b', cyl(0.2, 0.15, 'orange', [-0.2 + i * 0.45, 0.5, -0.3], 'z')))),
    part('resistors', 'b', many(3, i => to('b', one(cyl(0.12, 1.1, 'blue', [0.5 + i * 0.5, -0.8, -0.3]), cyl(0.03, 1.6, 'steel', [0.5 + i * 0.5, -0.8, -0.3]))))),
    part('discharge', 'b', to('b', box(1.2, 0.5, 0.4, 'white', [-1.5, -0.8, -0.4]))),
    part('display', 'f', to('f', box(3.4, 1.2, 0.14, mat(0xa9bfa0), [0, 0.8, 0.5])), to('f', box(3.6, 1.4, 0.05, glass(0xbfe0ff, 0.45), [0, 0.8, 0.9]))),
    part('selector', 'f', to('f', cyl(0.6, 0.35, 'dark', [-1.4, -0.9, 1.3], 'z'))), part('test', 'f', to('f', cyl(0.45, 0.4, 'red', [0.4, -0.9, 1.3], 'z')), to('f', helix(0.2, 0.4, 5, 0.03, 'steel', [0.4, -0.9, 0.7], 'z'))),
    part('jacks', 'u', ['red', 'black', 'green'].map((c, i) => to('u', tube(0.28, 0.14, 0.9, c, [-1.2 + i * 1.2, 2.3, 0.3])))),
    part('leads', 'u', ['red', 'black'].map((c, i) => to('u', one(cyl(0.2, 1, c, [-1.2 + i * 1.2, 3.5, 0.3]), cyl(0.06, 0.8, 'steel', [-1.2 + i * 1.2, 4.3, 0.3]))))),
    part('case', 'f', to('f', frontCase(5.6, 4.2, 2.5, 1.1, 'orange', [[0, 0.8, 3.5, 1.25], [-1.4, -0.9, 0.65], [0.4, -0.9, 0.5]])), to('b', box(5.6, 4.2, 0.15, 'orange', [0, 0, -1.5]))),
    part('batteries', 'b', many(6, i => to('b', one(cyl(0.24, 1.3, 'ink', [-1.5 + i * 0.6, 0, -1.1]), cyl(0.09, 0.12, 'gold', [-1.5 + i * 0.6, 0.7, -1.1]))))),
    part('screws', 'b', corners(2.4, 1.7).map(([x, y]) => screw('b', [x, y, -1.65], 1.1, 0.09))) ] };
}
export function oscope() {
  return { view: [5, 3, 8], open: [9, 3, 5], parts: [
    part('main', null, box(6, 3.4, 0.12, 'pcb', [0, 0, 0]), to('b', box(0.9, 0.9, 0.16, 'black', [0.4, 0.2, -0.14])), to('b', box(0.6, 0.6, 0.16, 'black', [-1, 0.2, -0.14])), to('b', box(0.8, 0.8, 0.5, 'alu', [0.4, 0.2, -0.55]))),
    part('frontend', 'd', [0, 1].flatMap(i => [to('d', one(box(0.9, 0.9, 0.5, 'steel', [1.4 + i * 1.2, -1, 0.35]))), to('d', cyl(0.12, 0.2, 'gold', [1.4 + i * 1.2, -1.55, 0.35]))])),
    part('screen', 'f', to('f', box(3.6, 2.6, 0.12, mat(0x123a5c, { emissive: 0x0a2440 }), [-1.1, 0.2, 0.6])), to('f', (() => wire(many(40, i => [-2.7 + i * 0.082, 0.2 + 0.7 * Math.sin(i * 0.5), 0.72]), 0.035, mat(0xffc040, { emissive: 0xff9a20, emissiveIntensity: 1 })))())),
    part('knobs', 'f', [[1.3, 1], [2.1, 1], [2.8, 1], [1.4, 0.1], [2.6, 0.1]].map(([x, y]) => to('f', cyl(0.24, 0.4, 'dark', [x, y, 1.6], 'z')))),
    part('encoders', 'f', [[1.3, 1], [2.1, 1], [2.8, 1], [1.4, 0.1], [2.6, 0.1]].map(([x, y]) => to('f', one(box(0.3, 0.3, 0.2, 'grey', [x, y, 0.35]), cyl(0.07, 0.5, 'steel', [x, y, 0.65], 'z'))))),
    part('bnc', 'f', [1.4, 2.6].map(x => to('f', one(tube(0.26, 0.2, 0.6, 'steel', [x, -1, 1.5], 'z'), cyl(0.05, 0.6, 'gold', [x, -1, 1.5], 'z'), box(0.7, 0.08, 0.08, 'steel', [x, -1, 1.65]))))),
    part('psu', 'b', to('b', one(box(2, 2.4, 0.1, 'pcb', [-1.9, 0, -1.2]), box(0.8, 0.8, 0.7, 'yellow', [-1.5, 0.4, -1.6]), cyl(0.3, 0.8, 'ink', [-2.4, -0.6, -1.6], 'z')))),
    part('fan', 'b', to('b', tube(0.9, 0.8, 0.35, 'black', [1.8, 0.2, -1.6], 'z')), to('b', one(cyl(0.25, 0.3, 'black', [1.8, 0.2, -1.6], 'z'), ...many(7, i => { const b = box(0.55, 0.05, 0.25, 'black', [1.8 + 0.45 * Math.cos(i * 0.898), 0.2 + 0.45 * Math.sin(i * 0.898), -1.6]); b.rotation.z = i * 0.898; return b; })))),
    part('case', 'f', to('f', frontCase(6.8, 4.2, 3.4, 1.2, 'grey', [[-1.1, 0.2, 3.5, 2.5]])), to('b', box(6.8, 4.2, 0.15, 'dark', [0, 0, -2.3]))),
    part('probe', 'd', to('d', one(cyl(0.18, 2, 'dark', [2, -3, 1.5], 'x'), cyl(0.14, 0.7, 'orange', [0.8, -3, 1.5], 'x', 0.08), cyl(0.03, 0.4, 'steel', [0.3, -3, 1.5], 'x'))), to('d', wire([[1.4, -3.1, 1.5], [1.1, -3.7, 1.5], [0.6, -3.9, 1.5]], 0.05, 'black')), to('d', box(0.5, 0.15, 0.15, 'ink', [0.3, -3.95, 1.5]))),
    part('screws', 'b', corners(3, 1.7).map(([x, y]) => screw('b', [x, y, -2.45], 1.2, 0.09))) ] };
}
export function smps() {
  const cap = (x, z, r, h, c) => to('u', one(cyl(r, h, c, [x, 0.1 + h / 2, z]), cyl(r * 0.85, 0.02, 'alu', [x, 0.12 + h, z])));
  return { view: [4, 5, 8], parts: [
    part('board', null, box(8, 0.12, 4, 'pcb', [0, 0, 0])),
    part('inlet', 'l', to('l', one(box(0.8, 1, 1.4, 'black', [-3.9, 0.6, 1]))), many(3, i => to('l', box(0.8, 0.3, 0.08, 'steel', [-4.7, 0.6, 0.6 + i * 0.4])))),
    part('fuse', 'u', to('u', one(cyl(0.15, 0.9, glass(0xdfe8f2, 0.6), [-3.6, 0.3, -0.6], 'z'), cyl(0.18, 0.2, 'steel', [-3.6, 0.3, -1], 'z'), cyl(0.18, 0.2, 'steel', [-3.6, 0.3, -0.2], 'z')))),
    part('filter', 'u', to('u', torus(0.42, 0.18, 'green', [-2.6, 0.65, 0.9], 'x')), to('u', box(0.35, 0.7, 0.9, 'yellow', [-2.6, 0.42, -0.6])), to('u', cyl(0.25, 0.12, 'blue', [-3, 0.4, -1.5], 'z'))),
    part('bridge', 'u', box(0.3, 0.8, 1.1, 'black', [-1.8, 0.75, 1]), to('u', one(...many(4, i => box(0.06, 0.5, 0.08, 'steel', [-1.8, 0.25, 0.6 + i * 0.27]))))),
    part('bulk', 'u', cap(-1.4, -0.9, 0.55, 1.7, 'navy')),
    part('mosfet', 'b', to('b', one(box(0.7, 0.9, 0.25, 'black', [-0.2, 0.9, -1.5]))), to('b', box(1.6, 1.6, 0.12, 'alu', [-0.2, 0.95, -1.75])), screw('f', [-0.2, 1.2, -1.3], 0.4, 0.07)),
    part('controller', 'f', to('f', one(box(0.5, 0.16, 0.6, 'black', [-0.3, 0.14, 1.3])))),
    part('transformer', 'u', to('u', one(box(1.4, 0.25, 1.6, 'dark', [1, 0.2, 0]), box(0.25, 0.5, 1.6, 'dark', [0.42, 0.6, 0]), box(0.25, 0.5, 1.6, 'dark', [1.58, 0.6, 0]), cyl(0.28, 0.5, 'dark', [1, 0.6, 0]))), to('u', tube(0.5, 0.3, 0.7, 'copper', [1, 0.75, 0])), to('u', tube(0.54, 0.51, 0.7, 'yellow', [1, 0.75, 0])), to('u', one(box(1.4, 0.25, 1.6, 'dark', [1, 1.3, 0])))),
    part('opto', 'f', to('f', box(0.45, 0.22, 0.6, 'white', [1, 0.18, 1.5]))),
    part('rectifier', 'b', to('b', box(0.6, 0.8, 0.25, 'black', [2.3, 0.85, -1.5])), to('b', box(1, 1.4, 0.12, 'alu', [2.3, 0.85, -1.75]))),
    part('output', 'r', cap(2.4, 0.2, 0.32, 1.1, 'green'), cap(3.2, 0.2, 0.32, 1.1, 'green'), to('u', helix(0.3, 0.7, 8, 0.05, 'copper', [2.7, 0.5, 1.2], 'x')), to('u', cyl(0.24, 0.8, 'dark', [2.7, 0.5, 1.2], 'x'))),
    part('usb', 'r', to('r', one(box(0.9, 0.5, 1.1, 'steel', [4, 0.35, 0.2]), box(0.6, 0.12, 0.8, 'white', [4.2, 0.35, 0.2])))),
    part('case', 'd', to('d', one(box(8.8, 0.12, 4.6, 'white', [0, -0.5, 0]), box(8.8, 0.7, 0.1, 'white', [0, -0.15, 2.3]), box(8.8, 0.7, 0.1, 'white', [0, -0.15, -2.3]))), to('u', one(box(8.8, 0.1, 4.6, glass(0xdfe8f2, 0.3), [0, 2.3, 0]), box(8.8, 2, 0.1, glass(0xdfe8f2, 0.3), [0, 1.3, 2.3]), box(8.8, 2, 0.1, glass(0xdfe8f2, 0.3), [0, 1.3, -2.3])))) ] };
}
export function vfd() {
  return { view: [5, 3, 9], open: [9, 3, 5], parts: [
    part('heatsink', null, one(box(4, 5.6, 0.3, 'alu', [0, 0, -0.8]), ...many(11, i => box(0.08, 5.6, 1, 'alu', [-1.9 + i * 0.38, 0, -1.4])))),
    part('bridge', 'f', to('f', box(1.3, 0.9, 0.35, 'ink', [-1, 1.8, -0.4])), screw('f', [-1.5, 1.8, -0.2], 0.4, 0.07), screw('f', [-0.5, 1.8, -0.2], 0.4, 0.07)),
    part('igbt', 'f', to('f', one(box(2.6, 1.3, 0.4, 'black', [0, -1.6, -0.4]))), many(6, i => to('f', box(0.2, 0.12, 0.35, 'gold', [-1 + i * 0.4, -1.1, 0]))), screw('f', [-1.2, -2, -0.15], 0.4, 0.07), screw('f', [1.2, -2, -0.15], 0.4, 0.07)),
    part('bus', 'f', many(4, i => to('f', one(cyl(0.42, 1.2, 'navy', [-1.35 + i * 0.9, 0.3, 0.4], 'z'), cyl(0.38, 0.04, 'alu', [-1.35 + i * 0.9, 0.3, 1.02], 'z')))), to('l', box(0.08, 3, 0.4, 'copper', [-1.95, 0, 0.2])), to('r', box(0.08, 3, 0.4, 'copper', [1.95, 0, 0.2]))),
    part('precharge', 'u', to('u', box(0.5, 1, 0.4, 'white', [1.3, 2.1, 0])), to('u', box(0.6, 0.6, 0.6, 'blue', [0.5, 2.2, 0]))),
    part('power', 'f', to('f', one(box(3.6, 5, 0.1, 'pcb', [0, 0, 1.3]), box(0.5, 0.5, 0.3, 'yellow', [1, 1.6, 1.5]))), [-0.9, 0, 0.9].map(x => to('f', torus(0.24, 0.1, 'dark', [x, -1.9, 1.6], 'y')))),
    part('control', 'f', to('f', one(box(3, 3, 0.1, 'pcb', [0, 0.4, 2.1]), box(0.7, 0.7, 0.14, 'black', [0, 0.6, 2.22]), box(2.4, 0.4, 0.35, 'green', [0, -0.8, 2.3])))),
    part('terminals', 'd', many(6, i => to('d', one(box(0.5, 0.6, 0.7, 'black', [-1.4 + i * 0.56, -3, 0.6]), box(0.3, 0.3, 0.72, 'gold', [-1.4 + i * 0.56, -3, 0.62])))), many(6, i => screw('f', [-1.4 + i * 0.56, -3, 1.1], 0.4, 0.09))),
    part('fan', 'd', to('d', tube(0.85, 0.75, 0.4, 'black', [0, -3.4, -1.4])), to('d', one(cyl(0.25, 0.3, 'black', [0, -3.4, -1.4]), ...many(7, i => { const t = i * 0.898, b = box(0.5, 0.25, 0.05, 'black', [0.45 * Math.cos(t), -3.4, -1.4 - 0.45 * Math.sin(t)]); b.rotation.y = t; return b; })))),
    part('keypad', 'f', to('f', one(box(1.8, 2.4, 0.3, 'dark', [0, 0.8, 3.2]), box(1.4, 0.8, 0.05, mat(0xa9d0f0, { emissive: 0x204060 }), [0, 1.4, 3.37]), ...many(6, i => box(0.35, 0.3, 0.1, i === 0 ? 'green' : i === 2 ? 'red' : 'grey', [-0.5 + (i % 3) * 0.5, 0.5 - Math.floor(i / 3) * 0.45, 3.38]))))),
    part('cover', 'f', to('f', frontCase(4.3, 5.9, 4.3, 2.8, 'grey', []))) ] };
}
export function board() {
  const mcb = (x, y, c) => to('f', one(box(0.6, 1.6, 1.1, 'white', [x, y, 0.5]), box(0.3, 0.45, 0.35, c, [x, y + 0.05, 1.2])));
  const row = many(8, i => -2.45 + i * 0.7);
  return { view: [4, 3, 10], open: [9, 3, 5], parts: [
    part('box', null, one(box(7.2, 8.6, 0.12, 'grey', [0, 0, -0.9]), box(0.12, 8.6, 2.6, 'grey', [3.6, 0, 0.35]), box(0.12, 8.6, 2.6, 'grey', [-3.6, 0, 0.35]), box(7.2, 0.12, 2.6, 'grey', [0, -4.3, 0.35]), box(7.2, 0.12, 2.6, 'grey', [0, 4.3, 0.35]))),
    part('rails', 'f', [2.2, -0.6].map(y => to('f', one(box(6.4, 0.6, 0.08, 'steel', [0, y, -0.45]), box(6.4, 0.08, 0.2, 'steel', [0, y + 0.3, -0.35]), box(6.4, 0.08, 0.2, 'steel', [0, y - 0.3, -0.35]))))),
    part('main', 'f', to('f', one(box(1.3, 1.7, 1.2, 'dark', [-2.3, 2.2, 0.5]), box(1, 0.5, 0.4, 'red', [-2.3, 2.25, 1.25])))),
    part('spd', 'f', to('f', one(box(1.3, 1.7, 1.2, 'cream', [2.3, 2.2, 0.5]))), [2, 2.6].map(x => to('f', box(0.5, 0.8, 0.4, 'green', [x, 2.2, 1.35])))),
    part('rcd', 'f', to('f', one(box(1.3, 1.7, 1.2, 'white', [0, 2.2, 0.5]), box(0.4, 0.45, 0.35, 'navy', [-0.2, 2.25, 1.25]), box(0.3, 0.3, 0.15, 'orange', [0.4, 2.4, 1.15])))),
    part('mcb', 'f', row.map((x, i) => mcb(x, -0.6, i < 3 ? 'navy' : 'black'))),
    part('comb', 'd', to('d', one(box(5.6, 0.14, 0.12, 'copper', [0, -1.75, 0.6]), ...row.map(x => box(0.18, 0.35, 0.1, 'copper', [x, -1.55, 0.6])))), to('d', box(5.6, 0.25, 0.3, 'orange', [0, -1.95, 0.6]))),
    part('neutral', 'l', to('l', box(2.6, 0.3, 0.3, 'gold', [-1.7, -3.2, -0.3])), many(6, i => screw('f', [-2.75 + i * 0.42, -3.2, -0.1], 0.3, 0.07)), to('l', box(2.8, 0.15, 0.4, 'blue', [-1.7, -3.45, -0.3]))),
    part('earth', 'r', to('r', box(2.6, 0.3, 0.3, 'gold', [1.7, -3.2, -0.3])), many(6, i => screw('f', [0.65 + i * 0.42, -3.2, -0.1], 0.3, 0.07)), to('r', box(2.8, 0.15, 0.4, 'green', [1.7, -3.45, -0.3]))),
    part('wires', 'f', ['brown', 'brown', 'brown', 'black'].map((c, i) => to('f', wire([[-2.45 + i * 1.4, 0.3, 0.6], [-2.45 + i * 1.4, 0.9, 1.6], [-2 + i * 1.2, 1.2, 1.6], [-2 + i * 1.2, 1.3, 0.6]], 0.08, c)))),
    part('cover', 'f', to('f', flat([[-3.5, -4.2], [3.5, -4.2], [3.5, 4.2], [-3.5, 4.2]], 0.08, 'white', [0, 0, 1.75])), corners(3.2, 3.9).map(([x, y]) => screw('f', [x, y, 1.85], 0.5, 0.1))),
    part('door', 'l', to('l', one(box(7.2, 8.6, 0.12, glass(0xbcd8f5, 0.3), [0, 0, 2.3]), box(0.2, 1, 0.3, 'dark', [3.2, 0, 2.45]))), [2.6, -2.6].map(y => to('l', cyl(0.12, 0.9, 'steel', [-3.75, y, 2.1])))) ] };
}
export function conveyor() {
  const roller = (x, y, r, c, w = 2.6) => [to('u', cyl(r, w, c, [x, y, 0], 'z')), to('f', cyl(r * 0.35, w + 0.8, 'steel', [x, y, 0], 'z'))];
  return { view: [4, 4, 9], parts: [
    part('frame', null, to('f', one(box(9, 0.6, 0.15, 'navy', [0, -0.1, 1.6]))), to('b', one(box(9, 0.6, 0.15, 'navy', [0, -0.1, -1.6]))), [-2.5, 2.5].map(x => box(0.2, 0.2, 3, 'navy', [x, -0.35, 0]))),
    part('legs', 'd', [[-3.6, 1.6], [3.6, 1.6], [-3.6, -1.6], [3.6, -1.6]].map(([x, z]) => to('d', one(box(0.3, 2.4, 0.3, 'navy', [x, -1.7, z]), cyl(0.35, 0.12, 'rubber', [x, -2.95, z]))))),
    part('drive', 'r', roller(4.2, 0, 0.5, 'rubber').map((o, i) => to('r', o))), part('tail', 'l', roller(-4.2, 0, 0.5, 'steel').map(o => to('l', o))),
    part('idlers', 'u', many(5, i => to('u', one(cyl(0.2, 2.6, 'steel', [-2.8 + i * 1.4, 0.28, 0], 'z'), cyl(0.07, 3.1, 'steel', [-2.8 + i * 1.4, 0.28, 0], 'z'))))),
    part('bearings', 'f', [[4.2, 'f', 1.85], [-4.2, 'f', 1.85]].flatMap(([x, d, z]) => bearing(d, [x, 0, z], 0.45, 0.18, 0.2, 8))),
    part('takeup', 'l', [1.6, -1.6].map(z => screw('l', [-5, 0, z], 1.4, 0.1))),
    part('belt', 'u', one(box(8.4, 0.08, 2.4, 'black', [0, 0.54, 0]), box(8.4, 0.08, 2.4, 'black', [0, -0.54, 0]), (() => tube(0.58, 0.5, 2.4, 'black', [4.2, 0, 0], 'z', -Math.PI / 2, Math.PI))(), (() => tube(0.58, 0.5, 2.4, 'black', [-4.2, 0, 0], 'z', Math.PI / 2, Math.PI))())),
    part('load', 'u', [-1.8, 1.2].map(x => to('u', box(1.2, 1, 1.2, 'brown', [x, 1.1, 0])))),
    part('gearbox', 'b', to('b', box(1.1, 1.1, 1, 'grey', [4.2, 0, -2.5])), to('b', one(cyl(0.38, 0.3, 'gold', [4, 0.05, -2.5], 'z'), ...many(12, i => box(0.1, 0.1, 0.3, 'gold', [4 + 0.42 * Math.cos(i * 0.5236), 0.05 + 0.42 * Math.sin(i * 0.5236), -2.5])))), to('b', cyl(0.14, 0.9, 'steel', [4.45, 0.1, -2.5], 'z'))),
    part('motor', 'b', to('b', one(cyl(0.6, 1.8, 'blue', [4.2, 0, -4], 'z'), ...many(16, i => { const t = i * 0.3927, b = box(0.06, 0.16, 1.6, 'blue', [4.2 + 0.64 * Math.cos(t), 0.64 * Math.sin(t), -4]); b.rotation.z = t + Math.PI / 2; return b; }), box(0.5, 0.35, 0.6, 'blue', [4.2, 0.8, -4])))),
    part('sensor', 'f', to('f', one(box(0.25, 0.5, 0.35, 'orange', [0, 1, 2]), box(0.08, 1.3, 0.15, 'steel', [0, 0.5, 2.2]))), to('b', one(box(0.25, 0.5, 0.12, mat(0xe8edf5), [0, 1, -2]), box(0.08, 1.3, 0.15, 'steel', [0, 0.5, -2.15])))),
    part('estop', 'f', to('f', box(0.8, 0.8, 0.4, 'yellow', [2, -0.1, 2])), to('f', cyl(0.32, 0.25, 'red', [2, -0.1, 2.4], 'z')), to('f', cyl(0.03, 5, 'red', [-0.8, 0.3, 2.3], 'x'))) ] };
}
