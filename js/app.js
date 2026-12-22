// الموجّه: كل عنوان #اسم يقابله ملف صفحة يُحمَّل عند الحاجة.
import { $, icon } from './ui.js';
import { init } from './content.js';
import { store } from './store.js';
import { searchBox } from './pages/parts.js';

const main = $('#main'), root = document.documentElement, finder = $('#finder');
const ROUTES = [
  [/^topic-(.+)$/, () => import('./pages/topic.js')],
  [/^section-(.+)$/, () => import('./pages/section.js')],
  [/^favorites$/, () => import('./pages/favorites.js')],
  [/^quiz$/, () => import('./pages/quiz.js')],
  [/^(?:home|sections)?$/, () => import('./pages/home.js')],
];

let turn = 0;
async function route() {
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash === 'main') return main.focus();
  const me = ++turn;
  if (finder.open) finder.close();
  let page, args = [];
  for (const [re, load] of ROUTES) { const m = hash.match(re); if (m) { page = load; args = m.slice(1); break; } }
  try {
    if (!page) throw new Error('هذه الصفحة غير موجودة.');
    const view = await (await page()).default(...args);
    if (me !== turn) return;
    main.replaceChildren(view.el);
    document.title = view.title ? `${view.title} | How It Works` : 'How It Works';
  } catch (e) {
    if (me !== turn) return;
    console.error(e);
    const box = document.createElement('div'); box.className = 'wrap wait';
    const p = document.createElement('p'); p.textContent = e.message;
    const a = document.createElement('a'); a.href = '#home'; a.className = 'btn'; a.textContent = 'العودة إلى الرئيسية';
    box.append(p, a); main.replaceChildren(box);
  }
  const target = hash === 'sections' && $('#s-sections');
  if (target) target.scrollIntoView(); else scrollTo(0, 0);
}

const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
$('#theme').innerHTML = icon('moon');
$('#theme').addEventListener('click', () => { const t = dark() ? 'light' : 'dark'; root.dataset.theme = t; store.setTheme(t); });
$('#find').innerHTML = icon('search');
$('#find').addEventListener('click', () => { $('.searchhost', finder).replaceChildren(searchBox()); finder.showModal(); $('input', finder).focus(); });
finder.addEventListener('click', e => { if (e.target === finder || e.target.closest('a')) finder.close(); });

try { await init(); addEventListener('hashchange', route); route(); }
catch (e) { $('.wait').textContent = 'تعذّر تحميل المحتوى. تحقق من الاتصال ثم أعد تحميل الصفحة.'; console.error(e); }
