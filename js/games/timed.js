// المرحلة 9 من دوائر التحكم: التتابع الآلي. ضغطة واحدة تشغّل المحرك 1، والمؤقت يشغّل المحرك 2 بعده. الأحكام في rules.js.
import { power, sheet } from './plan.js';
import { M, T, cord, group, rod, screw, slab, v3, words } from './scene.js';
import { auxBlock, breaker, contactor, ctl, motorUnit, RED, tube } from './control.js';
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
  const S = w.S, K = [[-3.2, 5, 0.75], [3.2, 5, 0.75]], PL = plan(S, 200); g.room = { live() {}, view() {} };
  S.add(slab(19, 36, 0.3, 0.5, std(0xc9ccd0, { roughness: 0.7 }), [0, -2.5, -0.6]));
  const km = K.map((p, i) => { const k = contactor(); k.position.set(...p); S.add(k, words(`K${i + 1}`, 1.8, [p[0], p[1] + 4.6, 0.2], '#1d3a63', 160)); return k; });
  const aux = auxBlock(), AP = v3(K[0][0], K[0][1], K[0][2] + 3.6); aux.position.copy(AP); S.add(aux);
  // ضاغطا الإيقاف والتشغيل موصولان في علبتهما
  S.add(slab(6, 6.4, 1, 0.3, std(0xf2c230, { roughness: 0.45 }), [-3.4, -4, 0.2]), words('المحرك 1 و2', 3.6, [-3.4, -1.7, 1.25], '#1d3a63', 260), words('موصول', 2, [-3.4, -6.2, 1.25], '#1d3a63', 180));
  const heads = [[-4.8, 0xc62828, 'إيقاف'], [-1.9, 0x2e9e4a, 'تشغيل']].map(([x, c, t]) => { const cap = rod(0.95, 0.8, std(c, { roughness: 0.35 }), [x, -4.1, 2.2]); S.add(rod(1.25, 0.35, M.steel(), [x, -4.1, 1.8]), cap, words(t, 1.9, [x, -2.8, 1.25], '#1d3a63', 180)); cap.x = x; return cap; });
  // المؤقت: قرص ضبط الزمن، ولمبتا بيان، وخمسة أطراف
  const TX = 3.6, TY = -4, skin = std(0xeceae3, { roughness: 0.42 }), dial = group(rod(0.85, 0.3, std(0xf08a1c), [0, 0, 0]), box(0.18, 0.75, 0.08, std(0x1c1f24), [0, 0.38, 0.19])), led = [0, 1].map(i => std(0x39424e, { emissive: i ? 0x2fd36b : 0xf5b301, emissiveIntensity: 0 }));
  dial.position.set(TX, TY, 1.75);
  S.add(slab(5, 6.2, 1.2, 0.15, skin, [TX, TY, 0.3]), dial, rod(0.2, 0.15, led[0], [TX - 1.6, TY + 0.3, 1.5]), rod(0.2, 0.15, led[1], [TX + 1.6, TY + 0.3, 1.5]), words('TIMER', 2, [TX, TY + 1.3, 1.5], '#1d3a63', 180), words('ON DELAY', 2.2, [TX, TY - 1.2, 1.5], '#5b6470', 200), words('KT · مؤقت', 3, [TX, TY + 3.8, 0.9], '#1d3a63', 240));
  let secTag = null, T0 = 5;
  const setT = n => { T0 = n; dial.rotation.z = -n / 10 * Math.PI * 1.6 + Math.PI * 0.8; if (secTag) S.remove(secTag); secTag = words(`${n} s`, 1.4, [TX, TY - 2, 1.5], '#c62828', 180); S.add(secTag); };
  const PT = { KA1: ['A1', -1.3, 2.3], K15: ['15', 1.3, 2.3], K16: ['16', -1.6, -2.3], K18: ['18', 0, -2.3], KA2: ['A2', 1.6, -2.3] }, TS = {};
  Object.entries(PT).forEach(([id, [n, x, y]]) => { const q = screw([TX + x, TY + y, 1.25], 0.34, 0.12); TS[id] = q; S.add(rod(0.42, 0.04, M.brass(), [TX + x, TY + y, 1.2]), q, words(n, 1, [TX + x + 0.75, TY + y, 1.4], '#1d3a63', 120)); });
  // مصدر التحكم والمحايد
  const src = screw([-7.4, 0.9, 1.4], 0.4, 0.15); S.add(slab(2, 2, 1.2, 0.1, std(0x8c9499), [-7.4, 0.9, 0.3]), src, words('1 · من القاطع', 2.6, [-7, -0.6, 0.6], '#1d3a63', 220));
  const blue = std(0x2a62c8, { roughness: 0.4 });
  S.add(tube([[-8.6, 11.4, 1], [2, 11.4, 1], [4.4, 11, 1.4], [4.4, 8.2, 2]], 0.15, blue), tube([[-2.6, 11.4, 1], [-2, 11, 1.4], [-2, 8.2, 2]], 0.15, blue), words('N', 0.9, [-8.2, 12.2, 1], '#1d3a63', 90));
  const cb = breaker('C6'); cb.scale.setScalar(0.62); cb.position.set(-7.4, 4.2, 0.75); S.add(cb, tube([[-7.4, 2.2, 1.4], [-7.4, 1.5, 1.6], [-7.4, 0.9, 1.6]], 0.16, ctl(RED)), tube([[-7.4, 12.6, 1], [-7.4, 6.2, 1.4]], 0.16, std(0x7b4a26, { roughness: 0.45 })));
  // تغذية القدرة من القاطع الثلاثي (خارج الرسم) إلى 1 و3 و5
  K.forEach(p => [-1.32, -0.44, 0.44].forEach(x => S.add(tube([[p[0] + x, 13, 1], [p[0] + x, 9.6, 2.4], [p[0] + x, 7.6, 3.5], [p[0] + x, 6.65, 3.2]], 0.15, std(0x7b4a26, { roughness: 0.45 })))));
  S.add(words('من القاطع الثلاثي', 4.4, [0, 13.2, 1], '#1d3a63', 320));
  // المحرك 1 وK1 موصولان: الأحمر إلى العلبة، ومنها السلك إلى A1، وتثبيته 13-14
  const M1 = ctl(RED), M2 = ctl(), M3 = ctl(), feed = tube([[-7.4, 0.9, 1.6], [-6.8, -0.2, 1.4], [-5.4, -0.9, 1], [-4.8, -1.4, 0.6]], 0.16, M1), out = tube([[-2.6, -0.9, 0.6], [-1.2, 0.4, 2], [-0.9, 3, 2.4], [-1.2, 7.4, 3], [-3, 9, 3], [-4.4, 8.4, 2.4], [-4.4, 7.9, 2]], 0.15, M3), hold = tube([[-4.4, 7.9, 2.2], [-5.6, 8, 2.6], [-5.6, 5, 2.6], [-5.4, 2.6, 3], [-1.9, 3, 3.6], [-1.9, 3.4, 3.8]], 0.13, M3); S.add(feed, out, hold);
  // سلك التثبيت 2: من ضاغط الإيقاف إلى 13 في K1
  S.add(tube([[-2.4, -0.9, 0.6], [-0.6, 0, 2], [-0.35, 3, 2.8], [-0.45, 7.2, 3.4], [-1.3, 7.5, 3.6], [-1.88, 6.65, 3.2]], 0.13, M2));
  // القدرة: كبل بني من أسفل كل كونتاكتور إلى محركه، على الطرفين
  const brown = std(0x7b4a26, { roughness: 0.45 }), side = s => tube([[s * 3.2, 1.8, 2], [s * 4.4, 0.2, 0.8], [s * 7.4, -0.8, 0.5], [s * 8.3, -4, 0.5], [s * 8.3, -8.6, 0.5], [s * 6.4, -10, 1], [s * 4.6, -10, 2]], 0.3, brown);
  S.add(side(-1), side(1));
  const mot = [-4.4, 4.4].map((x, i) => { const o = motorUnit([0, 0, 0]); o.scale.setScalar(0.55); o.position.set(x, -13.5, 0.5); o.link('Y'); o.lid(true); S.add(o, words(`محرك ${i + 1}`, 3, [x, -17.6, 1], '#1d3a63', 240)); return o; });
  const Mw = [ctl(), ctl(), std(0x2a62c8, { roughness: 0.4 }), ctl()], Q = (x, y, z) => v3(K[0][0] + x, K[0][1] + y, z), P = (x, y, z) => v3(K[1][0] + x, K[1][1] + y, z);
  const mk = (id, k, m, root, home, lead, free, tag, name) => { const c = cord(S, { root, home, hue: 'R', lead, free, r: 0.15 }); c.body.material = m; return Object.assign(c, { id, k, tag, name }); };
  const wires = [mk('C3', 'CK', Mw[0], [-4.4, 7.9, 2.3], [-0.4, -0.2, 5], [1, -0.4, 0.6], [0.4, -1, 0.1], '3', 'الأسود 3 من A1 في K1'), mk('B3', 'CK', Mw[1], [-4.1, 7.9, 2.5], [1.4, 1.6, 5], [1, 0.1, 0.6], [0.4, -1, 0.1], '3', 'كبري أسود 3 من العقدة نفسها'), mk('CN', 'NU', Mw[2], [0.4, 11.4, 1], [6.8, 1.4, 5], [0, -0.3, 1], [0, -1, 0.1], 'N', 'الأزرق المحايد'), mk('C4', 'K4', Mw[3], [2, 7.9, 2.3], [7.6, -8.6, 5], [0, -0.2, 1], [0.2, -1, 0.1], '4', 'الأسود 4 من A1 في K2')];
  const at = (id, label, dir) => ({ id, tag: PT[id][0], label, dir, at: () => v3(TX + PT[id][1], TY + PT[id][2], 2), mark: () => v3(TX + PT[id][1], TY + PT[id][2] + Math.sign(PT[id][2]) * 1.6, 2) });
  const holes = [at('KA1', 'طرف ملف المؤقت A1', DN), at('K15', 'الطرف المشترك 15 في المؤقت', DN), at('K16', 'الطرف 16 في المؤقت', UP), at('K18', 'الطرف 18 في المؤقت', UP), at('KA2', 'طرف ملف المؤقت A2', UP)];
  // بعد وصول السلك إلى طرفه يمشي حول القطع: العلوية من فوق المؤقت، والسفلية تنزل من جانبه
  const way = (c, h) => { const [, x, y] = PT[h], n = wires.indexOf(c), z = 2.2 + n * 0.35; return y > 0 ? [[0, 1.2 - n * 0.3, z], [TX + x, -0.2 - n * 0.2, z]] : [[0, 1.2 - n * 0.3, z], [0.3 + n * 0.12, -5, z], [0.6 + n * 0.15, -8 - n * 0.3, z], [TX + x, -8 - n * 0.3, z]]; };
  wires.forEach(c => { const plain = c.draw; let shown = ''; c.draw = force => { const h = holes.find(q => q.id === c.at), done = h && c.tip.distanceTo(h.at()) < 0.05; if (!done) { plain(force || !!shown); shown = ''; return; } if (shown === h.id) return; shown = h.id; const end = c.tip.clone().addScaledVector(c.dir, -0.8); c.body.geometry.dispose(); c.body.geometry = new T.TubeGeometry(c.curve = new T.CatmullRomCurve3([c.root.clone(), ...way(c, h.id).map(q => v3(...q)), end, c.tip.clone()], false, 'catmullrom', 0.2), 90, 0.15, 10); c.end.position.copy(c.tip).addScaledVector(c.dir, 0.24); c.end.quaternion.setFromUnitVectors(UP, c.dir); }; });
  g.why = { 'CK>KA1': 'ملف المؤقت يأخذ من العقدة نفسها التي تغذي K1، فيبدأ العد لحظة عمل المحرك 1.', 'NU>KA2': 'الملف لا يعمل إلا بطرفين: الطور على A1 والمحايد على A2.', 'CK>K15': '15 هو المشترك، تدخل إليه الكهرباء وتنتظر انتهاء العد.', 'K4>K18': '18 لا يتصل بالمشترك إلا بعد انتهاء الزمن، ومنه إلى ملف K2.' };
  const WV = [0, -1, 17.5, 25], all = [...Object.values(TS), km[1].screws.A1, km[0].screws.A1];
  let st = {}, k = [0, 0], spinT = null, v = [0, 0], run_ = 0;
  const lights = () => { const b = st.b; M1.emissiveIntensity = b ? 0.75 : 0; M2.emissiveIntensity = b && !st.s1 ? 0.75 : 0; [M3, Mw[0], Mw[1]].forEach(q => { q.emissiveIntensity = k[0] ? 0.75 : 0; }); Mw[3].emissiveIntensity = k[1] ? 0.75 : 0; led[1].emissiveIntensity = k[1] ? 1 : 0; if (!k[0]) led[0].emissiveIntensity = 0; };
  const pull = (i, on, f) => { if (k[i] === on) { f?.(); return; } k[i] = on; lights(); g.hum(k[0] || k[1]); w.anim(0.12, q => { km[i].pull(on ? q : 1 - q); if (!i) aux.pull(on ? q : 1 - q); }, () => { g.sound('clack'); f?.(); }); };
  const spin = t => { const dt = Math.min(0.05, t - (spinT ?? t)); spinT = t; v = v.map((s, i) => s + ((k[i] ? 9 : 0) - s) * (1 - Math.exp(-dt * (k[i] ? 2.2 : 0.9)))); v.forEach((s, i) => { mot[i].spin.rotation.z -= s * dt; }); };
  const fix = on => wires.forEach(c => { c.show(true); c.at = on ? Object.keys(TIMED).find(h => TIMED[h] === c.id) : ''; if (on) { const h = holes.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); } else { c.tip.copy(c.home); c.dir.copy(c.free); } c.draw(1); });
  const reset = n => { w.lights(1); w.dimTo(0); w.tick = null; run_++; st = {}; k = [0, 0]; v = [0, 0]; km.forEach(q => q.pull(0)); aux.pull(0); fix(n > 0); all.forEach(s => s.turn(1)); setT(5); lights(); heads.forEach(h => { h.position.z = 2.2; }); cb.set(false); };

  const why = { name: 'لماذا مؤقت؟', enter() {
    reset(0); w.view(0, -3, 19, 34); g.notes(['K1 · موصول', () => v3(-3.2, 10, 4), 'src'], ['KT · المؤقت', () => v3(TX, 0.6, 3), 'org']);
    g.say('في التتابع اليدوي تضغط لكل محرك. وفي السيور نريد ضغطة واحدة: يدور الأول، وبعد ثوانٍ يدور الثاني وحده. من يعدّ الثواني؟', ['المؤقت', () => { g.sound('ok'); g.say('صحيح. المؤقت (Timer) من نوع التأخير عند التوصيل ON DELAY: يبدأ العد حين تصل الكهرباء إلى ملفه A1-A2، وبعد الزمن المضبوط ينقل تلامسه.', ['ما أطرافه؟', () => g.say('A1 وA2: ملفه. 15: المشترك. 16: متصل بالمشترك الآن NC. 18: يتصل بالمشترك بعد انتهاء الزمن NO. والقرص البرتقالي يضبط الزمن، وهنا 5 ثوانٍ (s).', ['إلى المخطط', g.next])]); }], ['الكونتاكتور', () => { g.sound('dead'); g.say('الكونتاكتور يجذب فورًا ولا ينتظر. نحتاج مؤقتًا يبدأ العد ثم ينقل تلامسه.', ['أعد الإجابة', () => why.enter()]); }]);
  } };
  const draw = { name: 'المخطط', enter() {
    reset(0); w.view(194.8, 0.4, 27.4, 22, true); PL.show({});
    const Q2 = [['الدائرة', 'إيقاف وتشغيل وتثبيت كما تعرف. ومن العقدة 3 ملفان معًا: K1 وKT.', {}, 'اضغط تشغيل'], ['يبدأ العد', 'جذب K1 ودار المحرك 1. والمؤقت يعدّ، وتلامسه 15-18 ما زال مفتوحًا.', { k1: 1 }, 'انتظر'], ['انتهى العد', 'أُغلق 15-18، فوصلت الكهرباء إلى K2 ودار المحرك 2.', { k1: 1, t: 1 }, 'اضغط إيقاف'], ['الإيقاف', 'سقط K1 وKT معًا، ففتح 15-18 وسقط K2. ويبدأ العد من الصفر في المرة القادمة.', { s1: 1 }, 'التالي'], ['ما لم نرسمه', 'الأوفرلود محذوف من الرسم للتبسيط، ولا يُحذف في الواقع.', {}, 'إلى اللوحة']];
    const step = i => { if (i === Q2.length) { g.next(); return; } const [n, x, o, b] = Q2[i]; if (i) g.sound('clack'); PL.show(o); g.say(`${i + 1} من ${Q2.length} · ${n}\n${x}`, [b, () => step(i + 1)]); }; step(0);
  } };
  const judge = c => { const r = timedVerdict(c); if (r.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نجرّب هذا التوصيل: نضغط التشغيل وننتظر العد…'); g.sound('breaker'); w.wait(1, () => { g.sound(r.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(r, 2)); }); };
  const wa = wiring(g, w, wires, holes, judge, { name: 'توصيل المؤقت', view: () => WV, reset() { reset(0); all.forEach(s => s.turn(0)); } });
  const go = wa.enter; wa.enter = () => { go(); g.notes(['القاطع مفصول. تأكد بالقياس قبل اللمس', () => v3(0, 10.4, 2), 'org']); };
  const tight = { name: 'شدّ الأطراف', enter() { reset(1); all.forEach(s => s.turn(0)); tighten(g, w, '', 'شدّ أطراف المؤقت والملفين.', all, () => WV).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(1); w.view(0, -3, 19, 34); w.tick = spin;
    const press = (n, label, say, f) => { g.targets([{ id: `b${n}`, label, at: () => v3(heads[n].x, -4.1, 3), tap() { g.targets([]); g.sound('contact'); heads[n].position.z = 1.95; f(); g.say(say, ['ارفع إصبعك', () => { heads[n].position.z = 2.2; }]); } }]); };
    const count = then => { const me = run_; const tick = left => { if (me !== run_ || !k[0]) return; if (!left) { led[0].emissiveIntensity = 1; pull(1, 1, then); return; } led[0].emissiveIntensity = left % 2; g.sound('pick'); g.say(`المؤقت يعدّ: بقي ${left} ثانية. المحرك 1 وحده يدور.`); w.wait(1, () => tick(left - 1)); }; tick(T0); };
    const start = (say, then) => { g.say(say); g.targets([{ id: 'b1', label: 'زر التشغيل', at: () => v3(heads[1].x, -4.1, 3), tap() { g.targets([]); g.sound('contact'); heads[1].position.z = 1.95; pull(0, 1, () => w.wait(0.3, () => { heads[1].position.z = 2.2; count(then); })); } }]); };
    const stop = (say, then) => { g.say(say); g.targets([{ id: 'b0', label: 'زر الإيقاف', at: () => v3(heads[0].x, -4.1, 3), tap() { g.targets([]); g.sound('contact'); heads[0].position.z = 1.95; run_++; pull(1, 0); pull(0, 0, () => w.wait(0.3, () => { heads[0].position.z = 2.2; then(); })); } }]); };
    g.say('ارفع القاطع.'); g.targets([{ id: 'cb', label: 'مقبض القاطع', at: () => v3(-7.4, 4.2, 3), tap() { g.targets([]); cb.set(true); st.b = 1; g.sound('breaker'); lights(); a(); } }]);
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
