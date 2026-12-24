import test from 'node:test';
import assert from 'node:assert/strict';
import { SRC, boxSvg, check, coilSvg } from '../js/tools/star.js';

test('حكم التوصيل يطابق لوحة المحرك', () => {
  const k = (c, n, m) => check(c, n, m).k;
  assert.equal(check(230, 400, 'star').v, 231); assert.equal(k(230, 400, 'star'), 'ok'); assert.equal(k(230, 400, 'delta'), 'bad'); assert.equal(k(400, 400, 'delta'), 'ok'); assert.equal(k(400, 400, 'star'), 'warn'); assert.equal(k(230, 230, 'delta'), 'ok'); assert.equal(k(400, 230, 'delta'), 'warn');
  for (const m of ['star', 'delta']) { assert.doesNotMatch(boxSvg(m) + coilSvg(m, 231, 400), /NaN|undefined/); assert.equal(boxSvg(m).split('class="sdj"').length - 1, m === 'star' ? 2 : 3); }
  for (const [, u] of SRC) assert.match(u, /^https:/);
});
