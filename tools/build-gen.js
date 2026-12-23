// يشتق من content/ ملفات صغيرة تجلبها الصفحات: ملف واحد لكل موضوع ولكل مجسم بدل القوائم الكاملة، وفهرس بحث خفيف.
// content/gen مولّد: عدّل الملفات الأصلية ثم شغّل npm run build:sw، ولا تعدّل ما في داخله يدويًا.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
const root = new URL('../', import.meta.url), text = p => readFileSync(new URL(p, root), 'utf8'), read = p => JSON.parse(text('content/' + p));
const LIB = ['terms', 'laws', 'symbols', 'units', 'parts', 'devices'];

/** يعيد { اسم الملف: محتواه }. */
export function gen() {
  const out = {}, put = (n, o) => { out[n + '.json'] = JSON.stringify(o); };
  const E = read('explain.json'), M = read('models3d.json'), C = read('circuits.json'), S = read('simple.json'), K = read('tasks.json');
  const lib = Object.fromEntries(LIB.map(k => [k, read(`library/${k}.json`).items])), src = read('library/sources.json').items;
  for (const t of read('index.json').sections.flatMap(s => s.topics).filter(t => t.added)) {
    const d = read(`topics/${t.id}.json`);
    put('t-' + t.id, { d, circuits: Object.fromEntries((d.circuits || []).map(c => [c, C[c]])), solid: M.items.filter(x => x.topics.includes(t.id)).map(x => ({ id: x.id, title: x.title })),
      refs: src.filter(x => x.topics.includes(t.id)), solved: lib.laws.flatMap((x, i) => x.topic === t.id ? [[x.name, i]] : []), zero: E.topics[t.id], plain: S['#topic-' + t.id], task: K[t.id] });
  }
  const T = read('index.json').sections.flatMap(s => s.topics.filter(t => t.added).map(t => ({ ...t, s: s.id }))), at = (l, id) => l.flatMap((x, i) => x.topic === id ? [i] : []);
  put('web', Object.fromEntries(T.map(t => [t.id, { near: [...new Set([...(t.related || []), ...T.filter(x => x.related?.includes(t.id)).map(x => x.id), ...T.filter(x => x.s === t.s && x.id !== t.id).map(x => x.id)])].filter(x => T.some(y => y.id === x)).slice(0, 8),
    ...Object.fromEntries(LIB.map(k => [k, at(lib[k], t.id)]).filter(([, l]) => l.length)), models: M.items.filter(x => x.topics.includes(t.id)).map(x => [x.id, x.title]) }])));
  put('words', E.words);
  put('find', { ...Object.fromEntries(LIB.map(k => [k, lib[k].map(x => [x.name, x.en])])), sources: src.map(x => [x.name, x.en]) });
  put('models', { groups: M.groups, items: M.items.map(x => ({ id: x.id, title: x.title, group: x.group, n: Object.keys(x.parts).length })) });
  M.items.forEach(x => { const i = lib.devices.findIndex(d => d.m3 === x.id), v = lib.devices[i]; put('m-' + x.id, { m: x, say: E.models[x.id], guide: i, dev: v && { x: v.x, bad: v.bad } }); });
  for (const k of ['terms', 'laws', 'symbols', 'units', 'parts']) put('e-' + k, { [k]: E[k] });
  put('e-devices', { models: Object.fromEntries(lib.devices.filter(d => d.m3).map(d => [d.m3, E.models[d.m3]])) });
  put('e-sources', {});
  return out;
}

/** كل الوحدات التي يستوردها الملف مباشرة أو عبر غيره. */
export function closure(f, seen = new Set()) {
  if (seen.has(f)) return seen; seen.add(f);
  for (const [, p] of text(f).matchAll(/^(?:import|export)\s[^;]*?from\s+'(\.[^']+)'/gm)) closure(posix.join(posix.dirname(f), p), seen);
  for (const [, p] of text(f).matchAll(/^import\s+'(\.[^']+)'/gm)) closure(posix.join(posix.dirname(f), p), seen);
  return seen;
}
const app = () => closure('js/app.js');
const more = f => { const a = app(); return [...closure(f)].filter(x => !a.has(x)); };
/** ما يحمّله كل نوع من الصفحات مبكرًا. */
export const PRE = () => ({ topic: more('js/pages/topic.js'), library: more('js/pages/library.js'), home: more('js/pages/home.js') });
/** الأساسيات التي يحفظها عامل الخدمة فورًا، والباقي بعد هدوء الصفحة. */
export const core = () => ['index.html', 'manifest.json', 'css/fonts.css', 'css/app.css', 'css/figures.css', 'js/boot.js', ...app(), ...PRE().home, 'content/index.json', 'content/path.json', 'content/ads.json', 'content/simple.json', 'content/gen/find.json', 'content/gen/words.json',
  ...readdirSync(new URL('fonts/', root)).filter(f => f.endsWith('.woff2')).map(f => 'fonts/' + f), 'icons/icon.svg'];

const swap = (f, a, b, v) => { const s = text(f), i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error(`علامات التوليد غابت من ${f}`); return s.slice(0, i + a.length) + v + s.slice(j); };
export const html = () => swap('index.html', '<!--pre-->', '<!--/pre-->', [...app()].map(f => `<link rel="modulepreload" href="${f}">`).join(''));
export const boot = () => swap('js/boot.js', '/*pre*/', '/*end*/', JSON.stringify(PRE()));

export function write() {
  const dir = new URL('content/gen/', root), all = gen(); mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (f.endsWith('.json') && !Object.hasOwn(all, f)) rmSync(new URL(f, dir));
  for (const [f, v] of Object.entries(all)) { const u = new URL(f, dir); if (!existsSync(u) || readFileSync(u, 'utf8') !== v) writeFileSync(u, v); }
  writeFileSync(new URL('js/boot.js', root), boot()); writeFileSync(new URL('index.html', root), html());
}
