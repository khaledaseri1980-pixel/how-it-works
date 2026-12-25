// فاتورة البيت: كل جهاز وساعاته، ومن الأكثر استهلاكًا، وكم توفر لو قللته.
import { $, $$, choice, esc, icon, make, rich, slider } from '../ui.js';
import { glyph } from '../pages/glyph.js';
import { pageHead } from '../pages/parts.js';
import { LOADS, kwh } from './loads.js';
import { number } from './convert.js';
import { cardButton } from '../card.js';

let list = [0, 1, 2, 3, 11, 10].map(i => ({ ...LOADS[i], c: 1 })), price = '0.10';   // تبقى اختياراتك ما دامت الصفحة مفتوحة
const money = r => `<span class="mny" dir="ltr">${f(r)}</span>`;
const f = x => x >= 100 ? Math.round(x).toString() : x.toFixed(1);
export default async function () {
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: 'فاتورة بيتك', desc: 'أيّ جهاز يأكل الفاتورة؟ اضغط جهازًا لتغيّر ساعاته وقدرته.' })}<section><div class="wrap billx">
    <div class="bsum" role="status"></div><p class="hint bnote"></p><div class="bcard"></div><div class="blist"></div>
    <div class="bset"><label>أضف جهازًا<select><option value="">اختر…</option>${LOADS.map((d, i) => `<option value="${i}">${esc(d.n)}</option>`).join('')}</select></label><div class="bown"><label>سعر الكيلوواط ساعة بعملتك<input type="text" inputmode="decimal" dir="ltr" value="${esc(price)}"></label></div></div>
    <p class="hint">الحساب لشهر من 30 يومًا. الجهاز ذو الثرموستات يعمل ويقف، فنحسب جزءًا من وقته فقط.</p></div></section></div>`);
  const box = $('.blist', el), sum = $('.bsum', el), rows = new Map();
  const cost = k => number(price) * k;
  const note = () => { $('.bnote', el).textContent = 'اكتب سعر الكيلوواط ساعة كما في فاتورتك، فالنتيجة تظهر بعملتك. إن كانت تعرفتك شرائح فاكتب سعر شريحتك، وأضف الضريبة إن وجدت.'; };
  const paint = () => {
    note(); const ok = number(price) >= 0, T = list.reduce((a, d) => a + kwh(d), 0), top = [...list].sort((a, b) => kwh(b) - kwh(a))[0];
    list.forEach(d => { const r = rows.get(d), k = kwh(d); $('i', r).style.width = (T ? k / kwh(top) * 100 : 0) + '%'; $('.bk', r).textContent = `${f(k)} kWh`; $('.bp', r).textContent = T ? Math.round(k / T * 100) + '%' : '0%'; });
    sum.innerHTML = T ? `<div class="btop"><div><small>استهلاك الشهر</small><b dir="ltr">${f(T)} kWh</b></div><div><small>التكلفة بسعرك</small><b>${ok ? money(cost(T)) : '—'}</b></div></div><p>${rich(`الأكثر استهلاكًا: ${top.n}، ${Math.round(kwh(top) / T * 100)}% من المجموع. لو قللت ساعاته الربع وفرت ${f(kwh(top) / 4)} kWh`)}${ok ? `، أي ${money(cost(T) - cost(T - kwh(top) / 4))} في الشهر` : ''}.</p>` : '<p>أضف جهازًا لتبدأ.</p>';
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
    const T = list.reduce((a, d) => a + kwh(d), 0), ok = number(price) >= 0, top = [...list].sort((a, b) => kwh(b) - kwh(a)); if (!T) return null;
    return { title: 'فاتورة بيتي', big: [['استهلاك الشهر', `${f(T)} kWh`], ...(ok ? [['التكلفة بعملتك', f(cost(T))]] : [])], rows: top.slice(0, 6).map(d => [d.c > 1 ? `${d.n} × ${d.c}` : d.n, `${f(kwh(d))} kWh`, kwh(d) / T]), note: `الأكثر استهلاكًا: ${top[0].n}، ${Math.round(kwh(top[0]) / T * 100)}% من المجموع. الأرقام تقديرية.` };
  }));
  paint();
  return { el, title: 'فاتورة بيتك' };
}
