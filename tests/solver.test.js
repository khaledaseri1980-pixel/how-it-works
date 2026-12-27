import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Circuit } from '../js/engine/solver.js';

const lib = JSON.parse(readFileSync(new URL('../content/circuits.json', import.meta.url)));
const load = id => new Circuit(lib[id]);
const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * tol + 1e-9, `${a} ≠ ${b}`);

test('قانون أوم: 12V على 100Ω', () => {
  const c = load('ohm').run(0.1);
  near(c.part('P1').i, 0.12); near(c.part('P2').u, 12);
});
test('التوالي يقسم الجهد، وفتح المفتاح يوقف التيار', () => {
  const c = load('series').run(0.1);
  near(c.part('H1').u, 6); near(c.part('H1').i, c.part('H2').i, 1e-6);
  c.part('S2').on = false; c.run(0.1);
  near(c.part('H1').i, 0);
});
test('التوازي: الجهد كامل ولا تتأثر اللمبة الأخرى', () => {
  const c = load('parallel').run(0.1);
  near(c.part('H1').u, 12); c.part('S1').on = false; c.run(0.1);
  near(c.part('H1').i, 0); near(c.part('H2').u, 12);
});
test('كيرشوف في الدائرة المختلطة', () => {
  const c = load('mixed').run(0.1);
  near(c.part('P1').i, 12 / 200); near(c.part('P1').i, c.part('P2').i + c.part('P3').i, 1e-6);
});
test('المكثف يبلغ 63.2% بعد ثابت زمني واحد', () => {
  const c = load('rc'); c.part('S1').on = true; c.run(1);
  near(c.part('C1').u, 12 * (1 - Math.exp(-1)));
});
test('الريليه يلتقط عند 75% ويفلت تحت 20%', () => {
  const c = load('relay'); const v = c.part('V1'); c.part('S1').on = true;
  v.v = 8; c.run(0.1); assert.equal(c.coilOn('K1'), false); assert.ok(c.part('H2').i > 0.1);
  v.v = 10; c.run(0.1); assert.equal(c.coilOn('K1'), true); assert.ok(c.part('H1').i > 0.1); near(c.part('H2').i, 0);
  v.v = 4; c.run(0.1); assert.equal(c.coilOn('K1'), true);
  v.v = 2; c.run(0.1); assert.equal(c.coilOn('K1'), false);
});
test('المقوّم الجسري: متوسط الخرج والتنعيم', () => {
  const c = load('rectifier'); let sum = 0, n = 0, max = 0;
  c.run(0.02); for (; n < 400; n++) { c.step(); const v = c.part('R1').u; sum += v; max = Math.max(max, v); assert.ok(v > -0.01); }
  assert.ok(max > 15 && max < 16.2, 'ذروة ' + max);           // 16.97 ناقص هبوط دايودين
  assert.ok(sum / n > 9 && sum / n < 10.2, 'متوسط ' + sum / n);
  c.part('S1').on = true; c.run(0.1); let lo = 99, hi = 0;
  for (let i = 0; i < 400; i++) { c.step(); const v = c.part('R1').u; lo = Math.min(lo, v); hi = Math.max(hi, v); }
  assert.ok(lo > 12 && hi - lo < 2.2, `تموج ${hi - lo}`);
});
test('إمساك ذاتي ثم إيقاف ثم حماية حرارية', () => {
  const c = load('start-stop'), press = (id, on) => { c.part(id).s.pressed = on; c.run(0.1); };
  c.run(0.1); assert.equal(c.coilOn('K1'), false);
  press('S1', true); press('S1', false); assert.equal(c.coilOn('K1'), true); assert.ok(c.part('H1').i > 0.1);
  press('S0', true); press('S0', false); assert.equal(c.coilOn('K1'), false);
  press('S1', true); press('S1', false); c.part('F2').trip = true; c.run(0.1); assert.equal(c.coilOn('K1'), false);
});
test('التشابك يمنع الكونتاكتورين معًا', () => {
  const c = load('interlock'), press = (id, on) => { c.part(id).s.pressed = on; c.run(0.1); };
  press('S1', true); press('S1', false); assert.equal(c.coilOn('K1'), true);
  press('S2', true); assert.equal(c.coilOn('K2'), false); press('S2', false);
  press('S0', true); press('S0', false); press('S2', true); press('S2', false);
  assert.equal(c.coilOn('K2'), true); assert.equal(c.coilOn('K1'), false);
});
test('المؤقت يؤخر التماس', () => {
  const c = load('timer-on'); c.part('S1').on = true;
  c.run(2.8); assert.equal(c.coilOn('K1T'), false); c.run(0.4); assert.equal(c.coilOn('K1T'), true);
});
test('الفيوز يصمد للحمل العادي وينصهر عند القصر', () => {
  const c = load('protection'); c.part('S2').on = true; c.run(5); assert.ok(!c.part('F1').s.blown);
  c.part('S4').on = true; c.run(0.05); assert.ok(c.part('F1').s.blown); near(c.part('V1').i, 0);
});
test('محرك التيار المستمر: تيار البدء V/Ra ثم ينخفض', () => {
  const c = load('dc-motor'); c.part('S1').on = true; c.step(); c.step();
  near(c.part('M1').i, 6, 0.03); c.run(6);
  near(c.part('M1').i, 12 * 2.2e-5 / (0.05 ** 2 + 2 * 2.2e-5), 0.05);
});
test('LED ضمن التيار الآمن ثم يتلف عند نقص المقاومة', () => {
  const c = load('led').run(0.5); near(c.part('D1').i, 0.0148, 0.05);
  c.part('R1').r = 50; c.run(1); assert.ok(c.part('D1').s.burnt);
});
test('السلك المار بطرف متصل، وتقاطع سلكين ليس توصيلًا', () => {
  const c = new Circuit({ parts: [{ id: 'V', t: 'battery', p: [0, 0, 0, 4] }, { id: 'R', t: 'resistor', p: [2, 0, 2, 4] }],
    wires: [[0, 0, 4, 0], [0, 4, 4, 4], [3, -1, 3, 5]] }).run(0.01);
  near(c.part('R').i, 0.12); assert.equal(c.nodes.size, 8);
});
test('الترانزستور: قطع وتشبع وتوصيل كامل', () => {
  const at = v => { const c = load('nmos'); c.part('V2').v = v; return c.run(0.1); };
  assert.ok(at(1).part('H1').i < 1e-6);
  near(at(3).part('H1').i, 0.25);                                  // K/2·(3−2)²
  const c = at(10), q = c.part('Q1'); assert.ok(q.u < 0.2 && q.u > 0); near(q.i, 0.5 * (8 * q.u - q.u ** 2 / 2), 0.001);
  assert.ok(Math.abs(c.part('V2').i) < 1e-4);
});
test('دايود الحماية يُبقي تيار الملف بعد فتح المفتاح', () => {
  const c = load('flyback'); c.part('S1').on = true; c.run(4); near(c.part('L1').i, 1);
  c.part('S1').on = false; c.run(0.05); assert.ok(c.part('L1').i > 0.8 && c.part('D1').i > 0.8); c.run(4); assert.ok(c.part('L1').i < 0.01);
});
test('دوائر المواضيع المقواة تعطي ما يقوله الشرح', () => {
  const half = load('half-split'); half.part('S2').on = false; half.run(0.1); near(half.part('P1').u, 12); assert.ok(half.part('P2').u < 0.01);
  const h = load('heater-lab').run(0.2); near(h.part('P1').rms.i, 2000 / 230, 0.02); h.part('S2').on = false; h.run(0.2); assert.ok(h.part('P1').rms.i < 0.01);
  const w = load('winding-balance'); w.part('R2').r = 3; w.run(0.1); near(w.part('P2').i, 2 * w.part('P1').i, 0.02);
  const rl = load('rl-triangle').run(0.6); near(rl.part('P2').rms.v, 30, 0.03); near(rl.part('P3').rms.v, 40, 0.03); near(rl.part('P1').rms.i, 1, 0.03);
  const d = load('loaded-divider').run(0.1); near(d.part('P1').u, 6); d.part('S1').on = true; d.run(0.1); near(d.part('P1').u, 4);
  const two = load('prove-dead'); two.part('S1').on = false; two.run(0.1); assert.ok(two.part('P1').u > 20);
});
