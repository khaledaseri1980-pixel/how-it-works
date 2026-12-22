import { $, make } from '../ui.js';
import { sections, topics, topicsIn } from '../content.js';
import { pageHead, directory, topicBrowser } from './parts.js';

export const sectionTiles = () => directory(sections.map(s => { const soon = s.topics.filter(t => !t.added).length;
  return { ...s, desc: s.desc + '.', href: '#section-' + s.id, links: topicsIn(s).map(t => ['#topic-' + t.id, t.title]), note: soon ? `${soon === 1 ? 'موضوع واحد' : soon === 2 ? 'موضوعان' : soon <= 10 ? soon + ' مواضيع' : soon + ' موضوعًا'} قيد الإعداد` : '' }; }));

export default async function () {
  const soon = sections.flatMap(s => s.topics.filter(t => !t.added).map(t => ({ ...t, section: s })));
  const el = make(`<div>${pageHead({ title: 'استكشف', desc: 'كل الشروحات حسب التصنيف. افتح تصنيفًا، أو صفِّ القائمة أسفله مباشرة.' })}
    <section><div class="wrap">${sectionTiles()}</div></section><section class="tint"><div class="wrap all"><h2>كل المواضيع</h2></div></section></div>`);
  $('.all', el).append(topicBrowser(topics, soon, { groups: sections }));
  return { el, title: 'استكشف' };
}
