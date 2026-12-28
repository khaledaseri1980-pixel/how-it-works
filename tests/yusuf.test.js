// مهمة أم يوسف: تتبّع سلسلة المقابس. الأعطال الستة تُحل، والتخمين واللمس الحي لهما ثمن.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CHAIN, Mission } from '../js/day/yusuf.js';
const ALL = CHAIN.slice(0, 3).flatMap(at => [[at, false], [at, true]]);
test('أم يوسف: ما بعد السلك المنفلت لا يعمل، وما قبله يعمل، والتكييف على قاطعه', () => { for (const [at, n] of ALL) { const m = new Mission(at, n), i = CHAIN.indexOf(at); CHAIN.forEach((k, j) => assert.equal(m.plug(k), j <= i, `${at} ${n} ${k}`)); assert.ok(m.plug('ac')); assert.equal(m.lit('fridge'), false); assert.equal(m.lit('tv'), i > 0); } });
test('أم يوسف: انقطاع النيوترال يضيء الفاحص ولا يشغّل الجهاز', () => { const n = new Mission('tv', true), l = new Mission('tv', false); assert.equal(n.probe('fridge'), true); assert.equal(n.plug('fridge'), false); assert.equal(l.probe('fridge'), false); });
test('أم يوسف: من يتبع التلميحات وحدها ينال ثلاث نجوم، في كل عطل', () => {
  for (const [at, neu] of ALL) { const m = new Mission(at, neu); let n = 0; while (!m.done && n++ < 60) { const [t, k] = m.next(); assert.ok(t && k, t);
    if (k === 'host') m.tested ? assert.equal(m.finish().count, 3) : m.ask('how'); else if (k === 'board') { if (t.includes('أزل القفل')) m.lock(false); else if (t.includes('ضع القفل')) m.lock(true); else assert.ok(m.breaker('socket', t.startsWith('ارفع'))); } else if (t.includes('لمبة التجربة')) m.plug(k); else if (t.includes('الفاحص')) m.probe(k); else if (t.includes('أخرج')) { const r = m.pull(k); assert.notEqual(r, 'shock'); if (r === 'found') assert.ok(m.fix()); } else if (t.includes('أعد المقبس')) m.close(); else assert.fail(t); }
    assert.ok(m.done, at + neu + ': ' + m.next()[0]); assert.ok(m.lit('fridge')); }
});
test('أم يوسف: فتح مقبس حي صعقة، والتخمين يضيع الإتقان، ولا يُرفع القاطع والمقبس مفتوح', () => {
  const m = new Mission('counter', false); m.ask('how'); assert.equal(m.pull('shoe'), 'shock'); assert.equal(m.out, null); m.breaker('socket', false); m.lock(true); assert.equal(m.pull('shoe'), 'tight'); m.lock(false); assert.equal(m.breaker('socket', true), false, 'والمقبس مفتوح'); m.close(); assert.equal(m.pull('counter'), 'found'); assert.ok(m.fix()); m.close(); m.breaker('socket', true); assert.ok(m.plug('fridge')); const r = m.finish(); assert.deepEqual([r.count, r.bonus, r.stars.craft], [1, 0, false]);
  const g = new Mission('counter', false); g.breaker('socket', false); g.lock(true); const go = k => { g.probe('ac'); g.probe(k); g.probe('ac'); return g.pull(k); }; assert.equal(go('shoe'), 'tight'); g.close(); g.probe('counter'); g.probe('ac'); assert.equal(g.pull('counter'), 'found'); g.fix(); g.close(); g.lock(false); g.breaker('socket', true); g.plug('fridge'); assert.deepEqual([g.finish().count], [2]);
});
test('أم يوسف: فتح أول مقبس ميت تفكير سليم أيضًا، والنيوترال المنفلت يصعق عند المقبس الميت', () => { const m = new Mission('tv', true); assert.equal(m.pull('fridge'), 'shock'); const g = new Mission('tv', false); g.breaker('socket', false); g.lock(true); g.probe('ac'); g.probe('counter'); g.probe('ac'); assert.equal(g.pull('counter'), 'tight'); assert.ok(g.wise); });

test('أم يوسف: الطريق إلى بابها سالك، وكل شيء في بيتها يُوصل إليه، ولا ينفتح الطريق إلى خارجه', async () => {
  const [S, Q, { walker }] = await Promise.all(['street', 'nest', 'walk'].map(f => import(`../js/day/${f}.js`))), K = walker(S), W = K.walls({}), L = S.POINTS.yusuf;
  assert.ok(K.path([S.START.x, S.START.z], [L[0], L[2] + 0.9], W)); const I = walker(Q), w = I.walls({}), F = { ...Object.fromEntries(Object.entries(Q.SOCKETS).map(([k, v]) => [k, v[1]])), board: [1, 0], swRoom: [1, 0], swHall: [0, -1], cold: [0, 1], telly: [-1, 0], exit: [0, -1], host: [-1, 0] };
  for (const [id, f] of Object.entries(F)) { const p = Q.POINTS[id]; assert.ok(I.path([Q.START.x, Q.START.z], [p[0] + f[0] * 0.9, p[2] + f[1] * 0.9], w), id); }
  for (const p of [Q.HOST, Q.GREET, Q.START]) assert.deepEqual(I.push(p.x, p.z, w), [p.x, p.z]);
});
test('أم يوسف: كل مقطع مذكور في الحوار موجود، ومشهدها يطابق ضوءه', async () => {
  const t = readFileSync(new URL('../js/day/tale-yusuf.js', import.meta.url), 'utf8') + readFileSync(new URL('../js/day/visit.js', import.meta.url), 'utf8'), n = new Set(t.match(/\b(saad|yusuf)_[a-z0-9_]+/g)); assert.ok(n.size > 40); for (const x of n) assert.ok(existsSync(new URL(`../audio/day/${x}.mp3`, import.meta.url)), x);
  const { build } = await import('../js/day/nest.js'), b = readFileSync(new URL('../img/day/nest.bin', import.meta.url)); assert.equal(b.readUInt32LE(0), build(1).reduce((a, p) => a + (p.bare ? 0 : p.p.length / 3), 0), 'شغّل PLACE=nest node tools/bake-day.js');
});
test('المهمات: تُفتح بالترتيب، والسمعة مجموع نجومها', async () => {
  const { JOBS, nextJob, open, total } = await import('../js/day/jobs.js'); assert.equal(nextJob({}).id, 'layla'); assert.ok(!open({}, 1)); const set = { layla: { n: 1, stars: 2 } }; assert.ok(open(set, 1)); assert.equal(nextJob(set).id, 'yusuf'); set.yusuf = { n: 1, stars: 3 }; assert.equal(total(set), 5); assert.equal(nextJob(set).id, 'nasser'); set.nasser = { n: 1, stars: 3 }; assert.equal(nextJob(set).id, 'salem'); set.salem = { n: 1, stars: 3 }; assert.equal(nextJob(set).id, 'layla'); assert.equal(JOBS.length, 4);
});
