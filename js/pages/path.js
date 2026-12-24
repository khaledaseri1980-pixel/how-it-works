// مسار التعلّم: تختار هدفك، فيظهر من أين تبدأ، وما بعده، وأين تنتهي.
import { $, $$, esc, icon, make } from '../ui.js';
import { loadPath } from '../content.js';
import { store } from '../store.js';
import { minsOf, nameOf, nextOf, quizKey, stations } from '../step.js';
import { pageHead } from './parts.js';

const T = 'المسار التعليمي', share = l => l.filter(store.isDone).length;
const hours = m => { const h = Math.round(m / 60); return m < 90 ? `نحو ${Math.round(m / 10) * 10} دقيقة` : h < 3 ? 'نحو ساعتين' : `نحو ${h} ساعات`; }, count = (n, few, many) => n === 2 && few === 'دقائق' ? 'دقيقتان' : `${n} ${n > 10 ? many : few}`;
/** بطاقات الأهداف، وتظهر في الرئيسية أيضًا. */
export const goalCards = goals => `<ul class="goals">${goals.map(g => { const l = stations(g), n = share(l), m = g.stages.flatMap(s => s.s).reduce((a, x) => a + minsOf(x), 0);
  return `<li><a href="#path-${g.id}"${store.goal() === g.id ? ' class="on"' : ''}><span class="gic">${icon(g.icon)}</span><span><b>${esc(g.t)}</b><small>${esc(g.d)}</small><small>${n ? `أنهيت ${n} من ${l.length}` : `${l.length} محطة، ${hours(m)}`}</small>${n ? `<span class="pbar"><i style="width:${n / l.length * 100}%"></i></span>` : ''}</span>${icon('go')}</a></li>`; }).join('')}</ul>`;

export default async function (id) {
  const { goals } = await loadPath(), g = goals.find(x => x.id === id);
  if (id && !g) throw new Error('هذا المسار غير موجود.');
  if (!g) return { title: T, el: make(`<div>${pageHead({ title: 'ما هدفك من التعلّم؟', desc: 'اختر واحدًا، ونوجّهك محطة بعد محطة حتى النهاية.' })}<section><div class="wrap">${goalCards(goals)}<div class="two2 aids">${[['start', '#level', 'لا تدري من أين تبدأ؟', 'ستة أسئلة تقترح لك نقطة البداية'], ['terms', '#cards', 'بطاقات المراجعة', 'ثبّت معاني المصطلحات، عشرًا في كل مرة'], ['fix', '#trace', 'اكتشف العطل', 'دوائر فيها قطعة معطلة، تقيسها وتحددها']].map(([ic, h, b, t]) => `<a class="cont" href="${h}">${icon(ic)}<span><b>${b}</b><small>${t}</small></span>${icon('go')}</a>`).join('')}</div></div></section></div>`) };
  const el = make(`<div>${pageHead({ path: [['#path', T]], title: g.t, desc: `${g.d} ${g.who}` })}<section><div class="wrap pathx"></div></section></div>`), box = $('.pathx', el);
  const paint = keep => {
    const l = stations(g), all = g.stages.flatMap(s => s.s), n = share(l), nx = nextOf(l, store.isDone), open = keep || [g.stages.findIndex(s => s.s.some(x => x[0] === nx))];
    box.innerHTML = `<div class="pnow"><span>${n} من ${l.length} محطة</span><span class="pbar"><i style="width:${n / l.length * 100}%"></i></span>${nx ? `<a class="btn hot go1" href="${nx}">${n ? 'تابع' : 'ابدأ'}: ${esc(nameOf(all.find(x => x[0] === nx)))}</a>` : ''}</div>
      ${g.stages.map((s, i) => { const d = s.s.filter(x => store.isDone(x[0])).length; return `<details class="pstage${d === s.s.length ? ' all' : ''}"${open.includes(i) ? ' open' : ''}><summary><b class="num">${i}</b><span><b>${esc(s.t)}</b><small>${d ? `أنهيت ${d} من ${s.s.length}` : count(s.s.length, 'محطات', 'محطة')}</small></span></summary><ol>${s.s.map((x, j) => `<li${x[0] === nx ? ' class="next"' : ''}><button type="button" class="tick" data-h="${x[0]}" aria-pressed="${store.isDone(x[0])}" aria-label="أنهيت ${esc(nameOf(x))}"><i>${icon('check')}</i></button><a href="${x[0]}"><b>${esc(nameOf(x))}</b><small>${esc(x[2])} ${count(minsOf(x), 'دقائق', 'دقيقة')}</small></a><a class="qz${store.isDone(quizKey(x[0])) ? ' ok' : ''}" href="#path-${g.id}-${i}-${j}" aria-label="اختبار ${esc(nameOf(x))}${store.isDone(quizKey(x[0])) ? '، اجتزته' : ''}">${store.isDone(quizKey(x[0])) ? icon('check') : ''}اختبار</a></li>`).join('')}<li>${store.isDone(`#path-${g.id}-${i}`) ? `<span class="qok">${icon('check')}</span>` : `<span class="qok no">${icon('faq')}</span>`}<a href="#path-${g.id}-${i}"><b>الاختبار النهائي للوحدة</b><small>${store.isDone(`#path-${g.id}-${i}`) ? 'اجتزته، ويمكنك إعادته' : '40 سؤالًا مع شرح كل جواب'}</small></a></li></ol>${i || d === s.s.length ? '' : '<p class="pskip"><button type="button" class="btn quiet skipz">أعرف هذه الأساسيات، تخطَّها</button></p>'}<p class="pcan"><b>بعدها:</b> ${esc(s.can)}</p></details>`; }).join('')}
      <div class="pend"><h2>${nx ? 'خط النهاية' : 'أنهيت المسار'}</h2><p>${esc(g.end)}</p>${nx ? '' : `<p class="lk">${g.next.map(k => `<a href="#path-${k}">${esc(goals.find(q => q.id === k).t)}</a>`).join('')}</p>`}</div>`;
  };
  // اختيار المسار يحدث عند السير فيه، لا بمجرد تصفحه
  box.addEventListener('click', e => {
    if (e.target.closest('.skipz')) { store.setGoal(g.id); [...g.stages[0].s.map(x => x[0]), `#path-${g.id}-0`].forEach(h => store.setDone(h, true)); paint(); return; }
    const t = e.target.closest('.tick'); if (e.target.closest('li a, .go1')) return store.setGoal(g.id); if (!t) return;
    const h = t.dataset.h, i = $$('.tick', box).indexOf(t); store.setGoal(g.id); store.setDone(h, !store.isDone(h)); paint($$('.pstage', box).flatMap((d, k) => d.open ? [k] : [])); $$('.tick', box)[i].focus({ preventScroll: true });
  });
  paint();
  return { el, title: `${T}: ${g.t}` };
}
