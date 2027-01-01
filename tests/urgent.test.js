import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { alarm, rank } from '../js/tools/urgent.js';

const json = p => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const F = json('content/faults.json'), { items } = json('content/library/devices.json');
const all = items.flatMap((d, k) => [...F.devices[k].s, ...F.devices[k].g.map(g => F.general[g])].map(s => ({ s, n: d.name })));
const head = a => `${a.n} ${a.s.t}`, body = a => `${head(a)} ${a.s.c.map(c => c[0]).join(' ')}`;
const find = q => rank(q, all, head, body);

test('وصف العطل بالعامية يصل إلى الجهاز', () => {
  for (const [q, name] of [['الثلاجة ما تبرد', 'الثلاجة'], ['الغسالة ما تطلع المويه', 'الغسالة'], ['المكيف يخر مويه', 'مكيف'], ['السخان خربان', 'سخان الماء'], ['غسالة الصحون ما تشتغل', 'غسالة الصحون']]) assert.ok(find(q).slice(0, 5).some(a => a.n.includes(name)), `${q}: ${find(q).slice(0, 5).map(head)}`);
});
test('تحذير الطوارئ', () => {
  for (const q of ['الغسالة تكهرب', 'السخان يكهربني', 'فيه دخان من الفيش', 'ريحة حرق من المكيف', 'طلع شرار من المقبس', 'مويه على الأفياش', 'ريحة شياط', 'انصعق ولدي']) assert.ok(alarm(q), q);
  for (const q of ['الثلاجة ما تبرد', 'المروحة بطيئة', 'سخان الماء بارد', 'منظار', 'ماء باق في القاع', 'الدخول']) assert.equal(alarm(q), null, q);
});
