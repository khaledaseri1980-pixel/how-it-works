// ترتيب صفحة الموضوع على الشاشات الضيقة: الرسم والخطوات أولًا، ثم قسم واحد ظاهر في كل مرة خلف تبويبات.
import { $, $$, esc, make } from '../ui.js';

const TABS = [['colors', 'جدول الألوان'], ['principle', 'كيف يعمل'], ['parts', 'الأجزاء'], ['circuit', 'المخطط'], ['equations', 'المعادلات'], ['uses', 'التطبيقات'], ['faults', 'الأعطال'], ['summary', 'الخلاصة']];
export const narrow = matchMedia('(max-width:999px)');

export function tabbed(el, related, onSec) {
  const flow = $('.flow', el), get = k => $(`[data-sec="${k}"]`, flow);
  const over = get('overview'), stick = get('steps'), safety = $('.safety', flow);
  const list = TABS.map(([k, name]) => ({ k, name, sec: get(k) })).filter(x => x.sec);
  for (const { sec } of list) $('h2', sec).classList.add('vh');
  $('.toc', el).remove(); el.classList.add('compact');
  const box = make('<div class="tabbox"></div>');   // سهم في طرفه ما دامت خلفه تبويبات
  const bar = make(`<div class="tabbar" role="tablist" aria-label="أقسام الموضوع">${list.map(({ k, name }) => `<button type="button" role="tab" id="t-${k}" aria-controls="tabbody">${name}</button>`).join('')}</div>`);
  const body = make('<div id="tabbody" role="tabpanel"></div>'), tabs = $$('button', bar);
  const go = (i, user) => {
    tabs.forEach((x, k) => { x.setAttribute('aria-selected', k === i); x.tabIndex = k === i ? 0 : -1; });
    body.replaceChildren(list[i].sec); body.setAttribute('aria-labelledby', tabs[i].id);
    if (!user) return;
    onSec(list[i].k);
    tabs[i].focus({ preventScroll: true });
    bar.scrollBy({ left: tabs[i].getBoundingClientRect().left - (innerWidth - tabs[i].offsetWidth) / 2, behavior: 'smooth' });
    // إن كان القارئ في وسط قسم طويل فيبدأ القسم الجديد من أوله
    const y = body.getBoundingClientRect().top - bar.getBoundingClientRect().bottom - 18; if (y < 0) scrollBy({ top: y });
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => go(i, true));
    b.addEventListener('keydown', e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (s) { e.preventDefault(); go((i + s + tabs.length) % tabs.length, true); } });
  });
  go(0); box.append(bar);
  const more = () => box.classList.toggle('more', bar.scrollWidth - bar.clientWidth - Math.abs(bar.scrollLeft) > 8);
  bar.addEventListener('scroll', more, { passive: true }); new ResizeObserver(more).observe(bar);
  const rel = related.length && make(`<section class="rel"><h2>مواضيع مرتبطة</h2><ul class="links">${related.map(t => `<li><a href="#topic-${t.id}"><span><b>${esc(t.title)}</b><small>${esc(t.desc)}</small></span><i></i></a></li>`).join('')}</ul></section>`);
  flow.replaceChildren(...[over, stick, box, body, safety, rel].filter(Boolean));
  return sec => { const i = list.findIndex(x => x.k === sec), to = i >= 0 ? box : get(sec); if (i >= 0) go(i); to?.scrollIntoView(); };
}
