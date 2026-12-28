// ورشة سعد: الهدف القريب موجود دائمًا، وكل طلب له قاطع صحيح، والربح لا ينقص عن حدّه.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GOALS, LINES, ORDERS, SIZES, aim, fits, left, net, nextGoal, order } from '../js/day/shop.js';
import { NEWS, fresh, shown } from '../js/day/live.js';
test('الهدف القريب: لكل مرحلة هدف ونص، ويدل على مكانه حين يكفي الرصيد', () => {
  const own = {}; for (const g of GOALS) { const set = { own: { ...own }, coins: 0 }; assert.equal(nextGoal(set).id, g.id); const a = aim(set); assert.ok(a.text && a.k === 0); const b = aim({ ...set, coins: g.cost }); assert.equal(b.k, 1); assert.equal(b.at, g.at); own[g.id] = 1; } assert.ok(aim({ own }).text);
});
test('القواطع: لكل دائرة قاطع مناسب واحد على الأقل، والأصغر والأكبر مرفوضان', () => {
  for (const id in LINES) { const r = SIZES.map(z => fits(id, z)); assert.ok(r.includes('ok'), id); assert.ok(r.some(x => x !== 'ok'), id); const [, load, cap] = LINES[id]; SIZES.forEach((z, i) => assert.equal(r[i] === 'ok', z >= load && z <= cap)); }
});
test('الطلبات: تكبر مع الورشة، ولها حد يومي، وربحها موجب', () => {
  for (const o of ORDERS) for (const l of o[2]) assert.ok(LINES[l]); assert.equal(left({}), 0); const own = { meter: 1, bench: 1 }, day = new Date().toDateString(); assert.equal(left({ own }), 2); assert.equal(left({ own, shop: { day, n: 2 } }), 0); assert.equal(left({ own: { ...own, sign: 1 }, shop: { day, n: 2 } }), 1);
  assert.equal(order({ own }).lines.length, 2); assert.equal(order({ own: { ...own, crimp: 1 } }).lines.length, 3); assert.equal(order({ own: { ...own, crimp: 1, rack: 1 } }).lines.length, 4); assert.notEqual(order({ own, shop: { all: 0 } }).place, order({ own, shop: { all: 1 } }).place); const o = order({ own }); assert.ok(net(o, 0) > net(o, 1) && net(o, 99) === 5);
});
test('الحي: كل إصلاح يغيّر شيئًا، ويُقال خبره مرة', () => { assert.deepEqual(shown({}), []); const set = { layla: {}, yusuf: {}, nasser: {}, salem: {}, own: { sign: 1 } }; assert.equal(shown(set).length, NEWS.length); assert.equal(fresh(set)[0], 'layla'); assert.equal(fresh({ ...set, news: { layla: 1 } })[0], 'yusuf'); });
