// الطاقة الشمسية للبيت: من استهلاكك إلى عدد الألواح والبطارية والعاكس، مع حساب كل خطوة.
import { $, choice, esc, make, rich, slider } from '../ui.js';
import { glyph } from '../pages/glyph.js';
import { pageHead } from '../pages/parts.js';
import { solar } from './loads.js';

const f = x => +x.toFixed(x < 10 ? 1 : 0);
export default async function () {
  const s = { E: 10, sun: 5, grid: false, days: 1, dod: 0.8, peak: 3, panel: 550 };
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: 'الطاقة الشمسية لبيتك', desc: 'أدخل استهلاكك، تعرف كم لوحًا وبطارية وأي عاكس تحتاج.' })}<section><div class="wrap solx"><div class="sset"></div><div class="sres"></div>
    <p class="hint">تقدير أولي يساعدك على فهم العروض، لا تصميم للتنفيذ. يتغير بالظل والميل والحر، فاطلب معاينة من مختص. لا تعرف استهلاكك؟ اقسم كيلوواط ساعة الفاتورة على 30، أو <a href="#bill">احسبه من أجهزتك</a>.</p></div></section></div>`);
  const row = (t, c) => { const r = make(`<div class="lrow"><b>${t}</b></div>`); r.append(c); return r; }, set = $('.sset', el);
  const sl = (label, k, min, max, step, unit) => slider({ label, min, max, step, value: s[k], unit, format: v => `${v} ${unit}` }, v => { s[k] = v; paint(); });
  const opts = () => set.replaceChildren(row('نوع النظام', choice('نوع النظام', [['', 'مستقل ببطارية'], ['g', 'مع الشبكة']], s.grid ? 'g' : '', v => { s.grid = !!v; opts(); paint(); })), sl('استهلاك اليوم', 'E', 1, 60, 1, 'kWh'), sl('ساعات الذروة الشمسية', 'sun', 2, 7, 0.5, 'h'),
    ...(s.grid ? [] : [sl('أكبر حمل يعمل معًا', 'peak', 0.5, 12, 0.5, 'kW'), sl('أيام بلا شمس', 'days', 1, 4, 1, 'd'), row('البطارية', choice('البطارية', [[0.8, 'ليثيوم'], [0.5, 'رصاص']], s.dod, v => { s.dod = +v; paint(); }))]));
  const card = (g, t, v, why) => `<details class="scard"><summary><span class="gic">${glyph('devices', g)}</span><span><small>${t}</small><b dir="ltr">${v}</b></span></summary><ol class="why">${why.map(w => `<li><span>${rich(w)}</span></li>`).join('')}</ol></details>`;
  function paint() {
    const r = solar(s), open = [...el.querySelectorAll('.scard')].map(d => d.open);
    $('.sres', el).innerHTML = card(26, 'الألواح', `${r.n} × ${s.panel} W`, [`كل كيلوواط من الألواح يعطي ${s.sun} kWh في اليوم لو كانت مثالية.`, `الغبار والأسلاك والظل تضيّع نحو 14%${s.grid ? '' : '، والبطارية والعاكس نحو 15% أخرى'}. يبقى ${Math.round(r.eff * 100)}%.`, `${s.E} ÷ (${s.sun} × ${r.eff.toFixed(2)}) = ${r.kw.toFixed(2)} kW.`, `${Math.round(r.kw * 1000)} ÷ ${s.panel} = ${(r.kw * 1000 / s.panel).toFixed(1)}، ونقرّب إلى ${r.n}.`, `المساحة نحو ${Math.ceil(r.area)} متر مربع، بلا ممرات.`])
      + (s.grid ? '' : card(s.dod > 0.6 ? 24 : 23, 'البطارية', `${f(r.need)} kWh`, [`تحتاج ${s.E} × ${s.days} = ${s.E * s.days} kWh لتغطية الأيام بلا شمس.`, `لا تُفرّغ كلها: ${s.dod > 0.6 ? 'الليثيوم حتى 80%' : 'الرصاص حتى 50% ليعيش أطول'}، ويضيع نحو 10%.`, `${s.E * s.days} ÷ (${s.dod} × 0.9) = ${f(r.need)} kWh.`, `على ${r.volt} V تساوي ${Math.round(r.ah)} Ah. الجهد الأعلى يعني تيارًا أقل وأسلاكًا أرفع.`]))
      + card(27, 'العاكس', `${r.inv} kW`, s.grid ? [`يُختار أصغر قليلًا من الألواح لأنها نادرًا ما تبلغ أقصاها: ${r.real.toFixed(2)} ÷ 1.2 = ${(r.real / 1.2).toFixed(1)} kW.`, `أقرب مقاس أعلى منه: ${r.inv} kW.`, 'ينطفئ عند انقطاع الشبكة حماية لعمال الكهرباء، إلا إن كان هجينًا ومعه بطارية.'] : [`أكبر حمل معًا ${s.peak} kW، ونضيف 25% احتياطًا: ${(s.peak * 1.25).toFixed(1)} kW.`, `أقرب مقاس: ${r.inv} kW.`, 'المكيف والمضخة يسحبان عند البدء أضعاف تيارهما، فتأكد من قدرة العاكس اللحظية.'])
      + `<p class="stot">${rich(`هذا النظام ينتج نحو ${f(r.make)} kWh في اليوم المشمس.`)}</p>`;
    el.querySelectorAll('.scard').forEach((d, i) => { d.open = !!open[i]; });
  }
  opts(); paint();
  return { el, title: 'الطاقة الشمسية لبيتك' };
}
