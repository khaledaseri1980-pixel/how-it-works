// المرحلة 11 من دوائر التحكم: محركان يتناوبان التشغيل. ريليه يحفظ أمر التشغيل، ومؤقتان على وجهي الكونتاكتورين يسلّمان الدور. الأحكام في rules.js.
import { power, sheet } from './plan.js';
import { M, cord, group, rod, screw, slab, v3, words } from './scene.js';
import { ctl, guide, laid, RED } from './control.js';
import { board, doorPanel, neutrals, toStrip } from './sequence.js';
import { headTimer } from './timed.js';
import { ALT, altVerdict } from './rules.js';
import { tighten, wiring } from './levels.js';

const std = M.std, UP = v3(0, 1, 0), DN = v3(0, -1, 0), blue = () => std(0x2a62c8, { roughness: 0.4 });

/** المخطط: إيقاف، ثم تشغيل ومعه 11-14، ثم من العقدة 3: ملف KA، وK1 عبر 21-22، وK2 عبر مؤقت K1 وتثبيته ثم مؤقته هو. */
function plan(S, X) {
  const d = sheet(S, X, 17, 22), pw = power(S, X, 17, 22, 0.4, ['K1', 'K2']), a = -6, h = -3.2, p = -1.2, q = 2.9, r = 6.2;
  d.end('L', a, 10.8); d.wire('L', [a, 10.6], [a, 10.1]); d.contact('cb', a, 9.5, { act: 'cut', name: 'C6', t: ['1', '2'] });
  d.wire('1', [a, 8.9], [a, 6.6]); d.contact('s1', a, 6, { kind: 'nc', act: 'push', name: 'STOP', hue: '#ff8a8a', t: ['1', '2'] });
  d.wire('2', [a, 5.4], [a, 3.6]); d.wire('2', [a, 4.8], [h, 4.8], [h, 3.6]); d.dot('2', a, 4.8);
  d.contact('p1', a, 3, { act: 'push', name: 'START', hue: '#7fe0a0', t: ['3', '4'] }); d.contact('ka', h, 3, { name: 'KA', t: ['11', '14'] });
  d.wire('3', [a, 2.4], [a, -6]); d.wire('3', [h, 2.4], [h, 1.6], [a, 1.6]); d.dot('3', a, 1.6); d.wire('3', [a, 0.6], [r, 0.6], [r, -0.6]); d.dot('3', a, 0.6); d.wire('3', [p, 0.6], [p, -0.6]); d.dot('3', p, 0.6); d.wire('3', [q, 0.6], [q, -0.6]); d.dot('3', q, 0.6);
  d.contact('n2', p, -1.2, { kind: 'nc', name: 'K2', t: ['21', '22'] }); d.contact('t1', q, -1.2, { act: 'delay', name: 'K1', hue: '#ffc27a', t: ['67', '68'] }); d.contact('h2', r, -1.2, { name: 'K2', t: ['13', '14'] });
  d.wire('4', [p, -1.8], [p, -6]); d.wire('5', [q, -1.8], [q, -3.2]); d.wire('5', [r, -1.8], [r, -2.5], [q, -2.5]); d.dot('5', q, -2.5);
  d.contact('t2', q, -3.8, { kind: 'nc', act: 'delay', name: 'K2', hue: '#ffc27a', t: ['55', '56'] }); d.wire('6', [q, -4.4], [q, -6]);
  d.coil('ka', a, -6.6, 'KA'); d.coil('k1', p, -6.6, 'K1'); d.coil('k2', q, -6.6, 'K2');
  d.end('N', -7.6, -9.2); d.wire('N', [-7.4, -9.2], [q, -9.2], [q, -7.2]); [a, p].forEach(x => { d.wire('N', [x, -7.2], [x, -9.2]); d.dot('N', x, -9.2); });
  d.num('1', a - 0.7, 7.5); d.num('2', a - 0.7, 4.3); d.num('3', a - 0.7, -1.8); d.num('4', p - 0.7, -3.8); d.num('5', 5, -2); d.num('6', q + 0.8, -5.3);
  return { show({ s1, p1, ka, k1, k2, t1, t2 }) { const l1 = !s1, l3 = l1 && (p1 || ka), m1 = l3 && !k2, n5 = l3 && (t1 || k2), m2 = n5 && !t2; d.show({ L: 1, 1: 1, 2: l1, 3: l3, 4: m1, 5: n5, 6: m2 }, { cb: 1, s1: !s1, p1, ka, n2: !k2, t1, h2: k2, t2: !t2 }, { ka: l3, k1: k1 ?? m1, k2: m2 }); pw.show([k1 ?? m1, m2 && !k1]); } };
}

const nGame = (g, w) => {
  const S = w.S, PL = plan(S, 200); g.room = { live() {}, view() {} };
  const B = board(S), { C, cb, K, km, aux, mot } = B, RY = C.RY[1]; neutrals(S); S.remove(aux);
  const DP = doorPanel(S, C, [['التناوب', [28.6, 32.6]]]), heads = DP.sets[0], [M1, M2, M3] = [ctl(RED), ctl(), ctl()], [m4, m5, m6] = [ctl(), ctl(), ctl()], blk = []; DP.join(heads, 0, [M1, M2, M3]);
  // مؤقت على وجه كل كونتاكتور، ونقطة مساعدة جانبية 21-22 على يمين K2
  const TB = [headTimer(), headTimer()], on = K.map(p => v3(p[0], p[1], p[2] + 3.6)), away = on.map((p, i) => v3(p.x + (i ? 2.4 : 2), p.y - 1, 12)); TB.forEach(b => { S.add(b); b.set(5); });
  // الريليه KA بين الكونتاكتورين: التلامسات أعلاه والملف أسفله
  const KX = -1, scr = {}, kaLed = std(0x24402e, { emissive: 0x2fd36b, emissiveIntensity: 0 });
  S.add(slab(3.2, 6.3, 1.7, 0.1, std(0x30363d, { roughness: 0.55 }), [KX, RY, 0.3]), ...[1, -1].map(s => slab(3, 0.8, 0.05, 0.03, std(0xdfe3e6), [KX, RY + s * 1.62, 2], [], 0.01)), slab(2.4, 2.1, 1.6, 0.1, std(0x5d7fa8, { transparent: true, opacity: 0.85, roughness: 0.25 }), [KX, RY, 2]), rod(0.13, 0.1, kaLed, [KX + 0.85, RY + 0.7, 3.65]), words('KA', 1.4, [KX - 0.15, RY + 0.25, 3.64], '#ffffff', 130), words('230V', 1.3, [KX, RY - 0.55, 3.64], '#ffffff', 130));
  const port = {}; [['R12', '12', -1, 1], ['R11', '11', 0, 1], ['R14', '14', 1, 1], ['RA1', 'A1', -0.8, -1], ['RA2', 'A2', 0.8, -1]].forEach(([id, t, x, s]) => { const q = screw([KX + x, RY + s * 2.35, 2.05], 0.3, 0.12); scr[id] = q; port[id] = [KX + x, RY + s * 3.15, 1.2]; S.add(rod(0.38, 0.04, M.brass(), [KX + x, RY + s * 2.35, 2]), q, rod(0.24, 0.06, M.dark(), [KX + x, RY + s * 3.16, 1.2], 'y'), words(t, 0.95, [KX + x, RY + s * 1.62, 2.06], '#1d3a63', 110)); });
  const BX = 7.05; S.add(slab(1.1, 4.4, 2, 0.08, std(0xe9e6dc, { roughness: 0.45 }), [BX, RY, 0.75]), slab(0.7, 1.1, 0.05, 0.03, std(0xc62828), [BX, RY, 2.76], [], 0.01), words('K2', 0.9, [BX, RY + 0.8, 2.78], '#1d3a63', 120));
  [['S21', '21NC', 1], ['S22', '22NC', -1]].forEach(([id, t, s]) => { const q = screw([BX, RY + s * 1.75, 2.8], 0.28, 0.12); scr[id] = q; port[id] = [BX, RY + s * 2.2, 1.9]; S.add(rod(0.36, 0.04, M.brass(), [BX, RY + s * 1.75, 2.76]), q, rod(0.2, 0.06, M.dark(), [BX, RY + s * 2.21, 1.9], 'y'), words(t, 0.95, [BX, RY + s * 1.18, 2.78], '#b3261e', 140)); });
  const px = id => port[id][0], top = (id, y) => [[px(id), y, 1.9], [px(id), RY + 3.9, 1.9]], low = (id, y) => [[px(id), y, 1.9], [px(id), RY - 3.9, 1.9]], lay = (m, ...pts) => S.add(laid(pts, 0.13, m));
  /* الجاهز: 1 إلى الكنكتور، و2 و3 من الكنكتور في المجاري، ومحايد KA */
  const strip = (n, i) => { const q = toStrip(C, n, i); return [...q.way, ...C.down.via(i)]; };
  lay(M1, [-3, 2.8, 1.8], [-3.17, 1.9, 1.9], [-3.17, -1.3, 1.9], [-3.17, -1.3, 0.55], [14.7, -1.3, 0.55], [14.7, -1.3, 1.2], ...strip(0, 0));
  lay(M2, [1.4, -2.4, 1.9], [1.4, -13.75, 1.9], [1.4, -13.75, 1.2], [13.3, -13.75, 1.2], ...strip(4, 1)); lay(M3, [px('RA1'), -14.1, 1.2], [12.95, -14.1, 1.2], ...strip(5, 2));
  lay(blue(), [4, 3.8, 1.8], [4, 0.35, 1.9], [4, 0.35, 1.2], [12.7, 0.35, 1.2], [12.7, -12.45, 1.2], [px('RA2'), -12.45, 1.2], ...low('RA2', -12.45), port.RA2);
  /* أول كل سلك ثابت في المجاري، وآخره بيد اللاعب */
  lay(M3, [px('RA1') - 0.3, RY - 3.15, 1.2], [px('RA1') - 0.3, -10.8, 1.6], [-3.1, -10.8, 1.6], [-3.1, -2.75, 1.6], [-3.1, -2.75, 1.2]);
  lay(M3, [px('R14') + 0.3, RY + 3.15, 1.2], [px('R14') + 0.3, -1.7, 1.9], [px('R14') + 0.3, -1.7, 1.2], [BX, -1.7, 1.2]);
  lay(m4, [-7.2, -4.12, 2.3], [-7.2, -3.7, 2.1], [-8.4, -3.7, 2.1], [-8.4, -11.4, 1.9], [-8.4, -11.4, 1.2], [BX, -11.4, 1.2]);
  lay(M3, [5.45, -5.3, 3.3], [5.65, -4.2, 3], [5.65, -2.05, 2.1], [5.65, -2.05, 1.2], [-4, -2.05, 1.2]); lay(m5, [-3.5, -11.75, 1.2], [5.9, -11.75, 1.2]);
  const mk = (id, k, m, root, home, lead, free, tag, name) => { const c = cord(S, { root, home, hue: 'R', lead, free, r: 0.14 }); c.body.material = m; return Object.assign(c, { id, k, tag, name }); };
  const wA = [mk('W2', 'A2', M2, [1.4, -2.4, 1.9], [1.7, -0.9, 5], [-0.3, 0.6, 1], [0.2, -1, 0.1], '2', 'الأسود 2 القادم من الإيقاف'), mk('W3', 'A3', M3, [px('RA1'), -14.1, 1.2], [-3.4, -12.9, 5], [-0.3, 0.4, 1], [0, 1, 0.1], '3', 'الأسود 3 القادم من التشغيل'), mk('J3', 'AJ', M3, [-3.1, -2.75, 1.2], [-3.6, -0.9, 5], [0, 0.6, 1], [-0.2, -1, 0.1], '3', 'الكبري الأسود 3 من A1 في KA')];
  const wB = [mk('B3', 'B3', M3, [BX, -1.7, 1.2], [8.1, -1, 5], [0, 0.5, 1], [0, -1, 0.1], '3', 'الأسود 3 القادم من 14 في KA'), mk('C4', 'B4', m4, [BX, -11.4, 1.2], [8, -12.9, 5], [0, -0.4, 1], [0, 1, 0.1], '4', 'الأسود 4 القادم من ملف K1'), mk('D3', 'BT', M3, [-4, -2.05, 1.2], [-3, -1.3, 6], [0, 0.4, 1], [0, -1, 0.1], '3', 'الأسود 3 القادم من 13 في K2'), mk('D5', 'B5', m5, [-3.5, -11.75, 1.2], [-3, -12.8, 6], [0, -0.3, 1], [0, 1, 0.1], '5', 'الأسود 5 الذاهب إلى 14 في K2')];
  const wC = [mk('E3', 'C3', M3, [BX + 0.2, RY + 2.2, 1.9], [8.3, -2.6, 5.6], [0.2, 0.8, 0.8], [-0.4, -1, 0.1], '3', 'الكبري الأسود 3 من 21'), mk('E5', 'C5', m5, [5.9, -11.75, 1.2], [6.9, -12.8, 6], [0, -0.3, 1], [0, 1, 0.1], '5', 'الأسود 5 القادم من 68 في مؤقت K1'), mk('F5', 'CJ', m5, [5.15, -8.7, 3.3], [4, -12, 6.6], [0, -0.8, 0.6], [-0.3, 1, 0.1], '5', 'الكبري الأسود 5 من 14'), mk('G6', 'C6', m6, [2.8, -4.12, 2.3], [1.1, -4.7, 5.8], [-0.9, 0.35, 0.5], [0, -1, 0.1], '6', 'الأسود 6 من A1 في K2')];
  const hole = (id, tag, label, sx) => { const [x, y, z] = port[id], c = id[0] === 'R' ? KX : BX, dir = y > RY ? DN : UP; return { id, tag, label, dir, at: () => v3(x, y, z), mark: () => v3(c + (x - c) * sx, y - dir.y * 0.9, 1.6) }; };
  const hA = [hole('R12', '12', 'الطرف 12 في KA', 1.35), hole('R11', '11', 'المشترك 11 في KA', 1.35), hole('R14', '14', 'الطرف 14 في KA', 1.35), hole('RA1', 'A1', 'طرف الملف A1 في KA', 1)];
  const tim = (i, pre, who) => [['55', -1.3, 1], ['56', -1.3, -1], ['67', 1.3, 1], ['68', 1.3, -1]].map(([tag, x, y]) => ({ id: pre + tag, tag, label: `الطرف ${tag} في مؤقت ${who}`, dir: y > 0 ? DN : UP, at: () => v3(on[i].x + x, on[i].y + y * 1.25, on[i].z + 1.5), mark: () => v3(on[i].x + Math.sign(x) * 2.4, on[i].y + y * 0.85, on[i].z + 1.8) }));
  const pole = (tag, y) => ({ id: `X${tag}`, tag, label: `الطرف ${tag} في K2`, dir: y > 0 ? DN : UP, at: () => v3(K[1][0] + 1.32, RY + y * 1.6, 3.95), mark: () => v3(K[1][0] + 1.7, RY + y * 2.9, 4.6) });
  const hB = [hole('S21', '21', 'الطرف 21 في النقطة الجانبية', 1), hole('S22', '22', 'الطرف 22 في النقطة الجانبية', 1), ...tim(0, 'P', 'K1')], hC = [pole('13', 1), pole('14', -1), ...tim(1, 'H', 'K2')], h = (l, id) => l.find(q => q.id === id);
  guide(wA[0], hA[1], [[1.4, -2.4, 1.2], [px('R11'), -2.4, 1.2], ...top('R11', -2.4)], 0.3); guide(wA[1], hA[3], low('RA1', -14.1), 0.3); guide(wA[2], hA[2], [[px('R14'), -2.75, 1.2], ...top('R14', -2.75)], 0.3);
  const z = on[0].z + 1.5;
  guide(wB[0], h(hB, 'S21'), [[BX, -1.7, 1.9]], 0.3); guide(wB[1], h(hB, 'S22'), [[BX, -11.4, 1.9]], 0.3); guide(wB[2], h(hB, 'P67'), [[-4, -2.3, 3.4], [-4.7, -4, z]], 0.5); guide(wB[3], h(hB, 'P68'), [[-3.5, -11.75, 1.9], [-3.5, -10.6, 4.2], [-4.7, -9.8, z]], 0.5);
  guide(wC[0], h(hC, 'X13'), [[BX + 0.2, -3.6, 2.4], [6.2, -3.6, 3.6], [5.25, -3.9, 4.1]], 0.4); guide(wC[1], h(hC, 'X14'), [[5.9, -11.75, 1.9], [5.9, -10.2, 3.4], [5.4, -9.8, 3.9]], 0.4);
  guide(wC[2], h(hC, 'H55'), [[5, -9.5, 4], [4.6, -10.9, 4.6], [1.25, -10.9, 4.6], [1.25, -4.2, 4.8], [2.6, -3.9, z]], 0.5); guide(wC[3], h(hC, 'H56'), [[2.8, -3.4, 2.1], [1.85, -3.4, 2.1], [1.85, -9.9, 2.4], [1.85, -10.1, 4.4], [2.65, -9.9, z]], 0.5);
  g.why = { 'A2>R11': 'الكهرباء بعد الإيقاف تنتظر عند المشترك 11، موازية لضاغط التشغيل.', 'A3>RA1': 'ضغطة التشغيل توصل 3 إلى ملف KA فيجذب.', 'AJ>R14': 'حين يجذب KA يتصل 11 مع 14، فيبقى السلك 3 حيًا بعد أن تترك الزر. هذا هو التثبيت.',
    'B3>S21': '21-22 مغلق ما دام K2 مرتاحًا، فيعمل المحرك 1 أولًا.', 'B4>S22': 'من 22 إلى ملف K1. وحين يجذب K2 يفتح 21-22 فيتوقف K1، ولا يعمل المحركان معًا.', 'BT>P67': 'المؤقت على K1 يعدّ مدة المحرك 1. و67 ينتظر عنده السلك 3.', 'B5>P68': 'بعد العد يُغلق 67-68، فيخرج السلك 5 نحو K2.',
    'C3>X13': 'السلك 3 إلى 13 لتثبيت K2.', 'C5>X14': 'حين يجذب K2 يتوقف K1 ويفتح مؤقته 67-68. فيثبّت K2 نفسه عبر 13-14.', 'CJ>H55': 'السلك 5 يمر بتلامس مغلق في مؤقت K2 قبل أن يصل إلى ملفه.', 'C6>H56': 'من 56 إلى ملف K2. وبعد العد يفتح 55-56 فيسقط K2، ويرجع الدور إلى المحرك 1.' };
  const sA = ['R11', 'R14', 'RA1'].map(q => scr[q]), sB = [scr.S21, scr.S22, TB[0].scr['67'], TB[0].scr['68']], sC = [km[1].screws['13NO'], km[1].screws['14NO'], TB[1].scr['55'], TB[1].scr['56']], all = [...sA, ...sB, ...sC], FV = [-1, -13, 35, 53];
  let st = {}, k = [0, 0], spinT = null, v = [0, 0], run_ = 0;
  const lights = () => { const { b, s1, ka, t1, t2 } = st, live = b && ka && !s1, set = (m, q) => { m.emissiveIntensity = q ? 0.75 : 0; }; set(M1, b); set(M2, b && !s1); set(M3, live); set(m4, live && !k[1]); set(m5, live && (k[1] || t1)); set(m6, live && k[1] && !t2); kaLed.emissiveIntensity = live ? 1.3 : 0; TB[0].done(!!t1); TB[1].done(!!t2); };
  const pull = (a, f) => { const was = [...k]; k = a; lights(); g.hum(k[0] || k[1]); if (was[0] === k[0] && was[1] === k[1]) { f?.(); return; } w.anim(0.12, q => k.forEach((n, i) => { if (n !== was[i]) km[i].pull(n ? q : 1 - q); }), () => { g.sound('clack'); f?.(); }); };
  const spin = t => { const dt = Math.min(0.05, t - (spinT ?? t)); spinT = t; v = v.map((s, i) => s + ((k[i] ? 9 : 0) - s) * (1 - Math.exp(-dt * (k[i] ? 2.2 : 0.9)))); v.forEach((s, i) => { mot[i].spin.rotation.z -= s * dt; }); };
  const fix = (cs, hs, map, done, show) => cs.forEach(c => { c.show(show); c.at = done ? Object.keys(map).find(h => map[h] === c.id) : ''; if (done) { const h = hs.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); } else { c.tip.copy(c.home); c.dir.copy(c.free); } c.draw(1); });
  /** n: كم خطوة توصيل اكتملت (KA، ثم المحرك 1 ومؤقته، ثم المحرك 2 ومؤقته). mt: المؤقتان مركّبان. */
  const reset = (n, shut, mt = n > 0) => { w.lights(1); w.dimTo(0); w.tick = null; run_++; st = {}; k = [0, 0]; v = [0, 0]; km.forEach(q => q.pull(0)); fix(wA, hA, ALT.ka, n > 0, true); fix(wB, hB, ALT.one, n > 1, n > 0); fix(wC, hC, ALT.two, n > 2, n > 1); TB.forEach((b, i) => { b.visible = mt; b.position.copy(on[i]); }); all.forEach(s => s.turn(1)); lights(); heads.forEach(h => h.push(0)); DP.turn(shut ? Math.PI : 1.25); DP.glass(shut ? 0.16 : 1); cb.set(false); };

  const why = { name: 'لماذا التناوب؟', enter() {
    reset(0, 1); wA.forEach(c => c.show(false)); w.view(...FV); g.notes(['المحرك 1', () => v3(-7, -31.5, 4), 'src'], ['المحرك 2', () => v3(7, -31.5, 4), 'org']);
    const two = q => g.say(`التناوب:\n${q}\nيعمل المحرك 1 مدة، ثم يرتاح ويعمل المحرك 2، ثم يرجع الدور.\nيبرد كل محرك في راحته، ويتساوى الاستهلاك بينهما.\nمثاله مضختان تعملان بالدور.`, ['كيف يتذكر أمر التشغيل؟', three]);
    const three = () => g.say('في المراحل السابقة ثبّت K1 نفسه بـ⁦13-14⁩. هل ينفع هذا هنا؟', ['لا، لأن K1 سيتوقف', () => { g.sound('ok'); four('صحيح.'); }], ['نعم', () => { g.sound('dead'); four('K1 يتوقف حين يأتي دور المحرك 2، فيضيع التثبيت وتتوقف الدائرة كلها.'); }]);
    const four = q => g.say(`${q} نحتاج قطعة تبقى جاذبة طوال العمل: الريليه KA. وهو يحفظ أمر التشغيل ولا يشغّل محركًا بنفسه.`, ['ومن يسلّم الدور؟', () => g.say('مؤقتان من النوع الذي يُركّب على الكونتاكتور:\nمؤقت K1 يعدّ مدة المحرك 1، ثم يشغّل K2.\nK2 يفتح بنقطته المساعدة طريق K1 فيوقفه.\nمؤقت K2 يعدّ مدة المحرك 2، ثم يوقف K2 فيرجع K1.', ['إلى المخطط', g.next])]);
    g.say('مضختان، وتكفي واحدة منهما للعمل. لو شغّلنا الأولى وحدها طول السنة ماذا يحدث؟', ['تتعب الأولى وتتوقف الثانية طويلًا', () => { g.sound('ok'); two('صحيح.'); }], ['لا شيء', () => { g.sound('dead'); two('الأولى تستهلك وحدها، والثانية قد تعلق من طول التوقف.'); }]);
  } };
  const draw = { name: 'المخطط', enter() {
    reset(0); w.view(194.8, 0.4, 27.4, 22, true); PL.show({});
    const Q = [['الدائرة', 'KA يحفظ أمر التشغيل. ومن السلك 3 طريقان: إلى K1 عبر ⁦21-22⁩ المغلق في K2، وإلى K2 عبر مؤقت K1.', {}, 'اضغط تشغيل'], ['دور المحرك 1', 'جذب KA وثبّت نفسه، وعمل المحرك 1 لأن K2 مرتاح. وبدأ مؤقت K1 العد.', { ka: 1 }, 'انتظر مؤقت K1'], ['لحظة التسليم', 'أُغلق ⁦67-68⁩ فوصلت الكهرباء إلى ملف K2.', { ka: 1, t1: 1, k1: 1 }, 'التالي'], ['دور المحرك 2', 'جذب K2 وثبّت نفسه بـ⁦13-14⁩، وفتح ⁦21-22⁩ فتوقف K1. وبدأ مؤقت K2 العد.', { ka: 1, k2: 1 }, 'انتظر مؤقت K2'], ['رجع الدور', 'فتح ⁦55-56⁩ فسقط K2، وأُغلق ⁦21-22⁩ من جديد، فعمل المحرك 1.', { ka: 1 }, 'اضغط إيقاف'], ['الإيقاف', 'سقط KA، فانقطع السلك 3 عن كل ما بعده.', { s1: 1 }, 'التالي'], ['ما لم نرسمه', 'الأوفرلود محذوف من الرسم للتبسيط، ولا يُحذف في الواقع: لكل محرك أوفرلود.', {}, 'إلى اللوحة']];
    const step = i => { if (i === Q.length) { g.next(); return; } const [n, x, o, b] = Q[i]; if (i) g.sound('clack'); PL.show(o); g.say(`${i + 1} من ${Q.length} · ${n}\n${x}`, [b, () => step(i + 1)]); }; step(0);
  } };
  const judge = back => c => { const part = { 2: 'ka', 4: 'one', 5: 'two' }[back], r = altVerdict({ ...Object.assign({}, ...Object.keys(ALT).filter(q => q !== part).map(q => ALT[q])), ...c }); if (r.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نجرّب هذا التوصيل: نضغط التشغيل، ونتركه، وننتظر الدورين…'); g.sound('breaker'); w.wait(1, () => { g.sound(r.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(r, back)); }); };
  const off = s => { const go = s.enter; s.enter = () => { go(); g.notes(['القاطع مفصول. تأكد بالقياس قبل اللمس', () => v3(-2, 3.5, 3), 'org']); }; return s; };
  const wa = off(wiring(g, w, wA, hA, judge(2), { name: 'الريليه KA', view: () => [-0.8, -7.2, 11.5, 14.5], reset() { reset(0); sA.forEach(s => s.turn(0)); } }));
  const mount = off({ name: 'تركيب المؤقتين', enter() {
    reset(1, 0, true); wB.forEach(c => c.show(false)); w.view(-0.2, -7.2, 19, 14); TB.forEach((b, i) => b.position.copy(away[i]));
    const put = i => { g.say(i ? 'والآن المؤقت الثاني على وجه K2.' : 'مؤقتان من النوع الذي ركّبته في المرحلة السابقة. اضغط على الأول لتركّبه على وجه K1.'); g.targets([{ id: `t${i}`, label: `مؤقت K${i + 1}`, at: () => TB[i].position.clone().add(v3(0, 0, 2.8)), tap() { g.targets([]); g.sound('pick'); w.anim(0.9, q => TB[i].position.lerpVectors(away[i], on[i], q), () => { g.sound('snap'); if (!i) { put(1); return; } g.notes(['نقطة مساعدة جانبية', () => v3(BX, RY + 3, 4), 'org']); g.say('والوجه مشغول بالمؤقت. فمن أين نأخذ 21-22 في K2؟ من نقطة مساعدة تُركّب على جانبه، وهي مركّبة هنا على اليمين. تتحرك مع K2 فورًا دون انتظار.', ['إلى التوصيل', g.next]); }); } }]); }; put(0);
  } });
  const wb = wiring(g, w, wB, hB, judge(4), { name: 'المحرك 1 ومؤقته', view: () => [-0.4, -7, 22.5, 15], reset() { reset(1); sB.forEach(s => s.turn(0)); } });
  const wc = wiring(g, w, wC, hC, judge(5), { name: 'المحرك 2 ومؤقته', view: () => [4.3, -8.4, 11.5, 16.5], reset() { reset(2); sC.forEach(s => s.turn(0)); } });
  const tight = { name: 'شدّ الأطراف', enter() { reset(3); all.forEach(s => s.turn(0)); tighten(g, w, '', 'شدّ أطراف KA.', sA, () => [KX, RY, 7, 9], () => tighten(g, w, '', 'ثم النقطة الجانبية ومؤقت K1.', sB, () => [0.6, RY, 17, 10], () => tighten(g, w, '', 'ثم تثبيت K2 ومؤقته.', sC, () => [K[1][0], RY, 8, 8]).enter()).enter()).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(3); w.view(4, -10, 40, 48); w.tick = spin;
    const count = (n, text, then) => { const me = run_, tick = left => { if (me !== run_) return; if (!left) { then(); return; } g.sound('pick'); g.say(`${text} بقي ${left}.`); w.wait(1, () => tick(left - 1)); }; tick(n); };
    g.say('اكتمل التوصيل. نغلق الباب، ونراه شفافًا لتتابع ما خلفه.', ['أغلق الباب', () => { g.targets([]); g.say('…'); w.view(...FV); DP.swing(w, Math.PI, () => { DP.glass(0.16); g.sound('snap'); g.say('ارفع القاطع.'); g.targets([{ id: 'cb', label: 'مقبض القاطع', at: () => v3(-3, 6, 4), tap() { g.targets([]); cb.set(true); st.b = 1; g.sound('breaker'); lights(); start(); } }]); }); }]);
    const start = () => { g.say('اضغط التشغيل مرة واحدة.'); g.targets([{ id: 'b1', label: 'زر التشغيل', at: heads[1].at, tap() { g.targets([]); g.sound('contact'); heads[1].push(1); st.ka = 1; pull([1, 0], () => w.wait(0.4, () => { heads[1].push(0); one(0); })); } }]); };
    const one = again => count(5, again ? 'رجع الدور إلى المحرك 1، ومؤقته يعدّ من جديد.' : 'KA جاذب، والمحرك 1 يدور. ومؤقت K1 يعدّ.', () => { if (again) { stop(); return; } st.t1 = 1; pull([1, 1], () => { st.t1 = 0; pull([0, 1], () => g.say('أغلق مؤقت K1 ⁦67-68⁩ فجذب K2، وفتح K2 ⁦21-22⁩ فتوقف المحرك 1.', ['التالي', two])); }); });
    const two = () => count(5, 'المحرك 2 يدور، ومؤقت K2 يعدّ.', () => { st.t2 = 1; pull([0, 0], () => { st.t2 = 0; pull([1, 0], () => g.say('فتح مؤقت K2 ⁦55-56⁩ فسقط K2، وأُغلق ⁦21-22⁩ فعمل المحرك 1. لم تضغط شيئًا.', ['التالي', () => one(1)])); }); });
    const stop = () => { g.say('وهكذا يستمر التناوب حتى توقفه. اضغط الإيقاف.'); g.targets([{ id: 'b0', label: 'زر الإيقاف', at: heads[0].at, tap() { g.targets([]); g.sound('contact'); heads[0].push(1); st.s1 = 1; st.ka = 0; pull([0, 0], () => w.wait(0.4, () => { heads[0].push(0); st.s1 = 0; lights(); g.say('توقف كل شيء، ولا يعود إلا بضغطة تشغيل. المدة هنا 5 ثوانٍ لنراها. وفي الواقع تكون أطول، ويختار لها مؤقت مداه أكبر.', ['إنهاء', () => g.win({ title: 'المحركان يتناوبان', text: 'KA يحفظ أمر التشغيل. مؤقت K1 يشغّل K2، و⁦21-22⁩ في K2 يوقف K1، ومؤقت K2 يعيد الدور. ولا يعمل المحركان معًا.' })]); })); } }]); };
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); g.meter(); w.tick = null; run_++; f(); }; return s; };
  return [why, draw, wa, mount, wb, wc, tight, run].map(plain);
};
export const ALTERNATE = { alternate: { holes: [], build: nGame } };
