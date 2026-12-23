import { $, choice, make } from '../ui.js';
import { store } from '../store.js';
import { MORE } from '../nav.js';
import { canSave, checkUpdate, installed, saveAll, saved } from '../pwa.js';
import { themeChoice } from '../site.js';
import { counting } from '../count.js';
import { pageHead, split, subnav } from './parts.js';

/** زر حذف يطلب تأكيدًا في مكانه. */
function danger(label, done, run) {
  const el = make(`<div class="row"><button class="btn quiet" type="button">${label}</button></div>`), b = $('button', el);
  let armed = false;
  b.addEventListener('click', () => {
    if (!armed) { armed = true; b.textContent = 'تأكيد الحذف نهائيًا'; b.classList.add('warnbtn'); return; }
    run(); b.textContent = done; b.disabled = true; b.classList.remove('warnbtn');
  });
  b.addEventListener('blur', () => { if (armed && !b.disabled) { armed = false; b.textContent = label; b.classList.remove('warnbtn'); } });
  return el;
}

export default async function () {
  const el = make(`<div>${pageHead({ path: [['#more', 'المزيد']], title: 'الإعدادات' })}${split(subnav('المزيد', MORE, 'preferences'), '<div class="sets"></div>')}</div>`);
  const row = (t, d, c) => { const r = make(`<div class="setrow"><div><h3>${t}</h3><p>${d}</p></div></div>`); r.append(c); $('.sets', el).append(r); };
  row('المظهر', 'يُحفظ اختيارك على هذا الجهاز.', themeChoice());
  row('حجم النص', 'يكبّر نصوص الشرح في كل الصفحات.', choice('حجم النص', [['', 'عادي'], ['lg', 'كبير'], ['xl', 'أكبر']], store.setting('text') || '', v => store.set('text', v)));
  row('الرسوم المتحركة', 'عند الإيقاف تبدأ الرسوم ثابتة، ويمكنك تشغيل كل رسم بزره.', choice('الحركة', [['', 'حسب الجهاز'], ['on', 'تعمل'], ['off', 'متوقفة']], store.setting('motion') || '', v => store.set('motion', v)));
  const io = make('<div class="row"><button class="btn quiet" type="button">تصدير</button><button class="btn quiet" type="button">استيراد</button><input type="file" accept="application/json,.json" hidden aria-label="ملف النسخة"></div>'), [ex, im] = io.querySelectorAll('button'), file = $('input', io);
  ex.addEventListener('click', () => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([store.dump()], { type: 'application/json' })); a.href = u; a.download = 'kahrapedia.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); });
  im.addEventListener('click', () => file.click());
  file.addEventListener('change', async () => { const f = file.files[0]; if (!f) return; const ok = f.size < 1e6 && store.restore(await f.text()); im.textContent = ok ? 'استُعيدت بياناتك' : 'ملف غير صالح'; file.value = ''; });
  row('نقل بياناتك', 'احفظ مفضلتك وتقدمك وإعداداتك في ملف، ثم استوردها في جهاز آخر.', io);
  row('سجل المشاهدة', 'يمسح المواضيع التي فتحتها وعدد مرات فتحها.', danger('مسح السجل', 'مُسح السجل', () => store.clearHistory()));
  row('المسار التعليمي', 'يعيدك إلى بداية كل المسارات.', danger('ابدأ من جديد', 'أُعيد المسار', () => store.clearPath()));
  if (counting) row('عدّ الزيارات', 'نعدّ زيارات كل صفحة لنعرف ما يفيد الزوار، بلا كوكيز ولا معرّف شخصي. الخدمة: GoatCounter.', choice('عدّ الزيارات', [['', 'يعمل'], ['on', 'لا تعدّ هذا الجهاز']], store.setting('nocount') || '', v => store.set('nocount', v)));
  row('اختصار البحث', 'على الكمبيوتر اضغط Ctrl+K أو ⌘K لفتح البحث من أي صفحة.', make('<kbd dir="ltr">Ctrl + K</kbd>'));
  if (canSave) {
    const act = make('<div class="row"><button class="btn quiet" type="button" data-install>تثبيت التطبيق</button><button class="btn quiet up" type="button">ابحث عن تحديث</button><button class="btn quiet keepall" type="button">احفظ الموقع كاملًا (نحو 4 ميغابايت)</button></div>'), up = $('.up', act);
    row('التطبيق', '', act);
    const p = act.previousElementSibling.lastElementChild;
    const state = async () => { const v = await saved(); p.textContent = `${installed() ? 'مثبّت على هذا الجهاز. ' : ''}${v ? `الموقع محفوظ كاملًا ويعمل دون اتصال، الإصدار ${v}.` : 'يجري حفظ الموقع للاستخدام دون اتصال.'}`; };
    const keep = $('.keepall', act); saved().then(v => { keep.hidden = !!v; }); keep.addEventListener('click', async () => { keep.disabled = true; keep.textContent = 'يجري الحفظ…'; await saveAll(); const wait = setInterval(async () => { if (!el.isConnected) return clearInterval(wait); if (await saved()) { clearInterval(wait); keep.hidden = true; state(); } }, 2000); });
    state(); navigator.serviceWorker.ready.then(() => state());
    up.addEventListener('click', async () => { up.disabled = true; up.textContent = 'جارٍ البحث…'; const r = await checkUpdate(); up.textContent = { new: 'وُجد إصدار جديد', same: 'لديك أحدث إصدار', offline: 'يحتاج البحث اتصالًا' }[r]; up.disabled = false; });
  }
  return { el, title: 'الإعدادات' };
}
