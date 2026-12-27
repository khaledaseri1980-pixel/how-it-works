// كل تركيبة من إضافات دائرة اللمبة يجب أن تعطي دائرة سليمة، وكل خطوة أن تفعل ما يقوله نصها.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADDONS, clean, grow } from '../js/engine/grow.js';
import { Circuit } from '../js/engine/solver.js';
const { steps } = JSON.parse(readFileSync(new URL('../content/start.json', import.meta.url), 'utf8'));
const run = (set, t = 2, o) => { const c = new Circuit(grow(set, o)); c.run(set.includes('ac') ? 0.1 : t); return c; };
test('كل زوج من الإضافات يعمل', () => {
  const ks = ADDONS.map(a => a[0]);
  for (const a of ks) for (const b of ks) { const c = run([a, b], 0.3); for (const p of c.parts) assert.ok(Number.isFinite(p.i ?? 0) && Number.isFinite(p.u ?? 0), `${a}+${b}: ${p.id}`); assert.ok(!c.parts.some(p => p.s.burnt || p.s.blown), `${a}+${b}`); }
});
test('كل الإضافات معًا لا تتداخل', () => {
  const d = grow(ADDONS.map(a => a[0])), seen = new Set();
  for (const p of d.parts) { const k = p.p.join(); assert.ok(!seen.has(k), p.id); seen.add(k); assert.ok(p.p[0] !== p.p[2] || p.p[1] !== p.p[3], p.id); }
});
test('خطوات المسار', () => {
  const i = (set, o) => Math.abs(run(set, 2, o).part('V1').i);
  for (const s of steps) { for (const k of ['t', 'see', 'why', 'try']) assert.ok(s[k], k); assert.deepEqual(clean(s.set).sort(), [...s.set].sort(), s.t); }
  assert.ok(Math.abs(i(['sw']) - 0.41) < 0.01); assert.ok(Math.abs(i(['sw', 'res']) - 0.2) < 0.01);
  assert.ok(Math.abs(i(['sw', 'par']) / i(['sw']) - 2) < 0.05); assert.ok(Math.abs(i(['sw', 'ser']) / i(['sw']) - 0.5) < 0.02);
  assert.ok(i(['sw'], { off: true }) < 1e-3); assert.ok(i(['relay'], { off: true }) < 1e-3 && i(['relay']) > 0.4);
  const c = run(['sw', 'fuse', 'short'], 0.5); c.part('S9').s.pressed = true; c.run(0.5); assert.ok(c.part('F1').s.blown);
});
test('كل إضافة في مجموعة واحدة', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../js/pages/start.js', import.meta.url), 'utf8');
  const g = src.match(/GROUPS = (.*);/)[1], keys = [...g.matchAll(/'([a-z0-9]+)'/g)].map(m => m[1]);
  assert.deepEqual(keys.sort(), ADDONS.map(a => a[0]).sort());
});
test('تكرار العناصر: أسماء فريدة وتيار يتبع العدد', () => {
  const all = ADDONS.map(a => a[0]), d = grow(all, { n: Object.fromEntries(all.map(k => [k, 9])) }), ids = d.parts.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length);
  const i = n => Math.abs(run(['par'], 1, { n: { par: n } }).part('V1').i);
  assert.ok(i(3) > i(1) * 1.8);
});
