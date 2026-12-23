// فاتورة البيت: كل جهاز وساعاته، ومن الأكثر استهلاكًا، وكم توفر لو قللته.
import { $, $$, choice, esc, icon, make, rich, slider } from '../ui.js';
import { glyph } from '../pages/glyph.js';
import { pageHead } from '../pages/parts.js';
import { LOADS, USD, billSA, kwh, tariff } from './loads.js';
import { number } from './convert.js';
import { cardButton } from '../card.js';

let list = [0, 1, 2, 3, 11, 10].map(i => ({ ...LOADS[i], c: 1 })), price = '0.10', mode = 'sa', cur = 'usd';   // تبقى اختياراتك ما دامت الصفحة مفتوحة
/** رمز الريال الرسمي، ومكانه يسار الرقم وبينهما مسافة. */
const SAR = '<svg class="sar" viewBox="0 0 1256 1256" role="img" aria-label="ريال سعودي"><path d="M0,0M750,1119 C730,1163,716,1211,711,1262 C711,1262,1136,1172,1136,1172 C1156,1127,1169,1079,1174,1028 C1174,1028,750,1119,750,1119Z M1136,901 C1136,901,1136,901,1136,901 C1156,857,1169,809,1174,758 C1174,758,843,828,843,828 C843,828,843,693,843,693 C843,693,1136,631,1136,631 C1156,587,1169,538,1174,488 C1174,488,843,558,843,558 C843,558,843,72,843,72 C793,100,748,138,711,183 C711,183,711,586,711,586 C711,586,579,614,579,614 C579,614,579,6,579,6 C528,34,483,72,447,117 C447,117,447,642,447,642 C447,642,151,705,151,705 C131,750,117,798,112,849 C112,849,447,777,447,777 C447,777,447,948,447,948 C447,948,88,1024,88,1024 C68,1068,55,1117,50,1167 C50,1167,425,1088,425,1088 C456,1081,482,1063,499,1038 C499,1038,568,936,568,936 C568,936,568,936,568,936 C575,926,579,913,579,899 C579,899,579,749,579,749 C579,749,711,721,711,721 C711,721,711,992,711,992 C711,992,1136,901,1136,901Z "/></svg>';
const money = r => `<span class="mny" dir="ltr">${SAR} ${f(r)}</span>`, usd = r => `<span class="mny" dir="ltr">$ ${f(r / USD)}</span>`;
const f = x => x >= 100 ? Math.round(x).toString() : x.toFixed(1);
export default async function () {
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: 'فاتورة بيتك', desc: 'أيّ جهاز يأكل الفاتورة؟ اضغط جهازًا لتغيّر ساعاته وقدرته.' })}<section><div class="wrap billx">
    <div class="bmode"></div><div class="bsum" role="status"></div><p class="hint bnote"></p><div class="bcard"></div><div class="blist"></div>
    <div class="bset"><label>أضف جهازًا<select><option value="">اختر…</option>${LOADS.map((d, i) => `<option value="${i}">${esc(d.n)}</option>`).join('')}</select></label><div class="bown" hidden><label>سعر الكيلوواط ساعة<input type="text" inputmode="decimal" dir="ltr" value="${esc(price)}"></label></div></div>
    <p class="hint">الحساب لشهر من 30 يومًا. الجهاز ذو الثرموستات يعمل ويقف، فنحسب جزءًا من وقته فقط. الدولار محسوب بسعر 3.75 ريال.</p></div></section></div>`);
  const box = $('.blist', el), sum = $('.bsum', el), rows = new Map();
  // التكلفة بالريال: بشرائح السعودية، أو بسعر يكتبه الزائر
  const cost = k => mode === 'sa' ? billSA(k) : number(price) * k * (cur === 'usd' ? USD : 1);
  const note = () => {
    const t = tariff(), h = x => Math.round(x * 100);
    $('.bown', el).hidden = mode === 'sa';
    $('.bnote', el).innerHTML = mode === 'sa' ? `<b>تنويه:</b> هذه الحسبة لنظام السعودية، القطاع السكني: ${h(t.a)} هللة حتى 6000 كيلوواط ساعة في الشهر، ثم ${h(t.b)} هللة لما زاد، ومعها ضريبة 15%. ${t.from === 2027 ? 'ويضاف إليها رسم ثابت من 70 إلى 100 ريال في الشهر حسب سعة القاطع، قبل الضريبة.' : 'ومن 1 يناير 2027 تصير 21 ثم 33 هللة ومعها رسم ثابت، وتنتقل الحاسبة إليها وحدها. ولا يدخل فيها رسم العداد.'} <a href="https://sera.gov.sa/ar/consumer/electric-tariff" target="_blank" rel="noopener">المصدر: هيئة تنظيم الكهرباء</a>. في بلد آخر؟ اختر «سعر آخر».` : 'اكتب سعر الكيلوواط ساعة من فاتورتك في أسفل الصفحة. إن كانت بشرائح فخذ سعر شريحتك، ولا تُضاف ضريبة هنا.';
  };
  const paint = () => {
    note(); const ok = mode === 'sa' || number(price) >= 0, T = list.reduce((a, d) => a + kwh(d), 0), top = [...list].sort((a, b) => kwh(b) - kwh(a))[0];
    list.forEach(d => { const r = rows.get(d), k = kwh(d); $('i', r).style.width = (T ? k / kwh(top) * 100 : 0) + '%'; $('.bk', r).textContent = `${f(k)} kWh`; $('.bp', r).textContent = T ? Math.round(k / T * 100) + '%' : '0%'; });
    sum.innerHTML = T ? `<div class="btop"><div><small>استهلاك الشهر</small><b dir="ltr">${f(T)} kWh</b></div><div><small>التكلفة ${mode === 'sa' ? 'مع الضريبة' : 'بسعرك'}</small><b>${ok ? money(cost(T)) : '—'}</b>${ok ? `<span class="busd">${usd(cost(T))}</span>` : ''}</div></div><p>${rich(`الأكثر استهلاكًا: ${top.n}، ${Math.round(kwh(top) / T * 100)}% من المجموع. لو قللت ساعاته الربع وفرت ${f(kwh(top) / 4)} kWh`)}${ok ? `، أي ${money(cost(T) - cost(T - kwh(top) / 4))} (${usd(cost(T) - cost(T - kwh(top) / 4))}) في الشهر` : ''}.</p>` : '<p>أضف جهازًا لتبدأ.</p>';
  };
  const add = d => {
    const r = make(`<details class="brow"><summary>${glyph('devices', d.g)}<span class="bn"><b>${esc(d.n)}</b><span class="bbar"><i></i></span></span><span class="bv"><b class="bk" dir="ltr"></b><small class="bp" dir="ltr"></small></span></summary><div class="bedit"></div></details>`), ed = $('.bedit', r);
    ed.append(slider({ label: 'ساعات اليوم', min: 0, max: 24, step: 0.1, value: d.h, format: v => v < 1 ? `${Math.round(v * 60)} min` : `${+v.toFixed(1)} h` }, v => { d.h = v; paint(); }), slider({ label: 'القدرة', min: 5, max: Math.max(3000, d.w * 1.5), step: 5, value: d.w, unit: 'W' }, v => { d.w = v; paint(); }), slider({ label: 'العدد', min: 1, max: 10, step: 1, value: d.c, format: v => '× ' + v }, v => { d.c = v; paint(); }));
    if (d.duty < 1) ed.append(make(`<p class="hint">${rich(`يسحب قدرته ${Math.round(d.duty * 100)}% من الوقت تقريبًا، والباقي متوقف.`)}</p>`));
    const x = make(`<button type="button" class="btn quiet">${icon('x')}احذف</button>`); x.onclick = () => { list = list.filter(q => q !== d); rows.delete(d); r.remove(); paint(); }; ed.append(x);
    rows.set(d, r); box.append(r);
  };
  list.sort((a, b) => kwh(b) - kwh(a)).forEach(add);
  $('.bset select', el).addEventListener('change', e => { if (e.target.value === '') return; const d = { ...LOADS[e.target.value], c: 1 }; list.push(d); add(d); $$('.brow', el).forEach(r => { r.open = r === rows.get(d); }); e.target.value = ''; paint(); });
  $('.bset input', el).addEventListener('input', e => { price = e.target.value; paint(); });
  $('.bcard', el).append(cardButton(() => {
    const T = list.reduce((a, d) => a + kwh(d), 0), ok = mode === 'sa' || number(price) >= 0, top = [...list].sort((a, b) => kwh(b) - kwh(a)); if (!T) return null;
    return { title: 'فاتورة بيتي', big: [['استهلاك الشهر', `${f(T)} kWh`], ...(ok ? [['التكلفة', `${f(cost(T))} ريال`], ['بالدولار', `$ ${f(cost(T) / USD)}`]] : [])], rows: top.slice(0, 6).map(d => [d.c > 1 ? `${d.n} × ${d.c}` : d.n, `${f(kwh(d))} kWh`, kwh(d) / T]), note: `الأكثر استهلاكًا: ${top[0].n}، ${Math.round(kwh(top[0]) / T * 100)}% من المجموع. الأرقام تقديرية${mode === 'sa' ? '، بتعرفة السعودية السكنية مع الضريبة' : ''}.` };
  }));
  $('.bmode', el).append(choice('نظام الحساب', [['sa', 'تعرفة السعودية'], ['own', 'سعر آخر']], mode, v => { mode = v; paint(); }));
  $('.bown', el).append(choice('عملة السعر', [['usd', 'دولار $'], ['sar', 'ريال']], cur, v => { cur = v; paint(); }));
  paint();
  return { el, title: 'فاتورة بيتك' };
}
