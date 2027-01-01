import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMULAS, defaults, impossible } from '../js/lab/formulas.js';

test('القيم الافتراضية كلها ممكنة', () => {
  for (const f of FORMULAS) { const v = defaults(f); for (const [k, x] of Object.entries(f.vars)) assert.equal(impossible(x, v[k]), null, `${f.name}: ${x.name} = ${v[k]}`); }
});
test('القيم المستحيلة تُرفض', () => {
  const x = q => ({ q, name: 'ق', type: '' });
  for (const [q, v] of [['pf', 1.2], ['eta', 1.5], ['eta', 0], ['R', -5], ['temp', -300], ['p', 3], ['D', 2]]) assert.ok(impossible(x(q), v), `${q} ${v}`);
  for (const [q, v] of [['pf', 1], ['eta', 1], ['R', 0], ['I', -2], ['temp', -40], ['p', 4]]) assert.equal(impossible(x(q), v), null, `${q} ${v}`);
});
