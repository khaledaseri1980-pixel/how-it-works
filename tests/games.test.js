import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lampVerdict, socket } from '../js/games/rules.js';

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
