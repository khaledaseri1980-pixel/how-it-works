// اختبار الدرس (10 أسئلة) والاختبار النهائي للوحدة (40)، وهما في مسار التعلّم وحده، والشرح بعد كل جواب.
import { $, $$, esc, icon, make, rich } from '../ui.js';
import { loadPath, loadQuiz } from '../content.js';
import { store } from '../store.js';
import { afterStep, nameOf, nextOf, quizKey, stations } from '../step.js';
import { pageHead } from './parts.js';

export const mix = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** يُجتاز بثلثي الأسئلة. */
export const passed = (n, all) => n * 3 >= all * 2;
/** أسئلة النهائي: من كل درس بالتساوي، وإن قلّت أسئلة الوحدة أُكملت بمراجعة من الوحدات التي قبلها. */
export function pickFinal(g, k, Q, n = 40) {
  const out = [];
  for (let i = +k; i >= 0 && out.length < n; i--) {
    const l = mix(g.stages[i].s).map(x => mix(Q[x[0]]).map(q => [x, q]));
    for (let r = 0; r < 10; r++) for (const a of l) if (a[r] && out.length < n) out.push(a[r]);
  }
  return mix(out);
}
/** سؤال واحد وخياراته وشرح جوابه. judge(صحيح؟) عند الاختيار، وnext عند المتابعة. */
export function askOne(box, [q, o, why], at, all, judge, next) {
  const opts = mix(o);
  box.innerHTML = `<span>السؤال ${at + 1} من ${all}</span><span class="pbar"><i style="width:${at / all * 100}%"></i></span><h2>${rich(q)}</h2><div class="qopts">${opts.map(t => `<button type="button"><span>${rich(t)}</span></button>`).join('')}</div><div role="status"></div>`;
  $$('.qopts button', box).forEach((b, i) => b.addEventListener('click', () => {
    const ok = opts[i] === o[0]; judge(ok);
    $$('.qopts button', box).forEach((c, j) => { c.disabled = true; if (opts[j] === o[0]) { c.className = 'ok'; c.insertAdjacentHTML('beforeend', icon('check')); } else if (j === i) { c.className = 'bad'; c.insertAdjacentHTML('beforeend', icon('x')); } });
    $('[role=status]', box).innerHTML = `<div class="qwhy"><p><b>${ok ? 'صحيح.' : 'ليس هذا.'}</b> ${rich(why)}</p><button type="button" class="btn hot">${at + 1 < all ? 'السؤال التالي' : 'النتيجة'}</button></div>`;
    const n = $('.qwhy .btn', box); n.addEventListener('click', next); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
  }));
}
/** ما بدأه الزائر ولم يكمله، حتى يتابعه إن خرج ورجع. */
const left = {};
export default async function (id, k, j) {
  const [{ goals }, Q] = await Promise.all([loadPath(), loadQuiz()]), g = goals.find(x => x.id === id), s = g?.stages[k];
  if (!s) throw new Error('هذا الاختبار غير موجود.');
  const st = j == null ? null : s.s[j]; if (j != null && !st) throw new Error('هذا الاختبار غير موجود.');
  const here = st ? quizKey(st[0]) : `#path-${id}-${k}`, title = st ? `اختبار: ${nameOf(st)}` : `الاختبار النهائي: ${s.t}`, fresh = () => ({ qs: st ? mix(Q[st[0]]).map(q => [st, q]) : pickFinal(g, k, Q), at: 0, wrong: [] });
  const el = make(`<div>${pageHead({ path: [['#path', 'المسار التعليمي'], ['#path-' + id, g.t]], title })}<section><div class="wrap quizx" tabindex="-1"></div></section></div>`), box = $('.quizx', el);
  let { qs, at, wrong } = left[title + id] || fresh();
  const keep = () => { left[title + id] = { qs, at, wrong }; };
  const ask = () => askOne(box, qs[at][1], at, qs.length, ok => { if (!ok) wrong.push(qs[at][0]); }, () => { at++; keep(); at < qs.length ? ask() : end(); box.focus({ preventScroll: true }); });
  const end = () => {
    const n = qs.length - wrong.length, ok = passed(n, qs.length), back = [...new Set(wrong)]; delete left[title + id]; store.setGoal(id); if (ok) { store.setDone(here, true); if (st) store.setDone(st[0], true); }
    const nx = st ? afterStep(g, store.isDone, st[0]) : nextOf(stations(g), store.isDone, s.s.at(-1)[0]), last = nx?.startsWith('#path-'), to = nx && g.stages.flatMap(q => q.s).find(q => q[0] === nx);
    box.innerHTML = `<div class="qend"><h2>${n} من ${qs.length}. ${ok ? wrong.length ? `أحسنت، اجتزت ${st ? 'الدرس' : 'الوحدة'}` : 'ممتاز، كلها صحيحة' : 'راجع قليلًا ثم أعد المحاولة'}</h2>${ok ? '' : `<p>النجاح من ${Math.ceil(qs.length * 2 / 3)}.</p>`}${back.length ? `<p>يفيدك الرجوع إلى:</p><p class="lk">${back.map(x => `<a href="${x[0]}">${esc(nameOf(x))}</a>`).join('')}</p>` : ''}
      ${ok ? '' : '<button type="button" class="btn hot again">أعد الاختبار</button>'}<a class="btn${ok ? ' hot' : ' quiet'} fwd" href="${nx || '#path-' + id}">${last ? 'التالي: الاختبار النهائي للوحدة' : to ? `التالي: ${esc(nameOf(to))}` : ok ? 'أنهِ المسار' : 'العودة إلى المسار'}</a>${ok ? '<button type="button" class="btn quiet again">أعد الاختبار</button>' : ''}</div>`;
    $('.again', box).addEventListener('click', () => { ({ qs, at, wrong } = fresh()); ask(); box.focus({ preventScroll: true }); });
  };
  ask();
  return { el, title };
}
