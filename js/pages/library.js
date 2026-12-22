import { $, $$, eq, esc, make, rich } from '../ui.js';
import { loadLibrary, matcher } from '../content.js';
import { LIBRARY } from '../nav.js';
import { SYMBOLS } from '../engine/symbols.js';
import { directory, pageHead, split, subnav } from './parts.js';

// رموز للعرض فقط لا يملكها المحاكي
const EXTRA = {
  earth: '<path d="M0 -24V0M-18 0H18M-11 7H11M-4 14H4"/>',
  pot: '<path d="M-50 0H-22M22 0H50M-16 22L18 -20m-10 1l10 -1l-1 10"/><rect x="-22" y="-8" width="44" height="16"/>',
  zener: '<path d="M-50 0H50M9 -11V11M9 -11h-6M9 11h6"/><path class="fill" d="M-9 -11L9 0L-9 11z"/>',
  npn: '<circle r="24"/><path d="M-50 0H-9M-9 -13V13M-9 -6L10 -18V-36M-9 6L10 18V36M1 15l8 2l-3 -8"/>',
  transformer: '<path d="M-50 -24H-13a8 8 0 0 1 0 16a8 8 0 0 1 0 16a8 8 0 0 1 0 16H-50M50 -24H13a8 8 0 0 0 0 16a8 8 0 0 0 0 16a8 8 0 0 0 0 16H50M-2 -26V26M2 -26V26"/>',
};
const REAL = { 'button-no': ['button'], 'button-nc': ['button', { nc: true }, true], 'contact-no': ['contact'], 'contact-nc': ['contact', { nc: true }, true], timer: ['coil', { delay: 1 }] };
function symbol(id) {
  let body = EXTRA[id];
  if (!body) {
    const [t, p = {}, closed = false] = REAL[id] || [id], { h, draw } = SYMBOLS[t];
    body = `<path d="M-50 0H${-h}M${h} 0H50"/>${draw(p, closed, 0)}`;
  }
  return `<svg class="circuit symsvg" viewBox="-60 -42 120 84" aria-hidden="true"><g class="sym">${body}</g></svg>`;
}

const CARD = {
  laws: x => `<h3>${esc(x.name)} <span dir="ltr">${esc(x.en)}</span></h3>${eq(x.eq)}<p>${rich(x.d)}</p>${x.lab ? `<a href="#lab-values-${x.lab}">جرّب تأثير القيم</a>` : ''}`,
  terms: x => `<h3>${esc(x.name)} <span dir="ltr">${esc(x.en)}</span></h3><p>${rich(x.d)}</p>`,
  symbols: x => `<div class="sheet">${symbol(x.sym)}</div><h3>${esc(x.name)} <span dir="ltr">${esc(x.en)}</span></h3><p>${esc(x.d)}</p><details><summary>كيف يعمل؟</summary><p>${rich(x.how)}</p><p>حرف الترميز: <bdi>${esc(x.code)}</bdi></p></details>`,
  units: x => `<b class="usym" dir="ltr">${esc(x.sym)}</b><div><h3>${esc(x.name)} <span dir="ltr">${esc(x.en)}</span></h3><p>${esc(x.q)}. ${rich(x.d)}</p>${x.m ? `<p class="hint">يُقاس بـ: ${esc(x.m)}</p>` : ''}</div>`,
};

export default async function (kind, target) {
  if (!kind) {
    const list = await Promise.all(LIBRARY.map(async k => ({ ...k, links: (({ items }) => k.picks.map(i => [`#library-${k.id}-${i}`, items[i].name]))(await loadLibrary(k.id)) })));
    return { title: 'المكتبة', el: make(`<div>${pageHead({ title: 'المكتبة', desc: 'مرجع سريع. افتح قسمًا، أو ابحث في كل المكتبة من أيقونة البحث أعلى الصفحة.' })}<section><div class="wrap">${directory(list)}</div></section></div>`) };
  }
  const meta = LIBRARY.find(x => x.id === kind);
  if (!meta) throw new Error('هذا القسم غير موجود في المكتبة.');
  const { items } = await loadLibrary(kind), cats = [...new Set(items.map(x => x.cat))];
  const el = make(`<div>${pageHead({ path: [['#library', 'المكتبة']], title: meta.title, desc: meta.desc })}
    ${split(subnav('أقسام المكتبة', LIBRARY, kind), `<form class="filters" role="search"><label class="grow">بحث في هذا القسم<input type="search" placeholder="بالعربية أو الإنجليزية" autocomplete="off"></label>
    <label>التصنيف<select><option value="">الكل</option>${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select></label></form><p class="count" role="status"></p>
    ${kind === 'units' ? '<div class="conv"></div>' : ''}<div class="lib ${kind}">${items.map((x, i) => `<article data-i="${i}">${CARD[kind](x)}</article>`).join('')}</div>`)}</div>`);
  const arts = $$('.lib article', el), input = $('.filters input', el), sel = $('.filters select', el);
  const paint = () => {
    const hit = matcher(input.value); let n = 0;
    items.forEach((x, i) => { const on = (!sel.value || x.cat === sel.value) && hit(`${x.name} ${x.en} ${x.d} ${x.q || ''} ${x.sym || ''} ${x.code || ''}`); arts[i].hidden = !on; n += on; });
    $('.count', el).textContent = n ? `${n} من ${items.length}` : 'لا نتيجة. جرّب الاسم باللغة الأخرى.';
  };
  $('form', el).addEventListener('submit', e => e.preventDefault());
  input.addEventListener('input', paint); sel.addEventListener('change', paint); paint();
  if (kind === 'units') $('.conv', el).append(converter());
  const mark = target != null && arts[target];
  if (mark) { mark.dataset.target = ''; mark.tabIndex = -1; }
  return { el, title: meta.title, after: () => { if (mark) { mark.scrollIntoView({ block: 'center' }); mark.focus({ preventScroll: true }); } } };
}

const PRE = [['p', 1e-12], ['n', 1e-9], ['µ', 1e-6], ['m', 1e-3], ['', 1], ['k', 1e3], ['M', 1e6], ['G', 1e9]];
function converter() {
  const opts = d => PRE.map(([p, k]) => `<option value="${k}"${p === d ? ' selected' : ''}>${p || 'بلا بادئة'}</option>`).join('');
  const el = make(`<form class="filters"><label>القيمة<input id="cv" type="text" inputmode="decimal" value="4.7" dir="ltr"></label><label>من<select>${opts('k')}</select></label><label>إلى<select>${opts('')}</select></label><output dir="ltr"></output></form>`);
  const run = () => {
    const v = parseFloat($('input', el).value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g, '.')), [a, b] = $$('select', el);
    $('output', el).textContent = isFinite(v) ? '= ' + +(v * a.value / b.value).toPrecision(9) : 'اكتب رقمًا';
  };
  el.addEventListener('input', run); el.addEventListener('submit', e => e.preventDefault()); run();
  return el;
}
