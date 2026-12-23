// ثلاثة أطوار بين كل اثنين منها 120°. تيار التعادل مجموع التيارات الثلاثة، والجهد بين طورين √3 من جهد الطور.
import { $, choice, fmt } from '../ui.js';
import { TAU, board, cos, curve, lamp, put, sin, text } from './kit.js';

const V = 230, W = { x: 250, y: 122, w: 360, h: 84 }, C = [112, 122], LOADS = { equal: [10, 10, 10], uneven: [16, 10, 4], one: [10, 0, 0] }, X = [190, 330, 470], PH = k => k * TAU / 3;

export default function () {
  const s = { load: 'equal', show: 'phase' };
  let a = 0;
  const el = board('ثلاث موجات متتابعة ومؤشرات تدور وثلاثة أحمال على خط تعادل واحد', `
    <g data-part="wheel"><circle cx="${C[0]}" cy="${C[1]}" r="86" stroke="var(--soft)" stroke-dasharray="4 6"/>${[0, 1, 2].map(k => `<path class="w p${k} v${k}" style="stroke-width:7"/>`).join('')}</g>
    <g data-part="waves" class="waves"><path class="ax" d="M${W.x} 22V222M${W.x} ${W.y}H${W.x + W.w + 8}"/>${[0, 1, 2].map(k => `<path class="w p${k} c${k}"/>`).join('')}</g>
    <g data-part="line"><path class="cd" stroke="var(--or)" stroke-width="5"/></g>
    <g data-part="phases">${X.map((x, k) => `<path class="w p${k}" d="M30 ${262 + k * 24}H${x}V338" style="stroke-width:4"/><text class="p${k}" x="${x + 26}" y="334">${'ABC'[k]}</text>`).join('')}</g>
    <g data-part="loads">${X.map((x, k) => lamp(x, 358, 'l' + k, 19)).join('')}</g>
    <g data-part="neutral"><path class="wire" d="M30 408H470${X.map(x => `M${x} 378V408`).join('')}"/><path class="nn" stroke="var(--or)" stroke-width="7" d="M190 408H30"/><text class="mid in" x="30" y="434"></text></g>
    <text class="mid vv" x="500" y="408" text-anchor="start"></text>`);
  const cl = choice('الأحمال', [['equal', 'متساوية'], ['uneven', 'مختلفة'], ['one', 'طور واحد']], s.load, v => { s.load = v; });
  const cv = choice('الجهد', [['phase', 'طور وتعادل'], ['line', 'طوران']], s.show, v => { s.show = v; });
  return {
    el, controls: [cl, cv],
    set(o) { Object.assign(s, o); cl.set(s.load); cv.set(s.show); },
    frame(dt) {
      a = (a + dt * 1.6) % TAU; const I = LOADS[s.load], N = Math.sqrt(Math.max(0, I[0] ** 2 + I[1] ** 2 + I[2] ** 2 - I[0] * I[1] - I[1] * I[2] - I[2] * I[0])), line = s.show === 'line';
      for (let k = 0; k < 3; k++) {
        const t = a - PH(k); put(el, '.v' + k, { d: `M${C[0]} ${C[1]}L${(C[0] + 78 * cos(t)).toFixed(1)} ${(C[1] - 78 * sin(t)).toFixed(1)}` });
        put(el, '.c' + k, { d: curve(W.x, W.y, W.w, W.h / Math.sqrt(3), u => sin(a + u * 2 * TAU - PH(k))) }); $('.c' + k, el).style.opacity = line && k === 2 ? 0.25 : 1;
        $(`.l${k} .glow`, el).style.opacity = I[k] / 20;
      }
      put(el, '.cd', { d: line ? curve(W.x, W.y, W.w, W.h / Math.sqrt(3), u => sin(a + u * 2 * TAU) - sin(a + u * 2 * TAU - PH(1))) : '' });
      $('.nn', el).style.opacity = Math.min(1, N / 12);
      text(el, { '.in': `تيار التعادل: ${fmt(N < 0.01 ? 0 : N, 'A')}`, '.vv': `${line ? 400 : V} V` });
    },
  };
}
