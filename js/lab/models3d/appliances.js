// أجهزة منزلية: المدفأة، وشفاط المطبخ، وطباخة الأرز.
import { box, cord, cyl, fanZ, glass, helix, many, mat, one, part, screw, to, torus, tube } from './homekit.js';
const S = [-1, 1];
const plug = p => to('d', one(box(0.5, 0.36, 0.4, 'black', p), ...S.map(s => box(0.35, 0.07, 0.07, 'gold', [p[0] + 0.4, p[1], p[2] + s * 0.11]))));

export const spaceheater = () => ({ view: [5, 3, 9], parts: [
  part('reflector', null, box(3.6, 2.4, 0.08, 'steel', [0, 0, -0.5])),
  part('elements', 'f', ...[0.7, 0, -0.7].map(y => to('f', one(cyl(0.11, 3.2, glass(0xffd9a8, 0.45), [0, y, -0.1], 'x'), helix(0.06, 3, 40, 0.012, mat(0xff7a2a, { emissive: 0xff5a10, emissiveIntensity: 0.6 }), [0, y, -0.1], 'x'))))),
  part('guard', 'f', to('f', one(...many(9, i => box(0.04, 2.5, 0.04, 'steel', [-1.6 + i * 0.4, 0, 0.45])), ...S.map(s => box(3.5, 0.05, 0.05, 'steel', [0, s * 1.25, 0.45]))))),
  part('case', 'b', to('b', one(box(3.9, 2.8, 0.1, 'white', [0, 0, -0.95]), ...S.map(s => box(0.1, 2.8, 0.9, 'white', [s * 1.95, 0, -0.5]))))),
  part('switch', 'r', ...[0.4, -0.3].map(y => to('r', one(box(0.3, 0.45, 0.35, 'black', [2.25, y, -0.5]), box(0.12, 0.25, 0.2, 'red', [2.45, y, -0.5]))))),
  part('tipswitch', 'd', to('d', one(box(0.35, 0.25, 0.35, 'black', [1.1, -1.65, -0.5]), cyl(0.06, 0.25, 'orange', [1.1, -1.9, -0.5])))),
  part('thermal', 'u', to('u', one(cyl(0.16, 0.14, 'cream', [0.9, 1.6, -0.5]), ...S.map(s => box(0.05, 0.16, 0.08, 'gold', [0.9 + s * 0.09, 1.73, -0.5]))))),
  part('feet', 'd', ...S.map(s => to('d', box(0.4, 0.18, 1.5, 'dark', [s * 1.6, -1.6, -0.4])))),
  part('cord', 'b', to('b', cord('black', [-1.2, -1, -1.1], [-1.4, -1.4, -1.6], [-1.8, -1.6, -2.1])), plug([-1.8, -1.6, -2.1])),
] });

export const rangehood = () => ({ view: [6, 2, 9], parts: [
  part('canopy', null, one(box(4.4, 0.1, 2.6, 'steel', [0, 0.5, 0]), ...S.map(s => box(0.1, 0.6, 2.6, 'steel', [s * 2.15, 0.15, 0])))),
  part('filter', 'd', ...S.map(s => to('d', one(box(1.9, 0.12, 2.1, 'grey', [s * 1.02, -0.25, 0]), ...many(8, i => box(1.8, 0.03, 0.08, 'dark', [s * 1.02, -0.33, -0.85 + i * 0.24])))))),
  part('lamp', 'd', ...S.map(s => to('d', cyl(0.18, 0.08, mat(0xfff0b0, { emissive: 0xffe08a, emissiveIntensity: 0.5 }), [s * 1.5, -0.5, 1.15])))),
  part('motor', 'u', to('u', cyl(0.45, 0.8, 'iron', [0, 1.35, -0.3], 'z'))),
  part('fan', 'u', to('u', fanZ(9, 0.75, 'black', [0, 1.35, 0.5], 0.3, 0.7))),
  part('switch', 'f', to('f', one(box(1.6, 0.3, 0.08, 'black', [0, 0.1, 1.4]), ...many(4, i => cyl(0.09, 0.08, i ? 'grey' : 'orange', [-0.55 + i * 0.37, 0.1, 1.48], 'z'))))),
  part('duct', 'u', to('u', tube(0.75, 0.68, 1.8, 'alu', [0, 3, -0.3]))),
  part('cord', 'b', to('b', cord('black', [1.4, 0.6, -1.4], [1.8, 0.9, -1.8], [2.3, 0.8, -2.2])), plug([2.3, 0.8, -2.2])),
] });

export const ricecooker = () => ({ view: [5, 4, 8], parts: [
  part('pot', null, one(tube(1.25, 1.18, 1.6, 'grey', [0, 0.3, 0]), cyl(1.25, 0.08, 'grey', [0, -0.52, 0]))),
  part('sensor', 'd', to('d', one(cyl(0.22, 0.25, 'steel', [0, -0.85, 0]), cyl(0.09, 0.3, 'orange', [0, -1.12, 0])))),
  part('element', 'd', to('d', torus(0.75, 0.13, 'dark', [0, -0.75, 0]))),
  part('body', 'l', to('l', tube(1.7, 1.62, 2.4, 'white', [0, -0.3, 0], 'y', 0.5, 5.2))),
  part('lid', 'u', to('u', one(cyl(1.35, 0.12, glass(0xbcd8f5, 0.4), [0, 1.35, 0]), torus(1.35, 0.06, 'steel', [0, 1.35, 0]), cyl(0.22, 0.25, 'black', [0, 1.55, 0])))),
  part('lever', 'r', to('r', one(box(0.3, 0.3, 0.7, 'black', [2, -0.9, 0]), box(0.5, 0.1, 0.15, 'steel', [1.7, -0.9, 0])))),
  part('lamp', 'f', ...S.map(s => to('f', cyl(0.11, 0.1, s < 0 ? 'red' : 'yellow', [s * 0.35, -0.4, 1.85], 'z')))),
  part('thermal', 'd', to('d', one(cyl(0.08, 0.4, 'cream', [1, -1.3, 0.4], 'x'), cyl(0.015, 0.8, 'steel', [1, -1.3, 0.4], 'x')))),
  part('base', 'd', to('d', one(cyl(1.7, 0.15, 'dark', [0, -1.75, 0]), ...S.map(s => cyl(0.15, 0.15, 'black', [s * 1.1, -1.9, 0]))))),
  part('cord', 'b', to('b', cord('black', [0, -1.4, -1.8], [0.4, -1.6, -2.3], [1, -1.7, -2.6])), plug([1, -1.7, -2.6])),
] });
