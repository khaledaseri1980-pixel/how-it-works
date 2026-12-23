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
  assert.ok(h.indexOf('js/boot.js') < h.indexOf('js/app.js')); assert.doesNotMatch(read('js/boot.js'), /\bimport\b/);
  assert.match(h, /og:description/);
});
