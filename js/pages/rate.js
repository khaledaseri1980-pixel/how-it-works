// «هل أفادك هذا الشرح؟» و«أبلغ عن خطأ» في آخر كل موضوع.
import { $, $$, esc, make } from '../ui.js';
import { countRate } from '../count.js';

import { enabled } from '../cloud.js';
const ISSUES = 'https://github.com/khaledaseri1980-pixel/how-it-works/issues/new?';
export function rateBox(t) {
  const link = ISSUES + new URLSearchParams({ title: 'خطأ في: ' + t.title, body: `الصفحة: #topic-${t.id}\n\nما الخطأ؟\n` });
  const el = make(`<div class="rate"><p role="status">هل أفادك هذا الشرح؟</p><div class="row"><button type="button" class="btn quiet" data-v="yes">نعم</button><button type="button" class="btn quiet" data-v="no">لا</button></div>${enabled ? `<a href="#contact-topic-${t.id}">أبلغ عن خطأ</a>` : `<a href="${esc(link)}" target="_blank" rel="noopener">أبلغ عن خطأ</a>`}</div>`);
  $$('button', el).forEach(b => b.addEventListener('click', () => {
    countRate(b.dataset.v, t); $('.row', el).remove();
    $('p', el).textContent = b.dataset.v === 'yes' ? 'شكرًا لك.' : 'شكرًا لك. إن كان فيه خطأ أو كلام غير واضح فأخبرنا من الرابط.';
  }));
  return el;
}
