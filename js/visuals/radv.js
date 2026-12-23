// الهوائيات والرادار وتحديد الموقع.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'ant', f: 100, d: 60, n: 3 }; let t = 0;
  const P = [330, 160], SA = [[90, 60], [560, 70], [470, 236]], R = SA.map(a => Math.hypot(a[0] - P[0], a[1] - P[1]));
  const el = board('موجات تحمل الخبر', `
    <clipPath id="radclip"><rect width="640" height="272"/></clipPath><g class="v-ant"><g data-part="wave" fill="none" clip-path="url(#radclip)">${[0, 1, 2, 3, 4].map(() => '<circle class="wv" cx="110" cy="140" stroke="var(--or)" stroke-width="4"/>').join('')}</g><g data-part="dip"><path class="dp" stroke="var(--draw)" stroke-width="9" stroke-linecap="round"/><circle cx="110" cy="140" r="8" fill="#ffd24a" stroke="var(--draw)" stroke-width="3"/><path d="M104 140H40" stroke="var(--draw)" stroke-width="4"/></g><g data-part="rx"><path class="dr" stroke="var(--blue)" stroke-width="9" stroke-linecap="round"/><path class="cu" fill="none" stroke="var(--blue)" stroke-width="3"/></g></g>
    <g class="v-radar"><g data-part="dish"><path d="M60 90Q100 140 60 190" fill="none" stroke="var(--draw)" stroke-width="9"/><path d="M50 140H20V240M0 240H60M72 140H92" stroke="var(--draw)" stroke-width="5"/></g><g class="pl" data-part="target"><path d="M0 0L-26 -8L-60 -4L-22 -26H-10L6 -10L38 -10Q52 -4 38 2L6 2L-10 18H-22L-10 2z" fill="var(--blue)" stroke="var(--draw)" stroke-width="3"/></g><g data-part="pulse"><path class="p1" fill="none" stroke="var(--or)" stroke-width="7"/></g></g>
    <g class="v-gps"><g data-part="rings" fill="none" clip-path="url(#radclip)">${SA.map((a, i) => `<circle class="rg" cx="${a[0]}" cy="${a[1]}" r="${R[i].toFixed(1)}" stroke="${['#e8762d', '#2f7fe0', '#35a45a'][i]}" stroke-width="4"/><circle class="gp" cx="${a[0]}" cy="${a[1]}" stroke="${['#e8762d', '#2f7fe0', '#35a45a'][i]}" stroke-width="3"/>`).join('')}</g><g data-part="sats">${SA.map(a => `<g class="sat" transform="translate(${a[0]} ${a[1]})"><rect x="-10" y="-10" width="20" height="20" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/><path d="M-34 -7H-13V7H-34zM13 -7H34V7H13z" fill="#2f7fe0" stroke="var(--draw)" stroke-width="3"/></g>`).join('')}</g><g data-part="you"><circle class="g2" r="10" fill="#e03a2f" opacity=".45"/><circle cx="${P[0]}" cy="${P[1]}" r="10" fill="#e03a2f" stroke="var(--draw)" stroke-width="4"/></g></g>
    <text class="big m1" x="320" y="308" text-anchor="middle"></text><text class="mid m2" x="320" y="348" text-anchor="middle"></text><text class="mid m3" x="320" y="384" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['ant', 'الهوائي'], ['radar', 'الرادار'], ['gps', 'تحديد الموقع']], s.m, v => { s.m = v; }), cf = slider('التردد', 'MHz', 60, 1000, 10, s.f, v => { s.f = +v; go('ant'); }), cd = slider('بعد الطائرة', 'km', 15, 150, 5, s.d, v => { s.d = +v; go('radar'); }), cn = slider('أقمار تراها', '', 1, 3, 1, s.n, v => { s.n = +v; go('gps'); });
  const wv = (n, c) => el.querySelectorAll(n).forEach(c);
  return {
    el, controls: [cm, cf, cd, cn],
    set(o) { Object.assign(s, o); cm.set(s.m); cf.set(s.f); cd.set(s.d); cn.set(s.n); },
    frame(dt) {
      t += dt; for (const k of ['ant', 'radar', 'gps']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'ant') {
        const L = 300 / s.f, h = Math.max(10, Math.min(105, L / 2 * 70)), lp = Math.max(26, Math.min(200, L * 66)); $('.dp', el).setAttribute('d', `M110 ${140 - h}V132M110 148V${140 + h}`); $('.dr', el).setAttribute('d', `M540 ${140 - h}V132M540 148V${140 + h}`); wv('.wv', (n, i) => { const r = (t * 90 + i * lp) % (lp * 5); n.setAttribute('r', Math.max(1, r)); n.style.opacity = r > 430 ? 0 : 0.85 * (1 - r / 460); }); const a = 14 * Math.sin((430 - t * 90) / lp * 6.28); $('.cu', el).setAttribute('d', `M556 140Q572 ${140 - a * 3} 588 140T620 140`);
        text(el, { '.m1': `طول الموجة ${L >= 1 ? L.toFixed(1) + ' m' : Math.round(L * 100) + ' cm'}`, '.m2': `هوائي نصف موجة: ${L / 2 >= 1 ? (L / 2).toFixed(1) + ' m' : Math.round(L * 50) + ' cm'}`, '.m3': 'تردد أعلى، موجة أقصر، هوائي أصغر' });
      } else if (s.m === 'radar') {
        const x = 130 + s.d * 3, us = 2 * s.d / 0.3, q = (t * 0.45) % 1.15, k = q < 0.5 ? q * 2 : 2 - q * 2, px = 96 + (x - 60 - 96) * Math.max(0, k), sg = q < 0.5 ? 1 : -1, z = 10 + 34 * (q < 0.5 ? k : 1 - k * 0.5) ; $('.pl', el).setAttribute('transform', `translate(${x} 136)`); $('.p1', el).setAttribute('d', q > 1 ? '' : [0, 13].map(o => `M${px - sg * o} ${140 - z}Q${px - sg * o + sg * z * 0.6} 140 ${px - sg * o} ${140 + z}`).join('')); $('.p1', el).style.stroke = q < 0.5 ? 'var(--or)' : '#35a45a';
        text(el, { '.m1': `عاد الصدى بعد ${Math.round(us)} µs`, '.m2': `المسافة نصف الطريق: ${s.d} km`, '.m3': 'النبضة بسرعة الضوء، 300 متر كل مايكروثانية' });
      } else {
        wv('.rg', (n, i) => { n.style.display = i < s.n ? '' : 'none'; }); wv('.sat', (n, i) => { n.style.opacity = i < s.n ? 1 : 0.25; }); wv('.gp', (n, i) => { const q = (t * 0.4 + i * 0.2) % 1; n.setAttribute('r', (R[i] * q).toFixed(1)); n.style.opacity = i < s.n ? 0.6 * (1 - q * 0.7) : 0; });
        const a = SA[0], b = SA[1], dx = b[0] - a[0], dy = b[1] - a[1], k = ((P[0] - a[0]) * dx + (P[1] - a[1]) * dy) / (dx * dx + dy * dy), g = $('.g2', el); g.setAttribute('cx', 2 * (a[0] + k * dx) - P[0]); g.setAttribute('cy', 2 * (a[1] + k * dy) - P[1]); g.style.display = s.n === 2 ? '' : 'none';
        text(el, { '.m1': ['أنت على هذه الدائرة، ولا ندري أين', 'نقطتان ممكنتان', 'نقطة واحدة: هنا'][s.n - 1], '.m2': 'زمن وصول الإشارة يعطي البعد عن كل قمر', '.m3': 'في الواقع كرات لا دوائر، وقمر رابع لضبط ساعة الهاتف' });
      }
    },
  };
}
