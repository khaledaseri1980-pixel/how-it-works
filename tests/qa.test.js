// أخطاء وجدها الاختبار الشامل بالمتصفح، حتى لا تعود.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { sliderArgs } from '../js/ui.js';
const url = p => new URL('../' + p, import.meta.url), read = p => readFileSync(url(p), 'utf8');

test('المنزلق يقبل الصيغتين: كائن، أو قيم بالترتيب', () => {
  const f = () => {}, [o, g] = sliderArgs('التيار', 'mm', 0.2, 4, 0.1, 0.5, f);
  assert.deepEqual([o.label, o.unit, o.min, o.max, o.step, o.value, g], ['التيار', 'mm', 0.2, 4, 0.1, 0.5, f]);
  assert.equal(o.format(0.2), '0.2 mm'); assert.equal(o.format('1500'), '1500 mm');
  const x = { label: 'ا', min: 0, max: 1 }; assert.deepEqual(sliderArgs(x, f), [x, f]);
});
test('كل منزلق بالترتيب في الرسوم له سبع قيم', () => {
  let seen = 0;
  for (const name of readdirSync(url('js/visuals'))) {
    const s = read('js/visuals/' + name);
    for (const m of s.matchAll(/\bslider\((?=['"`])/g)) {
      let d = 0, n = 1, q = '', j = m.index + 6;
      for (; j < s.length; j++) { const c = s[j]; if (q) { if (c === '\\') j++; else if (c === q) q = ''; } else if ('\'"`'.includes(c)) q = c; else if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) { if (!--d) break; } else if (c === ',' && d === 1) n++; }
      assert.equal(n, 7, `${name}: ${s.slice(m.index, j + 1).slice(0, 80)}`); seen++;
    }
  }
  assert.ok(seen > 50);
});
test('زمن اللقطة في المجسمات لا يكون سالبًا', () => { for (const p of ['js/visuals/real.js', 'js/lab/three-d.js']) assert.match(read(p), /const dt = Math\.max\(0, Math\.min\(0\.05/); });
