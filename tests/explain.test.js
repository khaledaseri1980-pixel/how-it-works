import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pattern } from '../js/spell-words.js';

const J = p => JSON.parse(readFileSync(new URL('../content/' + p, import.meta.url), 'utf8')), E = J('explain.json');

test('لكل مجسم وموضوع وقطعة شرح من الصفر', () => {
  assert.deepEqual(Object.keys(E.models), J('models3d.json').items.map(x => x.id));
  assert.deepEqual(Object.keys(E.topics).sort(), J('index.json').sections.flatMap(s => s.topics.map(t => t.id)).sort());
  for (const k of ['parts', 'laws', 'symbols', 'units', 'terms']) { assert.equal(E[k].length, J(`library/${k}.json`).items.length, k); E[k].forEach((s, i) => assert.ok(s.length >= 3 && s.every(l => l.length > 10), k + i)); }
  for (const [k, x] of [...Object.entries(E.models), ...Object.entries(E.topics)]) { assert.ok(x.steps.length >= 4, k); assert.ok(x.tip.length > 30, k); }
  for (const x of Object.values(E.models)) assert.ok(x.s.length > 40);
});

test('المصطلح يُلتقط كلمة كاملة، والأطول قبل الأقصر', () => {
  const P = pattern(E.words), names = s => [...s.matchAll(P.re)].map(m => E.words[P.find(m[1])][0]);
  assert.deepEqual(names('يمر التيّار في الملف'), ['تيار', 'ملف']);
  assert.deepEqual(names('وبالجهد المناسب'), ['جهد']);
  assert.deepEqual(names('تيار الاندفاع كبير'), ['اندفاع']);
  assert.deepEqual(names('اختيار مجهد وملفوف ومقصور'), []);
  const all = E.words.flatMap(w => w[1]); assert.equal(new Set(all).size, all.length);
  for (const [n, , t] of E.words) assert.ok(t.length > 40, n);
});

test('لكل موضوع مهمة آمنة تُجرَّب في البيت', () => {
  const T = J('tasks.json');
  assert.deepEqual(Object.keys(T).sort(), J('index.json').sections.flatMap(s => s.topics.map(t => t.id)).sort());
  for (const [k, x] of Object.entries(T)) { assert.ok(x.do.length > 30 && x.do.length < 170, k); assert.ok(x.see.length > 10, k); assert.ok(x.why.length > 25, k); }
});
