import { $, $$, eq, esc, icon, make, rich } from '../ui.js';
import { loadCircuits, loadTopic, topicMeta, topics } from '../content.js';
import { store } from '../store.js';
import { visual, visualPanel } from '../visuals/index.js';
import { circuitPanel } from '../engine/view.js';
import { quiz } from '../quiz.js';
import { favButton } from './parts.js';

export default async function (id) {
  const t = topicMeta(id);
  if (!t) throw new Error('هذا الموضوع غير متاح بعد.');
  const [d, lib, v] = await Promise.all([loadTopic(id), loadCircuits(), visual(t.visual)]);
  store.visit(id);
  const others = topics.filter(x => x.id !== id);
  const el = make(`<article class="topic">
    <section class="phead"><div class="wrap"><nav class="crumb" aria-label="المسار"><a href="#home">الرئيسية</a><a href="#section-${t.section.id}">${esc(t.section.title)}</a></nav>
      <div class="thead"><h1>${esc(t.title)}</h1><span class="en" dir="ltr">${esc(t.en)}</span></div><p>${rich(d.intro)}</p></div></section>
    <section class="bench"><div class="wrap"><div class="stick"></div><div class="side"><h2>ما هو؟</h2><p>${rich(d.definition)}</p>
      <h2>الأجزاء ووظائفها</h2><p class="hint">اضغط أي جزء ليظهر في الرسم.</p>
      <ul class="partlist">${d.parts.map(p => `<li><button type="button" data-k="${p.key}" aria-pressed="false"><b>${esc(p.name)} <span dir="ltr">${esc(p.en)}</span></b><span>${rich(p.fn)}</span></button></li>`).join('')}</ul></div></div></section>
    ${d.circuits?.length ? `<section class="tint"><div class="wrap"><h2>جرّب الدائرة</h2><p class="lead">${esc(d.circuitNote || 'المفاتيح تعمل، والقيم محسوبة لحظيًا من قوانين الدائرة.')} <span class="virtual">محاكاة تعليمية، وليست مخططًا للتنفيذ.</span></p><div class="circs"></div></div></section>` : ''}
    <section><div class="wrap"><h2>المعادلات</h2><div class="eqs">${d.equations.map(e => `<div><h3>${esc(e.name)}</h3>${eq(e.eq)}<p>${rich(e.note)}</p></div>`).join('')}</div></div></section>
    <section class="tint"><div class="wrap"><h2>أين تجده؟</h2><dl class="uses">${d.uses.map(u => `<div><dt>${esc(u.t)}</dt><dd>${rich(u.d)}</dd></div>`).join('')}</dl></div></section>
    <section><div class="wrap"><h2>أعطال شائعة وأسبابها</h2><div class="faults">${d.faults.map(f => `<div><h3>${esc(f.sign)}</h3><p><b>السبب</b>${rich(f.cause)}</p><p><b>كيف يُكشف</b>${rich(f.check)}</p></div>`).join('')}</div>
      <aside class="safety">${icon('warn')}<div><h3>تنبيه سلامة</h3><p>${rich(d.safety)}</p></div></aside></div></section>
    <section class="navy"><div class="wrap"><h2>الخلاصة</h2><ul class="sum">${d.summary.map(s => `<li>${rich(s)}</li>`).join('')}</ul></div></section>
    <section><div class="wrap qpage"><div><h2>اختبر فهمك</h2><div class="qz"></div></div><aside><h2>تابع التعلّم</h2><ul class="rows">${others.map(o => `<li><a href="#topic-${o.id}"><b>${esc(o.title)}</b><small>${esc(o.section.title)}</small></a></li>`).join('')}</ul></aside></div></section></article>`);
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
  return { el, title: t.title };
}
