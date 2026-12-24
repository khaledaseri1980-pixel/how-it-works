// أي ثلاثة تيارات غير متساوية = موجبة + سالبة + صفرية. ونظام الوحدة: كل جهد نقسمه على أساسه.
import { $, choice } from '../ui.js';
import { board, text, TAU } from './kit.js';

const C = ['#e4572e', '#c99a1a', '#2f7de0'], P = (r, d) => [r * Math.cos(d * TAU / 360), r * Math.sin(d * TAU / 360)], add = (...v) => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1]]), rot = ([x, y], d) => { const [c, s] = P(1, d); return [x * c - y * s, x * s + y * c]; };
const M = { ok: [[P(1, 0), P(1, -120), P(1, 120)], 'متوازنة: موجبة فقط', 'لا سالبة ولا صفرية، وهذا هو المطلوب'], un: [[P(1, 0), P(0.5, -120), P(0.5, 120)], 'طور محمل أكثر من غيره', 'ظهرت سالبة تسخن المحرك، وصفرية في التعادل'], op: [[P(0, 0), P(0.87, -90), P(0.87, 90)], 'انقطع طور: السالبة تساوي الموجبة', 'لا صفرية، لأن التيارين متعاكسان'], lg: [[P(1, 0), P(0, 0), P(0, 0)], 'طور لمس الأرض: ثلاثة أثلاث', 'الصفرية تكشف العطل الأرضي'], pu: [[P(1, 0), P(1, -120), P(1, 120)], 'كل الجهود 1.0 مهما اختلفت', 'اقسم الجهد على الجهد الأساسي لمكانه'] };
export default function () {
  const s = { m: 'ok' }; let t = 0; const cur = Array.from({ length: 12 }, () => [0, 0]);
  const dial = (k, x, n, p) => `<g data-part="${p}" transform="translate(${x} 136)"><circle r="66" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/>${C.map((c, i) => `<path class="a${k}${i}" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`).join('')}<circle r="5" fill="var(--draw)"/><text class="mid" y="-84" text-anchor="middle">${n}</text><text class="mid n${k}" y="98" text-anchor="middle"></text></g>`;
  const el = board('المركبات المتماثلة', `<g class="sq">${dial(0, 554, 'التيارات', 'all')}${dial(1, 392, 'موجبة', 'pos')}${dial(2, 236, 'سالبة', 'neg')}${dial(3, 82, 'صفرية', 'zero')}<text class="big" x="473" y="146" text-anchor="middle">=</text><text class="big" x="314" y="146" text-anchor="middle">+</text><text class="big" x="159" y="146" text-anchor="middle">+</text></g>
    <g class="pu" data-part="base"><path d="M610 130H30" stroke="var(--draw)" stroke-width="6"/>${[430, 210].map(x => `<circle cx="${x - 12}" cy="130" r="22" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><circle cx="${x + 12}" cy="130" r="22" fill="none" stroke="var(--draw)" stroke-width="5"/>`).join('')}<circle cx="590" cy="130" r="28" fill="#f3c14b" stroke="var(--draw)" stroke-width="5"/><path d="M40 108L12 130L40 152z" fill="#2f7de0"/>${[[510, '13.8 kV'], [320, '230 kV'], [116, '22.9 kV']].map(([x, v]) => `<text class="mid" x="${x}" y="92" text-anchor="middle">${v}</text><rect x="${x - 46}" y="166" width="92" height="42" rx="10" fill="#2f9b57" fill-opacity=".2" stroke="#2f9b57" stroke-width="3"/><text class="big" x="${x}" y="196" text-anchor="middle">1.0</text>`).join('')}</g>
    <text class="big m1" x="320" y="308" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text>`);
  const c = choice('الحالة', [['ok', 'متوازنة'], ['un', 'حمل غير متساوٍ'], ['op', 'انقطاع طور'], ['lg', 'عطل أرضي'], ['pu', 'نظام الوحدة']], s.m, v => { s.m = v; });
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); },
    frame(dt) {
      t += dt; const [[a, b, d], m1, m2] = M[s.m], th = v => [v[0] / 3, v[1] / 3], I0 = th(add(a, b, d)), I1 = th(add(a, rot(b, 120), rot(d, 240))), I2 = th(add(a, rot(b, 240), rot(d, 120)));
      const T = [a, b, d, I1, rot(I1, -120), rot(I1, 120), I2, rot(I2, 120), rot(I2, -120), I0, I0, I0], w = t * 40;
      T.forEach((v, i) => { cur[i] = cur[i].map((q, j) => q + (v[j] - q) * Math.min(1, dt * 5)); const [x, y] = rot(cur[i], w), o = i > 8 ? (i - 10) * 7 : 0, L = Math.hypot(...cur[i]), n = $(`.a${i / 3 | 0}${i % 3}`, el), px = L ? -y / L * o : 0, py = L ? x / L * o : 0; n.setAttribute('d', `M${px.toFixed(1)} ${(-py).toFixed(1)}l${(x * 58).toFixed(1)} ${(-y * 58).toFixed(1)}`); n.style.opacity = L > 0.02 ? 1 : 0; });
      $('.sq', el).style.display = s.m === 'pu' ? 'none' : ''; $('.pu', el).style.display = s.m === 'pu' ? '' : 'none'; const f = v => Math.hypot(...v).toFixed(2);
      text(el, { '.n1': f(I1), '.n2': f(I2), '.n3': f(I0), '.m1': m1, '.m2': m2 });
    },
  };
}
