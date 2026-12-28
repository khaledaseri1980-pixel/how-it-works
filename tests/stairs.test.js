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

for (const [file, key, id, dead] of [['stairs', 'light', 'down', 'down'], ['yusuf', 'socket', 'shoe', 'shoe']]) test(`${file}: لا تعود الكهرباء والقطعة خارج الجدار، من أي قاطع`, async () => {
  const { Mission } = await import(`../js/day/${file}.js`);
  for (const first of ['main', 'rcd']) { const m = new Mission(); m.breaker(first, false); assert.notEqual(m.pull(id), 'shock'); assert.equal(m.out, id); assert.equal(m.breaker(first, true), false); assert.equal(m.fed(), false); assert.ok(m.breaker(key, false)); assert.ok(m.breaker(first, true)); assert.equal(m.breaker(key, true), false); assert.equal(m.fed(), false); m.close(); assert.ok(m.breaker(key, true)); assert.ok(m.fed(), dead); }
});
test('التلميح ينفَّذ دائمًا، ويوصل إلى النهاية من أي حالة عشوائية', async () => {
  const A = await import('../js/day/stairs.js'), B = await import('../js/day/yusuf.js'), R = a => a[Math.floor(Math.random() * a.length)];
  const board = (m, t, key) => { if (/^أزل/.test(t)) return !m.out && m.locked && m.lock(false); if (/^ضع/.test(t)) return !m.locked && m.lock(true); if (/^افصل/.test(t)) return m.br[key] && m.breaker(key, false); const id = /الرئيسي/.test(t) ? 'main' : /التسرب/.test(t) ? 'rcd' : /المكيف/.test(t) ? 'ac' : /المقابس/.test(t) ? 'socket' : 'light'; return !m.br[id] && m.breaker(id, true); };
  for (let n = 0; n < 3000; n++) {
    const s = new A.Mission(), y = new B.Mission(), ks = ['down', 'up'], ys = ['shoe', 'tv', 'counter', 'fridge'];
    for (let i = Math.random() * 14; i > 0; i--) { R([() => s.press(R(ks)), () => s.breaker(R(['main', 'rcd', 'light', 'socket']), Math.random() < 0.4), () => s.lock(true), () => s.pull(R(ks)), () => s.close(), () => s.move('C', R(['1', '2'])), () => s.prove()])(); R([() => y.plug(R(ys)), () => y.probe(R([...ys, 'ac'])), () => y.breaker(R(['main', 'rcd', 'socket', 'ac']), Math.random() < 0.4), () => y.lock(true), () => y.pull(R(ys)), () => y.close()])(); }
    let i = 0; for (; i < 60 && s.stage !== 'done'; i++) { const [t, k] = s.next(); let ok; if (k === 'host') { ok = true; s.ask(/غيّر/.test(t) ? 'who' : 'how'); } else if (k === 'board') ok = board(s, t, 'light'); else if (k === 'sock') ok = s.prove(); else if (/^اضغط/.test(t)) ok = s.out !== k && s.fed() && s.press(k) !== null; else if (/^أخرج/.test(t)) ok = !['busy', 'shock'].includes(s.pull(k)); else if (/أعد/.test(t)) ok = s.close(); else if (/^افحص/.test(t)) ok = s.probe(k) && s.dead.has(k); else ok = s.move('C', A.TERM.find(q => s.wires[k][q] === A.OWN[k])); assert.ok(ok, 'الدرج: ' + t); } assert.equal(s.stage, 'done', s.next()[0]);
    for (i = 0; i < 60 && y.stage !== 'done'; i++) { const [t, k] = y.next(); let ok; if (k === 'host') { ok = true; y.ask('how'); } else if (k === 'board') ok = board(y, t, 'socket'); else if (/لمبة التجربة/.test(t)) { ok = y.out !== k && y.fed(); y.plug(k); } else if (/أخرج/.test(t)) ok = !['busy', 'shock'].includes(y.pull(k)); else if (/^ثبّت/.test(t)) ok = y.fix(); else if (/^أعد (هذا )?المقبس/.test(t)) ok = y.close(); else { const v = y.probe(k); ok = k === 'ac' ? v : !v; } assert.ok(ok, 'أم يوسف: ' + t); } assert.equal(y.stage, 'done', y.next()[0]);
  }
});
