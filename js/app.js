// الموجّه: كل عنوان #اسم يقابله ملف صفحة يُحمَّل عند الحاجة.
import { $, $$, icon } from './ui.js';
import { init, loadLibraryIndex } from './content.js';
import { TABS } from './nav.js';
import { searchBox } from './pages/parts.js';

const main = $('#main'), finder = $('#finder'), tabs = $('#tabs');
const ROUTES = [
  [/^topic-(.+)$/, () => import('./pages/topic.js')],
  [/^section-(.+)$/, () => import('./pages/section.js')],
  [/^(?:explore|sections)$/, () => import('./pages/explore.js')],
  [/^lab$/, () => import('./pages/lab.js')],
  [/^lab-builder$/, () => import('./lab/builder.js')],
  [/^lab-experiments(?:-(.+))?$/, () => import('./lab/experiments.js')],
  [/^lab-values(?:-(.+))?$/, () => import('./lab/values.js')],
  [/^lab-models(?:-(.+))?$/, () => import('./lab/models.js')],
  [/^lab-3d(?:-(.+))?$/, () => import('./lab/three-d.js')],
  [/^library(?:-([a-z]+))?(?:-(\d+))?$/, () => import('./pages/library.js')],
  [/^more$/, () => import('./pages/more.js')],
  [/^compare(?:-(.+))?$/, () => import('./pages/compare.js')],
  [/^favorites$/, () => import('./pages/favorites.js')],
  [/^history$/, () => import('./pages/history.js')],
  [/^preferences$/, () => import('./pages/preferences.js')],
  [/^quiz$/, () => import('./pages/quiz.js')],
  [/^(?:home)?$/, () => import('./pages/home.js')],
];

tabs.innerHTML = TABS.map(t => `<a href="#${t.id}">${icon(t.id)}<span>${t.title}</span></a>`).join('');
// الضغط على تبويب الصفحة الحالية يعيدك إلى أعلاها
tabs.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.getAttribute('href') === location.hash) scrollTo({ top: 0, behavior: 'smooth' }); });

// نحفظ موضع التمرير مع كل مدخل في سجل المتصفح، فيعيدك زر الرجوع إلى المكان نفسه.
try { history.scrollRestoration = 'manual'; } catch { /* غير مدعوم */ }
let timer = 0, moving = false;
addEventListener('scroll', () => { if (moving) return; clearTimeout(timer); timer = setTimeout(() => { try { history.replaceState({ y: scrollY }, ''); } catch { /* إطار مقيّد */ } }, 120); }, { passive: true });

let turn = 0;
async function route() {
  clearTimeout(timer);
  const hash = decodeURIComponent(location.hash.slice(1)), back = history.state?.y || 0;
  if (hash === 'main') return main.focus();
  const me = ++turn;
  if (finder.open) finder.close();
  $$('a', tabs).forEach((a, i) => TABS[i].match.test(hash) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  let page, args = [];
  for (const [re, load] of ROUTES) { const m = hash.match(re); if (m) { page = load; args = m.slice(1); break; } }
  moving = true;
  try {
    if (!page) throw new Error('هذه الصفحة غير موجودة.');
    const view = await (await page()).default(...args);
    if (me !== turn) return;
    main.replaceChildren(view.el);
    $('.tabs [aria-current]', main)?.scrollIntoView({ inline: 'center', block: 'nearest' });
    view.after?.();
    document.title = view.title ? `${view.title} | How It Works` : 'How It Works';
  } catch (e) {
    if (me !== turn) return;
    console.error(e);
    const box = document.createElement('div'); box.className = 'wrap wait';
    const p = document.createElement('p'); p.textContent = e.message;
    const a = document.createElement('a'); a.href = '#home'; a.className = 'btn'; a.textContent = 'العودة إلى الرئيسية';
    box.append(p, a); main.replaceChildren(box);
  }
  if (!(back === 0 && $('[data-target]', main))) scrollTo(0, back);
  requestAnimationFrame(() => { moving = false; });
}

$('#find').innerHTML = icon('search');
$('#find').addEventListener('click', () => { $('.searchhost', finder).replaceChildren(searchBox()); finder.showModal(); $('input', finder).focus(); });
finder.addEventListener('click', e => { if (e.target === finder || e.target.closest('a')) finder.close(); });

try {
  await init(); addEventListener('hashchange', route); await route();
  (window.requestIdleCallback || setTimeout)(() => loadLibraryIndex().catch(console.error));
} catch (e) { $('.wait').textContent = 'تعذّر تحميل المحتوى. تحقق من الاتصال ثم أعد تحميل الصفحة.'; console.error(e); }
