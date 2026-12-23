import { $, esc, make } from '../ui.js';
import { topicMeta, topics } from '../content.js';
import { store } from '../store.js';
import { sectionTiles } from './explore.js';
import { lampBoard } from './start.js';
import { searchBox, stages, topicCard, topicRow } from './parts.js';

const date = d => new Intl.DateTimeFormat('ar-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d + 'T12:00'));

export default async function () {
  const last = topicMeta(store.last());
  const viewed = store.mostViewed().map(([id, n]) => [topicMeta(id), n]).filter(([t]) => t).slice(0, 4);
  // الاقتراحات: ما لم يُفتح بعد، والأقرب إلى آخر موضوع أولًا
  const near = t => last ? (last.related?.includes(t.id) ? 2 : 0) + (t.section === last.section ? 1 : 0) : 0;
  const suggest = topics.filter(t => !store.seen(t.id) && !t.featured).sort((a, b) => near(b) - near(a)).slice(0, 3);
  const latest = [...topics].sort((a, b) => b.added.localeCompare(a.added)).slice(0, 4);
  const el = make(`<div class="home">
    <section class="hero"><div class="wrap"><div class="say"><h1>افهم كيف تعمل الأشياء من الداخل</h1>
      <p>هذه أبسط دائرة: مصدر ومفتاح ولمبة. افتح المفتاح وغيّر الجهد، ثم أضف إليها قطعة بعد قطعة حتى تصل إلى المحركات وأنظمة المصانع.</p>
      <div class="s"></div><div class="row"><a class="btn hot" href="#start">ابدأ من دائرة اللمبة</a>${last ? `<a class="btn quiet" href="#topic-${last.id}">تابع: ${esc(last.title)}</a>` : '<a class="btn quiet" href="#explore">كل المواضيع</a>'}</div></div><div class="live"></div></div></section>
    <section><div class="wrap"><h2>من الأبسط إلى الأعقد</h2>${stages(false)}</div></section>
    <section id="s-sections" class="tint"><div class="wrap"><h2>التصنيفات</h2>${sectionTiles()}</div></section>
    <section><div class="wrap"><h2>مواضيع مميزة</h2><div class="cards"></div></div></section>
    <section class="tint"><div class="wrap duo"><div><h2>أحدث الشروحات</h2><ul class="rows">${latest.map(t => topicRow(t, date(t.added))).join('')}</ul></div>
      <div><h2>الأكثر مشاهدة لديك</h2><ul class="rows">${viewed.map(([t, n]) => topicRow(t, `فتحته ${n === 1 ? 'مرة' : n === 2 ? 'مرتين' : n <= 10 ? n + ' مرات' : n + ' مرة'}`)).join('') || '<li class="none">ستظهر هنا المواضيع التي تعود إليها أكثر على هذا الجهاز.</li>'}</ul></div></div></section>
    ${suggest.length ? '<section><div class="wrap"><h2>اقتراحات لك</h2><div class="cards sug"></div></div></section>' : ''}</div>`);
  $('.s', el).append(searchBox());
  $('.cards', el).append(...topics.filter(t => t.featured).map(topicCard));
  $('.sug', el)?.append(...suggest.map(topicCard));
  $('.live', el).append(lampBoard(['sw']).el);
  return { el };
}
