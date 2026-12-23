import { $, esc, make } from '../ui.js';
import { loadLibrary, section, sections, topicsIn } from '../content.js';
import { LIBRARY } from '../nav.js';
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
    const { items } = await loadLibrary(kind), meta = LIBRARY.find(x => x.id === kind), cats = [...new Set(items.map(x => x.cat))];
    $('.list', el).prepend(make(`<p class="toguide"><a class="btn quiet" href="${meta.href}">${esc(meta.title)}: ${items.length} شرحًا مختصرًا بالصور</a></p>`));
    $('.list', el).append(make(`<div class="guide"><h2 class="sub">${esc(meta.title)}</h2>${cats.map(c => `<h3>${esc(c)}</h3><ul class="chipsrow">${items.map((x, i) => x.cat === c ? `<li><a class="btn quiet" href="${meta.href}-${i}">${esc(x.name)}</a></li>` : '').join('')}</ul>`).join('')}</div>`));
  }
  return { el, title: s.title };
}
