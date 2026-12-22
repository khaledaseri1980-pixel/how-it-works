// يتحقق أن كل موضوع منشور مكتمل وأن ما يشير إليه موجود.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { DEFAULTS } from '../js/engine/solver.js';
const url = p => new URL('../' + p, import.meta.url), read = p => readFileSync(url(p), 'utf8');
const index = JSON.parse(read('content/index.json')), lib = JSON.parse(read('content/circuits.json'));
for (const t of index.sections.flatMap(s => s.topics).filter(t => t.added)) test('موضوع ' + t.id, () => {
  for (const k of ['id', 'title', 'en', 'desc', 'visual', 'mins', 'level']) assert.ok(t[k], k);
  assert.match(t.id, /^[a-z0-9-]+$/);
  const [name, circuit] = t.visual.split(':');
  const d = JSON.parse(read(`content/topics/${t.id}.json`)), file = `js/visuals/${name}.js`;
  for (const k of ['intro', 'definition', 'principle', 'parts', 'steps', 'equations', 'uses', 'faults', 'safety', 'summary', 'quiz']) assert.ok(d[k]?.length, k);
  assert.ok(existsSync(url(file)), file);
  const keys = circuit ? new Set(lib[circuit].parts.map(p => p.id)) : new Set([...read(file).matchAll(/data-part="([^"]+)"/g)].flatMap(m => m[1].split(' ')));
  for (const p of d.parts) assert.ok(keys.has(p.key), 'جزء غير مرسوم: ' + p.key);
  for (const s of d.steps) assert.ok(!s.hl || keys.has(s.hl), 'إبراز غير مرسوم: ' + s.hl);
  for (const c of d.circuits || []) assert.ok(lib[c], 'دائرة ' + c);
  for (const s of circuit ? d.steps : []) for (const k of [s.set || {}].flat().flatMap(Object.keys)) assert.ok(keys.has(k), 'عنصر خطوة: ' + k);
  for (const r of t.related || []) assert.ok(index.sections.some(s => s.topics.some(x => x.id === r && x.added)), 'مرتبط ' + r);
  for (const q of d.quiz) {
    if (q.type === 'mc') { assert.ok(q.options[q.a]); q.options.forEach(o => assert.equal(o.length, 2)); }
    else { assert.ok(q.why); if (q.type === 'num') assert.equal(typeof q.a, 'number'); if (q.type === 'tf') assert.equal(typeof q.a, 'boolean'); if (q.type === 'order') assert.ok(q.items.length > 2); }
  }
});
test('عناصر الدوائر معروفة', () => { for (const c of Object.values(lib)) { const ids = c.parts.map(p => p.id); assert.equal(new Set(ids).size, ids.length); for (const p of c.parts) { assert.ok(DEFAULTS[p.t], p.t); assert.ok(p.t !== 'contact' || ids.includes(p.coil)); } } });
test('كل تصنيف فيه شرح منشور', () => { for (const s of index.sections) assert.ok(index.sections.some(x => x.topics.some(t => t.added && (x === s || t.also?.includes(s.id)))), s.id); });
