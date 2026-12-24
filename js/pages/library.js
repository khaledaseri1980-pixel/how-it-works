import { PLATE_OF } from '../tools/plates.js';
import { $, $$, eq, esc, icon, make, rich } from '../ui.js';
import { storyHtml } from '../gloss.js';
import { forgiving, loadExplain, loadLibrary, loadNames, norm, topicMeta } from '../content.js';
import { LIBRARY } from '../nav.js';
import { glyph, symbol } from './glyph.js';
import { UNIT_EX } from '../lab/examples.js';
import { converter } from '../tools/convert.js';
import { mountLive } from './pic.js';
import { directory, folds, keepOpen, pageHead, split, subnav } from './parts.js';

// الشرح مطوي تحت التعريف، فتبقى الصفحة قصيرة ويفتحه من يريده. الترتيب: أمثلة، ثم تخيّل، ثم التفاصيل.
const BX = { 'في حياتك': ['ex', 'home'], 'تخيّل': ['img', 'start'], 'أعطال شائعة': ['bad', 'warn'] };
const block = (t, h, cls = '') => { const b = BX[t], s = h && `<h4>${b ? icon(b[1]) : ''}${t}</h4><div${cls && ` class="${cls}"`}>${h}</div>`; return h ? b ? `<div class="bx ${b[0]}">${s}</div>` : s : ''; };
/** صورة ثابتة صغيرة بجانب الاسم، تُرسم حين تقترب من الشاشة. */
const thumb = x => { const v = /^[mv]:/.test(x.pic || '') ? x.pic : topicMeta(x.topic)?.visual ? 'v:' + topicMeta(x.topic).visual : ''; return v ? `<span class="thumb sheet" data-still="${esc(v)}" aria-hidden="true"></span>` : ''; };
const p = s => s ? `<p>${rich(s)}</p>` : '';
let zero;   // الشرح من الصفر، يُحمَّل مع الصفحة
const more = (x, i, { deep, ex, story } = {}) => {
  const t = x.topic && topicMeta(x.topic);
  if (!x.x) return '';
  const flow = x.flow && `<ol class="flowx">${x.flow.map(([a, b]) => `<li><b>${esc(a)}</b>${rich(b)}</li>`).join('')}</ol>`;
  const txt = `${story ? block('من الصفر', storyHtml(story)) : ''}${block('في حياتك', p(x.u))}${ex || ''}${block('تخيّل', p(x.i), 'imagine')}${story && flow ? `<details class="dq"><summary><b>كيف يعمل بتفصيل تقني</b></summary>${flow}</details>` : block('كيف يعمل', flow || p(x.how))}${block(x.flow ? 'أرقام مهمة' : 'التفاصيل', p(deep) + p(x.x) + (x.code ? `<p>حرف الترميز: <bdi>${esc(x.code)}</bdi></p>` : ''))}${block('أعطال شائعة', p(x.bad))}${x.deep ? `<details class="dq"><summary><b>${esc(x.deep.q)}</b></summary><ol class="why">${x.deep.a.map(l => `<li><span>${rich(l)}</span></li>`).join('')}</ol></details>` : ''}${t ? `<p><a href="#topic-${t.id}">الموضوع الكامل: ${esc(t.title)}</a></p>` : ''}`;
  return `<details class="more"><summary>الشرح${x.pic ? ' بالصورة' : ''}${ex ? ' والمثال' : ''}</summary><div class="body${x.pic ? ' has-pic' : ''}">${x.pic ? `<div class="pic" data-pic="${esc(x.pic)}"></div>` : ''}<div class="txt">${txt}</div></div></details>`;
};
/** وظيفته واستخدامه، ظاهران بلا ضغط تحت التعريف. */
const duty = x => x.use ? `<dl class="duty">${x.job ? `<div><dt>الوظيفة</dt><dd>${rich(x.job)}</dd></div>` : ''}<div><dt>الاستخدام</dt><dd>${rich(x.use)}</dd></div></dl>` : '';
const head = x => `<h3>${esc(x.name)} <span dir="ltr">${esc(x.en)}</span></h3>`;
const acts = l => l.length ? `<div class="acts">${l.map(([h, ic, t]) => `<a class="btn quiet" href="${h}">${icon(ic)}${t}</a>`).join('')}</div>` : '';
const thing = kind => (x, i) => `<div class="gcard"><span class="gic">${glyph(kind, i)}</span><div>${head(x)}<p>${rich(x.d)}</p>${duty(x)}${acts([x.m3 && ['#lab-3d-' + x.m3, '3d', 'فكّكه 3D'], kind === 'devices' && ['#fix-' + i, 'fix', 'فيه مشكلة؟'], kind === 'devices' && PLATE_OF[i] && ['#plate-' + PLATE_OF[i], 'plate', 'لوحة بياناته']].filter(Boolean))}</div></div>${more(x, i, { story: kind === 'devices' ? zero.models[x.m3] : { steps: zero.parts[i] } })}`;
const CARD = {
  devices: thing('devices'), parts: thing('parts'),
  laws: (x, i) => `${thumb(x)}${head(x)}${eq(x.eq)}<p>${rich(x.g)}</p><div class="row"><a class="btn quiet" href="#calc-${i}">احسب به</a>${x.lab ? `<a class="btn quiet" href="#lab-values-${x.lab}">تأثير القيم</a>` : ''}</div>${more(x, i, { story: { steps: zero.laws[i] }, deep: x.d, ex: `<div class="exm-host" data-ex="${i}"></div>` })}`,
  terms: (x, i) => `${thumb(x)}${head(x)}<p>${rich(x.g)}</p>${more(x, i, { story: { steps: zero.terms[i] }, deep: x.d })}`,
  symbols: (x, i) => `<div class="sheet">${symbol(x.sym)}</div>${head(x)}<p>${esc(x.d)}</p>${duty(x)}${more(x, i, { story: { steps: zero.symbols[i] } })}`,
  units: (x, i) => `<b class="usym" dir="ltr">${esc(x.sym)}</b><div>${head(x)}<p>${rich(x.g)}</p>${x.m ? `<p class="hint">يُقاس بـ: ${esc(x.m)}</p>` : ''}${more(x, i, { story: { steps: zero.units[i] }, deep: `${x.q}. ${x.d}`, ex: block('أمثلة تحويل محلولة', `<ol class="work" dir="ltr">${UNIT_EX[i].map(e => `<li>${esc(e)}</li>`).join('')}</ol>`) })}</div>`,
};

CARD.sources = x => `<h3>${esc(x.name)} <span dir="ltr">${esc(x.en)}</span></h3><p>${rich(x.d)}</p><p class="hint">أُضيف في <bdi>${esc(x.on)}</bdi></p><a href="${esc(x.url)}" target="_blank" rel="noopener">افتح المصدر لدى <bdi>${esc(x.by)}</bdi></a>`;
const NOTE = { sources: 'المصادر بالإنجليزية وتحتاج اتصالًا. راجعنا عليها الأرقام والحدود الأساسية، لا كل جملة في الموقع. الحدود تختلف من بلد إلى آخر، فالمرجع عند التنفيذ هو اشتراطات بلدك ودليل المصنّع.',
  symbols: 'أحرف الترميز بأسلوب IEC 81346-2، وقد تجد الأحرف الأقدم في مخططات كثيرة.' };

export default async function (kind, target) {
  if (!kind) {
    const names = await loadNames(), list = LIBRARY.map(k => ({ ...k, links: k.picks.map(i => [`#library-${k.id}-${i}`, names[k.id][i][0]]) }));
    return { title: 'المكتبة', el: make(`<div>${pageHead({ title: 'المكتبة', desc: 'مرجع سريع. افتح قسمًا، أو ابحث في كل المكتبة من أيقونة البحث أعلى الصفحة.' })}<section><div class="wrap">${directory(list)}</div></section></div>`) };
  }
  const meta = LIBRARY.find(x => x.id === kind);
  if (!meta) throw new Error('هذا القسم غير موجود في المكتبة.');
  const [extra, { items }] = await Promise.all([loadExplain(kind), loadLibrary(kind)]); zero = extra;
  const cats = [...new Set(items.map(x => x.cat))];
  // العرض مجموعات مطوية مرقّمة من الأبسط إلى الأعقد، والبحث يفتح ما فيه نتيجة. الرقم في الرابط يبقى موضع العنصر في الملف.
  const art = (x, i) => `<article data-i="${i}">${CARD[kind](x, i)}</article>`;
  const groups = folds(cats.map(c => { const l = items.filter(x => x.cat === c); return [c, l.slice(0, 3).map(x => x.name).join('، ') + (l.length > 3 ? '…' : ''), l.length, `<div class="lib ${kind}">${items.map((x, i) => x.cat === c ? art(x, i) : '').join('')}</div>`]; }));
  const order = kind === 'laws' ? cats.flatMap(c => items.flatMap((x, i) => x.cat === c ? [i] : [])) : [];
  const first = x => norm(x.name.replace(/^ال/, ''))[0], abc = kind === 'terms' ? [...new Set(items.map(first))].filter(c => /[ء-ي]/.test(c)).sort((a, b) => a.localeCompare(b, 'ar')) : [];
  const el = make(`<div>${pageHead({ path: [['#library', 'المكتبة']], title: meta.title, desc: meta.desc })}
    ${split(subnav('أقسام المكتبة', LIBRARY, kind), `<form class="filters" role="search"><label class="grow">بحث في هذا القسم<input type="search" placeholder="بالعربية أو الإنجليزية" autocomplete="off"></label></form>${abc.length ? `<div class="abc" role="group" aria-label="بأول حرف">${abc.map(c => `<button type="button" aria-pressed="false">${c}</button>`).join('')}</div>` : ''}<p class="count" role="status"></p>
    ${NOTE[kind] ? `<p class="hint">${NOTE[kind]}</p>` : ''}${kind === 'units' ? '<div class="conv"></div>' : ''}${items.some(x => x.x) ? '<button class="btn quiet openall" type="button" aria-pressed="false">افتح كل الشروح</button>' : ''}${groups}`)}</div>`);
  const arts = $$('.lib article', el).sort((a, b) => a.dataset.i - b.dataset.i), all = $('.openall', el), input = $('.filters input', el), grps = $$('.grp', el), was = keepOpen(el, 'library-' + kind);
  order.forEach((i, n) => {
    const to = (j, t) => j == null ? '<span></span>' : `<a href="#library-laws-${j}">${t}: ${esc(items[j].name)}</a>`;
    $('.more .txt', arts[i])?.append(make(`<nav class="lawnav" aria-label="بين القوانين"><p class="where"><progress max="${order.length}" value="${n + 1}"></progress><span>القانون ${n + 1} من ${order.length}</span></p>${to(order[n - 1], 'السابق')}${to(order[n + 1], 'التالي')}</nav>`));
  });
  let letter = '', wide = false;
  const paint = () => {
    const text = x => `${x.name} ${x.en} ${x.d} ${x.q || ''} ${x.sym || ''} ${x.code || ''} ${x.by || ''} ${x.x || ''} ${x.g || ''}`, hit = forgiving(input.value, items.map(text)); let n = 0;
    items.forEach((x, i) => { const on = (!letter || first(x) === letter) && hit(text(x)); arts[i].hidden = !on; n += on; });
    const asked = letter || !hit.empty;
    grps.forEach(g => { const m = $$('article:not([hidden])', g).length; g.hidden = !m; $('.cnt', g).textContent = m; g.open = !!asked || wide || was(g); });
    if (input.value && n <= 3) arts.forEach(a => { if (!a.hidden) $('.more', a)?.setAttribute('open', ''); });
    $('.count', el).textContent = n ? `${n} من ${items.length}${hit.fixed ? `، نتائج «${hit.fixed}»` : ''}` : 'لا نتيجة. جرّب الاسم باللغة الأخرى.';
  };
  $('form', el).addEventListener('submit', e => e.preventDefault());
  input.addEventListener('input', paint); paint();
  $('.abc', el)?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; letter = b.textContent === letter ? '' : b.textContent; $$('.abc button', el).forEach(x => x.setAttribute('aria-pressed', x.textContent === letter)); paint(); });
  all?.addEventListener('click', () => { const on = all.getAttribute('aria-pressed') !== 'true'; all.setAttribute('aria-pressed', on); all.textContent = on ? 'أغلق كل الشروح' : 'افتح كل الشروح'; $$('.more', el).forEach(d => { d.open = on; }); wide = on; paint(); });
  if (kind === 'units') $('.conv', el).append(converter());
  mountLive(el);
  const mark = target != null && arts[target];
  if (mark) { mark.closest('.grp').open = true; mark.dataset.target = ''; mark.tabIndex = -1; $('.more', mark)?.setAttribute('open', ''); }
  return { el, title: meta.title, after: () => { if (mark) { mark.scrollIntoView({ block: mark.offsetHeight > innerHeight * 0.7 ? 'start' : 'center' }); mark.focus({ preventScroll: true }); } } };
}
