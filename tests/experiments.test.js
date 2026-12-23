// يؤدي كل تجربة بخطواتها المكتوبة، ليثبت أن المحاكاة تعطي النتيجة المشروحة.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Circuit } from '../js/engine/solver.js';
import { met } from './check.js';
const read = p => JSON.parse(readFileSync(new URL('../content/' + p, import.meta.url)));
const lib = read('circuits.json'), { items } = read('experiments.json');
const set = (id, o) => c => Object.assign(c.part(id), o), press = (id, v) => c => { c.part(id).s.pressed = v; }, wait = s => c => c.run(s);
const tap = id => c => { press(id, true)(c); c.run(0.1); press(id, false)(c); };
const DO = {
  ohm: [[set('R1', { r: 200 })], [set('V1', { v: 24 }), set('R1', { r: 400 })], [set('S1', { on: false })]],
  'faulty-lamp': [[set('S1', { on: false })], [set('S1', { on: true })]],
  kirchhoff: [[set('R2', { r: 200 }), set('R3', { r: 200 })], [set('R1', { r: 0 })]],
  rc: [[set('S1', { on: true })], [wait(3)], [set('S1', { on: false }), set('S2', { on: true }), wait(3)]],
  hysteresis: [[set('V1', { v: 0 }), set('S1', { on: true }), wait(0.1), set('V1', { v: 9.5 })], [set('V1', { v: 5 })], [set('V1', { v: 2 })]],
  smoothing: [[set('S1', { on: true })], [set('C1', { c: 0.002 }), set('R1', { r: 500 }), wait(0.3)]],
  latch: [[tap('S1')], [set('F2', { trip: true }), wait(0.1), set('F2', { trip: false })]],
  interlock: [[tap('S1')], [press('S2', true)], [press('S2', false), tap('S0'), wait(0.1), tap('S2')]],
  fuse: [[set('S2', { on: true })], [set('S3', { on: true }), wait(5)], [c => { c.part('F1').s.blown = false; }, set('S3', { on: false }), wait(0.1), set('S4', { on: true })]],
  inrush: [[set('S1', { on: true })], [wait(6)]],
  led: [[set('R1', { r: 700 })], [set('R1', { r: 50 })]],
};
for (const x of items) test('تجربة ' + x.id, () => {
  const c = new Circuit(lib[x.circuit]).run(0.05);
  assert.equal(DO[x.id].length, x.tasks.length);
  x.tasks.forEach((t, k) => {
    let armed = !t.before, done = false;
    // يفحص بعد كل خطوة زمنية قصيرة كما تفعل الصفحة مع كل إطار
    const poll = s => { const n = Math.max(1, Math.round(s / c.dt / 5)); for (let i = 0; i < n && !done; i++) { for (let j = 0; j < 5; j++) c.step(); armed ||= met(c, t.before); done = armed && met(c, t.check); } };
    for (const act of DO[x.id][k]) { act(c); poll(0.06); }
    poll(x.circuit === 'rectifier' ? 0.1 : 6);
    assert.ok(done, `الخطوة ${k + 1}: ${t.t}`);
  });
});
test('المكتبة والمقارنات مكتملة', () => {
  for (const k of ['devices', 'parts', 'laws', 'terms', 'symbols', 'units', 'sources']) { const l = read(`library/${k}.json`).items; for (const i of l) for (const f of ['cat', 'name', 'en', 'd']) assert.ok(i[f], `${k}: ${i.name} ${f}`); assert.equal(new Set(l.map(i => i.name)).size, l.length); }
  for (const c of read('compare.json').items) assert.ok(c.rows.length > 3 && c.rows.every(r => r.length === 3) && c.whenA && c.whenB, c.id);
});
test('كل موضوع له مرجع، وكل مرجع رابطه سليم', () => {
  const src = read('library/sources.json').items, ids = read('index.json').sections.flatMap(s => s.topics.filter(t => t.added).map(t => t.id));
  for (const x of src) { assert.equal(new URL(x.url).protocol.startsWith('http'), true); assert.ok(x.by, x.name); for (const t of x.topics) assert.ok(ids.includes(t), `${x.name}: ${t}`); }
  for (const t of ids) assert.ok(src.some(x => x.topics.includes(t)), `بلا مرجع: ${t}`);
});
test('لكل عنصر في المكتبة شرح لا يكرر تعريفه', () => {
  const ids = read('index.json').sections.flatMap(s => s.topics.map(t => t.id));
  for (const k of ['devices', 'parts', 'laws', 'terms', 'symbols', 'units']) for (const x of read(`library/${k}.json`).items) { assert.ok(x.x?.length > 70, `${k}: ${x.name}`); assert.ok(!x.topic || ids.includes(x.topic), x.name); }
});
test('المسار يضم كل المواضيع مرة واحدة', () => {
  const x = read('index.json'), all = x.path.flatMap(p => p.topics), ids = x.sections.flatMap(s => s.topics.filter(t => t.added).map(t => t.id));
  assert.deepEqual([...all].sort(), [...ids].sort());
});
