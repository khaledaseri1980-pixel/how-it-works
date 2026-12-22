import { $, make } from '../ui.js';
import { topicMeta, topics } from '../content.js';
import { store } from '../store.js';
import { MORE } from '../nav.js';
import { pageHead, split, subnav, topicCard } from './parts.js';

export default async function () {
  const done = topics.filter(t => store.status(t.id) === 'done').length;
  const el = make(`<div>${pageHead({ path: [['#more', 'المزيد']], title: 'المفضلة', desc: `أتممت ${done} من ${topics.length} مواضيع متاحة. يُحسب الموضوع مكتملًا عند بلوغ 60% في اختباره.`,
      extra: `<div class="prog" role="img" aria-label="التقدم ${done} من ${topics.length}"><i style="width:${done / topics.length * 100}%"></i></div>` })}${split(subnav('المزيد', MORE, 'favorites'), '<div class="list"></div>')}</div>`);
  const paint = () => {
    const f = store.favs().map(topicMeta).filter(Boolean), list = $('.list', el);
    if (!f.length) return list.replaceChildren(make('<p class="none">لا شيء محفوظ بعد. اضغط رمز القلب على أي موضوع ليظهر هنا.</p>'));
    const g = make('<div class="cards"></div>'); g.append(...f.map(topicCard)); list.replaceChildren(g);
  };
  el.addEventListener('fav', paint); paint();
  return { el, title: 'المفضلة' };
}
