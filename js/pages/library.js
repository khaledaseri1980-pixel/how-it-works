import { $, $$, eq, esc, make, rich } from '../ui.js';
import { loadLibrary, matcher, topicMeta } from '../content.js';
import { LIBRARY } from '../nav.js';
import { SYMBOLS } from '../engine/symbols.js';
import { UNIT_EX, KINDS, convert } from '../lab/examples.js';
import { mountLive } from './pic.js';
import { directory, pageHead, split, subnav } from './parts.js';

// رموز للعرض فقط لا يملكها المحاكي
const EXTRA = {
  earth: '<path d="M0 -24V0M-18 0H18M-11 7H11M-4 14H4"/>',
  pot: '<path d="M-50 0H-22M22 0H50M-16 22L18 -20m-10 1l10 -1l-1 10"/><rect x="-22" y="-8" width="44" height="16"/>',
  zener: '<path d="M-50 0H50M9 -11V11M9 -11h-6M9 11h6"/><path class="fill" d="M-9 -11L9 0L-9 11z"/>',
  npn: '<circle r="24"/><path d="M-50 0H-9M-9 -13V13M-9 -6L10 -18V-36M-9 6L10 18V36M1 15l8 2l-3 -8"/>',
  generator: '<path d="M-50 0H-18M18 0H50"/><circle r="18"/><text class="in" y="5">G</text>',
  chassis: '<path d="M0 -26V0M-20 0H20M-16 0l-7 12M0 0l-7 12M16 0l-7 12"/>',
  junction: '<path d="M-50 0H50M0 -34V34"/><circle class="fill" r="4.500"/>',
  crossing: '<path d="M-50 0H50M0 -34V34"/>',
  ntc: '<path d="M-50 0H-22M22 0H50M-26 20h9L18 -20"/><rect x="-22" y="-8" width="44" height="16"/><text class="in" x="32" y="-14">−t°</text>',
  ldr: '<path d="M-50 0H-22M22 0H50M-22 -34l12 18m-7 -3l7 3l0 -7M-6 -34l12 18m-7 -3l7 3l0 -7"/><rect x="-22" y="-8" width="44" height="16"/>',
  thyristor: '<path d="M-50 0H50M9 -11V11M9 4L24 18V34"/><path class="fill" d="M-9 -11L9 0L-9 11z"/>',
  bridge: '<path d="M0 -30L30 0L0 30L-30 0zM-50 0H-30M30 0H50M0 -40V-30M0 30V40M-18 0H18M7 -8V8"/><path class="fill" d="M-7 -8L7 0L-7 8z"/>',
  opto: '<rect x="-36" y="-30" width="72" height="60"/><path d="M-50 -20H-22V-7M-22 7V20H-50M-31 7H-13M-8 -4l12 0m-5 -3l5 3l-5 3M-8 5l12 0m-5 -3l5 3l-5 3M12 -13V13M12 -6L24 -14V-20H50M12 6L24 14V20H50M16 14l8 0l-3 -7"/><path class="fill" d="M-31 -7H-13L-22 7z"/>',
  'contactor-main': '<path d="M-50 0H-16M16 0H50M-16 0L14 -14M16 0a6 6 0 0 0 -12 0"/>',
  isolator: '<path d="M-50 0H-16M16 0H50M-16 0L14 -14M16 -7V7"/>',
  prox: '<path d="M-50 0H-16M16 0H50M-16 0L14 -14M0 -16V-7M0 -36L10 -26L0 -16L-10 -26z"/>',
  rcd: '<path d="M-50 0H-16M16 0H50M-16 0L14 -14M12 -4l8 8M12 4l8 -8M32 12V28H0"/><path stroke-dasharray="3 3" d="M0 28V-7"/><ellipse cx="32" rx="5" ry="12"/><text class="in" x="-16" y="32">IΔ</text>',
  ct: '<path d="M-50 0H50M-7 12V34M7 12V34"/><circle r="12"/>',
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

// الشرح مطوي تحت التعريف، فتبقى الصفحة قصيرة ويفتحه من يريده. الترتيب: أمثلة، ثم تخيّل، ثم التفاصيل.
const block = (t, h, cls = '') => h ? `<h4>${t}</h4><div${cls && ` class="${cls}"`}>${h}</div>` : '';
const p = s => s ? `<p>${rich(s)}</p>` : '';
const more = (x, i, { deep, ex } = {}) => {
  const t = x.topic && topicMeta(x.topic);
  if (!x.x) return '';
  const flow = x.flow && `<ol class="flowx">${x.flow.map(([a, b]) => `<li><b>${esc(a)}</b>${rich(b)}</li>`).join('')}</ol>`;
  const txt = `${block('في حياتك', p(x.u))}${ex || ''}${block('تخيّل', p(x.i), 'imagine')}${block('كيف يعمل', flow || p(x.how))}${block(x.flow ? 'أرقام مهمة' : 'التفاصيل', p(deep) + p(x.x) + (x.code ? `<p>حرف الترميز: <bdi>${esc(x.code)}</bdi></p>` : ''))}${block('أعطال شائعة', p(x.bad))}${t ? `<p><a href="#topic-${t.id}">الموضوع الكامل: ${esc(t.title)}</a></p>` : ''}`;
  return `<details class="more"><summary>الشرح${x.pic ? ' بالصورة' : ''}${ex ? ' والمثال' : ''}</summary><div class="body${x.pic ? ' has-pic' : ''}">${x.pic ? `<div class="pic" data-pic="${esc(x.pic)}"></div>` : ''}<div class="txt">${txt}</div></div></details>`;
};
const head = x => `<h3>${esc(x.name)} <span dir="ltr">${esc(x.en)}</span></h3>`;
const thing = (x, i) => `${head(x)}<p>${rich(x.d)}</p>${more(x, i)}`;
const CARD = {
  devices: thing, parts: thing,
  laws: (x, i) => `${head(x)}${eq(x.eq)}<p>${rich(x.g)}</p>${x.lab ? `<a href="#lab-values-${x.lab}">جرّب تأثير القيم</a>` : ''}${more(x, i, { deep: x.d, ex: `<div class="exm-host" data-ex="${i}"></div>` })}`,
  terms: (x, i) => `${head(x)}<p>${rich(x.g)}</p>${more(x, i, { deep: x.d })}`,
  symbols: (x, i) => `<div class="sheet">${symbol(x.sym)}</div>${head(x)}<p>${esc(x.d)}</p>${more(x, i)}`,
  units: (x, i) => `<b class="usym" dir="ltr">${esc(x.sym)}</b><div>${head(x)}<p>${rich(x.g)}</p>${x.m ? `<p class="hint">يُقاس بـ: ${esc(x.m)}</p>` : ''}${more(x, i, { deep: `${x.q}. ${x.d}`, ex: block('أمثلة تحويل محلولة', `<ol class="work" dir="ltr">${UNIT_EX[i].map(e => `<li>${esc(e)}</li>`).join('')}</ol>`) })}</div>`,
};

CARD.sources = x => `<h3>${esc(x.name)} <span dir="ltr">${esc(x.en)}</span></h3><p>${rich(x.d)}</p><a href="${esc(x.url)}" target="_blank" rel="noopener">افتح المصدر لدى <bdi>${esc(x.by)}</bdi></a>`;
const NOTE = { sources: 'المصادر بالإنجليزية وتحتاج اتصالًا. راجعنا عليها الأرقام والحدود الأساسية، لا كل جملة في الموقع. الحدود تختلف من بلد إلى آخر، فالمرجع عند التنفيذ هو كود بلدك ودليل المصنّع.',
  symbols: 'أحرف الترميز بأسلوب IEC 81346-2، وقد تجد الأحرف الأقدم في مخططات كثيرة.' };

export default async function (kind, target) {
  if (!kind) {
    const list = await Promise.all(LIBRARY.map(async k => ({ ...k, links: (({ items }) => k.picks.map(i => [`#library-${k.id}-${i}`, items[i].name]))(await loadLibrary(k.id)) })));
    return { title: 'المكتبة', el: make(`<div>${pageHead({ title: 'المكتبة', desc: 'مرجع سريع. افتح قسمًا، أو ابحث في كل المكتبة من أيقونة البحث أعلى الصفحة.' })}<section><div class="wrap">${directory(list)}</div></section></div>`) };
  }
  const meta = LIBRARY.find(x => x.id === kind);
  if (!meta) throw new Error('هذا القسم غير موجود في المكتبة.');
  const { items } = await loadLibrary(kind), cats = [...new Set(items.map(x => x.cat))];
  // العرض مجموعات مرقّمة من الأبسط إلى الأعقد. الرقم في الرابط يبقى موضع العنصر في الملف.
  const art = (x, i) => `<article data-i="${i}">${CARD[kind](x, i)}</article>`;
  const groups = cats.map((c, n) => `<section class="group"><h2><b class="num">${n + 1}</b>${esc(c)}</h2><div class="lib ${kind}">${items.map((x, i) => x.cat === c ? art(x, i) : '').join('')}</div></section>`).join('');
  const el = make(`<div>${pageHead({ path: [['#library', 'المكتبة']], title: meta.title, desc: meta.desc })}
    ${split(subnav('أقسام المكتبة', LIBRARY, kind), `<form class="filters" role="search"><label class="grow">بحث في هذا القسم<input type="search" placeholder="بالعربية أو الإنجليزية" autocomplete="off"></label>
    <label>التصنيف<select><option value="">الكل</option>${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select></label></form><p class="count" role="status"></p>
    ${NOTE[kind] ? `<p class="hint">${NOTE[kind]}</p>` : ''}${kind === 'units' ? '<div class="conv"></div>' : ''}${items.some(x => x.x) ? '<button class="btn quiet openall" type="button" aria-pressed="false">افتح كل الشروح</button>' : ''}${groups}`)}</div>`);
  const arts = $$('.lib article', el).sort((a, b) => a.dataset.i - b.dataset.i), all = $('.openall', el), input = $('.filters input', el), sel = $('.filters select', el);
  const paint = () => {
    const hit = matcher(input.value); let n = 0;
    items.forEach((x, i) => { const on = (!sel.value || x.cat === sel.value) && hit(`${x.name} ${x.en} ${x.d} ${x.q || ''} ${x.sym || ''} ${x.code || ''} ${x.by || ''} ${x.x || ''} ${x.g || ''}`); arts[i].hidden = !on; n += on; });
    $$('.group', el).forEach(g => { g.hidden = !$('article:not([hidden])', g); });
    if (input.value && n <= 3) arts.forEach(a => { if (!a.hidden) $('.more', a)?.setAttribute('open', ''); });
    $('.count', el).textContent = n ? `${n} من ${items.length}` : 'لا نتيجة. جرّب الاسم باللغة الأخرى.';
  };
  $('form', el).addEventListener('submit', e => e.preventDefault());
  input.addEventListener('input', paint); sel.addEventListener('change', paint); paint();
  all?.addEventListener('click', () => { const on = all.getAttribute('aria-pressed') !== 'true'; all.setAttribute('aria-pressed', on); all.textContent = on ? 'أغلق كل الشروح' : 'افتح كل الشروح'; $$('.more', el).forEach(d => { d.open = on; }); });
  if (kind === 'units') $('.conv', el).append(converter());
  mountLive(el);
  const mark = target != null && arts[target];
  if (mark) { mark.dataset.target = ''; mark.tabIndex = -1; $('.more', mark)?.setAttribute('open', ''); }
  return { el, title: meta.title, after: () => { if (mark) { mark.scrollIntoView({ block: 'center' }); mark.focus({ preventScroll: true }); } } };
}

/** محوّل الوحدات: كمية، ومن، وإلى، وسطر يبين الحساب. */
function converter() {
  const el = make(`<form class="filters"><label>الكمية<select data-k="q">${KINDS.map((k, i) => `<option value="${i}"${i === 1 ? ' selected' : ''}>${k[0]}</option>`).join('')}</select></label><label>القيمة<input id="cv" type="text" inputmode="decimal" dir="ltr"></label><label>من<select data-k="a"></select></label><label>إلى<select data-k="b"></select></label><output dir="ltr"></output></form>`);
  const [q, a, b] = ['q', 'a', 'b'].map(k => $(`[data-k=${k}]`, el)), inp = $('input', el), out = $('output', el), num = x => String(+x.toPrecision(7));
  const fill = () => { const [, u, x, f, t] = KINDS[q.value], o = d => u.map(([n], i) => `<option value="${i}"${n === d ? ' selected' : ''}>${esc(n)}</option>`).join(''); inp.value = x; a.innerHTML = o(f); b.innerHTML = o(t); };
  const run = () => {
    const v = parseFloat(inp.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g, '.').replace('−', '-')), u = KINDS[q.value][1], A = u[a.value], B = u[b.value];
    if (!isFinite(v)) { out.textContent = 'اكتب رقمًا'; return; }
    const name = x => x[0] === 'بلا بادئة' ? '' : x[0], k = A[1] / B[1];
    const how = A[2] != null ? { '°C°F': `${v} × 1.8 + 32`, '°F°C': `(${v} − 32) ÷ 1.8`, '°CK': `${v} + 273.15`, 'K°C': `${v} − 273.15` }[A[0] + B[0]] : k >= 1 || Math.abs(1 / k - Math.round(1 / k)) > 1e-6 ? `${v} × ${num(k)}` : `${v} ÷ ${num(1 / k)}`;
    out.innerHTML = `<b>= ${esc(num(convert(v, A, B)))} <bdi>${esc(name(B))}</bdi></b>${how ? `<div class="calc" dir="rtl">الحساب: <bdi dir="ltr">${esc(how)}</bdi></div>` : ''}`;
  };
  fill(); q.addEventListener('input', fill);
  el.addEventListener('input', run); el.addEventListener('change', run); el.addEventListener('submit', e => e.preventDefault()); run();
  return el;
}
