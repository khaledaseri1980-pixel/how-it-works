// أجزاء مشتركة بين الصفحات: بطاقة الموضوع، البحث، زر المفضلة.
import { $, $$, esc, icon, make } from '../ui.js';
import { matcher, search } from '../content.js';
import { store } from '../store.js';
import { visual } from '../visuals/index.js';

const STATUS = { done: 'أتممته', started: 'بدأته' };

export function favButton(id, withText) {
  const el = make('<button class="btn icon fav" type="button"></button>');
  const paint = () => {
    const on = store.isFav(id), t = on ? 'إزالة من المفضلة' : 'حفظ في المفضلة';
    el.setAttribute('aria-pressed', on); el.setAttribute('aria-label', t);
    el.innerHTML = icon('heart') + (withText ? `<span>${on ? 'محفوظ' : 'حفظ'}</span>` : '');
  };
  el.addEventListener('click', () => { store.toggleFav(id); paint(); el.dispatchEvent(new CustomEvent('fav', { bubbles: true })); });
  paint();
  return el;
}

/** البطاقة تعرض الرسم الفعلي للموضوع، لا صورة عامة. */
export function topicCard(t) {
  const st = STATUS[store.status(t.id)];
  const el = make(`<article class="card"><a href="#topic-${t.id}"><div class="art sheet"></div><h3>${esc(t.title)}</h3><p>${esc(t.desc)}</p>
    <small>${esc(t.section.title)}، ${t.mins} دقيقة، ${esc(t.level)}${st ? ` <b>${st}</b>` : ''}</small></a></article>`);
  el.append(favButton(t.id));
  visual(t.visual, { isStatic: true }).then(v => { v.el.setAttribute('aria-hidden', 'true'); $('.art', el).append(v.el); });
  return el;
}

/** رأس صفحة موحّد مع مسار التصفح. path: [[رابط، عنوان]…] */
export function pageHead({ path = [], title, desc = '', ic, extra = '' }) {
  return `<section class="phead"><div class="wrap"><nav class="crumb" aria-label="مسار التصفح"><a href="#home">الرئيسية</a>${path.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('')}<span aria-current="page">${esc(title)}</span></nav>
    <h1>${ic ? icon(ic) : ''}${esc(title)}</h1>${desc ? `<p>${esc(desc)}</p>` : ''}${extra}</div></section>`;
}

/** صفوف روابط كبيرة بأيقونة ووصف: للأقسام وأدوات المختبر والمكتبة والمزيد. */
export const tiles = list => `<div class="secs">${list.map(x => `<a href="${x.href}">${icon(x.id)}<div><h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p>${x.note ? `<small>${esc(x.note)}</small>` : ''}</div></a>`).join('')}</div>`;

/** شريط تبديل بين صفحات متجاورة. */
export const subnav = (label, list, current) => `<nav class="tabs" aria-label="${esc(label)}">${list.map(x => `<a href="${x.href}"${x.id === current ? ' aria-current="page"' : ''}>${esc(x.title)}</a>`).join('')}</nav>`;

/** بحث وتصفية فوق بطاقات المواضيع. ready المنشور، وsoon ما هو قيد الإعداد. */
export function topicBrowser(ready, soon, { groups } = {}) {
  const f = { q: '', level: '', status: '', group: '' };
  const pick = (k, label, opts) => `<label>${label}<select data-k="${k}"><option value="">الكل</option>${opts.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></label>`;
  const el = make(`<div class="browser"><form class="filters" role="search"><label class="grow">تصفية بالاسم<input type="search" placeholder="اكتب جزءًا من اسم الموضوع" autocomplete="off"></label>
    ${groups ? pick('group', 'التصنيف', groups.map(g => [g.id, g.title])) : ''}${pick('level', 'المستوى', [...new Set(ready.map(t => t.level))].map(l => [l, l]))}${pick('status', 'تقدّمك', [['new', 'لم أفتحه'], ['started', 'بدأته'], ['done', 'أتممته']])}</form>
    <p class="count" role="status"></p><div class="cards"></div><div class="soonbox"><h2 class="sub">قيد الإعداد</h2><ul class="soonlist"></ul></div></div>`);
  const cards = new Map(ready.map(t => [t, topicCard(t)]));
  const paint = () => {
    const hit = matcher(f.q), text = t => `${t.title} ${t.en || ''} ${t.kw || ''} ${t.desc || ''}`;
    const inGroup = t => !f.group || t.section.id === f.group || t.also?.includes(f.group);
    const a = ready.filter(t => hit(text(t)) && inGroup(t) && (!f.level || t.level === f.level) && (!f.status || store.status(t.id) === f.status));
    const b = f.level || f.status ? [] : soon.filter(t => hit(text(t)) && inGroup(t));
    $('.cards', el).replaceChildren(...a.map(t => cards.get(t)));
    $('.count', el).textContent = a.length ? `${a.length === 1 ? 'موضوع واحد' : a.length === 2 ? 'موضوعان' : a.length <= 10 ? a.length + ' مواضيع' : a.length + ' موضوعًا'}` : 'لا موضوع منشور يطابق التصفية. وسّع الاختيار أو امسح الاسم.';
    $('.soonbox', el).hidden = !b.length;
    $('.soonlist', el).innerHTML = b.map(t => `<li>${esc(t.title)} <small dir="ltr">${esc(t.en)}</small></li>`).join('');
  };
  $('form', el).addEventListener('submit', e => e.preventDefault());
  $('input', el).addEventListener('input', e => { f.q = e.target.value; paint(); });
  $$('select', el).forEach(s => s.addEventListener('change', () => { f[s.dataset.k] = s.value; paint(); }));
  paint();
  return el;
}

export function topicRow(t, note) {
  return `<li><a href="#topic-${t.id}"><b>${esc(t.title)}</b><small>${esc(note)}</small></a></li>`;
}

export function searchBox() {
  const el = make(`<form class="search" role="search"><label><span class="vh">ابحث عن جهاز أو قانون أو مصطلح</span>${icon('search')}<input type="search" placeholder="ابحث عن جهاز أو قانون أو مصطلح" autocomplete="off"></label><ul class="results" hidden></ul></form>`);
  const input = $('input', el), list = $('ul', el);
  input.addEventListener('input', () => {
    const q = input.value.trim(), found = search(q).slice(0, 8);
    list.hidden = !q;
    list.innerHTML = found.map(t => `<li><a href="${t.href}"${t.soon ? ' class="soon"' : ''}><b>${esc(t.title)}</b><small>${esc(t.where)}</small></a></li>`).join('')
      || `<li class="none">لا نتائج لـ«${esc(q)}». جرّب كلمة أعمّ مثل: محرك، ريليه، تيار.</li>`;
  });
  el.addEventListener('submit', e => { e.preventDefault(); const a = $('a', list); if (a) location.hash = a.getAttribute('href'); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && input.value) { e.stopPropagation(); input.value = ''; list.hidden = true; } });
  el.addEventListener('focusout', e => { if (!el.contains(e.relatedTarget)) setTimeout(() => { list.hidden = true; }, 150); });
  el.addEventListener('focusin', () => { list.hidden = !input.value.trim(); });
  return el;
}
