// تحميل المحتوى والبحث فيه. المحتوى كله ملفات JSON داخل content/.
const cache = new Map();
const json = path => {
  if (!cache.has(path)) cache.set(path, fetch(new URL('../content/' + path, import.meta.url)).then(r => {
    if (!r.ok) throw new Error(`تعذّر تحميل ${path} (${r.status})`);
    return r.json();
  }).catch(e => { cache.delete(path); throw e; }));
  return cache.get(path);
};

export let sections = [];
export let topics = [];      // المنشورة فقط
export async function init() {
  ({ sections } = await json('index.json'));
  topics = sections.flatMap(s => s.topics.filter(t => t.added).map(t => ({ ...t, section: s })));
}
export const topicMeta = id => topics.find(t => t.id === id);
export const section = id => sections.find(s => s.id === id);
export const loadTopic = id => json(`topics/${id}.json`);
export const loadCircuits = () => json('circuits.json');

/** توحيد الكتابة: «المقاومه» و«مقاومات» تطابقان «المقاومة». */
export const norm = s => s.toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640\u0653-\u0655]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ؤ]/g, 'و').replace(/ئ/g, 'ي')
  .split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w => w.length > 4 ? w.replace(/^ال/, '').replace(/(?<=..)(ات|ه)$/, '') : w).join(' ');

export function search(q) {
  const words = norm(q).split(' ').filter(Boolean);
  if (!words.length) return [];
  const out = [];
  for (const s of sections) for (const t of s.topics) {
    const title = norm(`${t.title} ${t.en || ''}`), all = `${title} ${norm(`${t.kw || ''} ${t.desc || ''} ${s.title}`)}`;
    if (!words.every(w => all.includes(w))) continue;
    out.push({ ...t, section: s, rank: (words.every(w => title.includes(w)) ? 2 : 0) + (t.added ? 1 : 0) });
  }
  return out.sort((a, b) => b.rank - a.rank);
}
