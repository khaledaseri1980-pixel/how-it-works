// أجزاء مشتركة بين الصفحات: بطاقة الموضوع، البحث، زر المفضلة.
import { $, esc, icon, make } from '../ui.js';
import { search } from '../content.js';
import { store } from '../store.js';
import { visual } from '../visuals/index.js';

const STATUS = { done: 'أتممته', started: 'بدأته' };

export function favButton(id, withText) {
  const el = make('<button class="btn icon fav" type="button"></button>');
  const paint = () => {
    const on = store.isFav(id), t = on ? 'إزالة من المفضلة' : 'حفظ في المفضلة';
    el.setAttribute('aria-pressed', on); el.setAttribute('aria-label', t);
    el.innerHTML = icon('heart') + (withText ? `<span>${on ? 'محفوظ' : 'حفظ'}</span>` : '');
  };
  el.addEventListener('click', () => { store.toggleFav(id); paint(); el.dispatchEvent(new CustomEvent('fav', { bubbles: true })); });
  paint();
  return el;
}

/** البطاقة تعرض الرسم الفعلي للموضوع، لا صورة عامة. */
export function topicCard(t) {
  const st = STATUS[store.status(t.id)];
  const el = make(`<article class="card"><a href="#topic-${t.id}"><div class="art sheet"></div><h3>${esc(t.title)}</h3><p>${esc(t.desc)}</p>
    <small>${esc(t.section.title)}، ${t.mins} دقيقة، ${esc(t.level)}${st ? ` <b>${st}</b>` : ''}</small></a></article>`);
  el.append(favButton(t.id));
  visual(t.visual, { isStatic: true }).then(v => { v.el.setAttribute('aria-hidden', 'true'); $('.art', el).append(v.el); });
  return el;
}

export function topicRow(t, note) {
  return `<li><a href="#topic-${t.id}"><b>${esc(t.title)}</b><small>${esc(note)}</small></a></li>`;
}

export function searchBox() {
  const el = make(`<form class="search" role="search"><label><span class="vh">ابحث عن جهاز أو مكوّن أو دائرة</span>${icon('search')}<input type="search" placeholder="ابحث عن جهاز أو مكوّن أو دائرة" autocomplete="off"></label><ul class="results" hidden></ul></form>`);
  const input = $('input', el), list = $('ul', el);
  input.addEventListener('input', () => {
    const q = input.value.trim(), found = search(q).slice(0, 7);
    list.hidden = !q;
    list.innerHTML = found.map(t => t.added
      ? topicRow(t, t.section.title)
      : `<li><a href="#section-${t.section.id}" class="soon"><b>${esc(t.title)}</b><small>${esc(t.section.title)}، قيد الإعداد</small></a></li>`).join('')
      || `<li class="none">لا نتائج لـ«${esc(q)}». جرّب كلمة أعمّ مثل: محرك، ريليه، تيار.</li>`;
  });
  el.addEventListener('submit', e => { e.preventDefault(); const a = $('a', list); if (a) location.hash = a.getAttribute('href'); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && input.value) { e.stopPropagation(); input.value = ''; list.hidden = true; } });
  el.addEventListener('focusout', e => { if (!el.contains(e.relatedTarget)) setTimeout(() => { list.hidden = true; }, 150); });
  el.addEventListener('focusin', () => { list.hidden = !input.value.trim(); });
  return el;
}
