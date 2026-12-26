// التطبيق القابل للتثبيت: زر التثبيت وإرشاداته، والتحديث، وحالة الاتصال. التخزين نفسه في sw.js.
import { $, esc, make } from './ui.js';

const nav = navigator, root = document.documentElement;
const local = /^(localhost|127\.)/.test(location.hostname) && !location.search.includes('pwa');   // أثناء التطوير: ?pwa لتجربته محليًا
const usable = 'serviceWorker' in nav && window === top && !local;
export const installed = () => matchMedia('(display-mode: standalone)').matches || nav.standalone === true;

let reg = null, reloading = false, asked = 0;

/** الإصدار المحفوظ كاملًا على هذا الجهاز، أو null. */
export async function saved() {
  if (!usable || !reg?.active) return null;
  for (const k of await caches.keys()) if (k.startsWith('hiw-') && await (await caches.open(k)).match(new URL('__files', reg.scope).href)) return k.slice(4);
  return null;
}
export const canSave = usable;
/** يطلب حفظ الموقع كاملًا الآن. */
export const saveAll = async () => (await nav.serviceWorker.ready).active.postMessage('fill');

function toast(text, action, run) {
  $('.toast')?.remove();
  const el = make(`<div class="toast" role="status"><p>${esc(text)}</p><div class="row"><button class="btn hot" type="button">${esc(action)}</button><button class="btn quiet" type="button">لاحقًا</button></div></div>`);
  const [a, b] = el.querySelectorAll('button');
  a.addEventListener('click', () => { a.disabled = true; run(); }); b.addEventListener('click', () => el.remove());
  document.body.append(el);
}
const offer = () => toast('يتوفر إصدار جديد من الموقع.', 'حدّث الآن', () => reg.waiting ? reg.waiting.postMessage('update') : location.reload());

/** يجلب أي إصدار جديد ثم يعيد تحميل الصفحة. دون اتصال يعيد تحميل النسخة المحفوظة. */
export async function applyUpdate() {
  const late = new Promise(r => setTimeout(r, 6000));
  if (reg && nav.onLine) {
    await Promise.race([late, reg.update().catch(() => {})]);
    const w = reg.installing;
    if (w) await Promise.race([late, new Promise(done => { const f = () => { if (w.state !== 'installing') done(); }; w.addEventListener('statechange', f); f(); })]);
    // تفعيل النسخة الجديدة يعيد التحميل وحده عبر controllerchange
    if (reg.waiting) { reg.waiting.postMessage('update'); await new Promise(r => setTimeout(r, 2500)); }
  }
  if (!reloading) { reloading = true; location.reload(); }
}

/** يسأل الخادم عن إصدار جديد. يعيد: new أو same أو offline. */
export async function checkUpdate() {
  if (!reg) return 'offline';
  try { await reg.update(); asked = Date.now(); } catch { return 'offline'; }
  const w = reg.installing;
  if (w) await new Promise(done => { const f = () => { if (w.state !== 'installing') done(); }; w.addEventListener('statechange', f); f(); });
  if (reg.waiting) { offer(); return 'new'; }
  return 'same';
}

/* التثبيت */
const ua = nav.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1);
const safariMac = !ios && /Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua);
const HOW = ios ? ['اضغط زر المشاركة في المتصفح (مربع يخرج منه سهم إلى أعلى).', 'اختر «إضافة إلى الشاشة الرئيسية».', 'اضغط «إضافة». تظهر أيقونة كهربيديا مع تطبيقاتك.']
  : safariMac ? ['افتح قائمة «ملف» في Safari.', 'اختر «إضافة إلى Dock».', 'اضغط «إضافة».']
    : /Android/.test(ua) ? ['افتح قائمة المتصفح (النقاط الثلاث).', 'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'أكّد التثبيت.']
      : ['في Chrome أو Edge: اضغط رمز التثبيت في طرف شريط العنوان، أو افتح قائمة المتصفح.', 'اختر «تثبيت كهربيديا».', 'لا يدعم Firefox على الكمبيوتر التثبيت، ويبقى الموقع يعمل فيه كالمعتاد.'];

async function install() {
  const e = window.hiwInstall;
  if (e) { window.hiwInstall = null; e.prompt(); if ((await e.userChoice).outcome === 'accepted') paint(true); return; }
  const d = make(`<dialog class="how-to" aria-labelledby="hwt"><h2 id="hwt">تثبيت كهربيديا</h2><ol class="how">${HOW.map(x => `<li>${x}</li>`).join('')}</ol><button class="btn" type="button">حسنًا</button></dialog>`);
  document.body.append(d); d.addEventListener('close', () => d.remove());
  d.addEventListener('click', x => { if (x.target === d || x.target.closest('button')) d.close(); }); d.showModal();
}
const paint = done => root.classList.toggle('can-install', usable && !done && !installed());

/* الاتصال */
async function connection() {
  const bar = $('#offline'); bar.hidden = nav.onLine;
  if (nav.onLine) return;
  bar.firstElementChild.textContent = await saved() ? 'أنت دون اتصال. كل صفحات الموقع محفوظة على جهازك وتعمل، والتحديثات وحدها تنتظر عودة الإنترنت.'
    : 'أنت دون اتصال، ولم يكتمل حفظ الموقع على جهازك بعد. الصفحات التي لم تفتحها تحتاج الإنترنت.';
}

export async function startPwa() {
  document.addEventListener('click', e => { if (e.target.closest('[data-install]')) install(); });
  addEventListener('appinstalled', () => paint(true)); paint();
  addEventListener('online', connection); addEventListener('offline', connection); connection();
  if (!usable) return;
  try {
    const back = !!nav.serviceWorker.controller; let had = back;   // أول تفعيل في أول زيارة لا يحتاج إعادة تحميل
    nav.serviceWorker.addEventListener('controllerchange', () => { if (!had) { had = true; return; } if (!reloading) { reloading = true; location.reload(); } });
    reg = await nav.serviceWorker.register(new URL('../sw.js', import.meta.url), { updateViaCache: 'none' });
    asked = Date.now();
    const watch = w => w?.addEventListener('statechange', () => { if (w.state === 'installed' && nav.serviceWorker.controller) offer(); if (w.state === 'activated') connection(); });
    if (reg.waiting && had) offer();
    watch(reg.installing); reg.addEventListener('updatefound', () => watch(reg.installing));
    // التطبيق المثبّت قد يبقى مفتوحًا أيامًا، فنسأل عن تحديث عند العودة إليه مرة كل ساعة على الأكثر
    document.addEventListener('visibilitychange', () => { if (!document.hidden && nav.onLine && Date.now() - asked > 36e5) checkUpdate(); });
    if (installed()) nav.storage?.persist?.();
    const active = (await nav.serviceWorker.ready).active; connection();
    // باقي الموقع (نحو 6 ميجابايت) يُحفظ بعد هدوء الصفحة لمن عاد إلى الموقع، لا في أول زيارة، ولا مع توفير البيانات أو الشبكة البطيئة. التطبيق المثبّت يحفظه دائمًا
    const net = nav.connection, thrifty = net && (net.saveData || /2g/.test(net.effectiveType));
    if ((back && !thrifty) || installed()) setTimeout(() => (window.requestIdleCallback || setTimeout)(() => active.postMessage('fill')), 8000);
  } catch (e) { console.warn('تعذّر تفعيل الحفظ دون اتصال', e.message); }
}
