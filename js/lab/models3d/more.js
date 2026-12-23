// أجهزة البيت التي أضيفت لاحقًا: شاشة وشبكة وطابعة وقلاية وقهوة وفلتر ماء وكاميرا.
import { ball, board, box, cord, cyl, fanZ, glass, helix, many, mat, motorSet, one, pan, part, scr4, screw, shell, spiral, spring, to, torus, tube, wire } from './homekit.js';
export const tv = () => ({ view: [6, 3, 9], axis: 'z', parts: [
  part('back', null, shell(7, 4, 0.5, 'black', [0, 0, -0.3], 0.08)),
  part('leds', 'f', ...[-1.2, 0, 1.2].map(y => to('f', one(box(6, 0.18, 0.05, 'white', [0, y, -0.35]), ...many(8, i => cyl(0.09, 0.08, 'yellow', [-2.6 + i * 0.74, y, -0.28], 'z')))))),
  part('diffuser', 'f', to('f', box(6.6, 3.7, 0.06, 'white', [0, 0, 0])), to('f', box(6.6, 3.7, 0.03, glass(0xf5ecd2, 0.5), [0, 0, 0.08]))),
  part('panel', 'f', to('f', box(6.6, 3.7, 0.05, mat(0x1b2f55), [0, 0, 0.2])), to('f', box(6.6, 3.7, 0.03, glass(0x3a78d0, 0.35), [0, 0, 0.28]))),
  part('frame', 'f', to('f', pan(7.1, 4.1, 'black', [0, 0, 0.4], [[0, 0, 6.5, 3.6]]))),
  part('power', 'b', ...board('f', 1.8, 2, [-1.8, 0, -1.1]).map(o => to('b', o))),
  part('main', 'b', ...board('f', 1.6, 1.8, [1.6, 0.2, -1.1], 2).map(o => to('b', o))),
  part('speakers', 'b', ...[-2.8, 2.8].map(x => to('b', one(box(0.9, 0.4, 0.25, 'dark', [x, -1.6, -1.1]), cyl(0.15, 0.05, 'grey', [x, -1.6, -0.95], 'z'))))),
  part('stand', 'd', ...[-2.4, 2.4].map(x => to('d', one(box(0.15, 0.7, 0.15, 'dark', [x, -2.4, -0.1]), box(0.2, 0.1, 1.8, 'dark', [x, -2.75, 0]))))) ] });
export const router = () => ({ view: [5, 5, 7], parts: [
  part('base', null, one(box(5, 0.12, 3.2, 'white', [0, -0.6, 0]), ...[-1, 1].map(s => box(0.1, 0.85, 3.2, 'white', [s * 2.45, -0.15, 0])))),
  part('board', 'u', to('u', box(4.4, 0.08, 2.7, 'pcb', [0, -0.35, 0]))),
  part('cpu', 'u', to('u', box(0.7, 0.12, 0.7, 'black', [-0.4, -0.23, 0.2])), to('u', one(box(1, 0.08, 1, 'alu', [-0.4, -0.1, 0.2]), ...many(6, i => box(0.05, 0.25, 1, 'alu', [-0.85 + i * 0.18, 0.05, 0.2]))))),
  part('radio', 'u', to('u', box(0.8, 0.14, 0.7, 'steel', [1.3, -0.22, 0.6])), to('u', box(0.8, 0.14, 0.7, 'steel', [1.3, -0.22, -0.4]))),
  part('ports', 'b', ...many(4, i => to('b', one(box(0.55, 0.5, 0.6, i ? 'yellow' : 'blue', [-1.4 + i * 0.65, -0.1, -1.5]), box(0.35, 0.3, 0.05, 'ink', [-1.4 + i * 0.65, -0.1, -1.82]))))),
  part('lights', 'f', to('f', one(...many(5, i => box(0.12, 0.12, 0.2, 'green', [-0.8 + i * 0.4, -0.25, 1.5]))))),
  part('antennas', 'b', ...[-2, 2].map(x => to('b', one(cyl(0.12, 2.4, 'white', [x, 1.1, -1.8]), ball(0.17, 'grey', [x, -0.15, -1.8]))))),
  part('cover', 'u', to('u', one(box(5, 0.12, 3.2, 'white', [0, 0.34, 0]), ...many(9, i => box(0.1, 0.14, 1.2, 'grey', [-1.2 + i * 0.3, 0.35, 0])))), ...[-1, 1].map(s => screw('d', [s * 2, -0.75, 1.2], 0.4))),
  part('adapter', 'l', to('l', one(box(1, 1, 0.7, 'black', [-4, -0.1, 0]), ...[-0.2, 0.2].map(z => box(0.4, 0.08, 0.12, 'gold', [-4.7, -0.1, z])))), to('l', cord('black', [-3.4, -0.3, 0], [-3, -0.5, -0.8], [-2.7, -0.2, -1.6]))) ] });
export const printer = () => ({ view: [6, 4, 8], open: [8, 5, 7], parts: [
  part('frame', null, shell(4.6, 3.4, 3.4, 'grey', [0, 0, 0])),
  part('tray', 'd', to('d', box(3.8, 0.35, 3, 'dark', [0, -2, 0])), to('d', box(3, 0.12, 2.4, 'white', [0, -1.75, 0]))),
  part('pickup', 'f', to('f', one(cyl(0.22, 1.2, 'rubber', [0, -1.2, 1], 'x'), cyl(0.06, 3, 'steel', [0, -1.2, 1], 'x')))),
  part('laser', 'u', to('u', box(2.8, 0.35, 1.6, 'black', [0, 1.3, -0.2])), to('u', one(cyl(0.3, 0.15, 'alu', [0.4, 1.55, -0.2]), box(0.3, 0.2, 0.3, 'red', [-1, 1.6, -0.2])))),
  part('drum', 'f', to('f', cyl(0.4, 3.4, 'green', [0, -0.1, 0.5], 'x')), to('f', cyl(0.12, 3.8, 'steel', [0, 0.45, 0.7], 'x'))),
  part('toner', 'f', to('f', one(box(3.6, 0.9, 0.9, 'navy', [0, 0.3, 1.4]), box(1, 0.2, 0.2, 'orange', [0, 0.85, 1.6])))),
  part('transfer', 'd', to('d', cyl(0.2, 3.4, 'rubber', [0, -0.75, 0.3], 'x'))),
  part('fuser', 'b', to('b', one(tube(0.35, 0.28, 3.2, 'orange', [0, 0.4, -1], 'x'), cyl(0.08, 3.4, 'yellow', [0, 0.4, -1], 'x'))), to('b', cyl(0.33, 3.2, 'rubber', [0, -0.35, -1.1], 'x'))),
  part('motor', 'l', ...motorSet('l', [-3, -0.4, 0], 0.5, 0.5, 'x'), to('l', cyl(0.6, 0.12, 'cream', [-2.55, -0.4, 0], 'x'))),
  part('board', 'b', ...board('f', 1.4, 1.8, [0.8, 0, -1.95], 2).map(o => to('b', o))),
  part('cover', 'u', to('u', box(4.8, 0.14, 3.6, 'white', [0, 2, 0])), to('u', one(box(1.4, 0.1, 0.5, 'ink', [1.2, 2.15, 1.2]), cyl(0.12, 0.12, 'green', [-0.2, 2.16, 1.2])))) ] });
export const airfryer = () => ({ view: [5, 3, 8], parts: [
  part('body', null, one(tube(1.8, 1.7, 4.4, 'black', [0, 0.5, 0], 'y', Math.PI * 1.75, Math.PI * 1.5), cyl(1.8, 0.1, 'dark', [0, -1.75, 0]))),
  part('basket', 'f', to('f', one(tube(1.3, 1.24, 1.4, 'dark', [0, -0.8, 0.2]), ...many(7, i => box(2.2, 0.05, 0.08, 'steel', [0, -1.45, -0.7 + i * 0.3])))), to('f', one(tube(1.5, 1.44, 1.5, 'iron', [0, -0.9, 0.2]), cyl(1.5, 0.05, 'iron', [0, -1.65, 0.2])))),
  part('handle', 'f', to('f', one(box(0.9, 1.3, 0.15, 'black', [0, -0.9, 1.95]), box(0.35, 0.9, 0.7, 'dark', [0, -0.9, 2.4])))),
  part('element', 'u', to('u', spiral(0.35, 1.2, 3, 0.07, 'orange', [0, 0.4, 0]))),
  part('fan', 'u', to('u', one(cyl(0.2, 0.3, 'alu', [0, 0.75, 0]), ...many(6, i => { const t = i / 6 * Math.PI * 2, b = box(0.9, 0.25, 0.05, 'alu', [0.65 * Math.cos(t), 0.75, 0.65 * Math.sin(t)]); b.rotation.y = -t; return b; })))),
  part('shield', 'u', to('u', one(cyl(1.6, 0.06, 'steel', [0, 1.05, 0]), torus(1.6, 0.05, 'steel', [0, 1.05, 0])))),
  part('motor', 'u', ...motorSet('u', [0, 1.6, 0], 0.45, 0.5, 'y'), to('u', one(cyl(0.12, 0.2, 'black', [0, 2.3, 0]), ...many(5, i => { const t = i / 5 * Math.PI * 2, b = box(0.55, 0.15, 0.04, 'black', [0.38 * Math.cos(t), 2.3, 0.38 * Math.sin(t)]); b.rotation.y = -t; return b; })))),
  part('sensor', 'r', to('r', one(cyl(0.06, 0.6, 'steel', [1.4, 0.5, 0.3], 'x'), cyl(0.1, 0.12, 'cream', [1.75, 0.5, 0.3], 'x')))),
  part('fuse', 'l', to('l', one(cyl(0.12, 0.45, 'cream', [-1.4, 1.2, 0.3], 'x'), cyl(0.03, 0.9, 'steel', [-1.4, 1.2, 0.3], 'x')))),
  part('microswitch', 'l', to('l', one(box(0.3, 0.35, 0.5, 'black', [-1.9, -0.3, 0.9]), box(0.06, 0.2, 0.15, 'orange', [-1.7, -0.3, 1.2])))),
  part('board', 'f', ...board('f', 1.8, 0.8, [0, 1.5, 1.35], 2), to('f', box(2, 1, 0.06, glass(0x1b4f8f, 0.6), [0, 1.5, 1.78]))),
  part('lid', 'u', to('u', one(cyl(1.8, 0.15, 'black', [0, 2.8, 0]), ...many(5, i => box(1.6, 0.05, 0.08, 'dark', [0, 2.89, -0.5 + i * 0.25]))))) ] });
export const espresso = () => ({ view: [6, 3, 8], open: [8, 4, 7], parts: [
  part('frame', null, one(box(3.4, 0.15, 3.2, 'steel', [0, -2, 0]), box(3.4, 3.8, 0.12, 'steel', [0, 0, -1]), box(3.4, 0.12, 2.6, 'steel', [0, 1.9, 0.2]))),
  part('tank', 'b', to('b', one(shell(2.4, 2.8, 0.9, glass(0xbcd8f5, 0.35), [0, 0, -1.7]), box(2.3, 1.8, 0.7, glass(0x3a78d0, 0.35), [0, -0.4, -1.7])))),
  part('pump', 'l', to('l', one(cyl(0.35, 0.9, 'black', [-1, -1.2, 0], 'x'), box(0.5, 0.6, 0.6, 'copper', [-1, -1.2, 0]))), to('l', spring('l', 0.14, 0.7, [-1.9, -1.2, 0], 'x', 8))),
  part('boiler', 'l', to('l', one(box(1.3, 0.9, 0.9, 'alu', [-0.9, 0.6, 0]), ...many(2, i => cyl(0.06, 0.3, 'gold', [-1.2 + i * 0.6, 1.15, 0])))), to('l', wire([[-1.6, 0.6, 0], [-2, 0.2, 0], [-1.9, -0.9, 0]], 0.06, 'white'))),
  part('sensor', 'u', to('u', one(cyl(0.12, 0.3, 'cream', [-0.4, 1.3, 0.3]), box(0.3, 0.05, 0.12, 'gold', [-0.4, 1.47, 0.3])))),
  part('valve', 'r', to('r', one(box(0.5, 0.5, 0.5, 'dark', [0.9, 0.7, -0.3]), cyl(0.15, 0.4, 'gold', [0.9, 1.1, -0.3])))),
  part('head', 'f', to('f', cyl(0.7, 0.5, 'steel', [0, 0.5, 1.2])), to('d', torus(0.55, 0.07, 'rubber', [0, 0.15, 1.2])), to('d', cyl(0.52, 0.05, 'grey', [0, 0.02, 1.2]))),
  part('portafilter', 'f', to('d', one(tube(0.6, 0.52, 0.45, 'steel', [0, -0.35, 1.2]), cyl(0.16, 0.25, 'steel', [0, -0.7, 1.2]), cyl(0.13, 1.4, 'black', [0, -0.35, 2.5], 'z'))), to('d', one(cyl(0.48, 0.25, 'brown', [0, -0.3, 1.2])))),
  part('steam', 'r', to('r', wire([[1.5, 0.9, 1], [2, 0.8, 1.2], [2.1, -0.2, 1.3], [2, -1, 1.4]], 0.08, 'steel')), to('r', cyl(0.25, 0.3, 'black', [2, 1.4, 0.8], 'x'))),
  part('board', 'u', ...board('u', 1.8, 1.2, [0.3, 2.3, 0], 2)),
  part('tray', 'd', to('d', one(box(2.6, 0.35, 1.5, 'black', [0, -2.3, 1]), ...many(7, i => box(0.08, 0.05, 1.4, 'steel', [-1 + i * 0.33, -2.1, 1]))))) ] });
const housing = (x, c) => [to('u', one(cyl(0.48, 0.25, 'blue', [x, 1.25, 0]), cyl(0.12, 0.2, 'white', [x, 1.45, 0]))), to('d', one(cyl(0.3, 1.9, c, [x, 0.05, 0]))), to('d', tube(0.45, 0.39, 2.2, glass(0xffffff, 0.4), [x, 0, 0]))];
export const waterfilter = () => ({ view: [5, 3, 9], parts: [
  part('frame', null, one(box(5.4, 0.1, 1.4, 'white', [0, 1.75, 0]), box(5.4, 3.4, 0.1, 'white', [0, 0, -0.75]))),
  part('sediment', 'f', ...housing(-2, 'cream').map(o => to('f', o))),
  part('carbon', 'f', ...housing(-0.8, 'black').map(o => to('f', o))),
  part('pump', 'd', to('d', one(cyl(0.45, 0.9, 'black', [1.2, -2.2, 0], 'x'), box(0.6, 0.8, 0.8, 'dark', [2, -2.2, 0]))), to('d', cyl(0.38, 0.06, 'rubber', [2.45, -2.2, 0], 'x'))),
  part('switches', 'd', to('d', one(cyl(0.18, 0.35, 'black', [-0.6, -2.2, 0]), box(0.2, 0.05, 0.08, 'gold', [-0.6, -2, 0]))), to('d', one(cyl(0.2, 0.3, 'blue', [-1.6, -2.2, 0]), cyl(0.06, 0.7, 'white', [-1.6, -2.2, 0], 'x')))),
  part('membrane', 'u', to('u', tube(0.45, 0.38, 3.4, glass(0xffffff, 0.45), [0, 2.4, 0], 'x')), to('u', one(...many(3, i => tube(0.34 - i * 0.09, 0.3 - i * 0.09, 3, i % 2 ? 'grey' : 'cream', [0, 2.4, 0], 'x')))), to('u', cyl(0.05, 3.3, 'blue', [0, 2.4, 0], 'x'))),
  part('post', 'u', to('u', one(cyl(0.3, 2.4, 'white', [0, 3.3, 0], 'x'), ...[-1, 1].map(s => cyl(0.08, 0.3, 'blue', [s * 1.35, 3.3, 0], 'x'))))),
  part('tank', 'r', to('r', one(ball(1.1, 'blue', [4.3, -0.4, 0]), cyl(0.12, 0.5, 'steel', [4.3, 0.9, 0]), cyl(0.7, 0.2, 'dark', [4.3, -1.6, 0]))), to('r', one(box(0.3, 0.15, 0.5, 'orange', [4.3, 1.3, 0])))),
  part('faucet', 'l', to('l', wire([[-4, -1.4, 0], [-4, 0.8, 0], [-4, 1.5, 0.3], [-4, 1.6, 0.9], [-4, 1.1, 1.2]], 0.1, 'steel')), to('l', one(cyl(0.25, 0.12, 'steel', [-4, -1.5, 0]), box(0.5, 0.08, 0.12, 'dark', [-4.3, -0.8, 0])))),
  part('adapter', 'b', to('b', box(0.9, 0.6, 0.5, 'black', [2, 0.4, -1.4])), to('b', cord('black', [1.5, 0.3, -1.4], [0.8, -0.4, -1.4], [1, -1.4, -1.2]))) ] });
export const camera = () => ({ view: [6, 3, 7], axis: 'z', parts: [
  part('housing', null, tube(1.1, 1, 3.6, 'white', [0, 0, 0], 'z')),
  part('board', 'b', to('b', cyl(0.85, 0.08, 'pcb', [0, 0, -0.6], 'z')), to('b', box(0.5, 0.5, 0.12, 'black', [0, 0, -0.72]))),
  part('sensor', 'f', to('f', cyl(0.7, 0.08, 'pcb', [0, 0, 0.1], 'z')), to('f', box(0.45, 0.35, 0.06, mat(0x274b8a), [0, 0, 0.2]))),
  part('ircut', 'f', to('f', one(box(0.7, 0.45, 0.05, 'dark', [0, 0, 0.35]), box(0.3, 0.3, 0.06, glass(0xd9483b, 0.5), [-0.15, 0, 0.35])))),
  part('lens', 'f', to('f', tube(0.35, 0.29, 0.8, 'black', [0, 0, 0.9], 'z')), ...[0.65, 0.95, 1.2].map(z => to('f', cyl(0.27, 0.06, glass(0x9fc4ee, 0.6), [0, 0, z], 'z')))),
  part('irleds', 'f', to('f', one(tube(0.9, 0.42, 0.06, 'pcb', [0, 0, 1.4], 'z'), ...many(10, i => { const t = i / 10 * Math.PI * 2; return cyl(0.08, 0.14, i ? 'ink' : 'orange', [0.66 * Math.cos(t), 0.66 * Math.sin(t), 1.5], 'z'); })))),
  part('glass', 'f', to('f', torus(0.95, 0.06, 'rubber', [0, 0, 1.7], 'z')), to('f', cyl(0.98, 0.05, glass(0xbcd8f5, 0.4), [0, 0, 1.82], 'z')), to('f', tube(1.15, 0.95, 0.2, 'white', [0, 0, 1.95], 'z'))),
  part('shade', 'u', to('u', one(box(2.3, 0.08, 4.6, 'white', [0, 1.25, 0.4]), ...[-1, 1].map(s => box(0.08, 0.6, 4.4, 'white', [s * 1.15, 0.95, 0.3]))))),
  part('backcap', 'b', to('b', cyl(1.1, 0.15, 'white', [0, 0, -1.9], 'z')), to('b', torus(0.95, 0.05, 'rubber', [0, 0, -1.78], 'z'))),
  part('cable', 'b', to('b', cord('black', [0, 0, -2], [0, -0.2, -2.8], [0.6, -0.6, -3.4])), to('b', one(box(0.4, 0.4, 0.7, 'blue', [0.8, -0.8, -3.9]), box(0.25, 0.1, 0.05, 'gold', [0.8, -0.7, -4.26])))),
  part('bracket', 'd', to('d', one(ball(0.28, 'dark', [0, -1.35, -0.6]), cyl(0.12, 0.9, 'white', [0, -1.8, -0.6]))), to('d', cyl(0.7, 0.15, 'white', [0, -2.35, -0.6])), ...[-0.45, 0.45].map(x => screw('d', [x, -2.45, -0.6], 0.5))) ] });
