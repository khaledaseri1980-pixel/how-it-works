import { $, esc, make, rich } from '../ui.js';
import { loadCircuits, loadExperiments } from '../content.js';
import { circuitPanel } from '../engine/view.js';
import { pageHead } from '../pages/parts.js';

export default async function (id) {
  const [{ items }, lib] = await Promise.all([loadExperiments(), loadCircuits()]);
  if (!id) {
    return { title: 'التجارب التفاعلية', el: make(`<div>${pageHead({ path: [['#lab', 'المختبر']], title: 'التجارب التفاعلية', desc: 'كل تجربة تجيب عن سؤال واحد: دائرة تتحكم في قيمها، وخطوات مقترحة، وتفسير ما تراه.' })}
      <section><div class="wrap"><ul class="rows big">${items.map(x => `<li><a href="#lab-experiments-${x.id}"><b>${esc(x.title)}<span>${esc(x.ask)}</span></b></a></li>`).join('')}</ul></div></section></div>`) };
  }
  const i = items.findIndex(x => x.id === id), x = items[i];
  if (!x) throw new Error('هذه التجربة غير موجودة.');
  const next = items[i + 1];
  const el = make(`<div>${pageHead({ path: [['#lab', 'المختبر'], ['#lab-experiments', 'التجارب التفاعلية']], title: x.title, desc: x.ask })}
    <section><div class="wrap exp"><div class="tasks">${x.predict ? `<div class="guess"><h2>توقّع قبل أن تجرّب</h2><p>${esc(x.predict.q)}</p>${x.predict.o.map((o, k) => `<button type="button" class="btn quiet" data-k="${k}" aria-pressed="false">${esc(o)}</button>`).join('')}<p class="say" role="status"></p></div>` : ''}<h2>خطوات التجربة</h2><ol>${x.tasks.map(t => `<li><b>${rich(t.t)}</b><p>${rich(t.why)}</p></li>`).join('')}</ol>
    ${next ? `<a class="btn" href="#lab-experiments-${next.id}">التجربة التالية: ${esc(next.title)}</a>` : '<a class="btn" href="#lab-builder">ابنِ دائرتك بنفسك</a>'}</div><div class="rig"></div></div></section></div>`);
  $('.rig', el).append(circuitPanel(lib[x.circuit]));
  const guess = $('.guess', el);
  guess?.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    for (const o of guess.querySelectorAll('button')) o.setAttribute('aria-pressed', o === b);
    $('.say', guess).textContent = +b.dataset.k === x.predict.a ? '✅ توقعك صحيح. الآن أثبته بالتجربة.' : '🔎 ليس كذلك. نفّذ الخطوات وشاهد ما يحدث.';
  });
  return { el, title: x.title };
}
