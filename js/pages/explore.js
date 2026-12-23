import { $, esc, make } from '../ui.js';
import { sections, topics, topicsIn } from '../content.js';
import { pageHead, stages, directory, topicBrowser } from './parts.js';

export const sectionTiles = () => directory(sections.map(s => ({ ...s, desc: s.desc + '.', href: '#section-' + s.id, links: topicsIn(s).slice(0, 4).map(t => ['#topic-' + t.id, t.title]) })));

export default async function () {
  const soon = sections.flatMap(s => s.topics.filter(t => !t.added).map(t => ({ ...t, section: s })));
  const el = make(`<div>${pageHead({ title: 'استكشف', desc: 'كل الشروحات مرتبة من الأبسط إلى الأعقد. إن كنت تعرف ما تريد فانتقل إلى التصنيفات أو ابحث بالاسم.' })}
    <section><div class="wrap"><h2>حسب المرحلة</h2>${stages(true)}</div></section>
    <section class="tint"><div class="wrap"><h2>حسب التصنيف</h2><ul class="chipsrow">${sections.map(s => `<li><a class="btn quiet" href="#section-${s.id}">${esc(s.title)}</a></li>`).join('')}</ul></div></section>
    <section><div class="wrap all"><h2>كل المواضيع</h2></div></section></div>`);
  $('.all', el).append(topicBrowser(topics, soon, { groups: sections }));
  return { el, title: 'استكشف' };
}
