// بيانات صفحات الأدوات: كل جهاز له أعراض، وكل رابط يقود إلى صفحة موجودة.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const json = p => JSON.parse(readFileSync(new URL('../content/' + p, import.meta.url)));
const F = json('faults.json'), dev = json('library/devices.json').items, R = json('relations.json').items;
test('أعراض كل جهاز', () => {
  assert.equal(Object.keys(F.devices).length, dev.length);
  dev.forEach((d, i) => { const x = F.devices[i]; assert.ok(x.s.length + x.g.length, d.name); x.g.forEach(g => assert.ok(F.general[g], g)); });
  for (const s of [...F.home, ...Object.values(F.general), ...Object.values(F.devices).flatMap(d => d.s)]) { assert.ok(s.t && s.c.length); let pro = false; for (const [a, b, k] of s.c) { assert.ok(a && b, s.t); if (k === 1) pro = true; else assert.ok(!pro, 'الفني آخرًا: ' + s.t); } }
});
test('علاقات الأشياء', () => { const topics = new Set(json('index.json').sections.flatMap(s => s.topics).map(t => t.id)); for (const r of R) { assert.ok(r.a && r.b && r.d && r.to); const m = r.to[0].match(/^#topic-(.+)/); if (m) assert.ok(topics.has(m[1]), m[1]); } });
test('ملصقات الأجهزة', async () => {
  const { PLATES } = await import('../js/tools/plates.js'), n = json('library/devices.json').items.length;
  assert.equal(new Set(PLATES.map(p => p[0])).size, PLATES.length);
  for (const [name, g, cat, cells] of PLATES) { assert.ok(cat && cells.length >= 5, name); assert.ok(typeof g === 'string' || g < n, name); for (const c of cells) { assert.ok((c[0] || c[3]) && c[1] && c[2]?.length > 12, `${name}: ${c[1]}`); assert.ok(!c[4] || c[4][0].startsWith('#')); } }
});
