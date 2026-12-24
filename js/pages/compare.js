import { esc, make, rich } from '../ui.js';
import { loadCompare, topicMeta } from '../content.js';
import { REAL_AT } from '../visuals/real-map.js';
import { pageHead, split, subnav } from './parts.js';

const body = c => {
  const links = (c.topics || []).map(topicMeta).filter(Boolean);
  return `<h2>${esc(c.a)} و${esc(c.b)}</h2><table class="versus"><caption>${rich(c.gist)}</caption><thead><tr><td></td><th scope="col">${esc(c.a)}</th><th scope="col">${esc(c.b)}</th></tr></thead>
    <tbody>${c.rows.map(([k, a, b]) => `<tr><th scope="row">${esc(k)}</th><td data-l="${esc(c.a)}">${rich(a)}</td><td data-l="${esc(c.b)}">${rich(b)}</td></tr>`).join('')}</tbody></table>
    <div class="pickwhen"><div><h3>اختر ${esc(c.a)} عندما</h3><p>${rich(c.whenA)}</p></div><div><h3>اختر ${esc(c.b)} عندما</h3><p>${rich(c.whenB)}</p></div></div>
    ${links.length ? `<div class="cmpics">${links.map(t => `<a href="#topic-${t.id}"><img src="img/real/${REAL_AT['#topic-' + t.id]?.[0]}.webp" alt="" width="320" height="220" loading="lazy"><b>شرح ${esc(t.title)}</b></a>`).join('')}</div>` : ''}`;
};
export default async function (id) {
  const { items } = await loadCompare(), all = id === 'all', c = all || !id ? items[0] : items.find(x => x.id === id);
  if (!c) throw new Error('هذه المقارنة غير موجودة.');
  return { title: 'المقارنات', el: make(`<div>${pageHead({ path: [['#more', 'المزيد']], title: 'المقارنات' })}
    ${split(subnav('المقارنات', [{ id: 'all', href: '#compare-all', title: 'الكل' }, ...items.map(x => ({ id: x.id, href: '#compare-' + x.id, title: `${x.a} و${x.b}` }))], all ? 'all' : c.id), `${all ? `<h2>كل المقارنات</h2>${items.map(x => `<section class="cmp1">${body(x)}</section>`).join('')}` : body(c)}`)}</div>`) };
}
