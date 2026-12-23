// يربط الصفحات بالمسار الذي اختاره الزائر: في آخر كل محطة زر واحد ينقله إلى التالية.
import { $, esc, make } from './ui.js';
import { loadPath, topicMeta } from './content.js';
import { store } from './store.js';

export const stations = g => g.stages.flatMap(s => s.s.map(x => x[0]));
export const nameOf = x => x[1] || topicMeta(x[0].slice(7)).title;
export const minsOf = x => x[0].startsWith('#topic-') ? topicMeta(x[0].slice(7)).mins : 5;
/** المحطة التي تنتمي إليها الصفحة: المطابقة تمامًا، ثم الأطول بداية (‏start-3 من start). */
export const stationOf = (list, hash) => { const h = '#' + hash; return list.includes(h) ? h : list.filter(s => h.startsWith(s + '-')).sort((a, b) => b.length - a.length)[0]; };
/** أول محطة لم تنتهِ بعد هذه، ثم أول ما فات قبلها، أو لا شيء إن اكتمل المسار. */
export function nextOf(list, done, from) { const i = list.indexOf(from), o = [...list.slice(i + 1), ...list.slice(0, i + 1)]; return o.find(h => h !== from && !done(h)); }
export async function placeStep(el, hash) {
  const g = (await loadPath().catch(() => null))?.goals.find(x => x.id === store.goal()); if (!g) return;
  const list = stations(g), at = stationOf(list, hash); if (!at) return;
  const nx = nextOf(list, store.isDone, at), all = g.stages.flatMap(s => s.s), n = list.indexOf(at) + 1;
  const box = make(`<section class="pstep"><div class="wrap"><p><span>${esc(g.t)}: المحطة ${n} من ${list.length}</span><a href="#path-${g.id}">المسار كله</a></p><span class="pbar"><i style="width:${n / list.length * 100}%"></i></span><a class="btn hot" href="${nx || '#path-' + g.id}">${nx ? `فهمتها، التالي: ${esc(nameOf(all.find(x => x[0] === nx)))}` : 'فهمتها، أنهِ المسار'}</a></div></section>`);
  $('.btn', box).addEventListener('click', () => store.setDone(at, true));
  const old = $('.after', el); old ? old.replaceWith(box) : el.append(box);
}
