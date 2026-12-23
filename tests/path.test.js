// مسار التعلّم: كل محطة صفحة موجودة، و«من الألف إلى الياء» يضم كل المواضيع، والتالي لا يعلق.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nextOf, stationOf, stations } from '../js/step.js';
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
