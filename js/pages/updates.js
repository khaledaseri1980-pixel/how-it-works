// سجل التحديثات: ما تغيّر في الموسوعة، من الأحدث. القائمة في content/updates.json
import { loadUpdates, topics } from '../content.js';
import { MORE } from '../nav.js';
import { esc, make } from '../ui.js';
import { pageHead, split, subnav } from './parts.js';
const day = d => new Date(d + 'T12:00').toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

export default async function () {
  const { items } = await loadUpdates(), dates = [...new Set([...items.map(x => x.d), ...topics.map(t => t.added)])].sort().reverse();
  const el = make(`<div>${pageHead({ path: [['#more', 'المزيد']], title: 'سجل التحديثات', desc: 'ما أُضيف وما تغيّر، من الأحدث إلى الأقدم.' })}${split(subnav('المزيد', MORE, 'updates'), dates.map((d, i) => {
    const l = items.filter(x => x.d === d), t = topics.filter(x => x.added === d);
    return `<section class="upd"><h2>${day(d)}</h2>${l.length ? `<ul class="sum">${l.map(x => `<li>${esc(x.t)}</li>`).join('')}</ul>` : ''}${t.length ? `<details${i || t.length > 12 ? '' : ' open'}><summary>مواضيع أُضيفت (${t.length})</summary><ul class="slist">${t.map(x => `<li><a href="#topic-${x.id}">${esc(x.title)}</a></li>`).join('')}</ul></details>` : ''}</section>`;
  }).join(''))}</div>`);
  return { el, title: 'سجل التحديثات' };
}
