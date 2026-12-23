// مجسمات التوصيل المنزلي: المقبس والقابس ومفتاحا الدرج.
import { ball, box, cyl, flat, helix, many, one, part, screw, to, tube } from './kit.js';

const SQ = [[-2, -2], [2, -2], [2, 2], [-2, 2]], WALLS = c => one(box(3, 3, 0.16, c, [0, 0, -1.5]), box(3, 0.16, 1.2, c, [0, 1.42, -0.9]), box(3, 0.16, 1.2, c, [0, -1.42, -0.9]), box(0.16, 2.7, 1.2, c, [1.42, 0, -0.9]), box(0.16, 2.7, 1.2, c, [-1.42, 0, -0.9]));
const wireEnd = (c, x, y, d) => to(d, one(cyl(0.15, 1.6, c, [x, y, -2.7], 'z'), cyl(0.08, 0.5, 'copper', [x, y, -1.8], 'z')));
export function outlet() {
  const jaw = (x, y, w, h) => to('b', one(box(w, 0.06, 0.8, 'gold', [x, y + h / 2, -0.75]), box(w, 0.06, 0.8, 'gold', [x, y - h / 2, -0.75]), box(w, h, 0.06, 'gold', [x, y, -1.15]))), H = [[0, 0.72, 0.34, 0.66], [-0.62, -0.5, 0.62, 0.3], [0.62, -0.5, 0.62, 0.3]];
  return { view: [4, 3, 8], open: [9, 3, 5], parts: [
    part('body', null, WALLS('white')),
    part('earth', 'b', jaw(0, 0.72, 0.3, 0.6), screw('b', [0, 0.72, -1.75], 0.3, 0.1)),
    part('neutral', 'b', jaw(-0.62, -0.5, 0.56, 0.26), screw('b', [-0.62, -0.5, -1.75], 0.3, 0.1)),
    part('live', 'b', jaw(0.62, -0.5, 0.56, 0.26), screw('b', [0.62, -0.5, -1.75], 0.3, 0.1)),
    part('wires', 'b', wireEnd('green', 0, 1.1, 'b'), wireEnd('blue', -1, -0.9, 'b'), wireEnd('brown', 1, -0.9, 'b')),
    part('shutter', 'f', to('f', box(2, 0.5, 0.08, 'orange', [0, -0.5, -0.12])), to('f', helix(0.1, 0.6, 6, 0.025, 'steel', [0, 0, -0.12]))),
    part('face', 'f', flat(SQ, 0.16, 'white', [0, 0, 0.3], H)),
    part('screws', 'f', screw('f', [-1.7, 0, 0.42], 0.9, 0.08), screw('f', [1.7, 0, 0.42], 0.9, 0.08)) ] };
}
export function plug() {
  return { view: [-5, 3, -7], open: [7, 4, 6], parts: [
    part('base', null, flat([[-1.5, -1.4], [1.5, -1.4], [1.5, 1.4], [-1.5, 1.4]], 0.3, 'white', [0, 0, 0], [[0, 0.72, 0.36, 0.66], [-0.62, -0.5, 0.64, 0.3], [0.62, -0.5, 0.64, 0.3]])),
    part('pinE', 'b', one(box(0.3, 0.58, 2, 'gold', [0, 0.72, -0.55]), box(0.5, 0.7, 0.4, 'gold', [0, 0.72, 0.6]))),
    part('pinN', 'b', one(box(0.56, 0.24, 1.6, 'gold', [-0.62, -0.5, -0.4]), box(0.6, 0.4, 0.4, 'gold', [-0.62, -0.5, 0.6]))),
    part('pinL', 'b', one(box(0.56, 0.24, 1.6, 'gold', [0.62, -0.5, -0.4]), box(0.6, 0.4, 0.4, 'gold', [0.62, -0.5, 0.6]))),
    part('fuse', 'u', one(cyl(0.17, 0.7, 'cream', [0.95, 0.3, 0.75]), cyl(0.18, 0.2, 'steel', [0.95, 0.7, 0.75]), cyl(0.18, 0.2, 'steel', [0.95, -0.1, 0.75]))),
    part('grip', 'd', one(box(1.2, 0.3, 0.25, 'dark', [0, -1.1, 1]), cyl(0.07, 0.3, 'steel', [-0.45, -1.1, 1.2], 'z'), cyl(0.07, 0.3, 'steel', [0.45, -1.1, 1.2], 'z'))),
    part('cable', 'd', to('d', one(cyl(0.34, 2.2, 'black', [0, -2.4, 0.6]))), to('d', cyl(0.1, 1, 'green', [0, -0.75, 0.6])), to('d', cyl(0.1, 0.8, 'blue', [-0.25, -0.85, 0.6])), to('d', cyl(0.1, 0.8, 'brown', [0.25, -0.85, 0.6]))),
    part('cover', 'f', one(box(3, 2.8, 0.18, 'white', [0, 0, 1.6]), box(0.18, 2.8, 1.3, 'white', [-1.41, 0, 0.9]), box(0.18, 2.8, 1.3, 'white', [1.41, 0, 0.9]), box(2.7, 0.18, 1.3, 'white', [0, 1.31, 0.9]))),
    part('screw', 'b', screw('b', [0, 0.05, -0.2], 1.4, 0.1)) ] };
}
const frame = () => part('frame', 'f', to('f', flat(SQ, 0.12, 'steel', [0, 0, 0.05], [[-1.75, 0, 0.12], [1.75, 0, 0.12], [0, 0, 1.38]])), to('f', one(box(4, 0.8, 0.2, 'grey', [0, 1.65, 0.25]), box(4, 0.8, 0.2, 'grey', [0, -1.65, 0.25]), box(0.8, 2.5, 0.2, 'grey', [1.65, 0, 0.25]), box(0.8, 2.5, 0.2, 'grey', [-1.65, 0, 0.25]))));
const rocker = () => part('rocker', 'f', box(2.2, 2.3, 0.16, 'white', [0, 0, 0.62]).rotateX(0.1), to('r', cyl(0.07, 2.3, 'steel', [0, 0, 0.42], 'x')));
const T1 = (x, y) => [to('b', one(box(0.6, 0.5, 0.5, 'gold', [x, y, -1.05]), box(0.4, 0.3, 0.4, 'copper', [x, y, -0.65]), cyl(0.13, 0.1, 'grey', [x, y, -0.4], 'z'))), screw('b', [x, y, -1.75], 0.35, 0.1)];
const arm = (x, y0, y1) => { const k = Math.atan2(0.2, Math.abs(y1 - y0)), a = box(0.36, Math.abs(y1 - y0) + 0.3, 0.07, 'copper', [x, (y0 + y1) / 2, -0.25]); a.rotation.x = k * 0.3; return a; };
export function twoway() {
  return { view: [4, 3, 8], open: [9, 3, 5], parts: [
    part('body', null, WALLS('white')),
    part('common', 'b', T1(0, 0)), part('way1', 'b', T1(0, 0.98)), part('way2', 'b', T1(0, -0.98)),
    part('moving', 'f', one(arm(0, 0, 0.98), cyl(0.06, 0.7, 'steel', [0, 0, -0.18], 'x'))),
    part('spring', 'f', helix(0.13, 0.4, 5, 0.028, 'steel', [0, 0, 0.05], 'z'), ball(0.13, 'steel', [0, 0, 0.36])),
    rocker(), frame() ] };
}
export function inter() {
  const X = 0.62, Y = 0.85;
  return { view: [4, 3, 8], open: [9, 3, 5], parts: [
    part('body', null, WALLS('white')),
    part('inputs', 'b', T1(-X, Y), T1(-X, -Y)), part('outputs', 'b', T1(X, Y), T1(X, -Y)),
    part('blades', 'f', ...[1, -1].map(s => { const a = box(1.3, 0.2, 0.06, 'copper', [0, s * Y, -0.28]); return one(a, cyl(0.12, 0.06, 'gold', [-X, s * Y, -0.32], 'z'), cyl(0.12, 0.06, 'gold', [X, s * Y, -0.32], 'z')); })),
    part('cross', 'b', ...[1, -1].map(s => { const a = box(2, 0.1, 0.06, 'copper', [0, 0, -1.15 - s * 0.08]); a.rotation.z = s * 0.94; return a; })),
    part('carrier', 'f', one(box(0.4, 1.9, 0.14, 'orange', [0, 0, -0.12]), cyl(0.06, 1, 'steel', [0, 0, -0.12], 'x'))),
    part('spring', 'f', helix(0.13, 0.3, 4, 0.028, 'steel', [0, 0, 0.1], 'z'), ball(0.13, 'steel', [0, 0, 0.36])),
    rocker(), frame() ] };
}
