// «افحص معي»: الأسباب واحدًا بعد آخر، وفي النهاية ملخص جاهز تقوله للفني.
import { $, esc, make, rich } from '../ui.js';

/** ملخص الفني. tried: [[السبب، هل فُحص]…]، pro: أسباب لا يفحصها إلا فني. */
export const report = (device, sign, tried, pro) => {
  const ok = tried.filter(x => x[1]).map(x => x[0]), no = tried.filter(x => !x[1]).map(x => x[0]);
  return [`الجهاز: ${device}`, `المشكلة: ${sign}`, ok.length && `فحصت ولم تُحل: ${ok.join('، ')}`, no.length && `لم أستطع فحص: ${no.join('، ')}`, pro.length && `أسباب محتملة: ${pro.join('، ')}`].filter(Boolean).join('\n');
};

/** s العَرَض، وأسبابه s.c: [[السبب، الشرح، 1 للفني]…]. */
export function walk(device, s) {
  const mine = s.c.filter(c => !c[2]), pro = s.c.filter(c => c[2] === 1).map(c => c[0]), el = make('<div class="walk" tabindex="-1"></div>');
  let tried = [];
  const step = i => {
    if (i === mine.length) return end();
    const [t, d] = mine[i];
    el.innerHTML = `<span>الفحص ${i + 1} من ${mine.length}</span><span class="pbar"><i style="width:${i / mine.length * 100}%"></i></span><h3>${esc(t)}</h3><p>${rich(d)}</p><p><b>هل حُلّت المشكلة؟</b></p><div class="row"><button type="button" class="btn hot y">نعم</button><button type="button" class="btn quiet n">لا، التالي</button><button type="button" class="btn quiet s">لا أستطيع فحصه</button></div>`;
    const go = done => { tried.push([t, done]); step(i + 1); el.focus({ preventScroll: true }); };
    $('.n', el).addEventListener('click', () => go(true)); $('.s', el).addEventListener('click', () => go(false));
    $('.y', el).addEventListener('click', () => { el.innerHTML = `<h3>حُلّت المشكلة</h3><p>السبب: ${esc(t)}. إن عادت خلال أيام فاطلب فنيًا، فقد يكون وراءها سبب آخر.</p>`; el.focus({ preventScroll: true }); });
  };
  const end = () => {
    const text = report(device, s.t, tried, pro);
    el.innerHTML = `<h3>حان وقت الفني</h3><p>${pro.length ? 'بقيت أسباب لا يفحصها إلا فني.' : 'فحصت ما يمكن فحصه في البيت.'} لا تفتح الجهاز بنفسك، وأرسل له هذا الملخص:</p><pre dir="rtl">${esc(text)}</pre><div class="row"><button type="button" class="btn hot copy">انسخ الملخص</button><button type="button" class="btn quiet re">أعد الفحص</button></div>`;
    $('.copy', el).addEventListener('click', async e => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText(text); b.textContent = 'نُسخ'; } catch { getSelection().selectAllChildren($('pre', el)); b.textContent = 'حدّدناه لك، فانسخه'; }
    });
    $('.re', el).addEventListener('click', () => { tried = []; step(0); });
  };
  step(0);
  return el;
}
