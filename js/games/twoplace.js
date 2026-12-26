// المرحلة 7 من دوائر التحكم: تشغيل المحرك من مكانين. الإيقافان توالٍ والتشغيلان توازٍ. الأحكام في rules.js.
import { M, T, group, rod, screw, slab, v3, words } from './scene.js';
import { mGame, tube } from './control.js';
import { TWO, twoVerdict } from './rules.js';
import { tighten, wiring } from './levels.js';

const std = M.std, UP = v3(0, 1, 0), DN = v3(0, -1, 0), box = (w, h, d, m, p) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(...p); return o; };

/** المخطط: إيقافان على التوالي، وثلاثة طرق على التوازي: تشغيلان و13-14. */
function plan(S, X) {
  const g = group(slab(16, 22, 0.1, 0.4, std(0x14202f), [0, 0, 0])), mat = k => new T.MeshBasicMaterial({ color: k, toneMapped: false }), OFF = 0x64748b, [n1, n6, n2, n3] = [0, 1, 2, 3].map(() => mat(OFF)), nn = mat(0x3f7fe0), ink = mat(0xe8eef7), coil = mat(0x2b3a50), L = 0.13; g.position.set(X, 0, 0); S.add(g);
  const V = (x, a, b, m) => g.add(box(L, Math.abs(a - b), L, m, [x, (a + b) / 2, 0.3])), H = (a, b, y, m) => g.add(box(Math.abs(a - b) + L, L, L, m, [(a + b) / 2, y, 0.3])), txt = (s, x, y, w = 1.4, c = '#e8eef7', px = 128) => g.add(words(s, w, [x, y, 0.4], c, px)), arm = (x, lo) => { const o = group(box(L, 1.5, L, ink, [0, 0.7, 0])); o.position.set(x, lo, 0.3); g.add(o); return o; }, XS = [-3.4, 0.6, 4.4];
  V(-3.4, 9.6, 7.4, n1); V(-3.4, 6, 4.6, n6); V(-3.4, 3.2, 0.5, n2); H(-3.4, 4.4, 1.6, n2); V(0.6, 1.6, 0.5, n2); V(4.4, 1.6, 0.5, n2);
  XS.forEach(x => V(x, -0.9, -2.4, n3)); H(-3.4, 4.4, -2.4, n3); V(-3.4, -2.4, -3.6, n3); V(-3.4, -5.2, -7, nn);
  const A = [arm(-3.4, 6), arm(-3.4, 3.2), ...XS.map(x => arm(x, -0.9))]; g.add(box(0.7, L, L, ink, [-3.12, 7.4, 0.3]), box(0.7, L, L, ink, [-3.12, 4.6, 0.3]), box(2.4, 1.6, 0.1, ink, [-3.4, -4.4, 0.25]), box(2.15, 1.35, 0.12, coil, [-3.4, -4.4, 0.28]));
  txt('STOP 1', -5.6, 6.7, 2.4, '#ff8a8a', 200); txt('STOP 2', -5.6, 3.9, 2.4, '#ff8a8a', 200); txt('START 1', -5.6, -0.2, 2.4, '#7fe0a0', 210); txt('START 2', -1.5, -0.2, 2.4, '#7fe0a0', 210); txt('KM', 5.9, -0.2, 1.6); txt('KM', -3.4, -4.4, 1.7); txt('N', -4.4, -7, 1.4, '#7fb0ff');
  txt('1', -2.7, 8.6, 1.1, '#ff8a7a', 96); txt('6', -2.7, 5.3, 1.1, '#5fe0d8', 96); txt('2', -2.7, 2.4, 1.1, '#ffc93a', 96); txt('3', -2.7, -3, 1.1, '#d59bff', 96);
  return { show({ s1, s2, a, b, km }) { const l6 = !s1, l2 = l6 && !s2, l3 = l2 && (a || b || km); [[n1, 1, 0xff5a4a], [n6, l6, 0x2ad4c8], [n2, l2, 0xffc62a], [n3, l3, 0xc56bff]].forEach(([m, on, c]) => m.color.set(on ? c : OFF)); coil.color.set(l3 ? 0xc65a12 : 0x2b3a50); [s1 ? -0.4 : -0.06, s2 ? -0.4 : -0.06, a ? 0 : 0.42, b ? 0 : 0.42, km ? 0 : 0.42].forEach((r, i) => { A[i].rotation.z = r; }); }, at: (x, y) => v3(X + x, y, 1) };
}

const tGame = (g, w) => mGame(g, w, (Z, before) => {
  const { S, cb, Q1, K, km, turn, swing, glass, live, coil, press, mk, fix, tag, once, m, spin, RV, MV } = Z, AT = v3(8.6, -37.5, 0), PL = plan(S, 480); g.room = { live() {}, view() {} };
  const M6 = std(0x14a39a, { roughness: 0.4, emissive: 0x14a39a, emissiveIntensity: 0 }), M2 = std(0xf0b400, { roughness: 0.4 }), M3 = std(0x9b3fc4, { roughness: 0.4 }), P = (x, y, z) => v3(AT.x + x, AT.y + y, z);
  // المحطة الثانية: علبة صغيرة قرب المحرك، وكتلتان، وغطاء عليه الرأسان، وكبل من أسفل اللوحة
  const shell = group(slab(6.6, 9, 0.7, 0.35, std(0x8d939a, { roughness: 0.5 }), [0, 0, 0.2]), slab(5.8, 8.2, 0.1, 0.2, std(0x3a4048), [0, 0, 0.62])), cable = tube([[0.5, -28, 2.2], [3, -30, 1.6], [6, -31, 1.2], [8.6, -32, 0.9], [8.6, -33.6, 0.6]], 0.34, std(0x30343a, { roughness: 0.7 })); shell.position.set(AT.x, AT.y, 0); S.add(shell, cable);
  const blocks = [0, 1].map(i => { const n = i ? ['3', '4'] : ['1', '2'], o = group(slab(1.9, 3.6, 1.2, 0.08, std(0x2b2f35), [0, 0, 0]), slab(1.3, 1, 0.3, 0.05, std(i ? 0x2e9e4a : 0xc62828, { roughness: 0.45 }), [0, 0, 1.3]), words(i ? 'NO' : 'NC', 1.2, [0, 0, 1.62], '#ffffff', 128)); o.scr = [1, -1].map((s, j) => { const q = screw([0, s * 1.2, 1.36], 0.3, 0.12); o.add(rod(0.37, 0.03, M.brass(), [0, s * 1.2, 1.33]), q, words(n[j], 0.75, [0.62, s * 1.2, 1.35], '#ffffff', 110)); return q; }); o.position.set(AT.x + (i ? 1.4 : -1.4), AT.y, 1.3); S.add(o); return o; });
  const caps = [0xc62828, 0x2e9e4a].map((c, i) => rod(0.9, 0.8, std(c, { roughness: 0.35 }), [i ? 1.4 : -1.4, -0.4, 4.6])), cover = group(slab(6.6, 9, 0.7, 0.35, std(0xf2c230, { roughness: 0.45 }), [0, 0, 3.4]), ...[-1.4, 1.4].map(x => rod(1.2, 0.35, M.steel(), [x, -0.4, 4.2])), ...caps, words('المكان الثاني', 5, [0, 2.8, 4.15], '#1d3a63', 300), words('إيقاف', 2, [-1.4, -2.6, 4.15], '#1d3a63', 180), words('تشغيل', 2, [1.4, -2.6, 4.15], '#1d3a63', 180)); cover.position.set(AT.x, AT.y, 0); S.add(cover);
  const dirs = [DN, UP, DN, UP], holes = [['R1', '1', 'الطرف 1 في الإيقاف', 0, 0], ['R2', '2', 'الطرف 2 في الإيقاف', 0, 1], ['R3', '3', 'الطرف 3 في التشغيل', 1, 0], ['R4', '4', 'الطرف 4 في التشغيل', 1, 1]].map(([id, t, label, b, j], i) => ({ id, tag: t, label, dir: dirs[i], at: () => P(b ? 1.4 : -1.4, j ? -1.2 : 1.2, 2.9) }));
  const root = x => [AT.x + x, AT.y - 4.1, 1], wires = [mk(S, 'C6', 'X6', M6, root(-1.8), [AT.x - 3.8, AT.y + 1.5, 4.6], [0, 1, 0.8], [0, 1, 0.1], '6', 'الفيروزي 6 القادم من الإيقاف الأول', 0.5), mk(S, 'C2', 'X2', M2, root(-0.6), [AT.x - 3.6, AT.y - 4.4, 4.6], [0, 0, 1], [0, 1, 0.1], '2', 'الأصفر 2 الراجع إلى اللوحة', 0.5), mk(S, 'J2', 'X9', M2, [AT.x - 1.05, AT.y - 1.55, 2.9], [AT.x + 3.8, AT.y + 2.6, 4.6], [0.2, -0.6, 0.8], [0, 1, 0.1], '2', 'الكبري الأصفر 2', 0.6), mk(S, 'C3', 'X3', M3, root(1.8), [AT.x + 3.6, AT.y - 4.4, 4.6], [0, 0, 1], [0, 1, 0.1], '3', 'البنفسجي 3 الذاهب إلى A1', 0.5)];
  Z.onLive(s => { M6.emissiveIntensity = s.b && !s.stop ? 0.8 : 0; M2.emissiveIntensity = s.b && !s.stop && !s.trip ? 0.75 : 0; M3.emissiveIntensity = s.b && !s.stop && !s.trip && (s.start || s.km) ? 0.75 : 0; });
  g.why = { 'X6>R1': 'الكهرباء تصل هنا بعد أن عبرت الإيقاف الأول. تدخل الآن الإيقاف الثاني، فيصير الإيقافان على التوالي.', 'X2>R2': 'ما بعد الإيقافين هو الرقم 2. يرجع إلى اللوحة ليغذي التشغيل الأول و13.', 'X9>R3': 'التشغيل الثاني يأخذ من الرقم 2 نفسه، مثل الأول تمامًا.', 'X3>R4': 'من التشغيل الثاني إلى A1. التشغيلان و13-14 ثلاثة طرق متوازية بين 2 و3.' };
  const SV = [AT.x, AT.y - 0.5, 11, 14], all = blocks.flatMap(b => b.scr);
  /** n: ‏0 المحطة مغلقة، 1 مفتوحة وفارغة، 2 موصولة. */
  const reset = n => { before(2); live({ s2: 0 }); cover.visible = n === 0; cover.position.set(AT.x, AT.y, 0); caps.forEach(c => { c.position.z = 4.6; }); fix(wires, holes, TWO, n !== 1); all.forEach(s => s.turn(1)); };

  const why = { name: 'لماذا مكانان؟', enter() {
    reset(0); w.view(...RV); g.notes(tag('المكان الأول: باب اللوحة', v3(-6, -12, 6), 'src'), tag('المكان الثاني: قرب المحرك', P(0, 5.6, 5), 'org'));
    g.say('مضخة بعيدة عن اللوحة. تريد تشغيلها وإيقافها من اللوحة، ومن جانبها أيضًا. نضيف علبة ثانية فيها ضاغط إيقاف وضاغط تشغيل. كيف نوصّل الإيقافين؟', ['على التوالي', () => { g.sound('ok'); two('صحيح.'); }], ['على التوازي', () => { g.sound('dead'); two('لو وصّلناهما على التوازي لبقي طريق حين تضغط أحدهما، فلا يتوقف المحرك. الصحيح: على التوالي.'); }]);
    const two = q => g.say(`${q} أي إيقاف يقطع الطريق وحده. والتشغيلان؟`, ['على التوازي', () => { g.sound('ok'); g.say('صحيح. أي تشغيل يفتح طريقًا وحده. القاعدة كلها: الإيقاف توالٍ، والتشغيل توازٍ، مهما زاد عدد الأماكن.', ['إلى المخطط', g.next]); }], ['على التوالي', () => { g.sound('dead'); g.say('على التوالي لا يعمل المحرك إلا بضغط الاثنين معًا، ولا يقدر شخص واحد على ذلك. الصحيح: على التوازي.', ['إلى المخطط', g.next]); }]);
  } };
  const draw = { name: 'المخطط', enter() {
    reset(0); w.view(480, 0.6, 16, 21, true); PL.show({}); const Q = [['الإيقافان', 'STOP 1 على باب اللوحة، وSTOP 2 قرب المحرك. على التوالي، وبينهما السلك 6.', {}, 'التالي'], ['ثلاثة طرق', 'بين 2 و3: التشغيل الأول، والتشغيل الثاني، والتلامس ⁦13-14⁩. أي واحد منها يوصل إلى الملف.', {}, 'اضغط التشغيل 2'], ['التشغيل من بعيد', 'جذب KM وأغلق ⁦13-14⁩.', { b: 1, km: 1 }, 'ارفع إصبعك'], ['التثبيت', 'بقي يعمل. لا يهم من أي مكان شغّلته.', { km: 1 }, 'اضغط الإيقاف 1'], ['الإيقاف من اللوحة', 'شغّلته من المحطة الثانية، وأوقفته من اللوحة.', { s1: 1 }, 'التالي'], ['ملاحظة للواقع', 'في اللوحة الحقيقية تأتي نقطة الأوفرلود ⁦95-96⁩ قبل الإيقاف الأول كما تعلمت. تركناها هنا لتبقى الصورة واضحة.', {}, 'افتح العلبة']];
    const step = i => { if (i === Q.length) { g.next(); return; } const [n, x, s, b] = Q[i]; if (i > 1 && i < 5) g.sound('clack'); g.hum(s.km ? 1 : 0); PL.show(s); g.say(`${i + 1} من ${Q.length} · ${n}\n${x}`, [b, () => step(i + 1)]); }; step(0);
  } };
  const open = { name: 'فتح المحطة', enter() {
    reset(0); w.view(...SV); g.say('هذه محطة المكان الثاني. افصل القاطعين أولًا، ثم افتح الغطاء.', ['فصلت، افتح الغطاء', () => { g.targets([]); g.sound('turn'); w.anim(0.8, k => cover.position.set(AT.x + 8 * k, AT.y, 6 * k), () => { cover.visible = false; fix(wires, holes, TWO, false); g.notes(tag('NC إيقاف', P(-1.4, 2.6, 3), 'org'), tag('NO تشغيل', P(1.4, 2.6, 3), 'src')); g.say('الأحمر مغلق في الراحة: طرفاه 1 و2. والأخضر مفتوح: طرفاه 3 و4. والأسلاك القادمة: 6 و2 و3 وكبري. في اللوحة نقلنا لك الأصفر 2 من طرف الإيقاف الأول إلى روزتة، ووضعنا مكانه السلك 6.', ['إلى التوصيل', g.next]); }); }]);
  } };
  const judge = c => { const v = twoVerdict(c); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نغلق العلبة ونجرّب: نشغّل ونوقف من المكانين…'); g.sound('breaker'); w.wait(1, () => { g.sound(v.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(v, 3)); }); };
  const wa = wiring(g, w, wires, holes, judge, { name: 'توصيل المحطة', view: () => SV, reset() { reset(1); all.forEach(s => s.turn(0)); } });
  const tight = { name: 'شدّ الأطراف', enter() { reset(2); cover.visible = false; all.forEach(s => s.turn(0)); tighten(g, w, '', 'شدّ أطراف المحطة الأربعة. العلبة قرب المحرك تهتز معه، والطرف المرتخي ينفك.', all, () => SV).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(2); w.tick = spin; w.view(...RV); g.say('نغلق العلبة ونرفع القاطعين.', ['أغلق وارفع', () => { cover.visible = true; g.sound('snap'); Q1.set(true); cb.set(true); m.q = 1; live({ b: 1 }); w.wait(0.4, () => swing(Math.PI, () => { glass(0.3); g.sound('breaker'); start2(); })); }]);
    const push = (i, k) => { caps[i].position.z = k ? 4.35 : 4.6; g.sound('contact'); };
    const far = (i, label, down, up, say, after, then) => once(`s${i}`, label, () => P(i ? 1.4 : -1.4, -0.4, 5.2), () => { push(i, 1); live(down); w.wait(0.1, () => coil(() => g.say(say, ['ارفع إصبعك', () => { push(i, 0); live(up); coil(() => then(after)); }]))); });
    const on = { start: 1 }, offS = { start: 0 }, dn = { trip: 1, s2: 1 }, rel = { trip: 0, s2: 0 };
    const start2 = () => { w.view(...SV); g.say('أنت قرب المضخة. اضغط التشغيل هنا.'); far(1, 'التشغيل في المكان الثاني', on, offS, 'جذب الكونتاكتور في اللوحة.', 'بقي يعمل بعد رفع إصبعك.', q => { w.view(...MV); g.say(q, ['التالي', stop1]); }); };
    const stop1 = () => { w.view(...RV); g.say('الآن أوقفه من اللوحة.'); press(0, 'زر الإيقاف على الباب', 'سقط الكونتاكتور.', 'شغّلته من هناك، وأوقفته من هنا.', q => g.say(q, ['التالي', start1])); };
    const start1 = () => { g.say('والعكس: شغّله من اللوحة.'); press(1, 'زر التشغيل على الباب', 'يعمل.', 'وثبّت نفسه.', q => g.say(q, ['التالي', stop2])); };
    const stop2 = () => { w.view(...SV); g.say('علق شيء في المضخة وأنت بجانبها! اضغط الإيقاف هنا.'); far(0, 'الإيقاف في المكان الثاني', dn, rel, 'توقف فورًا دون أن تمشي إلى اللوحة.', 'ولا يعود حتى يضغط أحد تشغيلًا.', q => g.say(q, ['التالي', third])); };
    const third = () => g.say('سؤال أخير: لو أضفنا مكانًا ثالثًا؟', ['إيقاف توالٍ وتشغيل توازٍ', () => { g.sound('ok'); g.win({ title: 'محركك يعمل من مكانين', text: 'الإيقافان على التوالي، والتشغيلان على التوازي مع ⁦13-14⁩. وأي مكان جديد يضاف بالقاعدة نفسها. المرحلة القادمة: التتابع اليدوي بين محركين.' }); }], ['إيقاف توازٍ وتشغيل توالٍ', () => { g.sound('dead'); g.say('العكس هو الصحيح: أي إيقاف يقطع وحده، وأي تشغيل يوصل وحده.', ['اختر من جديد', third]); }]);
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); g.meter(); w.tick = null; f(); }; return s; };
  return [why, draw, open, wa, tight, run].map(plain);
});
export const TWOPLACE = { twoplace: { holes: [], build: tGame } };
