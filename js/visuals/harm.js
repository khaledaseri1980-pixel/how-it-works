// موجة أساس 60Hz مع التوافقية الثالثة والخامسة. في حمل متوازن: تيار التعادل = 3 × الثالثة.
import { choice, slider } from '../ui.js';
import { TAU, board, curve, put, sin, text } from './kit.js';

const G = { x: 30, w: 580, y: 112, h: 62 }, I1 = 10, LOAD = { heat: [0, 0], led: [70, 40], vfd: [5, 45] };
export default function () {
  const s = { h3: 70, h5: 40 };
  let t = 0;
  const bar = (k, x, n) => `<rect x="${x}" y="250" width="54" height="120" fill="var(--steel2)"/><rect class="b${k}" x="${x}" width="54" fill="var(${k === 1 ? '--or' : k === 3 ? '--blue' : '--ok'})"/><text class="sm" x="${x + 27}" y="394" text-anchor="middle">${n}</text>`;
  const el = board('موجة تيار مشوهة ومكوناتها وتيار التعادل', `
    <g data-part="wave" class="waves"><path class="ax" d="M${G.x} 20V206M${G.x} ${G.y}H${G.x + G.w}"/><path class="w f1" stroke="var(--or)" stroke-dasharray="3 7"/><path class="w f3" stroke="var(--blue)" style="stroke-width:2"/><path class="w sum" stroke="var(--draw)" style="stroke-width:5"/></g>
    <g data-part="spectrum">${bar(1, 40, '60 Hz')}${bar(3, 120, '180 Hz')}${bar(5, 200, '300 Hz')}</g>
    <g data-part="neutral"><text class="sm" x="310" y="256">كابل واحد من لوحة ثلاثية</text>${[0, 1, 2].map(k => `<path stroke="var(--p${k})" stroke-width="10" d="M310 ${282 + k * 24}H600"/>`).join('')}<path class="nn" d="M310 358H600" stroke="var(--copper)"/><text class="mid ni" x="310" y="396"></text></g>
    <g data-part="thd"><text class="mid td" x="40" y="428"></text><text class="mid st" x="310" y="428"></text></g>`);
  const cl = choice('الحمل', [['heat', 'سخان'], ['led', 'حواسيب وLED'], ['vfd', 'مغيّر تردد']], 'led', v => { [s.h3, s.h5] = LOAD[v]; c3.set(s.h3); c5.set(s.h5); }), c3 = slider({ label: 'التوافقية الثالثة', min: 0, max: 90, step: 5, value: s.h3, format: v => v + ' %' }, v => { s.h3 = v; cl.set(''); }), c5 = slider({ label: 'التوافقية الخامسة', min: 0, max: 60, step: 5, value: s.h5, format: v => v + ' %' }, v => { s.h5 = v; cl.set(''); });
  return {
    el, controls: [cl, c3, c5],
    set(o) { if (o.load) { [s.h3, s.h5] = LOAD[o.load]; } Object.assign(s, o); cl.set(o.load || ''); c3.set(s.h3); c5.set(s.h5); },
    frame(dt) {
      t = (t + dt * 0.5) % 1; const a = s.h3 / 100, b = s.h5 / 100, x = u => (u * 2 + t) * TAU, N = 3 * I1 * a, k = 1 / Math.max(1.1, 1 + a * 0.9 + b * 0.5);
      put(el, '.f1', { d: curve(G.x, G.y, G.w, G.h * k * 1.2, u => sin(x(u))) }); put(el, '.f3', { d: curve(G.x, G.y, G.w, G.h * k * 1.2, u => -a * sin(3 * x(u)), 160) }); put(el, '.sum', { d: curve(G.x, G.y, G.w, G.h * k * 1.2, u => sin(x(u)) - a * sin(3 * x(u)) + b * sin(5 * x(u)), 220) });
      [[1, 1], [3, a], [5, b]].forEach(([n, v]) => put(el, '.b' + n, { y: 370 - 120 * v, height: 120 * v })); put(el, '.nn', { 'stroke-width': (4 + N * 0.6).toFixed(1), stroke: N > I1 * 1.2 ? 'var(--bad)' : 'var(--copper)' });
      text(el, { '.ni': `الطور ${(I1 * Math.sqrt(1 + a * a + b * b)).toFixed(1)} A، التعادل ${N.toFixed(1)} A`, '.td': `التشوه THD: ${Math.round(Math.hypot(a, b) * 100)} %`, '.st': N > I1 * 1.2 ? 'التعادل يحمل أكثر من الطور' : N > 1 ? 'في التعادل تيار مع أن الأحمال متساوية' : 'التعادل خالٍ' });
    },
  };
}
