import { $, esc, make, icon } from '../ui.js';
import { sections, topics } from '../content.js';
import { store } from '../store.js';
import { chips } from './glyph.js';
import { pageHead, stages, topicBrowser, topicRow } from './parts.js';

export default async function () {
  const soon = sections.flatMap(s => s.topics.filter(t => !t.added).map(t => ({ ...t, section: s })));
  const el = make(`<div>${pageHead({ title: 'استكشف', desc: 'كل الشروحات مرتبة من الأبسط إلى الأعقد. إن كنت تعرف ما تريد فانتقل إلى التصنيفات أو ابحث بالاسم.' })}
    <section><div class="wrap"><h2>حسب المرحلة</h2>${stages()}</div></section>
    <section class="tint"><div class="wrap"><h2>حسب التصنيف</h2><ul class="chipsrow">${sections.map(s => `<li><a href="#section-${s.id}">${icon(s.id)}<span>${esc(s.title)}</span></a></li>`).join('')}</ul></div></section>
    <section class="shelf"><div class="wrap"><h2>مختارات</h2></div></section>
    <section><div class="wrap all"><h2>كل المواضيع</h2></div></section></div>`);
  $('.all', el).append(topicBrowser(topics, soon, { groups: sections }));
  const seen = store.mostViewed().map(([i, n]) => [topics.find(t => t.id === i), n]).filter(([t]) => t).slice(0, 5);
  const shelf = [['مميزة', topics.filter(t => t.featured)], ['الأحدث', [...topics].sort((a, b) => b.added.localeCompare(a.added)).slice(0, 5)], ['لم تفتحها بعد', topics.filter(t => !store.seen(t.id)).slice(0, 5)]];
  if (seen.length) shelf.push(['الأكثر مشاهدة لديك', seen.map(([t]) => t)]);
  $('.shelf .wrap', el).append(chips('مختارات', shelf, 'rows', t => topicRow(t, t.section.title), 'shelf', true));
  return { el, title: 'استكشف' };
}
