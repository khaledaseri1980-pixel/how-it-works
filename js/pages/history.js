import { make } from '../ui.js';
import { topicMeta } from '../content.js';
import { store } from '../store.js';
import { MORE } from '../nav.js';
import { pageHead, split, subnav, topicRow } from './parts.js';

const fmtDate = new Intl.DateTimeFormat('ar-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });

export default async function () {
  const list = store.history().map(([id, at]) => [topicMeta(id), at]).filter(([t]) => t);
  return { title: 'سجل المشاهدة', el: make(`<div>${pageHead({ path: [['#more', 'المزيد']], title: 'سجل المشاهدة' })}${split(subnav('المزيد', MORE, 'history'), list.length
    ? `<ul class="rows">${list.map(([t, at]) => topicRow(t, at ? fmtDate.format(at) : 'زيارة سابقة')).join('')}</ul>`
    : '<p class="none">لم تفتح أي موضوع بعد. <a href="#explore">تصفّح الشروحات</a></p>')}</div>`) };
}
