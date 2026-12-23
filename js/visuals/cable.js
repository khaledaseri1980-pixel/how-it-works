// اختيار مقطع السلك: ثلاثة شروط معًا، التحمل ثم القاطع ثم هبوط الجهد.
import { choice, make, slider } from '../ui.js';
import { V, WIRE, drop } from '../tools/loads.js';
import { flow, put, text } from './kit.js';

export default function () {
  const s = { i: 14, l: 20, a: 2.5, b: 16 };
  let t = 0;
  const bar = (y, cls, part) => `<g data-part="${part}"><text class="sm ${cls}n" x="616" y="${y - 10}" text-anchor="end"></text><rect class="gap" x="250" y="${y}" width="366" height="18" rx="4"/><rect class="${cls}" x="250" y="${y}" width="0" height="18" rx="4"/><path class="${cls}m" stroke="var(--draw)" stroke-width="3"/></g>`;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="مقطع سلك ومؤشرات تحمله وهبوط الجهد فيه">
    <g data-part="insulation"><circle class="ins" cx="118" cy="120" fill="var(--blue)" opacity=".75"/></g><g data-part="copper"><circle class="copper cu" cx="118" cy="120"/><text class="mid ar" x="118" y="238" text-anchor="middle"></text></g>
    ${bar(60, 'b1', 'load')}${bar(130, 'b2', 'breaker')}${bar(200, 'b3', 'drop')}
    <g data-part="length"><path class="wire" d="M40 300H600M40 350H600"/><path class="wire dotflow ci" d="M40 300H600M600 350H40"/><rect class="gap" x="556" y="286" width="60" height="78" rx="8"/><text class="sm" x="40" y="286">230 V</text><text class="mid le" x="300" y="332" text-anchor="middle"></text><text class="sm ve" x="548" y="286" text-anchor="end"></text></g>
    <text class="mid st" x="320" y="412" text-anchor="middle"></text></svg>`);
  const ci = slider({ label: 'تيار الحمل', min: 1, max: 50, step: 1, value: s.i, unit: 'A' }, v => { s.i = v; }), cl = slider({ label: 'طول الخط', min: 5, max: 100, step: 5, value: s.l, unit: 'm' }, v => { s.l = v; });
  const ca = choice('المقطع mm²', Object.keys(WIRE).map(Number).sort((a, b) => a - b).map(x => [x, x]), s.a, v => { s.a = +v; }), cb = choice('القاطع', [10, 16, 20, 25, 32, 50].map(x => [x, x + 'A']), s.b, v => { s.b = +v; });
  return {
    el, controls: [ca, cb, ci, cl],
    set(o) { Object.assign(s, o); ci.set(s.i); cl.set(s.l); ca.set(s.a); cb.set(s.b); },
    frame(dt) {
      t += dt; flow(el, t * (15 + s.i * 2));
      const iz = WIRE[s.a], du = drop(s.i, s.l, s.a), pc = du / V * 100, r = 14 * Math.sqrt(s.a), W = 366;
      const set = (k, f, lim, ok) => { put(el, '.' + k, { width: Math.min(1, f) * W, fill: ok ? 'var(--ok)' : 'var(--bad)' }); const x = 250 + Math.min(1, lim) * W; put(el, `.${k}m`, { d: `M${x} -4v26`.replace('-4', { b1: 56, b2: 126, b3: 196 }[k]) }); };
      put(el, '.cu', { r }); put(el, '.ins', { r: r + 13 + s.a });
      const a = s.i <= s.b, b = s.b <= iz, c = pc <= 5;
      set('b1', s.i / 60, s.b / 60, a); set('b2', s.b / 60, iz / 60, b); set('b3', pc / 10, 0.5, c);
      text(el, { '.ar': s.a + ' mm²', '.le': s.l + ' m', '.ve': (V - du).toFixed(0) + ' V', '.b1n': `الحمل ${s.i} A والقاطع ${s.b} A`, '.b2n': `القاطع ${s.b} A والسلك يتحمل ${iz} A`, '.b3n': `الهبوط ${du.toFixed(1)} V أي ${pc.toFixed(1)}%`, '.st': !b ? 'خطر: السلك يسخن ولا يفصل القاطع' : !a ? s.i >= 1.45 * s.b ? 'القاطع سيفصل خلال ساعة أو أقل' : 'حمل زائد، وقد يتأخر فصل القاطع' : !c ? 'آمن، لكن الجهد يضعف في آخر الخط' : 'اختيار سليم' });
      el.querySelector('.st').style.fill = a && b && c ? 'var(--ok)' : 'var(--bad)';
    },
  };
}
