// الصيانة الوقائية: جدول دوري وبطاقة فحص تُحفظ على الجهاز وتُطبع.
import { $, $$, esc, make } from '../ui.js';
import { pageHead } from '../pages/parts.js';
import data from './preventive-data.js';

const T = 'الصيانة الوقائية', KEY = 'hiw.prev', STATES = ['لم يُفحص', 'سليم', 'يحتاج متابعة', 'خطر'];
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

export default async function () {
  let card = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(card)); } catch { /* التخزين غير متاح */ } };
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: T, desc: 'ماذا تفحص، ومتى، وما حد القبول. ثم سجّل النتيجة في البطاقة واطبعها.' })}<section><div class="wrap prev">
    <div class="modes">${data.map((l, i) => `<button type="button" class="btn quiet" data-l="${i}">${esc(l.level)}</button>`).join('')}</div>
    <div class="head"><label>الموقع أو اللوحة<input data-f="site" maxlength="60"></label><label>التاريخ<input data-f="date" type="date"></label><label>الفاحص<input data-f="who" maxlength="40"></label></div>
    <div class="list"></div>
    <p class="lk"><button type="button" class="btn hot print">اطبع البطاقة</button><button type="button" class="btn quiet clear">بطاقة جديدة</button></p></div></section></div>`);
  const row = ([id, what, ok]) => `<div class="chk"><p><b>${esc(what)}</b><small>القبول: ${esc(ok)}</small></p><select data-s="${id}" aria-label="نتيجة: ${esc(what)}">${STATES.map((s, k) => `<option value="${k}"${+(card['s' + id] || 0) === k ? ' selected' : ''}>${s}</option>`).join('')}</select><input data-n="${id}" maxlength="80" placeholder="القراءة أو الملاحظة" value="${esc(card['n' + id] || '')}"></div>`;
  const paint = () => {
    const lv = data[card.level] ? card.level : 0, level = data[lv];
    for (const b of $$('[data-l]', el)) b.setAttribute('aria-pressed', +b.dataset.l === lv);
    for (const i of $$('[data-f]', el)) i.value = card[i.dataset.f] || '';
    $('.list', el).innerHTML = `<p class="say">${esc(level.note)}</p>` + level.groups.map(g => `<h2>${esc(g.every)}</h2>${g.items.map(row).join('')}`).join('');
  };
  el.addEventListener('input', e => {
    const { f, s, n } = e.target.dataset, key = f || (s && 's' + s) || (n && 'n' + n);
    if (key) { card[key] = e.target.value; save(); }
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.l) { card.level = +b.dataset.l; save(); paint(); }
    else if (b.classList.contains('print')) print();
    else if (b.classList.contains('clear') && confirm('تبدأ بطاقة جديدة بحقول فارغة. هل تتابع؟')) { card = { level: card.level }; save(); paint(); }
  });
  paint();
  return { el, title: T };
}
