import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { build } from '../tools/build-sw.js';
const url = p => new URL('../' + p, import.meta.url);
test('sw.js مطابق للملفات الحالية (وإلا شغّل npm run build:sw)', () => assert.ok(readFileSync(url('sw.js'), 'utf8') === build()));
test('manifest.json وأيقوناته', () => {
  const m = JSON.parse(readFileSync(url('manifest.json')));
  assert.equal(m.short_name, 'كهربيديا'); assert.ok(m.name.startsWith(m.short_name)); assert.equal(m.display, 'standalone');
  for (const i of m.icons) { const b = readFileSync(url(i.src)); assert.equal(`${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, i.sizes, i.src); }
  for (const p of ['any', 'maskable']) for (const s of ['192x192', '512x512']) assert.ok(m.icons.some(i => i.purpose === p && i.sizes === s));
  for (const h of readFileSync(url('index.html'), 'utf8').matchAll(/(?:href|src)="((?:css|js|icons|manifest)[^"]*)"/g)) assert.ok(existsSync(url(h[1])), h[1]);
});
