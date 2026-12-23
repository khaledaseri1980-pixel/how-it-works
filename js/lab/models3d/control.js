// أدوات التحكم الصناعية: نهاية الشوط والمؤقت والخلية الضوئية والعوامة والطوارئ ومراقب الأطوار والصمام ومفتاح الضغط.
import { ball, box, cyl, glass, helix, many, mat, nut, one, part, screw, spring, to, torus, tube, wire } from './homekit.js';
const cont = (d, x, y, z, nc) => [to('l', one(box(0.5, 0.09, 0.3, 'copper', [x - 0.42, y, z]), cyl(0.1, 0.1, 'grey', [x - 0.24, y + (nc ? -0.09 : 0.09), z]))), to('r', one(box(0.5, 0.09, 0.3, 'copper', [x + 0.42, y, z]), cyl(0.1, 0.1, 'grey', [x + 0.24, y + (nc ? -0.09 : 0.09), z]))), to(d, box(0.85, 0.08, 0.26, 'copper', [x, y + (nc ? -0.2 : 0.3), z]))];
const din = (...labels) => part('case', 'b', to('b', one(box(1.9, 4.4, 0.14, 'grey', [0, 0, -1.3]), ...[-1, 1].map(s => box(0.1, 4.4, 2.3, 'grey', [s * 0.95, 0, -0.1])), box(1.9, 0.12, 2.3, 'grey', [0, 2.2, -0.1]), box(1.9, 0.12, 2.3, 'grey', [0, -2.2, -0.1]))));
const terms = () => part('terminals', 'u', ...[-0.55, 0, 0.55].map(x => screw('u', [x, 2.6, 0.5], 0.45, 0.12)), ...[-0.55, 0, 0.55].map(x => screw('d', [x, -2.6, 0.5], 0.45, 0.12)));
const relayBlock = () => part('relay', 'd', to('d', one(box(1.2, 0.9, 0.9, 'blue', [0, -1.35, -0.4]), ...[-0.4, 0, 0.4].map(x => box(0.08, 0.3, 0.05, 'steel', [x, -1.35, 0.1])))));

export const limitsw = () => ({ view: [5, 3, 8], parts: [
  part('contacts', null, box(1.2, 1.5, 0.35, 'black', [0, -0.5, -0.35]), ...cont('f', 0, -0.2, 0.05, true), ...cont('f', 0, -0.85, 0.05, false)),
  part('plunger', 'u', to('u', cyl(0.13, 1.1, 'cream', [0, 0.95, 0]))),
  part('spring', 'u', spring('u', 0.24, 0.6, [0, 0.85, 0])),
  part('head', 'u', to('u', one(box(1.5, 0.95, 1.2, 'blue', [0, 1.95, 0]), cyl(0.36, 0.5, 'blue', [0, 1.95, 0.8], 'z')))),
  part('shaft', 'f', to('f', cyl(0.2, 1.1, 'steel', [0, 1.95, 1.2], 'z'))),
  part('lever', 'f', to('f', one(box(0.36, 1.9, 0.16, 'steel', [0, 2.75, 1.65]), cyl(0.32, 0.2, 'steel', [0, 1.95, 1.65], 'z'))), nut('f', [0, 1.95, 1.9], 0.22, 0.18)),
  part('roller', 'f', to('f', tube(0.42, 0.14, 0.24, 'orange', [0, 3.55, 1.95], 'z')), to('f', cyl(0.12, 0.5, 'steel', [0, 3.55, 1.95], 'z'))),
  part('gasket', 'f', to('f', one(...[-1, 1].map(s => box(0.08, 2.6, 0.08, 'rubber', [s * 0.72, -0.35, 0.68])), ...[-1.62, 0.92].map(y => box(1.5, 0.08, 0.08, 'rubber', [0, y, 0.68]))))),
  part('cover', 'f', to('f', box(1.6, 2.7, 0.16, 'blue', [0, -0.35, 0.82])), ...[[-0.65, 0.85], [0.65, 0.85], [-0.65, -1.55], [0.65, -1.55]].map(([x, y]) => screw('f', [x, y, 0.95], 0.3, 0.07))),
  part('body', 'b', to('b', one(box(1.6, 2.7, 0.14, 'blue', [0, -0.35, -0.75]), ...[-1, 1].map(s => box(0.12, 2.7, 1.3, 'blue', [s * 0.78, -0.35, -0.05])), box(1.6, 0.12, 1.3, 'blue', [0, 0.95, -0.05]), box(1.6, 0.12, 1.3, 'blue', [0, -1.7, -0.05])))),
  part('gland', 'd', to('d', one(cyl(0.45, 0.5, 'dark', [0, -2.05, 0]), cyl(0.18, 1, 'black', [0, -2.7, 0])))) ] });

export const timer = () => ({ view: [5, 3, 8], parts: [
  part('board', null, one(box(0.08, 3.6, 1.7, 'pcb', [-0.5, 0, -0.2]), ...[[1.1, 0.2], [0.5, -0.5], [-0.2, 0.3]].map(([y, z]) => box(0.14, 0.24, 0.3, 'cream', [-0.4, y, z])))),
  part('chip', 'r', to('r', box(0.16, 0.6, 0.5, 'black', [-0.3, 0.55, 0.1]))),
  part('psu', 'r', to('r', cyl(0.24, 0.6, 'navy', [-0.1, 1.4, -0.4], 'x')), to('r', cyl(0.18, 0.5, 'navy', [-0.1, 1.4, 0.3], 'x'))),
  relayBlock(),
  part('dials', 'f', ...[0.75, 0, -0.75].map(y => to('f', one(cyl(0.3, 0.3, 'white', [0.2, y, 1.4], 'z'), box(0.07, 0.4, 0.06, 'orange', [0.2, y, 1.57]))))),
  part('leds', 'f', ...[['green', 1.35], ['red', 1.35]].map(([c, y], i) => to('f', cyl(0.09, 0.2, c, [i * 0.5 - 0.05, y, 1.3], 'z')))),
  part('face', 'f', to('f', box(1.8, 3.1, 0.12, 'cream', [0, 0, 1.15]))),
  din(), terms(),
  part('rail', 'b', to('b', one(box(4.4, 0.9, 0.07, 'steel', [0, 0, -1.75]), ...[-1, 1].map(s => box(4.4, 0.16, 0.07, 'steel', [0, s * 0.55, -1.62]))))) ] });

export const photocell = () => ({ view: [6, 3, 8], parts: [
  part('board', null, box(0.1, 2.2, 1.6, 'pcb', [0, 0, 0]), to('l', box(0.18, 0.5, 0.5, 'black', [-0.2, -0.2, 0.1]))),
  part('emitter', 'f', to('f', one(cyl(0.2, 0.3, mat(0xff5a4a, { emissive: 0xff2010, emissiveIntensity: 0.6 }), [0, 0.6, 1], 'z'), ball(0.2, mat(0xff5a4a), [0, 0.6, 1.15])))),
  part('receiver', 'f', to('f', one(box(0.4, 0.4, 0.16, 'black', [0, -0.45, 0.95]), box(0.2, 0.2, 0.05, 'gold', [0, -0.45, 1.05])))),
  part('lens', 'f', ...[0.6, -0.45].map(y => to('f', cyl(0.42, 0.14, glass(0xbcd8f5, 0.5), [0, y, 1.5], 'z')))),
  part('barrier', 'f', to('f', box(0.8, 0.08, 0.5, 'black', [0, 0.08, 1.2]))),
  part('pot', 'u', to('u', one(cyl(0.18, 0.3, 'orange', [0, 1.35, -0.4]), box(0.25, 0.05, 0.05, 'ink', [0, 1.52, -0.4])))),
  part('led', 'u', to('u', cyl(0.12, 0.25, 'green', [0, 1.33, 0.3]))),
  part('housing', 'b', to('b', one(...[-1, 1].map(s => box(0.12, 2.9, 2.5, 'ink', [s * 0.56, 0, 0.1])), box(1.2, 2.9, 0.12, 'ink', [0, 0, -1.15]), box(1.2, 0.12, 2.5, 'ink', [0, -1.45, 0.1])))),
  part('cable', 'd', to('d', one(cyl(0.22, 0.4, 'rubber', [0, -1.75, -0.6]), cyl(0.13, 1.4, 'black', [0, -2.6, -0.6])))),
  part('reflector', 'f', to('f', one(cyl(1.25, 0.18, 'red', [0, 0, 4.2], 'z'), cyl(1.35, 0.1, 'white', [0, 0, 4.32], 'z'))), screw('f', [0, 0, 4.55], 0.3, 0.1)) ] });

export const floatsw = () => ({ view: [4, 3, 8], parts: [
  part('micro', null, box(1, 0.6, 0.6, 'black', [0.3, 0, 0]), to('u', box(0.12, 0.2, 0.2, 'red', [0, 0.42, 0]))),
  part('ball', 'l', to('l', ball(0.32, 'steel', [-0.75, 0, 0]))),
  part('track', 'd', to('d', one(...[-0.28, 0.28].map(z => cyl(0.05, 1.5, 'cream', [-0.85, -0.42, z], 'x'))))),
  part('wires', 'r', ...['brown', 'blue', 'black'].map((c, i) => to(['u', 'f', 'd'][i], cyl(0.07, 1.1, c, [1.5, (1 - i) * 0.2, 0], 'x')))),
  part('foam', 'd', to('d', one(...[-1, 1].map(z => box(1.6, 0.35, 0.3, 'cream', [0, -0.75, z * 0.4]))))),
  part('shell', 'u', to('u', one(cyl(1.15, 0.12, 'orange', [0, 1.15, 0]), tube(1.7, 1.6, 0.8, 'orange', [0, 0.65, 0]))), to('d', one(cyl(1.15, 0.12, 'blue', [0, -1.35, 0]), tube(1.7, 1.6, 0.8, 'blue', [0, -0.85, 0])))),
  part('gland', 'r', to('r', cyl(0.35, 0.6, 'rubber', [2.2, 0, 0], 'x', 0.22))),
  part('cable', 'r', to('r', cyl(0.18, 2.6, 'black', [3.9, 0, 0], 'x'))),
  part('weight', 'r', to('r', tube(0.6, 0.22, 0.9, 'blue', [4, 0, 0], 'x'))) ] });

export const estop = () => ({ view: [5, 3, 7], parts: [
  part('stem', null, cyl(0.24, 1.9, 'cream', [0, 0.2, 0])),
  part('latch', 'u', to('l', box(0.2, 0.3, 0.3, 'steel', [-0.42, 0.5, 0])), to('r', box(0.2, 0.3, 0.3, 'steel', [0.42, 0.5, 0]))),
  part('spring', 'd', spring('d', 0.34, 0.6, [0, -0.2, 0])),
  part('collar', 'u', to('u', tube(0.85, 0.68, 1, 'dark', [0, 0.6, 0]))),
  part('plate', 'u', to('u', one(tube(1.9, 0.9, 0.08, 'yellow', [0, 1.25, 0])))),
  part('mushroom', 'u', to('u', one(cyl(1.35, 0.3, 'red', [0, 2, 0]), (() => { const o = ball(1.35, 'red', [0, 2.12, 0]); o.scale.y = 0.42; return o; })()))),
  part('arrows', 'u', ...[0, 1, 2].map(i => to('u', (() => { const o = box(0.5, 0.05, 0.12, 'white', [0.7 * Math.cos(i * 2.094), 2.78, 0.7 * Math.sin(i * 2.094)]); o.rotation.y = -i * 2.094 + 1.57; return o; })()))),
  part('nut', 'd', to('d', tube(1.15, 0.87, 0.25, 'steel', [0, -0.45, 0]))),
  part('nc', 'd', ...[-0.5, 0.5].flatMap(z => [to('d', box(1, 0.5, 0.7, 'red', [0, -1.5, z])), ...cont('d', 0, -2.1, z, true)])),
  part('box', 'd', to('d', one(...[-1, 1].map(s => box(0.12, 2.6, 3, 'yellow', [s * 1.6, -2, 0])), ...[-1, 1].map(s => box(3.2, 2.6, 0.12, 'yellow', [0, -2, s * 1.5])), box(3.3, 0.14, 3.1, 'yellow', [0, -3.3, 0])))) ] });

export const phaserelay = () => ({ view: [5, 3, 8], parts: [
  part('board', null, one(box(0.08, 3.6, 1.7, 'pcb', [-0.5, 0, -0.2]), box(0.16, 0.5, 0.5, 'black', [-0.38, -0.2, 0.2]))),
  part('sense', 'r', ...[0.5, 0, -0.5].map(z => to('r', cyl(0.11, 0.7, 'cream', [0, 1.35, z - 0.2], 'y'))), ...[0.5, 0, -0.5].map(z => to('r', cyl(0.13, 0.05, 'blue', [0.45, 1.35, z - 0.2], 'x')))),
  part('chip', 'r', to('r', box(0.18, 0.6, 0.6, 'black', [-0.25, 0.3, -0.5]))),
  relayBlock(),
  part('dials', 'f', ...[0.55, -0.45].map(y => to('f', one(cyl(0.32, 0.3, 'white', [0.2, y, 1.4], 'z'), box(0.07, 0.4, 0.06, 'orange', [0.2, y, 1.57]))))),
  part('leds', 'f', ...['green', 'yellow', 'red'].map((c, i) => to('f', cyl(0.09, 0.2, c, [i * 0.4 - 0.4, 1.3, 1.3], 'z')))),
  part('face', 'f', to('f', box(1.8, 3.1, 0.12, 'cream', [0, 0, 1.15]))),
  din(), terms() ] });

export const solvalve = () => ({ view: [6, 3, 8], parts: [
  part('plunger', null, one(cyl(0.3, 1.1, 'steel', [0, 0.9, 0]), cyl(0.38, 0.14, 'rubber', [0, 0.3, 0]))),
  part('spring', 'u', spring('u', 0.22, 0.6, [0, 1.8, 0])),
  part('tube', 'u', to('u', one(tube(0.42, 0.34, 1.9, 'steel', [0, 1.4, 0]), cyl(0.42, 0.2, 'steel', [0, 2.4, 0])))),
  part('coil', 'u', to('u', one(helix(0.72, 1.3, 16, 0.07, 'copper', [0, 1.5, 0]), ...[0.78, 2.22].map(y => tube(0.95, 0.45, 0.07, 'cream', [0, y, 0]))))),
  part('jacket', 'u', to('u', one(tube(1.15, 1, 1.7, 'ink', [0, 1.5, 0]), box(0.8, 0.8, 0.7, 'ink', [1.45, 1.6, 0])))),
  part('connector', 'r', ...[-0.22, 0, 0.22].map(z => to('r', box(0.5, 0.35, 0.07, 'gold', [2.1, 1.6, z])))),
  part('nut', 'u', nut('u', [0, 2.75, 0], 0.4, 0.25)),
  part('diaphragm', 'd', to('d', one(cyl(1.1, 0.12, 'rubber', [0, 0.1, 0]), cyl(0.4, 0.2, 'steel', [0, 0, 0])))),
  part('seat', 'd', to('d', tube(0.5, 0.34, 0.4, 'gold', [0, -0.45, 0]))),
  part('body', 'd', to('d', one(tube(1.3, 1.15, 0.7, 'gold', [0, -0.55, 0]), cyl(1.3, 0.14, 'gold', [0, -0.95, 0]), ...[-1, 1].map(s => tube(0.62, 0.45, 1.4, 'gold', [s * 1.9, -0.6, 0], 'x'))))),
  part('screws', 'u', ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => screw('u', [x * 1.25, 0.6, z * 1.25], 0.5, 0.1))) ] });

export const pressuresw = () => ({ view: [6, 3, 7], parts: [
  part('contacts', null, box(1.4, 0.4, 1, 'black', [0.6, 0.3, 0]), ...[-0.3, 0.3].flatMap(z => [to('u', box(0.9, 0.08, 0.2, 'copper', [0.6, 0.72, z])), to('u', cyl(0.1, 0.1, 'grey', [0.95, 0.85, z]))])),
  part('lever', 'u', to('u', one(box(2.9, 0.1, 0.8, 'steel', [0, 1.05, 0]), box(0.12, 0.5, 0.8, 'steel', [-1.45, 0.85, 0])))),
  part('mainspring', 'u', spring('u', 0.36, 1.2, [-0.6, 1.9, 0], 'y', 6), nut('u', [-0.6, 2.75, 0], 0.32, 0.2)),
  part('diffspring', 'u', spring('u', 0.2, 0.7, [0.9, 1.65, 0], 'y', 6), nut('u', [0.9, 2.2, 0], 0.2, 0.15)),
  part('piston', 'd', to('d', one(cyl(0.6, 0.3, 'grey', [-0.4, -0.55, 0]), cyl(0.2, 0.6, 'grey', [-0.4, -0.2, 0])))),
  part('diaphragm', 'd', to('d', cyl(1, 0.12, 'rubber', [-0.4, -0.85, 0]))),
  part('flange', 'd', to('d', one(cyl(1.15, 0.3, 'steel', [-0.4, -1.15, 0]), cyl(0.35, 0.7, 'steel', [-0.4, -1.65, 0]))), ...[[-1.2, -0.75], [0.4, -0.75], [-1.2, 0.75], [0.4, 0.75]].map(([x, z]) => screw('d', [x, -1.6, z], 0.35, 0.08))),
  part('base', 'd', to('d', one(...[-1, 1].map(s => box(3.6, 0.12, 0.35, 'steel', [0, -0.35, s * 1.1])), ...[-1, 1].map(s => box(0.3, 0.12, 2.4, 'steel', [s * 1.7, -0.35, 0]))))),
  part('wires', 'r', ...['brown', 'blue', 'black', 'blue'].map((c, i) => to(i < 2 ? 'f' : 'b', cyl(0.08, 1.3, c, [2.2, 0.4, [0.5, 0.2, -0.2, -0.5][i]], 'x')))),
  part('cover', 'u', to('u', one(box(3.8, 0.12, 2.7, 'ink', [0, 3.3, 0]), ...[-1, 1].map(s => box(3.8, 3.4, 0.12, 'ink', [0, 1.6, s * 1.35])), ...[-1, 1].map(s => box(0.12, 3.4, 2.7, 'ink', [s * 1.9, 1.6, 0])))), nut('u', [-0.6, 3.6, 0], 0.25, 0.2)) ] });
