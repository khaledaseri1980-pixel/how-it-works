import { $, choice, make } from '../ui.js';
import { store } from '../store.js';
import { MORE } from '../nav.js';
import { themeChoice } from '../site.js';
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
  row('سجل المشاهدة', 'يمسح المواضيع التي فتحتها وعدد مرات فتحها.', danger('مسح السجل', 'مُسح السجل', () => store.clearHistory()));
  row('نتائج التعلّم', 'يمسح نتائج الاختبارات والتجارب المكتملة. المفضلة لا تتأثر.', danger('مسح النتائج', 'مُسحت النتائج', () => store.resetProgress()));
  return { el, title: 'الإعدادات' };
}
