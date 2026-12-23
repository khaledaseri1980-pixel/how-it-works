import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { FREE, pick } from '../js/ads.js';
const read = p => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8')), day = /^\d{4}-\d\d-\d\d$/;

test('كل إعلان مكتمل وصفحاته موجودة', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'), routes = [...app.matchAll(/\[(\/\^.+?\$\/), \(\)/g)].map(m => new RegExp(m[1].slice(1, -1)));
  const topics = read('content/index.json').sections.flatMap(s => s.topics.map(t => 'topic-' + t.id));
  assert.ok(routes.length > 20);
  for (const a of read('content/ads.json').items) {
    for (const k of ['store', 'title', 'd']) assert.ok(a[k], k);
    assert.match(a.url, /^https:\/\//); assert.match(a.from, day); assert.match(a.to, day); assert.ok(a.from <= a.to && a.on.length);
    for (const h of a.on) assert.ok(!FREE.test(h) && routes.some(r => r.test(h)) && (!h.startsWith('topic-') || topics.includes(h)), h);
    if (a.img) assert.ok(a.img.startsWith('img/ads/') && existsSync(new URL('../' + a.img, import.meta.url)), a.img);
  }
});
test('الإعلان يظهر في صفحته ومدته فقط، ويتناوب المتساوون', () => {
  const ad = (store, x) => ({ store, on: ['meter', 'safety'], from: '2027-01-01', to: '2027-01-31', ...x }), l = [ad('أ'), ad('ب')];
  assert.equal(pick([], 'meter', '2027-01-05'), undefined); assert.equal(pick(l, 'home', '2027-01-05'), undefined);
  assert.equal(pick(l, 'meter', '2026-12-31'), undefined); assert.equal(pick(l, 'meter', '2027-02-01'), undefined);
  assert.equal(pick(l, 'safety', '2027-01-05'), undefined);
  assert.ok(pick(l, 'meter', '2027-01-31')); assert.notEqual(pick(l, 'meter', '2027-01-05'), pick(l, 'meter', '2027-01-06'));
});
