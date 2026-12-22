import { $, esc, make } from '../ui.js';
import { loadTopic, topics } from '../content.js';
import { quiz, shuffle } from '../quiz.js';
import { store } from '../store.js';
import { pageHead } from './parts.js';

export default async function () {
  const all = (await Promise.all(topics.map(t => loadTopic(t.id)))).flatMap(d => d.quiz);
  const el = make(`<div>${pageHead({ title: 'اختبار شامل', desc: 'ثمانية أسئلة مختلطة من كل المواضيع المتاحة، أو اختبر موضوعًا بعينه.' })}
    <section><div class="wrap qpage"><div class="mix"></div><aside><h2>حسب الموضوع</h2><ul class="rows">${topics.map(t => { const s = store.score(t.id); return `<li><a href="#topic-${t.id}"><b>${esc(t.title)}</b><small>${s == null ? 'لم تختبره بعد' : `أفضل نتيجة ${Math.round(s * 100)}%`}</small></a></li>`; }).join('')}</ul></aside></div></section></div>`);
  const mix = () => $('.mix', el).replaceChildren(quiz(shuffle(all).slice(0, 8), { again: mix }));
  mix();
  return { el, title: 'اختبار شامل' };
}
