// أسئلة شائعة: جواب من سطر، ثم السبب بكلام يفهمه الجميع، ثم ما يفعله القارئ.
import { $, esc, make, rich } from '../ui.js';
import { forgiving, loadFaq } from '../content.js';
import { chips } from './glyph.js';
import { pageHead } from './parts.js';

const item = ([q, a, h, t, why, act]) => `<details><summary><b>${esc(q)}</b></summary><p class="now3">${rich(a)}</p><h3>لماذا؟</h3><p>${rich(why)}</p><h3>ماذا تفعل؟</h3><p>${rich(act)}</p><p class="lk"><a href="${h}">${esc(t)}</a></p></details>`;
export default async function () {
  const { groups } = await loadFaq(), title = 'أسئلة شائعة';
  const el = make(`<div>${pageHead({ path: [['#more', 'المزيد']], title, desc: 'اختر الموضوع ثم السؤال: الجواب، والسبب، وماذا تفعل.' })}<section><div class="wrap faqx"><label class="fq">ابحث في الأسئلة<input type="search" placeholder="مثل: قاطع، شاحن، مكيف" autocomplete="off"></label><div class="host"></div></div></section></div>`);
  const text = x => `${x[0]} ${x[1]} ${x[4]} ${x[5]}`, all = groups.flatMap(g => g[1]);
  const paint = q => {
    const hit = forgiving(q, all.map(text)), host = $('.host', el);
    if (hit.empty) return host.replaceChildren(chips('مواضيع الأسئلة', groups, 'qa', item, 'faq'));
    // من فيه الكلمة في السؤال نفسه أولًا
    const r = all.filter(x => hit(text(x))).sort((x, y) => hit(y[0]) - hit(x[0]));
    host.innerHTML = r.length ? `<div class="qa">${r.map(item).join('')}</div>` : '<p class="none">لا سؤال بهذه الكلمة. جرّب كلمة أقصر.</p>';
  };
  $('input', el).addEventListener('input', e => paint(e.target.value)); paint('');
  return { el, title };
}
