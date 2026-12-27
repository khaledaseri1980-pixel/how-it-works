// إسعاف المصعوق: خمس خطوات مرتبة، وتُبرز خطوة كل مرة.
import { choice } from '../ui.js';
import { board, text } from './kit.js';

const S = [['look', 'انظر', 'لا تلمسه. قد يكون ما زال موصولًا.'], ['off', 'افصل', 'القاطع الرئيسي أو القابس.'], ['call', 'اتصل', 'بالإسعاف، واطلب جهاز الصدمة.'], ['check', 'افحص', 'هل يستجيب؟ هل يتنفس طبيعيًا؟'], ['cpr', 'أنعش', '30 ضغطة ثم نفَسان.']];
export default function () {
  let k = 'look';
  const el = board('خطوات إسعاف المصاب بصعقة كهربائية', S.map(([id, t], i) => { const x = 532 - i * 123;
    return `<g data-part="${id}"><rect class="c" x="${x}" y="90" width="96" height="150" rx="12" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><circle cx="${x + 48}" cy="140" r="26" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/><text class="big" x="${x + 48}" y="150" text-anchor="middle">${i + 1}</text><text class="mid" x="${x + 48}" y="212" text-anchor="middle">${t}</text></g>`; }).join('') + '<text class="mid m" x="320" y="320" text-anchor="middle"></text>');
  const show = v => { k = v; S.forEach(([id]) => { el.querySelector(`[data-part="${id}"] .c`).style.fill = id === k ? 'color-mix(in srgb,var(--or) 40%,var(--sheet))' : 'var(--sheet)'; }); text(el, { '.m': S.find(q => q[0] === k)[2] }); };
  const c = choice('الخطوة', S.map(([a, t]) => [a, t]), k, show); show(k);
  return { el, controls: [c], set(o) { if (o.k) { c.set(o.k); show(o.k); } }, frame() {} };
}
