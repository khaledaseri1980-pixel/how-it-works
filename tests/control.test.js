import test from 'node:test';
import assert from 'node:assert/strict';
import { CONTROL, GROUPS, SRC } from '../js/lab/control-data.js';
import { Sim, isOut } from '../js/lab/relay.js';
import { chart, ladder, nema, powerMap } from '../js/lab/ladder.js';
import { SCENES, about } from '../js/visuals/real-all.js';

const sim = id => { const s = new Sim(CONTROL.find(x => x.id === id)); for (const k in s.def.start || {}) s.dev[k] = !!s.def.start[k]; s.step(0.02); return s; };
const on = (s, ...l) => l.forEach(n => assert.ok(s.out[n], `${s.id}: ${n} يجب أن يعمل`)), off = (s, ...l) => l.forEach(n => assert.ok(!s.out[n], `${s.id}: ${n} يجب أن يقف`));
test('كل مشروع كامل، ويُرسم بالأسلوبين، وله مشهد', () => {
  assert.equal(new Set(CONTROL.map(x => x.id)).size, CONTROL.length); for (const [, u] of SRC) assert.match(u, /^https:/);
  for (const x of CONTROL) {
    const s = sim(x.id), used = [...s.main, ...s.rungs.flatMap(r => r.path)].flat(2).map(k => k.n);
    assert.ok(GROUPS[x.g] && x.how.length > 2 && x.test.length > 1 && x.fix.length > 1 && x.use, x.id);
    for (const n of used) { if (isOut(n)) assert.ok(s.outs.includes(n), `${x.id}: تماس بلا ملف ${n}`); else if (n[0] !== 'F') assert.ok(x.names[n], `${x.id}: بلا اسم ${n}`); }
    for (const n of s.outs) if (n[0] === 'T') assert.ok(x.timers[n], x.id + n);
    for (const l of x.loads) for (const k of l[0].split('/')) assert.ok(s.outs.includes(k), x.id + k);
    for (const f of [ladder, nema, powerMap, chart]) assert.ok(!/NaN|undefined/.test(f(s)), `${x.id} ${f.name}`);
    const m = SCENES['k-' + x.id](); m.tick(0.03); m.tick(1); for (const [n, p] of m.labels({})) { assert.ok(p.every(Number.isFinite)); assert.ok(about('k-' + x.id, n), `${x.id} ${n}`); } assert.ok(m.say({}).length > 20);
  }
});
test('لا يعمل اتجاهان متضادان معًا أبدًا، مهما ضُغط', () => {
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const x of CONTROL) { const pair = x.loads.map(l => l[0].split('/')).filter(k => k[1]); if (['lock', 'wait', 'swap'].includes(x.id)) pair.push(['K1', 'K2']); if (!pair.length) continue;
    const s = sim(x.id), b = Object.keys(x.names).filter(n => !(x.auto || []).includes(n)); for (let i = 0; i < 1500; i++) { const n = b[Math.floor(rnd() * b.length)]; s.dev[n] = !s.dev[n]; s.step(0.02); s.step(rnd() * 0.3); for (const [p, q] of pair) assert.ok(!(s.out[p] && s.out[q]), x.id); } }
});
test('المشاريع تفعل ما يقوله شرحها', () => {
  let s = sim('after'); s.press('S2'); off(s, 'K2'); s.press('S1'); s.press('S2'); on(s, 'K1', 'K2'); s.dev.F3 = true; s.run(0.1); off(s, 'K1', 'K2'); on(s, 'H4');
  s = sim('later'); s.press('S1'); s.run(4); off(s, 'K2'); s.run(1.5); on(s, 'K1', 'K2'); s.press('S0'); off(s, 'K1', 'K2');
  s = sim('belts'); s.press('S1'); on(s, 'K1'); off(s, 'K2'); s.run(9); on(s, 'K1', 'K2', 'K3'); s.press('S0'); off(s, 'K3'); on(s, 'K1', 'K2'); s.run(5); off(s, 'K2'); on(s, 'K1'); s.run(5); off(s, 'K1'); assert.equal(s.w.u.length, 0, 'السيور خالية');
  s = sim('cool'); s.press('S1'); on(s, 'K1', 'K2'); s.press('S0'); off(s, 'K1'); on(s, 'K2'); s.run(7); off(s, 'K2');
  s = sim('lock'); s.press('S1'); s.press('S2'); on(s, 'K1'); off(s, 'K2'); s.press('S3'); s.press('S2'); on(s, 'K2'); s.press('S1'); off(s, 'K1');
  s = sim('wait'); s.press('S1'); s.press('S3'); s.press('S2'); off(s, 'K2'); s.run(5); s.press('S2'); on(s, 'K2');
  s = sim('swap'); s.press('S1'); on(s, 'K1'); s.run(5); on(s, 'K2'); s.run(5.2); on(s, 'K1');
  s = sim('gate'); s.press('S1'); s.run(6); off(s, 'K1'); assert.ok(s.w.p > 0.99); s.press('S2'); on(s, 'K2'); s.run(6); off(s, 'K2');
  s = sim('table'); s.press('S1'); s.run(5); on(s, 'K2'); s.run(4); on(s, 'K1'); s.press('S0'); s.run(1); off(s, 'K1', 'K2');
  s = sim('pause'); s.press('S1'); s.run(4.5); off(s, 'K1', 'K2'); s.run(3); on(s, 'K2');
  s = sim('tank'); s.run(7); on(s, 'K1'); s.dev.L3 = false; s.run(0.1); off(s, 'K1'); on(s, 'H2');
  s = sim('sump'); s.w.rain = 1; s.run(5); on(s, 'K1'); s.dev.F3 = true; s.run(4); on(s, 'K2'); off(s, 'K1');
  s = sim('bottle'); s.press('S1'); s.run(1); on(s, 'Y1'); off(s, 'K1'); s.run(2.6); on(s, 'K1'); off(s, 'Y1');
  s = sim('jam'); s.press('S1'); s.run(8); on(s, 'K1'); s.w.jam = 1; s.run(8); on(s, 'K2'); off(s, 'K1'); s.press('S2'); on(s, 'K2'); s.w.jam = 0; s.run(0.1); s.press('S2'); off(s, 'K2'); s.press('S1'); on(s, 'K1');
  s = sim('pulse'); s.press('S1'); s.run(5); on(s, 'K1'); s.run(1.5); off(s, 'K1');
  s = sim('signal'); for (let i = 0; i < 1500; i++) { s.step(0.02); assert.ok(['H1', 'H2', 'H3'].filter(n => s.out[n]).length <= 1); }
  s = sim('garage'); s.press('S1'); s.run(10.5); on(s, 'K2'); s.dev.B1 = true; s.run(0.1); on(s, 'K1'); off(s, 'K2'); s.run(12); assert.ok(s.w.p > 0.99);
  s = sim('mixer'); s.press('S1'); on(s, 'Y1'); s.run(5); on(s, 'K3'); off(s, 'Y1'); s.run(5); on(s, 'Y2'); off(s, 'K3'); s.run(5); off(s, 'K1', 'Y1', 'Y2');
  s = sim('press'); s.dev.S1 = true; s.run(1); s.dev.S2 = true; s.run(0.2); off(s, 'K1'); s.dev.S1 = s.dev.S2 = false; s.run(0.1); s.dev.S1 = s.dev.S2 = true; s.run(0.2); on(s, 'K1'); s.dev.S2 = false; s.run(0.1); off(s, 'K1'); on(s, 'K2'); s.run(3); s.dev.S1 = false; s.dev.Q3 = false; s.run(1); s.dev.S1 = s.dev.S2 = true; s.run(0.2); off(s, 'K1');
});
