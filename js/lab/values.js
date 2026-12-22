// تأثير القيم: كل قانون متغيراته ومنزلقاته ومنحناه. المحور الأفقي هو المتغير x.
import { $, eq, esc, fmt, make, rich, slider } from '../ui.js';
import { pageHead, subnav } from '../pages/parts.js';

const { PI, sqrt, exp } = Math;
export const LAWS = [
  { id: 'ohm', title: 'قانون أوم', eq: 'I = {V|R}', x: 'r', y: 'التيار I', u: 'A', vars: { v: ['الجهد V', 0, 48, 1, 12, 'V'], r: ['المقاومة R', 10, 500, 5, 100, 'Ω'] }, f: s => s.v / s.r, more: s => [['القدرة', s.v ** 2 / s.r, 'W']], say: 'المنحنى قطع زائد: قرب المقاومات الصغيرة يقفز التيار، ولهذا القصر خطر.' },
  { id: 'power', title: 'القدرة والحرارة', eq: 'P = I^2·R', x: 'i', y: 'القدرة P', u: 'W', vars: { i: ['التيار I', 0, 20, 0.5, 8, 'A'], r: ['مقاومة الكابل R', 0.05, 2, 0.05, 0.5, 'Ω'] }, f: s => s.i ** 2 * s.r, more: s => [['هبوط الجهد', s.i * s.r, 'V']], say: 'مضاعفة التيار تعطي أربعة أضعاف الحرارة في الكابل نفسه.' },
  { id: 'divider', title: 'مقسّم الجهد', eq: 'V_2 = V·{R_2|R_1 + R_2}', x: 'b', y: 'الجهد V2', u: 'V', vars: { v: ['المصدر V', 1, 24, 1, 12, 'V'], a: ['R1', 100, 10000, 100, 1000, 'Ω'], b: ['R2', 100, 10000, 100, 2000, 'Ω'] }, f: s => s.v * s.b / (s.a + s.b), more: s => [['التيار', s.v / (s.a + s.b), 'A']], say: 'يقترب الخرج من جهد المصدر كلما كبرت R2، ولا يبلغه.' },
  { id: 'rc', title: 'شحن المكثف', eq: 'v = V·(1 − e^{−t/RC})', x: 't', y: 'جهد المكثف', u: 'V', vars: { t: ['الزمن t', 0, 5, 0.05, 1, 's'], v: ['المصدر V', 1, 24, 1, 12, 'V'], r: ['R', 100, 5000, 100, 1000, 'Ω'], c: ['C', 1e-4, 2e-3, 1e-4, 1e-3, 'F'] }, f: s => s.v * (1 - exp(-s.t / (s.r * s.c))), more: s => [['الثابت الزمني τ', s.r * s.c, 's'], ['التيار الآن', s.v / s.r * exp(-s.t / (s.r * s.c)), 'A']], say: 'أسرع تغيّر في البداية، ثم يتباطأ لأن فرق الجهد المتبقي يصغر.' },
  { id: 'xc', title: 'المفاعلة السعوية', eq: 'X_C = {1|2π·f·C}', x: 'f', y: 'المفاعلة', u: 'Ω', vars: { f: ['التردد f', 10, 1000, 10, 50, 'Hz'], c: ['السعة C', 1e-6, 1e-4, 1e-6, 1e-5, 'F'], v: ['الجهد الفعّال', 1, 48, 1, 24, 'V'] }, f: s => 1 / (2 * PI * s.f * s.c), more: s => [['التيار الفعّال', s.v * 2 * PI * s.f * s.c, 'A']], say: 'المكثف يعيق الترددات المنخفضة ويمرر العالية، وهذا أساس المرشحات.' },
  { id: 'pf', title: 'معامل القدرة', eq: 'I = {P|V·cosφ}', x: 'k', y: 'التيار I', u: 'A', vars: { k: ['معامل القدرة', 0.4, 1, 0.01, 0.7, ''], p: ['القدرة الفعّالة P', 500, 10000, 100, 3000, 'W'], v: ['الجهد V', 110, 400, 10, 230, 'V'] }, f: s => s.p / (s.v * s.k), more: s => [['الظاهرية S', s.p / s.k, 'VA'], ['المفاعلة Q', s.p * sqrt(1 / s.k ** 2 - 1), 'var']], say: 'القدرة المفيدة نفسها تحتاج تيارًا أكبر كلما انخفض معامل القدرة. الحساب لحمل أحادي الطور.' },
  { id: 'transformer', title: 'المحوّل المثالي', eq: 'V_2 = V_1·{N_2|N_1}', x: 'b', y: 'الجهد الثانوي', u: 'V', vars: { v: ['الجهد الأولي V1', 10, 400, 10, 230, 'V'], a: ['لفات الأولي N1', 100, 2000, 50, 1000, ''], b: ['لفات الثانوي N2', 10, 2000, 10, 100, ''], r: ['مقاومة الحمل', 5, 500, 5, 50, 'Ω'] }, f: s => s.v * s.b / s.a, more: s => { const v = s.v * s.b / s.a, i = v / s.r; return [['تيار الثانوي', i, 'A'], ['تيار الأولي', i * s.b / s.a, 'A']]; }, say: 'الجهد يتبع نسبة اللفات والتيار عكسها، فتبقى القدرة متساوية. لا يعمل بالتيار المستمر.' },
  { id: 'sync', title: 'سرعة المحرك', eq: 'n = {120·f|P}·(1 − s)', x: 'f', y: 'السرعة n', u: 'rpm', vars: { f: ['التردد f', 5, 60, 1, 50, 'Hz'], p: ['عدد الأقطاب P', 2, 12, 2, 4, ''], s: ['الانزلاق s', 0, 0.08, 0.005, 0.03, ''] }, f: s => 120 * s.f / s.p * (1 - s.s), more: s => [['السرعة التزامنية', 120 * s.f / s.p, 'rpm'], ['تردد العضو الدوار', s.s * s.f, 'Hz']], say: 'العلاقة خطية مع التردد، ولهذا يتحكم مغيّر التردد بالسرعة بسلاسة.' },
];
const W = 640, H = 330, L = 78, B = 40, T = 20, R = 20;
const show = (v, u) => u === 'rpm' ? Math.round(v) + ' rpm' : fmt(v, u);

export default async function (id = 'ohm') {
  const law = LAWS.find(l => l.id === id);
  if (!law) throw new Error('هذا القانون غير موجود.');
  const s = Object.fromEntries(Object.entries(law.vars).map(([k, v]) => [k, v[4]])), [xl, x0, x1, , , xu] = law.vars[law.x];
  const el = make(`<div>${pageHead({ path: [['#lab', 'المختبر']], title: 'تأثير القيم', ic: 'values', desc: 'حرّك أي متغير. النقطة تتبع القيمة الحالية، والخط المتقطع يحفظ المنحنى الأول للمقارنة.', extra: subnav('القوانين', LAWS.map(l => ({ ...l, href: '#lab-values-' + l.id })), id) })}
    <section><div class="wrap vals"><div class="sheet"><svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="منحنى ${esc(law.y)} مع ${esc(xl)}"><path class="ax" d="M${L} ${T}V${H - B}H${W - R}"/><path class="old"/><path class="crv"/><path class="gl"/><circle class="pt" r="7"/>
      <text class="sm yt" x="${L - 8}" y="${T + 12}" text-anchor="end"></text><text class="sm" x="${L}" y="${H - 14}">${esc(show(x0, xu))}</text><text class="sm" x="${W - R}" y="${H - 14}" text-anchor="end">${esc(show(x1, xu))}</text><text class="sm" x="${(W + L) / 2}" y="${H - 14}" text-anchor="middle">${esc(xl)}</text></svg></div>
    <div class="vside">${eq(law.eq)}<div class="outs"></div><div class="ctrls"></div><p>${rich(law.say)}</p></div></div></section></div>`);
  const at = x => law.f({ ...s, [law.x]: x }), N = 160;
  const pts = () => Array.from({ length: N + 1 }, (_, i) => x0 + (x1 - x0) * i / N).map(x => [x, at(x)]);
  const first = pts();
  const paint = () => {
    const now = pts(), y = law.f(s);
    // نقص أعلى المنحنيات الحادة حتى تبقى النقطة والمنحنيان مقروءة
    const top = Math.max(y * 1.25, Math.min(Math.max(...now.map(p => p[1]), ...first.map(p => p[1])) * 1.08, Math.max(y, law.f(Object.fromEntries(Object.entries(law.vars).map(([k, v]) => [k, v[4]])))) * 3)) || 1;
    const X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = v => H - B - Math.min(v / top, 1.0) * (H - B - T);
    const d = a => { let p = '', on = false; for (const [x, v] of a) { if (v > top) { on = false; continue; } p += `${on ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(v).toFixed(1)}`; on = true; } return p; };
    $('.old', el).setAttribute('d', d(first)); $('.crv', el).setAttribute('d', d(now));
    const px = X(s[law.x]), py = Y(y);
    $('.gl', el).setAttribute('d', `M${px} ${H - B}V${py}H${L}`); $('.pt', el).setAttribute('cx', px); $('.pt', el).setAttribute('cy', py);
    $('.yt', el).textContent = show(top, law.u);
    $('.outs', el).innerHTML = [[law.y, y, law.u], ...law.more(s)].map(([k, v, u]) => `<div><span>${esc(k)}</span><b dir="ltr">${esc(show(v, u))}</b></div>`).join('');
  };
  $('.ctrls', el).append(...Object.entries(law.vars).map(([k, [label, min, max, step, value, unit]]) => slider({ label, min, max, step, value, unit }, v => { s[k] = v; paint(); })));
  paint();
  return { el, title: 'تأثير القيم' };
}
