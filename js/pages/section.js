import { $, make } from '../ui.js';
import { section, sections, topicsIn } from '../content.js';
import { pageHead, split, subnav, topicBrowser } from './parts.js';

export default async function (id) {
  const s = section(id);
  if (!s) throw new Error('هذا القسم غير موجود.');
  const el = make(`<div>${pageHead({ path: [['#explore', 'استكشف']], title: s.title, desc: s.desc + '.' })}
    ${split(subnav('التصنيفات', sections.map(x => ({ ...x, href: '#section-' + x.id })), id), '<div class="list"></div>')}</div>`);
  $('.list', el).append(topicBrowser(topicsIn(s), s.topics.filter(t => !t.added).map(t => ({ ...t, section: s }))));
  return { el, title: s.title };
}
