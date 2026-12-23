// تحديد المستوى: ستة أسئلة من أسئلة المسار نفسها، ثم اقتراح أين تبدأ. داخل المسار التعليمي وحده.
import { $, $$, esc, make } from '../ui.js';
import { loadPath, loadQuiz } from '../content.js';
import { store } from '../store.js';
import { askOne, mix } from './quiz.js';
import { pageHead } from './parts.js';

export const TIERS = [['#zero-circuit', '#zero-switch', '#zero-three'], ['#topic-ohms-law', '#topic-series-parallel', '#topic-power-energy']];
/** رقم الوحدة التي يبدأ منها: من كل ثلاثة أسئلة يكفي جوابان، ولا تُحسب الثانية إن لم تُجتز الأولى. */
export const startAt = ([a, b]) => a < 2 ? 0 : b < 2 ? 1 : 2;
const SAY = ['سنشرح لك كل شيء من أوله، بلا معرفة سابقة.', 'تعرف معنى الدائرة وأجزاءها، فابدأ من الأساس.', 'الأساس عندك جيد، فادخل في التفاصيل مباشرة.'];

export default async function () {
  const [{ goals }, Q] = await Promise.all([loadPath(), loadQuiz()]);
  const el = make(`<div>${pageHead({ path: [['#path', 'المسار التعليمي']], title: 'من أين أبدأ؟', desc: 'ستة أسئلة قصيرة، ثم نقترح لك نقطة البداية. لا نجاح فيها ولا رسوب.' })}<section><div class="wrap quizx" tabindex="-1"></div></section></div>`), box = $('.quizx', el);
  const intro = () => {
    box.innerHTML = `<h2>ما الذي يهمك أكثر؟</h2><div class="qopts">${goals.map(g => `<button type="button" data-g="${g.id}"><span><b>${esc(g.t)}</b><br>${esc(g.d)}</span></button>`).join('')}</div>`;
    $$('button', box).forEach(b => b.addEventListener('click', () => run(goals.find(g => g.id === b.dataset.g))));
  };
  const run = g => {
    const qs = TIERS.flatMap((t, k) => t.map(h => [k, mix(Q[h])[0]])), got = [0, 0];
    let at = 0;
    const next = () => {
      if (at === qs.length || (at === 3 && got[0] < 2)) return end(g, startAt(got));
      const [k, q] = qs[at];
      askOne(box, q, at, qs.length, ok => { got[k] += ok; }, () => { at++; next(); box.focus({ preventScroll: true }); });
    };
    next();
  };
  const end = (g, n) => {
    const s = g.stages[n], skip = g.stages.slice(0, n);
    box.innerHTML = `<div class="qend"><h2>ابدأ من «${esc(s.t)}»</h2><p>${SAY[n]}</p>${n ? `<p class="hint">عند البدء سنضع علامة «أنهيتها» على: ${skip.map(x => esc(x.t)).join('، ')}. وتستطيع إزالتها والرجوع إليها في أي وقت.</p>` : ''}
      <a class="btn hot go1" href="${s.s[0][0]}">ابدأ مسار «${esc(g.t)}»</a><a class="btn quiet" href="#path-${g.id}">أرني المسار كاملًا</a><button type="button" class="btn quiet again">أعد الأسئلة</button></div>`;
    $('.go1', box).addEventListener('click', () => {
      store.setGoal(g.id);
      skip.forEach((x, i) => { x.s.forEach(y => store.setDone(y[0], true)); store.setDone(`#path-${g.id}-${i}`, true); });
    });
    $('.again', box).addEventListener('click', intro);
  };
  intro();
  return { el, title: 'من أين أبدأ؟' };
}
