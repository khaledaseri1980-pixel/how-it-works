// سوق الكهرباء: نرتب العروض من الأرخص، وآخر محطة نحتاجها تحدد السعر للجميع.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const N = [['شمس ورياح', 0, '#2f9b57'], ['نووي', 12, '#8a63c9'], ['غاز مركب', 60, '#2f7de0'], ['غاز الذروة', 140, '#e4572e']], D = { n: 40, d: 70, p: 100 }, W = { lo: 15, hi: 45 }, Y = v => 236 - (v + 8) * 1.25;
export default function () {
  const s = { d: 'd', w: 'lo' }; const q = N.map(() => ({ x: 0, w: 0 })); let dx = 0, py = 0;
  const el = board('ترتيب المحطات من الأرخص إلى الأغلى', `<path d="M606 30V236H30" fill="none" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="596" y="24" text-anchor="middle">السعر</text>
    <g data-part="stack">${N.map(([n, , c], i) => `<g class="b${i}"><rect fill="${c}" stroke="var(--draw)" stroke-width="3"/></g>`).join('')}</g>
    ${N.map(([n, , c], i) => `<rect x="${[590, 440, 326, 172][i]}" y="256" width="18" height="18" rx="4" fill="${c}"/><text class="mid" x="${[584, 434, 320, 166][i]}" y="272" text-anchor="start" style="direction:rtl">${n}</text>`).join('')}
    <g class="dl" data-part="need"><path d="M0 34V236" stroke="#f57c14" stroke-width="6"/><text class="mid" y="26" text-anchor="middle">الطلب</text></g><g data-part="price"><path class="pl" d="M606 0H34" stroke="#d9483b" stroke-width="4" stroke-dasharray="10 7"/></g>
    <text class="big m1" x="320" y="336" text-anchor="middle"></text><text class="mid m2" x="320" y="384" text-anchor="middle"></text>`);
  const cd = choice('الطلب', [['n', 'آخر الليل'], ['d', 'نهار'], ['p', 'ذروة']], s.d, v => { s.d = v; }), cw = choice('الشمس والرياح', [['lo', 'قليلة'], ['hi', 'كثيرة']], s.w, v => { s.w = v; });
  return {
    el, controls: [cd, cw], set(o) { Object.assign(s, o); cd.set(s.d); cw.set(s.w); },
    frame(dt) {
      const cap = [W[s.w], 20, 40, 40], K = 3.9, e = Math.min(1, dt * 5), need = D[s.d]; let a = 0, m = -1;
      cap.forEach((c, i) => { if (m < 0 && a + c >= need) m = i; const o = q[i], y = Y(N[i][1]); o.x += (a - o.x) * e; o.w += (c - o.w) * e; const r = $(`.b${i} rect`, el); r.setAttribute('x', (606 - (o.x + o.w) * K).toFixed(1)); r.setAttribute('width', (o.w * K).toFixed(1)); r.setAttribute('y', y); r.setAttribute('height', 236 - y); r.style.opacity = a < need ? 1 : 0.25; a += c; });
      dx += (need - dx) * e; $('.dl', el).setAttribute('transform', `translate(${(606 - dx * K).toFixed(1)} 0)`); py += (Y(N[m][1]) - py) * e; $('.pl', el).setAttribute('transform', `translate(0 ${py.toFixed(1)})`);
      text(el, { '.m1': `السعر للجميع: ${N[m][1]}`, '.m2': m ? `حددته آخر محطة احتجناها: ${N[m][0]}` : 'فائض شمس ورياح: قد يصير السعر سالبًا' });
    },
  };
}
