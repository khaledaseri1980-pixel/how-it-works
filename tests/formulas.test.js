// كل معادلة في الحاسبة: حلّها لأي متغير يعيد القيمة نفسها التي بدأنا بها.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FORMULAS, Q, U, best, chain, defaults, factor, links, solve } from '../js/lab/formulas.js';
import { html, ids, parse } from '../js/lab/expr.js';
import { OPS, UNITS, combine } from '../js/lab/units.js';
const laws = JSON.parse(readFileSync(new URL('../content/library/laws.json', import.meta.url))).items;
for (const f of FORMULAS) test('معادلة ' + f.name, () => {
  const v = defaults(f);
  for (const [k, x] of Object.entries(f.vars)) { assert.ok(U[x.type], `${k}: ${x.type}`); assert.ok(U[x.type].some(u => u[0] === x.unit), `${k}: وحدة ${x.unit}`); assert.ok(!x.q || Q[x.q]); }
  for (const [k, e] of Object.entries(f.eq)) {
    for (const i of ids(parse(e))) assert.ok(f.vars[i] && i !== k, `${k} = ${e}`);
    const r = solve(f, k, { ...v, [k]: undefined }); assert.ok(Math.abs(r - v[k]) <= 1e-4 * Math.abs(v[k]), `${k} = ${e}: ${r} ≠ ${v[k]}`);
    assert.ok(!/undefined|NaN/.test(html(parse(e), i => f.vars[i].sym)));
  }
  assert.ok(f.test || Object.keys(f.eq).length > 1);
});
test('كل قوانين المكتبة لها حاسبة', () => laws.forEach((l, i) => assert.ok(FORMULAS.some(f => f.laws.includes(i)), l.name)));
test('كل كمية تُحسب بمعادلة، وكل كمية تصل إلى الجهد', () => { for (const q of Object.keys(Q)) { assert.ok(FORMULAS.some(f => Object.entries(f.vars).some(([k, x]) => x.q === q && f.eq[k])), q); if (!['cost'].includes(q)) assert.ok(chain('V', q), q); } });
test('العلاقات', () => {
  const e = (a, b, n) => links(a, b).find(l => l.f.name === n).exp;
  assert.equal(e('V', 'I', 'قانون أوم'), 1); assert.equal(e('I', 'R', 'قانون أوم'), -1); assert.equal(e('P', 'I', 'القدرة من التيار والمقاومة'), 2); assert.equal(e('I', 'P', 'القدرة من التيار والمقاومة'), 0.5); assert.equal(e('P', 'n', 'التقارب: القدرة'), 3);
});
test('حدود اختيارية', () => { const f = FORMULAS.find(x => x.name === 'مقاومات على التوازي'); assert.equal(solve(f, 'R', { a: 100, b: 100 }), 50); });
test('أنسب وحدة', () => { assert.equal(best('A', 0.12)[0], 'mA'); assert.equal(best('F', 1e-5)[0], 'µF'); assert.equal(best('W', 2300)[0], 'kW'); assert.equal(best('s', 7200)[0], 'ساعة'); assert.equal(factor('J', 'kWh'), 3.6e6); });
test('وحدة مع وحدة', () => {
  const u = s => UNITS.find(x => x.sym === s), r = (a, x, op, b, y) => combine(a, u(x), op, b, u(y));
  assert.deepEqual([r(230, 'V', '×', 10, 'A').value, r(230, 'V', '×', 10, 'A').sym], [2300, 'W']);
  assert.equal(r(12, 'V', '÷', 2, 'A').sym, 'Ω'); assert.equal(r(12, 'V', '÷', 6, 'Ω').sym, 'A'); assert.equal(r(2, 'kW', '×', 3, 'h').value, 2.16e7); assert.equal(r(2, 'kW', '×', 3, 'h').sym, 'J');
  assert.equal(r(1, 'Ω', '×', 1, 'F').sym, 's'); assert.equal(r(1, 'Wb', '÷', 1, 's').sym, 'V'); assert.equal(r(1, 'V', '+', 1, 'A').error, true); assert.equal(r(1, 'kV', '+', 500, 'V').value, 1500); assert.equal(r(10, 'V', '÷', 5, 'V').sym, '');
  for (const a of UNITS) for (const b of UNITS) for (const o of OPS) { const x = combine(6, a, o, 3, b); assert.ok(x.error || (isFinite(x.value) && typeof x.sym === 'string'), a.sym + o + b.sym); }
});
