import { esc, make, rich } from '../ui.js';
import { loadCompare, topicMeta } from '../content.js';
import { pageHead, subnav } from './parts.js';

export default async function (id) {
  const { items } = await loadCompare(), c = id ? items.find(x => x.id === id) : items[0];
  if (!c) throw new Error('هذه المقارنة غير موجودة.');
  const links = (c.topics || []).map(topicMeta).filter(Boolean);
  return { title: 'المقارنات', el: make(`<div>${pageHead({ path: [['#more', 'المزيد']], title: 'المقارنات', ic: 'compare', extra: subnav('المقارنات', items.map(x => ({ id: x.id, href: '#compare-' + x.id, title: `${x.a} و${x.b}` })), c.id) })}
    <section><div class="wrap"><table class="versus"><caption>${rich(c.gist)}</caption><thead><tr><td></td><th scope="col">${esc(c.a)}</th><th scope="col">${esc(c.b)}</th></tr></thead>
    <tbody>${c.rows.map(([k, a, b]) => `<tr><th scope="row">${esc(k)}</th><td data-l="${esc(c.a)}">${rich(a)}</td><td data-l="${esc(c.b)}">${rich(b)}</td></tr>`).join('')}</tbody></table>
    <div class="pickwhen"><div><h3>اختر ${esc(c.a)} عندما</h3><p>${rich(c.whenA)}</p></div><div><h3>اختر ${esc(c.b)} عندما</h3><p>${rich(c.whenB)}</p></div></div>
    ${links.length ? `<div class="row">${links.map(t => `<a class="btn quiet" href="#topic-${t.id}">شرح ${esc(t.title)}</a>`).join('')}</div>` : ''}</div></section></div>`) };
}
