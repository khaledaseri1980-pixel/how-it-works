import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), html = readFileSync(new URL('index.html', root), 'utf8');
const csp = html.match(/Content-Security-Policy" content="([^"]+)"/)[1];

test('سياسة الأمان تسمح بالسكربت المضمّن الحالي وحده', () => {
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.equal(inline.length, 1);
  assert.ok(csp.includes(`'sha256-${createHash('sha256').update(inline[0]).digest('base64')}'`), 'تغيّر السكربت المضمّن: حدّث بصمته في index.html');
  // apis.google.com وحده: نافذة الدخول بحساب Google
  assert.doesNotMatch(csp.match(/script-src[^;]+/)[0].replace(' https://apis.google.com ', ' '), /unsafe|\*|https?:/);
});
test('لا تنفيذ نصوص ولا سكربت خارجي ولا معالجات مضمّنة', () => {
  for (const f of readdirSync(new URL('js', root), { recursive: true })) if (f.endsWith('.js')) {
    const s = readFileSync(new URL('js/' + f, root), 'utf8');
    assert.doesNotMatch(s, /\beval\(|new Function|document\.write|javascript:|<script|<[a-z][^>`]*\son[a-z]+="/, f);
    for (const a of s.match(/<a [^>]*target="_blank"[^>]*>/g) || []) assert.match(a, /noopener/, f);
  }
});
test('كل رابط خارجي https', () => {
  const urls = o => typeof o === 'string' ? (/^[a-z]+:/i.test(o) && /url/.test(urls.k) ? [o] : []) : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => { urls.k = k; return urls(v); }) : [];
  const all = readdirSync(new URL('content', root), { recursive: true }).filter(f => f.endsWith('.json')).flatMap(f => urls(JSON.parse(readFileSync(new URL('content/' + f, root), 'utf8'))));
  assert.ok(all.length > 20); for (const u of all) assert.match(u, /^https:\/\//);
});
test('كلمة العنوان لا تصل إلى خصائص موروثة، وما يكتبه الزائر يُهرَّب', () => {
  const src = f => readFileSync(new URL('js/tools/' + f, root), 'utf8');
  for (const [f, t] of [['meter.js', 'THINGS'], ['calc.js', 'Q'], ['relations.js', 'Q'], ['safety.js', 'TABS']]) assert.match(src(f), new RegExp(`Object\\.hasOwn\\(${t}, `), f);
  assert.match(src('bill.js'), /value="\$\{esc\(price\)\}"/);
});
test('حجم الموقع بعيد عن حد الاستضافة المجانية (1 غيغابايت)', async () => {
  const { readdirSync, statSync } = await import('node:fs'), root = new URL('../', import.meta.url); let n = 0;
  for (const d of ['css', 'js', 'content', 'fonts', 'icons', 'img', 'vendor']) for (const f of readdirSync(new URL(d, root), { recursive: true })) { const s = statSync(new URL(`${d}/${f}`, root)); if (s.isFile()) n += s.size; }
  assert.ok(n < 50e6, `${(n / 1e6).toFixed(1)} MB`);
});
