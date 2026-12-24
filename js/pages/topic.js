import { $, $$, eq, esc, icon, make, onLeave, rich } from '../ui.js';
import { storyHtml } from '../gloss.js';
import { loadTopic, stageOf, topicMeta, topics } from '../content.js';
import { store } from '../store.js';
import { visual, visualPanel } from '../visuals/index.js';
import { circuitPanel } from '../engine/view.js';
import { OLD, narrow, tabbed } from './topic-tabs.js';
import { colorTable } from './colors.js';
import { applyBox, paper, showButton } from './apply.js';
import { rateBox } from './rate.js';
import { mountLive } from './pic.js';
import { crumbs, favButton, topicCard } from './parts.js';

export default async function (id) {
  const t = topicMeta(id);
  if (!t) throw new Error('هذا الموضوع غير متاح بعد.');
  const [{ d, circuits: lib, solid, refs, solved, zero, plain = t.desc, task }, v] = await Promise.all([loadTopic(id), visual(t.visual)]);
  store.visit(id);
  const at = topics.indexOf(topics.find(x => x.id === id)), st = stageOf(id);
  const nx = topics[at + 1], pv = topics[at - 1], [ic, href, name, note] = nx ? ['start', '#topic-' + nx.id, nx.title, `المرحلة ${stageOf(nx.id).n}: ${stageOf(nx.id).t}`] : ['3d', '#lab-3d', 'فكّك جهازًا', 'أنهيت المسار، جرّب المجسمات'];
  const after = make(`<section class="after"><div class="wrap"><h2>إلى أين بعد هذا؟</h2><a class="cont" href="${href}">${icon(ic)}<span><b>${esc(name)}</b><small>${esc(note)}</small></span>${icon('go')}</a><p class="where"><progress max="${topics.length}" value="${at + 1}"></progress><span>الموضوع ${at + 1} من ${topics.length}</span></p>${pv ? `<a class="back" href="#topic-${pv.id}">السابق: ${esc(pv.title)}</a>` : ''}</div></section>`);
  const related = [...(t.related || []).map(topicMeta).filter(Boolean), ...topics.filter(x => x.section === t.section && x.id !== id && !t.related?.includes(x.id))].slice(0, 3);
  // ترتيب القراءة: ما هو، ثم رؤيته يعمل، ثم السبب، ثم التفاصيل، ثم الخلاصة
  const toc = [['what', 'ما هو؟'], ['see', 'شاهده يعمل'], ['principle', 'كيف يعمل؟'], ['parts', 'الأجزاء ووظائفها'], d.circuits?.length && ['circuit', 'المخطط الكهربائي'], id === 'resistors' && ['colors', 'جدول الألوان'], ['equations', 'المعادلات'],
    ['faults', 'الأعطال والسلامة'], ['summary', 'الخلاصة والتجربة']].filter(Boolean), no = k => `<i class="no">${toc.findIndex(x => x[0] === k) + 1}</i>`;
  const img = d.deep.find(x => /^تخي/.test(x.q)), deeper = d.deep.filter(x => x !== img), say = a => Array.isArray(a) ? `<ol class="why">${a.map(l => `<li><span>${rich(l)}</span></li>`).join('')}</ol>` : `<p>${rich(a)}</p>`;
  const el = make(`<article class="topic">
    <header class="phead">${crumbs([['#explore', 'استكشف'], ['#section-' + t.section.id, t.section.title]], t.title)}<div class="wrap">
      <div class="thead"><h1>${esc(t.title)}</h1><span class="en" dir="ltr">${esc(t.en)}</span></div><p>${esc(plain)}</p><dl class="facts"><div><dt>المدة</dt><dd>${t.mins} دقيقة</dd></div><div><dt>المستوى</dt><dd>${esc(t.level)}</dd></div><div><dt>المرحلة ${st.n}</dt><dd>${esc(st.t)}</dd></div></dl></div></header>
    <div class="wrap doc"><nav class="toc" aria-label="محتويات الصفحة"><button class="fold" type="button" aria-expanded="false"><span>محتويات الصفحة</span><b></b></button><h2>محتويات الصفحة</h2><ol>${toc.map(([k, n], i) => `<li><button type="button" data-to="${k}"><i class="no">${i + 1}</i>${n}</button></li>`).join('')}</ol></nav><div class="flow">
    <section data-sec="what"><h2>${no('what')}ما هو؟</h2><div class="bx def"><h3>${icon('library')}التعريف</h3><p>${rich(d.definition)}</p></div>
      <h3 class="sub">أين تجده؟</h3><dl class="uses tight">${d.uses.map(u => `<div><dt>${esc(u.t)}</dt><dd>${rich(u.d)}</dd></div>`).join('')}</dl>
      ${img ? `<div class="bx img"><h3>${esc(img.q)}</h3>${say(img.a)}</div>` : ''}</section>
    <section class="bench"><div class="stick"><p class="tryit"><b>جرّب:</b> ${rich(d.intro)}</p></div><div class="side">
      <div data-sec="see"><h2>${no('see')}شاهده يعمل</h2><h3 class="sub">ماذا يحدث بالترتيب؟</h3>${storyHtml(zero)}</div>
      <div data-sec="principle"><h2>${no('principle')}كيف يعمل؟</h2><p>${rich(d.principle)}</p>${deeper.length ? `<div class="deep"><h3>أسئلة تتعمق أكثر</h3><div class="qa">${deeper.map(x => `<details><summary><b>${esc(x.q)}</b></summary>${say(x.a)}</details>`).join('')}</div></div>` : ''}</div>
      <div data-sec="parts"><h2>${no('parts')}الأجزاء ووظائفها</h2><p class="hint">اضغط أي جزء ليظهر في الرسم ويُفتح شرحه.</p>
      <ul class="partlist">${d.parts.map(p => `<li><button type="button" data-k="${esc(p.key)}" aria-pressed="false"><b>${esc(p.name)} <span dir="ltr">${esc(p.en)}</span></b><span>${rich(p.fn)}</span><span class="px">${rich(p.x)}</span></button></li>`).join('')}</ul>
      ${id === 'motor-starters' || id === 'three-phase' ? `<p><a class="btn quiet" href="#star-delta">${icon('star-delta')}توصيل ستار ودلتا في علبة المحرك</a></p>` : ''}${solid.length ? `<div class="to3d"><h3>فكّكه بالأبعاد الثلاثة</h3><div class="row">${solid.map(x => `<a class="btn quiet" href="#lab-3d-${x.id}">${icon('3d')}${esc(x.title)}</a>`).join('')}</div></div>` : ''}</div></div></section>
    ${d.circuits?.length ? `<section data-sec="circuit"><h2>${no('circuit')}المخطط الكهربائي</h2><p class="lead">${rich(d.circuitNote || 'المفاتيح تعمل، والقيم محسوبة لحظيًا من قوانين الدائرة.')} <span class="virtual">محاكاة تعليمية، وليست مخططًا للتنفيذ.</span></p><div class="circs"></div></section>` : ''}
    <section data-sec="equations"><h2>${no('equations')}المعادلات</h2><div class="eqs">${d.equations.map(e => `<div><h3>${esc(e.name)}</h3>${eq(e.eq)}<p>${rich(e.note)}</p></div>`).join('')}</div>${solved.map(([x, i]) => `<details class="more bx ex"><summary>مثال محلول: ${esc(x)}</summary><div class="exm-host" data-ex="${i}"></div></details>`).join('')}</section>
    <section data-sec="faults"><h2>${no('faults')}الأعطال والسلامة</h2><p class="hint">اضغط العَرَض لتعرف كيف تتأكد منه.</p><div class="qa flt">${d.faults.map(f => `<details><summary><span><b>${esc(f.sign)}</b><small>${rich(f.cause)}</small></span></summary><p>${icon('check')}<span>${rich(f.check)}</span></p></details>`).join('')}</div>
      <aside class="safety slim">${icon('warn')}<div><h3>السلامة</h3><p>${rich(d.safety)}</p></div></aside></section>
    <section data-sec="summary"><h2>${no('summary')}الخلاصة والتجربة</h2><ul class="sum">${d.summary.map(s => `<li>${rich(s)}</li>`).join('')}</ul>
      ${refs.length ? `<details class="refs"><summary>المراجع (${refs.length})</summary><ul>${refs.map(r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a> <bdi>${esc(r.by)}</bdi><small>${esc(r.d)}</small></li>`).join('')}</ul></details>` : ''}</section>
    ${related.length ? '<section data-sec="related"><h2>مواضيع مرتبطة</h2><div class="cards"></div></section>' : ''}</div></div></article>`);
  const top = make('<div class="topb"></div>'); top.append(favButton(id, true), showButton(el, t)); $('.thead', el).append(top);
  $('.stick', el).append(visualPanel(v, d.steps));
  if (task) $('[data-sec=summary] .sum', el).after(applyBox(task));
  el.onePage = () => paper({ t, d, v, task, plain, zero });
  const btns = $$('.partlist button', el), clear = () => btns.forEach(b => b.setAttribute('aria-pressed', false));
  btns.forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') === 'true';
    clear(); b.setAttribute('aria-pressed', !on); v.highlight(on ? null : b.dataset.k);
    if (!on && innerWidth < 1000) $('.stick', el).scrollIntoView({ block: 'start', behavior: 'smooth' });
  }));
  $('.steps', el).addEventListener('click', clear);
  if (id === 'resistors') $('[data-sec=equations]', el).before(colorTable(no('colors')));
  mountLive(el);
  $('.circs', el)?.append(...d.circuits.map(c => circuitPanel(lib[c])));
  after.classList.add('afterx'); $('.wrap', after).append(make(`<p class="alsox"><a href="#web-${id}">خريطة هذا الموضوع</a><a href="r/${id}/">نسخة خفيفة</a></p>`), rateBox(t)); el.append(after);
  // تدوير الجهاز أو تغيير عرض النافذة ينقل الصفحة بين الترتيبين
  const turn = () => { narrow.removeEventListener('change', turn); if (el.isConnected) dispatchEvent(new HashChangeEvent('hashchange')); };
  narrow.addEventListener('change', turn); onLeave(() => narrow.removeEventListener('change', turn));
  // رابط القسم المفتوح يظهر في العنوان، فتشاركه أو تعود إليه
  const onSec = (k, link) => { store.setAt(k); if (link) try { history.replaceState(history.state, '', `#topic-${id}~${k}`); } catch { /* إطار مقيّد */ } };
  if (narrow.matches) { const open = tabbed(el, related, k => onSec(k, true), toc, after); return { el, title: t.title, after: open }; }
  $('[data-sec=related] .cards', el)?.append(...related.map(topicCard));
  return { el, title: t.title, after: sec => spy(el, sec, onSec) };
}

/** محتويات الصفحة: انتقال بالضغط، وإبراز الجزء المقروء الآن. */
function spy(el, sec, onSec) {
  const links = $$('.toc ol button', el), now = $('.toc .fold b', el), secs = links.map(b => $(`[data-sec="${b.dataset.to}"]`, el));
  let hold = 0;
  const mark = i => { links.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); now.textContent = links[i].textContent; };
  links.forEach((b, i) => b.addEventListener('click', () => { hold = performance.now() + 900; mark(i); onSec(b.dataset.to, true); secs[i].scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  let was = 0;
  const onScroll = () => {
    if (!el.isConnected) return removeEventListener('scroll', onScroll);
    if (performance.now() < hold) return;
    let best = 0, top = -Infinity;
    secs.forEach((s, i) => { const y = s.getBoundingClientRect().top - 170; if (y <= 0 && y > top) { top = y; best = i; } });
    mark(best); if (best !== was) { was = best; onSec(links[best].dataset.to); }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const to = links.findIndex(b => b.dataset.to === (OLD[sec] || sec)); if (to > 0) { hold = performance.now() + 400; mark(to); secs[to].scrollIntoView(); }
}
