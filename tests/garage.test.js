// كراج سعد: يدخله اللاعب من بابه، وحكم القطعة يتبع القياس.
import test from 'node:test';
import { readFileSync } from 'node:fs';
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
test('يد سعد: ملفها سليم وصغير، والأدوات بعدد خانات الحزام', () => {
  const b = readFileSync(new URL('../img/day/cast/hand.bin', import.meta.url)), l = b.readUInt32LE(0), H = JSON.parse(b.subarray(4, 4 + l).toString()); assert.equal(b.length, 4 + l + Math.ceil(H.n * 6 / 4) * 4 + H.n * 8 + H.i * 2); assert.ok(b.length < 2e5); let max = 0; for (let i = 0; i < H.i; i++) max = Math.max(max, b.readUInt16LE(b.length - H.i * 2 + i * 2)); assert.ok(max < H.n);
  const n = s => readFileSync(new URL(`../js/day/${s}.js`, import.meta.url), 'utf8'), tips = n('hands').match(/TIP = \[([^\]]+)\]/)[1].split(',').length; assert.equal(tips, (n('cards').match(/export const KIT = .*\n/)[0].match(/\['/g) || []).length);
});
