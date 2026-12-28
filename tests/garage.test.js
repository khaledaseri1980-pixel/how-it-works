// كراج سعد: يدخله اللاعب من بابه، وحكم القطعة يتبع القياس.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Q from '../js/day/street.js';
import { walker } from '../js/day/walk.js';
import { AT, GATE, PIECES, draw, judge } from '../js/day/garage.js';
const K = walker(Q);
test('الكراج: تصل إلى كل ما فيه، وبابه المغلق يمنعك', () => {
  for (const k of ['scrap', 'shelf', 'bench', 'washer', 'motor']) { const f = { scrap: [1, 0], shelf: [-1, 0], bench: [0, 1], washer: [1, 0], motor: [1, 0] }[k], to = [AT[k][0] + f[0] * 0.9, AT[k][2] + f[1] * 0.9], p = K.path([7, -6], to, K.walls({})); assert.ok(p, k); const e = p.at(-1); assert.ok(Math.hypot(e[0] - to[0], e[1] - to[1]) < 0.5, k); }
  const [, z] = K.step(7, -6, 0, -4, [...K.walls({}), GATE]); assert.ok(z > -8.2); assert.ok(K.step(7, -6, 0, -4, K.walls({}))[1] < -9.5);
});
test('الخردة: السليم والتالف مختلفا القراءة، والحكم من القياس', () => {
  for (const [n, how, good, bad, why] of Object.values(PIECES)) { assert.ok(n && how && why); assert.notEqual(good, bad); }
  let last; for (let i = 0; i < 60; i++) { const q = draw(last); assert.notEqual(q.id, last); last = q.id; assert.equal(q.read, PIECES[q.id][q.good ? 2 : 3]); assert.ok(judge(q, q.good)); assert.ok(!judge(q, !q.good)); }
});
