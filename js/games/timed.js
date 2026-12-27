// المرحلة 9 من دوائر التحكم: التتابع الآلي. ضغطة واحدة تشغّل المحرك 1، والمؤقت يشغّل المحرك 2 بعده. الأحكام في rules.js.
import { power, sheet } from './plan.js';
import { M, T, cord, group, rod, screw, slab, v3, words } from './scene.js';
import { ctl, RED, route, tube } from './control.js';
import { board, neutrals, station, wired } from './sequence.js';
import { TIMED, timedState, timedVerdict } from './rules.js';
import { tighten, wiring } from './levels.js';

const std = M.std, UP = v3(0, 1, 0), DN = v3(0, -1, 0), box = (w, h, d, m, p) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(...p); return o; };

/** المخطط: إيقاف، ثم تشغيل ومعه 13-14، ثم من العقدة 3: ملف K1، وملف المؤقت، وتلامس المؤقت 15-18 إلى ملف K2. */
function plan(S, X) {
  const d = sheet(S, X, 17, 22), pw = power(S, X, 17, 22, 0.4, ['K1', 'K2']), a = -4.8, h = -1.8, t = 1.4, k = 5;
  d.end('L', a, 10.8); d.wire('L', [a, 10.6], [a, 10.1]); d.contact('cb', a, 9.5, { act: 'cut', name: 'C6', t: ['1', '2'] });
  d.wire('1', [a, 8.9], [a, 6.6]); d.contact('s1', a, 6, { kind: 'nc', act: 'push', name: 'STOP', hue: '#ff8a8a', t: ['1', '2'] });
  d.wire('2', [a, 5.4], [a, 3]); d.wire('2', [a, 4.2], [h, 4.2], [h, 3]); d.dot('2', a, 4.2);
  d.contact('p1', a, 2.4, { act: 'push', name: 'START', hue: '#7fe0a0', t: ['3', '4'] }); d.contact('h1', h, 2.4, { name: 'K1', t: ['13', '14'] });
  d.wire('3', [a, 1.8], [a, -5]); d.wire('3', [h, 1.8], [h, 0.8], [a, 0.8]); d.dot('3', a, 0.8);
  d.wire('3', [a, 0], [k, 0], [k, -1.6]); d.wire('3', [t, 0], [t, -5]); d.dot('3', a, 0); d.dot('3', t, 0);
  d.contact('kt', k, -2.2, { act: 'delay', name: 'KT', hue: '#ffc27a', t: ['15', '18'] }); d.wire('4', [k, -2.8], [k, -5]);
  d.coil('k1', a, -5.6, 'K1'); d.coil('t', t, -5.6, 'KT', { delay: true }); d.coil('k2', k, -5.6, 'K2');
  d.wire('N', [a, -6.2], [a, -8.4], [k, -8.4], [k, -6.2]); d.wire('N', [t, -6.2], [t, -8.4]); d.dot('N', t, -8.4); d.end('N', -7, -8.4); d.wire('N', [-6.8, -8.4], [a, -8.4]); d.dot('N', a, -8.4);
  d.num('1', a - 0.7, 7.5); d.num('2', a - 0.7, 4.55); d.num('3', a - 0.7, -1.8); d.num('4', k - 0.7, -3.9);
  return { show({ s1, p1, k1, t: done }) { const l1 = !s1, l3 = l1 && (p1 || k1), m = l3 && done; d.show({ L: 1, 1: 1, 2: l1, 3: l3, 4: m }, { cb: 1, s1: !s1, p1, h1: k1, kt: m }, { k1: l3, t: l3, k2: m }); pw.show([l3, m]); } };
}

const aGame = (g, w) => {
  const S = w.S, PL = plan(S, 200); g.room = { live() {}, view() {} };
  const B = board(S), { cb, K, km, aux, mot } = B; neutrals(S);
  const heads = station(S, 'المحرك 1 و2');
  // المؤقت: قرص ضبط الزمن، ولمبتا بيان، وخمسة أطراف
  const TX = 9.6, TY = -7, skin = std(0xeceae3, { roughness: 0.42 }), dial = group(rod(0.85, 0.3, std(0xf08a1c), [0, 0, 0]), box(0.18, 0.75, 0.08, std(0x1c1f24), [0, 0.38, 0.19])), led = [0, 1].map(i => std(0x39424e, { emissive: i ? 0x2fd36b : 0xf5b301, emissiveIntensity: 0 }));
  dial.position.set(TX, TY, 1.75);
  S.add(slab(5, 6.2, 1.2, 0.15, skin, [TX, TY, 0.3]), dial, rod(0.2, 0.15, led[0], [TX - 1.6, TY + 0.3, 1.5]), rod(0.2, 0.15, led[1], [TX + 1.6, TY + 0.3, 1.5]), words('TIMER', 2, [TX, TY + 1.3, 1.5], '#1d3a63', 180), words('ON DELAY', 2.2, [TX, TY - 1.2, 1.5], '#5b6470', 200), words('KT · مؤقت', 3, [TX, TY + 3.8, 0.9], '#1d3a63', 240));
  let secTag = null, T0 = 5;
  const setT = n => { T0 = n; dial.rotation.z = -n / 10 * Math.PI * 1.6 + Math.PI * 0.8; if (secTag) S.remove(secTag); secTag = words(`${n} s`, 1.4, [TX, TY - 2, 1.5], '#c62828', 180); S.add(secTag); };
  const PT = { KA1: ['A1', -1.3, 2.3], K15: ['15', 1.3, 2.3], K16: ['16', -1.6, -2.3], K18: ['18', 0, -2.3], KA2: ['A2', 1.6, -2.3] }, TS = {};
  Object.entries(PT).forEach(([id, [n, x, y]]) => { const q = screw([TX + x, TY + y, 1.25], 0.34, 0.12); TS[id] = q; S.add(rod(0.42, 0.04, M.brass(), [TX + x, TY + y, 1.2]), q, words(n, 1, [TX + x + 0.75, TY + y, 1.4], '#1d3a63', 120)); });
  const { M1, M2, M3 } = wired(S);
  const Mw = [ctl(), ctl(), std(0x2a62c8, { roughness: 0.4 }), ctl()], Q = (x, y, z) => v3(K[0][0] + x, K[0][1] + y, z), P = (x, y, z) => v3(K[1][0] + x, K[1][1] + y, z);
  const mk = (id, k, m, root, home, lead, free, tag, name) => { const c = cord(S, { root, home, hue: 'R', lead, free, r: 0.15 }); c.body.material = m; return Object.assign(c, { id, k, tag, name }); };
  const wires = [mk('C3', 'CK', Mw[0], [-7.2, -4.12, 2.3], [-9, 0.6, 5], [-0.6, 0.3, 1], [0.3, -1, 0.1], '3', 'الأسود 3 من A1 في K1'), mk('B3', 'CK', Mw[1], [-6.9, -4.12, 2.5], [-9, -4.4, 5], [-0.2, 0.2, 1], [0.4, -1, 0.1], '3', 'كبري أسود 3 من العقدة نفسها'), mk('CN', 'NU', Mw[2], [4, 3.8, 1.8], [1.2, -1, 5], [0, -1, 0.6], [0, -1, 0.1], 'N', 'الأزرق المحايد'), mk('C4', 'K4', Mw[3], [2.8, -4.12, 2.3], [-1, -2, 5], [0, 0.6, 1], [0.2, -1, 0.1], '4', 'الأسود 4 من A1 في K2')];
  const at = (id, label, dir) => ({ id, tag: PT[id][0], label, dir, at: () => v3(TX + PT[id][1], TY + PT[id][2], 2), mark: () => v3(TX + PT[id][1] * 1.8, TY + PT[id][2] + Math.sign(PT[id][2]) * (id === 'K18' ? 3.8 : 1.5), 2) });
  const holes = [at('KA1', 'طرف ملف المؤقت A1', DN), at('K15', 'الطرف المشترك 15 في المؤقت', DN), at('K16', 'الطرف 16 في المؤقت', UP), at('K18', 'الطرف 18 في المؤقت', UP), at('KA2', 'طرف ملف المؤقت A2', UP)];
  // بعد وصول السلك إلى طرفه يمشي في المجاري: العلوية من المجرى العلوي، والسفلية من المجرى السفلي
  const RIGHT = { C3: [[-7.2, -3.7, 2.1], [-8.1, -3.7, 2.1], [-8.1, -1.4, 1.2], [8.3, -1.4, 1.2], [8.3, -1.4, 2]], B3: [[-6.9, -3.3, 2.3], [-7.7, -3.3, 1.6], [-7.7, -1.8, 1.2], [10.9, -1.8, 1.2], [10.9, -2.8, 2]], CN: [[4, 1.4, 1.5], [4, 0.35, 1.2], [12.7, 0.35, 1.2], [12.7, -11.3, 1.4], [11.2, -11.3, 2]], C4: [[2.8, -3.2, 1.7], [2.35, -2.2, 1.2], [6.7, -2.2, 1.2], [6.7, -11.3, 1.4], [9.6, -11.3, 2]] };
  const way = (c, h) => { if (TIMED[h] === c.id) return RIGHT[c.id]; const [, x, y] = PT[h], n = wires.indexOf(c), d = n * 0.35, z = 1 + d, from = [[[-7.2, -1 - d, z]], [[-6.9, -1 - d, z]], [[4, -1 - d, z]], [[2.8, -1 - d, z]]][n];
    return y > 0 ? [...from, [TX + x, -1 - d, z], [TX + x, -2.8, 2]] : [...from, [12.7 + d, -1 - d, z], [12.7 + d, -12.2 - d, z], [TX + x, -12.2 - d, z], [TX + x, -10.9, 2]]; };
  wires.forEach(c => { const plain = c.draw; let shown = ''; c.draw = force => { const h = holes.find(q => q.id === c.at), done = h && c.tip.distanceTo(h.at()) < 0.05; if (!done) { plain(force || !!shown); shown = ''; return; } if (shown === h.id) return; shown = h.id; const end = c.tip.clone().addScaledVector(c.dir, -0.8); c.body.geometry.dispose(); c.body.geometry = new T.TubeGeometry(c.curve = route([c.root.clone(), ...way(c, h.id), end, c.tip.clone()]), 260, 0.15, 8); c.end.position.copy(c.tip).addScaledVector(c.dir, 0.24); c.end.quaternion.setFromUnitVectors(UP, c.dir); }; });
  g.why = { 'CK>KA1': 'ملف المؤقت يأخذ من العقدة نفسها التي تغذي K1، فيبدأ العد لحظة عمل المحرك 1.', 'NU>KA2': 'الملف لا يعمل إلا بطرفين: الطور على A1 والمحايد على A2.', 'CK>K15': '15 هو المشترك، تدخل إليه الكهرباء وتنتظر انتهاء العد.', 'K4>K18': '18 لا يتصل بالمشترك إلا بعد انتهاء الزمن، ومنه إلى ملف K2.' };
  const WV = [1.6, -6.5, 28, 26], all = [...Object.values(TS), km[1].screws.A1, km[0].screws.A1];
  let st = {}, k = [0, 0], spinT = null, v = [0, 0], run_ = 0;
  const lights = () => { const b = st.b; M1.emissiveIntensity = b ? 0.75 : 0; M2.emissiveIntensity = b && !st.s1 ? 0.75 : 0; [M3, Mw[0], Mw[1]].forEach(q => { q.emissiveIntensity = k[0] ? 0.75 : 0; }); Mw[3].emissiveIntensity = k[1] ? 0.75 : 0; led[1].emissiveIntensity = k[1] ? 1 : 0; if (!k[0]) led[0].emissiveIntensity = 0; };
  const pull = (i, on, f) => { if (k[i] === on) { f?.(); return; } k[i] = on; lights(); g.hum(k[0] || k[1]); w.anim(0.12, q => { km[i].pull(on ? q : 1 - q); if (!i) aux.pull(on ? q : 1 - q); }, () => { g.sound('clack'); f?.(); }); };
  const spin = t => { const dt = Math.min(0.05, t - (spinT ?? t)); spinT = t; v = v.map((s, i) => s + ((k[i] ? 9 : 0) - s) * (1 - Math.exp(-dt * (k[i] ? 2.2 : 0.9)))); v.forEach((s, i) => { mot[i].spin.rotation.z -= s * dt; }); };
  const fix = on => wires.forEach(c => { c.show(true); c.at = on ? Object.keys(TIMED).find(h => TIMED[h] === c.id) : ''; if (on) { const h = holes.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); } else { c.tip.copy(c.home); c.dir.copy(c.free); } c.draw(1); });
  const reset = n => { w.lights(1); w.dimTo(0); w.tick = null; run_++; st = {}; k = [0, 0]; v = [0, 0]; km.forEach(q => q.pull(0)); aux.pull(0); fix(n > 0); all.forEach(s => s.turn(1)); setT(5); lights(); heads.forEach(h => { h.position.z = 3.3; }); cb.set(false); };

  const why = { name: 'لماذا مؤقت؟', enter() {
    reset(0); w.view(-1, -13, 35, 53); g.notes(['K1 · موصول', () => v3(-6, -3, 6), 'src'], ['KT · المؤقت', () => v3(TX, -2.6, 3), 'org']);
    g.say('في التتابع اليدوي تضغط لكل محرك. وفي السيور نريد ضغطة واحدة: يدور الأول، وبعد ثوانٍ يدور الثاني وحده. من يعدّ الثواني؟', ['المؤقت', () => { g.sound('ok'); g.say('صحيح. المؤقت (Timer) من نوع التأخير عند التوصيل ON DELAY: يبدأ العد حين تصل الكهرباء إلى ملفه A1-A2، وبعد الزمن المضبوط ينقل تلامسه.', ['ما أطرافه؟', () => g.say('A1 وA2: ملفه. 15: المشترك. 16: متصل بالمشترك الآن NC. 18: يتصل بالمشترك بعد انتهاء الزمن NO. والقرص البرتقالي يضبط الزمن، وهنا 5 ثوانٍ (s).', ['إلى المخطط', g.next])]); }], ['الكونتاكتور', () => { g.sound('dead'); g.say('الكونتاكتور يجذب فورًا ولا ينتظر. نحتاج مؤقتًا يبدأ العد ثم ينقل تلامسه.', ['أعد الإجابة', () => why.enter()]); }]);
  } };
  const draw = { name: 'المخطط', enter() {
    reset(0); w.view(194.8, 0.4, 27.4, 22, true); PL.show({});
    const Q2 = [['الدائرة', 'إيقاف وتشغيل وتثبيت كما تعرف. ومن العقدة 3 ملفان معًا: K1 وKT.', {}, 'اضغط تشغيل'], ['يبدأ العد', 'جذب K1 ودار المحرك 1. والمؤقت يعدّ، وتلامسه 15-18 ما زال مفتوحًا.', { k1: 1 }, 'انتظر'], ['انتهى العد', 'أُغلق 15-18، فوصلت الكهرباء إلى K2 ودار المحرك 2.', { k1: 1, t: 1 }, 'اضغط إيقاف'], ['الإيقاف', 'سقط K1 وKT معًا، ففتح 15-18 وسقط K2. ويبدأ العد من الصفر في المرة القادمة.', { s1: 1 }, 'التالي'], ['ما لم نرسمه', 'الأوفرلود محذوف من الرسم للتبسيط، ولا يُحذف في الواقع.', {}, 'إلى اللوحة']];
    const step = i => { if (i === Q2.length) { g.next(); return; } const [n, x, o, b] = Q2[i]; if (i) g.sound('clack'); PL.show(o); g.say(`${i + 1} من ${Q2.length} · ${n}\n${x}`, [b, () => step(i + 1)]); }; step(0);
  } };
  const judge = c => { const r = timedVerdict(c); if (r.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نجرّب هذا التوصيل: نضغط التشغيل وننتظر العد…'); g.sound('breaker'); w.wait(1, () => { g.sound(r.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(r, 2)); }); };
  const wa = wiring(g, w, wires, holes, judge, { name: 'توصيل المؤقت', view: () => WV, reset() { reset(0); all.forEach(s => s.turn(0)); } });
  const go = wa.enter; wa.enter = () => { go(); g.notes(['القاطع مفصول. تأكد بالقياس قبل اللمس', () => v3(-2, 3.5, 3), 'org']); };
  const tight = { name: 'شدّ الأطراف', enter() { reset(1); all.forEach(s => s.turn(0)); tighten(g, w, '', 'شدّ أطراف المؤقت الخمسة أولًا.', all.slice(0, 5), () => [TX, TY, 8, 9], () => tighten(g, w, '', 'والآن طرفا الملفين A1 في K1 وK2.', all.slice(5), () => [-1.5, -5, 15, 13]).enter()).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(1); w.view(-1, -13, 35, 53); w.tick = spin;
    const press = (n, label, say, f) => { g.targets([{ id: `b${n}`, label, at: () => v3(heads[n].x, -19.1, 4), tap() { g.targets([]); g.sound('contact'); heads[n].position.z = 3.05; f(); g.say(say, ['ارفع إصبعك', () => { heads[n].position.z = 3.3; }]); } }]); };
    const count = then => { const me = run_; const tick = left => { if (me !== run_ || !k[0]) return; if (!left) { led[0].emissiveIntensity = 1; pull(1, 1, then); return; } led[0].emissiveIntensity = left % 2; g.sound('pick'); g.say(`المؤقت يعدّ: بقي ${left} ثانية. المحرك 1 وحده يدور.`); w.wait(1, () => tick(left - 1)); }; tick(T0); };
    const start = (say, then) => { g.say(say); g.targets([{ id: 'b1', label: 'زر التشغيل', at: () => v3(heads[1].x, -19.1, 4), tap() { g.targets([]); g.sound('contact'); heads[1].position.z = 3.05; pull(0, 1, () => w.wait(0.3, () => { heads[1].position.z = 3.3; count(then); })); } }]); };
    const stop = (say, then) => { g.say(say); g.targets([{ id: 'b0', label: 'زر الإيقاف', at: () => v3(heads[0].x, -19.1, 4), tap() { g.targets([]); g.sound('contact'); heads[0].position.z = 3.05; run_++; pull(1, 0); pull(0, 0, () => w.wait(0.3, () => { heads[0].position.z = 3.3; then(); })); } }]); };
    g.say('ارفع القاطع.'); g.targets([{ id: 'cb', label: 'مقبض القاطع', at: () => v3(-3, 6, 4), tap() { g.targets([]); cb.set(true); st.b = 1; g.sound('breaker'); lights(); a(); } }]);
    const a = () => start('اضغط التشغيل ضغطة واحدة، ثم راقب.', () => g.say('انتهى العد: أغلق 15-18 فجذب K2 دون أن تضغط شيئًا.', ['التالي', b]));
    const b = () => stop('اضغط الإيقاف.', () => g.say('توقف المحركان معًا.', ['التالي', c]));
    const c = () => g.say('أدر قرص المؤقت. كم تريد أن يتأخر المحرك 2؟', ['3 ثوانٍ', () => d(3)], ['8 ثوانٍ', () => d(8)]);
    const d = n => { setT(n); g.sound('contact'); start(`ضُبط على ${n} ثوانٍ. اضغط التشغيل.`, () => g.say(`تأخر ${n} ثوانٍ كما ضبطت.`, ['التالي', e])); };
    const e = () => stop('اضغط الإيقاف.', () => g.win({ title: 'التتابع الآلي يعمل', text: 'ضغطة واحدة: المحرك 1 فورًا، وبعد زمن المؤقت يعمل المحرك 2 عبر 15-18. وإيقاف واحد يوقف الاثنين.' }));
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); g.meter(); w.tick = null; run_++; f(); }; return s; };
  return [why, draw, wa, tight, run].map(plain);
};
export const TIMER = { autoseq: { holes: [], build: aGame } };
