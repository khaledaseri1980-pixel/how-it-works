import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

globalThis.fetch = async u => ({ ok: true, json: async () => JSON.parse(await readFile(u)) });
const c = await import('../js/content.js'), { ALIAS, norm } = await import('../js/spell.js');
await c.init(); await c.loadLibraryIndex();
const top = (q, n = 8) => c.search(q).slice(0, n).map(x => norm(x.title));
const has = (q, name) => top(q).some(t => t.includes(norm(name)));

test('أمثلة الأخطاء الإملائية تصل إلى المقصود', () => {
  for (const [q, name] of [['الجهذ', 'الجهد'], ['الريلاي', 'الريليه'], ['ريلاي', 'الريليه'], ['الجهض', 'الجهد'], ['مقاومه', 'المقاومة'], ['مقامة', 'المقاومة'], ['التياار', 'التيار'], ['الطيار', 'التيار'], ['كونتكتور', 'الكونتاكتور'], ['مكتف', 'المكثف'], ['ترنزستور', 'الترانزستور'], ['الفيوس', 'الفيوز'], ['بريكر', 'القاطع'], ['تلاجة', 'الثلاجة'], ['غصاله', 'الغسالة'], ['ماطور', 'المحرك'], ['اوسلسكوب', 'راسم الإشارة'], ['volatge', 'الجهد'], ['relya', 'الريليه'], ['قانوناوم', 'قانون أوم'], ['قانون اوهم', 'قانون أوم'], ['دايوط', 'الدايود'], ['تاريظ', 'التأريض']]) assert.ok(has(q, name), `${q} ← ${top(q)}`);
});

test('كل تهجئة في القائمة تعطي نتيجة', () => {
  const bad = []; for (const [name, l] of Object.entries(ALIAS)) for (const v of l) if (!c.search(v).length) bad.push(`${v} (${name})`);
  assert.deepEqual(bad, []);
});

test('الكتابة الصحيحة لا تُصحَّح، وغير المعروف بلا نتيجة', () => {
  for (const q of ['الجهد', 'التيار', 'قاطع', 'ثلاجة', 'relay', 'مكيف', 'سلك']) assert.ok(!c.search(q).fixed, q);
  for (const q of ['xqzwvkj', 'بببببببب', 'E1']) assert.ok(!c.search(q).fixed, q);
});

// لكل كلمة في أسماء الموقع أخطاء متوقعة: حرف مشابه، أو ناقص، أو مكرر، أو حرفان متبادلان
test('أخطاء مولّدة لكل كلمة في الأسماء', async () => {
  const names = new Set(c.topics.map(t => t.title)); for (const k of ['devices', 'parts', 'laws', 'terms', 'symbols', 'units']) for (const x of (await c.loadLibrary(k)).items) names.add(x.name);
  const words = new Set([...names].flatMap(n => n.split(/[^\p{L}\p{M}]+/u)).filter(w => norm(w).length >= 4 && /[ء-ي]/.test(w)));
  const pair = { د: 'ذ', ذ: 'د', ض: 'ظ', ظ: 'ض', ت: 'ط', ط: 'ت', ث: 'ت', س: 'ص', ص: 'س', ز: 'ذ', ق: 'ف', ح: 'خ', ج: 'ح', غ: 'ع', ك: 'ق', ش: 'س', ر: 'ز' };
  let all = 0, ok = 0; const miss = [];
  for (const w of words) {
    const from = /^ال/.test(w) ? 2 : 0, typos = new Set();
    for (let i = from; i < w.length; i++) { if (pair[w[i]]) typos.add(w.slice(0, i) + pair[w[i]] + w.slice(i + 1)); typos.add(w.slice(0, i) + w[i] + w.slice(i)); if (i > from) typos.add(w.slice(0, i) + w.slice(i + 1)); if (i > from && w[i] !== w[i - 1]) typos.add(w.slice(0, i - 1) + w[i] + w[i - 1] + w.slice(i + 1)); }
    for (const t of typos) { all++; if (c.search(t).some(x => norm(x.title).includes(norm(w)))) ok++; else miss.push(`${t}←${w}`); }
  }
  if (process.env.SHOW) console.log(words.size, all, ok, (100 * ok / all).toFixed(1) + '%', miss.filter((_, i) => i % Math.ceil(miss.length / 60) === 0).join(' '));
  assert.ok(ok / all > 0.9, `${ok}/${all}`);
});
