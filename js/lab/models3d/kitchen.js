// أجهزة المطبخ.
import { ball, board, box, comp, cord, cyl, drumFan, exchanger, fanZ, glass, helix, many, motorSet, mat, one, pan, part, scr4, screw, shell, spiral, spring, to, torus, tube, wire, zig } from './homekit.js';
export const kettle = () => ({ view: [5, 3, 8], parts: [
  part('plate', null, one(cyl(1.35, 0.1, 'steel', [0, -1.2, 0]), torus(1.35, 0.06, 'rubber', [0, -1.2, 0]))),
  part('element', 'd', to('d', torus(0.95, 0.11, 'alu', [0, -1.36, 0], 'y', 5.6)), to('d', one(...[-0.15, 0.15].map(z => box(0.3, 0.05, 0.12, 'gold', [1, -1.5, z]))))),
  part('thermostat', 'd', to('d', cyl(0.32, 0.04, 'copper', [0, -1.45, 0])), to('d', one(cyl(0.6, 0.3, 'cream', [0, -1.68, 0]), box(0.9, 0.12, 0.3, 'cream', [0.5, -1.65, 0]))), to('d', one(cyl(0.12, 0.35, 'gold', [0, -1.95, 0]), torus(0.32, 0.05, 'gold', [0, -1.85, 0])))),
  part('base', 'd', to('d', one(cyl(1.7, 0.3, 'black', [0, -2.25, 0]), tube(0.5, 0.36, 0.25, 'dark', [0, -2.02, 0]))), to('d', torus(0.42, 0.04, 'gold', [0, -1.95, 0])), to('b', cord('black', [0, -2.3, -1.6], [0.3, -2.3, -2.4], [1.4, -2.3, -2.8]))),
  part('body', 'u', to('u', one(tube(1.45, 1.37, 3.4, glass(0xbcd8f5, 0.35), [0, 0.45, 0]), box(0.7, 0.4, 0.5, glass(0xbcd8f5, 0.5), [-1.6, 1.9, 0])))),
  part('filter', 'l', to('l', one(box(0.06, 0.8, 0.8, 'white', [-1.25, 1.75, 0]), ...many(5, i => box(0.08, 0.04, 0.7, 'grey', [-1.25, 1.5 + i * 0.13, 0]))))),
  part('lid', 'u', to('u', one(cyl(1.4, 0.16, 'black', [0, 2.25, 0]), cyl(0.25, 0.25, 'dark', [0, 2.45, 0]))), spring('u', 0.12, 0.4, [1.1, 2.55, 0])),
  part('switch', 'r', to('r', one(box(0.12, 0.35, 0.3, 'copper', [1.65, 1.8, 0]))), to('r', box(0.35, 0.3, 0.5, 'orange', [2.1, 1.9, 0]))),
  part('handle', 'r', to('r', wire([[1.5, 1.7, 0], [2.5, 1.7, 0], [2.6, 0.2, 0], [2.2, -1.2, 0], [1.5, -1.3, 0]], 0.2, 'black')), screw('r', [1.7, -1.6, 0], 0.4)) ] });
export const toaster = () => ({ view: [5, 4, 8], parts: [
  part('carriage', null, ...[-0.55, 0.55].map(z => to(z < 0 ? 'b' : 'f', one(box(3.4, 0.08, 0.35, 'steel', [0, -0.8, z]), ...many(8, i => box(0.04, 0.3, 0.4, 'steel', [-1.5 + i * 0.43, -0.65, z])))))),
  part('bread', 'u', ...[-0.55, 0.55].map(z => to('u', one(box(2.4, 1.8, 0.26, mat(0xe3b778), [0, 0.35, z]), box(2.2, 1.6, 0.28, mat(0xf4dcae), [0, 0.35, z]))))),
  part('elements', 'f', ...[-1.05, 0, 1.05].map((z, i) => to(i ? 'f' : 'b', one(box(3, 2, 0.04, mat(0xe8e2d0), [0, 0.2, z]), ...many(7, k => box(2.9, 0.03, 0.07, 'orange', [0, -0.6 + k * 0.27, z])))))),
  part('spring', 'r', spring('r', 0.16, 2.2, [2.1, 0.2, 0.3], 'y', 12), to('r', cyl(0.06, 2.8, 'steel', [2.1, 0.2, -0.2]))),
  part('magnet', 'r', to('r', one(cyl(0.25, 0.4, 'copper', [2.2, -1.2, 0]), cyl(0.1, 0.5, 'iron', [2.2, -1.15, 0]))), to('r', box(0.3, 0.08, 0.4, 'iron', [2.2, -0.85, 0]))),
  part('pcb', 'r', board('f', 0.9, 1.3, [2.25, -0.6, 0.8], 2).map(o => to('r', o)), to('r', cyl(0.25, 0.3, 'dark', [2.8, -0.9, 0.6], 'x'))),
  part('lever', 'r', to('r', box(0.5, 0.2, 0.6, 'black', [2.95, 0.7, 0]))),
  part('case', 'u', to('u', one(...[[-1.12, 0.66], [0, 0.6], [1.12, 0.66]].map(([z, w]) => box(5, 0.1, w, 'steel', [0, 1.5, z])), ...[-1, 1].map(s => box(1, 0.1, 2.9, 'steel', [s * 2, 1.5, 0])), ...[-1.45, 1.45].map(z => box(5, 2.9, 0.1, 'steel', [0, 0.05, z])))), to('l', box(0.12, 2.9, 2.9, 'black', [-2.55, 0.05, 0])), to('r', box(0.12, 2.9, 2.9, 'black', [2.6, 0.05, 0]))),
  part('tray', 'd', to('d', one(box(4.4, 0.08, 2.5, 'alu', [0, -1.6, 0]), box(0.1, 0.25, 2.5, 'alu', [-2.2, -1.5, 0])))) ] });
export const oven = () => ({ view: [5, 3, 9], open: [8, 4, 6], parts: [
  part('cavity', null, shell(4, 2.8, 3, 'dark', [0, -0.5, 0])),
  part('rack', 'f', to('f', one(...many(9, i => box(0.05, 0.05, 2.6, 'steel', [-1.6 + i * 0.4, -0.7, 0])), ...[-1.2, 1.2].map(z => box(3.6, 0.07, 0.07, 'steel', [0, -0.7, z]))))),
  part('grill', 'u', to('u', wire([[-1.5, 0.75, -1.3], [-1.5, 0.75, 1], [-0.5, 0.75, 1], [-0.5, 0.75, -1], [0.5, 0.75, -1], [0.5, 0.75, 1], [1.5, 0.75, 1], [1.5, 0.75, -1.3]], 0.08, 'orange'))),
  part('bake', 'd', to('d', wire([[-0.4, -1.8, -1.4], [-1.6, -1.8, -1.2], [-1.6, -1.8, 1.1], [1.6, -1.8, 1.1], [1.6, -1.8, -1.2], [0.4, -1.8, -1.4]], 0.09, 'orange'))),
  part('fan', 'b', to('b', torus(0.85, 0.07, 'orange', [0, -0.5, -1.7], 'z')), to('b', fanZ(6, 0.7, 'alu', [0, -0.5, -1.9])), motorSet('b', [0, -0.5, -2.5], 0.45, 0.5, 'z')),
  part('sensor', 'r', to('r', one(cyl(0.05, 1.2, 'steel', [1.9, 0.5, -0.5], 'x'), wire([[2.4, 0.5, -0.5], [2.6, 0.9, -0.5], [2.5, 1.3, 0]], 0.03, 'copper')))),
  part('controls', 'f', board('f', 3, 0.7, [0, 1.6, 1.2]), to('f', one(pan(4.4, 1, 'black', [0, 1.6, 1.9]), box(1.1, 0.4, 0.05, mat(0x1b4f8f), [0, 1.6, 1.98]))), ...[-1.5, 1.5].map(x => to('f', cyl(0.3, 0.3, 'steel', [x, 1.6, 2.15], 'z')))),
  part('insul', 'b', to('b', box(4.2, 3, 0.35, 'yellow', [0, -0.5, -3.2])), ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', box(0.3, 3, 3, 'yellow', [s * 2.3, -0.5, 0])))),
  part('door', 'f', ...[1.75, 2.0].map((z, i) => to('f', pan(i ? 4.4 : 3.8, i ? 3 : 2.5, i ? glass(0x2a313c, 0.6) : glass(), [0, -0.5, z], [], 0.06))), to('f', one(cyl(0.09, 3.6, 'steel', [0, 0.8, 2.5], 'x'), ...[-1.5, 1.5].map(x => box(0.12, 0.12, 0.4, 'steel', [x, 0.8, 2.3]))))),
  part('case', 'b', to('b', shell(5, 4.4, 5.2, 'grey', [0, 0, -1])), to('f', pan(4.9, 4.3, 'steel', [0, 0, 1.63], [[0, -0.5, 4.1, 2.9], [0, 1.55, 4, 0.8]], 0.05)), scr4('b', 2.2, 1.9, -3.7)) ] });
export const microwave = () => ({ view: [4, 3, 9], open: [8, 4, 6], parts: [
  part('cavity', null, shell(3.6, 2.6, 2.8, 'white', [-0.8, 0, 0], 0.07)),
  part('plate', 'f', to('f', cyl(1.2, 0.08, glass(0xcfe4f5, 0.55), [-0.8, -0.95, 0])), to('f', one(torus(0.7, 0.05, 'cream', [-0.8, -1.08, 0]), ...many(3, i => cyl(0.12, 0.1, 'cream', [-0.8 + 0.7 * Math.cos(i * 2.09), -1.08, 0.7 * Math.sin(i * 2.09)], 'x'))))),
  part('tmotor', 'd', to('d', one(cyl(0.45, 0.3, 'steel', [-0.8, -1.6, 0]), cyl(0.09, 0.5, 'white', [-0.8, -1.3, 0])))),
  part('magnetron', 'r', to('r', one(box(0.9, 0.9, 0.9, 'steel', [1.75, 0.6, 0]), cyl(0.18, 0.5, 'copper', [1.15, 0.6, 0], 'x'), ...many(6, i => box(0.95, 0.03, 0.95, 'alu', [1.75, 0.25 + i * 0.14, 0])))), ...[0.02, 1.18].map((y, i) => to('r', tube(0.4, 0.15, 0.12, 'dark', [1.75, y, 0])))),
  part('transformer', 'r', to('r', one(box(1.1, 0.25, 1, 'iron', [1.8, -1.05, -0.6]), box(1.1, 0.25, 1, 'iron', [1.8, -0.25, -0.6]), box(0.25, 0.7, 1, 'iron', [1.8, -0.65, -0.6]))), ...[-0.45, -0.85].map((y, i) => to('r', tube(0.42, 0.2, 0.3, i ? 'copper' : 'red', [1.8, y, -0.6])))),
  part('capacitor', 'r', to('r', one(box(0.6, 0.9, 0.4, 'alu', [1.8, -0.7, 0.5]), ...[-0.15, 0.15].map(x => box(0.05, 0.2, 0.15, 'gold', [1.8 + x, -0.18, 0.5])))), to('r', one(cyl(0.07, 0.35, 'black', [1.8, -0.18, 0.95], 'x'), cyl(0.02, 0.8, 'steel', [1.8, -0.18, 0.95], 'x')))),
  part('fan', 'b', to('b', fanZ(5, 0.55, 'cream', [1.75, 0.5, -1.2])), motorSet('b', [1.75, 0.5, -1.7], 0.28, 0.3, 'z')),
  part('interlock', 'f', ...[0.6, 0, -0.6].map(y => to('f', one(box(0.25, 0.35, 0.5, 'black', [1.25, y, 1.5]), box(0.08, 0.1, 0.1, 'red', [1.25, y, 1.8]))))),
  part('panel', 'f', board('f', 0.9, 2, [2, 0, 1.6], 2), to('f', one(pan(1.2, 2.7, 'black', [2, 0, 2.1]), box(0.8, 0.35, 0.05, mat(0x1e7a4c), [2, 0.95, 2.18]), ...many(12, i => box(0.2, 0.2, 0.06, 'grey', [1.72 + i % 3 * 0.28, 0.45 - (i / 3 | 0) * 0.35, 2.18]))))),
  part('door', 'f', to('f', pan(3, 2, 'dark', [-0.8, 0, 1.7], many(60, i => [-1.25 + i % 10 * 0.28, -0.7 + (i / 10 | 0) * 0.28, 0.09]), 0.03)), to('f', one(pan(3.7, 2.7, 'black', [-0.8, 0, 2], [[0, 0, 2.7, 1.8]]), box(0.12, 2.2, 0.2, 'steel', [0.85, 0, 2.2]))), to('f', pan(2.8, 1.9, glass(0x2a313c, 0.4), [-0.8, 0, 2.15], [], 0.05))),
  part('case', 'u', to('u', one(box(5.2, 0.08, 3.45, 'grey', [0, 1.5, 0.125]), ...[-2.6, 2.7].map(x => box(0.08, 3, 3.45, 'grey', [x, 0, 0.125])))), many(3, i => screw('b', [-2 + i * 2, 1.4, -1.65], 0.4, 0.06))) ] });
export const induction = () => ({ view: [4, 6, 7], parts: [
  part('coil', null, to('u', spiral(0.45, 1.7, 9, 0.065, 'copper', [0, 0, 0]))),
  part('ferrite', 'd', many(6, i => { const t = i / 6 * Math.PI * 2, o = box(1.1, 0.12, 0.25, 'ink', [1.1 * Math.cos(t), -0.2, 1.1 * Math.sin(t)]); o.rotation.y = -t; return to('d', o); })),
  part('sensor', 'u', to('u', one(cyl(0.2, 0.15, 'white', [0, 0.12, 0]), wire([[0, 0.05, 0], [0.1, -0.1, 0.2], [1.8, -0.1, 0.5]], 0.025, 'red')))),
  part('pcb', 'd', to('d', box(3.8, 0.08, 3, 'pcb', [0, -0.9, 0])), to('d', one(box(1.1, 0.4, 0.7, 'alu', [-1, -0.65, 0.8]), ...many(5, i => box(1.1, 0.15, 0.05, 'alu', [-1, -0.4, 0.5 + i * 0.15]))))),
  part('igbt', 'd', ...[-1.3, -0.7].map(x => to('f', box(0.35, 0.45, 0.12, 'black', [x, -0.62, 1.25])))),
  part('capacitors', 'd', ...[0.4, 1.1].map(x => to('u', box(0.5, 0.5, 0.35, 'blue', [x, -0.55, 0.9])))),
  part('fan', 'd', to('d', one(cyl(0.7, 0.06, 'black', [0.9, -1.15, -0.5]), ...many(9, i => { const t = i / 9 * 6.28, o = box(0.5, 0.25, 0.04, 'black', [0.9 + 0.42 * Math.cos(t), -1.28, -0.5 + 0.42 * Math.sin(t)]); o.rotation.y = -t; return o; })))),
  part('glass', 'u', to('u', one(box(4.8, 0.12, 4.4, mat(0x161c26, { roughness: 0.15 }), [0, 0.4, 0]), torus(1.75, 0.025, 'grey', [0, 0.47, 0])))),
  part('pot', 'u', to('u', one(tube(1.7, 1.6, 1.5, 'steel', [0, 1.35, 0]), cyl(1.7, 0.14, 'iron', [0, 0.62, 0]), ...[-1, 1].map(s => box(0.5, 0.12, 0.6, 'black', [s * 1.9, 1.8, 0]))))),
  part('case', 'd', to('d', one(box(4.8, 0.1, 4.4, 'black', [0, -1.75, 0]), ...[-1, 1].flatMap(s => [box(0.1, 2.05, 4.4, 'black', [s * 2.4, -0.73, 0]), box(4.8, 2.05, 0.1, 'black', [0, -0.73, s * 2.2])]))), ...[[-2, -1.8], [2, -1.8], [-2, 1.8], [2, 1.8]].map(([x, z]) => to('d', cyl(0.2, 0.15, 'rubber', [x, -1.9, z])))) ] });
export const fridge = () => ({ view: [5, 3, 9], open: [9, 3, 6], parts: [
  part('liner', null, shell(2.6, 1.4, 2.2, 'white', [0, 2, 0], 0.08), to('d', shell(2.6, 2.8, 2.2, 'white', [0, -0.5, 0], 0.08))),
  part('evaporator', 'b', exchanger('f', 2, 0.9, [0, 2, -0.8], 18, 0.25)),
  part('fan', 'f', to('f', fanZ(4, 0.35, 'cream', [0, 2, -0.45])), to('f', one(cyl(0.15, 0.3, 'dark', [0, 2, -0.15], 'z')))),
  part('shelves', 'f', ...many(3, i => to('f', box(2.3, 0.05, 1.7, glass(0xcfe4f5, 0.5), [0, 0.4 - i * 0.75, 0.1]))), to('f', one(pan(2.2, 0.55, glass(0xcfe4f5, 0.45), [0, -1.6, 0.9]), box(2.2, 0.05, 1.5, glass(0xcfe4f5, 0.45), [0, -1.85, 0.1])))),
  part('defrost', 'b', to('f', zig(1.8, 0.35, 3, 0.05, 'orange', [0, 1.45, -0.7]))),
  part('thermostat', 'f', to('f', one(box(0.7, 0.3, 0.35, 'white', [0.7, 0.75, 0.7]), cyl(0.1, 0.12, 'blue', [0.7, 0.75, 0.93], 'z'))), to('f', ball(0.13, mat(0xffe08a), [-0.7, 0.75, 0.6]))),
  part('foam', 'b', ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', box(0.3, 4.9, 2.3, 'yellow', [s * 1.55, 0.35, 0]))), to('b', box(2.8, 4.9, 0.3, 'yellow', [0, 0.35, -1.35]))),
  part('condenser', 'b', to('b', one(zig(2.6, 3.6, 13, 0.05, 'black', [0, 0.8, -1.9]), ...many(12, i => cyl(0.02, 3.7, 'black', [-1.2 + i * 0.22, 0.8, -1.82]))))),
  part('capillary', 'b', to('b', helix(0.18, 0.5, 8, 0.02, 'copper', [1.2, -1.7, -1.9])), to('b', cyl(0.12, 0.6, 'copper', [0.7, -1.7, -1.9]))),
  part('compressor', 'd', comp('b', [-0.4, -2.75, -0.9], 0.55, 1.2)),
  part('door', 'f', ...[[2.05, 1.5], [-0.45, 3]].map(([y, h]) => to('f', one(box(3.4, h, 0.25, 'steel', [0, y, 1.6]), box(0.1, h * 0.5, 0.2, 'dark', [-1.4, y, 1.85])))), ...[[2.05, 1.4], [-0.45, 2.9]].map(([y, h]) => to('f', pan(3.1, h, 'rubber', [0, y, 1.38], [[0, 0, 2.8, h - 0.3]], 0.1)))),
  part('case', 'u', to('u', box(3.5, 0.1, 2.9, 'grey', [0, 2.9, 0])), ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', box(0.08, 6.2, 2.9, 'grey', [s * 1.78, -0.2, 0])))) ] });
export const blender = () => ({ view: [5, 3, 8], parts: [
  part('blades', null, one(cyl(0.16, 0.3, 'steel', [0, 0.1, 0]), ...many(4, i => { const t = i * Math.PI / 2, o = box(0.75, 0.05, 0.2, 'steel', [0.4 * Math.cos(t), i % 2 ? 0.32 : 0.12, 0.4 * Math.sin(t)]); o.rotation.set(0, -t, i % 2 ? 0.5 : -0.3); return o; }))),
  part('seal', 'd', to('d', torus(0.5, 0.08, 'rubber', [0, -0.15, 0])), to('d', tube(0.22, 0.09, 0.4, 'gold', [0, -0.2, 0]))),
  part('jar', 'u', to('u', one(cyl(1.35, 2.8, glass(0xbcd8f5, 0.32), [0, 1.6, 0], 'y', 1), wire([[1.35, 2.7, 0], [2.1, 2.6, 0], [2, 1, 0], [1.15, 0.7, 0]], 0.13, glass(0xbcd8f5, 0.7))))),
  part('lid', 'u', to('u', cyl(1.42, 0.2, 'black', [0, 3.1, 0])), to('u', cyl(0.4, 0.4, glass(0xbcd8f5, 0.5), [0, 3.35, 0]))),
  part('coupling', 'd', ...[-0.5, -0.75].map(y => to('d', one(cyl(0.35, 0.12, 'rubber', [0, y, 0]), ...many(6, i => box(0.12, 0.2, 0.12, 'rubber', [0.26 * Math.cos(i * 1.047), y, 0.26 * Math.sin(i * 1.047)])))))),
  part('motor', 'd', motorSet('d', [0, -1.75, 0], 0.75, 1.1, 'y')),
  part('brushes', 'r', to('d', one(cyl(0.3, 0.35, 'copper', [0, -2.65, 0]), ...many(10, i => box(0.02, 0.36, 0.02, 'ink', [0.3 * Math.cos(i * 0.628), -2.65, 0.3 * Math.sin(i * 0.628)])))), ...[-1, 1].flatMap(s => [to(s < 0 ? 'l' : 'r', box(0.35, 0.2, 0.2, 'ink', [s * 0.5, -2.65, 0])), spring(s < 0 ? 'l' : 'r', 0.08, 0.3, [s * 0.85, -2.65, 0], 'x', 5)])),
  part('controls', 'f', board('f', 1.4, 0.6, [0, -2.4, 0.95], 2), to('f', cyl(0.4, 0.35, 'orange', [0, -2.4, 1.75], 'z'))),
  part('case', 'd', to('d', one(cyl(1.2, 2.2, mat(0x2a313c, { transparent: true, opacity: 0.85 }), [0, -1.9, 0], 'y', 1.55))), to('d', one(cyl(1.55, 0.1, 'dark', [0, -3.05, 0]), ...many(4, i => cyl(0.15, 0.15, 'rubber', [1.2 * Math.cos(i * 1.57 + 0.78), -3.15, 1.2 * Math.sin(i * 1.57 + 0.78)]))))) ] });
export const dishwasher = () => ({ view: [5, 3, 9], open: [9, 3, 6], parts: [
  part('tub', null, shell(3.2, 3.6, 2.8, 'steel', [0, 0.6, 0], 0.07)),
  part('racks', 'f', ...[1.3, -0.5].map(y => to('f', one(...many(9, i => box(0.04, 0.45, 2.3, glass(0x3a78d0, 0.75), [-1.3 + i * 0.325, y, 0])), box(2.7, 0.05, 2.4, 'blue', [0, y - 0.24, 0]), ...many(5, i => { const o = cyl(0.5, 0.05, 'white', [-0.9 + i * 0.4, y + 0.35, 0.3], 'x'); return o; }))))),
  part('arms', 'd', ...[0.5, -1.05].map((y, k) => to(k ? 'd' : 'f', one(box(2.6, 0.1, 0.3, 'grey', [0, y, 0]), cyl(0.2, 0.2, 'dark', [0, y, 0]), ...many(6, i => cyl(0.05, 0.05, 'blue', [-1.1 + i * 0.44, y + 0.08, 0])))))),
  part('filter', 'd', to('d', one(cyl(0.45, 0.5, 'dark', [0, -1.5, 0.3]), torus(0.45, 0.05, 'grey', [0, -1.25, 0.3])))),
  part('pump', 'd', to('d', one(cyl(0.45, 0.3, 'cream', [-0.6, -2, 0.2], 'x'), cyl(0.15, 0.5, 'cream', [-0.6, -1.75, 0.2]))), motorSet('l', [-1.15, -2, 0.2], 0.38, 0.5, 'x')),
  part('heater', 'd', to('d', one(tube(0.3, 0.24, 1, 'steel', [0.6, -2, 0.2], 'x'), helix(0.16, 0.9, 6, 0.04, 'orange', [0.6, -2, 0.2], 'x')))),
  part('drain', 'd', to('b', one(cyl(0.3, 0.5, 'navy', [0.8, -2, -0.8], 'z'))), to('b', cord('grey', [0.8, -2, -1.1], [1, -1.5, -1.7], [1.2, 0.5, -1.8], [1.3, -0.8, -1.9]))),
  part('valve', 'b', to('b', one(box(0.4, 0.4, 0.5, 'white', [-1.2, -1.9, -1.4]), cyl(0.18, 0.4, 'copper', [-1.2, -1.55, -1.4]))), to('b', cord('blue', [-1.2, -1.9, -1.7], [-1.4, -1.8, -2.2], [-1.6, -1.2, -2.6]))),
  part('control', 'f', board('f', 2.4, 0.4, [0, 2.1, 1.7]), to('f', one(cyl(0.2, 0.3, 'white', [0.8, 0.4, 1.75], 'z'), box(0.7, 0.6, 0.2, 'white', [0.8, 0.4, 1.7])))),
  part('door', 'f', to('f', box(3.4, 4, 0.2, 'white', [0, 0.4, 2.1])), to('f', one(box(3.4, 4, 0.12, 'steel', [0, 0.4, 2.4]), cyl(0.08, 2.4, 'dark', [0, 1.9, 2.65], 'x')))),
  part('case', 'u', to('u', box(3.6, 0.1, 3.55, 'grey', [0, 2.6, 0.175])), ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', box(0.08, 5, 3.55, 'grey', [s * 1.8, 0, 0.175]))), to('d', box(3.6, 0.1, 3.2, 'dark', [0, -2.55, 0]))) ] });
