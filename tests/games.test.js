import { IF, TEACH } from '../js/games/teach.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DRAW, SHARE, balance, ceilVerdict, curtainVerdict, duskStep, duskVerdict, floatStep, smartPlugCheck, smartVerdict, tankVerdict, SHUT, shutRun, shutVerdict, REV, revPower, revRun, revVerdict, ALT, altRun, altVerdict, PROX, proxVerdict, SORT, sortState, sortVerdict, OVER, overPower, overState, overVerdict, TWO, twoCoil, twoVerdict, SEQ, seqCoil, seqVerdict, TIMED, timedState, timedVerdict, POWER, powerVerdict, LAMP, pilotVerdict, HOLD, holdVerdict, coilVerdict, ctlCbVerdict, faultRead, feedVerdict, FIT, fitVerdict, guardVerdict, linesVerdict, phoneVerdict, returnVerdict, lanVerdict, tvVerdict, chandVerdict, dimVerdict, earthed, supply, tubeVerdict, BILL, billSum, boilerVerdict, evVerdict, motionVerdict, solarRun, ampTxt, PARTS, fixRead, chainVerdict, cprRate, tripState, extLoad, extVerdict, fanVerdict, pullState, pullVerdict, bellVerdict, double, doubleVerdict, lampRow, lampVerdict, parallelVerdict, seriesVerdict, socket, stairVerdict } from '../js/games/rules.js';

const perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));

test('المقبس: كل توصيل خاطئ يحاكي عطله', () => {
  const k = (L, N, E) => socket({ L, N, E }).kind;
  assert.equal(k('L', 'N', 'E'), 'ok'); assert.equal(k('N', 'L', 'E'), 'warn'); assert.equal(k('E', 'N', 'L'), 'shock'); assert.equal(k('L', 'E', 'N'), 'trip');
  assert.equal(k('L', 'N', ''), 'warn'); assert.equal(k('L', '', 'E'), 'dead'); assert.equal(k('N', 'E', 'L'), 'shock'); assert.equal(k('E', 'L', 'N'), 'trip');
});
test('المفتاح واللمبة: الصحيح والقصر والمحايد', () => {
  const k = w => lampVerdict(w).kind;
  assert.equal(k([['P', 'S1'], ['S2', 'A'], ['B', 'Q']]), 'ok'); assert.equal(k([['P', 'S1'], ['S2', 'B'], ['A', 'Q']]), 'warn'); assert.equal(k([['P', 'A'], ['B', 'S1'], ['S2', 'Q']]), 'warn');
  assert.equal(k([['P', 'A'], ['B', 'Q']]), 'warn'); assert.equal(k([['P', 'Q']]), 'short'); assert.equal(k([['P', 'S1'], ['S2', 'Q']]), 'latent'); assert.equal(k([['P', 'A']]), 'dead');
});
test('الدرج: طرف ووسط', () => {
  const k = at => stairVerdict(at).kind, A = { a0: 'L', a1: 'T1', a2: 'T2' }, B = { b0: 'K', b1: 'T1', b2: 'T2' };
  assert.equal(k({ ...A, ...B }), 'ok'); assert.equal(k({ ...A, b0: 'K', b1: 'T2', b2: 'T1' }), 'ok'); assert.equal(k({ a0: 'T1', a1: 'L', a2: 'T2', ...B }), 'warn'); assert.equal(k({ ...A, b0: 'T1', b1: 'K', b2: 'T2' }), 'warn');
  const U = { b0: 'K', b1: 'U1', b2: 'U2' }, m = (...x) => Object.fromEntries(x.map((c, i) => ['m' + i, c]));
  assert.equal(k({ ...A, ...U, ...m('T1', 'T2', 'U1', 'U2') }), 'ok'); assert.equal(k({ ...A, ...U, ...m('U2', 'U1', 'T1', 'T2') }), 'ok'); assert.notEqual(k({ ...A, ...U, ...m('T1', 'U1', 'T2', 'U2') }), 'ok');
});
test('الجرس: الصحيح والأعطال', () => {
  const k = w => bellVerdict(w).kind;
  assert.equal(k([['P', 'S1'], ['S2', 'A'], ['B', 'Q']]), 'ok'); assert.equal(k([['P', 'S1'], ['S2', 'B'], ['A', 'Q']]), 'ok'); assert.equal(k([['P', 'A'], ['B', 'Q']]), 'stuck'); assert.equal(k([['P', 'S1'], ['S2', 'Q']]), 'latent'); assert.equal(k([['P', 'A'], ['B', 'S1'], ['S2', 'Q']]), 'warn');
});
test('المزدوج: كل زر للمبته', () => {
  const ok = { d0: 'L', d1: 'K', d2: 'M' }, bad = { d0: 'K', d1: 'L', d2: 'M' };
  assert.equal(doubleVerdict(ok).kind, 'ok'); assert.deepEqual(double(ok, true, false), { k: true, m: false }); assert.deepEqual(double(ok, false, true), { k: false, m: true });
  assert.equal(doubleVerdict(bad).kind, 'warn'); assert.deepEqual(double(bad, false, true), { k: false, m: false }); assert.deepEqual(double(bad, true, true), { k: true, m: true });
});
test('ثلاث لمبات: توازٍ وتوالٍ', () => {
  const par = [['A1', 'P'], ['A1', 'J'], ['B1', 'Q'], ['B1', 'O'], ['A2', 'J'], ['A2', 'I'], ['B2', 'O'], ['B2', 'H'], ['A3', 'I'], ['B3', 'H']], ser = [['A1', 'P'], ['B1', 'X'], ['A2', 'X'], ['B2', 'Y'], ['A3', 'Y'], ['B3', 'Q']];
  const swap = (w, a, b) => w.map(([t, c]) => [t === a ? b : t === b ? a : t, c]);
  assert.deepEqual(lampRow(par).k, [1, 1, 1]); assert.deepEqual(lampRow(par, 0).k, [0, 1, 1]); assert.deepEqual(lampRow(par, 2).k, [1, 1, 0]);
  assert.deepEqual(lampRow(ser).k, [0.11, 0.11, 0.11]); assert.deepEqual(lampRow(ser, 1).k, [0, 0, 0]);
  assert.equal(parallelVerdict(par).kind, 'ok'); assert.equal(seriesVerdict(ser).kind, 'ok'); assert.equal(parallelVerdict(swap(par, 'A3', 'B3')).kind, 'warn');
  assert.equal(parallelVerdict([['A1', 'P'], ['A1', 'Q'], ...par.slice(4)]).kind, 'latent');
  const by = [['A1', 'P'], ['B1', 'X'], ['A2', 'X'], ['B2', 'Q'], ['A3', 'Y'], ['B3', 'Y']]; assert.deepEqual(lampRow(by).k, [0.25, 0.25, 0]); assert.equal(seriesVerdict(by).kind, 'warn');
});
test('الحمام: مفتاح السحب والمروحة', () => {
  const ok = { p0: 'L', p1: 'K1', A: 'K2', B: 'N' }; assert.equal(pullVerdict(ok).kind, 'ok'); assert.equal(pullState(ok, true).lit, true); assert.equal(pullState(ok, false).lit, false);
  assert.equal(pullVerdict({ p1: 'L', p2: 'K1', A: 'K2', B: 'N' }).kind, 'dead'); assert.equal(pullVerdict({ ...ok, A: 'N', B: 'K2' }).kind, 'warn');
  assert.equal(fanVerdict({ f0: 'L', f1: 'F', f2: 'N' }).kind, 'ok'); assert.equal(fanVerdict({ f0: 'F', f1: 'L', f2: 'N' }).runs, true); assert.equal(fanVerdict({ f0: 'N', f1: 'F', f2: 'L' }).kind, 'warn');
});
test('مقابس متسلسلة', () => {
  const ok = Object.fromEntries([0, 1, 2].flatMap(i => ['L', 'E', 'N'].map(h => [`T${h}${i}`, h]))); assert.equal(chainVerdict(ok).kind, 'ok');
  const v = chainVerdict({ ...ok, TE1: 'L', TL1: 'E' }); assert.equal(v.kind, 'shock'); assert.equal(v.at, 1);
});
test('الإضاءة والمقابس الخاصة', () => {
  const k = v => v.kind; assert.equal(k(earthed({ L: 'K', E: 'E', N: 'N' })), 'ok'); assert.equal(k(earthed({ L: 'E', E: 'L', N: 'N' })), 'shock'); assert.equal(k(earthed({ L: 'N', E: 'E', N: 'K' })), 'warn'); assert.equal(k(earthed({ L: 'K', E: 'N', N: 'E' })), 'trip');
  const s = { l: 'K', n: 'N', p: 'RD', m: 'BK' }; assert.equal(k(supply(s, '')), 'ok'); assert.equal(k(supply({ ...s, p: 'BK', m: 'RD' }, '')), 'dead'); assert.equal(k(supply({ l: 'RD', n: 'BK', p: 'K', m: 'N' }, '')), 'bang'); assert.equal(k(supply({ ...s, e: 'K', l: 'E' }, '')), 'shock');
  assert.equal(k(tubeVerdict({ a0: 'K', a1: 'N', e: 'E' })), 'ok'); assert.equal(k(tubeVerdict({ a0: 'K', b0: 'N', e: 'E' })), 'dead');
  const c = { c0: 'K', c1: 'M', c2: 'N', c3: 'E' }; assert.equal(k(chandVerdict(c)), 'ok'); assert.equal(k(chandVerdict({ ...c, c0: 'M', c1: 'K' })), 'ok'); assert.equal(k(chandVerdict({ ...c, c1: 'E', c3: 'M' })), 'shock');
  const d = { q0: 'L', q1: 'K', J: 'N' }; assert.equal(k(dimVerdict(d)), 'ok'); assert.equal(k(dimVerdict({ q0: 'L', q2: 'K', J: 'N' })), 'dead'); assert.equal(k(dimVerdict({ q0: 'N', q1: 'L', J: 'K' })), 'bang');
});
test('مقابس الإشارة', () => {
  assert.equal(tvVerdict({ c: 'CO', s: 'BR' }).kind, 'ok'); assert.equal(tvVerdict({ c: 'BR', s: 'CO' }).kind, 'dead');
  const ok = { jo: 'PO', jg: 'PG', jb: 'PB', jw: 'PW' }; assert.equal(lanVerdict(ok).kind, 'ok'); assert.equal(lanVerdict({ ...ok, jo: 'PG', jg: 'PO' }).kind, 'warn'); assert.equal(lanVerdict({ ...ok, jo: 'PB', jb: 'PO' }).kind, 'dead');
});
test('كل سلك في الشرح له: ماذا لو أخطأت', () => {
  const K = { RD: 'R', BK: 'D' }; for (const [g, list] of Object.entries(TEACH)) for (const s of list) { assert.ok(s.about && s.end, g); for (const [id, to, , text] of s.wires) { assert.ok(text, g + id); assert.ok(IF[g][to] || IF[g][id] || IF[g][K[id] || id[0]], `${g} ${id}`); } }
});
test('الهاتف وكشف العطل ولوحة البيت', () => {
  const p = { rr: 'BU', gg: 'WB', kk: 'WO', yy: 'OR' }; assert.equal(phoneVerdict(p).kind, 'ok'); assert.equal(phoneVerdict({ ...p, rr: 'WB', gg: 'BU' }).kind, 'warn'); assert.equal(phoneVerdict({ ...p, gg: 'WO', kk: 'WB' }).kind, 'dead');
  const sign = f => ['mcb', 'com', 'l1', 'ab', 'nb'].map(s => faultRead(f, s)).join(); assert.equal(sign(null), sign('bulb')); assert.equal(new Set(['loose', 'sw', 'bulb', 'neutral'].map(sign)).size, 4);   // لكل عطل قراءات تميّزه
  assert.equal(fitVerdict(FIT).kind, 'ok'); assert.equal(fitVerdict([16, 10, 20, 32]).at, 0); assert.equal(fitVerdict([10, 16, 32, 20]).kind, 'bad');
  assert.equal(feedVerdict({ ML: 'L', MN: 'N', EB: 'E' }).kind, 'ok'); assert.equal(feedVerdict({ ML: 'N', MN: 'L', EB: 'E' }).kind, 'warn'); assert.equal(feedVerdict({ ML: 'L', MN: 'E', EB: 'N' }).kind, 'trip');
  assert.equal(guardVerdict({ RL: 'A', RN: 'B', NB: 'C' }).kind, 'ok'); assert.equal(guardVerdict({ RL: 'A', RN: 'B', EB2: 'C' }).kind, 'trip');
  assert.equal(linesVerdict({ Q0: 'C0', Q1: 'C1', Q2: 'C2', Q3: 'C3' }).kind, 'ok'); assert.equal(linesVerdict({ Q0: 'C3', Q1: 'C1', Q2: 'C2', Q3: 'C0' }).at, 0);
  assert.equal(returnVerdict({ NB2: 'N', EB3: 'E' }).kind, 'ok'); assert.equal(returnVerdict({ MX: 'N', EB3: 'E' }).kind, 'trip');
});
test('قاطع لوحة التحكم', () => {
  const k = (T1, T2, NT) => ctlCbVerdict({ T1, T2, NT }).kind; assert.equal(k('L', 'CT', 'N'), 'ok'); assert.equal(k('CT', 'L', 'N'), 'warn');
  assert.equal(k('L', 'N', 'CT'), 'trip'); assert.equal(k('N', 'L', 'CT'), 'trip'); assert.equal(k('CT', 'N', 'L'), 'bad'); assert.equal(k('N', 'CT', 'L'), 'bad');
});
test('ملف الكونتاكتور', () => {
  const k = at => coilVerdict(at).kind; assert.equal(k({ A1: 'C', A2: 'N' }), 'ok'); assert.equal(k({ A1: 'N', A2: 'C' }), 'warn'); assert.equal(k({ A1: 'C', X14: 'N' }), 'dead'); assert.equal(k({ T1: 'C', X14: 'N' }), 'dead');
});
test('الإيقاف والتشغيل: كل التوصيلات الممكنة', () => {
  const { door: D, cab: C } = HOLD, k = (d, c) => holdVerdict({ ...D, ...d }, { ...C, ...c }).kind, t = (d, c) => holdVerdict({ ...D, ...d }, { ...C, ...c }).title; assert.equal(k(), 'ok');
  assert.equal(t({ S12: 'W1', S11: 'W2' }), 'الإيقاف ليس الأقوى'); assert.equal(k({ P13: 'W3', P14: 'J2' }), 'ok'); assert.equal(t({ S12: 'W3', P14: 'W2' }), 'اشتغل وحده'); assert.equal(t({}, { A1: 'V2', X13: 'V3' }), 'اشتغل وحده'); assert.equal(t({}, { X14: 'V3', A1: 'G3' }), 'لا يستجيب للتشغيل');
  const perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])), H = Object.keys(D);
  const good = perm(Object.values(D)).map(p => Object.fromEntries(H.map((h, i) => [h, p[i]]))).filter(d => holdVerdict(d, C).kind === 'ok');
  for (const d of good) assert.equal(d.S11, 'W1', JSON.stringify(d));   // كل ما يُقبل يمر بالإيقاف أولًا
});
test('لمبات البيان: كل التوصيلات الممكنة', () => {
  const { cab: C, door: D } = LAMP, v = (c, d) => pilotVerdict({ ...C, ...c }, { ...D, ...d }); assert.equal(v().kind, 'ok');
  assert.equal(v({ A54: 'R5', A62: 'R4' }).title, 'اللمبتان معكوستان'); assert.equal(v({}, { GX1: 'D5', RX1: 'D4' }).title, 'اللمبتان معكوستان'); assert.equal(v({ A61: 'R5', A62: 'B1' }).kind, 'ok');
  const perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  for (const [ref, k] of [[C, 0], [D, 1]]) { const H = Object.keys(ref); for (const p of perm(Object.values(ref))) { const m = Object.fromEntries(H.map((h, i) => [h, p[i]])), q = k ? pilotVerdict(C, m) : pilotVerdict(m, D); assert.ok(['ok', 'warn', 'bad', 'dead', 'trip'].includes(q.kind) && (q.kind === 'ok' || q.text)); } }
});
test('محرك بكونتاكتور: كل التوصيلات الممكنة', () => {
  const { cab: C, box: B } = POWER, perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])), H = Object.keys(C), n = {};
  for (const p of perm(Object.values(C))) { const k = powerVerdict(Object.fromEntries(H.map((h, i) => [h, p[i]])), B).kind; n[k] = (n[k] || 0) + 1; } assert.deepEqual(n, { ok: 18, warn: 270, trip: 432 });
  assert.equal(powerVerdict(C, B).kind, 'ok'); assert.equal(powerVerdict(C, { U1: 'MU', V1: 'MW', W1: 'MV' }).title, 'يدور بالعكس'); assert.equal(powerVerdict(C, { U1: 'MV', V1: 'MW', W1: 'MU' }).kind, 'ok'); assert.equal(powerVerdict({ ...C, K1: 'U', K2: 'L1' }, B).title, 'الدخول من الأسفل'); assert.equal(powerVerdict({ ...C, K2: 'L2', K3: 'U' }, B).kind, 'trip');
});
test('الأوفرلود: القدرة خلاله، ونقطتاه', () => {
  const perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])), put = (o, p) => Object.fromEntries(Object.keys(o).map((h, i) => [h, p[i]])), P = OVER.pow, C = OVER.ctl;
  assert.equal(overPower(P).kind, 'ok'); assert.equal(overVerdict(C).kind, 'ok');
  assert.equal(overPower({ O2: 'MV', O4: 'MU', O6: 'MW' }).title, 'يدور بالعكس'); assert.equal(overPower({ O2: 'MV', O4: 'MW', O6: 'MU' }).title, 'الأطوار في غير أقطابها');
  for (const p of perm(Object.values(P))) assert.ok(overPower(put(P, p)).text || overPower(put(P, p)).kind === 'ok');
  for (const p of perm(Object.values(C))) { const c = put(C, p), a = overState(c, false), b = overState(c, true); assert.equal(overVerdict(c).kind === 'ok', a.run && !b.run && !a.lamp && b.lamp); }
});

test('التشغيل من مكانين: توصيلة صحيحة واحدة، وكل غيرها يُشرح خطؤه', () => {
  const perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  const all = perm(Object.values(TWO)).map(p => Object.fromEntries(Object.keys(TWO).map((h, i) => [h, p[i]])));
  assert.equal(twoVerdict(TWO).kind, 'ok');
  assert.equal(all.filter(c => twoVerdict(c).kind === 'ok').length, 2); // طرفا تلامس التشغيل يتبادلان
  for (const c of all) assert.ok(twoVerdict(c).kind === 'ok' || twoVerdict(c).text);
  assert.equal(twoCoil(TWO, { stop2: 1, start1: 1 }), false);
});

test('التتابع اليدوي: المحرك 2 لا يعمل إلا والأول يعمل', () => {
  const good = { ...SEQ.cab, ...SEQ.con, ...SEQ.door }; assert.equal(seqVerdict(good).kind, 'ok');
  // كل خطوة وحدها بكل ترتيباتها، والباقي صحيح
  for (const [part, n, good1] of [['cab', 24, 1], ['con', 6, 1], ['door', 24, 2]]) {
    const H = Object.keys(SEQ[part]), all = perm(Object.values(SEQ[part])).map(p => ({ ...good, ...Object.fromEntries(H.map((h, i) => [h, p[i]])) })); assert.equal(all.length, n);
    for (const c of all) { const v = seqVerdict(c); if (v.kind === 'ok') { assert.equal(seqCoil(c, { start: 1 }), false); assert.equal(seqCoil(c, { start: 1, k1: 1 }), true); assert.equal(seqCoil(c, { stop: 1, start: 1, k1: 1, k2: 1 }), false); } else assert.ok(v.text); }
    assert.equal(all.filter(c => seqVerdict(c).kind === 'ok').length, good1);   // تلامس التشغيل يعمل من أي طرفيه
  }
});

test('التتابع الآلي: المحرك 2 بعد العد فقط', () => {
  const H = ['H55', 'H56', 'H67', 'H68'], all = H.flatMap(a => H.filter(b => b !== a).map(b => ({ [a]: 'B3', [b]: 'C4' })));
  assert.equal(all.length, 12); assert.equal(timedVerdict(TIMED).kind, 'ok'); assert.equal(timedVerdict({ H55: 'B3', H56: 'C4' }).kind, 'bad');
  for (const c of all) { const v = timedVerdict(c), q = timedState(c); if (v.kind === 'ok') assert.ok(q.after && !q.before); else assert.ok(v.text); }
  assert.equal(all.filter(c => timedVerdict(c).kind === 'ok').length, 2);   // 67 و68 تلامس لا اتجاه له
});
test('الحساسان: المقبول وحده يغذي كل حساس ويوصل إشارته إلى ريليهه', () => {
  const H = Object.keys(PROX), all = perm(Object.values(PROX)).map(p => Object.fromEntries(H.map((h, i) => [h, p[i]])));
  assert.equal(all.length, 720); assert.equal(proxVerdict(PROX).kind, 'ok'); assert.equal(all.filter(c => proxVerdict(c).kind === 'ok').length, 4);   // طرفا +V واحد، وطرفا –V واحد
  for (const c of all) { const v = proxVerdict(c); if (v.kind !== 'ok') assert.ok(v.title && v.text); }
  assert.match(proxVerdict({ ...PROX, VN1: 'BK1', KA1: 'BU1' }).title, /قصر/); assert.match(proxVerdict({ ...PROX, VP1: 'BU1', VN1: 'BN1' }).title, /مقلوب/); assert.match(proxVerdict({ ...PROX, KA1: 'BK2', KA2: 'BK1' }).title, /متبادلان/);
});
test('الفرز: المعدن لمبته، والبلاستيك لمبته، ولا شيء والسير فارغ', () => {
  assert.deepEqual([[0, 0], [0, 1], [1, 1]].map(k => sortState(SORT, ...k)), [{ metal: false, plastic: false }, { metal: false, plastic: true }, { metal: true, plastic: false }]);
  const H = ['C11', 'C12', 'A11', 'A12', 'A14'], all = perm(['W1', 'W2', 'W3', 'W4', '']).map(p => Object.fromEntries(H.map((h, i) => [h, p[i]]).filter(q => q[1])));
  assert.equal(all.length, 120); assert.equal(all.filter(c => sortVerdict(c).kind === 'ok').length, 2);   // لمبة البلاستيك تصح أيضًا إن رُتّب الريليهان بالعكس
  assert.match(sortVerdict({ ...SORT, A14: 'W4', A12: 'W3' }).title, /متبادلتان/); assert.match(sortVerdict({ A11: 'W1', C11: 'W2', A14: 'W3', A12: 'W4' }).title, /فارغ/);
});
test('تناوب محركين: دور ثم دور، ولا يعملان معًا', () => {
  const good = Object.assign({}, ...Object.values(ALT)); assert.equal(altVerdict(good).kind, 'ok');
  const on = altRun(good, altRun(good, {}, { start: 1 })), two = altRun(good, altRun(good, on, { t1: 1 })); assert.deepEqual([on.k1, on.k2, two.k1, two.k2], [1, 0, 0, 1]); assert.deepEqual(altRun(good, altRun(good, two, { t2: 1 })), on);
  // كل خطوة بكل ترتيباتها، والباقي صحيح
  for (const [part, H, n, fine] of [['ka', ['R12', 'R11', 'R14', 'RA1'], 24, 1], ['one', ['S21', 'S22', 'P55', 'P56', 'P67', 'P68'], 360, 2], ['two', ['X13', 'X14', 'H55', 'H56', 'H67', 'H68'], 360, 4]]) {
    const ids = Object.values(ALT[part]), rest = Object.fromEntries(Object.entries(good).filter(([h]) => !(h in ALT[part]))), seen = new Set(), all = perm([...ids, ...Array(H.length - ids.length).fill('')]).map(p => Object.fromEntries(H.map((h, i) => [h, p[i]]))).filter(c => { const key = JSON.stringify(c); return !seen.has(key) && seen.add(key); });
    assert.equal(all.length, n); const ok = all.filter(c => { const v = altVerdict({ ...rest, ...c }); if (v.kind !== 'ok') assert.ok(v.title && v.text); return v.kind === 'ok'; }); assert.equal(ok.length, fine);   // ‏55 و56 تلامس لا اتجاه له
  }
});
test('عكس الاتجاه: تبديل طورين، وقفلان يمنعان جذب الاثنين', () => {
  const good = { ...REV.cab, ...REV.door }; assert.equal(revVerdict(good).kind, 'ok'); assert.equal(revPower(REV.pow).kind, 'ok');
  assert.equal(perm(['L1', 'L2', 'L3']).filter(p => revPower({ Q1: p[0], Q3: p[1], Q5: p[2] }).kind === 'ok').length, 3);
  const f = revRun(good, revRun(good, {}, { f: 1 })), r = revRun(good, revRun(good, f, { r: 1 })); assert.deepEqual([f, r], [{ k1: 1, k2: 0 }, { k1: 0, k2: 1 }]);
  for (const part of ['cab', 'door']) { const H = Object.keys(REV[part]), ok = perm(Object.values(REV[part])).map(p => Object.fromEntries(H.map((h, i) => [h, p[i]]))).filter(c => { const v = revVerdict({ ...good, ...c }); if (v.kind !== 'ok') assert.ok(v.title && v.text); return v.kind === 'ok'; }); assert.equal(ok.length, 4); }   // التلامس لا اتجاه له
});
test('نهاية المشوار: المفتاح يقطع اتجاهه ويبدأ الآخر', () => {
  const good = Object.assign({}, ...Object.values(SHUT)); assert.equal(shutVerdict(good).kind, 'ok');
  const f = shutRun(good, shutRun(good, {}, { f: 1 })), r = shutRun(good, shutRun(good, f, { e1: 1 })), f2 = shutRun(good, shutRun(good, r, { e2: 1 })); assert.deepEqual([f, r, f2], [{ k1: 1, k2: 0 }, { k1: 0, k2: 1 }, { k1: 1, k2: 0 }]);
  assert.deepEqual(shutRun(good, f, { r: 1 }), f);   // «خلف» والعربة تتقدم لا يفعل شيئًا: القفل الكهربائي
  for (const [part, n] of [['cab', 4], ['l1', 4], ['l2', 4]]) { const H = Object.keys(SHUT[part]), ok = perm(Object.values(SHUT[part])).map(p => Object.fromEntries(H.map((h, i) => [h, p[i]]))).filter(c => { const v = shutVerdict({ ...good, ...c }); if (v.kind !== 'ok') assert.ok(v.title && v.text); return v.kind === 'ok'; }); assert.equal(ok.length, n); }
});
test('التوصيلة: كل ترتيب للأسلاك في الفيش وفي كل مقبس، وحد الحمل', () => {
  for (const i of [-1, 0, 1, 2]) { const all = perm(['L', 'E', 'N']).map(p => extVerdict({ L: p[0], E: p[1], N: p[2] }, i)); assert.equal(all.length, 6); assert.equal(all.filter(v => v.kind === 'ok').length, 1); assert.deepEqual(['shock', 'trip', 'warn'].map(k => all.filter(v => v.kind === k).length), [2, 2, 1]); all.filter(v => v.kind !== 'ok').forEach(v => assert.match(v.text, /الخطأ في/)); }
  assert.equal(extLoad([10, 60, 50]).ok, true); assert.equal(extLoad([2000]).amps.toFixed(1), '8.7'); assert.equal(extLoad([2000]).ok, true); assert.equal(extLoad([2000, 2200]).ok, false);
});
test('القاطع يفصل: كل تركيبات الأجهزة الأربعة مع كل سبب', () => {
  for (let n = 0; n < 16; n++) { const on = [0, 1, 2, 3].map(i => n >> i & 1); assert.equal(tripState(on, null).kind, on[0] && on[1] ? 'over' : '');   // الغلاية والمدفأة معًا وحدهما فوق 16 أمبير
    for (const kind of ['short', 'leak']) for (const i of [0, 1, 2]) assert.equal(tripState(on, { kind, i }).kind, on[i] ? kind : '');   // لا حمل زائد يخلط السبب
  }
});
test('إيقاع الضغط على الصدر', () => {
  const at = bpm => cprRate([0, 1, 2, 3, 4, 5].map(i => i * 60000 / bpm)); for (const b of [100, 110, 120]) assert.equal(at(b).ok, true); for (const b of [95, 125]) { assert.equal(at(b).ok, false); assert.equal(at(b).near, true); } assert.equal(ampTxt(10 / 230), '0.04'); assert.equal(ampTxt(8.7), '8.7'); for (const b of [70, 88, 135, 200]) assert.equal(at(b).ok, false); assert.equal(at(110).rate, 110); assert.equal(cprRate([0, 500]).rate, 0);
});
test('أصلح الجهاز: كل عطل يظهر في قطعته وحدها، والتسرب يظهر في العزل وحده', () => {
  for (const f of [null, 'leak', ...PARTS]) { for (const p of PARTS) assert.equal(fixRead(f, p, 24) === Infinity, p === f); assert.equal(fixRead(f, 'all', 24), PARTS.includes(f) ? Infinity : 24); assert.equal(fixRead(f, 'earth', 24) === Infinity, f !== 'leak'); }
});
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
test('سخان الماء: توصيل واحد سليم، والأرضي الخاطئ لا يمر أبدًا', () => {
  let ok = 0; for (const s of perms(['L', 'N', 'E', 'K', 'NO'])) for (const t of perms(['K', 'NO', 'E'])) { const at = { iL: s[0], iN: s[1], e: s[2], oL: s[3], oN: s[4], tL: t[0], tN: t[1], tE: t[2] }, v = boilerVerdict(at); ok += v.kind === 'ok'; assert.ok(v.kind === 'ok' || (v.title && v.text)); if (s[2] !== 'E' || t[2] !== 'E') assert.ok(!['ok', 'warn'].includes(v.kind)); }
  assert.equal(ok, 1);
});
test('حساس الحركة: توصيل واحد سليم', () => { assert.deepEqual(perms(['L', 'N', 'K']).map(p => motionVerdict({ mL: p[0], mN: p[1], mO: p[2] }).kind).filter(k => k === 'ok').length, 1); assert.equal(motionVerdict({ mL: 'L', mN: 'K', mO: 'N' }).kind, 'bang'); });
test('شاحن السيارة والشمس والفاتورة', () => {
  assert.equal(evVerdict(40, 6, 'A6').kind, 'ok'); assert.equal(evVerdict(40, 10, 'A6').kind, 'ok'); for (const a of [16, 40, 63]) for (const m of [2.5, 6, 10]) for (const r of ['A6', 'AC', 'none']) assert.equal(evVerdict(a, m, r).kind === 'ok', a === 40 && m >= 6 && r === 'A6');
  const live = (on, s) => !solarRun(on, s).dead; assert.ok(live([1, 1, 1, 1, 0], 1)); assert.ok(!live([1, 1, 0, 0, 1], 1)); assert.ok(live([1, 1, 0, 0, 0], 0.2)); assert.ok(live([1, 1, 0, 1, 0], 0.2) || live([1, 1, 1, 0, 0], 0.2)); assert.ok(!live([1, 1, 1, 1, 0], 0.2));
  assert.equal(billSum(BILL.map(() => 0)).kwh, 780); const free = billSum([1, 1, 1, 1, 1, 1]); assert.equal(free.loss, 0); assert.ok(free.kwh > 450); assert.ok(billSum([2, 1, 1, 1, 1, 1]).kwh <= 450 && billSum([1, 2, 1, 1, 1, 1]).kwh <= 450);
});
test('المنزل الذكي: وحدة اللمبة والمقبس والستارة', () => {
  let ok = 0; for (const p of perms(['N', 'L', 'L2', 'SW', 'K'])) for (const q of perms(['L2', 'SW'])) { const at = { rN: p[0], r1: p[1], r2: p[2], rS: p[3], rO: p[4], sC: q[0], s1: q[1] }, v = smartVerdict(at); assert.ok(v.kind === 'ok' || (v.title && v.text)); if (v.kind === 'ok') { ok++; assert.ok(at.rN === 'N' && at.rO === 'K' && [at.r1, at.r2].includes('L')); } }
  assert.equal(ok, 8); assert.equal(smartVerdict({ rN: 'SW', r1: 'L', r2: 'N', rS: 'L2', rO: 'K' }).kind, 'bang'); assert.equal(smartVerdict({ rN: 'N', r1: 'L', r2: 'K', rS: 'SW', rO: 'L2' }).lit, true);
  assert.deepEqual([50, 3000, 150, 2100].map((x, i) => smartPlugCheck(x, i !== 1).ok), [true, false, false, false]); assert.equal(smartPlugCheck(2990).ok, true);
  let good = 0, rev = 0; for (const p of perms(['N', 'L', 'K', 'DN'])) for (const q of perms(['N', 'K', 'DN', 'E'])) { const at = { cN: p[0], cL: p[1], c1: p[2], c2: p[3], mN: q[0], mA: q[1], mB: q[2], mE: q[3] }, v = curtainVerdict(at); assert.ok(v.kind === 'ok' || (v.title && v.text)); if (v.kind === 'ok') { good++; rev += v.rev; assert.ok(at.cN === 'N' && at.cL === 'L' && at.mN === 'N' && at.mE === 'E'); } }
  assert.equal(good, 4); assert.equal(rev, 2);
});
test('الظلام والمروحة والعوامة', () => {
  assert.equal(perms(['L', 'N', 'K']).filter(p => duskVerdict({ mL: p[0], mN: p[1], mO: p[2] }).kind === 'ok').length, 1); assert.equal(duskStep(10, 20, false), true); assert.equal(duskStep(30, 20, true), true); assert.equal(duskStep(41, 20, true), false);
  let c = 0; for (const p of perms(['L', 'K'])) for (const q of perms(['K', 'N', 'E'])) c += ceilVerdict({ gL: p[0], gO: p[1], fL: q[0], fN: q[1], fE: q[2] }).kind === 'ok'; assert.equal(c, 1);
  const J = [['L', 'K', undefined], ['K', 'L', undefined], ['L', undefined, 'K'], ['K', undefined, 'L'], [undefined, 'L', 'K'], [undefined, 'K', 'L']].map(j => tankVerdict({ jC: j[0], jB: j[1], jN: j[2], pL: 'K', pN: 'N', pE: 'E' })); assert.deepEqual(J.map(v => v.over ? 'over' : v.kind), ['ok', 'ok', 'over', 'over', 'dead', 'dead']);
  assert.equal(floatStep(30, false), true); assert.equal(floatStep(60, true), true); assert.equal(floatStep(60, false), false); assert.equal(floatStep(90, true), false);
});
test('توزيع الأحمال في اللوحة', () => {
  const sum = [0, 0, 0, 0]; for (const [t, watts, to, why, no] of SHARE) { sum[to] += watts; assert.ok(t && why); for (const i of [0, 1, 2, 3]) if (i !== to) assert.ok(no(i)); } sum.forEach((x, i) => assert.ok(x / 230 <= DRAW[i] + 0.5)); assert.ok((2200 + 2000 + 2000) / 230 > 16 * 1.45);
  const best = balance([[3], [2], [1, 0]]).gap; assert.deepEqual(balance([[3], [2], [1, 0]]).load, [28, 18, 17]); for (let n = 0; n < 81; n++) { const P = [[], [], []]; [0, 1, 2, 3].forEach(i => P[Math.floor(n / 3 ** i) % 3].push(i)); assert.ok(balance(P).gap >= best); }
});
