// أجزاء مشتركة بين الصفحات: بطاقة الموضوع، البحث، زر المفضلة.
import { $, $$, esc, icon, make } from '../ui.js';
import { forgiving, path, search, topicMeta } from '../content.js';
import { alarm } from '../tools/urgent.js';
import { store } from '../store.js';
import { countSearch } from '../count.js';
import { visual } from '../visuals/index.js';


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
export function topicCard(t, sub) {
  const el = make(`<article class="card"><a href="#topic-${t.id}"><div class="art sheet"></div><h3${sub ? '' : ' aria-level="2"'}>${esc(t.title)}</h3><p>${esc(t.desc)}</p>
    <small data-cat="${t.section.id}">${icon(t.section.id)}${esc(t.section.title)}<span class="ml">، ${t.mins} دقيقة، ${esc(t.level)}</span></small></a></article>`);
  el.append(favButton(t.id));
  visual(t.visual, { isStatic: true }).then(v => { v.el.setAttribute('aria-hidden', 'true'); $('.art', el).append(v.el); });
  return el;
}

/** مسار التصفح، أسفل شريط التنقل مباشرة. */
export const crumbs = (path, title) => `<div class="crumb"><div class="wrap"><nav aria-label="مسار التصفح"><ol><li><a href="#home">الرئيسية</a></li>${path.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}<li aria-current="page">${esc(title)}</li></ol></nav><button class="fsize" type="button" title="تكبير النص"><span class="aa" aria-hidden="true">أ<b>أ</b></span><span aria-live="polite">الخط</span></button><button class="printb" type="button" aria-label="طباعة" title="طباعة">${icon('print')}</button><button class="share" type="button">${icon('share')}<span>مشاركة</span></button></div></div>`;

/** رأس صفحة موحّد مع مسار التصفح. path: [[رابط، عنوان]…] */
export function pageHead({ path = [], title, desc = '', extra = '' }) {
  return `<header class="phead">${crumbs(path, title)}<div class="wrap"><h1>${esc(title)}</h1>${desc ? `<p>${esc(desc)}</p>` : ''}${extra}</div></header>`;
}

/** فهرس بأعمدة: عنوان ووصف وروابط مباشرة إلى ما بداخله. links: [[رابط، عنوان]…] */
export const directory = list => `<div class="dir">${list.map(x => `<div><h3 aria-level="2">${icon(x.id)}<a href="${x.href}">${esc(x.title)}</a></h3><p>${esc(x.desc)}</p>${x.links?.length ? `<ul>${x.links.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>` : ''}${x.note ? `<small>${esc(x.note)}</small>` : ''}</div>`).join('')}</div>`;

/** روابط بين صفحات متجاورة: سطر روابط على الشاشات الواسعة، وقائمة تنطوي خلف زر على الضيقة. */
export const subnav = (label, list, current, drop) => `<nav class="subnav${drop ? ' drop' : ''}" aria-label="${esc(label)}"><button class="fold" type="button" aria-expanded="false"><span>${esc(label)}</span><b>${esc(list.find(x => x.id === current)?.title || '')}</b></button><ul>${list.map(x => `<li><a href="${x.href}"${x.id === current ? ' aria-current="page"' : ''}>${esc(x.title)}</a></li>`).join('')}</ul></nav>`;

/** تبويبات صفحة، أولها «الكل»: كل الأقسام في صفحة واحدة. */
export const tabNav = (label, base, tabs, cur) => `<nav class="tabs3" aria-label="${esc(label)}">${[['all', 'الكل'], ...tabs].map(([k, t]) => `<a href="#${base}${k && '-' + k}"${k === cur ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
/** محتوى التبويب المختار، أو كل التبويبات تحت عناوينها. */
export const tabBody = (tabs, cur) => cur !== 'all' ? [tabs[cur][1]()] : Object.values(tabs).flatMap(([t, f]) => [make(`<h2 class="tabh">${t}</h2>`), f()]);

/** صفحة بقائمة جانبية ثابتة ومحتوى. */
export const split = (nav, body) => `<section><div class="wrap split">${nav}<div class="body">${body}</div></div></section>`;

/** بحث وتصفية فوق بطاقات المواضيع. ready المنشور، وsoon ما هو قيد الإعداد. */
export function topicBrowser(ready, soon, { groups } = {}) {
  const f = { q: '', level: '', group: '', sort: '' };
  const pick = (k, label, opts) => `<label>${label}<select data-k="${k}"><option value="">الكل</option>${opts.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></label>`;
  const el = make(`<div class="browser"><form class="filters" role="search"><label class="grow">تصفية بالاسم<input type="search" placeholder="اكتب جزءًا من اسم الموضوع" autocomplete="off"></label>
    ${groups ? pick('group', 'التصنيف', groups.map(g => [g.id, g.title])) : ''}${pick('level', 'المستوى', [...new Set(ready.map(t => t.level))].map(l => [l, l]))}<label>الترتيب<select data-k="sort"><option value="">من الأبسط</option><option value="short">الأقصر قراءة</option><option value="new">الأحدث</option><option value="unseen">لم أفتحها</option></select></label></form>
    <p class="count" role="status"></p><div class="cards"></div><div class="soonbox"><h2 class="sub">قيد الإعداد</h2><ul class="soonlist"></ul></div></div>`);
  const cards = new Map(ready.map(t => [t, topicCard(t)]));
  const paint = () => {
    const text = t => `${t.title} ${t.en || ''} ${t.kw || ''} ${t.desc || ''}`, hit = forgiving(f.q, [...ready, ...soon].map(text));
    const inGroup = t => !f.group || t.section.id === f.group || t.also?.includes(f.group);
    const a = ready.filter(t => hit(text(t)) && inGroup(t) && (!f.level || t.level === f.level) && (f.sort !== 'unseen' || !store.seen(t.id)));
    if (f.sort === 'short') a.sort((x, y) => x.mins - y.mins); if (f.sort === 'new') a.sort((x, y) => y.added.localeCompare(x.added));
    const b = f.level ? [] : soon.filter(t => hit(text(t)) && inGroup(t));
    $('.cards', el).replaceChildren(...a.map(t => cards.get(t)));
    $('.count', el).textContent = a.length ? `${a.length === 1 ? 'موضوع واحد' : a.length === 2 ? 'موضوعان' : a.length <= 10 ? a.length + ' مواضيع' : a.length + ' موضوعًا'}` : f.sort === 'unseen' && !f.q && !f.level && !f.group ? 'فتحت كل المواضيع.' : 'لا موضوع منشور يطابق التصفية. وسّع الاختيار أو امسح الاسم.';
    $('.soonbox', el).hidden = !b.length;
    $('.soonlist', el).innerHTML = b.map(t => `<li>${esc(t.title)} <small dir="ltr">${esc(t.en)}</small></li>`).join('');
  };
  $('form', el).addEventListener('submit', e => e.preventDefault());
  $('input', el).addEventListener('input', e => { f.q = e.target.value; paint(); });
  $$('select', el).forEach(s => s.addEventListener('change', () => { f[s.dataset.k] = s.value; paint(); }));
  paint();
  return el;
}

/** مجموعات مطوية: الرأس يعرض الاسم والعدد وأمثلة. [[اسم، وصف، عدد، محتوى]…] */
export const folds = list => list.map(([t, d, n, body], i) => `<details class="pstage grp" data-k="${i}"><summary><b class="num">${i + 1}</b><span><b role="heading" aria-level="2">${esc(t)}</b><small>${esc(d)}</small></span><i class="cnt">${n}</i></summary><div class="gbody">${body}</div></details>`).join('');
const opened = {};
/** يتذكر ما فتحه الزائر أثناء الجلسة، فيجده مفتوحًا حين يرجع إلى الصفحة. */
export function keepOpen(el, key) {
  const set = opened[key] ||= new Set();
  el.addEventListener('click', e => { const d = e.target.closest('summary')?.parentElement; if (d?.matches('.grp')) set[d.open ? 'delete' : 'add'](d.dataset.k); });
  return d => set.has(d.dataset.k);
}
/** شبكة أزرار متساوية: أيقونة واسم. */
export const iconGrid = list => `<div class="ggrid" style="--c:${list.length > 9 ? 6 : list.length}">${list.map(x => `<a href="${x.href}" title="${esc(x.desc)}"><span class="gic">${icon(x.id)}</span><b>${esc(x.title)}</b></a>`).join('')}</div>`;

/** مراحل التعلّم مرقّمة، ومع كل مرحلة مواضيعها. */
export const stages = () => `<ol class="stages">${path.map((p, i) => `<li><b class="num">${i + 1}</b><div><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p><ul>${p.topics.map(id => `<li><a href="#topic-${id}"${store.seen(id) ? ' data-seen' : ''}>${esc(topicMeta(id).title)}</a></li>`).join('')}</ul></div></li>`).join('')}</ol>`;

export function topicRow(t, note) {
  return `<li><a href="#topic-${t.id}"><b>${esc(t.title)}</b><small>${esc(note)}</small></a></li>`;
}

const Speech = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
/** زر الميكروفون، ويظهر حيث يدعمه المتصفح فقط. المتصفح هو من يحول الصوت إلى كتابة. */
function voice(el, input) {
  if (!Speech) return;
  const b = make(`<button type="button" class="mic" aria-label="ابحث بصوتك" aria-pressed="false">${icon('mic')}</button>`), say = $('.vsay', el);
  let on = null;
  const tell = t => { say.textContent = t; say.hidden = !t; };
  b.addEventListener('click', () => {
    if (on) return on.stop();
    on = new Speech(); on.lang = 'ar-SA'; on.interimResults = true;
    let bad = '';
    on.onresult = e => { input.value = [...e.results].map(r => r[0].transcript).join('').replace(/[.،؟!]+$/, ''); input.dispatchEvent(new Event('input', { bubbles: true })); };
    on.onerror = e => { bad = { 'not-allowed': 'اسمح للموقع باستعمال الميكروفون من إعدادات المتصفح.', 'no-speech': 'لم نسمع شيئًا. اضغط وحاول مرة أخرى.', network: 'البحث بالصوت يحتاج اتصالًا بالإنترنت.', aborted: '' }[e.error] ?? 'تعذّر البحث بالصوت الآن. اكتب كلمتك.'; };
    on.onend = () => { on = null; b.setAttribute('aria-pressed', 'false'); tell(bad); if (!bad) input.focus(); };
    try { on.start(); b.setAttribute('aria-pressed', 'true'); tell('تكلّم الآن… متصفحك يحوّل صوتك إلى كتابة، وقد يرسله إلى شركته.'); } catch { on = null; tell('تعذّر البحث بالصوت الآن. اكتب كلمتك.'); }
  });
  $('label', el).append(b);
}

export function searchBox() {
  const el = make(`<form class="search" role="search"><label><span class="vh">ابحث عن جهاز أو قانون أو مصطلح</span>${icon('search')}<input type="search" placeholder="ابحث عن جهاز أو قانون أو مصطلح" autocomplete="off"></label><p class="vsay" role="status" hidden></p><ul class="results" hidden></ul></form>`);
  const input = $('input', el), list = $('ul', el);
  const row = t => `<li><a href="${t.href}"${t.soon ? ' class="soon"' : ''}><b>${esc(t.title)}</b><small>${esc(t.where)}</small></a></li>`;
  const show = (q, all, fx) => {
    const found = [...fx, ...all].slice(0, 8), note = found.length && all.fixed && !fx.length ? `<li class="fixed">هل تقصد «${esc(all.fixed)}»؟</li>` : '', warn = alarm(q);
    list.hidden = !q;
    list.innerHTML = (warn ? `<li class="fixed"><p class="stopnow">${icon('warn')}<b>${esc(warn)}</b></p></li>` : '') + note + (found.map(row).join('')
      || `<li class="none">لا نتائج لـ«${esc(q)}». جرّب كلمة أعمّ، أو افتح:</li>` + [['#explore', 'كل الشروح'], ['#fix', 'فيه مشكلة؟'], ['#library-terms', 'قاموس المصطلحات'], ['#faq', 'أسئلة شائعة']].map(([h, t]) => `<li><a href="${h}"><b>${t}</b></a></li>`).join(''));
  };
  input.addEventListener('input', () => {
    const q = input.value.trim(), all = search(q); clearTimeout(input.t); if (q) input.t = setTimeout(() => countSearch(q, all.length), 2500);
    show(q, all, []);
    // من يصف عطلًا تتقدم له الأعراض على المواضيع
    if (q) import('../tools/ask.js').then(m => m.faults(q)).then(fx => { if (fx.length && input.value.trim() === q) show(q, all, fx); }).catch(() => {});
  });
  voice(el, input);
  el.addEventListener('submit', e => { e.preventDefault(); const a = $('a', list); if (a) location.hash = a.getAttribute('href'); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && input.value) { e.stopPropagation(); input.value = ''; list.hidden = true; } });
  el.addEventListener('focusout', e => { if (!el.contains(e.relatedTarget)) setTimeout(() => { list.hidden = true; }, 150); });
  el.addEventListener('focusin', () => { list.hidden = !input.value.trim(); });
  return el;
}
