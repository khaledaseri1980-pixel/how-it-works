// «طبّق ما فهمت» في كل موضوع: مهمة آمنة في البيت، ووضع عرض للمعلم، وورقة ملخص للطباعة.
import { $, eq, esc, icon, make, rich } from '../ui.js';
import { storyHtml } from '../gloss.js';
import { figures } from '../figures.js';

/** t الموضوع، d محتواه، v رسمه، task المهمة، plain الجملة المبسطة، zero شرح من الصفر. */
export function applyBox(el, { t, d, v, task, plain, zero }) {
  const box = make(`<div class="apply"><details class="from0"><summary>جرّب بنفسك</summary><p>${esc(task.do)}</p>
    <details class="saw"><summary>ماذا ستلاحظ؟ ولماذا؟</summary><p>${esc(task.see)}</p><p>${esc(task.why)}</p></details>
    <p class="hint">لا تفتح جهازًا كهربائيًا ولا تلمس سلكًا مكشوفًا.</p></details>
    <div class="applyb"><button type="button" class="btn quiet print">${icon('print')}ورقة للطباعة</button></div></div>`);
  $('.print', box).addEventListener('click', () => paper({ t, d, v, task, plain, zero }));
  return box;
}

/** زر «عرض المعلم» في رأس الصفحة بجانب «حفظ». */
export function showButton(el, t) {
  const b = make(`<button type="button" class="btn icon show">${icon('play')}<span>عرض المعلم</span></button>`);
  b.addEventListener('click', () => present(el, t));
  return b;
}

/** ينقل الرسم وخطواته نفسها إلى نافذة تملأ الشاشة، ثم يعيدها إلى مكانها عند الإغلاق. */
function present(el, t) {
  const panel = $('.stick .vpanel', el), home = panel.parentNode;
  const dlg = make(`<dialog class="showx" aria-label="عرض المعلم"><header><h2>${esc(t.title)}</h2><button type="button" class="btn quiet out">${icon('x')}إنهاء العرض</button></header></dialog>`);
  const full = () => { if (!document.fullscreenElement) dlg.close(); };
  const gone = () => dlg.close();
  dlg.append(panel); el.append(dlg); dlg.showModal(); $('.next', panel)?.focus();
  document.documentElement.requestFullscreen?.().then(() => { if (dlg.open) document.addEventListener('fullscreenchange', full); else document.exitFullscreen(); }).catch(() => {});
  addEventListener('hashchange', gone);
  $('.out', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('keydown', e => {
    if (e.target.matches('input')) return;   // الأسهم تحرك المنزلق
    const b = { ArrowLeft: '.next', PageDown: '.next', ArrowRight: '.prev', PageUp: '.prev' }[e.key];
    if (b) { e.preventDefault(); $(b, panel)?.click(); }
  });
  dlg.addEventListener('close', () => {
    document.removeEventListener('fullscreenchange', full); removeEventListener('hashchange', gone);
    home.append(panel); dlg.remove();
    if (document.fullscreenElement) document.exitFullscreen();
    $('.show', el)?.focus({ preventScroll: true });
  });
}

/** صفحة A4 واحدة، تُبنى عند الطلب وتُحذف بعد الطباعة. */
async function paper({ t, d, v, task, plain, zero }) {
  $('.paper')?.remove();
  const p = make(`<article class="paper"><header><h1>${esc(t.title)}</h1><span dir="ltr">${esc(t.en)}</span></header><p class="lead">${esc(plain)}</p>
    <div class="cols"><section><h2>من الصفر</h2>${storyHtml(zero)}</section><section><div class="fig"></div><h2>أهم المعادلات</h2>${d.equations.slice(0, 3).map(e => `<div class="pe"><b>${esc(e.name)}</b>${eq(e.eq)}</div>`).join('')}</section></div>
    <div class="cols"><section><h2>الخلاصة</h2><ul>${d.summary.map(s => `<li>${rich(s)}</li>`).join('')}</ul></section><section><h2>جرّب بنفسك</h2><p>${esc(task.do)}</p><p class="line">ماذا لاحظت؟</p><p class="line"></p></section></div>
    <div class="cols"><section><h2>الأجزاء</h2><ul>${d.parts.slice(0, 5).map(x => `<li><b>${esc(x.name)}:</b> ${rich(x.fn)}</li>`).join('')}</ul></section><section><h2>أعطال شائعة</h2><ul>${d.faults.slice(0, 4).map(x => `<li><b>${esc(x.sign)}:</b> ${rich(x.cause)}</li>`).join('')}</ul></section></div>
    <p class="warn"><b>السلامة:</b> ${rich(d.safety)}</p><footer><span>كهربيديا</span><bdi dir="ltr">${esc(location.href)}</bdi></footer></article>`);
  // رسمان فأقل بجانب الشرح، والأكثر بعرض الورقة
  const figs = await figures(v.ref, d.steps), many = figs.childElementCount > 2; if (many) $('.lead', p).after(figs); else $('.fig', p).append(figs);
  if (many) $('.fig', p).remove();
  document.body.prepend(p); document.documentElement.classList.add('papered');
  addEventListener('afterprint', () => { p.remove(); document.documentElement.classList.remove('papered'); }, { once: true });
  requestAnimationFrame(() => setTimeout(() => print(), 60));
}
