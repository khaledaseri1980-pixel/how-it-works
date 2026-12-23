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
