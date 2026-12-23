// عدّاد الزوار عبر GoatCounter: يرسل اسم الصفحة ومصدر الزيارة وعرض الشاشة، بلا كوكيز ولا سكربت خارجي.
// للتفعيل: اكتب رمز الحساب في CODE، وأضف عنوانه إلى connect-src في index.html. الاختبار يتأكد من تطابقهما.
import { store } from './store.js';

export const CODE = 'howitworks-ar';
export const counting = !!CODE;
export const endpoint = code => `https://${code}.goatcounter.com/count`;
/** عنوان الطلب. الحدث (مثل ضغطة إعلان) اسمه بلا شرطة مائلة. */
export const hit = (code, { p, t, r, w, e }) => endpoint(code) + '?' + new URLSearchParams({ p, t, ...(r && { r }), ...(w && { s: w }), ...(e && { e: 'true' }), rnd: Math.random().toString(36).slice(2, 7) });

const skip = () => !counting || store.setting('nocount') || navigator.webdriver || self !== top || /^(localhost|127\.|10\.|192\.168\.|\[)/.test(location.hostname);
const send = x => { if (!skip()) try { navigator.sendBeacon(hit(CODE, { ...x, w: screen.width })); } catch { /* العدّ لا يعطل الموقع */ } };

let last = null, from = globalThis.document?.referrer;
export function countPage(hash, title) {
  if (hash === last) return;               // إعادة رسم الصفحة نفسها ليست زيارة
  last = hash; send({ p: '/' + (hash === 'home' ? '' : hash), t: title, r: from }); from = '';
}
/** رأي الزائر في شرح: نعم أو لا مع اسم الموضوع فقط. */
export const countRate = (v, t) => send({ p: `rate-${v}-${t.id}`, t: t.title, e: true });
export const countAd = (store, title) => send({ p: 'ad-' + store, t: title, e: true });
/** كلمة البحث وهل وجدت نتيجة، بلا ما قد يكون رقم هاتف أو بريدًا، ومرة واحدة لكل كلمة. */
const asked = new Set();
export const cleanQuery = q => { q = q.trim().replace(/\s+/g, ' ').toLowerCase(); return q.length > 1 && q.length <= 40 && !/[@/:]|\d{5}|\d[\d\s-]{6}/.test(q) ? q : ''; };
export function countSearch(q, found) { q = cleanQuery(q); if (!q || asked.has(q)) return; asked.add(q); send({ p: (found ? 'search-' : 'nosearch-') + q, t: (found ? 'بحث: ' : 'بلا نتيجة: ') + q, e: true }); }
