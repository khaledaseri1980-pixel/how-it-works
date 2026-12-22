import { $, $$, esc, icon, make, rich } from '../ui.js';
import { loadCircuits, loadExperiments } from '../content.js';
import { store } from '../store.js';
import { circuitPanel } from '../engine/view.js';
import { pageHead } from '../pages/parts.js';
import { met } from './check.js';

export default async function (id) {
  const [{ items }, lib] = await Promise.all([loadExperiments(), loadCircuits()]);
  if (!id) {
    return { title: 'التجارب', el: make(`<div>${pageHead({ path: [['#lab', 'المختبر']], title: 'التجارب', ic: 'experiments', desc: 'كل تجربة سؤال ومهام قصيرة. عندما تحقق الشرط على الدائرة تكتشف المحاكاة ذلك وتشرح السبب.' })}
      <section><div class="wrap"><ul class="rows big">${items.map(x => `<li><a href="#lab-experiments-${x.id}"><b>${esc(x.title)}<span>${esc(x.ask)}</span></b><small>${store.expDone(x.id) ? 'مكتملة' : x.tasks.length === 2 ? 'مهمتان' : x.tasks.length + ' مهام'}</small></a></li>`).join('')}</ul></div></section></div>`) };
  }
  const i = items.findIndex(x => x.id === id), x = items[i];
  if (!x) throw new Error('هذه التجربة غير موجودة.');
  const next = items[i + 1];
  const el = make(`<div>${pageHead({ path: [['#lab', 'المختبر'], ['#lab-experiments', 'التجارب']], title: x.title, ic: 'experiments', desc: x.ask })}
    <section><div class="wrap exp"><div class="tasks"><h2>المهام</h2><ol>${x.tasks.map(t => `<li><span class="tick">${icon('check')}</span><div><b>${rich(t.t)}</b><p hidden>${rich(t.why)}</p></div></li>`).join('')}</ol>
    <p class="fin" role="status" hidden>اكتملت التجربة.</p>${next ? `<a class="btn" href="#lab-experiments-${next.id}">التجربة التالية: ${esc(next.title)}</a>` : '<a class="btn" href="#lab-builder">ابنِ دائرتك بنفسك</a>'}</div><div class="rig"></div></div></section></div>`);
  const lis = $$('.tasks li', el); let k = 0, armed = false;
  const paint = () => lis.forEach((li, n) => { li.className = n < k ? 'done' : n === k ? 'now' : ''; $('p', li).hidden = n >= k; });
  const onFrame = c => {
    const t = x.tasks[k]; if (!t) return;
    armed ||= !t.before || met(c, t.before);
    if (!armed || !met(c, t.check)) return;
    k++; armed = false; paint();
    if (k === x.tasks.length) { store.finishExp(id); $('.fin', el).hidden = false; }
  };
  $('.rig', el).append(circuitPanel(lib[x.circuit], { onFrame })); paint();
  return { el, title: x.title };
}
