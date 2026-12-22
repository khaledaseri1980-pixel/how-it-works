import { $, esc, icon, make } from '../ui.js';
import { section, sections } from '../content.js';
import { store } from '../store.js';
import { topicCard } from './parts.js';

export default async function (id) {
  const s = section(id);
  if (!s) throw new Error('هذا القسم غير موجود.');
  const ready = s.topics.filter(t => t.added).map(t => ({ ...t, section: s })), soon = s.topics.filter(t => !t.added);
  const done = ready.filter(t => store.status(t.id) === 'done').length;
  const el = make(`<div><section class="phead"><div class="wrap"><nav class="crumb" aria-label="المسار"><a href="#home">الرئيسية</a></nav>
      <h1>${icon(s.id)}${esc(s.title)}</h1><p>${esc(s.desc)}${ready.length ? `. أتممت ${done} من ${ready.length}.` : '.'}</p>
      <nav class="tabs" aria-label="الأقسام">${sections.map(x => `<a href="#section-${x.id}"${x === s ? ' aria-current="page"' : ''}>${esc(x.title)}</a>`).join('')}</nav></div></section>
    <section><div class="wrap">${ready.length ? '<div class="cards"></div>' : '<p class="none">لم يُنشر موضوع في هذا القسم بعد. الأقسام الأخرى فيها شروحات جاهزة.</p>'}
      ${soon.length ? `<h2 class="sub">قيد الإعداد</h2><ul class="soonlist">${soon.map(t => `<li>${esc(t.title)} <small dir="ltr">${esc(t.en)}</small></li>`).join('')}</ul>` : ''}</div></section></div>`);
  $('.cards', el)?.append(...ready.map(topicCard));
  return { el, title: s.title };
}
