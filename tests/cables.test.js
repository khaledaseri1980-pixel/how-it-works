import test from 'node:test';
import assert from 'node:assert/strict';
import { CODES, LAYER, MATS, SRC, TYPES, WAYS, carry, state } from '../js/tools/cables-data.js';
import { SCENES, about } from '../js/visuals/real-all.js';

test('كل كابل له طبقات مشروحة ومشهد', () => {
  for (const x of TYPES) {
    assert.ok(x.use && x.no && x.code, x.id); for (const [k] of x.coat) assert.ok(LAYER[k], x.id + k);
    const l = SCENES['cb-' + x.id]().labels({}); assert.ok(l.length > 1, x.id); for (const [n, p] of l) { assert.ok(about('cb-' + x.id, n), x.id + n); assert.ok(p.every(Number.isFinite)); }
  }
  for (const [, u] of SRC) assert.match(u, /^https:/);
});
test('أجزاء الرمز تعيد كتابة الرمز كاملًا', () => { for (const [c, , s] of CODES) assert.equal(s.map(x => x[0]).join('').replace(/[ /]/g, ''), c.replace(/[ /]/g, '')); });
test('الحرارة والتجاور يقللان الحمل، والعزل المعدني آخر ما يتلف', () => {
  for (const w of WAYS) { assert.ok(carry(w, 1, 1) < carry(w, 0, 1)); assert.ok(carry(w, 0, 3) < carry(w, 0, 2)); }
  assert.equal(state(MATS[0], 70)[0], 'ok'); assert.equal(state(MATS[0], 90)[0], 'warn'); assert.equal(state(MATS[1], 90)[0], 'ok'); assert.equal(state(MATS[0], 170)[0], 'bad');
});
