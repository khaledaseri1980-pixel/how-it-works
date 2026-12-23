// أجهزة التنظيف والعناية والتكييف.
import { ball, bearing, board, box, comp, cord, cyl, drumFan, exchanger, fanZ, flat, four, glass, helix, many, mat, motorSet, one, pan, part, scr4, screw, shell, spring, T, to, torus, tube, wire, zig } from './homekit.js';
const drum = (r, l, c, z = 0) => one(...many(16, i => { const t = i / 16 * 6.283, o = box(0.05, 0.42 * r / 1.05, l, c, [r * Math.cos(t), r * Math.sin(t), z]); o.rotation.z = t; return o; }), cyl(r, 0.08, c, [0, 0, z - l / 2], 'z'), torus(r, 0.07, c, [0, 0, z + l / 2], 'z'), ...many(3, i => { const t = i * 2.094, o = box(0.35, 0.18, l * 0.85, 'white', [(r - 0.2) * Math.cos(t), (r - 0.2) * Math.sin(t), z]); o.rotation.z = t; return o; }));
export const washer = () => ({ view: [4, 3, 9], open: [9, 3, 6], spin: ['drum'], axis: 'z', parts: [
  part('drum', null, drum(1.4, 1.9, 'steel')),
  part('tub', 'b', to('b', one(tube(1.7, 1.62, 2.2, glass(0xd5dbe4, 0.5), [0, 0, 0], 'z'), cyl(1.7, 0.1, 'grey', [0, 0, -1.15], 'z')))),
  part('heater', 'd', to('d', wire([[-0.4, -1.52, -0.9], [-0.4, -1.52, 0.8], [0.4, -1.52, 0.8], [0.4, -1.52, -0.9]], 0.05, 'orange'))),
  part('bearings', 'b', bearing('b', [0, 0, -1.4], 0.4, 0.15, 0.2), to('b', cyl(0.14, 0.9, 'steel', [0, 0, -1.6], 'z'))),
  part('pulley', 'b', to('b', one(torus(1.1, 0.07, 'alu', [0, 0, -2], 'z'), ...many(5, i => { const o = box(1.05, 0.12, 0.06, 'alu', [0.52 * Math.cos(i * 1.2566), 0.52 * Math.sin(i * 1.2566), -2]); o.rotation.z = i * 1.2566; return o; }))), to('b', wire([[-1.17, 0, -2.05], [0, 1.17, -2.05], [1.17, 0, -2.05], [0.8, -1.2, -2.05], [0.2, -2, -2.05], [-0.3, -1.9, -2.05], [-0.9, -0.9, -2.05], [-1.17, 0, -2.05]], 0.05, 'rubber'))),
  part('motor', 'd', motorSet('d', [0, -1.95, -1.2], 0.4, 0.9, 'z')),
  part('weight', 'u', to('u', box(2, 0.45, 1.2, mat(0x9aa0a6), [0, 1.95, 0])), ...[-0.7, 0.7].map(x => screw('u', [x, 2.2, 0], 0.5, 0.09))),
  part('suspension', 'u', ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', helix(0.13, 0.7, 7, 0.035, 'steel', [s * 1.6, 2, 0.2]))), ...[-1, 1].map(s => { const o = one(cyl(0.1, 0.7, 'dark', [0, 0.3, 0]), cyl(0.05, 0.9, 'steel', [0, -0.3, 0])); o.position.set(s * 1.5, -1.9, 0.3); o.rotation.z = s * 0.4; return to(s < 0 ? 'l' : 'r', o); })),
  part('pump', 'd', to('f', one(cyl(0.35, 0.35, 'cream', [1.1, -2.2, 1], 'z'), cyl(0.12, 0.6, 'cream', [1.1, -1.85, 1]))), to('f', cyl(0.25, 0.3, 'navy', [1.1, -2.2, 0.55], 'z'))),
  part('valve', 'u', to('u', one(box(0.7, 0.35, 0.4, 'white', [-1.1, 2.2, -1.2]), ...[-1.3, -0.9].map(x => cyl(0.12, 0.3, 'blue', [x, 2.45, -1.2])))), to('f', one(pan(1, 0.5, 'white', [-1.1, 2.3, 1.55]), box(0.9, 0.35, 1, 'grey', [-1.1, 2.3, 1])))),
  part('level', 'r', to('r', one(cyl(0.3, 0.2, 'white', [1.5, 2.1, 0.9]), wire([[1.5, 2, 0.9], [1.75, 0, 0.9], [1.5, -1.6, 0.7]], 0.04, glass(0xbcd8f5, 0.7))))),
  part('board', 'f', board('f', 1.8, 0.5, [0.5, 2.3, 1.4])),
  part('door', 'f', to('f', torus(1.15, 0.16, 'rubber', [0, 0, 1.35], 'z')), to('f', one(torus(1.2, 0.13, 'steel', [0, 0, 1.9], 'z'), cyl(1.1, 0.4, glass(0xbcd8f5, 0.4), [0, 0, 1.75], 'z', 0.85)))),
  part('case', 'f', to('f', pan(3.8, 5.4, 'white', [0, 0, 1.75], [[0, 0, 1.2], [-1.1, 2.3, 1.05, 0.55]], 0.08)), to('b', shell(3.8, 5.4, 3.8, 'white', [0, 0, -0.4], 0.08))) ] });
export const dryer = () => ({ view: [4, 3, 9], open: [9, 3, 6], spin: ['drum'], axis: 'z', parts: [
  part('drum', null, drum(1.5, 2, 'steel')),
  part('belt', 'u', to('u', torus(1.58, 0.05, 'rubber', [0, 0, -0.2], 'z')), to('l', one(cyl(0.18, 0.15, 'cream', [-1.3, -1.75, -0.2], 'z'), box(0.1, 0.7, 0.08, 'steel', [-1.3, -1.95, -0.3])))),
  part('motor', 'd', motorSet('d', [-0.6, -2.1, 0], 0.38, 0.8, 'z')),
  part('fan', 'd', to('d', drumFan(0.4, 0.3, 'cream', [-0.6, -2.1, 1], 'z', 16))),
  part('heater', 'b', to('b', one(shell(1.8, 1.2, 0.5, 'alu', [0, 0.2, -1.5], 0.05), zig(1.5, 0.9, 6, 0.05, 'orange', [0, 0.2, -1.4])))),
  part('safety', 'b', ...[-0.4, 0.4].map((x, i) => to('b', one(cyl(0.18, 0.12, i ? 'red' : 'white', [x, 1.1, -1.7], 'z'), box(0.5, 0.12, 0.04, 'steel', [x, 1.1, -1.65]))))),
  part('filter', 'f', to('f', one(pan(1.4, 0.7, glass(0xf2efe6, 0.7), [0, -1.35, 1.35], [], 0.05), box(1.5, 0.08, 0.12, 'blue', [0, -0.98, 1.35])))),
  part('sensor', 'f', ...[-0.15, 0.15].map(y => to('f', box(0.9, 0.07, 0.08, 'gold', [0, 1.25 + y, 1.4])))),
  part('board', 'f', board('f', 2, 0.5, [0.3, 2.3, 1.4])),
  part('door', 'f', to('f', one(torus(1.15, 0.13, 'steel', [0, 0, 1.95], 'z'), cyl(1.08, 0.2, glass(0x2a313c, 0.55), [0, 0, 1.9], 'z')))),
  part('case', 'f', to('f', pan(3.8, 5.4, 'white', [0, 0, 1.7], [[0, 0, 1.2]], 0.08)), to('b', shell(3.8, 5.4, 3.6, 'white', [0, 0, -0.3], 0.08))) ] });
export const vacuum = () => ({ view: [6, 4, 7], parts: [
  part('impeller', null, to('r', drumFan(0.85, 0.3, 'alu', [0, 0, 0], 'x', 14))),
  part('housing', 'l', to('l', one(tube(1, 0.92, 0.5, 'steel', [-0.05, 0, 0], 'x'), tube(1, 0.35, 0.06, 'steel', [-0.32, 0, 0], 'x')))),
  part('motor', 'r', motorSet('r', [0.9, 0, 0], 0.65, 0.8, 'x')),
  part('brushes', 'r', to('r', one(cyl(0.25, 0.35, 'copper', [1.8, 0, 0], 'x'))), ...[-1, 1].flatMap(s => [to(s < 0 ? 'b' : 'f', box(0.2, 0.2, 0.35, 'ink', [1.8, 0, s * 0.45])), spring(s < 0 ? 'b' : 'f', 0.07, 0.25, [1.8, 0, s * 0.8], 'z', 5)])),
  part('hepa', 'r', to('r', one(...many(12, i => box(0.4, 1.6, 0.05, 'white', [2.5, 0, -0.75 + i * 0.136])), shell(0.5, 1.7, 1.7, 'blue', [2.5, 0, 0], 0.06)))),
  part('prefilter', 'l', to('l', cyl(0.9, 0.15, mat(0x5b6b80), [-0.75, 0, 0], 'x'))),
  part('bag', 'l', to('l', one(box(1.7, 1.7, 1.7, mat(0xe8dcc2), [-1.85, 0, 0]), tube(0.4, 0.3, 0.1, 'cream', [-2.75, 0, 0], 'x')))),
  part('hose', 'l', to('l', one(tube(0.38, 0.3, 0.4, 'dark', [-3.3, 0, 0], 'x'), wire([[-3.4, 0, 0], [-4.2, 0.1, 0], [-4.8, 1, 0], [-4.9, 2.1, 0]], 0.28, 'dark'), ...many(5, i => torus(0.29, 0.04, 'black', [-3.6 - i * 0.14, 0, 0], 'x'))))),
  part('cable', 'b', to('b', one(cyl(0.75, 0.08, 'cream', [1.4, 0, -1.2], 'z'), torus(0.45, 0.17, 'black', [1.4, 0, -1.38], 'z'), cyl(0.75, 0.08, 'cream', [1.4, 0, -1.56], 'z')))),
  part('control', 'u', board('u', 1, 0.8, [1.2, 1.1, 0], 2), to('u', cyl(0.25, 0.2, 'orange', [1.2, 1.75, 0]))),
  part('case', 'u', to('u', one(box(5.9, 0.12, 2.6, 'red', [-0.1, 1.5, 0]), ...[-1, 1].map(s => box(5.9, 1.4, 0.1, 'red', [-0.1, 0.8, s * 1.75])), wire([[-1.2, 1.5, 0], [-0.9, 2.1, 0], [0.4, 2.1, 0], [0.7, 1.5, 0]], 0.13, 'black'))), to('d', one(box(5.9, 0.14, 3.4, 'dark', [-0.1, -1.4, 0]))), ...[-1, 1].map(s => to(s < 0 ? 'b' : 'f', cyl(0.8, 0.25, 'black', [1.9, -1, s * 1.95], 'z')))) ] });
const sole = (k, d, c, y, holes) => { const o = flat([[-2.4, -1.1], [-2.4, 1.1], [0.6, 1.05], [1.8, 0.6], [2.7, 0], [1.8, -0.6], [0.6, -1.05]].map(([a, b]) => [a * k, b * k]), d, c, [0, y, 0], holes); o.rotation.x = Math.PI / 2; return o; };
export const iron = () => ({ view: [5, 3, 8], open: [6, 5, 7], parts: [
  part('sole', null, sole(1, 0.12, 'steel', -1.2, many(12, i => [-1.6 + (i % 6) * 0.55, i < 6 ? 0.55 : -0.55, 0.07]))),
  part('element', 'u', to('u', wire([[-1.9, -1, 0.5], [0.6, -1, 0.6], [2, -1, 0], [0.6, -1, -0.6], [-1.9, -1, -0.5]], 0.1, 'orange'))),
  part('steam', 'u', to('u', one(sole(0.85, 0.25, 'alu', -0.72, [[1.2, 0, 0.12]])))),
  part('thermostat', 'u', to('u', one(box(0.8, 0.05, 0.25, 'copper', [-0.9, -0.5, 0]), box(0.8, 0.05, 0.25, 'steel', [-0.9, -0.44, 0]))), to('u', one(cyl(0.2, 0.3, 'white', [-0.9, -0.2, 0]), cyl(0.06, 0.7, 'steel', [-0.9, 0.2, 0]))), to('u', cyl(0.45, 0.2, 'orange', [-0.9, 0.65, 0]))),
  part('fuse', 'b', to('b', one(cyl(0.09, 0.4, 'steel', [-0.4, -0.45, -0.7], 'x'), cyl(0.025, 1.1, 'copper', [-0.4, -0.45, -0.7], 'x')))),
  part('valve', 'u', to('u', one(cyl(0.12, 0.5, 'gold', [1.2, -0.35, 0]), cyl(0.05, 0.9, 'steel', [1.2, 0.1, 0]))), to('u', cyl(0.16, 0.2, 'blue', [1.2, 1.45, 0]))),
  part('tank', 'u', to('u', one(sole(0.8, 0.7, glass(0x7db7f0, 0.45), 0.25), cyl(0.18, 0.3, glass(0x7db7f0, 0.6), [1.75, 0.65, 0])))),
  part('spray', 'r', to('r', one(cyl(0.1, 0.35, 'dark', [2.2, 0.65, 0], 'x')))),
  part('handle', 'u', to('u', one(wire([[-1.9, 0.6, 0], [-2, 1.7, 0], [-0.6, 1.95, 0], [1, 1.8, 0], [1.6, 0.9, 0]], 0.24, 'navy'), box(0.3, 1.6, 1.6, 'navy', [-2.1, 0.1, 0])))),
  part('cord', 'l', to('l', one(cyl(0.16, 0.5, 'rubber', [-2.4, 1.5, 0], 'x'), cord('black', [-2.6, 1.5, 0], [-3.3, 1.6, 0], [-3.8, 0.9, 0.3], [-4, -0.2, 0.6]))), screw('l', [-2.3, 0.4, 0], 0.5)) ] });
export const hairdryer = () => ({ view: [4, 3, 8], parts: [
  part('mica', null, to('l', one(box(2, 1.5, 0.04, 'cream', [0, 0, 0]), box(2, 0.04, 1.5, 'cream', [0, 0, 0])))),
  part('element', 'l', ...many(3, i => to('l', helix(0.62, 0.5, 5, 0.035, 'orange', [-0.65 + i * 0.65, 0, 0], 'x')))),
  part('safety', 'l', to('f', one(box(0.35, 0.05, 0.15, 'copper', [-0.8, 0.2, 0.35]), box(0.35, 0.05, 0.15, 'steel', [-0.8, 0.27, 0.35]))), to('b', one(cyl(0.07, 0.3, 'steel', [-0.8, 0, -0.4], 'x'), cyl(0.02, 0.7, 'copper', [-0.8, 0, -0.4], 'x')))),
  part('fan', 'r', to('r', (() => { const g = one(cyl(0.22, 0.35, 'black', [1.45, 0, 0], 'x'), ...many(7, i => { const t = i / 7 * 6.283, o = box(0.05, 0.55, 0.35, 'black', [1.45, 0.5 * Math.cos(t), 0.5 * Math.sin(t)]); o.rotation.set(t, 0.6, 0); return o; })); return g; })())),
  part('motor', 'r', motorSet('r', [2, 0, 0], 0.35, 0.5, 'x')),
  part('filter', 'r', to('r', one(tube(0.95, 0.75, 0.25, 'dark', [2.9, 0, 0], 'x'), ...many(7, i => box(0.05, 0.03, 1.5, 'steel', [2.9, -0.6 + i * 0.2, 0]))))),
  part('nozzle', 'l', to('l', one(...many(5, i => torus(0.15 + i * 0.16, 0.02, 'steel', [-1.35, 0, 0], 'x')))), to('l', cyl(0.75, 0.9, 'black', [-2, 0, 0], 'x', 0.35))),
  part('switches', 'd', to('d', one(box(0.35, 1.2, 0.1, 'pcb', [1.2, -1.7, 0]), ...[-1.4, -2].map(y => box(0.3, 0.35, 0.3, 'red', [1.2, y, 0.2])))), to('d', one(...many(4, i => cyl(0.05, 0.3, 'black', [1.05 + i * 0.12, -2.45, 0]))))),
  part('case', 'u', ...[-1, 1].map(s => to(s < 0 ? 'b' : 'f', one(tube(1.05, 0.97, 3.9, 'orange', [0.8, 0, 0], 'x', s > 0 ? -Math.PI : 0, Math.PI), box(0.75, 2, 0.1, 'orange', [1.2, -1.95, s * 0.35]), ...[-0.35, 0.35].map(x => box(0.08, 2, 0.33, 'orange', [1.2 + x, -1.95, s * 0.18]))))), ...[-1.2, -2.6].map(y => screw('f', [1.2, y, 0.42], 0.5, 0.06))),
  part('cord', 'd', to('d', one(cyl(0.14, 0.4, 'rubber', [1.2, -3.15, 0]), cord('black', [1.2, -3.3, 0], [1.2, -3.9, 0], [0.4, -4.2, 0], [-0.8, -4.1, 0])))) ] });
export const heater = () => ({ view: [4, 2, 9], open: [8, 2, 6], parts: [
  part('tank', null, one(tube(1.3, 1.22, 4, 'steel', [0, 0.3, 0], 'y', Math.PI * 0.15, Math.PI * 1.2), cyl(1.3, 0.1, 'steel', [0, 2.3, 0]), cyl(1.3, 0.1, 'steel', [0, -1.75, 0]))),
  part('element', 'd', to('d', one(cyl(0.45, 0.12, 'gold', [0, -1.95, 0]), wire([[-0.2, -1.9, 0], [-0.2, 0.2, 0], [0, 0.45, 0], [0.2, 0.2, 0], [0.2, -1.9, 0]], 0.08, 'orange')))),
  part('anode', 'd', to('r', one(cyl(0.12, 2.6, mat(0xb9c0c9), [0.65, -0.3, 0.2]), cyl(0.17, 0.15, 'gold', [0.65, -1.95, 0.2])))),
  part('thermostat', 'd', to('d', one(box(0.7, 0.5, 0.5, 'cream', [0, -2.4, 0]), cyl(0.12, 0.15, 'red', [0, -2.72, 0]))), to('d', cyl(0.05, 1.8, 'copper', [-0.35, -1.4, 0.25]))),
  part('pipes', 'd', to('l', one(cyl(0.1, 1, 'blue', [-0.8, -2.1, 0]), cyl(0.1, 0.35, 'blue', [-0.8, -2.8, 0]))), to('r', one(cyl(0.1, 4.6, 'red', [0.8, -0.5, -0.3])))),
  part('relief', 'l', to('l', one(cyl(0.18, 0.5, 'gold', [-1.1, -2.7, 0], 'x'), box(0.12, 0.3, 0.1, 'red', [-1.2, -2.4, 0]), cyl(0.08, 0.35, 'gold', [-1.1, -3, 0])))),
  part('foam', 'b', ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', tube(1.65, 1.33, 4.2, mat(0xf0c96a), [0, 0.3, 0], 'y', s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI)))),
  part('case', 'u', to('f', tube(1.76, 1.7, 5, 'white', [0, 0, 0], 'y', Math.PI, Math.PI)), to('b', tube(1.76, 1.7, 5, 'white', [0, 0, 0], 'y', 0, Math.PI)), to('u', cyl(1.76, 0.1, 'grey', [0, 2.6, 0])), to('d', cyl(1.76, 0.1, 'grey', [0, -2.6, 0]))),
  part('lamp', 'f', to('f', cyl(0.1, 0.15, 'red', [-0.4, -1.9, 1.85], 'z')), to('f', one(cyl(0.35, 0.1, 'white', [0.4, -1.9, 1.85], 'z'), box(0.03, 0.25, 0.04, 'red', [0.4, -1.82, 1.93])))) ] });
export const split = () => ({ view: [4, 3, 9], open: [7, 4, 8], spin: ['blower'], parts: [
  part('blower', null, to('f', drumFan(0.5, 4.6, 'dark', [0, 0, 0], 'x', 26))),
  part('motor', 'r', motorSet('r', [2.85, 0, 0], 0.4, 0.45, 'x', 'white')),
  part('coil', 'u', (() => { const [a, b] = exchanger('f', 4.6, 1.1, [0, 0.55, 0.85], 40, 0.25), [c, d] = exchanger('u', 4.6, 0.8, [0, 1, 0.1], 40, 0.25); return [a, b, c, d]; })()),
  part('drip', 'd', to('d', one(box(4.9, 0.06, 0.6, 'grey', [0, -0.25, 0.85]), box(4.9, 0.2, 0.05, 'grey', [0, -0.17, 1.15]))), to('d', cord('grey', [2.3, -0.3, 0.8], [2.5, -0.8, 0.4], [2.6, -1.5, -0.3]))),
  part('louver', 'd', to('d', box(4.6, 0.05, 0.5, 'white', [0, -0.8, 0.9])), to('d', one(...many(12, i => box(0.04, 0.3, 0.35, 'grey', [-2.1 + i * 0.38, -0.62, 0.6])))), to('l', one(cyl(0.18, 0.18, 'white', [-2.6, -0.8, 0.9], 'x'), box(0.1, 0.1, 0.5, 'gold', [-2.55, -0.8, 0.9])))),
  part('board', 'r', to('r', one(box(0.08, 1.2, 1, 'pcb', [3.45, 0.2, 0]), ...many(3, i => box(0.25, 0.25, 0.2, i ? 'black' : 'blue', [3.6, 0.5 - i * 0.35, 0.1]))))),
  part('sensors', 'f', ...[-1.6, 1.6].map((x, i) => to('f', one(cyl(0.05, 0.3, 'copper', [x, 0.7, 1.15]), wire([[x, 0.55, 1.15], [x + 0.2, 0.3, 1.2], [x + 0.5, 0.25, 1.2]], 0.02, i ? 'red' : 'black'))))),
  part('filter', 'f', ...[-1.2, 1.2].map(x => to('f', one(pan(2.3, 1.3, glass(0x3a78d0, 0.35), [x, 0.6, 1.35], [], 0.03), ...many(5, i => box(0.03, 1.3, 0.05, 'blue', [x - 1.1 + i * 0.55, 0.6, 1.35])))))),
  part('pipes', 'b', to('b', wire([[2.2, 0.9, 0], [2.6, 0.5, -0.6], [2.4, -0.4, -0.9], [1, -0.5, -1]], 0.11, 'copper')), to('b', wire([[1.9, 0.6, 0], [2.3, 0.2, -0.6], [2.1, -0.65, -0.9], [0.9, -0.75, -1]], 0.06, 'copper'))),
  part('case', 'u', to('f', pan(7.4, 1.9, 'white', [0.2, 0.55, 1.6])), to('b', one(box(7.4, 2.4, 0.08, 'grey', [0.2, 0.3, -1.2]))), ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', box(0.1, 2.4, 2.7, 'white', [0.2 + s * 3.72, 0.3, 0.2]))), to('u', box(7.4, 0.08, 2.7, 'white', [0.2, 1.55, 0.2]))) ] });
export const outdoor = () => ({ view: [4, 3, 9], open: [8, 4, 7], spin: ['fan'], axis: 'z', parts: [
  part('fan', null, to('f', fanZ(3, 1.35, 'white', [0, 0, 0], 0.7))),
  part('motor', 'b', motorSet('b', [0, 0, -0.65], 0.42, 0.45, 'z')),
  part('coil', 'b', exchanger('b', 3.4, 3, [0, 0, -1.4], 44, 0.3)),
  part('compressor', 'r', comp('r', [2.55, -0.6, -0.4], 0.55, 1.6)),
  part('accumulator', 'r', to('r', one(cyl(0.22, 1, 'black', [3.35, -0.5, -0.9]), wire([[3.35, 0, -0.9], [3.35, 0.4, -0.9], [2.9, 0.5, -0.8]], 0.05, 'copper')))),
  part('valve4', 'r', to('u', one(cyl(0.13, 0.7, 'gold', [2.5, 0.8, -0.6], 'x'), ...many(3, i => cyl(0.05, 0.35, 'copper', [2.3 + i * 0.2, 0.55, -0.6])), box(0.3, 0.3, 0.3, 'blue', [2.5, 1.02, -0.6])))),
  part('expansion', 'r', to('f', one(cyl(0.13, 0.35, 'gold', [2.4, 0.3, 0.5]), cyl(0.2, 0.3, 'blue', [2.4, 0.6, 0.5]), cyl(0.04, 0.5, 'copper', [2.4, -0.1, 0.5])))),
  part('board', 'u', board('u', 1.6, 1.8, [2.5, 1.45, -0.3], 3), to('u', one(...many(8, i => box(0.05, 0.35, 1.4, 'alu', [2 + i * 0.14, 2.2, -0.3]))))),
  part('service', 'r', ...[-0.9, -1.4].map((y, i) => to('r', one(cyl(i ? 0.14 : 0.1, 0.5, 'gold', [3.9, y, 0.4], 'x'), cyl(i ? 0.2 : 0.16, 0.12, 'gold', [4.1, y, 0.4], 'x'))))),
  part('grille', 'f', to('f', one(...many(6, i => torus(0.25 + i * 0.24, 0.025, 'dark', [0, 0, 1.05], 'z')), ...many(4, i => { const o = box(3, 0.04, 0.04, 'dark', [0, 0, 1.05]); o.rotation.z = i * Math.PI / 4; return o; })))),
  part('case', 'u', to('f', pan(5.4, 3.6, 'white', [1, 0, 0.9], [[-1, 0, 1.5]])), to('u', box(5.4, 0.08, 2.7, 'white', [1, 1.85, -0.4])), to('r', box(0.08, 3.6, 2.7, 'white', [3.72, 0, -0.4])), to('d', one(box(5.4, 0.1, 2.7, 'grey', [1, -1.85, -0.4]), ...[-0.8, 2.8].map(x => box(0.4, 0.2, 2.7, 'dark', [x, -2, -0.4]))))) ] });
export const cooler = () => ({ view: [5, 3, 9], open: [8, 5, 7], spin: ['blower'], parts: [
  part('blower', null, to('f', drumFan(0.95, 1.4, 'steel', [0, 0, 0], 'x', 28))),
  part('housing', 'u', to('u', one(tube(1.2, 1.14, 1.7, 'grey', [0, 0, 0], 'x', 0, Math.PI * 1.5)))),
  part('motor', 'r', motorSet('u', [0.6, 1.7, -0.2], 0.4, 0.7, 'x').map(o => to('u', o))),
  part('belt', 'r', to('r', torus(0.7, 0.06, 'alu', [1.2, 0, 0], 'x')), to('r', wire([[1.35, 0, 0.75], [1.35, -0.75, 0], [1.35, 0, -0.75], [1.35, 1.7, -0.42], [1.35, 1.9, -0.2], [1.35, 1.7, 0.02], [1.35, 0, 0.75]], 0.05, 'rubber'))),
  part('pump', 'd', to('d', one(cyl(0.35, 0.5, 'navy', [-1.1, -1.5, 0.9]), cyl(0.1, 0.4, 'dark', [-1.1, -1.05, 0.9])))),
  part('tubes', 'u', to('u', one(wire([[-1.1, -0.9, 0.9], [-1.1, 1.6, 0.9], [-1.4, 2.3, 0.4], [-1.4, 2.4, -1.2]], 0.06, 'cream'), ...[-1.45, 1.45].map(x => box(0.15, 0.12, 2.6, 'cream', [x, 2.45, 0]))))),
  part('float', 'd', to('d', one(ball(0.25, 'orange', [1.1, -1.4, 0.8]), wire([[1.1, -1.4, 0.8], [1.4, -1.2, 0.5], [1.7, -1.1, 0.3]], 0.03, 'gold'), cyl(0.1, 0.4, 'gold', [1.85, -1.1, 0.3], 'x')))),
  part('pads', 'l', ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', one(box(0.35, 3.6, 2.7, mat(0xd9b26a), [s * 2.1, 0.3, 0]), ...many(9, i => box(0.37, 0.05, 2.72, 'brown', [s * 2.1, -1.2 + i * 0.38, 0]))))), to('b', box(3.6, 3.6, 0.35, mat(0xd9b26a), [0, 0.3, -1.7]))),
  part('basin', 'd', to('d', one(box(4.8, 0.08, 4, 'grey', [0, -2.1, 0]), ...[-1, 1].flatMap(s => [box(0.08, 0.6, 4, 'grey', [s * 2.4, -1.8, 0]), box(4.8, 0.6, 0.08, 'grey', [0, -1.8, s * 2])])))),
  part('case', 'u', to('u', box(4.9, 0.1, 4.1, 'grey', [0, 2.7, 0])), to('f', one(pan(4.8, 4.2, 'grey', [0, 0.5, 2.05], [[0, 0.3, 2, 1.7]], 0.08), ...many(6, i => box(1.9, 0.05, 0.2, 'dark', [0, 0.1 + i * 0.28, 2.05])))), ...[-1, 1].map(s => to(s < 0 ? 'l' : 'r', one(...many(11, i => box(0.06, 0.2, 3.9, 'grey', [s * 2.45, -1.2 + i * 0.35, 0])))))) ] });
export const fan = () => ({ view: [4, 2, 9], open: [8, 3, 7], spin: ['blades'], axis: 'z', parts: [
  part('blades', null, to('f', fanZ(4, 1.6, mat(0x6fa8e8), [0, 0, 0], 0.55))),
  part('spinner', 'f', to('f', cyl(0.3, 0.2, 'white', [0, 0, 0.4], 'z', 0.36))),
  part('motor', 'b', to('b', one(tube(0.5, 0.42, 0.1, 'white', [0, 0, -0.35], 'z'))), motorSet('b', [0, 0, -1], 0.55, 0.5, 'z')),
  part('capacitor', 'b', to('d', one(box(0.5, 0.35, 0.22, 'white', [0, -0.75, -1]), ...[-0.1, 0.1].map(x => cord('black', [x, -0.6, -1], [x, -0.5, -1.1], [x * 3, -0.3, -1.2]))))),
  part('swing', 'b', to('b', one(cyl(0.3, 0.2, 'cream', [0, 0.1, -1.95], 'z'), cyl(0.08, 0.4, 'steel', [0, 0.1, -2.15], 'z'))), to('b', one(cyl(0.45, 0.12, 'cream', [0, -0.4, -2.2]), ...many(16, i => box(0.08, 0.12, 0.08, 'cream', [0.47 * Math.cos(i * 0.393), -0.4, -2.2 + 0.47 * Math.sin(i * 0.393)])))), to('b', box(0.12, 0.06, 1.1, 'steel', [0.4, -0.6, -2]))),
  part('cover', 'b', to('b', one(tube(0.75, 0.7, 1.6, 'white', [0, 0, -1.6], 'z'), cyl(0.75, 0.08, 'white', [0, 0, -2.45], 'z')))),
  part('guard', 'f', ...[-1, 1].map(s => to(s < 0 ? 'b' : 'f', one(...many(7, i => torus(0.45 + i * 0.22, 0.02, 'steel', [0, 0, s * 0.3 + s * 0.25], 'z')), ...many(10, i => { const t = i / 10 * 6.283, o = box(1.35, 0.03, 0.03, 'steel', [1.1 * Math.cos(t), 1.1 * Math.sin(t), s * 0.55]); o.rotation.z = t; return o; }))))),
  part('controls', 'd', to('f', one(box(1, 0.5, 0.1, 'pcb', [0, -2.6, -0.9]), ...many(4, i => box(0.18, 0.3, 0.25, i ? 'white' : 'red', [-0.35 + i * 0.23, -2.6, -0.72]))))),
  part('stand', 'd', to('d', one(cyl(0.16, 2.6, 'white', [0, -2.2, -1.3]), box(1.2, 0.7, 0.5, 'white', [0, -2.6, -1.3]))), to('d', one(cyl(1.4, 0.2, 'white', [0, -3.6, -1.3])))) ] });
