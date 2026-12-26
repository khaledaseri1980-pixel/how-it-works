import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bellVerdict, double, doubleVerdict, lampVerdict, socket, stairVerdict } from '../js/games/rules.js';

test('المقبس: كل توصيل خاطئ يحاكي عطله', () => {
  const k = (L, N, E) => socket({ L, N, E }).kind;
  assert.equal(k('L', 'N', 'E'), 'ok'); assert.equal(k('N', 'L', 'E'), 'warn'); assert.equal(k('E', 'N', 'L'), 'shock'); assert.equal(k('L', 'E', 'N'), 'trip');
  assert.equal(k('L', 'N', ''), 'warn'); assert.equal(k('L', '', 'E'), 'dead'); assert.equal(k('N', 'E', 'L'), 'shock'); assert.equal(k('E', 'L', 'N'), 'trip');
});
test('المفتاح واللمبة: الصحيح والقصر والمحايد', () => {
  const k = w => lampVerdict(w).kind;
  assert.equal(k([['P', 'S1'], ['S2', 'A'], ['B', 'Q']]), 'ok'); assert.equal(k([['P', 'S1'], ['S2', 'B'], ['A', 'Q']]), 'warn'); assert.equal(k([['P', 'A'], ['B', 'S1'], ['S2', 'Q']]), 'warn');
  assert.equal(k([['P', 'A'], ['B', 'Q']]), 'warn'); assert.equal(k([['P', 'Q']]), 'short'); assert.equal(k([['P', 'S1'], ['S2', 'Q']]), 'latent'); assert.equal(k([['P', 'A']]), 'dead');
});
test('الدرج: طرف ووسط', () => {
  const k = at => stairVerdict(at).kind, A = { a0: 'L', a1: 'T1', a2: 'T2' }, B = { b0: 'K', b1: 'T1', b2: 'T2' };
  assert.equal(k({ ...A, ...B }), 'ok'); assert.equal(k({ ...A, b0: 'K', b1: 'T2', b2: 'T1' }), 'ok'); assert.equal(k({ a0: 'T1', a1: 'L', a2: 'T2', ...B }), 'warn'); assert.equal(k({ ...A, b0: 'T1', b1: 'K', b2: 'T2' }), 'warn');
  const U = { b0: 'K', b1: 'U1', b2: 'U2' }, m = (...x) => Object.fromEntries(x.map((c, i) => ['m' + i, c]));
  assert.equal(k({ ...A, ...U, ...m('T1', 'T2', 'U1', 'U2') }), 'ok'); assert.equal(k({ ...A, ...U, ...m('U2', 'U1', 'T1', 'T2') }), 'ok'); assert.notEqual(k({ ...A, ...U, ...m('T1', 'U1', 'T2', 'U2') }), 'ok');
});
test('الجرس: الصحيح والأعطال', () => {
  const k = w => bellVerdict(w).kind;
  assert.equal(k([['P', 'S1'], ['S2', 'A'], ['B', 'Q']]), 'ok'); assert.equal(k([['P', 'S1'], ['S2', 'B'], ['A', 'Q']]), 'ok'); assert.equal(k([['P', 'A'], ['B', 'Q']]), 'stuck'); assert.equal(k([['P', 'S1'], ['S2', 'Q']]), 'latent'); assert.equal(k([['P', 'A'], ['B', 'S1'], ['S2', 'Q']]), 'warn');
});
test('المزدوج: كل زر للمبته', () => {
  const ok = { d0: 'L', d1: 'K', d2: 'M' }, bad = { d0: 'K', d1: 'L', d2: 'M' };
  assert.equal(doubleVerdict(ok).kind, 'ok'); assert.deepEqual(double(ok, true, false), { k: true, m: false }); assert.deepEqual(double(ok, false, true), { k: false, m: true });
  assert.equal(doubleVerdict(bad).kind, 'warn'); assert.deepEqual(double(bad, false, true), { k: false, m: false }); assert.deepEqual(double(bad, true, true), { k: true, m: true });
});
