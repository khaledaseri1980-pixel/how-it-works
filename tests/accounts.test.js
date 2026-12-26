import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { merge } from '../js/merge.js';
const P = (games = [], o = {}) => ({ fav: [], done: [], games, goal: null, ...o });
test('الدمج يجمع تقدّم الجهازين ولا يضيع شيئًا', () => {
  assert.deepEqual(merge(P(['a']), P(['b']), null).games, ['b', 'a']);
  assert.deepEqual(merge(P(['a']), null, P(['a'])).games, ['a']);   // حُذف مستند الحساب: يبقى ما في الجهاز
});
test('ما حُذف من جهاز لا يعود من الآخر', () => {
  assert.deepEqual(merge(P(['a']), P(['a', 'b']), P(['a', 'b'])).games, ['a']);
  assert.deepEqual(merge(P(['a', 'b']), P(['b']), P(['a', 'b'])).games, ['b']);
  assert.equal(merge(P([], { goal: null }), P([], { goal: 'home' }), P([], { goal: 'home' })).goal, null);
});
test('بيانات تالفة لا تكسر الدمج', () => { assert.deepEqual(merge({ games: 'x', fav: [1, 'k'] }, { done: null }, {}), P([], { fav: ['k'] })); });
test('لا مفتاح خادم في الموقع، وكل مجموعة لها قاعدة', () => {
  for (const f of readdirSync(new URL('../js', import.meta.url), { recursive: true })) if (f.endsWith('.js')) assert.doesNotMatch(readFileSync(new URL('../js/' + f, import.meta.url), 'utf8'), /PRIVATE KEY|service_account/, f);
  const r = readFileSync(new URL('../docs/firebase/firestore.rules', import.meta.url), 'utf8');
  for (const c of new Set([...readFileSync(new URL('../js/cloud.js', import.meta.url), 'utf8').matchAll(/\(db, '(\w+)'/g)].map(m => m[1]))) assert.ok(r.includes(`match /${c}/{`) || r.includes(`match /${c}/public {`), c);
  assert.doesNotMatch(r, /if true|@/);
});
