// أسئلة شائعة: جواب من سطرين ورابط إلى الشرح.
import { $, esc, make, rich } from '../ui.js';
import { forgiving, loadFaq } from '../content.js';
import { pageHead } from './parts.js';

const item = ([q, a, h, t]) => `<details><summary><b>${esc(q)}</b></summary><p>${rich(a)}</p><p class="lk"><a href="${h}">${esc(t)}</a></p></details>`;
export default async function () {
  const { groups } = await loadFaq(), title = 'أسئلة شائعة';
  const el = make(`<div>${pageHead({ path: [['#more', 'المزيد']], title, desc: 'جواب قصير، ورابط لمن يريد الشرح.' })}<section><div class="wrap faqx"><label class="fq">ابحث في الأسئلة<input type="search" placeholder="مثل: قاطع، شاحن، مكيف" autocomplete="off"></label><div class="host"></div></div></section></div>`);
  const paint = q => { const hit = forgiving(q, groups.flatMap(g => g[1].map(x => x[0] + ' ' + x[1]))), g = groups.map(([t, l]) => [t, l.filter(x => hit.empty || hit(x[0] + ' ' + x[1]))]).filter(x => x[1].length); $('.host', el).innerHTML = g.map(([t, l]) => `<h2>${esc(t)}</h2><div class="qa">${l.map(item).join('')}</div>`).join('') || '<p class="none">لا سؤال بهذه الكلمة. جرّب كلمة أقصر.</p>'; };
  $('input', el).addEventListener('input', e => paint(e.target.value)); paint('');
  return { el, title };
}
