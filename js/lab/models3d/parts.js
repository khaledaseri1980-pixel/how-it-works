// القطع الإلكترونية: مقاومة، مقاومة متغيرة، مكثف، ملف، دايود، موسفت، حساس تقاربي، ضاغط.
import { ball, box, cyl, flat, glass, helix, many, m, mat, nut, one, part, screw, T, to, torus, tube, wire } from './kit.js';

export function resistor() {
  const band = (c, x) => tube(0.8, 0.77, 0.22, c, [x, 0, 0], 'x');
  return { view: [3, 3, 8], parts: [
    part('core', null, cyl(0.6, 3.6, 'white', [0, 0, 0], 'x')),
    part('film', 'd', to('d', tube(0.66, 0.62, 3.6, m('dark'), [0, 0, 0], 'x', 0.5, 5.2)), to('d', helix(0.67, 3, 6, 0.03, 'cream', [0, 0, 0], 'x'))),
    part('caps', 'r', to('l', one(tube(0.74, 0.68, 0.5, 'steel', [-1.75, 0, 0], 'x'), cyl(0.74, 0.06, 'steel', [-2.02, 0, 0], 'x'))), to('r', one(tube(0.74, 0.68, 0.5, 'steel', [1.75, 0, 0], 'x'), cyl(0.74, 0.06, 'steel', [2.02, 0, 0], 'x')))),
    part('leads', 'l', to('l', cyl(0.07, 2, 'alu', [-3.05, 0, 0], 'x')), to('r', cyl(0.07, 2, 'alu', [3.05, 0, 0], 'x'))),
    part('coat', 'u', to('u', tube(0.765, 0.745, 4, 'cream', [0, 0, 0], 'x', 0, Math.PI)), to('f', tube(0.765, 0.745, 4, 'cream', [0, 0, 0], 'x', Math.PI, Math.PI))),
    part('bands', 'u', band('yellow', -1.4), band(mat(0x7a3fa0), -0.8), band('red', -0.2), band('gold', 1.4)) ] };
}
export function pot() {
  return { view: [4, 4, 7], parts: [
    part('base', null, one(cyl(1.7, 0.2, 'brown', [0, 0, 0]), box(2.6, 0.2, 1, 'brown', [0, 0, 1.6]))),
    part('track', 'u', tube(1.45, 1.05, 0.05, 'ink', [0, 0.13, 0], 'y', -0.9, 5)),
    part('terminals', 'f', ...[-0.9, 0, 0.9].flatMap((x, i) => [to(['l', 'f', 'r'][i], one(box(0.3, 0.06, 1.5, 'steel', [x, 0.16, 2.4]), box(0.3, 0.7, 0.06, 'steel', [x, -0.17, 3.15]))), to(['l', 'f', 'r'][i], cyl(0.1, 0.4, 'gold', [x, 0.05, 1.85]))])),
    part('ring', 'u', tube(0.7, 0.4, 0.05, 'copper', [0, 0.13, 0])),
    part('wiper', 'u', one(tube(0.65, 0.3, 0.06, 'gold', [0, 0.3, 0]), box(0.9, 0.05, 0.25, 'gold', [0.85, 0.27, 0]), ball(0.08, 'gold', [1.25, 0.2, 0]))),
    part('rotor', 'u', cyl(0.75, 0.25, 'white', [0, 0.5, 0])),
    part('cover', 'u', one(tube(1.75, 1.68, 0.9, 'steel', [0, 0.45, 0], 'y', -1, 5.2), tube(1.75, 0.45, 0.07, 'steel', [0, 0.92, 0]))),
    part('bush', 'u', one(tube(0.45, 0.24, 0.9, 'gold', [0, 1.35, 0]), helix(0.45, 0.7, 6, 0.03, 'gold', [0, 1.4, 0]))),
    part('shaft', 'u', cyl(0.22, 2.6, 'alu', [0, 1.75, 0]), to('u', torus(0.24, 0.04, 'steel', [0, 0.72, 0]))),
    part('nut', 'u', to('u', tube(0.7, 0.47, 0.06, 'steel', [0, 1.2, 0])), nut('u', [0, 1.4, 0], 0.72, 0.2)) ] };
}
export function capacitor() {
  const cut = [Math.PI * 0.25, Math.PI * 1.5];
  const roll = (r0, h, mt) => { const v = [], idx = []; for (let i = 0; i <= 260; i++) { const t = i / 260 * Math.PI * 9, r = r0 + t * 0.034; v.push(r * Math.cos(t), -h / 2, r * Math.sin(t), r * Math.cos(t), h / 2, r * Math.sin(t)); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals(); return new T.Mesh(g, mt); };
  return { view: [5, 3.5, 8], parts: [
    part('anode', null, roll(0.3, 3.6, m('gold'))), part('paper', 'r', roll(0.334, 3.9, m('cream')), roll(0.351, 3.9, m('cream'))), part('cathode', 'r', roll(0.368, 3.6, m('lead'))),
    part('tabs', 'l', to('l', box(0.3, 2.6, 0.03, 'alu', [0.55, -0.9, 0.2])), to('l', box(0.3, 2.6, 0.03, 'alu', [-0.55, -0.9, -0.2]))),
    part('seal', 'd', to('d', flat(many(40, i => [1.4 * Math.cos(i / 40 * 6.283), 1.4 * Math.sin(i / 40 * 6.283)]), 0.5, 'rubber', [0, -2.25, 0], [[0.55, 0, 0.11], [-0.55, 0, 0.11]]).rotateX(Math.PI / 2))),
    part('leads', 'd', to('d', one(cyl(0.09, 0.7, 'alu', [0.55, -2.4, 0]), cyl(0.06, 2.4, 'steel', [0.55, -3.9, 0]))), to('d', one(cyl(0.09, 0.7, 'alu', [-0.55, -2.4, 0]), cyl(0.06, 1.8, 'steel', [-0.55, -3.6, 0])))),
    part('can', 'u', one(tube(1.5, 1.44, 4.6, 'alu', [0, 0, 0], 'y', ...cut), cyl(1.5, 0.08, 'alu', [0, 2.32, 0]), box(2, 0.03, 0.07, 'lead', [0, 2.37, 0]), box(0.07, 0.03, 2, 'lead', [0, 2.37, 0]))),
    part('sleeve', 'l', tube(1.57, 1.52, 4.3, 'navy', [0, 0, 0], 'y', cut[0], cut[1] - 0.7), to('b', tube(1.57, 1.52, 4.3, 'grey', [0, 0, 0], 'y', cut[0] + cut[1] - 0.68, 0.66))) ] };
}
export function inductor() {
  const E = [[-2, -1.6], [2, -1.6], [2, 1.2], [1.35, 1.2], [1.35, -0.9], [0.65, -0.9], [0.65, 1.2], [-0.65, 1.2], [-0.65, -0.9], [-1.35, -0.9], [-1.35, 1.2], [-2, 1.2]];
  return { view: [5, 3, 8], parts: [
    part('bobbin', null, one(box(1.5, 0.1, 1.7, 'white', [0, -0.82, 0]), box(1.5, 0.1, 1.7, 'white', [0, 1.1, 0]), tube(0.86, 0.8, 1.9, 'white', [0, 0.14, 0]))),
    part('winding', 'u', to('u', helix(0.93, 1.7, 15, 0.055, 'copper', [0, 0.14, 0])), to('u', helix(1.05, 1.7, 15, 0.055, 'copper', [0, 0.14, 0]))),
    part('tape', 'u', tube(1.17, 1.13, 1.7, 'yellow', [0, 0.14, 0])),
    part('ecore', 'd', many(5, i => to('d', flat(E, 0.2, 'iron', [0, 0, -0.44 + i * 0.22])))),
    part('gap', 'u', many(3, i => to('u', box(0.6, 0.06, 1, 'cream', [(i - 1) * 1.67, 1.24, 0])))),
    part('icore', 'u', many(5, i => to('u', box(4, 0.7, 0.2, 'iron', [0, 1.64, -0.44 + i * 0.22])))),
    part('clamp', 'b', to('b', flat([[-2.2, -1.8], [2.2, -1.8], [2.2, 2.2], [-2.2, 2.2]], 0.08, 'steel', [0, 0, -1.1], [[-1.7, -1.3, 0.12], [1.7, -1.3, 0.12], [0, 0.2, 1.1]])), to('f', flat([[-2.2, -1.8], [2.2, -1.8], [2.2, 2.2], [-2.2, 2.2]], 0.08, 'steel', [0, 0, 1.1], [[-1.7, -1.3, 0.12], [1.7, -1.3, 0.12], [0, 0.2, 1.1]]))),
    part('bolts', 'f', screw('f', [-1.7, -1.3, 1.2], 2.5, 0.09), screw('f', [1.7, -1.3, 1.2], 2.5, 0.09), nut('b', [-1.7, -1.3, -1.25]), nut('b', [1.7, -1.3, -1.25])),
    part('leads', 'l', to('l', wire([[-0.9, -0.6, 0.4], [-1.5, -0.6, 1.3], [-3, -0.6, 1.4]], 0.05, 'copper')), to('l', wire([[-0.9, 0.8, 0.4], [-1.5, 0.8, 1.3], [-3, 0.8, 1.4]], 0.05, 'copper'))) ] };
}
export function diode() {
  return { view: [3, 3, 8], parts: [
    part('chip', null, to('l', box(0.12, 0.75, 0.75, mat(0xc05c7a), [-0.13, 0, 0])), box(0.05, 0.75, 0.75, mat(0xe8e2c8), [-0.04, 0, 0]), to('r', box(0.14, 0.75, 0.75, mat(0x4a7fd0), [0.07, 0, 0]))),
    part('solder', 'l', to('l', cyl(0.36, 0.05, 'lead', [-0.23, 0, 0], 'x')), to('r', cyl(0.36, 0.05, 'lead', [0.18, 0, 0], 'x'))),
    part('anode', 'l', to('l', one(cyl(0.55, 0.35, 'copper', [-0.45, 0, 0], 'x'), cyl(0.14, 2.9, 'steel', [-2.05, 0, 0], 'x')))), part('cathode', 'r', to('r', one(cyl(0.55, 0.35, 'copper', [0.4, 0, 0], 'x'), cyl(0.14, 2.9, 'steel', [2, 0, 0], 'x')))),
    part('passiv', 'd', to('d', tube(0.62, 0.57, 0.45, 'white', [0, 0, 0], 'x'))),
    part('body', 'u', to('u', tube(1, 0.66, 2.6, 'black', [0, 0, 0], 'x', 0, Math.PI)), to('f', tube(1, 0.66, 2.6, 'black', [0, 0, 0], 'x', Math.PI, Math.PI))),
    part('band', 'u', tube(1.03, 1, 0.3, 'grey', [0.9, 0, 0], 'x')) ] };
}
export function mosfet() {
  return { view: [4, 3, 8], open: [9, 3, 5], parts: [
    part('tab', null, flat([[-1.5, -1.4], [1.5, -1.4], [1.5, 2.6], [-1.5, 2.6]], 0.2, 'copper', [0, 0, 0], [[0, 2, 0.35]])),
    part('drain', 'd', box(0.24, 3.2, 0.12, 'steel', [0, -2.9, 0.1])),
    part('solder', 'f', box(1.5, 1.3, 0.04, 'lead', [0, 0, 0.13])),
    part('die', 'f', box(1.4, 1.2, 0.1, mat(0x4a7fd0), [0, 0, 0.21]), box(1.4, 1.2, 0.04, mat(0x7aa6e8), [0, 0, 0.29]), one(...many(7, i => box(0.1, 1.05, 0.05, mat(0xc05c7a), [-0.6 + i * 0.2, 0, 0.34])))),
    part('oxide', 'f', box(1.3, 1.1, 0.03, glass(0xbfe8ff, 0.6), [0, 0, 0.39])),
    part('metal', 'f', to('f', box(1.1, 0.7, 0.04, 'alu', [0.05, 0.15, 0.44])), to('l', box(0.3, 0.25, 0.04, 'alu', [-0.45, -0.42, 0.44]))),
    part('wires', 'f', to('r', wire([[0.4, 0.2, 0.47], [0.7, -0.5, 1], [0.85, -1.5, 0.35]], 0.06, 'alu')), to('r', wire([[0.2, 0.1, 0.47], [0.6, -0.6, 0.95], [0.75, -1.5, 0.35]], 0.06, 'alu')), to('l', wire([[-0.45, -0.42, 0.47], [-0.7, -0.9, 0.7], [-0.85, -1.5, 0.35]], 0.025, 'gold'))),
    part('gate', 'l', to('l', one(box(0.24, 3.2, 0.12, 'steel', [-0.85, -3, 0.25]), box(0.5, 0.25, 0.12, 'steel', [-0.85, -1.5, 0.25])))), part('source', 'r', to('r', one(box(0.24, 3.2, 0.12, 'steel', [0.85, -3, 0.25]), box(0.5, 0.25, 0.12, 'steel', [0.85, -1.5, 0.25])))),
    part('body', 'f', one(box(3, 2.8, 0.2, 'black', [0, -0.2, 1.2]), box(3, 0.2, 1.1, 'black', [0, 1.1, 0.6]), box(3, 0.2, 1, 'black', [0, -1.75, 0.65]), box(0.2, 2.8, 1.1, 'black', [1.55, -0.2, 0.6]), box(0.2, 2.8, 1.1, 'black', [-1.55, -0.2, 0.6]))),
    part('mount', 'f', to('b', box(3.2, 4.2, 0.05, 'cream', [0, 0.6, -0.15])), to('f', tube(0.34, 0.16, 0.3, 'white', [0, 2, 0.25], 'z')), screw('f', [0, 2, 0.5], 1.1, 0.12)) ] };
}
export function prox() {
  return { view: [4, 3, 8], parts: [
    part('board', null, one(box(3.2, 0.08, 0.9, 'pcb', [0.2, 0, 0]), box(0.5, 0.18, 0.4, 'black', [-0.5, 0.12, 0]), box(0.4, 0.16, 0.3, 'black', [0.7, 0.12, 0.1]), box(0.2, 0.12, 0.12, 'cream', [0.1, 0.1, -0.25]), box(0.2, 0.12, 0.12, 'cream', [0.1, 0.1, 0.25]))),
    part('led', 'u', box(0.2, 0.15, 0.2, mat(0xffc020, { emissive: 0xff9000, emissiveIntensity: 0.8 }), [1.5, 0.15, 0])),
    part('ferrite', 'l', to('l', one(tube(0.78, 0.62, 0.7, 'dark', [-2.05, 0, 0], 'x'), cyl(0.25, 0.7, 'dark', [-2.05, 0, 0], 'x'), cyl(0.78, 0.15, 'dark', [-1.75, 0, 0], 'x')))),
    part('coil', 'l', to('l', one(...many(5, i => torus(0.32 + i * 0.06, 0.035, 'copper', [-2.2, 0, 0], 'x'))))),
    part('face', 'l', to('l', cyl(0.82, 0.18, 'blue', [-2.55, 0, 0], 'x'))),
    part('resin', 'd', to('d', tube(0.84, 0.6, 3, glass(0xe8c878, 0.35), [0.2, 0, 0], 'x'))),
    part('housing', 'u', to('u', one(tube(1, 0.88, 5, 'gold', [0, 0, 0], 'x', 0.3, 4.6), helix(1, 4.4, 20, 0.035, 'gold', [-0.2, 0, 0], 'x')))),
    part('nuts', 'l', to('l', one(tube(1.7, 1.04, 0.35, 'steel', [-1.2, 0, 0], 'x'))), to('r', tube(1.7, 1.04, 0.35, 'steel', [0.6, 0, 0], 'x')), to('l', tube(1.5, 1.04, 0.08, 'steel', [-0.9, 0, 0], 'x')), to('r', tube(1.5, 1.04, 0.08, 'steel', [0.3, 0, 0], 'x'))),
    part('cableend', 'r', to('r', cyl(0.86, 0.5, 'rubber', [2.4, 0, 0], 'x', 0.5)), to('r', cyl(0.3, 2, 'black', [3.7, 0, 0], 'x')), ...['brown', 'black', 'blue'].map((c, i) => to(['u', 'r', 'd'][i], cyl(0.08, 1.4, c, [5.2, (1 - i) * 0.2, 0], 'x')))) ] };
}
export function button() {
  const block = (z, c, nc) => [to('d', one(box(1.1, 1.3, 0.9, c, [0, -1.9, z]))), to('l', one(box(0.35, 0.1, 0.3, 'copper', [-0.75, -2.2 + (nc ? 0.4 : 0), z]), cyl(0.09, 0.08, 'grey', [-0.62, -2.12 + (nc ? 0.24 : 0), z]))), to('r', one(box(0.35, 0.1, 0.3, 'copper', [0.75, -2.2 + (nc ? 0.4 : 0), z]), cyl(0.09, 0.08, 'grey', [0.62, -2.12 + (nc ? 0.24 : 0), z]))), to('f', helix(0.12, 0.45, 5, 0.025, 'steel', [0, -2.8, z])), screw('l', [-1, -1.6, z], 0.3, 0.08), screw('r', [1, -1.6, z], 0.3, 0.08)];
  return { view: [5, 3, 7], parts: [
    part('collar', null, one(tube(0.95, 0.8, 1.5, 'steel', [0, 0, 0]), tube(1.35, 0.8, 0.25, 'steel', [0, 0.8, 0]))),
    part('gasket', 'd', tube(1.3, 0.98, 0.1, 'rubber', [0, 0.6, 0])),
    part('nut', 'd', tube(1.3, 0.98, 0.3, 'dark', [0, 0.1, 0])),
    part('spring', 'u', helix(0.5, 0.9, 5, 0.05, 'steel', [0, 0.2, 0])),
    part('plunger', 'u', cyl(0.4, 1.9, 'white', [0, -0.1, 0])),
    part('cap', 'u', cyl(0.76, 0.5, 'green', [0, 1.15, 0])),
    part('holder', 'd', box(1.8, 0.25, 2.1, 'grey', [0, -1.05, 0])),
    part('no', 'd', block(0.55, 'green', false)), part('nc', 'd', block(-0.55, 'red', true)) ] };
}
/** مغناطيس الرفع: ملف محصور بين قلب أوسط وغلاف من الحديد، يخرج مجاله من الأسفل. */
export function electromagnet() {
  return { view: [5, 4, 8], open: [5, 2, 8], parts: [
    part('core', null, cyl(0.6, 1.3, 'iron', [0, 0.05, 0])),
    part('coil', 'd', to('d', helix(0.78, 0.8, 9, 0.05, 'copper', [0, 0, 0])), to('d', helix(0.95, 0.8, 9, 0.05, 'copper', [0, 0, 0])), to('d', helix(1.12, 0.8, 9, 0.05, 'copper', [0, 0, 0]))),
    part('insulation', 'd', to('d', tube(1.28, 1.22, 0.9, 'cream', [0, 0, 0]))),
    part('plate', 'd', to('d', tube(1.45, 0.66, 0.1, 'grey', [0, -0.6, 0]))),
    part('yoke', 'u', to('u', cyl(1.8, 0.22, 'dark', [0, 0.85, 0])), to('u', tube(1.8, 1.5, 1.3, 'dark', [0, 0.08, 0]))),
    part('lugs', 'u', to('u', one(...many(3, i => torus(0.17, 0.05, 'steel', [1.3 * Math.cos(i * 2.094), 1.1, 1.3 * Math.sin(i * 2.094)], 'z'))))),
    part('chain', 'u', to('u', one(...many(3, i => wire([[1.3 * Math.cos(i * 2.094), 1.3, 1.3 * Math.sin(i * 2.094)], [0.65 * Math.cos(i * 2.094), 2, 0.65 * Math.sin(i * 2.094)], [0, 2.7, 0]], 0.045, 'steel')), torus(0.24, 0.06, 'steel', [0, 2.95, 0], 'z')))),
    part('terminals', 'r', to('r', one(box(0.5, 0.36, 0.6, 'grey', [2.07, 0.45, 0]), ...[-0.15, 0.15].map(z => cyl(0.06, 0.2, 'gold', [2.07, 0.7, z]))))),
    part('cable', 'r', to('r', wire([[2.2, 0.9, -0.15], [2.6, 1.6, -0.2], [2.5, 2.7, -0.2]], 0.05, 'red')), to('r', wire([[2.2, 0.9, 0.15], [2.7, 1.5, 0.2], [2.7, 2.7, 0.2]], 0.05, 'blue'))) ] };
}
/** مصباح الهز: مغناطيس ينزلق داخل ملف، ومقوّم ومكثف، ثم لمبة LED. */
export function shakelight() {
  return { view: [3, 3, 9], open: [3, 4, 9], parts: [
    part('magnet', null, one(cyl(0.3, 0.4, 'blue', [-0.6, 0, 0], 'x'), cyl(0.3, 0.4, 'red', [-0.2, 0, 0], 'x'))),
    part('tube', 'd', to('d', tube(0.4, 0.34, 3, glass(0xbcd8f5, 0.4), [-0.4, 0, 0], 'x'))),
    part('coil', 'u', to('u', helix(0.47, 0.9, 15, 0.045, 'copper', [-0.4, 0, 0], 'x'))),
    part('bumpers', 'l', to('l', cyl(0.33, 0.14, 'rubber', [-1.95, 0, 0], 'x')), to('r', cyl(0.33, 0.14, 'rubber', [1.18, 0, 0], 'x'))),
    part('board', 'r', to('r', box(0.08, 0.9, 0.9, 'pcb', [1.45, 0, 0]))),
    part('rectifier', 'f', to('f', one(...many(4, i => cyl(0.05, 0.16, 'black', [1.58, -0.22 + (i % 2) * 0.2, 0.18 + (i > 1 ? 0.18 : 0)], 'x'))))),
    part('capacitor', 'u', to('u', cyl(0.17, 0.36, 'navy', [1.7, 0.24, -0.15], 'x'))),
    part('switch', 'u', to('u', one(box(0.5, 0.12, 0.3, 'black', [0.9, 0.78, 0]), box(0.2, 0.14, 0.2, 'orange', [0.95, 0.88, 0])))),
    part('led', 'r', to('r', one(cyl(0.13, 0.2, mat(0xfff1a8), [2.02, 0, 0], 'x'), ball(0.13, mat(0xfff1a8), [2.12, 0, 0])))),
    part('reflector', 'r', to('r', cyl(0.62, 0.5, 'steel', [2.4, 0, 0], 'x', 0.2))),
    part('lens', 'r', to('r', cyl(0.64, 0.07, glass(0xdcebff, 0.5), [2.72, 0, 0], 'x'))),
    part('case', 'd', to('d', tube(0.72, 0.64, 4.8, glass(0x3b6fd0, 0.35), [0.2, 0, 0], 'x', 0, Math.PI)), to('b', tube(0.72, 0.64, 4.8, glass(0x3b6fd0, 0.35), [0.2, 0, 0], 'x', Math.PI, Math.PI)), to('l', cyl(0.72, 0.1, 'navy', [-2.26, 0, 0], 'x'))) ] };
}
