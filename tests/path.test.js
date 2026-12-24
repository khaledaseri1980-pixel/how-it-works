// مسار التعلّم: كل محطة صفحة موجودة، و«من الألف إلى الياء» يضم كل المواضيع، والتالي لا يعلق.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { afterStep, nextOf, stationOf, stations } from '../js/step.js';
const text = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8'), { goals } = JSON.parse(text('content/path.json'));
const topics = JSON.parse(text('content/index.json')).path.flatMap(p => p.topics), routes = [...text('js/app.js').matchAll(/^ {2}\[(\/\^.*\$\/), /gm)].map(m => new RegExp(m[1].slice(1, -1)));
test('المحطات صحيحة ولا تتكرر في المسار الواحد', () => {
  for (const g of goals) {
    const l = stations(g); assert.equal(new Set(l).size, l.length, g.id); assert.ok(g.end && g.who && g.next.every(k => goals.some(q => q.id === k)));
    for (const s of g.stages) { assert.ok(s.t && s.can); for (const [h, n, w] of s.s) { assert.ok(w && routes.some(r => r.test(h.slice(1))), h); const t = h.match(/^#topic-(.+)/); assert.ok(t ? topics.includes(t[1]) : n, h); } }
  }
  const all = stations(goals.find(g => g.id === 'all')); for (const t of topics) assert.ok(all.includes('#topic-' + t), t);
});
test('التالي: بعد الحالية، ثم ما فات، ثم النهاية', () => {
  const l = ['#a', '#b', '#c'], d = (...x) => h => x.includes(h);
  assert.equal(nextOf(l, d()), '#a'); assert.equal(nextOf(l, d('#a'), '#a'), '#b'); assert.equal(nextOf(l, d(), '#c'), '#a'); assert.equal(nextOf(l, d('#a', '#b'), '#c'), undefined);
  assert.equal(stationOf(['#start', '#safety-work'], 'start-3'), '#start'); assert.equal(stationOf(['#safety-work'], 'safety'), undefined);
});
test('الاختبار في المسار وحده: عشرة أسئلة لكل درس و40 لنهائي كل وحدة', async () => {
  const { pickFinal } = await import('../js/pages/quiz.js'), asked = new Set();
  const Q = JSON.parse(text('content/quiz.json')), used = new Set(goals.flatMap(stations));
  for (const h of used) assert.equal(Q[h]?.length, 10, h);
  for (const [h, l] of Object.entries(Q)) for (const [ask, o, why] of l) { assert.ok(used.has(h) && /[؟.]$/.test(ask) && why, h + ask); assert.equal(new Set(o).size, 3, ask); assert.ok(!asked.has(ask), ask); asked.add(ask); }
  for (const g of goals) g.stages.forEach((s, i) => { const l = pickFinal(g, i, Q); assert.equal(new Set(l.map(x => x[1][0])).size, 40, g.id + s.t); assert.ok(s.s.every(x => l.some(q => q[0] === x)) || s.s.length > 40); });
});
test('السير في كل مسار يمر بكل محطة وكل اختبار مرة واحدة ثم ينتهي', () => {
  for (const g of goals) { const done = new Set(), is = h => done.has(h), seen = []; let at = stations(g)[0];
    while (at && seen.length < 400) { seen.push(at); done.add(at); const m = at.match(/^#path-\w+-(\d+)$/); at = m ? nextOf(stations(g), is, g.stages[m[1]].s.at(-1)[0]) : afterStep(g, is, at); }
    assert.equal(seen.length, stations(g).length + g.stages.length, g.id); assert.equal(new Set(seen).size, seen.length); }
});
test('شرح مبسط لكل محطة، ولكل درس من الصفر رسمه وكل أقسامه', async () => {
  const I = JSON.parse(text('content/simple.json')), Z = JSON.parse(text('content/zero.json')).items, fig = text('js/visuals/zero.js');
  for (const h of new Set(goals.flatMap(stations))) assert.ok(h.startsWith('#zero-') ? Z.some(z => '#zero-' + z.id === h) : I[h], h);
  for (const z of Z) { for (const k of ['t', 'sub', 'd', 'life', 'img', 'fix']) assert.ok(z[k], z.id + k); assert.ok(z.more.length && (['socket', 'lamp', 'outlet'].includes(z.id) || fig.includes(`  ${z.id}: { s:`)), z.id); }
  for (const g of goals) assert.equal(g.stages[0].t, 'من الصفر');
});
test('لكل محطة ولكل دائرة منزلية مشهد من الواقع، وصورته، وقطع تُفكك', async () => {
  const { SCENES, about, act, actOf, apart, partsOf } = await import('../js/visuals/real-all.js'), { REAL_AT } = await import('../js/visuals/real-map.js'), { WIRING } = await import('../js/tools/wiring.js'), { CONTROL } = await import('../js/lab/control-data.js'), { TYPES } = await import('../js/tools/cables-data.js');
  const models = JSON.parse(text('content/models3d.json')).items, used = new Set(), st = [...new Set(goals.flatMap(stations))];
  for (const h of st) if (!h.startsWith('#zero-')) assert.ok(REAL_AT[h]?.[1], h);
  const ids = [...JSON.parse(text('content/zero.json')).items.map(z => z.id), ...st.flatMap(h => REAL_AT[h]?.[0] ?? []), ...WIRING.map(w => 'w-' + w.r), ...CONTROL.map(x => 'k-' + x.id), ...TYPES.map(x => 'cb-' + x.id), 'sd-box'];
  assert.deepEqual([...new Set(ids)].sort(), Object.keys(SCENES).sort());
  for (const id of ids) {
    const m = SCENES[id](); assert.ok(existsSync(new URL(`../img/real/${id}.webp`, import.meta.url)), id); assert.ok(m.view && m.c && m.R, id);
    for (const k of partsOf(id, m.g)) { assert.ok(models.some(x => x.id === k), `${id}: ${k}`); used.add(k); }
    for (const [k, , o] of m.ctl) for (const [v] of o) { const s = { ...m.init, [k]: v }; m.set(s); m.tick(0.03); m.tick(1); assert.ok(m.say(s).length > 20 && m.labels(s).length, `${id} ${k}=${v}`);
      for (const [n] of m.labels(s)) { assert.ok(about(id, n), `بلا بيانات: ${id} ${n}`); if (actOf(id, n)) { const q = { ...s }; act(id, n, m, q, true); m.set(q); assert.ok(m.say(q), `${id} ${n}`); } } }
  }
  for (const k of used) { const m = apart(models.find(x => x.id === k)); for (const [n, , o] of m.ctl) for (const [v] of o) { const s = { ...m.init, [n]: v }; m.set(s); m.tick(1); assert.ok(m.say(s).length > 20 && m.R > 0 && m.labels(s).every(([, p]) => p().every(Number.isFinite)), `${k} ${n}=${v}`); } }
});
