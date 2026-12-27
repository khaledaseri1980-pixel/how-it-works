// المرحلة 9 من دوائر التحكم: التتابع الآلي. ضغطة واحدة تشغّل المحرك 1، ومؤقت مركّب على وجه K1 يشغّل المحرك 2 بعده. الأحكام في rules.js.
import { power, sheet } from './plan.js';
import { M, T, cord, group, rod, screw, slab, v3, words } from './scene.js';
import { ctl, guide, RED } from './control.js';
import { board, doorPanel, neutrals, wired } from './sequence.js';
import { TIMED, timedVerdict } from './rules.js';
import { tighten, wiring } from './levels.js';

const std = M.std, UP = v3(0, 1, 0), DN = v3(0, -1, 0);

/** المخطط: إيقاف، ثم تشغيل ومعه 13-14، ثم من العقدة 3: ملف K1، وتلامس المؤقت 67-68 إلى ملف K2. */
function plan(S, X) {
  const d = sheet(S, X, 17, 22), pw = power(S, X, 17, 22, 0.4, ['K1', 'K2']), a = -4.8, h = -1.8, k = 3.6;
  d.end('L', a, 10.8); d.wire('L', [a, 10.6], [a, 10.1]); d.contact('cb', a, 9.5, { act: 'cut', name: 'C6', t: ['1', '2'] });
  d.wire('1', [a, 8.9], [a, 6.6]); d.contact('s1', a, 6, { kind: 'nc', act: 'push', name: 'STOP', hue: '#ff8a8a', t: ['1', '2'] });
  d.wire('2', [a, 5.4], [a, 3]); d.wire('2', [a, 4.2], [h, 4.2], [h, 3]); d.dot('2', a, 4.2);
  d.contact('p1', a, 2.4, { act: 'push', name: 'START', hue: '#7fe0a0', t: ['3', '4'] }); d.contact('h1', h, 2.4, { name: 'K1', t: ['13', '14'] });
  d.wire('3', [a, 1.8], [a, -5]); d.wire('3', [h, 1.8], [h, 0.8], [a, 0.8]); d.dot('3', a, 0.8);
  d.wire('3', [a, 0], [k, 0], [k, -1.6]); d.dot('3', a, 0);
  d.contact('kt', k, -2.2, { act: 'delay', name: 'K1', hue: '#ffc27a', t: ['67', '68'] }); d.wire('4', [k, -2.8], [k, -5]);
  d.coil('k1', a, -5.6, 'K1'); d.coil('k2', k, -5.6, 'K2');
  d.wire('N', [a, -6.2], [a, -8.4], [k, -8.4], [k, -6.2]); d.end('N', -7, -8.4); d.wire('N', [-6.8, -8.4], [a, -8.4]); d.dot('N', a, -8.4);
  d.num('1', a - 0.7, 7.5); d.num('2', a - 0.7, 4.55); d.num('3', a - 0.7, -1.8); d.num('4', k - 0.7, -3.9);
  return { show({ s1, p1, k1, t: done }) { const l1 = !s1, l3 = l1 && (p1 || k1), m = l3 && done; d.show({ L: 1, 1: 1, 2: l1, 3: l3, 4: m }, { cb: 1, s1: !s1, p1, h1: k1, kt: m }, { k1: l3, k2: m }); pw.show([l3, m]); } };
}

/** مؤقت يُركّب على وجه الكونتاكتور: قرص للزمن، وتلامس مغلق 55-56، وتلامس مفتوح 67-68. لا ملف له: يدفعه الكونتاكتور نفسه. */
export function headTimer() {
  const g = group(slab(3.6, 2.5, 2.3, 0.1, std(0xe9e6dc, { roughness: 0.45 }), [0, 0, 0]), rod(0.74, 0.12, std(0xffffff), [0, 0, 2.34]), words('ON DELAY', 1.05, [0, 1.02, 2.32], '#1d3a63', 170), ...[-1, 1].map(s => slab(0.12, 0.8, 0.5, 0.03, M.dark(), [s * 1.84, 0, 0.1]))), knob = group(rod(0.52, 0.45, std(0x2f6db5, { roughness: 0.4 }), [0, 0, 2.55]), slab(0.1, 0.42, 0.04, 0.02, std(0xffffff), [0, 0.25, 2.78], [], 0.005)), scr = {}, m = M.orange(), flag = slab(0.26, 0.26, 0.2, 0.04, m, [-0.55, -1, 2.2]);
  for (let i = 0; i < 9; i++) { const a = 2.36 - i * 0.59; g.add(rod(0.035, 0.03, M.dark(), [0.65 * Math.sin(-a), 0.65 * Math.cos(a), 2.41])); }
  [['55', 'NC', -1.3, 1], ['56', 'NC', -1.3, -1], ['67', 'NO', 1.3, 1], ['68', 'NO', 1.3, -1]].forEach(([n, k, x, y]) => { const q = screw([x, y * 0.84, 2.36], 0.24, 0.12); scr[n] = q; g.add(rod(0.3, 0.03, M.dark(), [x, y * 0.84, 2.33]), q, rod(0.2, 0.06, M.dark(), [x, y * 1.24, 1.5], 'y'), words(n + k, 0.86, [x, y * 0.32, 2.32], k === 'NC' ? '#b3261e' : '#1d3a63', 150)); });
  g.add(knob, flag); let tag = null;
  return Object.assign(g, { scr, set(n) { knob.rotation.z = 2.36 - n / 30 * 4.72; if (tag) g.remove(tag); tag = words(`${n} s`, 0.75, [0.1, -0.99, 2.32], '#c62828', 170); g.add(tag); }, done(k) { flag.position.z = 2.2 + (k ? 0.2 : 0); m.color.set(k ? 0x2fae5a : 0xf28c1e); } });
}

const aGame = (g, w) => {
  const S = w.S, PL = plan(S, 200); g.room = { live() {}, view() {} };
  const B = board(S), { C, cb, K, km, aux, mot } = B; neutrals(S);
  const DP = doorPanel(S, C, [['المحركان 1 و2', [28.6, 32.6]]]), heads = DP.sets[0];
  // المؤقت مكان النقاط المساعدة على وجه K1
  S.remove(aux); const TB = headTimer(), TS = TB.scr, on = v3(K[0][0], K[0][1], K[0][2] + 3.6), away = v3(K[0][0] + 3.4, K[0][1] - 1, 12); S.add(TB); let T0 = 5; const setT = n => { T0 = n; TB.set(n); };
  const { M1, M2, M3 } = wired(S, C); DP.join(heads, 0, [M1, M2, M3]);
  const Mw = [ctl(), ctl()];
  const mk = (id, k, m, root, home, lead, free, tag, name) => { const c = cord(S, { root, home, hue: 'R', lead, free, r: 0.15 }); c.body.material = m; return Object.assign(c, { id, k, tag, name }); };
  const wires = [mk('B3', 'CK', Mw[0], [-7.2, -4.12, 2.3], [-10.2, -3.4, 5.6], [-0.6, 0.3, 1], [0.2, -1, 0.1], '3', 'الأسود 3 من A1 في K1'), mk('C4', 'K4', Mw[1], [2.8, -4.12, 2.3], [-0.6, -10.4, 6], [-0.4, 0.6, 1], [-1, 0.2, 0.1], '4', 'الأسود 4 من A1 في K2')];
  const at = (id, tag, label, x, y) => ({ id, tag, label, dir: y > 0 ? DN : UP, at: () => v3(on.x + x, on.y + y * 1.25, on.z + 1.5), mark: () => v3(on.x + x * 1.25, on.y + y * 2.5, on.z + 1.5) });
  const holes = [at('H55', '55', 'الطرف 55 في المؤقت', -1.3, 1), at('H56', '56', 'الطرف 56 في المؤقت', -1.3, -1), at('H67', '67', 'الطرف 67 في المؤقت', 1.3, 1), at('H68', '68', 'الطرف 68 في المؤقت', 1.3, -1)];
  // من A1 إلى المجرى العلوي ثم 67. ومن K2 في المجاري إلى 68
  guide(wires[0], holes[2], [[-7.2, -3.7, 2.1], [-8.1, -3.7, 2.1], [-8.1, -1.75, 1.2], [-4, -1.75, 1.2], [-4, -2.3, 3.4], [-4.7, -4, on.z + 1.5]], 0.5);
  guide(wires[1], holes[3], [[2.8, -3.2, 1.7], [2.35, -2.5, 1.2], [-0.3, -2.5, 1.2], [-0.3, -11.4, 1.9], [-3.5, -11.4, 1.9], [-3.5, -10.6, 4.2], [-4.7, -9.8, on.z + 1.5]], 0.5);
  g.why = { 'CK>H67': 'السلك 3 حيّ ما دام K1 جاذبًا. يصل إلى 67 وينتظر انتهاء العد.', 'K4>H68': '67-68 مفتوح، ولا يُغلق إلا بعد الزمن. ومن 68 إلى ملف K2.' };
  const WV = [-1.8, -6.6, 22, 17], ts = ['67', '68'].map(q => TS[q]), as = [km[0].screws.A1, km[1].screws.A1], all = [...ts, ...as];
  let st = {}, k = [0, 0], spinT = null, v = [0, 0], run_ = 0;
  const lights = () => { const b = st.b; M1.emissiveIntensity = b ? 0.75 : 0; M2.emissiveIntensity = b && !st.s1 ? 0.75 : 0; [M3, Mw[0]].forEach(q => { q.emissiveIntensity = k[0] ? 0.75 : 0; }); Mw[1].emissiveIntensity = k[1] ? 0.75 : 0; if (!k[0]) TB.done(0); };
  const pull = (i, on, f) => { if (k[i] === on) { f?.(); return; } k[i] = on; lights(); g.hum(k[0] || k[1]); w.anim(0.12, q => { km[i].pull(on ? q : 1 - q); }, () => { g.sound('clack'); f?.(); }); };
  const spin = t => { const dt = Math.min(0.05, t - (spinT ?? t)); spinT = t; v = v.map((s, i) => s + ((k[i] ? 9 : 0) - s) * (1 - Math.exp(-dt * (k[i] ? 2.2 : 0.9)))); v.forEach((s, i) => { mot[i].spin.rotation.z -= s * dt; }); };
  const fix = on => wires.forEach(c => { c.show(true); c.at = on ? Object.keys(TIMED).find(h => TIMED[h] === c.id) : ''; if (on) { const h = holes.find(q => q.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir); } else { c.tip.copy(c.home); c.dir.copy(c.free); } c.draw(1); });
  const reset = n => { w.lights(1); w.dimTo(0); w.tick = null; run_++; st = {}; k = [0, 0]; v = [0, 0]; km.forEach(q => q.pull(0)); fix(n > 0); TB.visible = true; TB.position.copy(on); TB.done(0); all.forEach(s => s.turn(1)); setT(5); lights(); heads.forEach(h => h.push(0)); DP.turn(1.25); DP.glass(1); cb.set(false); };

  const why = { name: 'لماذا مؤقت؟', enter() {
    reset(0); DP.turn(Math.PI); DP.glass(0.16); w.view(-1, -13, 35, 53); g.notes(['K1 · موصول', () => v3(-6, -3, 6), 'src'], ['K2 · ينتظر', () => v3(4, -3, 6), 'org']); TB.visible = false; wires.forEach(c => c.show(false));
    g.say('في التتابع اليدوي تضغط لكل محرك. وفي السيور نريد ضغطة واحدة: يدور الأول، وبعد ثوانٍ يدور الثاني وحده. من يعدّ الثواني؟', ['المؤقت', () => { g.sound('ok'); g.say('المؤقت المركّب على الكونتاكتور:\nيُركّب على وجه الكونتاكتور، مثل النقاط المساعدة.\nلا ملف له ولا تغذية: حين يجذب K1 يدفعه معه، فيبدأ العد.\nنوعه ON DELAY: يتأخر عند التشغيل، ويرجع فورًا عند الإيقاف.', ['ما أطرافه؟', () => g.say('أطراف المؤقت:\n55-56: مغلق NC، ويفتح بعد الزمن.\n67-68: مفتوح NO، ويُغلق بعد الزمن. وهو الذي نحتاجه.\nالقرص يضبط الزمن، وهنا 5 ثوانٍ (s).\nويوجد مؤقت آخر يُركّب على السكة، وله ملف A1-A2.', ['إلى المخطط', g.next])]); }], ['الكونتاكتور', () => { g.sound('dead'); g.say('الكونتاكتور يجذب فورًا ولا ينتظر. نحتاج مؤقتًا يبدأ العد ثم ينقل تلامسه.', ['أعد الإجابة', () => why.enter()]); }]);
  } };
  const draw = { name: 'المخطط', enter() {
    reset(0); w.view(194.8, 0.4, 27.4, 22, true); PL.show({});
    const Q2 = [['الدائرة', 'إيقاف وتشغيل وتثبيت كما تعرف. والجديد: التلامس المؤقت 67-68، وهو مركّب على K1، في طريق ملف K2.', {}, 'اضغط تشغيل'], ['يبدأ العد', 'جذب K1 ودار المحرك 1. ودفع المؤقت معه فبدأ العد، وتلامسه 67-68 ما زال مفتوحًا.', { k1: 1 }, 'انتظر'], ['انتهى العد', 'أُغلق 67-68، فوصلت الكهرباء إلى K2 ودار المحرك 2.', { k1: 1, t: 1 }, 'اضغط إيقاف'], ['الإيقاف', 'سقط K1، ففتح 67-68 فورًا وسقط K2. ويبدأ العد من الصفر في المرة القادمة.', { s1: 1 }, 'التالي'], ['ما لم نرسمه', 'الأوفرلود محذوف من الرسم للتبسيط، ولا يُحذف في الواقع.', {}, 'إلى اللوحة']];
    const step = i => { if (i === Q2.length) { g.next(); return; } const [n, x, o, b] = Q2[i]; if (i) g.sound('clack'); PL.show(o); g.say(`${i + 1} من ${Q2.length} · ${n}\n${x}`, [b, () => step(i + 1)]); }; step(0);
  } };
  const judge = c => { const r = timedVerdict(c); if (r.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.targets([]); g.say('نجرّب هذا التوصيل: نضغط التشغيل وننتظر العد…'); g.sound('breaker'); w.wait(1, () => { g.sound(r.kind === 'dead' ? 'dead' : 'clack'); w.wait(0.7, () => g.fail(r, 3)); }); };
  const mount = { name: 'تركيب المؤقت', enter() {
    reset(0); wires.forEach(c => c.show(false)); w.view(-4.4, -7.2, 13, 12); TB.position.copy(away); g.notes(['القاطع مفصول', () => v3(-2, -2.4, 3), 'org']);
    g.say('المؤقت أمام K1. اضغط عليه لتركّبه على وجه الكونتاكتور.'); g.targets([{ id: 'tb', label: 'المؤقت', at: () => TB.position.clone().add(v3(0, 0, 2.8)), tap() { g.targets([]); g.sound('pick'); const a = away.clone(), b = on.clone().add(v3(0, 0.9, 0.5)); w.anim(0.9, q => TB.position.lerpVectors(a, b, q), () => w.anim(0.3, q => TB.position.lerpVectors(b, on, q), () => { g.sound('snap'); g.say('ثبت المؤقت:\nضعه على الوجه ثم اسحبه حتى يطقّ في مجراه.\nصار مرتبطًا بالجزء المتحرك في K1، فلا يحتاج سلكًا ليبدأ العد.\nيأخذ مكان النقاط المساعدة على الوجه. وتوجد نقاط مساعدة أخرى تُركّب على الجانب.', ['إلى التوصيل', g.next]); })); } }]);
  } };
  const wa = wiring(g, w, wires, holes, judge, { name: 'توصيل المؤقت', view: () => WV, reset() { reset(0); all.forEach(s => s.turn(0)); } });
  const go = wa.enter; wa.enter = () => { go(); g.notes(['القاطع مفصول. تأكد بالقياس قبل اللمس', () => v3(-2, 3.5, 3), 'org']); };
  const tight = { name: 'شدّ الأطراف', enter() { reset(1); all.forEach(s => s.turn(0)); tighten(g, w, '', 'شدّ طرفي المؤقت أولًا.', ts, () => [K[0][0], K[0][1], 9, 9], () => tighten(g, w, '', 'والآن طرفا الملفين A1 في K1 وK2.', as, () => [-1.5, -5, 15, 13]).enter()).enter(); } };
  const run = { name: 'التشغيل', enter() {
    reset(1); w.view(-1, -13, 35, 53); w.tick = spin;
    const count = then => { const me = run_; const tick = left => { if (me !== run_ || !k[0]) return; if (!left) { TB.done(1); pull(1, 1, then); return; } g.sound('pick'); g.say(`المؤقت يعدّ: بقي ${left > 2 ? `${left} ثوانٍ` : left > 1 ? 'ثانيتان' : 'ثانية واحدة'}. المحرك 1 وحده يدور.`); w.wait(1, () => tick(left - 1)); }; tick(T0); };
    const start = (say, then) => { g.say(say); g.targets([{ id: 'b1', label: 'زر التشغيل', at: heads[1].at, tap() { g.targets([]); g.sound('contact'); heads[1].push(1); pull(0, 1, () => w.wait(0.3, () => { heads[1].push(0); count(then); })); } }]); };
    const stop = (say, then) => { g.say(say); g.targets([{ id: 'b0', label: 'زر الإيقاف', at: heads[0].at, tap() { g.targets([]); g.sound('contact'); heads[0].push(1); run_++; pull(1, 0); pull(0, 0, () => w.wait(0.3, () => { heads[0].push(0); then(); })); } }]); };
    g.say('الضاغطان على الباب، وأسلاكهما تصل عبر الكنكتور الجانبي. نغلق الباب، ونراه شفافًا لتتابع ما خلفه.', ['أغلق الباب', () => { g.targets([]); g.say('…'); DP.swing(w, Math.PI, () => { DP.glass(0.16); g.sound('snap'); up(); }); }]);
    const up = () => { g.say('ارفع القاطع.'); g.targets([{ id: 'cb', label: 'مقبض القاطع', at: () => v3(-3, 6, 4), tap() { g.targets([]); cb.set(true); st.b = 1; g.sound('breaker'); lights(); a(); } }]); };
    const a = () => start('اضغط التشغيل ضغطة واحدة، ثم راقب.', () => g.say('انتهى العد: أغلق 67-68 فجذب K2 دون أن تضغط شيئًا.', ['التالي', b]));
    const b = () => stop('اضغط الإيقاف.', () => g.say('توقف المحركان معًا.', ['التالي', c]));
    const c = () => g.say('أدر قرص المؤقت. كم تريد أن يتأخر المحرك 2؟', ['3 ثوانٍ', () => d(3)], ['8 ثوانٍ', () => d(8)]);
    const d = n => { setT(n); g.sound('contact'); start(`ضُبط على ${n} ثوانٍ. اضغط التشغيل.`, () => g.say(`تأخر ${n} ثوانٍ كما ضبطت.`, ['التالي', e])); };
    const e = () => stop('اضغط الإيقاف.', () => g.win({ title: 'التتابع الآلي يعمل', text: 'ضغطة واحدة: المحرك 1 فورًا، وبعد زمن المؤقت يعمل المحرك 2 عبر 67-68. وإيقاف واحد يوقف الاثنين.' }));
  } };
  const plain = s => { const f = s.enter; s.enter = () => { g.notes(); g.meter(); w.tick = null; run_++; f(); }; return s; };
  return [why, draw, mount, wa, tight, run].map(plain);
};
export const TIMER = { autoseq: { holes: [], build: aGame } };
