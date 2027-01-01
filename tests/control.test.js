import test from 'node:test';
import assert from 'node:assert/strict';
import { CONTROL, GROUPS, SRC } from '../js/lab/control-data.js';
import { REAL } from '../js/lab/control-real.js';
import { Sim, isOut } from '../js/lab/relay.js';
import { chart, ladder, nema, plc, plcTable, powerMap } from '../js/lab/ladder.js';
import { SCENES, about } from '../js/visuals/real-all.js';
import { FAULTS, act, plant } from '../js/lab/faults.js';

const sim = id => { return new Sim([...CONTROL, ...REAL].find(x => x.id === id)).begin(); };
const on = (s, ...l) => l.forEach(n => assert.ok(s.out[n], `${s.id}: ${n} يجب أن يعمل`)), off = (s, ...l) => l.forEach(n => assert.ok(!s.out[n], `${s.id}: ${n} يجب أن يقف`));
test('كل مشروع كامل، ويُرسم بالأسلوبين، وله مشهد', () => {
  assert.equal(new Set(CONTROL.map(x => x.id)).size, CONTROL.length); for (const [, u] of SRC) assert.match(u, /^https:/);
  for (const x of CONTROL) {
    const s = sim(x.id), used = [...s.main, ...s.rungs.flatMap(r => r.path)].flat(2).map(k => k.n);
    assert.ok(GROUPS[x.g] && x.how.length > 2 && x.test.length > 1 && x.fix.length > 1 && x.use, x.id);
    for (const n of used) { if (isOut(n)) assert.ok(s.outs.includes(n), `${x.id}: تماس بلا ملف ${n}`); else if (n[0] !== 'F') assert.ok(x.names[n], `${x.id}: بلا اسم ${n}`); }
    for (const n of s.outs) if (n[0] === 'T') assert.ok(x.timers[n], x.id + n);
    for (const l of x.loads) for (const k of l[0].split('/')) assert.ok(s.outs.includes(k), x.id + k);
    for (const f of [ladder, nema, plc, powerMap, chart, x => JSON.stringify(plcTable(x))]) assert.ok(!/NaN|undefined/.test(f(s)), `${x.id} ${f.name}`);
    const m = SCENES['k-' + x.id](); m.tick(0.03); m.tick(1); for (const [n, p] of m.labels({})) { assert.ok(p.every(Number.isFinite)); assert.ok(about('k-' + x.id, n), `${x.id} ${n}`); } assert.ok(m.say({}).length > 20);
  }
});
test('لا يعمل اتجاهان متضادان معًا أبدًا، مهما ضُغط', () => {
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const x of CONTROL) { const pair = x.loads.map(l => l[0].split('/')).filter(k => k[1]); if (['lock', 'wait', 'swap'].includes(x.id)) pair.push(['K1', 'K2']); if (x.pair) pair.push(x.pair); if (!pair.length) continue;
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
  s = sim('stardelta'); s.press('S1'); on(s, 'K1', 'K2'); off(s, 'K3'); s.run(5.2); on(s, 'K1', 'K3'); off(s, 'K2');
  s = sim('revstop'); s.press('S1'); s.press('S2'); on(s, 'K1'); s.press('S0'); s.press('S2'); on(s, 'K2');
  s = sim('revnow'); s.press('S1'); s.press('S2'); on(s, 'K2'); off(s, 'K1');
  s = sim('jog'); s.dev.S2 = true; s.run(0.2); on(s, 'K1'); s.dev.S2 = false; s.run(0.1); off(s, 'K1'); s.press('S1'); on(s, 'K1'); s.press('S0'); off(s, 'K1');
  s = sim('places'); s.press('S22'); on(s, 'K1'); s.press('S31'); off(s, 'K1');
  s = sim('dahl'); s.press('S1'); on(s, 'K1'); s.press('S2'); on(s, 'K2', 'K3'); off(s, 'K1'); s.press('S1'); on(s, 'K1'); off(s, 'K2', 'K3');
  s = sim('brake'); s.press('S1'); s.run(4); s.press('S0'); on(s, 'K2'); s.run(3); off(s, 'K2'); assert.ok(s.w.v < 0.01);
  s = sim('chain'); s.press('S1'); on(s, 'K1'); s.run(5.2); on(s, 'K2'); off(s, 'K1'); s.run(5); on(s, 'K3'); off(s, 'K2'); s.run(5.2); off(s, 'K1', 'K2', 'K3');
  s = sim('backstop'); s.press('S2'); off(s, 'K2'); s.press('S1'); s.press('S2'); s.press('S3'); on(s, 'K1', 'K2'); s.press('S4'); s.press('S3'); off(s, 'K1', 'K2');
  s = sim('lift'); s.press('S2'); s.run(5); assert.ok(Math.abs(s.w.p - 0.5) < 0.02); off(s, 'K1', 'K2'); s.press('S3'); s.run(5); assert.ok(s.w.p > 0.99); s.press('S2'); on(s, 'K2'); s.run(5); assert.ok(Math.abs(s.w.p - 0.5) < 0.02); s.press('S1'); s.run(1); s.dev.Q4 = false; s.run(0.1); off(s, 'K2');
  s = sim('crane'); s.dev.S1 = s.dev.S3 = true; s.run(1); on(s, 'K1', 'K3'); s.run(6); off(s, 'K1', 'K3'); s.dev.S1 = false; s.dev.B1 = true; s.dev.S2 = true; s.run(0.1); on(s, 'K2');
  s = sim('sort'); s.press('S1'); let y = 0; for (let i = 0; i < 1100; i++) { const p = s.out.Y1; s.step(0.02); if (s.out.Y1 && !p) y++; } assert.ok(y >= 2 && s.w.i >= 5, `دفع ${y} ومر ${s.w.i}`);
  s = sim('count'); s.press('S1'); s.run(14); off(s, 'K1'); on(s, 'H2'); assert.equal(s.cnt.C1, 10); s.press('S2'); assert.equal(s.cnt.C1, 0); s.press('S1'); on(s, 'K1');
  s = sim('parking'); for (let i = 0; i < 4; i++) { s.press('S1'); s.run(8); assert.equal(s.cnt.C1, i + 1); assert.ok(s.w.p < 0.01); } s.press('S1'); off(s, 'K1'); on(s, 'H3'); s.w.out = 1; s.run(1.2); assert.equal(s.cnt.C1, 3); s.press('S1'); on(s, 'K1');
  s = sim('garden'); s.press('S1'); for (const n of ['Y1', 'Y2', 'Y3', 'Y4']) { on(s, n, 'K1'); assert.equal(['Y1', 'Y2', 'Y3', 'Y4'].filter(q => s.out[q]).length, 1); s.run(4); } off(s, 'K1', 'Y4');
  s = sim('stairs'); s.press('S2'); on(s, 'K1'); s.run(7); on(s, 'K1'); let b = 0; for (let i = 0; i < 230; i++) { const p = s.out.K1; s.step(0.02); if (!!p !== !!s.out.K1) b++; } assert.ok(b >= 5, 'يومض'); s.run(2); off(s, 'K1');
  s = sim('ats'); on(s, 'K1'); s.dev.P1 = false; s.run(1); off(s, 'K1', 'K3'); s.dev.P1 = true; s.run(0.1); on(s, 'K1'); s.dev.P1 = false; s.run(5); on(s, 'K2', 'K3'); s.dev.P1 = true; s.run(4); on(s, 'K2'); s.run(1.3); on(s, 'K1', 'K3'); s.run(5); off(s, 'K3', 'K2');
  s = sim('fire'); s.w.use = 1; s.run(3); on(s, 'K1'); off(s, 'K2'); s.w.use = 0; s.run(5); on(s, 'K1'); s.press('S0'); off(s, 'K1'); s.dev.P1 = false; s.w.use = 1; s.run(8); on(s, 'K2'); off(s, 'K1');
  s = sim('washer'); s.press('S1'); on(s, 'Y1'); s.run(3); on(s, 'K1'); s.run(2.4); on(s, 'K2'); s.run(9); on(s, 'Y2'); s.run(3); on(s, 'K3'); s.run(6); off(s, 'K3', 'K4', 'Y2');
  s = sim('cold'); on(s, 'K1', 'K2'); s.run(16.5); on(s, 'K3'); off(s, 'K1', 'K2'); s.run(5.2); off(s, 'K3');
  s = sim('drill'); s.press('S1'); on(s, 'Y1'); off(s, 'K1'); s.run(1); on(s, 'K1', 'K3'); s.run(3); off(s, 'K1'); s.run(0.8); on(s, 'K2', 'K3'); s.run(3); off(s, 'K2', 'K3', 'K4', 'Y1'); assert.ok(s.w.p > 0.99);
});

test('مشاريع التزييت والاحتياطي ومهلة الراحة', () => {
  let s = sim('prelube'); s.press('S1'); on(s, 'K1'); off(s, 'K2'); s.run(4); on(s, 'K2'); s.press('S0'); off(s, 'K1', 'K2');
  s = sim('standby'); s.press('S1'); on(s, 'K1'); off(s, 'K2'); s.dev.F3 = true; s.run(0.1); on(s, 'K2', 'H4'); off(s, 'K1');
  s = sim('rest'); s.press('S1'); on(s, 'K1'); s.press('S0'); s.press('S1'); off(s, 'K1'); on(s, 'H2'); s.run(5.2); on(s, 'K1');
});

test('المشاريع الواقعية تفعل ما يقوله شرحها', () => {
  for (const x of REAL) assert.ok(x.real?.length > 60, x.id);
  let s = sim('gasfan'); on(s, 'Y1'); s.w.leak = 1; s.run(3); on(s, 'K1', 'K2', 'K3'); off(s, 'Y1'); s.press('S1'); off(s, 'K2'); on(s, 'H3'); s.w.leak = 0; s.run(4); on(s, 'K3'); s.press('S2'); on(s, 'Y1'); s.run(6); off(s, 'K1');
  s = sim('slidedoor'); s.dev.B1 = true; s.run(2.5); assert.ok(s.w.p > 0.99); s.dev.B1 = false; s.run(3.5); on(s, 'K2'); s.dev.B2 = true; s.run(0.1); on(s, 'K1'); off(s, 'K2');
  s = sim('escalator'); s.press('S1'); on(s, 'K1'); s.dev.B1 = true; s.run(0.2); on(s, 'K2'); s.dev.B1 = false; s.run(6.2); on(s, 'K1'); s.dev.Q1 = false; s.run(0.1); off(s, 'K1', 'K2', 'Y1'); on(s, 'H3');
  s = sim('cofan'); s.w.cars = 1; s.run(12); on(s, 'K1', 'K2'); off(s, 'K4'); s = sim('cofan'); s.w.cars = 1; s.dev.F4 = true; s.run(20); on(s, 'K1', 'K4', 'H3'); off(s, 'K2');
  s = sim('fountain'); s.press('S1'); on(s, 'K1'); off(s, 'K2'); s.run(7); on(s, 'K1', 'K2', 'K3'); s.dev.B1 = true; s.run(0.1); off(s, 'K3'); s.run(5); off(s, 'K1', 'K2'); s.run(2); on(s, 'K1');
  s = sim('wells'); const first = []; for (let i = 0; i < 4500; i++) { s.step(0.02); const k = ['K1', 'K2', 'K3'].find(n => s.out[n]); if (k && first.at(-1) !== k) first.push(k); } assert.deepEqual(first.slice(0, 4), ['K1', 'K2', 'K3', 'K1']); s.w.rain = 1; let all = 0; for (let i = 0; i < 1500; i++) { s.step(0.02); if (s.out.K1 && s.out.K2 && s.out.K3) all++; } assert.ok(all > 50, 'الثلاث معًا');
  s = sim('dryrun'); s.run(5); on(s, 'K1'); s.w.dry = 1; s.run(50); off(s, 'K1'); on(s, 'H2'); s.w.dry = 0; s.run(8); off(s, 'K1'); s.press('S1'); on(s, 'K1');
  s = sim('backwash'); on(s, 'Y1', 'Y2'); s.press('S1'); on(s, 'Y3', 'Y4'); off(s, 'Y1', 'Y2'); s.run(5.2); on(s, 'Y1', 'Y5'); off(s, 'Y3', 'Y4', 'Y2'); s.run(3.2); on(s, 'Y1', 'Y2'); off(s, 'Y5');
  s = sim('compactor'); s.press('S1'); s.run(6); off(s, 'K1', 'K2', 'K4'); s.w.jam = 1; s.press('S1'); s.run(12); on(s, 'H3'); off(s, 'K1', 'K2'); s.press('S1'); off(s, 'K1'); s.w.jam = 0; s.press('S2'); s.press('S1'); on(s, 'K1');
  s = sim('bagging'); s.press('S1'); on(s, 'Y1', 'K1'); s.run(3.5); on(s, 'K2'); off(s, 'K1'); s.run(12); assert.ok(s.w.n >= 1);
  s = sim('sealer'); s.press('S1'); off(s, 'K4'); s.run(6); s.press('S1'); on(s, 'Y1'); s.run(2.2); on(s, 'Y1', 'Y2'); s.run(1.6); off(s, 'Y1', 'Y2');
  s = sim('colors'); s.press('S1'); s.run(21); assert.ok(s.w.n.every(n => n > 0) && s.w.n[0] >= 2, s.w.n + '');
  s = sim('pickplace'); s.press('S1'); s.run(16); assert.ok(s.w.n >= 2); s.press('S0'); s.press('S1'); s.run(12); assert.ok(s.w.n >= 3, 'يكمل بعد الإيقاف');
  s = sim('oven'); s.press('S1'); on(s, 'K1'); off(s, 'K2', 'K3'); s.run(9); on(s, 'K1', 'K2', 'K3'); s.press('S0'); off(s, 'K1', 'K2', 'K3'); on(s, 'K4', 'Y1'); s.run(7); off(s, 'K4', 'Y1');
  s = sim('dipline'); s.press('S1'); let dips = 0; for (let i = 0; i < 1200; i++) { const p = s.dev.Q2; s.step(0.02); if (s.dev.Q2 && !p) dips++; } assert.equal(dips, 3); off(s, 'K5', 'K3', 'K4');
  s = sim('gensets'); s.dev.P1 = true; s.run(3); on(s, 'K6'); off(s, 'K7'); s.w.heavy = 1; s.run(6); on(s, 'K6', 'K7'); s.w.heavy = 0; s.run(7); on(s, 'K6'); off(s, 'K7'); s.dev.P1 = false; s.run(3); s.dev.P1 = true; s.run(3); on(s, 'K7'); off(s, 'K6'); s.dev.F4 = true; s.run(3); on(s, 'K6'); off(s, 'K7');
  s = sim('shedding'); on(s, 'K1', 'K2', 'K3'); s.w.gen = 1; s.run(3); off(s, 'K3'); on(s, 'K2'); s.w.big = 1; s.run(6); off(s, 'K2', 'K3'); on(s, 'K1'); s.w.gen = s.w.big = 0; s.run(6); on(s, 'K2'); off(s, 'K3'); s.run(6); on(s, 'K3');
  s = sim('pfcbank'); s.w.m1 = s.w.m2 = 1; assert.ok(s.run(0.1).w.pf < 0.75); s.run(6); on(s, 'K1', 'K2'); off(s, 'K3'); assert.ok(s.w.pf > 0.95); s.w.m1 = s.w.m2 = 0; s.run(6); off(s, 'K1', 'K2');
  s = sim('slipring'); s.press('S1'); on(s, 'K1'); off(s, 'K2'); s.run(9.5); on(s, 'K2', 'K3', 'K4');
  s = sim('crossing'); off(s, 'K1', 'K2', 'K3'); s.w.train = 1; s.run(1); on(s, 'K3', 'K4'); off(s, 'K2'); s.run(5); assert.ok(s.w.p < 0.01); on(s, 'H3'); assert.ok(s.w.x < 0.6, 'ينزل قبل وصول القطار'); s.run(9); assert.ok(s.w.p > 0.99);
  s = sim('walk'); on(s, 'H2', 'H5'); s.press('S1'); for (let i = 0; i < 1000; i++) { s.step(0.02); assert.ok(!(s.out.H6 && (s.out.H2 || s.out.H3)), 'أخضران معًا'); assert.equal(['H1', 'H2', 'H3'].filter(n => s.out[n]).length, 1); } on(s, 'H2'); off(s, 'K4');
  s = sim('carwash'); s.press('S1'); s.run(2); on(s, 'Y1'); s.run(3); on(s, 'K2'); s.run(8); on(s, 'K3'); off(s, 'K1'); s.run(7); off(s, 'K4'); on(s, 'H2'); assert.equal(s.w.n, 1);
});

test('كل عطل في «اكتشف العطل» يسبب شكواه فعلًا، ويُعرف بالقياس', () => {
  for (const f of FAULTS) {
    assert.ok(f.ok.length > 40 && f.root.length > 40 && f.why && f.do, f.say); const x = CONTROL.find(x => x.id === f.p), good = act(new Sim(x).begin(), f.run), s = new Sim(x), bad = plant(s, f); assert.ok(bad, f.say); s.reset(); act(s.begin(), f.run);
    assert.notEqual(!!good.out[f.dif], !!s.out[f.dif], f.say); s.blind = true; s.probe = []; ladder(s);
    assert.ok(s.probe.some(p => p[0] === bad), f.say); if (bad.n && !f.hold) assert.notEqual(s.closed(bad), s.see(bad), f.say + ': وضعه الخطأ ظاهر');
    // يصله الجهد ولا يخرج، والزر مرفوع أو وهو مضغوط
    const seen = () => { s.probe = []; ladder(s); const p = s.probe.find(p => p[0] === bad); return p[1] && (!bad.n || (f.v ? p[2] : !p[2])); }, last = f.run.filter(a => /^S\d+$/.test(a)).at(-1); let ok = seen(); if (last) { s.dev[last] = true; s.run(0.1); ok ||= seen(); } assert.ok(ok, f.say + ': يظهر بالقياس');
  }
});

test('كل جهاز وقطعة ورمز ومجسم يذكر وظيفته واستخدامه', async () => {
  const { readFileSync } = await import('node:fs'), get = f => JSON.parse(readFileSync(new URL('../content/' + f, import.meta.url))).items;
  for (const f of ['library/devices.json', 'library/parts.json', 'models3d.json']) for (const x of get(f)) assert.ok(x.job?.length > 10 && x.use?.length > 15, f + ' ' + (x.name || x.title));
  for (const x of get('library/symbols.json')) assert.ok(x.use?.length > 10, x.name);
});
