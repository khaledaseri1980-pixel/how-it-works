// شبكة البيوت: ما يعمل، والأعطال، والقواطع، وأجهزة القياس، كلها من حل الدائرة.
import test from 'node:test';
import assert from 'node:assert/strict';
import { VOLT, clamp, drop, house, meterR, meterV, tester, works } from '../js/day/net.js';
const H = { circuits: [{ id: 'light', in: 10 }, { id: 'socket', in: 16 }], loads: [{ id: 'salon', on: 'light', sw: 'salon', w: 9 }, { id: 'hall', on: 'light', sw: 'hall', w: 9 }, { id: 'tv', on: 'socket', w: 90 }, { id: 'heat', on: 'socket', sw: 'heat', w: 2000 }, { id: 'oven', on: 'socket', sw: 'oven', w: 3500 }] };
const S = (o = {}) => ({ br: { main: true, rcd: true, light: true, socket: true, ...o.br }, sw: { salon: true, hall: true, ...o.sw } }), all = n => ['salon', 'hall', 'tv'].map(k => works(n, k));
test('الشبكة: بيت سليم، وكل قاطع يقطع ما بعده', () => {
  const n = house(H, S()); assert.deepEqual(all(n), [true, true, true]); assert.ok(Math.abs(n.volt('H:salon', 'N:salon') - VOLT) < 2); assert.ok(Math.abs(clamp(n, 'tv') - 90 / 230) < 0.01);
  for (const [k, w] of [['light', [false, false, true]], ['socket', [true, true, false]], ['main', [false, false, false]], ['rcd', [false, false, false]]]) assert.deepEqual(all(house(H, S({ br: { [k]: false } }))), w, k);
});
test('لمبة لا تضيء: ثلاثة أسباب، وثلاث صور مختلفة للقياس', () => {
  const see = (f, o) => { const n = house(H, S(o), f); return [works(n, 'salon'), works(n, 'hall'), tester(n, 'L:salon'), tester(n, 'S:salon'), tester(n, 'H:salon')]; };
  assert.deepEqual(see([{ t: 'burnt', at: 'salon' }]), [false, true, true, true, true]);          // محترقة: الجهد يصل إلى الحامل
  assert.deepEqual(see([{ t: 'open', at: 'salon.out' }]), [false, true, true, false, false]);       // سلك خلف المفتاح: يقف الجهد عنده
  assert.deepEqual(see([], { br: { light: false } }), [false, false, false, false, false]);         // القاطع: لا جهد في الدائرة كلها
  assert.deepEqual(see([{ t: 'open', at: 'salon.n' }]), [false, true, true, true, true]);           // نيوترال مقطوع: الفاحص يضيء واللمبة لا تعمل
});
test('النيوترال المقطوع: طرفا الحامل فيهما فاز، والجهد بينهما صفر', () => { const n = house(H, S(), [{ t: 'open', at: 'salon.n' }]); assert.ok(meterV(n, 'H:salon', 'PE') > 220 && meterV(n, 'N:salon', 'PE') > 220 && meterV(n, 'H:salon', 'N:salon') < 3); });
test('وصلة مرتخية: الجهد يضيع فيها فتسخن', () => { const n = house(H, S({ sw: { heat: true } }), [{ t: 'loose', at: 'heat.in', r: 4 }]), i = clamp(n, 'heat'); assert.ok(i * i * 4 > 200, 'حرارة الوصلة بالواط'); assert.ok(n.volt('H:heat', 'N:heat') < 205); });
test('القواطع: القصر يفصل فورًا، والحمل الزائد بعد وقت، والتسرب من حماية التسرب', () => {
  const a = house(H, S(), [{ t: 'short', at: 'salon' }]); assert.deepEqual(a.log, ['light']); assert.deepEqual(all(a), [false, false, true]);
  const b = house(H, S({ sw: { heat: true, oven: true } })); assert.deepEqual(b.log, []); assert.ok(works(b, 'tv')); b.run(20); assert.deepEqual(b.log, ['socket']); assert.ok(!works(b, 'tv') && works(b, 'salon'));
  const c = house(H, S({ sw: { heat: true } })).run(20); assert.deepEqual(c.log, [], 'حمل ضمن الحد لا يفصل');
  const d = house(H, S(), [{ t: 'leak', at: 'H:tv', r: 3000 }]); assert.deepEqual(d.log, ['rcd']); assert.deepEqual(all(d), [false, false, false]);
  assert.deepEqual(house(H, S(), [{ t: 'leak', at: 'H:tv', r: 30000 }]).log, [], 'تسرب 8 مللي أمبير أقل من الحد');
});
test('الفصل والقياس: لا جهد بعد القاطع، والفاحص التالف يكذب، والمقاومة لا تُقاس على كهرباء', () => {
  const live = house(H, S()), off = house(H, S({ br: { light: false } })); assert.ok(!tester(off, 'L:salon') && tester(off, 'B:socket')); assert.equal(tester(live, 'L:salon', 'PE', false), false);
  assert.equal(meterR(live, 'H:salon', 'N:salon'), null); const r = meterR(house(H, S({ br: { main: false, light: false }, sw: { hall: false } })), 'H:salon', 'N:salon'); assert.ok(Math.abs(r - 5878) < 20, String(r));
  assert.equal(meterR(house(H, S({ br: { main: false, light: false }, sw: { salon: false, hall: false } }), [{ t: 'burnt', at: 'salon' }]), 'H:salon', 'N:salon'), Infinity);
});
test('القاطع كما في المواصفة: يصبر على 1.13، ويفصل عند 1.45 و2.55، ولا يفصل الرئيسي مع القاطع الأقرب', () => {
  const at = k => house({ ...H, loads: [{ id: 'x', on: 'socket', w: 16 * k * 230 }] }, S());
  assert.deepEqual(at(1.13).run(60).log, []); assert.deepEqual(at(1.5).run(20).log, ['socket']); const q = at(2.7); assert.deepEqual(q.run(1).log, []); assert.deepEqual(q.run(4).log, ['socket']);
  const e = house(H, S(), [{ t: 'leak', at: 'H:tv', r: 0.05 }]); assert.ok(e.log.includes('socket') && !e.log.includes('main'), String(e.log));
});
test('ما يفصل في الشبكة ينزل في اللوحة، والرئيسي يقطع السلكين، والاسم الخطأ يوقف البناء', () => {
  const s = S(), n = house(H, s, [{ t: 'short', at: 'tv' }]); drop(n, s.br); assert.deepEqual([s.br.socket, s.br.light], [false, true]);
  const m = house(H, S()); m.part('main').on = false; m.tick(); assert.equal(m.part('mainN').on, false);
  for (const f of [{ t: 'leak', at: 'H:zzz', r: 9 }, { t: 'burnt', at: 'zzz' }, { t: 'open', at: 'salon.zzz' }]) assert.throws(() => house(H, S(), [f]));
  const c = house(H, S({ sw: { salon: false } }), [{ t: 'open', at: 'salon.in' }]); assert.equal(meterV(c, 'A:salon', 'PE'), 0);
});
test('نيوترال الدائرة المقطوع: تقف الدائرة كلها وفيها فاز', () => { const n = house(H, S(), [{ t: 'open', at: 'n:light' }]); assert.deepEqual(all(n), [false, false, true]); assert.ok(tester(n, 'N:salon') && tester(n, 'H:hall')); });
