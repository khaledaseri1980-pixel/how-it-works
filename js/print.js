// الطباعة في كل الصفحات: تُنسخ الصفحة إلى ورقة نظيفة بلا أزرار، وتُحذف بعد الطباعة.
import { $, $$, esc, icon, make, rich } from './ui.js';
import { example } from './pages/pic.js';
import { figures, miniFigures } from './figures.js';

const JUNK = '.thumb,.to3d,nav,button,input,select,textarea,form,label,canvas,dialog,video,audio,progress,.crumb,.phead,.tabbar,.acts,.tabh2,.abc,.count,.conv,.ctrls,.tline li>div>a,.apply,.upbtn,.readbar,.ad,.pagead,.readout,.scope,a.btn,.lk,.rel,.afterx,.rate,[hidden],[data-pic]:empty,script';
const FOLD = 'details:not(.grp)', CARD = '.lib article,.tline li,.scard';

/** ما فتحه القارئ بنفسه: بطاقته كاملة إن كانت في قائمة، وإلا القسم المفتوح نفسه. */
export function opened(root) {
  const list = $$(FOLD, root).filter(d => d.open && !d.closest('.apply,.stick') && !d.parentElement.closest(FOLD));
  return [...new Set(list.map(d => d.closest(CARD) || d))];
}

/** بعض الشروح تُبنى عند فتحها أول مرة، فنفتحها لحظة ثم نعيدها. الصفحات الكبيرة تُطبع بنصها فقط. */
async function unfold(root) {
  const shut = $$('details:not([open])', root); if (!shut.length || shut.length > 60) return;
  shut.forEach(d => { d.open = true; }); await new Promise(f => setTimeout(f, 150));
  setTimeout(() => shut.forEach(d => { d.open = false; }), 0);
}

/** في موضوع على الهاتف قسم واحد ظاهر، فنمر على التبويبات ونأخذ نسخة من كل قسم. */
async function tabsOf(root) {
  const tabs = $$('.tabbox [role=tab]', root), body = $('#tabbody', root);
  if (!tabs.length || !body) return null;
  const was = tabs.find(x => x.getAttribute('aria-selected') === 'true'), y = scrollY;
  const secs = [];
  for (const b of tabs) { b.click(); await unfold(body); secs.push(body.firstElementChild.cloneNode(true)); }
  was?.click(); was?.blur(); scrollTo({ top: y, behavior: 'instant' });
  return secs;
}

/** يضع كل أوضاع الرسم مكان الوضع الظاهر على الشاشة. */
async function allModes(p) {
  for (const x of $$('[data-pic]', p)) {
    const [, kind, name] = x.dataset.pic.match(/^(\w):([^#]+)/) || []; if (!x.childElementCount) continue;
    const f = kind === 'm' ? miniFigures(name) : kind === 'v' ? await figures(name) : null; if (f) x.replaceChildren(f);
  }
}

async function sheet(title, nodes) {
  $('.paper')?.remove();
  const p = make(`<article class="paper full"><header><h1>${esc(title)}</h1><span>كهربيديا</span></header><div class="inside"></div><footer><span>كهربيديا، موسوعة الكهرباء التفاعلية</span><bdi dir="ltr">${esc(location.href)}</bdi></footer></article>`);
  $('.inside', p).append(...nodes);
  await allModes(p);
  // الكلمات المشروحة والأجزاء أزرار على الشاشة، وهي في الورقة نص عادي
  $$('.gl,.partlist button', p).forEach(x => { const t = document.createElement('span'); t.className = x.matches('.gl') ? '' : 'pt-b'; t.append(...x.childNodes); x.replaceWith(t); });
  $$('[data-ex]:empty', p).forEach(x => x.append(example(+x.dataset.ex)));   // الأمثلة المحلولة تُبنى عند ظهورها فقط
  $$(JUNK, p).forEach(x => x.remove());
  $$('details', p).forEach(x => { x.open = true; });
  $$('details', p).forEach(x => { if (!$('svg,img', x) && x.textContent.trim() === $('summary', x)?.textContent.trim()) x.remove(); });
  // عنوان بلا محتوى بعده: كان تحته نموذج أو أزرار لا تُطبع
  $$('.inside h2,.inside h3', p).reverse().forEach(h => {
    let n = h.nextElementSibling; while (n && !n.textContent.trim() && !n.matches('svg,img') && !$('svg,img', n)) n = n.nextElementSibling;
    if (n ? /^H[23]$/.test(n.tagName) && n.tagName <= h.tagName : h.parentElement.textContent.trim() === h.textContent.trim()) h.remove();
  });
  document.body.prepend(p); document.documentElement.classList.add('papered');
  addEventListener('afterprint', () => { p.remove(); document.documentElement.classList.remove('papered'); }, { once: true });
  // مهلة قصيرة حتى تُرسم الورقة قبل فتح نافذة الطباعة
  requestAnimationFrame(() => setTimeout(() => print(), 60));
}

/** البطاقة داخل قائمتها، حتى يبقى تنسيقها. */
const wrap = x => {
  const c = x.cloneNode(true), up = x.parentElement;
  if (!x.matches(CARD)) return c;
  const box = document.createElement(up.tagName); box.className = up.className; box.append(c); return box;
};

export function printPage(main) {
  const view = main.firstElementChild, title = $('h1', view)?.textContent || document.title, mine = opened(view), one = view.onePage;
  const parts = $$('.lib article,.tline li', view).length || $$(FOLD, view).filter(d => !d.parentElement.closest(FOLD)).length;
  const dlg = make(`<dialog class="printd" aria-label="الطباعة"><h2>ماذا تطبع؟</h2><div class="pick">
    ${mine.length ? `<button type="button" class="btn" data-k="mine">${icon('print')}<span>ما فتحته فقط (${mine.length})</span></button>` : ''}
    ${one ? `<button type="button" class="btn quiet" data-k="one">${icon('print')}<span>ملخص في ورقة واحدة</span></button>` : ''}
    <button type="button" class="btn quiet" data-k="all">${icon('print')}<span>الصفحة كاملة بكل شروحها</span></button></div>
    ${mine.length ? '' : '<p class="hint">لطباعة بند واحد: افتح شرحه أولًا، ثم اضغط «طباعة».</p>'}
    ${parts > 40 ? `<p class="hint">الصفحة الكاملة فيها ${parts} بندًا، وقد تأخذ أوراقًا كثيرة.</p>` : ''}
    <p class="hint">لحفظها ملف PDF: اختر «حفظ كملف PDF» من نافذة الطباعة.</p>
    <button type="button" class="btn quiet" data-k="">إلغاء</button></dialog>`);
  document.body.append(dlg);
  dlg.addEventListener('close', () => dlg.remove());
  dlg.addEventListener('click', async e => {
    const b = e.target.closest('[data-k]'); if (!b && e.target !== dlg) return;
    const k = b?.dataset.k; dlg.close();
    if (k === 'one') one();
    if (k === 'mine') sheet(title, mine.map(wrap));
    if (k === 'all') {
      const secs = await tabsOf(view); await unfold(view);
      const copy = view.cloneNode(true);
      if (secs) { const st = $('.stick', copy); st.hidden = false; st.classList.remove('only'); $('#tabbody', copy).replaceChildren(secs[0], st, ...secs.slice(1)); }
      const vp = $('.vpanel', view), steps = vp?.stepList, box = $('.vpanel .steps', copy);
      if (vp?.ref && steps) $('.vpanel .sheet', copy).replaceWith(await figures(vp.ref, steps));
      if (steps && box) box.replaceWith(make(`<div><h3>خطوة بخطوة</h3><ol class="psteps">${steps.map(s => `<li><b>${esc(s.t)}:</b> ${rich(s.d)}</li>`).join('')}</ol></div>`));
      view.forPrint?.(copy);
      sheet(title, [copy]);
    }
  });
  dlg.showModal();
}
