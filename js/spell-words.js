// نمط يلتقط المصطلحات في النص العربي مع حروف الجر والتشكيل.
const HARAKAT = '[\\u064B-\\u0652]*';
const loose = w => [...w].map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join(HARAKAT) + HARAKAT;
/** نمط واحد لكل المصطلحات، الأطول أولًا كي لا يسبق «تيار» «تيار الاندفاع». */
export function pattern(words) {
  const all = words.flatMap(([, forms], i) => forms.map(f => [f, i])).sort((a, b) => b[0].length - a[0].length);
  const plain = s => s.replace(/[\u064B-\u0652]/g, ''), at = new Map(all.map(([f, i]) => [plain(f), i]));
  const re = new RegExp(`(?<![\\u0600-\\u06FFA-Za-z0-9])(?:[وف])?(?:ب|ل|ك)?(${all.map(x => loose(x[0])).join('|')})(?![\\u0600-\\u065FA-Za-z0-9\\u066E-\\u06FF])`, 'g');
  return { re, find: s => at.get(plain(s)) };
}
