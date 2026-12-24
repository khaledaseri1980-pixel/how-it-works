// صفحة الموضوع على الشاشات الضيقة: أقسام مرقمة، قسم واحد في كل مرة، وزر «التالي» يأخذك إلى الذي بعده.
import { $, $$, esc, make } from '../ui.js';

const SHORT = { see: 'شاهده', parts: 'الأجزاء', circuit: 'المخطط', colors: 'الألوان', faults: 'الأعطال', summary: 'الخلاصة' };
/** روابط قديمة حفظها القارئ أو شاركها. */
export const OLD = { overview: 'what', uses: 'what', steps: 'see' };
/** الرسم يظهر مع هذين القسمين وحدهما، لأنهما يتكلمان عنه. */
const DRAW = ['see', 'parts'];
export const narrow = matchMedia('(max-width:999px)');

export function tabbed(el, related, onSec, toc, after) {
  const flow = $('.flow', el), stick = $('.stick', flow);
  const list = toc.map(([k, name]) => ({ k, name, sec: $(`[data-sec="${k}"]`, flow) })).filter(x => x.sec);
  for (const { sec } of list) $('h2', sec).classList.add('vh');
  $('.toc', el).remove(); el.classList.add('compact');
  const box = make('<div class="tabbox"></div>');   // سهم في طرفه ما دامت خلفه تبويبات
  const bar = make(`<div class="tabbar" role="tablist" aria-label="أقسام الموضوع">${list.map(({ k, name }, i) => `<button type="button" role="tab" id="t-${k}" aria-controls="tabbody"><i class="no">${i + 1}</i>${SHORT[k] || name}</button>`).join('')}</div>`);
  const head = make('<div class="tabh2" aria-hidden="true"><b></b><small></small></div>');
  const body = make('<div id="tabbody" role="tabpanel"></div>'), tabs = $$('button', bar);
  const nav = make('<nav class="tabnext" aria-label="بين الأقسام"><button type="button" class="btn nx"></button><button type="button" class="btn quiet pv">القسم السابق</button></nav>'), pv = $('.pv', nav), nx = $('.nx', nav);
  const rel = related.length ? make(`<section class="rel"><h2>مواضيع مرتبطة</h2><ul class="links">${related.map(t => `<li><a href="#topic-${t.id}"><span><b>${esc(t.title)}</b><small>${esc(t.desc)}</small></span><i></i></a></li>`).join('')}</ul></section>`) : null;
  let at = 0;
  const under = () => box.offsetHeight + (parseFloat(getComputedStyle(box).top) || 0);
  const go = (i, user) => {
    at = i; const last = i === list.length - 1, { k, name, sec } = list[i];
    tabs.forEach((x, n) => { x.setAttribute('aria-selected', n === i); x.tabIndex = n === i ? 0 : -1; });
    body.replaceChildren(sec); body.setAttribute('aria-labelledby', tabs[i].id);
    $('b', head).textContent = name; $('small', head).textContent = `القسم ${i + 1} من ${list.length}`;
    stick.hidden = !DRAW.includes(k); stick.classList.toggle('only', k === 'parts'); after.hidden = !last; if (rel) rel.hidden = !last;
    pv.hidden = !i; nx.hidden = last; nx.textContent = last ? '' : `التالي: ${list[i + 1].name}`;
    if (!user) return;
    onSec(k);
    bar.scrollBy({ left: tabs[i].getBoundingClientRect().left - (innerWidth - tabs[i].offsetWidth) / 2, behavior: 'smooth' });
    // القسم الجديد يبدأ من أوله
    const y = head.getBoundingClientRect().top - under(); if (y < 0) scrollBy({ top: y, behavior: 'instant' });
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => { go(i, true); b.focus({ preventScroll: true }); });
    b.addEventListener('keydown', e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (s) { e.preventDefault(); const n = (i + s + tabs.length) % tabs.length; go(n, true); tabs[n].focus({ preventScroll: true }); } });
  });
  pv.addEventListener('click', () => go(at - 1, true)); nx.addEventListener('click', () => go(at + 1, true));
  go(0); box.append(bar);
  const more = () => box.classList.toggle('more', bar.scrollWidth - bar.clientWidth - Math.abs(bar.scrollLeft) > 8);
  bar.addEventListener('scroll', more, { passive: true }); new ResizeObserver(more).observe(bar);
  flow.replaceChildren(...[box, head, stick, body, nav, rel].filter(Boolean));
  return sec => {
    const i = list.findIndex(x => x.k === (OLD[sec] || sec)); if (i < 1) return;
    go(i); bar.scrollBy({ left: tabs[i].getBoundingClientRect().left - (innerWidth - tabs[i].offsetWidth) / 2, behavior: 'instant' });
    scrollBy({ top: head.getBoundingClientRect().top - under(), behavior: 'instant' });
  };
}
