// اكتشف العطل: دائرة فيها عطل واحد، تقيس بالفولتميتر وتحدد القطعة. داخل المسار التعليمي وحده.
import { $, $$, esc, make, rich } from '../ui.js';
import { store } from '../store.js';
import { CONTROL } from '../lab/control-data.js';
import { FAULTS, plant } from '../lab/faults.js';
import { ladder } from '../lab/ladder.js';
import { Sim, isOut } from '../lab/relay.js';
import { pageHead } from './parts.js';

const T = 'اكتشف العطل', key = i => 'trace:' + i;
export default async function (id) {
  const up = [['#path', 'المسار التعليمي']];
  if (!id) {
    const n = FAULTS.filter((_, i) => store.isDone(key(i))).length;
    return { title: T, el: make(`<div>${pageHead({ path: up, title: T, desc: 'في كل دائرة قطعة واحدة معطلة. شغّلها، وقس الجهد، ثم حدد القطعة.' })}<section><div class="wrap ctlp">
      <div><h2>طريقة الفني</h2><ol class="why"><li><span>شغّل الدائرة وتأكد من الشكوى بنفسك.</span></li><li><span>اعرف الملف الذي لا يعمل كما يجب، واتبع طريقه من الأعلى.</span></li><li><span>قس قبل كل تماس وبعده. إذا دخل الجهد ولم يخرج من تماس يجب أن يكون مغلقًا، فهو المعطل.</span></li><li><span>إذا وصل الجهد إلى الملف ولم يتحرك، فالملف هو المعطل.</span></li></ol></div>
      <p>وجدت ${n} من ${FAULTS.length}.</p><div class="cgrid tlist">${FAULTS.map((f, i) => `<a href="#trace-${i + 1}"><b>العطل ${i + 1}</b><small>${esc(f.say)}</small>${store.isDone(key(i)) ? '<small class="ok">وجدته</small>' : ''}</a>`).join('')}</div></div></section></div>`) };
  }
  const i = id - 1, f = FAULTS[i]; if (!f) throw new Error('هذا التمرين غير موجود.');
  const x = CONTROL.find(x => x.id === f.p), s = new Sim(x), bad = plant(s, f); s.reset(); s.begin(); s.blind = true; s.probe = [];
  const auto = new Set(x.auto || []), field = [...new Set([...s.main, ...s.rungs.flatMap(r => r.path)].flat(2).map(k => k.n))].filter(n => !isOut(n) && !/^F/.test(n) && !auto.has(n));
  const el = make(`<div>${pageHead({ path: [...up, ['#trace', T]], title: `العطل ${id}`, desc: x.t })}<section><div class="wrap ctlp"><p class="lsay"><b>الشكوى:</b> ${esc(f.say)}</p>
    <div class="ctlstage"><div class="lscroll sheet blind" tabindex="0" role="region" aria-label="دائرة التحكم"></div><div class="lside"><button type="button" class="btn quiet lzoom" aria-pressed="false">كبّر المخطط</button>
      <div class="ltogs">${field.map(n => `<button type="button" data-n="${n}">${esc(x.names[n] || '')} <b>${n}</b></button>`).join('')}<button type="button" class="again">ابدأ من جديد</button></div>
      <p class="hint">المس تماسًا أو ملفًا في المخطط لتقيس الجهد عنده. المخطط يرسم كل تماس كما ينبغي أن يكون، لا كما هو فعلًا. الزر هنا يبقى مضغوطًا حتى تلمسه ثانية، لتقيس وهو مضغوط.</p>
      <div class="meas" role="status"><p>لم تقس شيئًا بعد.</p></div><button type="button" class="btn quiet tell">اشرح سبب العطل</button></div></div>
    <p class="pnext"><a class="btn quiet" href="#trace">كل الأعطال</a><a class="btn quiet" href="#control-${x.id}">الدائرة السليمة</a></p></div></section></div>`);
  const host = $('.ctlstage .lscroll', el), out = $('.meas', el); let sel = null, sig = '', won = false, tries = 0;
  const volt = v => v ? '230 فولت' : 'صفر';
  const name = n => n[0] === 'T' ? 'المؤقت ' + n : n[0] === 'K' ? 'الكونتاكتور ' + n : n[0] === 'F' ? 'الحماية ' + n : `${x.names[n] || ''} ${n}`;
  const story = () => `<p class="keep"><b>القطعة المعطلة:</b> ${bad.n ? `تماس ${name(bad.n)}، وهو مظلل في المخطط` : `ملف ${name(bad)}، وهو مظلل في المخطط`}.</p>${[['ما الذي ينبغي أن يحدث', f.ok], ['ما الذي يحدث هنا', f.why], ['لماذا تلفت', f.root], ['كيف تتأكد بالقياس', bad.n ? (f.v ? 'قس قبل التماس وبعده وهو يجب أن يكون مفتوحًا. إن وجدت 230 فولت في الجهتين فهو ملتصق.' : f.hold ? 'اضغط S1 ترَ كل شيء يعمل. ارفعه، فيبقى الجهد قبل تماس K1 ولا يخرج منه.' : 'شغّل الدائرة، ثم قس قبل التماس وبعده وهو يجب أن يكون مغلقًا. 230 فولت قبله وصفر بعده يعني أنه لا يلامس.') : 'اضغط الزر وقس على الملف. إن وجدت 230 فولت ولم يتحرك فالملف مقطوع.'], ['الإصلاح', f.do]].map(([h, p]) => `<h3>${h}</h3><p>${rich(p)}</p>`).join('')}${FAULTS[i + 1] ? `<a class="btn hot" href="#trace-${i + 2}">العطل التالي</a>` : ''}`;
  const reveal = head => { won = true; sel = null; out.innerHTML = `<h2>${head}</h2>${story()}`; paint(true); $('.tell', el).hidden = true; };
  const show = () => {
    if (won || sel === null) return; const [k, a, b] = s.probe[sel], n = k.n || k;
    out.innerHTML = `<table class="cmp"><tbody>${k.n ? `<tr><th scope="row">قبل ${n}</th><td>${volt(a)}</td></tr><tr><th scope="row">بعد ${n}</th><td>${volt(b)}</td></tr>` : `<tr><th scope="row">على طرف ${n}</th><td>${volt(a)}</td></tr><tr><th scope="row">حاله</th><td>${s.out[n] ? 'يعمل' : n[0] === 'T' && s.left(n) > 0 ? 'يعد' : 'لا يعمل'}</td></tr>`}</tbody></table><button type="button" class="btn hot is">هذا هو المعطل</button><p class="no2"></p>`;
  };
  const paint = force => {
    const g = s.key(); if (!force && g === sig) return; sig = g; const c = out.querySelector('.no2')?.textContent; s.probe = []; host.innerHTML = ladder(s);
    $$('[data-k]', host).forEach(q => { const k = s.probe[+q.dataset.k][0]; q.classList.toggle('sel', +q.dataset.k === sel); q.classList.toggle('bad', won && k === bad); q.setAttribute('tabindex', 0); q.setAttribute('role', 'button'); q.setAttribute('aria-label', 'قس عند ' + q.dataset.d); });
    $$('[data-n]', el).forEach(b => b.setAttribute('aria-pressed', !!s.dev[b.dataset.n])); show(); if (c && $('.no2', out)) $('.no2', out).textContent = c;
  };
  const pick = q => { sel = +q.dataset.k; if ($('.no2', out)) $('.no2', out).textContent = ''; paint(true); };
  el.addEventListener('click', e => {
    const q = e.target.closest('[data-k]'), b = e.target.closest('button'); if (q) return pick(q); if (!b) return;
    if (b.classList.contains('tell')) { reveal('سبب العطل'); out.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else if (b.classList.contains('lzoom')) { const z = host.classList.toggle('zoom'); b.textContent = z ? 'أظهره كاملًا' : 'كبّر المخطط'; b.setAttribute('aria-pressed', z); }
    else if (b.classList.contains('again')) { s.reset(); s.begin(); paint(true); }
    else if (b.dataset.n) { const n = b.dataset.n; s.dev[n] = !s.dev[n]; paint(true); }
    else if (b.classList.contains('is')) {
      const k = s.probe[sel][0];
      if (k === bad) { store.setDone(key(i), true); reveal('وجدته'); }
      else { tries++; $('.no2', out).textContent = tries > 2 ? `ليس هو. تلميح: اتبع طريق ${f.dif} من الأعلى، والشكوى حاصلة أمامك.` : 'ليس هو. هذه القطعة تفعل ما ينبغي لها.'; }
    }
  });
  el.addEventListener('keydown', e => { const q = e.target.closest('[data-k]'); if (q && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const d = q.dataset.k; pick(q); $(`[data-k="${d}"]`, host)?.focus({ preventScroll: true }); } });
  let last = 0, inDom = false; const frame = now => { if (el.isConnected) inDom = true; else if (inDom) return; requestAnimationFrame(frame); const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now; for (let r = dt; r > 0.001; r -= 0.02) s.step(Math.min(r, 0.02)); paint(); };
  el.forPrint = copy => { $('.lsay', copy)?.replaceWith(make(`<p><b>الشكوى:</b> ${esc(f.say)}</p>`)); $('.lside', copy).replaceWith(make(`<div><h2>سبب العطل</h2>${story()}</div>`)); };
  paint(true); requestAnimationFrame(frame);
  return { el, title: `العطل ${id}` };
}
