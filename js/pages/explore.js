import { $, $$, esc, make, icon } from '../ui.js';
import { path, sections, topicMeta, topics } from '../content.js';
import { store } from '../store.js';
import FACTS from '../facts.js';
import { chips } from './glyph.js';
import { folds, keepOpen, pageHead, topicBrowser, topicRow } from './parts.js';

// «معلومة خفيفة»: كل يوم معلومة، والزر يمر على البقية دون تكرار
function light() {
  let n = Math.floor(Date.now() / 864e5) % FACTS.length;
  const el = make('<section class="wow"><div class="wrap"><h2>معلومة خفيفة</h2><div class="wowb" aria-live="polite"></div><button type="button" class="btn quiet">معلومة أخرى</button></div></section>');
  const show = () => { const [t, d, src] = FACTS[n]; $('.wowb', el).innerHTML = `<h3>${esc(t)}</h3><p>${esc(d)}</p><p><small><a href="${src}" target="_blank" rel="noopener">المصدر</a></small></p>`; };
  $('button', el).addEventListener('click', () => { n = (n + 1) % FACTS.length; show(); });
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
  $('section', el).before(light());
  return { el, title: 'استكشف' };
}
