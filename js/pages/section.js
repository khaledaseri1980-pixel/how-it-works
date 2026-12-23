import { $, make } from '../ui.js';
import { loadLibrary, section, sections, topicsIn } from '../content.js';
import { LIBRARY } from '../nav.js';
import { guideGrid } from './glyph.js';
import { pageHead, split, subnav, topicBrowser } from './parts.js';

export default async function (id) {
  const s = section(id);
  if (!s) throw new Error('هذا القسم غير موجود.');
  const el = make(`<div>${pageHead({ path: [['#explore', 'استكشف']], title: s.title, desc: s.desc + '.' })}
    ${split(subnav('التصنيفات', sections.map(x => ({ ...x, href: '#section-' + x.id })), id), '<div class="list"></div>')}</div>`);
  $('.list', el).append(topicBrowser(topicsIn(s), s.topics.filter(t => !t.added).map(t => ({ ...t, section: s }))));
  // الأجهزة والمكونات لها دليل مختصر يكمل المواضيع المفصلة
  const kind = { devices: 'devices', components: 'parts' }[id];
  if (kind) {
    const { items } = await loadLibrary(kind), meta = LIBRARY.find(x => x.id === kind);
    $('.list', el).prepend(guideGrid(kind, meta, items));
    $('.browser', el).before(make('<h2 class="sub">شروحات مفصلة</h2>'));
  }
  return { el, title: s.title };
}
