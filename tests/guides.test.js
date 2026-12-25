// الشراء، ورموز الأعطال، والأسئلة الشائعة، والسعودية، والبيت الذكي: كل رابط يقود إلى صفحة موجودة، وكل حكم صحيح.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { find, norm } from '../js/tools/codes.js';
import { fits } from '../js/tools/voltage.js';
import { state } from '../js/tools/smart.js';
import { glyph } from '../js/pages/glyph.js';
const text = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8'), json = p => JSON.parse(text('content/' + p));
const buy = json('buy.json'), codes = json('codes.json'), faq = json('faq.json');
const routes = [...text('js/app.js').matchAll(/^ {2}\[(\/\^.*\$\/), /gm)].map(m => new RegExp(m[1].slice(1, -1)));
const topics = json('index.json').sections.flatMap(s => s.topics.map(t => t.id)), faults = Object.keys(json('faults.json').devices).length;
function exists(h) {
  const id = h.slice(1); assert.ok(h[0] === '#' && routes.some(r => r.test(id)), h);
  let m; if ((m = id.match(/^topic-(.+)/))) assert.ok(topics.includes(m[1]), h);
  if ((m = id.match(/^library-(\w+)-(\d+)/))) assert.ok(json(`library/${m[1]}.json`).items[m[2]], h);
  if ((m = id.match(/^fix-(\d+)/))) assert.ok(+m[1] < faults, h);
  if ((m = id.match(/^buy-(\d+)/))) assert.ok(buy.items[m[1]], h);
}
test('قبل أن تشتري: ثلاثة أرقام وخطأ ونصيحة', () => {
  for (const x of buy.items) { assert.equal(x.n.length, 3, x.name); assert.ok(buy.groups[x.g] && x.no && x.do && (x.icon || glyph('devices', x.dev))); for (const n of x.n) assert.ok(n.length === 3 && n[2].length < 190, x.name); x.to.forEach(t => exists(t[0])); }
});
test('الأسئلة الشائعة: جواب قصير ورابط صحيح', () => {
  const all = faq.groups.flatMap(g => g[1]); assert.equal(new Set(all.map(q => q[0])).size, all.length);
  for (const [q, a, h, t, why, act] of all) { assert.ok(q.endsWith('؟') && a.length < 130 && t, q); assert.ok(why.length > 90 && act.length > 30, q); exists(h); }
});
test('رموز الأعطال: لا رمز مكرر عند الشركة نفسها، ولكل رمز فعل ومصدر', () => {
  for (const b of codes.brands) {
    assert.match(b.src[1], /^https:/); const seen = b.codes.flatMap(c => c[0].split(' / ').map(norm)); assert.equal(new Set(seen).size, seen.length, b.n + b.t);
    for (const c of b.codes) assert.ok(c[1] && codes.acts[c[2]], c[0]);
  }
  assert.deepEqual(find(codes.brands, 'e:36-10').map(x => x.b.n), ['Bosch']);
  assert.ok(find(codes.brands, 'E1').length >= 3); assert.ok(find(codes.brands, 'ch٠5').length === 1); assert.equal(find(codes.brands, '  ').length, 0);
});
test('هل يعمل جهازي؟', () => {
  const f = (home, v, hz = 'both', kind = 'elec', hf = '50') => fits({ home, hf, v, hz, kind })[0];
  for (const h of ['230', '120', '100']) assert.equal(f(h, '100-240'), 'ok');
  assert.equal(f('230', '110-127'), 'bad'); assert.equal(f('230', '100', '60', 'heat'), 'bad'); assert.equal(f('120', '220-240'), 'mid'); assert.equal(f('120', '100'), 'mid'); assert.equal(f('120', '110-127'), 'ok');
  assert.equal(f('230', '220-240', '50', 'motor', '60'), 'mid'); assert.equal(f('230', '220-240', '50', 'heat', '60'), 'ok'); assert.equal(f('230', '220-240', '50', 'motor', '50'), 'ok');
});
test('المفتاح الذكي: المكثف أو التعادل يطفئ اللمبة تمامًا', () => {
  assert.ok(state({ way: 'x', on: false, w: 7 }).lamp > 0); for (const way of ['n', 'b']) { const s = state({ way, on: false, w: 7 }); assert.ok(s.alive && s.lamp === 0); }
});
test('بطاقة المشاركة: الأسطر لا تتجاوز العرض، والارتفاع يتسع للمحتوى', async () => {
  const { wrap, height } = await import('../js/card.js'), w = t => t.length;
  const l = wrap('الأكثر استهلاكًا مكيف سبليت وهو أكثر من النصف', 16, w); assert.ok(l.every(x => x.length <= 16) && l.join(' ').split(' ').length === 8);
  assert.ok(height({ big: [1, 2], rows: [1, 2, 3], note: 'x' }, 2) > height({ big: [1], rows: [1] }));
});
test('صفحة الأدوات تعرض كل أداة مرة واحدة', async () => {
  const { KINDS } = await import('../js/pages/tools.js'), { TOOLS } = await import('../js/nav.js');
  assert.deepEqual(KINDS.flatMap(k => k[1]).sort(), TOOLS.map(t => t.id).sort());
});
