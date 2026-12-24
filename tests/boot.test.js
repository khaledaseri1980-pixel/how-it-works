import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8');

const full = u => { const t = readFileSync(u, 'utf8'); return t + [...t.matchAll(/^export \* from '([^']+)'/gm)].map(m => full(new URL(m[1], u))).join('\n'); };
const q = n => n.replace(/\$/g, '\\$&');
test('كل اسم يُستورد من ملف موجود فيه فعلًا', () => {
  for (const f of readdirSync(new URL('js/', root), { recursive: true }).filter(f => f.endsWith('.js'))) {
    for (const [, names, from] of read('js/' + f).matchAll(/^import \{([^}]+)\} from '(\.[^']+)'/gm)) {
      const src = full(new URL(from, new URL('js/' + f, root)));
      for (const n of names.split(',').map(x => x.trim().split(' as ')[0]).filter(Boolean)) assert.match(src, new RegExp(`export (?:async )?(?:const|let|function|class)\\*? ${q(n)}(?![\\w$])|export (?:const|let) [^\\n]*[ ,]${q(n)} =|export (?:const|let) [{[][^=]*(?<![\\w$])${q(n)}(?![\\w$])[^=]*=|export \\{[^}]*(?<![\\w$])${q(n)}(?![\\w$])[^}]*\\}`), `${f}: ${n} من ${from}`);
    }
  }
});
test('الهيكل الثابت: عنوان ووصف وروابط قبل عمل البرنامج', () => {
  const h = read('index.html'), main = h.match(/<main[\s\S]+?<\/main>/)[0];
  assert.match(main, /<h1>/); assert.match(main, /<noscript>/); assert.ok(main.match(/<li><a href="#/g).length >= 5); assert.match(main, /data-retry/);
  assert.ok(h.indexOf('src="js/boot.js"') < h.indexOf('src="js/app.js"')); assert.doesNotMatch(read('js/boot.js'), /\bimport\b/);
  assert.match(h, /og:description/);
});
test('الشريط السفلي وأعراض الصيانة', async () => {
  const { DOCK, SITE } = await import('../js/nav.js'), ui = read('js/ui.js'), app = read('js/app.js');
  assert.equal(DOCK.length, 5);
  for (const x of DOCK) { assert.match(ui, new RegExp(`  '?${x.id}'?: '<`)); assert.ok(x.id === 'home' || app.includes(`${x.id}`), x.id); assert.match(x.id, x.match); }
  assert.ok(SITE.some(s => s.match.test('favorites')));
  const F = JSON.parse(read('content/faults.json')), all = [...F.home, ...Object.values(F.devices).flatMap(d => d.s)].map(s => s.t), code = read('js/tools/fix.js').match(/SIGNS = (.*);/)[1];
  for (const [t, re] of new Function('return ' + code)()) assert.ok(all.filter(x => re.test(x)).length >= 4, t);
});
test('كل مصطلح مشروح له اسم إنجليزي أو لا يظهر فراغ', () => {
  for (const w of JSON.parse(read('content/explain.json')).words) assert.ok(w.length === 4 && /[A-Za-z]/.test(w[3]), w[0]);
});
test('تحديد المستوى: أسئلته من المسار، ونقطة البداية موجودة في كل مسار', async () => {
  const src = read('js/pages/level.js'), Q = JSON.parse(read('content/quiz.json')), { goals } = JSON.parse(read('content/path.json'));
  const TIERS = new Function('return ' + src.match(/TIERS = (.*);/)[1])(), startAt = new Function('return ' + src.match(/startAt = (.*);/)[1])();
  for (const h of TIERS.flat()) assert.ok(Q[h]?.length >= 10, h);
  assert.deepEqual([[0, 0], [1, 3], [2, 0], [3, 1], [2, 2], [3, 3]].map(startAt), [0, 0, 1, 1, 2, 2]);
  for (const g of goals) for (const n of [0, 1, 2]) assert.ok(g.stages[n].s.length, g.id);
});
test('الاختبارات وبطاقات المراجعة لا تظهر خارج المسار التعليمي', () => {
  for (const f of ['topic.js', 'home.js', 'library.js', 'rate.js', 'explore.js']) assert.doesNotMatch(read('js/pages/' + f), /quiz|#level|#cards/, f);
});
