// يربط الصفحات بالمسار الذي اختاره الزائر: في آخر كل محطة زر واحد ينقله إلى التالية.
import { $, esc, make } from './ui.js';
import { loadPath, loadSimple, topicMeta } from './content.js';
import { store } from './store.js';
import { REAL_AT } from './visuals/real-map.js';
import { realCard } from './visuals/real.js';

export const stations = g => g.stages.flatMap(s => s.s.map(x => x[0]));
export const nameOf = x => x[1] || topicMeta(x[0].slice(7)).title;
export const minsOf = x => x[0].startsWith('#topic-') ? topicMeta(x[0].slice(7)).mins : x[0].startsWith('#zero-') ? 2 : 5;
/** المحطة التي تنتمي إليها الصفحة: المطابقة تمامًا، ثم الأطول بداية (‏start-3 من start). */
export const stationOf = (list, hash) => { const h = '#' + hash; return list.includes(h) ? h : list.filter(s => h.startsWith(s + '-')).sort((a, b) => b.length - a.length)[0]; };
/** أول محطة لم تنتهِ بعد هذه، ثم أول ما فات قبلها، أو لا شيء إن اكتمل المسار. */
export function nextOf(list, done, from) { const i = list.indexOf(from), o = [...list.slice(i + 1), ...list.slice(0, i + 1)]; return o.find(h => h !== from && !done(h)); }
/** علامة اجتياز اختبار الدرس، وتُحسب في كل المسارات. */
export const quizKey = h => 'quiz' + h;
/** رابط اختبار الدرس داخل المسار. */
export const quizOf = (g, h) => { const i = g.stages.findIndex(s => s.s.some(x => x[0] === h)); return `#path-${g.id}-${i}-${g.stages[i].s.findIndex(x => x[0] === h)}`; };
/** بعد آخر محطة في الوحدة يأتي اختبارها النهائي إن لم يُجتز، ثم المحطة التالية. */
export function afterStep(g, done, at) {
  const i = g.stages.findIndex(s => s.s.some(x => x[0] === at)), quiz = `#path-${g.id}-${i}`;
  return i >= 0 && !done(quiz) && g.stages[i].s.every(x => x[0] === at || done(x[0])) ? quiz : nextOf(stations(g), done, at);
}
export async function placeStep(el, hash) {
  // مشهد الواقع يظهر في كل موضوع، وفي بقية الصفحات داخل المسار فقط
  const show = at => { const real = REAL_AT[at], under = $('.simple', el) || $('.phead', el); if (real && under && '#' + hash === at && !$('.real', el)) under.after(realCard(...real)); };
  if (hash.startsWith('topic-')) show('#' + hash);
  if (!store.goal()) return;
  const g = (await loadPath().catch(() => null))?.goals.find(x => x.id === store.goal()); if (!g) return;
  const list = stations(g), at = stationOf(list, hash); if (!at) return;
  const nx = afterStep(g, store.isDone, at), quiz = nx?.startsWith('#path-'), all = g.stages.flatMap(s => s.s), n = list.indexOf(at) + 1, tested = store.isDone(quizKey(at));
  const box = make(`<section class="pstep"><div class="wrap"><p><span>${esc(g.t)}: المحطة ${n} من ${list.length}</span><a href="#path-${g.id}">المسار كله</a></p><span class="pbar"><i style="width:${n / list.length * 100}%"></i></span>${tested ? '' : `<a class="btn hot" href="${quizOf(g, at)}">اختبر الدرس: 10 أسئلة</a>`}<a class="btn ${tested ? 'hot' : 'quiet'} fwd" href="${nx || '#path-' + g.id}">${quiz ? 'فهمتها، الاختبار النهائي للوحدة' : nx ? `فهمتها، التالي: ${esc(nameOf(all.find(x => x[0] === nx)))}` : 'فهمتها، أنهِ المسار'}</a></div></section>`);
  $('.fwd', box).addEventListener('click', () => store.setDone(at, true));
  const plain = (await loadSimple().catch(() => ({})))[at], head = $('.phead', el);
  if (plain && head && !at.startsWith('#topic-')) head.after(make(`<aside class="simple"><div class="wrap"><p><b>ببساطة:</b> ${esc(plain)} <a href="#zero">راجع الأساسيات</a></p></div></aside>`));
  show(at);
  const old = $('.after', el); old ? old.replaceWith(box) : el.append(box);
}
