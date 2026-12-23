import { $, $$, esc, eq, make, icon, rich } from '../ui.js';
import { loadLibrary, path, sections, topicMeta, topics } from '../content.js';
import { store } from '../store.js';
import { chips } from './glyph.js';
import { folds, keepOpen, pageHead, topicBrowser, topicRow } from './parts.js';

// «فاجئني»: كل يوم مصطلح وقانون وجهاز وقطعة من مكتبة الموقع، والزر يأتي بغيرها
const KIND = [['terms', 'مصطلح'], ['laws', 'معادلة'], ['devices', 'جهاز'], ['parts', 'قطعة']];
async function surprise() {
  const libs = await Promise.all(KIND.map(([k]) => loadLibrary(k)));
  let n = Math.floor(Date.now() / 864e5) * 4 + new Date().getDay();
  const el = make('<section class="wow"><div class="wrap"><h2>فاجئني</h2><div class="wowb" aria-live="polite"></div><button type="button" class="btn quiet">معلومة أخرى</button></div></section>');
  const show = () => {
    const [k, name] = KIND[n % 4], list = libs[n % 4].items, i = (n * 37) % list.length, x = list[i];
    $('.wowb', el).innerHTML = `<p class="kind">${name}</p><h3>${esc(x.name)} <bdi dir="ltr">${esc(x.en)}</bdi></h3>${x.eq ? `<p>${eq(x.eq)}</p>` : ''}<p>${rich(x.g || x.d)}</p>${x.i ? `<p class="im">${rich(x.i)}</p>` : ''}<p><a href="#library-${k}-${i}">الشرح كاملًا</a></p>`;
  };
  $('button', el).addEventListener('click', () => { n += 1 + Math.floor(Math.random() * 400); show(); });
  show(); return el;
}

export default async function () {
  const soon = sections.flatMap(s => s.topics.filter(t => !t.added).map(t => ({ ...t, section: s })));
  const el = make(`<div>${pageHead({ title: 'استكشف', desc: 'كل الشروح مرتبة من الأبسط إلى الأعقد. إن كنت تعرف ما تريد فانتقل إلى التصنيفات أو ابحث بالاسم.' })}
    <section><div class="wrap"><h2>حسب المرحلة</h2>${folds(path.map(p => [p.t, p.d, p.topics.length, `<ul class="slist">${p.topics.map(id => `<li><a href="#topic-${id}"${store.seen(id) ? ' data-seen' : ''}>${esc(topicMeta(id).title)}</a></li>`).join('')}</ul>`]))}</div></section>
    <section class="tint"><div class="wrap"><h2>حسب التصنيف</h2><ul class="chipsrow">${sections.map(s => `<li><a href="#section-${s.id}" data-cat="${s.id}">${icon(s.id)}<span>${esc(s.title)}</span></a></li>`).join('')}</ul></div></section>
    <section class="shelf"><div class="wrap"><h2>مختارات</h2></div></section>
    <section><div class="wrap"><details class="pstage grp" data-k="all"><summary><span><b role="heading" aria-level="2">كل المواضيع</b><small>بطاقات مصوّرة، مع تصفية بالاسم والمستوى</small></span><i class="cnt">${topics.length}</i></summary><div class="gbody all"></div></details></div></section></div>`);
  // البطاقات المصوّرة ثقيلة، فلا تُبنى إلا عند فتحها
  const box = $('.gbody.all', el), fill = () => { if (!box.childElementCount) box.append(topicBrowser(topics, soon, { groups: sections })); };
  const was = keepOpen(el, 'explore');
  $$('.grp', el).forEach(d => { d.open = was(d); });
  if (box.parentElement.open) fill();
  box.parentElement.addEventListener('toggle', e => { if (e.target.open) fill(); });
  const seen = store.mostViewed().map(([i, n]) => [topics.find(t => t.id === i), n]).filter(([t]) => t).slice(0, 5);
  const shelf = [['مميزة', topics.filter(t => t.featured)], ['الأحدث', [...topics].sort((a, b) => b.added.localeCompare(a.added)).slice(0, 5)], ['لم تفتحها بعد', topics.filter(t => !store.seen(t.id)).slice(0, 5)]];
  if (seen.length) shelf.push(['الأكثر مشاهدة لديك', seen.map(([t]) => t)]);
  $('.shelf .wrap', el).append(chips('مختارات', shelf, 'rows', t => topicRow(t, t.section.title), 'shelf', true));
  $('section', el).before(await surprise());
  return { el, title: 'استكشف' };
}
