// المجال الكهربائي: خطوطه حول شحنتين، وبين لوحين، وعند طرف مدبب.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'pair', q: 'opp', r: 4, v: 100, d: 5 }; let t = 0, key = '';
  const el = board('خطوط المجال الكهربائي', `
    <g class="v-pair"><g class="ln" data-part="lines" fill="none" stroke="var(--or)" stroke-width="3"></g><g data-part="qa"><circle class="c1" cy="130" r="22" fill="#e8553d" stroke="var(--draw)" stroke-width="4"/><text class="big t1" y="140" text-anchor="middle" style="fill:#fff">+</text></g><g data-part="qb"><circle class="c2" cy="130" r="22" stroke="var(--draw)" stroke-width="4"/><text class="big t2" y="140" text-anchor="middle" style="fill:#fff"></text></g><path class="fa" stroke="var(--draw)" stroke-width="6" fill="none"/></g>
    <g class="v-plates"><rect data-part="plate" x="180" width="280" height="14" class="pt" fill="#e8553d" stroke="var(--draw)" stroke-width="3"/><rect data-part="plate" x="180" width="280" height="14" class="pb" fill="#2f7fe0" stroke="var(--draw)" stroke-width="3"/><g class="pl" data-part="lines" stroke="var(--or)" stroke-width="3" fill="none"></g><circle data-part="test" class="ts" r="10" fill="#ffd24a" stroke="var(--draw)" stroke-width="3"/><text class="mid dl" x="490" y="136" direction="ltr"></text></g>
    <g class="v-tip" data-part="tip"><path d="M60 30H580" stroke="#2f7fe0" stroke-width="12"/><path d="M60 236H580" stroke="#e8553d" stroke-width="12"/><path d="M304 232L320 120L336 232z" fill="#e8553d" stroke="var(--draw)" stroke-width="4"/><g fill="none" stroke="var(--or)" stroke-width="3">${[-3, -2, -1, 0, 1, 2, 3].map(i => `<path d="M${320 + i * 2} ${122 + Math.abs(i) * 14}Q${320 + i * 34} ${96 + Math.abs(i) * 14} ${320 + i * 42} 38"/>`).join('')}${[-5.5, -4.4, 4.4, 5.5].map(i => `<path d="M${320 + i * 40} 228V38"/>`).join('')}</g><circle class="gl" cx="320" cy="116" fill="#a08bff"/></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['pair', 'شحنتان'], ['plates', 'لوحان'], ['tip', 'طرف مدبب']], s.m, v => { s.m = v; }), cq = choice('الشحنتان', [['opp', 'مختلفتان'], ['same', 'متشابهتان']], s.q, v => { s.q = v; go('pair'); }), cr = slider('البعد بينهما', 'cm', 2, 8, 1, s.r, v => { s.r = +v; go('pair'); }), cv = slider('الجهد بين اللوحين', 'V', 0, 200, 10, s.v, v => { s.v = +v; go('plates'); }), cd = slider('المسافة بين اللوحين', 'mm', 2, 10, 1, s.d, v => { s.d = +v; go('plates'); });
  const trace = (a, b, q2) => { let o = ''; for (let i = 0; i < 14; i++) { for (const [c, sg] of q2 > 0 ? [[a, 1], [b, 1]] : [[a, 1], [b, -1]]) { const an = (i + 0.5) / 14 * Math.PI * 2; let x = c + 24 * Math.cos(an), y = 130 + 24 * Math.sin(an), d = `M${x.toFixed(0)} ${y.toFixed(0)}`; for (let n = 0; n < 160; n++) { const r1 = Math.hypot(x - a, y - 130), r2 = Math.hypot(x - b, y - 130); if (q2 < 0 && (sg > 0 ? r2 : r1) < 23) break; const ex = (x - a) / r1 ** 3 + q2 * (x - b) / r2 ** 3, ey = (y - 130) / r1 ** 3 + q2 * (y - 130) / r2 ** 3, e = Math.hypot(ex, ey) || 1; x += ex / e * 5 * sg; y += ey / e * 5 * sg; if (x < 20 || x > 620 || y < 8 || y > 262) break; if (n % 2) d += `L${x.toFixed(0)} ${y.toFixed(0)}`; } o += `<path d="${d}"/>`; } } return o; };
  return {
    el, controls: [cm, cq, cr, cv, cd],
    set(o) { Object.assign(s, o); cm.set(s.m); cq.set(s.q); cr.set(s.r); cv.set(s.v); cd.set(s.d); },
    frame(dt) {
      t += dt; for (const k of ['pair', 'plates', 'tip']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'pair') {
        const h = 24 + s.r * 14, a = 320 - h, b = 320 + h, same = s.q === 'same', k = s.q + s.r; if (k !== key) { key = k; $('.ln', el).innerHTML = trace(a, b, same ? 1 : -1); }
        for (const [q, x] of [['.c1', a], ['.c2', b]]) $(q, el).setAttribute('cx', x); $('.t1', el).setAttribute('x', a); $('.t2', el).setAttribute('x', b); $('.c2', el).style.fill = same ? '#e8553d' : '#2f7fe0'; const F = 16 / (s.r * s.r), L = Math.min(90, 18 + F * 18) * (1 + 0.06 * Math.sin(t * 5)), g = same ? -1 : 1; $('.fa', el).setAttribute('d', [[a, g], [b, -g]].map(([x, z]) => { const y = 200, e = x + z * L; return `M${x} ${y}H${e}M${e - z * 12} ${y - 9}L${e} ${y}L${e - z * 12} ${y + 9}`; }).join(''));
        text(el, { '.t2': same ? '+' : '−', '.m1': same ? 'المتشابهتان تتنافران' : 'المختلفتان تتجاذبان', '.m2': `القوة ${F >= 1 ? F.toFixed(1) : F.toFixed(2)} مما كانت عند 4 cm`, '.m3': 'ضعف البعد يعني ربع القوة' });
      } else if (s.m === 'plates') {
        const g = s.d * 16, y1 = 128 - g / 2, y2 = 128 + g / 2, E = s.v / s.d, n = Math.min(17, Math.round(E / 6) + (s.v ? 1 : 0)); $('.pt', el).setAttribute('y', y1 - 14); $('.pb', el).setAttribute('y', y2); $('.pl', el).innerHTML = [...Array(n)].map((_, i) => { const x = 320 + (i - (n - 1) / 2) * (260 / Math.max(n, 2)); return `<path d="M${x} ${y1 + 2}V${y2 - 3}M${x - 5} ${y2 - 11}L${x} ${y2 - 3}L${x + 5} ${y2 - 11}"/>`; }).join(''); const p = s.v ? (t * Math.sqrt(E) * 0.12) % 1 : 0.5; $('.ts', el).setAttribute('cx', 320); $('.ts', el).setAttribute('cy', y1 + 10 + (g - 20) * p * p * 1);
        text(el, { '.dl': `${s.d} mm`, '.m1': `المجال ${E.toFixed(0)} V/mm`, '.m2': 'الخطوط متوازية: المجال متساوٍ في كل مكان بينهما', '.m3': 'قرّب اللوحين يشتد المجال والجهد هو نفسه' });
      } else { $('.gl', el).setAttribute('r', 7 + 3 * Math.sin(t * 20)); $('.gl', el).style.opacity = 0.7; text(el, { '.m1': 'تتزاحم الخطوط عند الطرف', '.m2': 'المجال هناك أشد مما عند السطح المستوي', '.m3': 'لذلك تكون مانعة الصواعق مرتفعة ورفيعة' }); }
    },
  };
}
