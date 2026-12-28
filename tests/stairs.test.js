// مهمة أبي ناصر: مفتاحا الدرج. الأعطال الأربعة تُحل، والتخمين واللمس الحي لهما ثمن.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { Mission, TERM } from '../js/day/stairs.js';
const ALL = ['down', 'up'].flatMap(a => ['1', '2'].map(t => [a, t])), four = m => ['00', '01', '10', '11'].map(k => { [m.pos.down, m.pos.up] = [...k].map(Number); m.solve(); return m.lit(); });
test('الدرج: التوصيل الخاطئ يضيء في وضع واحد من أربعة، والصحيح يتغير مع كل ضغطة', () => {
  for (const [a, t] of ALL) { const m = new Mission(a, t); assert.equal(m.lit(), false); assert.ok(m.lit('lobby')); assert.equal(four(m).filter(Boolean).length, 1, a + t); const w = m.wires[a]; [w.C, w[t]] = [w[t], w.C]; const g = four(m); assert.deepEqual(g, [true, false, false, true]); [w[1], w[2]] = [w[2], w[1]]; assert.deepEqual(four(m), [false, true, true, false], 'تبديل الطرفين لا يضر'); assert.ok(m.fixed); }
});
test('الدرج: من يتبع التلميحات وحدها ينال ثلاث نجوم، في كل عطل', () => {
  for (const [a, t] of ALL) { const m = new Mission(a, t); let n = 0; while (!m.done && n++ < 60) { const [s, k] = m.next(); assert.ok(s && k, s);
    if (k === 'host') m.tested ? assert.equal(m.finish().count, 3) : m.ask(s.includes('غيّر') ? 'who' : 'how'); else if (k === 'board') { if (s.includes('أزل القفل')) m.lock(false); else if (s.includes('ضع القفل')) m.lock(true); else assert.ok(m.breaker(s.includes('المقابس') ? 'socket' : 'light', s.startsWith('ارفع'))); } else if (k === 'sock') assert.ok(m.prove()); else if (s.startsWith('اضغط')) m.press(k); else if (s.startsWith('أخرج')) assert.equal(m.pull(k), 'found'); else if (s.startsWith('افحص')) assert.deepEqual(m.probe(k), [false, false, false]); else if (s.startsWith('انقل')) { const own = { down: 'F', up: 'S' }[k]; assert.ok(m.move(TERM.find(q => m.wires[k][q] === own), 'C')); } else if (s.startsWith('أعد المفتاح')) m.close(); else assert.fail(s); }
    assert.ok(m.done, a + t + ': ' + m.next()[0]); }
});
test('الدرج: فتح مفتاح حي صعقة، والتوصيل الخاطئ أو فتح السليم يضيع الإتقان', () => {
  const m = new Mission('down', '1'); assert.equal(m.pull('down'), 'shock'); assert.equal(m.out, null); m.breaker('light', false); m.lock(true); m.prove(); assert.equal(m.pull('up'), 'right'); assert.equal(m.breaker('light', true), false); m.close(); assert.equal(m.pull('down'), 'found'); m.probe('down'); m.prove(); m.move('1', '2'); m.close(); m.lock(false); m.breaker('light', true); for (let i = 0; i < 4; i++) m.press(i % 2 ? 'up' : 'down'); assert.equal(m.tested, false); assert.ok(m.wrong);
  m.breaker('light', false); m.lock(true); m.prove(); m.pull('down'); m.probe('down'); m.prove(); m.move(TERM.find(q => m.wires.down[q] === 'F'), 'C'); m.close(); m.lock(false); m.breaker('light', true); m.press('down'); m.press('up'); assert.ok(m.tested); assert.deepEqual([m.finish().count], [1]);
  const g = new Mission('up', '2'); g.breaker('light', false); g.pull('up'); g.move('C', '2'); g.close(); g.breaker('light', true); g.press('down'); g.press('up'); assert.ok(g.tested); assert.deepEqual([g.safe, g.finish().bonus], [false, 0], 'العمل بلا تأكد من انعدام الكهرباء');
});

test('عمارة السلم: بابها سالك، والدرج يُصعد مشيًا، وكل شيء فيها يُوصل إليه، وأبو ناصر لا يصعد', async () => {
  const [S, Q, { walker }] = await Promise.all(['street', 'stair', 'walk'].map(f => import(`../js/day/${f}.js`))), K = walker(S), L = S.POINTS.nasser; assert.ok(K.path([S.START.x, S.START.z], [L[0], L[2] + 0.9], K.walls({})));
  const I = walker(Q), w = I.walls({}), F = { down: [0, 1], up: [0, 1], sock: [0, 1], sock2: [0, 1], board: [1, 0], radio: [0, 1], flatA: [-1, 0], flatB: [0, -1], exit: [0, -1], host: [-1, 0] };
  for (const [id, f] of Object.entries(F)) { const p = Q.POINTS[id], r = I.path([Q.START.x, Q.START.z], [p[0] + f[0] * 0.9, p[2] + f[1] * 0.9], w); assert.ok(r, id); const [x, z] = r.at(-1), up = p[1] > Q.TOPY; assert.equal(Q.floor(x, z) > 2, up, id); }
  for (const p of [Q.HOST, Q.GREET, Q.START]) assert.deepEqual(I.push(p.x, p.z, w), [p.x, p.z]); const H = walker({ ...Q, SOLID: [...Q.SOLID, ...Q.STAY] }), r = H.path([Q.HOST.x, Q.HOST.z], [3, 5], H.walls({})); assert.ok(!r || r.every(([x, z]) => Q.floor(x, z) === 0));
  let y = Q.floor(0.6, 5); for (const [a, b] of [[[0.6, 5], [0.6, 0.8]], [[0.6, 0.8], [1.9, 0.8]], [[1.9, 0.8], [1.9, 5]]]) for (let i = 0; i <= 100; i++) { const q = Q.floor(a[0] + (b[0] - a[0]) * i / 100, a[1] + (b[1] - a[1]) * i / 100); assert.ok(Math.abs(q - y) < 0.05, 'قفزة في ارتفاع الدرج'); y = q; }
});
test('أبو ناصر: كل مقطع مذكور في الحوار موجود، ومشهده يطابق ضوءه', async () => {
  const t = readFileSync(new URL('../js/day/tale-nasser.js', import.meta.url), 'utf8'), n = new Set(t.match(/\b(saad|nasser)_[a-z0-9_]+/g)); assert.ok(n.size > 35); for (const x of n) assert.ok(existsSync(new URL(`../audio/day/${x}.mp3`, import.meta.url)), x);
  const { build } = await import('../js/day/stair.js'), b = readFileSync(new URL('../img/day/stair.bin', import.meta.url)); assert.equal(b.readUInt32LE(0), build(1).reduce((a, p) => a + (p.bare ? 0 : p.p.length / 3), 0), 'شغّل PLACE=stair node tools/bake-day.js');
});
