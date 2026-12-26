// تحميل المحتوى والبحث فيه. المحتوى كله ملفات JSON داخل content/.
import { LAB, LIBRARY, MORE, PLAY, TOOLS } from './nav.js';
import { expand, lexicon, norm } from './spell.js';
export { norm };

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
/** كل ما تعرضه صفحة الموضوع في ملف واحد. */
export const loadTopic = id => json(`gen/t-${id}.json`);
export const loadWeb = () => json('gen/web.json');
export const loadUpdates = () => json('updates.json');
export const loadWords = () => json('gen/words.json');
export const loadModelList = () => json('gen/models.json');
export const loadModel = id => json(`gen/m-${id}.json`);
/** أسماء عناصر المكتبة وحدها: {القسم: [[الاسم، الإنجليزي]]}. */
export const loadNames = () => json('gen/find.json');
export const loadCircuits = () => json('circuits.json');
export const loadExperiments = () => json('experiments.json');
export const loadStart = () => json('start.json');
export const loadCompare = () => json('compare.json');
export const loadRelations = () => json('relations.json');
export const loadAds = () => json('ads.json');
export const loadZero = () => json('zero.json');
export const loadSimple = () => json('simple.json');
export const loadExplain = kind => json(`gen/e-${kind}.json`);
export const loadTasks = () => json('tasks.json');
export const loadPath = () => json('path.json');
export const loadQuiz = () => json('quiz.json');
export const loadBuy = () => json('buy.json');
export const loadCodes = () => json('codes.json');
export const loadFaq = () => json('faq.json');
export const loadFaults = () => json('faults.json');
export const loadModels3d = () => json('models3d.json');
export const loadLibrary = kind => json(`library/${kind}.json`);

const places = [{ id: 'path', href: '#path', title: 'المسار التعليمي', desc: 'من أين تبدأ، وما بعده، وأين تنتهي.', kw: 'ابدأ تعلم مبتدئ خطة ترتيب من الصفر', where: 'المسار التعليمي' }, { id: 'zero', href: '#zero', title: 'الكهرباء من الصفر', desc: 'ما الكهرباء؟ وما الدائرة والمفتاح والجهد؟ لمن لا يعرف شيئًا عنها.', kw: 'مبتدئ نيوترال دائرة اللمبة قراءة الدائرة معنى الدائرة المفتاح الحمل المصدر القصر أبسط', where: 'المسار التعليمي' }, ...PLAY.map(x => ({ ...x, where: 'العب وتعلّم' })), ...LAB.map(x => ({ ...x, where: 'المختبر' })), ...TOOLS.map(x => ({ ...x, where: 'الأدوات' })), ...LIBRARY.map(x => ({ ...x, where: 'المكتبة' })), ...MORE.map(x => ({ ...x, where: 'المزيد' }))];
let entries = [];
/** يضيف محتوى المكتبة إلى البحث العام. */
export async function loadLibraryIndex() {
  const names = await loadNames();
  entries = LIBRARY.flatMap(k => names[k.id].map(([title, en], i) => ({ title, en, href: `#library-${k.id}-${i}`, where: k.title }))); words = null;
}

const seen = new Map(), flatText = t => seen.get(t) ?? (seen.set(t, norm(t)), seen.get(t));   // نصوص الموقع ثابتة، فتُوحَّد مرة واحدة
/** يعيد دالة تختبر هل يحوي النص كل كلمات البحث أو بدائلها. fixed ما فُهم من تهجئة مختلفة. */
export function matcher(q, lex) {
  const { groups, fixed } = expand(q, lex);
  return Object.assign(text => { const t = flatText(text); return groups.every(g => g.some(w => t.includes(w))); }, { empty: !groups.length, fixed,
    starts: text => { const t = ' ' + flatText(text); return groups.every(g => g.some(w => t.includes(' ' + w))); } });
}
let words = null;
const lexiconAll = () => words ||= lexicon([...topics.flatMap(t => [t.title, t.en || '', t.kw || '']), ...places.flatMap(x => [x.title, x.kw]), ...entries.flatMap(x => [x.title, x.en || ''])]);
/** بحث في قائمة نصوص: الكلمة كما كُتبت أولًا، فإن لم توجد فأقرب كلمة في الموقع، ثم أقرب كلمة في النصوص نفسها. */
export function forgiving(q, texts) {
  const plain = matcher(q), some = h => texts.some(t => h(t));
  if (plain.empty || some(plain)) return plain;
  const near = matcher(q, lexiconAll()); if (some(near)) return near;
  const own = matcher(q, lexicon(texts)); return some(own) ? own : plain;
}

function find(hit) {
  // «قاطع» تطابق بداية كلمة قبل أن تطابق وسطها، فلا تسبق «المقاطع» القواطعَ
  const { starts } = hit, near = (title, all) => (starts(title) ? 4 : 0) - (starts(all) ? 0 : 4);
  const out = [];
  for (const s of sections) for (const t of s.topics) {
    const name = `${t.title} ${t.en || ''}`, all = `${name} ${t.kw || ''} ${t.desc || ''}`;
    if (!hit(`${all} ${s.title}`)) continue;
    out.push({ title: t.title, href: t.added ? `#topic-${t.id}` : `#section-${s.id}`, where: t.added ? s.title : `${s.title}، قيد الإعداد`, soon: !t.added, sure: starts(all),
      rank: (t.added ? 4 : 0) + (hit(name) ? 2 : 0) + (starts(t.kw || '') ? 3 : 0) + near(name, all) });
  }
  for (const x of places) { const all = `${x.title} ${x.kw}`; if (hit(all)) out.push({ ...x, sure: starts(all), rank: 5 + near(x.title, all) }); }
  for (const x of entries) { const all = `${x.title} ${x.en || ''}`; if (hit(all)) out.push({ ...x, sure: starts(all), rank: 3 + near(all, all) }); }
  return out.sort((a, b) => b.rank - a.rank);
}

/** نتائج البحث العام. إن لم تبدأ أي كلمة بما كُتب فهو غالبًا خطأ إملائي، فتتقدم نتائج أقرب كلمة. */
export function search(q) {
  const hit = matcher(q); if (hit.empty) return [];
  const list = find(hit); if (list.some(x => x.sure)) return Object.assign(list, { fixed: hit.fixed });
  const near = matcher(q, lexiconAll()), more = near.fixed ? find(near) : [], had = new Set(more.map(x => x.href));
  return more.length ? Object.assign([...more, ...list.filter(x => !had.has(x.href))], { fixed: near.fixed }) : list;
}
