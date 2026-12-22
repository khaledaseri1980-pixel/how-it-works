import { $, $$, eq, esc, icon, make, rich } from '../ui.js';
import { loadCircuits, loadTopic, topicMeta, topics } from '../content.js';
import { store } from '../store.js';
import { visual, visualPanel } from '../visuals/index.js';
import { circuitPanel } from '../engine/view.js';
import { quiz } from '../quiz.js';
import { favButton, topicCard } from './parts.js';

export default async function (id) {
  const t = topicMeta(id);
  if (!t) throw new Error('هذا الموضوع غير متاح بعد.');
  const [d, lib, v] = await Promise.all([loadTopic(id), loadCircuits(), visual(t.visual)]);
  store.visit(id);
  const related = [...(t.related || []).map(topicMeta).filter(Boolean), ...topics.filter(x => x.section === t.section && x.id !== id && !t.related?.includes(x.id))].slice(0, 3);
  const toc = [['overview', 'نظرة عامة'], ['parts', 'الأجزاء ووظائفها'], ['principle', 'مبدأ العمل'], ['steps', 'خطوة بخطوة'], d.circuits?.length && ['circuit', 'المخطط الكهربائي'], ['equations', 'المعادلات'],
    ['uses', 'التطبيقات'], ['faults', 'الأعطال'], ['summary', 'الخلاصة'], ['check', 'اختبر فهمك'], related.length && ['related', 'مواضيع مرتبطة']].filter(Boolean);
  const el = make(`<article class="topic">
    <section class="phead"><div class="wrap"><nav class="crumb" aria-label="مسار التصفح"><a href="#home">الرئيسية</a><a href="#explore">استكشف</a><a href="#section-${t.section.id}">${esc(t.section.title)}</a><span aria-current="page">${esc(t.title)}</span></nav>
      <div class="thead"><h1>${esc(t.title)}</h1><span class="en" dir="ltr">${esc(t.en)}</span></div><p>${rich(d.intro)}</p></div></section>
    <nav class="toc" aria-label="أجزاء الشرح"><div class="wrap">${toc.map(([k, n]) => `<button type="button" data-to="${k}">${n}</button>`).join('')}</div></nav>
    <section class="bench"><div class="wrap"><div class="stick" data-sec="steps"></div><div class="side">
      <div data-sec="overview"><h2>نظرة عامة</h2><p>${rich(d.definition)}</p></div>
      <div data-sec="parts"><h2>الأجزاء ووظائفها</h2><p class="hint">اضغط أي جزء ليظهر في الرسم.</p>
      <ul class="partlist">${d.parts.map(p => `<li><button type="button" data-k="${esc(p.key)}" aria-pressed="false"><b>${esc(p.name)} <span dir="ltr">${esc(p.en)}</span></b><span>${rich(p.fn)}</span></button></li>`).join('')}</ul>
      ${d.model3d ? `<a class="btn hot to3d" href="#lab-3d-${d.model3d}">${icon('3d')}فكّكه بالأبعاد الثلاثة</a>` : ''}</div>
      <div data-sec="principle"><h2>مبدأ العمل</h2><p>${rich(d.principle)}</p></div></div></div></section>
    ${d.circuits?.length ? `<section class="tint" data-sec="circuit"><div class="wrap"><h2>المخطط الكهربائي</h2><p class="lead">${rich(d.circuitNote || 'المفاتيح تعمل، والقيم محسوبة لحظيًا من قوانين الدائرة.')} <span class="virtual">محاكاة تعليمية، وليست مخططًا للتنفيذ.</span></p><div class="circs"></div></div></section>` : ''}
    <section data-sec="equations"><div class="wrap"><h2>المعادلات</h2><div class="eqs">${d.equations.map(e => `<div><h3>${esc(e.name)}</h3>${eq(e.eq)}<p>${rich(e.note)}</p></div>`).join('')}</div></div></section>
    <section class="tint" data-sec="uses"><div class="wrap"><h2>التطبيقات العملية والصناعية</h2><dl class="uses">${d.uses.map(u => `<div><dt>${esc(u.t)}</dt><dd>${rich(u.d)}</dd></div>`).join('')}</dl></div></section>
    <section data-sec="faults"><div class="wrap"><h2>أعطال شائعة وأسبابها</h2><div class="faults">${d.faults.map(f => `<div><h3>${esc(f.sign)}</h3><p><b>السبب</b>${rich(f.cause)}</p><p><b>كيف يُكشف</b>${rich(f.check)}</p></div>`).join('')}</div>
      <aside class="safety">${icon('warn')}<div><h3>تنبيه سلامة</h3><p>${rich(d.safety)}</p></div></aside></div></section>
    <section class="navy" data-sec="summary"><div class="wrap"><h2>الخلاصة</h2><ul class="sum">${d.summary.map(s => `<li>${rich(s)}</li>`).join('')}</ul></div></section>
    <section data-sec="check"><div class="wrap narrow"><h2>اختبر فهمك</h2><div class="qz"></div></div></section>
    ${related.length ? '<section class="tint" data-sec="related"><div class="wrap"><h2>مواضيع مرتبطة</h2><div class="cards"></div></div></section>' : ''}</article>`);
  $('.thead', el).append(favButton(id, true));
  $('.stick', el).append(visualPanel(v, d.steps));
  const btns = $$('.partlist button', el), clear = () => btns.forEach(b => b.setAttribute('aria-pressed', false));
  btns.forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') === 'true';
    clear(); b.setAttribute('aria-pressed', !on); v.highlight(on ? null : b.dataset.k);
    if (!on && innerWidth < 900) $('.stick', el).scrollIntoView({ block: 'start', behavior: 'smooth' });
  }));
  $('.steps', el).addEventListener('click', clear);
  $('.circs', el)?.append(...d.circuits.map(c => circuitPanel(lib[c])));
  $('.qz', el).append(quiz(d.quiz, { onFinish: s => store.saveScore(id, s) }));
  $('[data-sec=related] .cards', el)?.append(...related.map(topicCard));
  return { el, title: t.title, after: () => spy(el) };
}

/** القائمة الداخلية: انتقال بالضغط، وإبراز الجزء المقروء الآن. */
function spy(el) {
  const bar = $('.toc', el), row = $('.wrap', bar), links = $$('button', bar), secs = links.map(b => $(`[data-sec="${b.dataset.to}"]`, el));
  let hold = 0;
  const mark = i => links.forEach((b, k) => {
    if (k !== i) return b.removeAttribute('aria-current');
    if (b.hasAttribute('aria-current')) return;
    b.setAttribute('aria-current', 'true');
    const r = b.getBoundingClientRect(), w = row.getBoundingClientRect();
    if (r.left < w.left || r.right > w.right) row.scrollBy({ left: (r.left + r.right - w.left - w.right) / 2 });
  });
  links.forEach((b, i) => b.addEventListener('click', () => { hold = performance.now() + 900; mark(i); secs[i].scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  const onScroll = () => {
    if (!el.isConnected) return removeEventListener('scroll', onScroll);
    if (performance.now() < hold) return;
    // العمود المثبّت (الخطوات) يظهر دائمًا، فلا يدخل في تتبع القراءة إلا على الشاشات الضيقة
    const wide = innerWidth > 900; let best = 0, top = -Infinity;
    secs.forEach((s, i) => { if (wide && links[i].dataset.to === 'steps') return; const y = s.getBoundingClientRect().top - 170; if (y <= 0 && y > top) { top = y; best = i; } });
    if (top === -Infinity) best = 0;
    mark(best);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}
