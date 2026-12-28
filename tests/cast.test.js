import test from 'node:test';
import assert from 'node:assert/strict';
import { GAIT, pacing, sole, walkPose } from '../js/day/bodies.js';
import { LOOKS, model } from '../js/day/cast.js';
const WHO = Object.keys(LOOKS), all = Object.fromEntries(WHO.map(w => [w, model(w)])), joint = (w, n) => all[w].rig.pt[n];
test('كل نقطة معلقة بعظام موجودة ومجموع أوزانها واحد', () => {
  for (const w of WHO) { const { rig: R, body: b, head: h } = all[w]; assert.equal(R.names.length, 19); R.up.forEach((u, i) => assert.ok(!i || (R.names.indexOf(u) >= 0 && R.names.indexOf(u) < i))); for (const m of [b, h]) { assert.ok(m.p.every(Number.isFinite) && m.c.every(Number.isFinite) && m.p.length === m.c.length); assert.ok(m.i.every(i => i >= 0 && i < m.p.length / 3)); } assert.equal(b.j.length, b.p.length / 3 * 4); for (let i = 0; i < b.j.length; i += 4) { const s = b.w.slice(i, i + 4).reduce((a, v) => a + v, 0); assert.ok(Math.abs(s - 1) < 1e-6 && b.j.slice(i, i + 4).every(j => j >= 0 && j < 19), w); } }
});
test('خفيفة: كل شخصية أقل من ستة آلاف مثلث، وطولها كما في بطاقتها', () => {
  for (const w of WHO) { const { body: b, head: h } = all[w]; assert.ok((b.i.length + h.i.length) / 3 < 6000, w); let lo = 9, hi = 0; for (const m of [b, h]) for (let i = 1; i < m.p.length; i += 3) { lo = Math.min(lo, m.p[i]); hi = Math.max(hi, m.p[i]); } assert.ok(Math.abs(lo) < 0.005 && Math.abs(hi * 100 - LOOKS[w].tall) < 9, `${w} ${hi}`); }
});
test('الأجسام مختلفة لا نسخ من جسم واحد', () => {
  const m = WHO.map(w => [joint(w, 'thighL')[1], joint(w, 'upL')[0] * 4, joint(w, 'thighL')[0] * 4, joint(w, 'neck')[1], GAIT[w].speed * 0.5]); for (let i = 0; i < m.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(...m[i].map((v, k) => v - m[j][k])) > 0.09, WHO[i] + WHO[j]);
});
test('القدم على الأرض طوال الخطوة، والخطوة لا تنزلق', () => {
  for (const w of WHO) { const y = n => joint(w, n).slice(1), g = GAIT[w]; for (let ph = 0; ph < 6.28; ph += 0.1) { const low = sole(walkPose(g, ph, 1), y('thighL'), y('shinL'), y('footL')); assert.ok(y('thighL')[0] - low <= joint(w, 'hips')[1] + 0.06 && low > -0.02 && low < 0.16, `${w} ${ph} ${low}`); } const p = pacing(g, y('thighL')[0]); assert.ok(p > 3 && p < 11); }
});
