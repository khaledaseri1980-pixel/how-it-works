// بحث يفهم كلام الناس: وصف العطل بالعامية يقدّم الأعراض والتحذير قبل المواضيع.
import { loadFaults, loadLibrary } from '../content.js';
import { norm } from '../spell.js';
import { symptoms } from './fix.js';
import { rank, words } from './urgent.js';

// علامات أن السائل يصف مشكلة، لا يطلب موضوعًا
const TROUBLE = / (ما|مو|مب|مش|لا) | (ي|ت)(فصل|طفي|طفى|سخن|حمي|قطع|هرب|سرب|نقط|خر|صفر|طن|رج|حترق|دخن|ولع|كهرب)\S* | (خربا|خربت|عطلا|تعطل|طافي|ريحه|رايحه|دخان|شرار|صوت|تسريب|مويه|مويا|صعق|انصعق)\S* /;
export const troubled = q => TROUBLE.test(` ${norm(q)} `);

let list = null;
const all = () => list ||= Promise.all([loadFaults(), loadLibrary('devices')]).then(([F, { items }]) =>
  ['h', ...items.keys()].flatMap(k => symptoms(F, k).map((s, i) => ({ s, href: `#fix-${k}-${i}`, n: k === 'h' ? 'كهرباء البيت' : items[k].name })))).catch(e => { list = null; throw e; });

/** أقرب أعراض لوصف السائل، أو لا شيء إن لم يكن يصف مشكلة. */
export async function faults(q, max = 4) {
  if (!troubled(q) || !words(q).length) return [];
  const head = a => `${a.n} ${a.s.t}`;
  let r = rank(q, await all(), head, a => `${head(a)} ${a.s.c.map(c => c[0]).join(' ')}`);
  // المشكلة في الفيش أو المقبس أو اللوحة: كهرباء البيت أولًا
  if (words(q).some(w => /^(ال)?(قابس|مقبس|لوحه|قاطع)$/.test(w))) r = [...r.filter(a => a.n === 'كهرباء البيت'), ...r.filter(a => a.n !== 'كهرباء البيت')];
  return r.slice(0, max)
    .map(a => ({ href: a.href, title: a.s.t, where: `فيه مشكلة؟ · ${a.n}` }));
}
