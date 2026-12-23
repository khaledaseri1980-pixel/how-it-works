// الصفحات المولّدة لمحركات البحث: عنوان واحد ووصف ورابط معتمد، وكلها في خريطة الموقع.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('كل صفحة ثابتة لها عنوان ووصف ورابط معتمد وبيانات منظمة سليمة', () => {
  const map = read('sitemap.xml'), dirs = readdirSync(new URL('../r/', import.meta.url), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name), titles = new Set();
  const ready = JSON.parse(read('content/index.json')).sections.flatMap(s => s.topics.filter(t => t.added));
  for (const t of ready) assert.ok(dirs.includes(t.id), t.id);
  for (const d of dirs) {
    const h = read(`r/${d}/index.html`), title = h.match(/<title>([^<]+)</)[1];
    assert.equal((h.match(/<h1[ >]/g) || []).length, 1, d); assert.match(h, /<meta name="description" content="[^"]{20,}"/, d); assert.ok(!titles.has(title), title); titles.add(title);
    const url = h.match(/<link rel="canonical" href="([^"]+)"/)[1]; assert.ok(url.endsWith(`/r/${d}/`), url); assert.ok(map.includes(`<loc>${url}</loc>`), url);
    for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(j);
  }
});
test('عدّ البحث لا يرسل بريدًا ولا رقمًا طويلًا', async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem() {} };
  const { cleanQuery } = await import('../js/count.js');
  for (const q of ['a@b.com', '0551234567', '055 123 4567', 'https://x.y', 'x'.repeat(41), 'م']) assert.equal(cleanQuery(q), '', q);
  for (const q of ['قانون أوم', 'E1', 'محول 1000']) assert.ok(cleanQuery(q), q);
});
test('خريطة المواضيع: كل موضوع منشور له جيران موجودون', () => {
  const W = JSON.parse(read('content/gen/web.json')); for (const [k, w] of Object.entries(W)) { assert.ok(w.near.length >= 3, k); for (const n of w.near) assert.ok(W[n] && n !== k, k + ' ' + n); }
});
