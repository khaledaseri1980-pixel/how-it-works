// اختبار نهاية المرحلة، وهو في مسار التعلّم وحده: سؤال عن كل محطة، والشرح بعد كل جواب.
import { $, $$, esc, icon, make, rich } from '../ui.js';
import { loadPath, loadQuiz } from '../content.js';
import { store } from '../store.js';
import { nameOf, nextOf, stations } from '../step.js';
import { pageHead } from './parts.js';

const mix = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** يُجتاز بثلثي الأسئلة. */
export const passed = (n, all) => n * 3 >= all * 2;
export default async function (id, k) {
  const [{ goals }, Q] = await Promise.all([loadPath(), loadQuiz()]), g = goals.find(x => x.id === id), s = g?.stages[k - 1];
  if (!s) throw new Error('هذا الاختبار غير موجود.');
  const here = `#path-${id}-${k}`, qs = s.s.filter(x => Q[x[0]]), title = `اختبر فهمك: ${s.t}`;
  const el = make(`<div>${pageHead({ path: [['#path', 'مسار التعلّم'], ['#path-' + id, g.t]], title })}<section><div class="wrap quizx" tabindex="-1"></div></section></div>`), box = $('.quizx', el);
  let at = 0, wrong = [];
  const ask = () => {
    const x = qs[at], [q, o, why] = Q[x[0]], opts = mix(o);
    box.innerHTML = `<span>السؤال ${at + 1} من ${qs.length}</span><span class="pbar"><i style="width:${at / qs.length * 100}%"></i></span><h2>${rich(q)}</h2><div class="qopts">${opts.map(t => `<button type="button"><span>${rich(t)}</span></button>`).join('')}</div><div role="status"></div>`;
    $$('.qopts button', box).forEach((b, i) => b.addEventListener('click', () => {
      const ok = opts[i] === o[0]; if (!ok) wrong.push(x);
      $$('.qopts button', box).forEach((c, j) => { c.disabled = true; if (opts[j] === o[0]) { c.className = 'ok'; c.insertAdjacentHTML('beforeend', icon('check')); } else if (j === i) { c.className = 'bad'; c.insertAdjacentHTML('beforeend', icon('x')); } });
      $('[role=status]', box).innerHTML = `<div class="qwhy"><p><b>${ok ? 'صحيح.' : 'ليس هذا.'}</b> ${rich(why)}</p><button type="button" class="btn hot">${at + 1 < qs.length ? 'السؤال التالي' : 'النتيجة'}</button></div>`;
      const n = $('.qwhy .btn', box); n.addEventListener('click', () => { at++; at < qs.length ? ask() : end(); box.focus({ preventScroll: true }); }); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
    }));
  };
  const end = () => {
    const n = qs.length - wrong.length, ok = passed(n, qs.length); store.setGoal(id); if (ok) store.setDone(here, true);
    const nx = nextOf(stations(g), store.isDone, s.s.at(-1)[0]), to = nx && g.stages.flatMap(q => q.s).find(q => q[0] === nx);
    box.innerHTML = `<div class="qend"><h2>${n} من ${qs.length}. ${ok ? wrong.length ? 'أحسنت، اجتزت المرحلة' : 'ممتاز، كلها صحيحة' : 'راجع قليلًا ثم أعد المحاولة'}</h2>${wrong.length ? `<p>يفيدك الرجوع إلى:</p><p class="lk">${wrong.map(x => `<a href="${x[0]}">${esc(nameOf(x))}</a>`).join('')}</p>` : ''}
      ${ok ? '' : '<button type="button" class="btn hot again">أعد الاختبار</button>'}<a class="btn${ok ? ' hot' : ' quiet'} fwd" href="${nx || '#path-' + id}">${to ? `التالي: ${esc(nameOf(to))}` : ok ? 'أنهِ المسار' : 'العودة إلى المسار'}</a>${ok ? '<button type="button" class="btn quiet again">أعد الاختبار</button>' : ''}</div>`;
    $('.again', box).addEventListener('click', () => { at = 0; wrong = []; ask(); box.focus({ preventScroll: true }); });
  };
  ask();
  return { el, title };
}
