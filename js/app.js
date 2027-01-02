// الموجّه: كل عنوان #اسم يقابله ملف صفحة يُحمَّل عند الحاجة.
import { $, icon, takeLeave } from './ui.js';
import { init, loadLibraryIndex, topicMeta } from './content.js';
import { buildSite, fillLibraryMenu } from './site.js';
import { startPwa } from './pwa.js';
import { startPull } from './pull.js';
import { searchBox } from './pages/parts.js';
import { placeAd } from './ads.js';
import { store } from './store.js';
import { placeStep } from './step.js';
import { countPage } from './count.js';
import { gloss } from './gloss.js';
import { blocked, enabled, needName, report, resume } from './cloud.js';
import { refresh } from './live.js';

const main = $('#main'), finder = $('#finder');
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
  [/^start(?:-(\d+))?$/, () => import('./pages/start.js')],
  [/^zero(?:-(\w+))?$/, () => import('./pages/zero.js')],
  [/^path-(\w+)-(\d+)(?:-(\d+))?$/, () => import('./pages/quiz.js')],
  [/^trace(?:-(\d+))?$/, () => import('./pages/trace.js')],
  [/^path(?:-(\w+))?$/, () => import('./pages/path.js')],
  [/^library(?:-([a-z]+))?(?:-(\d+))?$/, () => import('./pages/library.js')],
  [/^games-day$/, () => import('./pages/day.js')],
  [/^games(?:-(extension|tripping|rescue|inspect|repair|boiler|motion|smartlight|smartplug|irblaster|curtain|ceilfan|tank|dusk|smoke|solar|evcharge|bill|plug|socket|switch|double|parallel|series|twin|chain|pull|fan|spot|down|round|tube|chandelier|dimmer|strip|usb|heavy|tv|lan|phone|hunt|board|control|cbreaker|contactor|startstop|lamps|motor|overload|twoplace|manualseq|autoseq|proximity|alternate|reverse|shuttle|stairs|middle|bell))?$/, () => import('./pages/games.js')],
  [/^tools$/, () => import('./pages/tools.js')],
  [/^fix(?:-(h|\d+))?(?:-(\d+|all))?$/, () => import('./tools/fix.js')],
  [/^calc(?:-(\w+))?$/, () => import('./tools/calc.js')],
  [/^relations(?:-(\w+))?(?:-(\w+))?$/, () => import('./tools/relations.js')],
  [/^house$/, () => import('./tools/house.js')],
  [/^read(?:-(\d+))?$/, () => import('./tools/read.js')],
  [/^plate(?:-(\d+))?$/, () => import('./tools/plate.js')],
  [/^safety(?:-(\w+))?$/, () => import('./tools/safety.js')],
  [/^preventive$/, () => import('./tools/preventive.js')],
  [/^buy(?:-(\d+))?$/, () => import('./tools/buy.js')],
  [/^codes(?:-(\d+))?$/, () => import('./tools/codes.js')],
  [/^(?:voltage|saudi)(?:-(\w+))?$/, () => import('./tools/voltage.js')],
  [/^star-delta$/, () => import('./tools/star.js')],
  [/^cables(?:-(\w+))?$/, () => import('./tools/cables.js')],
  [/^smart(?:-(\w+))?$/, () => import('./tools/smart.js')],
  [/^faq$/, () => import('./pages/faq.js')],
  [/^load$/, () => import('./tools/load.js')],
  [/^bill$/, () => import('./tools/bill.js')],
  [/^solar$/, () => import('./tools/solar.js')],
  [/^meter(?:-(\w+))?$/, () => import('./tools/meter.js')],
  [/^wiring(?:-(\d+))?$/, () => import('./tools/wiring.js')],
  [/^control(?:-(\w+))?$/, () => import('./lab/control.js')],
  [/^projects(?:-(\d+))?$/, () => import('./lab/projects.js')],
  [/^timeline(?:-(\w+))?$/, () => import('./pages/timeline.js')],
  [/^web(?:-(.+))?$/, () => import('./pages/web.js')],
  [/^about$/, () => import('./pages/about.js')],
  [/^updates$/, () => import('./pages/updates.js')],
  [/^(?:more|progress)$/, () => import('./pages/more.js')],   // progress رابط قديم
  [/^compare(?:-(.+))?$/, () => import('./pages/compare.js')],
  [/^favorites$/, () => import('./pages/favorites.js')],
  [/^level$/, () => import('./pages/level.js')],
  [/^cards$/, () => import('./pages/cards.js')],
  [/^history$/, () => import('./pages/history.js')],
  [/^preferences$/, () => import('./pages/preferences.js')],
  ...(enabled ? [[/^account$/, () => import('./pages/account.js')], [/^admin(?:-([a-z]+))?$/, () => import('./pages/admin.js')], [/^stats$/, () => import('./pages/stats.js')], [/^contact(?:-(.+))?$/, () => import('./pages/contact.js')]] : []),
  [/^privacy$/, () => import('./pages/privacy.js')],
  [/^(?:home)?$/, () => import('./pages/home.js')],
];

// نحفظ موضع التمرير مع كل مدخل في سجل المتصفح، فيعيدك زر الرجوع إلى المكان نفسه.
try { history.scrollRestoration = 'manual'; } catch { /* غير مدعوم */ }
let timer = 0, moving = false;
addEventListener('scroll', () => { if (moving) return; clearTimeout(timer); timer = setTimeout(() => { try { history.replaceState({ y: scrollY }, ''); } catch { /* إطار مقيّد */ } }, 120); }, { passive: true });

const gone = [], leave = () => gone.splice(0).forEach(f => f());   // إيقاف رسوم الصفحة السابقة قبل إزالتها، وإلا بقيت مراقباتها في الذاكرة
/** لون الصفحة: لون قسم الموضوع، أو لون الباب الذي تتبعه. */
const accent = h => h.startsWith('topic-') ? topicMeta(h.slice(6))?.section.id || '' : h.startsWith('section-') ? h.slice(8)
  : /^(explore|start|zero|path)/.test(h) ? 'components' : /^(lab|projects|control|trace|games)/.test(h) ? 'circuits' : /^(library|compare)/.test(h) ? 'measure' : '';
let turn = 0, mark = () => {};
let opened = false;
const readHash = () => { const h = location.hash.slice(1); try { return decodeURIComponent(h); } catch { return h; } };   // رابط مشوّه مثل #% يصل إلى صفحة «غير موجودة»
async function route() {
  clearTimeout(timer);
  const [hash, sec] = readHash().split('~'), back = history.state?.y || 0;
  if (hash === 'main') return main.focus();
  const me = ++turn;
  if (finder.open) finder.close();
  gone.push(...takeLeave());
  mark(hash);
  let page, args = [];
  for (const [re, load] of ROUTES) { const m = hash.match(re); if (m) { page = load; args = m.slice(1); break; } }
  if (enabled && hash !== 'privacy') { if (blocked()) page = () => import('./pages/blocked.js'); else if (needName()) page = () => import('./pages/account.js'); }   // حظر، أو اسم مستخدم ناقص
  moving = true;
  try {
    if (!page) throw new Error('هذه الصفحة غير موجودة.');
    const view = await (await page()).default(...args);
    await placeAd(view.el, hash);
    await placeStep(view.el, hash);
    await gloss(view.el, hash).catch(() => {});   // الشرح إضافة، فلا يعطل الصفحة إن غاب
    if (me !== turn) return;
    leave(); main.dataset.acc = accent(hash); main.replaceChildren(view.el);
    const tab = $('.tabs3 [aria-current]', main); if (tab) { const a = tab.getBoundingClientRect(), b = tab.parentElement.getBoundingClientRect(); tab.parentElement.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; }
    view.after?.(back ? '' : sec); edges();
    // بعد أول صفحة ينتقل التركيز إلى عنوان الصفحة الجديدة، فيقرؤه قارئ الشاشة وتبدأ لوحة المفاتيح من المحتوى
    const h1 = $('h1', main); if (opened && h1 && !main.contains(document.activeElement)) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); } opened = true;
    document.title = view.title ? `${view.title} | كهربيديا` : 'كهربيديا | موسوعة الكهرباء التفاعلية';
    countPage(hash, view.title || 'الرئيسية');
  } catch (e) {
    if (me !== turn) return;
    console.error(e); if (page) report(e, hash);
    // خطأ برمجي بعد تحديث الموقع يعني غالبًا ملفًا قديمًا محفوظًا: يُجلب من جديد مرة واحدة
    if (e.name !== 'Error' && navigator.onLine && await window.hiwFresh?.()) return;
    const box = document.createElement('div'); box.className = 'wrap wait';
    const lost = /غير (موجود|متاح)/.test(e.message), p = document.createElement('h1'); p.className = 'lost'; p.textContent = navigator.onLine ? (lost ? e.message : 'تعذّر فتح هذه الصفحة الآن. أعد المحاولة، وإن تكرر ذلك فعد إليها بعد دقائق.') : 'هذه الصفحة تحتاج اتصالًا بالإنترنت لأنها لم تُحفظ على جهازك بعد.';
    const a = document.createElement('a'); a.href = '#home'; a.className = 'btn'; a.textContent = 'العودة إلى الرئيسية';
    const again = document.createElement('button'); again.type = 'button'; again.className = 'btn'; again.textContent = lost ? 'ابحث في الموقع' : 'إعادة المحاولة'; if (lost) again.addEventListener('click', () => $('#find').click()); else again.dataset.retry = '';
    const row = document.createElement('div'); row.className = 'row'; (lost ? again : a).classList.add('quiet'); row.append(...(lost ? [a, again] : [again, a]));
    box.append(p, row); main.replaceChildren(box);
  }
  leave();
  if (!(back === 0 && (sec || $('[data-target]', main)))) scrollTo(0, back);
  requestAnimationFrame(() => { moving = false; });
}

/** تدرّج عند حافة كل صف يُسحب أفقيًا ما دام وراءها شيء لم يظهر. */
function edges() {
  for (const x of main.querySelectorAll('.gtabs,.palette,.tabs3')) {
    const see = () => { const at = Math.abs(x.scrollLeft), rest = x.scrollWidth - x.clientWidth - at; x.classList.toggle('moreL', rest > 8); x.classList.toggle('moreR', at > 8); };
    x.addEventListener('scroll', see, { passive: true }); new ResizeObserver(see).observe(x); see();
  }
}

// القوائم الفرعية داخل الصفحات (التصنيفات، محتويات الموضوع) تنطوي خلف زر على الشاشات الضيقة
main.addEventListener('click', e => {
  const b = e.target.closest('.fold'), on = b?.getAttribute('aria-expanded') === 'true';
  main.querySelectorAll('.fold').forEach(x => x.setAttribute('aria-expanded', x === b && !on));
});

// زر المشاركة في مسار التصفح أعلى كل صفحة
main.addEventListener('click', async e => {
  const z = e.target.closest('.fsize');
  if (z) {
    const next = { '': 'lg', lg: 'xl', xl: null }[store.setting('text') || ''], b = z.lastElementChild;
    store.set('text', next); b.textContent = { lg: 'كبير', xl: 'أكبر' }[next] || 'عادي';
    clearTimeout(z.tm); z.tm = setTimeout(() => { b.textContent = 'الخط'; }, 1800); return;
  }
  if (e.target.closest('.printb')) return (await import('./print.js')).printPage(main);
  const b = e.target.closest('.share'); if (!b) return;
  // للمواضيع رابط ثابت تعرض منصات التواصل عنوانه ووصفه، وفيه زر يفتح النسخة التفاعلية
  const topic = location.hash.match(/^#topic-([\w-]+)$/), url = topic ? new URL(`r/${topic[1]}/`, location.href.split('#')[0]).href : location.href, say = t => { b.lastElementChild.textContent = t; setTimeout(() => { b.lastElementChild.textContent = 'مشاركة'; }, 2200); };
  if (navigator.share) { try { await navigator.share({ title: document.title, url }); return; } catch (x) { if (x.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); say('نُسخ الرابط'); } catch { prompt('انسخ الرابط:', url); }
});

$('#find').innerHTML = icon('search');
$('#find').addEventListener('click', () => { $('.searchhost', finder).replaceChildren(searchBox()); finder.showModal(); $('input', finder).focus(); });
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.code === 'KeyK') { e.preventDefault(); if (!finder.open) $('#find').click(); } });
finder.addEventListener('click', e => { if (e.target === finder || e.target.closest('a')) finder.close(); });

startPwa(); startPull();
try {
  await init(); mark = buildSite(); addEventListener('hashchange', route); addEventListener('hiw-gate', route); await route(); window.hiwReady = true;
  (window.requestIdleCallback || setTimeout)(resume); (window.requestIdleCallback || setTimeout)(refresh);
  addEventListener('error', e => { if (e.error && e.filename?.startsWith(location.origin)) report(e.error, readHash()); });
  addEventListener('unhandledrejection', e => { if (e.reason instanceof Error && e.reason.stack?.includes(location.origin)) report(e.reason, readHash()); });
  (window.requestIdleCallback || setTimeout)(() => Promise.all([loadLibraryIndex(), fillLibraryMenu()]).catch(console.error));
} catch (e) { console.error(e); if (e.name === 'Error' || !await window.hiwFresh?.()) { const s = $('#slow'); if (s) s.hidden = false; } }
