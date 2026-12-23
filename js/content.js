// تحميل المحتوى والبحث فيه. المحتوى كله ملفات JSON داخل content/.
import { LAB, LIBRARY, MORE, TOOLS } from './nav.js';

const cache = new Map();
const json = path => {
  if (!cache.has(path)) cache.set(path, fetch(new URL('../content/' + path, import.meta.url)).then(r => {
    if (!r.ok) throw new Error(`تعذّر تحميل ${path} (${r.status})`);
    return r.json();
  }).catch(e => { cache.delete(path); throw e; }));
  return cache.get(path);
};

export let sections = [];
export let path = [];        // مراحل التعلّم من الأبسط إلى الأعقد
export let topics = [];      // المنشورة فقط
export async function init() {
  ({ sections, path } = await json('index.json'));
  const rank = new Map(path.flatMap(p => p.topics).map((id, i) => [id, i]));
  topics = sections.flatMap(s => s.topics.filter(t => t.added).map(t => ({ ...t, section: s }))).sort((a, b) => rank.get(a.id) - rank.get(b.id));
}
/** المرحلة التي يقع فيها الموضوع، ورقمها. */
export const stageOf = id => { const n = path.findIndex(p => p.topics.includes(id)); return { ...path[n], n: n + 1 }; };
export const topicMeta = id => topics.find(t => t.id === id);
export const section = id => sections.find(s => s.id === id);
/** مواضيع القسم المنشورة، ومعها ما ينتمي إليه من أقسام أخرى عبر also. */
export const topicsIn = s => topics.filter(t => t.section === s || t.also?.includes(s.id));
export const loadTopic = id => json(`topics/${id}.json`);
export const loadCircuits = () => json('circuits.json');
export const loadExperiments = () => json('experiments.json');
export const loadStart = () => json('start.json');
export const loadCompare = () => json('compare.json');
export const loadRelations = () => json('relations.json');
export const loadAds = () => json('ads.json');
export const loadZero = () => json('zero.json');
export const loadSimple = () => json('simple.json');
export const loadPath = () => json('path.json');
export const loadQuiz = () => json('quiz.json');
export const loadBuy = () => json('buy.json');
export const loadCodes = () => json('codes.json');
export const loadFaq = () => json('faq.json');
export const loadFaults = () => json('faults.json');
export const loadModels3d = () => json('models3d.json');
export const loadLibrary = kind => json(`library/${kind}.json`);

const places = [{ id: 'path', href: '#path', title: 'المسار التعليمي', desc: 'من أين تبدأ، وما بعده، وأين تنتهي.', kw: 'ابدأ تعلم مبتدئ خطة ترتيب من الصفر', where: 'المسار التعليمي' }, { id: 'zero', href: '#zero', title: 'الكهرباء من الصفر', desc: 'ما الكهرباء؟ وما الدائرة والمفتاح والجهد؟ لمن لا يعرف شيئًا عنها.', kw: 'مبتدئ نيوترال دائرة اللمبة قراءة الدائرة معنى الدائرة المفتاح الحمل المصدر القصر أبسط', where: 'المسار التعليمي' }, ...LAB.map(x => ({ ...x, where: 'المختبر' })), ...TOOLS.map(x => ({ ...x, where: 'الأدوات' })), ...LIBRARY.map(x => ({ ...x, where: 'المكتبة' })), ...MORE.map(x => ({ ...x, where: 'المزيد' }))];
let entries = [];
/** يضيف محتوى المكتبة إلى البحث العام. */
export async function loadLibraryIndex() {
  const all = await Promise.all(LIBRARY.map(async k => (await loadLibrary(k.id)).items.map((x, i) => ({ title: x.name, en: x.en, href: `#library-${k.id}-${i}`, where: k.title }))));
  entries = all.flat();
}

/** توحيد الكتابة: «المقاومه» و«مقاومات» تطابقان «المقاومة». */
export const norm = s => s.toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640\u0653-\u0655]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ؤ]/g, 'و').replace(/ئ/g, 'ي')
  .split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w => w.length > 4 ? w.replace(/^ال/, '').replace(/(?<=..)(ات|ه)$/, '') : w).join(' ');

/** يعيد دالة تختبر هل يحوي النص كل كلمات البحث. */
export function matcher(q) {
  const words = norm(q).split(' ').filter(Boolean);
  return Object.assign(text => { const t = norm(text); return words.every(w => t.includes(w)); }, { empty: !words.length });
}

export function search(q) {
  const hit = matcher(q);
  if (hit.empty) return [];
  // «قاطع» تطابق بداية كلمة قبل أن تطابق وسطها، فلا تسبق «المقاطع» القواطعَ
  const words = norm(q).split(' ').filter(Boolean), starts = text => { const l = norm(text).split(' '); return words.every(w => l.some(x => x.startsWith(w))); };
  const near = (title, all) => (starts(title) ? 4 : 0) - (starts(all) ? 0 : 4);
  const out = [];
  for (const s of sections) for (const t of s.topics) {
    if (!hit(`${t.title} ${t.en || ''} ${t.kw || ''} ${t.desc || ''} ${s.title}`)) continue;
    out.push({ title: t.title, href: t.added ? `#topic-${t.id}` : `#section-${s.id}`, where: t.added ? s.title : `${s.title}، قيد الإعداد`, soon: !t.added,
      rank: (t.added ? 4 : 0) + (hit(`${t.title} ${t.en || ''}`) ? 2 : 0) + (starts(t.kw || '') ? 3 : 0) + near(`${t.title} ${t.en || ''}`, `${t.title} ${t.en || ''} ${t.kw || ''} ${t.desc || ''}`) });
  }
  for (const x of places) if (hit(`${x.title} ${x.kw}`)) out.push({ ...x, rank: 5 + near(x.title, `${x.title} ${x.kw}`) });
  for (const x of entries) if (hit(`${x.title} ${x.en || ''}`)) out.push({ ...x, rank: 3 + near(`${x.title} ${x.en || ''}`, `${x.title} ${x.en || ''}`) });
  return out.sort((a, b) => b.rank - a.rank);
}
