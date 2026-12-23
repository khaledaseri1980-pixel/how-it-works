// إعلانات المتاجر: بطاقة واحدة في الصفحة المناسبة لها، بلا سكربت خارجي ولا تتبع. القائمة في content/ads.json، وطريقتها في README.
import { $, esc, icon, make } from './ui.js';
import { loadAds } from './content.js';
import { countAd } from './count.js';

/** صفحات السلامة والأعطال بلا إعلانات: من يفتحها قد يكون في خطر، فلا نشغله. */
export const FREE = /^(safety|fix)(-|$)/;
/** الإعلان المناسب للصفحة اليوم. إن اشترك أكثر من متجر في صفحة تناوبوا يوميًا. day بصيغة 2027-01-31. */
export function pick(items, hash, day) {
  if (FREE.test(hash)) return;
  const hit = items.filter(a => a.on.includes(hash) && day >= a.from && day <= a.to);
  return hit[Math.floor(Date.parse(day) / 864e5) % hit.length];
}
const card = a => make(`<aside class="ad" aria-label="إعلان"><a href="${esc(a.url)}" target="_blank" rel="sponsored noopener">${a.img ? `<img src="${esc(a.img)}" alt="" width="72" height="72" loading="lazy">` : ''}<span><small><i>إعلان</i> ${esc(a.store)}</small><b>${esc(a.title)}</b><span>${esc(a.d)}</span></span>${icon('go')}</a></aside>`);

export async function placeAd(el, hash) {
  try {
    const { items } = await loadAds(), a = items.length && pick(items, hash, new Date().toLocaleDateString('en-CA'));
    if (!a) return;
    const box = card(a); box.firstElementChild.addEventListener('click', () => countAd(a.store, a.title));
    const lib = $('.lib [data-target]', el), next = $('.rel,[data-sec=related]', el);
    if (lib) lib.append(box);              // عنصر في المكتبة: داخل بطاقته
    else if (next) next.before(box);       // موضوع: بعد الشرح وقبل المواضيع المرتبطة
    else { const s = make('<section><div class="wrap"></div></section>'); s.firstElementChild.append(box); el.append(s); }
  } catch (e) { console.error(e); }        // إعلان معطوب لا يعطل الصفحة
}
