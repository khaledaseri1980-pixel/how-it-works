import { $, make } from '../ui.js';
import { topicMeta } from '../content.js';
import { store } from '../store.js';
import { MORE } from '../nav.js';
import { pageHead, split, subnav, topicCard } from './parts.js';

export default async function () {
  const el = make(`<div>${pageHead({ path: [['#more', 'المزيد']], title: 'المفضلة', desc: 'المواضيع التي حفظتها للرجوع إليها.' })}${split(subnav('المزيد', MORE, 'favorites'), '<div class="list"></div>')}</div>`);
  const paint = () => {
    const f = store.favs().map(topicMeta).filter(Boolean), list = $('.list', el);
    if (!f.length) return list.replaceChildren(make('<p class="none">لا شيء محفوظ بعد. اضغط رمز القلب على أي موضوع ليظهر هنا.</p>'));
    const g = make('<div class="cards"></div>'); g.append(...f.map(t => topicCard(t))); list.replaceChildren(g);
  };
  el.addEventListener('fav', paint); paint();
  return { el, title: 'المفضلة' };
}
