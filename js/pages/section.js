import { $, make } from '../ui.js';
import { section, sections, topicsIn } from '../content.js';
import { pageHead, subnav, topicBrowser } from './parts.js';

export default async function (id) {
  const s = section(id);
  if (!s) throw new Error('هذا القسم غير موجود.');
  const el = make(`<div>${pageHead({ path: [['#explore', 'استكشف']], title: s.title, ic: s.id, desc: s.desc + '.',
    extra: subnav('التصنيفات', sections.map(x => ({ ...x, href: '#section-' + x.id })), id) })}<section><div class="wrap list"></div></section></div>`);
  $('.list', el).append(topicBrowser(topicsIn(s), s.topics.filter(t => !t.added).map(t => ({ ...t, section: s }))));
  return { el, title: s.title };
}
