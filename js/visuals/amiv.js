// العداد الذكي: قراءة كل ساعة، وسعر يتغير، وشحن سيارة ينتقل إلى الليل.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const BASE = [0.6, 0.5, 0.5, 0.5, 0.5, 0.7, 1, 1.2, 0.9, 0.8, 0.9, 1.2, 1.6, 1.8, 1.8, 1.7, 1.7, 2, 2.2, 2.2, 2, 1.6, 1.2, 0.8], peak = h => h >= 17 && h < 22, night = h => h < 6;
export default function () {
  const s = { c: 'e', p: 't' }; let t = 0; const X = h => 590 - h * 23, H = Array(24).fill(0);
  const el = board('استهلاك يوم كامل ساعة بساعة', `<g data-part="peak"><rect x="${X(22) + 1}" y="30" width="${23 * 5}" height="210" fill="#ff5a1f" fill-opacity=".16"/></g><g data-part="night"><rect x="${X(6) + 1}" y="30" width="${23 * 6}" height="210" fill="#2f7de0" fill-opacity=".14"/></g>
    <g data-part="hour">${H.map((_, h) => `<rect class="h${h}" x="${X(h) - 20}" width="18" rx="3"/>`).join('')}</g><path d="M34 240H600" stroke="var(--draw)" stroke-width="4"/><path class="now" d="M0 26V244" stroke="#f57c14" stroke-width="3"/>
    ${[0, 6, 12, 18].map(h => `<text class="mid" x="${X(h) - 10}" y="270" text-anchor="middle">${h}</text>`).join('')}<text class="mid pk" x="${X(19.5)}" y="22" text-anchor="middle">ذروة</text><text class="mid" x="${X(3)}" y="22" text-anchor="middle">ليل</text>
    <g data-part="cost"><text class="big m1" x="320" y="326" text-anchor="middle"></text></g><text class="mid m2" x="320" y="370" text-anchor="middle"></text>`);
  const cc = choice('اشحن السيارة', [['e', 'مساءً'], ['n', 'ليلًا']], s.c, v => { s.c = v; }), cp = choice('نوع التعرفة', [['f', 'سعر ثابت'], ['t', 'حسب الوقت']], s.p, v => { s.p = v; });
  return {
    el, controls: [cc, cp], set(o) { Object.assign(s, o); cc.set(s.c); cp.set(s.p); },
    frame(dt) {
      t += dt; let cost = 0, kwh = 0; BASE.forEach((b, h) => { const car = s.c === 'e' ? h >= 18 && h < 22 : h >= 1 && h < 5, v = b + (car ? 3 : 0), pr = s.p === 'f' ? 0.2 : peak(h) ? 0.32 : night(h) ? 0.1 : 0.18; kwh += v; cost += v * pr; H[h] += (v - H[h]) * Math.min(1, dt * 5); const q = $('.h' + h, el), y = H[h] * 36; q.setAttribute('y', (240 - y).toFixed(1)); q.setAttribute('height', y.toFixed(1)); q.style.fill = car ? '#f57c14' : '#2f7de0'; });
      $('.now', el).setAttribute('transform', `translate(${(X((t * 1.6) % 24)).toFixed(1)} 0)`);
      text(el, { '.m1': `${kwh.toFixed(0)} kWh، وثمنها ${cost.toFixed(1)} بأسعار توضيحية`, '.m2': s.p === 'f' ? 'السعر واحد، فلا فرق متى تشحن' : s.c === 'e' ? 'الشحن وقع في أغلى ساعات اليوم' : 'الطاقة نفسها، في أرخص ساعات اليوم' });
    },
  };
}
