import { $, make } from '../ui.js';
import { sections, topics, topicsIn } from '../content.js';
import { pageHead, tiles, topicBrowser } from './parts.js';

export const sectionTiles = () => tiles(sections.map(s => { const n = topicsIn(s).length; return { ...s, href: '#section-' + s.id, note: n === 1 ? 'شرح واحد متاح' : n === 2 ? 'شرحان متاحان' : `${n} شروحات متاحة` }; }));

export default async function () {
  const soon = sections.flatMap(s => s.topics.filter(t => !t.added).map(t => ({ ...t, section: s })));
  const el = make(`<div>${pageHead({ title: 'استكشف', ic: 'explore', desc: 'كل الشروحات حسب التصنيف. افتح تصنيفًا، أو صفِّ القائمة أسفله مباشرة.' })}
    <section><div class="wrap">${sectionTiles()}</div></section><section class="tint"><div class="wrap all"><h2>كل المواضيع</h2></div></section></div>`);
  $('.all', el).append(topicBrowser(topics, soon, { groups: sections }));
  return { el, title: 'استكشف' };
}
