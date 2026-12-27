import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { readdirSync, statSync } from 'node:fs';
import { PROJECTS } from '../js/lab/projects.js';
import { ERA } from '../js/pages/timeline.js';
import { LIVES } from '../js/pages/lives.js';
import { MORE } from '../js/pages/lives-more.js';
import { PEOPLE } from '../js/pages/lives-people.js';
import { Circuit } from '../js/engine/solver.js';

const ids = JSON.parse(await readFile('content/index.json')).sections.flatMap(s => s.topics.map(t => t.id));
const run = (n, f) => { const c = new Circuit(structuredClone(PROJECTS[n].c)); f?.(c); c.run(0.5); return c; };
test('المشاريع: بطاريات منخفضة الجهد فقط، وروابط صحيحة', () => {
  for (const p of PROJECTS) { assert.ok(p.c.parts.find(x => x.t === 'battery').v <= 4.5, p.t); assert.ok(ids.includes(p.topic[0]), p.t); assert.ok(p.need.length > 2 && p.steps.length > 3); }
  for (const k of Object.keys(ERA)) { assert.equal(LIVES[k].length, ERA[k][2].length, k); for (const r of LIVES[k]) assert.ok(r.length === 5 && r.every(x => x.length > 25), r[0]); }
  for (const k of Object.keys(ERA)) ERA[k][2].forEach((x, i) => { assert.ok(PEOPLE[k][i].length, `بلا صورة: ${x[1]}`); assert.ok(MORE[k][i][0].length >= 3 && MORE[k][i][1].length, x[1]); });
  for (const [, , l] of Object.values(ERA)) for (const x of l) assert.ok(ids.includes(x[4]), x[4]);
});
test('المشاريع: الدوائر تعطي ما يقوله الشرح', () => {
  const led = Math.abs(run(1).part('D1').i); assert.ok(led > 0.012 && led < 0.02, led);
  const mag = Math.abs(run(3, c => { c.part('S1').s.pressed = true; }).part('L1').i); assert.ok(mag > 0.8 && mag < 1.2, mag);
  const day = Math.abs(run(5).part('D1').i), night = Math.abs(run(5, c => { c.part('RL').r = 100000; }).part('D1').i);
  assert.ok(day < 1e-4 && night > 0.008, `${day} ${night}`);
});
// حد GitHub Pages جيجابايت واحد. هذا الموقع يبقى بعيدًا عنه
test('حجم الموقع أقل من 50 ميجابايت', () => {
  const size = d => readdirSync(d, { withFileTypes: true }).reduce((n, e) => e.name === '.git' || e.name === 'node_modules' ? n : n + (e.isDirectory() ? size(`${d}/${e.name}`) : statSync(`${d}/${e.name}`).size), 0);
  assert.ok(size('.') < 50 * 2 ** 20);
});
