// مهمة أم ليلى: كل سبب يُحل من أوله إلى آخره، والخطأ له أثره، ولا طريق مختصر.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Mission } from '../js/day/layla.js';
const isolate = (m, at) => { m.breaker('light', false); m.lock(true); assert.equal(m.probe('socket'), true); at.forEach(k => assert.equal(m.probe(k), false)); assert.equal(m.probe('socket'), true); };
const restore = m => { assert.equal(m.breaker('light', true), false, 'مقفل'); m.lock(false); assert.ok(m.breaker('light', true)); };
test('أم ليلى: الأسباب الثلاثة تُحل بثلاث نجوم', () => {
  for (const [c, at, bill] of [['lamp', ['holder'], 10], ['wire', ['swIn', 'swOut'], 0]]) {
    const m = new Mission(c); assert.ok(!m.lit() && m.lit('hall')); m.probe('holder'); assert.equal(m.diagnose(c), true); isolate(m, at); assert.equal(m.work(c), 'fixed'); assert.equal(m.test(), false, 'لا تعمل قبل رفع القاطع'); restore(m); assert.ok(m.test());
    const r = m.finish(); assert.equal(r.count, 3); assert.equal(r.coins, 150); assert.equal(r.bill, bill); assert.equal(m.finish(), null);
  }
  const b = new Mission('breaker'); assert.ok(!b.lit() && !b.lit('hall') && b.lit('tv')); assert.equal(b.look(), false); assert.ok(b.diagnose('breaker')); b.breaker('light', true); assert.ok(b.test()); assert.equal(b.finish().count, 3);
});
test('أم ليلى: القياس يفرّق بين الأسباب', () => { const see = c => { const m = new Mission(c); return ['holder', 'swIn', 'swOut'].map(k => m.probe(k)); }; assert.deepEqual(see('lamp'), [true, true, true]); assert.deepEqual(see('wire'), [false, true, false]); assert.deepEqual(see('breaker'), [false, false, false]); });
test('أم ليلى: لمس سلك حي، والعمل بلا إثبات، يضيعان السلامة والزيادة', () => {
  const m = new Mission('lamp'); assert.equal(m.diagnose('lamp'), null, 'لا تشخيص بلا فحص'); m.probe('holder'); assert.equal(m.work('lamp'), 'guess'); m.diagnose('lamp'); assert.equal(m.work('lamp'), 'shock'); assert.ok(!m.lit()); isolate(m, ['holder']); m.work('lamp'); restore(m); m.test(); const r = m.finish(); assert.deepEqual([r.count, r.bonus, r.coins], [1, 0, 100]);
  const q = new Mission('lamp'); q.probe('holder'); q.diagnose('lamp'); q.flip('salon'); assert.equal(q.work('lamp'), 'fixed'); q.flip('salon'); assert.ok(q.test()); assert.equal(q.finish().stars.safe, false, 'المفتاح وحده ليس فصلًا آمنًا');
});
test('أم ليلى: الإثبات يحتاج قفلًا وترتيبًا، ورفع القاطع يلغيه', () => {
  const m = new Mission('wire'); assert.equal(m.lock(true), false, 'لا قفل على قاطع مرفوع'); m.breaker('light', false); m.probe('socket'); m.probe('swIn'); m.probe('swOut'); m.probe('socket'); assert.equal(m.proved('wire'), false, 'بلا قفل');
  m.lock(true); m.probe('swIn'); m.probe('socket'); assert.equal(m.proved('wire'), false, 'فاحص لم يُجرّب أولًا'); m.probe('swIn'); m.probe('socket'); assert.equal(m.proved('wire'), false, 'نقطة واحدة'); m.probe('swIn'); m.probe('swOut'); m.probe('socket'); assert.ok(m.proved('wire')); restore(m); assert.equal(m.proved('wire'), false);
});
test('أم ليلى: تشخيص خاطئ يكلّف قطعة، ويُصلح بعدها', () => { const m = new Mission('wire'); m.probe('swIn'); assert.equal(m.diagnose('lamp'), false); isolate(m, ['holder']); assert.equal(m.work('lamp'), 'same'); assert.equal(m.diagnose('wire'), null, 'لا سبب جديد قبل التجربة'); restore(m); assert.equal(m.test(), false); assert.ok(m.failed); m.diagnose('wire'); isolate(m, ['swIn', 'swOut']); assert.equal(m.work('wire'), 'fixed'); restore(m); assert.ok(m.test()); const r = m.finish(); assert.deepEqual([r.count, r.lost, r.coins], [2, 10, 120]); });
test('أم ليلى: من يتبع التلميحات وحدها يصل إلى النهاية بثلاث نجوم', () => {
  for (const c of ['lamp', 'wire', 'breaker']) { const m = new Mission(c); let n = 0; while (!m.done && n++ < 40) { const [t, at] = m.next(); assert.ok(t);
    if (at === 'host') m.stage === 'done' ? assert.equal(m.finish().count, 3) : m.ask('how'); else if (m.stage === 'look') { if (!m.checks.size) m.probe('swOut'); else m.diagnose(c); } else if (at === 'board') { if (t.includes('أزل القفل')) m.lock(false); else if (t.includes('ضع القفل')) m.lock(true); else m.breaker('light', t.includes('ارفع')); } else if (at === 'socket') m.probe('socket'); else if (m.stage === 'restore') m.test(); else if (t.includes('الآن')) m.work(c); else (c === 'lamp' ? ['holder'] : ['swIn', 'swOut']).forEach(k => m.probe(k)); }
    assert.ok(m.done, c + ': ' + m.next()[0]); }
});
