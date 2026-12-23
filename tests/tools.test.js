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

test('أدوات الحمل والشمسية والقياس والتوصيل', async () => {
  const { line, strip, solar, LOADS } = await import('../js/tools/loads.js');
  assert.ok(strip({ W: 2200, In: 13 }).ok); assert.ok(!strip({ W: 2200, In: 13, wound: true }).ok);
  assert.ok(!line({ W: 2000, In: 25, S: 1.5, L: 10, T: 30 }).wire); assert.ok(line({ W: 3000, In: 16, S: 2.5, L: 25, T: 30 }).ok);
  assert.ok(!line({ W: 3000, In: 16, S: 2.5, L: 60, T: 30 }).volt);
  const r = solar({ E: 10, sun: 5, grid: false, days: 1, dod: 0.8, peak: 3, panel: 550 }); assert.equal(r.n, 5); assert.ok(r.make >= 10); assert.equal(r.inv, 5);
  const dev = JSON.parse(readFileSync(new URL('../content/library/devices.json', import.meta.url))).items; for (const d of LOADS) assert.ok(dev[d.g] && d.w > 0 && d.duty <= 1);
  const { THINGS, DIAL, read } = await import('../js/tools/meter.js');
  for (const [k, t] of Object.entries(THINGS)) { assert.equal(read(k, ...t.best, false).st, 'ok', k); for (const [d] of DIAL) for (const j of ['v', 'a']) for (const w of [true, false]) assert.ok(read(k, d, j, w).say.length > 15); }
  assert.equal(read('socket', 'ad', 'a').st, 'bad'); assert.equal(read('socket', 'vd', 'v').st, 'bad'); assert.equal(read('socket', 'om', 'v').st, 'bad');
  const { WIRING } = await import('../js/tools/wiring.js');
  for (const w of WIRING) { const ks = Object.keys(w.s), tog = new Set(); for (let m = 0; m < 2 ** ks.length; m++) { const s = Object.fromEntries(ks.map((k, i) => [k, m >> i & 1])), on = !!w.on(s); tog.add(on); for (const [d, k, live, run] of w.w(s)) { assert.match(d, /^M/); assert.ok('LNTES'.includes(k)); if (run) assert.ok(on || w.push || w.names, w.n); if (run && 'LT'.includes(k)) assert.ok(live, w.n); }
    if (ks.length > 1 && !w.names) for (const k of ks) assert.notEqual(!!w.on({ ...s, [k]: 1 - s[k] }), on, w.n); } assert.equal(tog.size, 2, w.n); }
});
test('لكل قانون وجهاز وقطعة شرح أعمق', () => {
  for (const f of ['laws', 'devices', 'parts']) for (const x of JSON.parse(readFileSync(new URL(`../content/library/${f}.json`, import.meta.url))).items) assert.ok(x.deep?.q.endsWith('؟') && x.deep.a.length >= 2 && x.deep.a.join('').length > 90, x.name);
});
test('فاتورة السعودية: الشريحتان والضريبة، والتعرفة تتبدل مع بداية 2027', async () => {
  const { billSA, tariff } = await import('../js/tools/loads.js'), old = tariff(new Date(2026, 11, 31)), now = tariff(new Date(2027, 0, 1));
  assert.ok(Math.abs(billSA(1000, old) - 207) < 1e-6); assert.ok(Math.abs(billSA(7000, old) - (1080 + 300) * 1.15) < 1e-6); assert.ok(Math.abs(billSA(7000, now) - (1260 + 330) * 1.15) < 1e-6);
});

test('مقاومة الجسم على جداول IEC 60479-1، ولا تيار «آمن» عند جهد المقبس', async () => {
  const { bodyOhm } = await import('../js/tools/safety.js');
  assert.equal(bodyOhm(25, 'dry'), 3250); assert.equal(bodyOhm(100, 'wet'), 1675); assert.equal(bodyOhm(230, 'dry'), 1225); assert.equal(bodyOhm(230, 'salt'), 1115);
  for (const k of ['dry', 'wet', 'salt']) assert.ok(230 / bodyOhm(230, k) * 1000 > 50, k);
});
