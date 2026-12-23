// هل يتحمل؟ اختر الأجهزة العاملة معًا على مشترك أو خط، فتعرف هل يتحملها، ولماذا.
import { $, $$, choice, esc, icon, make, rich, slider } from '../ui.js';
import { glyph } from '../pages/glyph.js';
import { pageHead } from '../pages/parts.js';
import { HEAT, LOADS, V, WIRE, line, strip } from './loads.js';

const A = x => `${+x.toFixed(1)} A`;
export default async function () {
  const on = new Set([5]), s = { mode: 'strip', In: 13, wound: '', B: 16, S: 2.5, T: 30, L: 20 };
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: 'هل يتحمل؟', desc: 'اختر ما تشغّله معًا، وشاهد هل يتحمله المشترك أو الخط.' })}<section><div class="wrap loadx">
    <div class="lres" role="status"></div><div class="lset"></div>
    <div class="ldev"><h2>ما الذي يعمل معًا؟</h2><div class="picks">${LOADS.map((d, i) => `<button type="button" data-i="${i}" aria-pressed="false">${glyph('devices', d.g)}<span>${esc(d.n)}<small dir="ltr">${d.w} W</small></span></button>`).join('')}</div></div>
    <p class="hint lnote">القدرات نموذجية، فاقرأ ملصق جهازك. تحمّل الأسلاك لنحاس بعزل PVC داخل ماسورة على الجدار. والدليل السعودي أحوط: قاطع 20A مع 4 mm²، و32A مع 6. التنفيذ والمقطع النهائي لكهربائي مؤهل بحسب اشتراطات بلدك.</p></div></section></div>`);
  const row = (t, c) => { const r = make(`<div class="lrow"><b>${t}</b></div>`); r.append(c); return r; }, set = $('.lset', el);
  const pick = (t, k, o, num = true) => row(t, choice(t, o, s[k], v => { s[k] = num ? +v : v; paint(); }));
  const opts = () => set.replaceChildren(row('موصولة على', choice('موصولة على', [['strip', 'مشترك'], ['line', 'خط في الجدار']], s.mode, v => { s.mode = v; opts(); paint(); })),
    ...(s.mode === 'strip' ? [pick('المكتوب على المشترك', 'In', [[10, '10A'], [13, '13A'], [16, '16A']]), pick('سلك المشترك', 'wound', [['', 'مفرود كله'], ['y', 'ملفوف على بكرة']], false), make('<p class="hint">المفرود يبرّده الهواء فيتحمل المكتوب عليه. والملفوف تحبس لفاته الحرارة، فلا يتحمل إلا نحو 4 A وقد يذوب عازله.</p>')]
      : [pick('القاطع', 'B', [10, 16, 20, 25, 32].map(x => [x, x + 'A'])), pick('مقطع السلك mm²', 'S', Object.keys(WIRE).sort((a, b) => a - b).map(x => [x, x])), pick('حرارة المكان', 'T', Object.keys(HEAT).map(x => [x, x + '°'])), slider({ label: 'طول الخط', min: 5, max: 60, step: 5, value: s.L, unit: 'm' }, v => { s.L = v; paint(); })]));
  function paint() {
    $$('.picks button', el).forEach(b => b.setAttribute('aria-pressed', on.has(+b.dataset.i)));
    const W = [...on].reduce((a, i) => a + LOADS[i].w, 0), st = s.mode === 'strip', r = st ? strip({ W, In: s.In, wound: s.wound }) : line({ W, In: s.B, S: s.S, L: s.L, T: s.T }), max = st ? r.max : s.B, pc = r.I / max;
    const li = (ok, t) => `<li class="${ok ? 'y' : 'n'}">${icon(ok ? 'check' : 'x')}<span>${rich(t)}</span></li>`, tight = st ? r.tight : r.ok && pc > 0.8;
    const checks = st ? [li(r.ok, `الأجهزة تسحب ${A(r.I)} والحد ${r.max} A.`), ...(s.wound ? [li(false, 'السلك الملفوف لا يبرد، فيهبط تحمّله إلى نحو 4 A. افرده كله.')] : [])]
      : [li(r.load, r.load ? `الحمل ${A(r.I)} تحت القاطع ${s.B} A.` : `الحمل ${A(r.I)} فوق القاطع ${s.B} A. ${r.I >= 1.45 * s.B ? 'سيفصل خلال ساعة أو أقل.' : 'قد يتأخر فصله كثيرًا، فلا تعتمد عليه.'}`), li(r.wire, r.wire ? `السلك يتحمل ${A(r.Iz)}، فالقاطع يحميه.` : `خطر: السلك يتحمل ${A(r.Iz)} والقاطع ${s.B} A. قد يحترق السلك قبل أن يفصل القاطع.`), li(r.volt, `يضيع في السلك ${r.du.toFixed(1)} V، أي ${r.pc.toFixed(1)}%. الحد المعتاد 5%، وللإنارة 3%.`)];
    const bad = st ? !r.ok : !r.ok, t = !W ? 'لا شيء يعمل' : bad ? (st || r.wire ? 'لا يتحمل' : 'خطر على السلك') : tight ? 'يتحمل، لكنه قريب من الحد' : 'يتحمل';
    const tip = !W ? 'اختر جهازًا من القائمة.' : bad ? (st ? 'وزّع الأجهزة على مقابس من خطوط مختلفة، ولا تصل مشتركًا بمشترك.' : !r.wire ? 'صغّر القاطع أو كبّر السلك. لا تكبّر القاطع وحده أبدًا.' : !r.load ? 'انقل جهازًا إلى خط آخر.' : 'كبّر مقطع السلك أو قصّر المسافة.') : tight ? 'لا تشغلها ساعات متواصلة، وتحسس القابس: إن سخن فخفف.' : `يبقى لك ${A(max - r.I)}، أي نحو ${Math.floor((max - r.I) * V / 100) * 100} W.`;
    $('.lres', el).className = 'lres ' + (bad && W ? 'bad' : tight ? 'mid' : 'ok');
    $('.lres', el).innerHTML = `<div class="ltop"><b>${t}</b><span dir="ltr">${W} W ÷ ${V} V = ${A(r.I)}</span></div><div class="gauge" aria-hidden="true"><i style="width:${Math.min(100, pc * 100)}%"></i></div><p>${rich(tip)}</p>${W ? `<ul>${checks.join('')}</ul>` : ''}`;
  }
  $('.picks', el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); paint(); });
  opts(); paint();
  return { el, title: 'هل يتحمل؟' };
}
