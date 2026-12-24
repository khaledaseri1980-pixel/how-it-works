// الصور التفاعلية والأمثلة المحلولة وجدول الألوان.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { MINIS } from '../js/visuals/minis.js';
import { PSI, area, toAwg, toMetric } from '../js/tools/gauges.js';
import { KINDS, LAW_EX, UNIT_EX, convert } from '../js/lab/examples.js';
import { ADDONS } from '../js/engine/grow.js';
import { COUNT, glyph } from '../js/pages/glyph.js';
import { read } from '../js/pages/colors.js';
const url = p => new URL('../' + p, import.meta.url), json = p => JSON.parse(readFileSync(url(p), 'utf8')), lib = k => json(`content/library/${k}.json`).items;
const BAD = /NaN|undefined|Infinity|∞/;
/** كل تركيبات أطراف المتغيرات. */
const combos = list => list.reduce((S, [k, L]) => S.flatMap(s => L.map(x => ({ ...s, [k]: x }))), [{}]);
test('كل صورة تُرسم عند أطراف قيمها', () => {
  for (const [id, m] of Object.entries(MINIS)) for (const s of combos(Object.entries(m.vars).map(([k, v]) => [k, v.o ? v.o.map(o => o[0]) : [v[1], v[4], v[2]]]))) for (const t of [0, 2.7]) assert.doesNotMatch(m.draw(s, t) + m.say(s), BAD, id + JSON.stringify(s));
});
test('كل مرجع صورة موجود، وكل مصطلح وجهاز له صورة', () => {
  const circuits = json('content/circuits.json');
  for (const k of ['terms', 'laws', 'units', 'devices', 'parts']) for (const x of lib(k)) {
    if (['terms', 'devices', 'parts'].includes(k)) assert.ok(x.pic, x.name);
    assert.ok(x.i, 'تخيّل: ' + x.name); if (['terms', 'laws'].includes(k)) assert.ok(x.u && x.g, x.name);
    if (!x.pic) continue;
    const [, kind, name] = x.pic.match(/^(\w):([^#]+)/);
    assert.ok({ m: () => MINIS[name], v: () => existsSync(url(`js/visuals/${name}.js`)), c: () => circuits[name], g: () => name.split(',').every(q => q === 'off' || ADDONS.some(a => a[0] === q)) }[kind](), `${x.name}: ${x.pic}`);
  }
  assert.equal(new Set(lib('terms').map(x => x.pic)).size > 95, true);
});
test('لكل قانون مثال ولكل وحدة تحويل، ونتائجها محدودة', () => {
  assert.equal(LAW_EX.length, lib('laws').length); assert.equal(UNIT_EX.length, lib('units').length);
  LAW_EX.forEach((e, i) => { for (const s of combos(Object.entries(e.v).map(([k, x]) => [k, [x.min, x.value, x.max]]))) { const txt = e.f(s).join(' ') + e.a(s); if (i !== 13 || s.f) assert.doesNotMatch(txt, BAD, i + JSON.stringify(s)); } });
});
test('المحوّل', () => {
  const go = (kind, x, a, b) => { const u = KINDS.find(k => k[0] === kind)[1]; return convert(x, u.find(q => q[0] === a), u.find(q => q[0] === b)); }, near = (a, b) => assert.ok(Math.abs(a - b) < 1e-3 * Math.max(1, Math.abs(b)), `${a} ${b}`);
  near(go('الحرارة', 25, '°C', '°F'), 77); near(go('الحرارة', -40, '°F', '°C'), -40); near(go('القدرة', 12000, 'BTU/h', 'kW'), 3.517); near(go('الضغط', 1, 'bar', 'psi'), 14.504); near(go('الطاقة', 1, 'kWh', 'J'), 3.6e6); near(go('الدوران', 60, 'rpm', 'rad/s'), 6.2832);
});
test('قارئ الألوان', () => {
  assert.equal(read([4, 7, 2, 10]).value, 4700); assert.equal(read([4, 7, 0, 1, 1]).value, 4700); assert.equal(read([1, 0, 0, 10]).tol, 5); assert.ok(Math.abs(read([2, 2, 11, 10]).value - 0.22) < 1e-9);
});
test('لكل جهاز ومكوّن رمز', () => {
  for (const k of ['devices', 'parts']) { assert.equal(COUNT[k], lib(k).length); const all = lib(k).map((_, i) => glyph(k, i)); all.forEach(g => assert.doesNotMatch(g, BAD)); }
  assert.equal(new Set(lib('devices').map((_, i) => glyph('devices', i))).size, lib('devices').length);
});
test('محوّل السلك والضغط', () => {
  const near = (a, b, e) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
  near(area(12), 3.309, 0.002); near(area(24), 0.2047, 0.0002); near(area(-3), 107.22, 0.02);
  assert.equal(toMetric(12), 4); assert.equal(toMetric(-3), 120); assert.equal(toAwg(4)[0], '10'); assert.equal(toAwg(95)[0], '4/0'); near(2.2 * PSI, 31.908, 0.001);
});
