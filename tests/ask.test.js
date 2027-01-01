import assert from 'node:assert/strict';
import { test } from 'node:test';
import { troubled } from '../js/tools/ask.js';
import { words } from '../js/tools/urgent.js';

test('البحث: يميّز وصف العطل من طلب الموضوع', () => {
  for (const q of ['الثلاجة ما تبرد', 'الغسالة ما تطلع المويه', 'ريحة حرق من الفيش', 'المكيف يقطر مويه', 'القاطع يفصل', 'الغلاية خربانه']) assert.ok(troubled(q), q);
  for (const q of ['قانون أوم', 'المكثف', 'transformer', 'مفتاح الدرج', 'ثلاثي الطور']) assert.ok(!troubled(q), q);
});
test('البحث: الكلمات الدارجة ترد إلى المستعملة في الموقع', () => {
  assert.ok(words('الطبلون').includes('لوحه'));
  assert.ok(words('القيزر').includes('سخان'));
});
