import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAIT, pacing, sole, walkPose } from '../js/day/bodies.js';
const load = who => { const b = readFileSync(new URL(`../img/day/cast/${who}.bin`, import.meta.url)), l = b.readUInt32LE(0), H = JSON.parse(b.subarray(4, 4 + l).toString()), at = 4 + l; return { b, H, at, pos: h => Array.from({ length: h.n }, (_, i) => [0, 1, 2].map(k => b.readUInt16LE(at + h.p + (i * 3 + k) * 2) / 65535 * H.sz + H.lo[k])) }; };
const WHO = ['saad', 'layla', 'yusuf', 'nasser'], all = Object.fromEntries(WHO.map(w => [w, load(w)])), joint = (w, n) => all[w].H.rig.at[all[w].H.rig.names.indexOf(n)];
test('كل نقطة معلقة بعظام موجودة ومجموع أوزانها واحد', () => {
  for (const w of WHO) { const { b, H, at } = all[w]; assert.equal(H.rig.names.length, 19); H.rig.up.forEach((u, i) => assert.ok(!i || H.rig.names.indexOf(u) < i)); for (const h of H.parts) for (let i = 0; i < h.n; i += 7) { let s = 0; for (let k = 0; k < 4; k++) { s += b[at + h.w + i * 4 + k]; assert.ok(b[at + h.j + i * 4 + k] < 19); } assert.equal(s, 255, w + h.name); } }
});
test('الكتفان واضحتان: عرضهما ضمن نسب الإنسان، وأعلى من الخصر بكثير', () => {
  for (const w of WHO) { const { H, pos } = all[w], H0 = Math.max(...H.parts.flatMap(h => pos(h).map(p => p[1]))), c = H.parts.filter(h => /^(dress|male_casual)/.test(h.name)).flatMap(pos), y = joint(w, 'upL')[1], wide = 2 * Math.max(...c.filter(p => Math.abs(p[1] - y) < 0.03).map(p => Math.abs(p[0]))); assert.ok(wide / H0 > 0.235 && wide / H0 < 0.33, `${w} ${(wide / H0).toFixed(3)}`); assert.ok(joint(w, 'clavL')[1] > y - 0.01 && joint(w, 'clavL')[1] - y < 0.09, `${w} ميل الكتف`); }
});
test('الأجسام مختلفة لا نسخ من جسم واحد', () => {
  const m = WHO.map(w => [joint(w, 'thighL')[1], joint(w, 'upL')[0] * 4, joint(w, 'thighL')[0] * 4, joint(w, 'neck')[1], GAIT[w].speed * 0.5]); for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(...m[i].map((v, k) => v - m[j][k])) > 0.09, WHO[i] + WHO[j]);
});
test('القدم على الأرض طوال الخطوة، والخطوة لا تنزلق', () => {
  for (const w of WHO) { const y = n => joint(w, n).slice(1), g = GAIT[w]; for (let ph = 0; ph < 6.28; ph += 0.1) { const low = sole(walkPose(g, ph, 1), y('thighL'), y('shinL'), y('footL')); assert.ok(y('thighL')[0] - low <= joint(w, 'hips')[1] + 0.06 && low > -0.02 && low < 0.16, `${w} ${ph} ${low}`); } const p = pacing(g, y('thighL')[0]); assert.ok(p > 3 && p < 11); }
});
