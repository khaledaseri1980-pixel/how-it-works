import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { BUILD, layout } from '../js/lab/models3d/index.js';
const read = p => JSON.parse(readFileSync(new URL(`../content/${p}`, import.meta.url)));
const { groups, items } = read('models3d.json'), ids = new Set(read('index.json').sections.flatMap(s => s.topics.map(t => t.id)));

for (const m of items) test(`مجسم ${m.id}: كل جزء مشروح، وكل قطعة تنفصل عن غيرها`, () => {
  const parts = layout(BUILD[m.id]().parts);
  assert.deepEqual(parts.map(p => p.key).sort(), Object.keys(m.parts).sort());
  for (const [k, [name, x]] of Object.entries(m.parts)) assert.ok(name && x.length > 35, `شرح ${k} قصير`);
  assert.ok(groups.includes(m.group)); for (const t of m.topics) assert.ok(ids.has(t), t);
  assert.ok(existsSync(new URL(`../img/3d/${m.id}.webp`, import.meta.url)), 'صورة ناقصة');
  const b = parts.flatMap(p => p.pieces.map(o => [p.key, o.userData.box.clone().translate(o.userData.s2)]));
  for (let i = 0; i < b.length; i++) for (let j = 0; j < i; j++) assert.ok(!b[i][1].intersectsBox(b[j][1]), `${b[i][0]} يلامس ${b[j][0]}`);
});
test('كل جزء في كل موضوع له شرح فوق التعريف', () => {
  for (const id of ids) for (const p of read(`topics/${id}.json`).parts) assert.ok(p.x?.length > 40 && p.x !== p.fn, `${id}: ${p.name}`);
});
test('لكل جهاز في الدليل مجسم يُفكك', () => {
  const have = new Set(items.map(x => x.id)); for (const d of read('library/devices.json').items) assert.ok(have.has(d.m3), d.name);
});
