// «التحكم الذكي بالمنزل»: اللمبة والمقبس والأشعة تحت الحمراء والستارة. الجوال شاشة وهمية (g.phone)، ولا يتحكم في أي جهاز حقيقي.
// النماذج عامة: وحدة ريليه بخمسة أطراف، ومقبس 13 أمبير، ووحدة أشعة 38 كيلوهرتز، ووحدة ستارة بخرجين. والأحكام في rules.js.
import { M, T, group, orb, rod, slab, v3, words } from './scene.js';
import { curtainVerdict, smartPlugCheck, smartVerdict } from './rules.js';
import { BLU, CY, GRN, HUES, LZ, P0, YEL, block, circuit } from './levels.js';
import { SRC, broke, unit } from './more.js';
import { face, ground, kit, lum, note, pages, plug, quiz, stick, wire } from './story.js';

const Z = -0.8, FY = -14;
const lead = (x, y = 1.25) => ({ root: [x * 0.45, 2.1, 0], home: [x * 1.12, y + 0.45, 1.8], lead: [x * 0.2, -0.1, 1], free: [0, -1, 0.1] });
const way = k => (n, h, p) => { k.run(h === 'E' ? 0.17 : 0.2, M.std(HUES[h]), p); k.stream(n, h === 'N' ? BLU : h === 'E' ? GRN : YEL, p.map(q => [q[0], q[1], q[2] + 0.4]), h === 'N', h === 'E'); };
/** إضافة جهاز إلى التطبيق: بحث، ثم اختيار الشبكة. */
function pair(g, name, end) {
  const net = msg => { g.say(msg || 'اختر شبكة البيت. يعطي التطبيق الجهاز اسم الشبكة وكلمة مرورها، فيتصل بها وحده بعد ذلك.');
    g.phone({ title: 'اختر الشبكة', rows: [{ b: 'بيتي 5G', f() { g.sound('warn'); net('لم يتصل. أغلب أجهزة المنزل الذكي لا تلتقط إلا شبكة 2.4 جيجاهرتز، فهي أبطأ لكنها تعبر الجدران أفضل. اختر الثانية.'); } }, { b: 'بيتي 2.4G', f() { g.sound('ok'); g.phone({ title: name, rows: [{ t: 'متصل ✓' }] }); g.say('اتصل الجهاز بالشبكة، وظهر في التطبيق.', ['تابع', end]); } }] }); };
  g.say(`${name}: لمبة الحالة تومض، أي أن القطعة تنتظر من يعرّفها على الشبكة. افتح التطبيق في الجوال وابحث عنها.`);
  g.phone({ title: 'أجهزتي', rows: [{ t: 'لا أجهزة بعد' }, { b: 'ابحث عن جهاز', f() { g.sound('beep'); g.say('وجدها التطبيق. المس اسمها لإضافتها.'); g.phone({ title: 'أجهزة قريبة', rows: [{ b: name, f: () => net() }] }); } }] });
}

/* ================= اللمبة الذكية ================= */
const MY = 8.6;
function relayPart() {
  const b = block(['N', 'L', 'L', 'SW', 'O'], 0.94, 0.15, 0.55, M.std(0x23262c)), led = lum(0x123a5a, 0x3fb4ff);
  const g = group(slab(6, 5.4, 0.2, 0.2, M.std(0xd5d9dc)), slab(6.2, 5.6, 1.4, 0.3, M.std(0xd5d9dc), [0, 0, 0], [[0, 0, 5.7, 5.1, 0.2]], 0.06), slab(5.1, 2.9, 0.4, 0.4, M.std(0x23262c), [0, -0.75, 0.2]), b.g, words('Wi-Fi RELAY  16 A', 3.6, [0, -1.5, 0.63], '#dfe9f5', 360), orb(0.13, led, [2.1, -1.5, 0.62]));
  const lid = group(slab(6.3, 5.7, 0.35, 0.35, M.white(), [0, 0, 0], [], 0.1), words('Wi-Fi RELAY', 3, [0, 0, 0.38], '#1d3a63'));
  return { g, b, on: k => led.on(k), led, leads: { N: lead(-2.1), L: lead(-1.05, 1.7), L2: lead(0), SW: lead(1.05, 1.7), K: lead(2.1) }, lids: [{ o: lid, text: 'أغلق علبة الوحدة بغطائها.', from: [0.8, -6.4, 2], to: [0, 0, 1.4] }] };
}
const lightGame = (g, w) => {
  const part = relayPart(), LX = 11, plan = { frame: [3.6, 1.6, 31, 32], build(k) {
    k.door(-11.4); const go = way(k), top = MY + 1.8;
    go('L', 'L', k.from(-0.8, -1, 14.85, Z, top)); go('N', 'N', k.from(-0.3, -1.9, 14.1, Z, top)); go('L2', 'L', [[-0.5, MY - 1.4, Z], [-0.5, 1.25, Z]]); go('SW', 'B', [[0.5, 1.25, Z], [0.5, MY - 1.4, Z]]);
    go('K', 'K', [[1.7, top, Z], [1.7, CY + 1, Z], [LX - 0.3, CY + 1, Z], [LX - 0.3, CY + 1, LZ], [LX - 0.3, CY + 0.1, LZ]]); go('NL', 'N', [[P0[0] - 0.3, 0, Z], [P0[0] - 0.3, CY + 1.8, Z], [LX + 0.3, CY + 1.8, Z], [LX + 0.3, CY + 1.8, LZ], [LX + 0.3, CY + 0.1, LZ]]);
    const s = k.bulbAt(LX); return s;
  } };
  return circuit(g, w, {
    plan, feed: 0, show: ['L', 'K', 'NL'],
    stations: [
      { make: unit, part, name: 'وحدة الـWi-Fi', x: 0, y: MY, view: [0, MY + 0.2, 8.6, 9.6], terms: [['rN', 'N', 'الطرف N'], ['r1', 'L', 'الطرف L الأول'], ['r2', 'L', 'الطرف L الثاني'], ['rS', 'SW', 'الطرف SW'], ['rO', 'O', 'الطرف O']], cords: ['N', 'L', 'L2', 'SW', 'K'], notes: [['SW: من المفتاح    O: إلى اللمبة', 0.4, -3.3, 'org']] },
      { kind: 'one', name: 'المفتاح', x: 0, y: 0, terms: [['sC', 'COM', 'الطرف COM'], ['s1', 'L1', 'الطرف L1']], cords: ['L2', 'SW'], notes: [['البني والأسود: كلاهما\nمن الوحدة فوقه', 0.1, 1.9, 'src']] }],
    intro: 'لمبة ومفتاح عادي. سنضيف بينهما وحدة Wi-Fi صغيرة، فتشغّل اللمبة من الجوال، ويبقى المفتاح يعمل كما كان.\nنماذج الوحدات تختلف: هذا النموذج يحتاج محايدًا ويخرج الطور من O. وبعضها له نقطتا ريليه منفصلتان. اتبع مخطط وحدتك دائمًا.',
    notes: [SRC, ['وحدة الـWi-Fi', 2.6, 4.7], ['المفتاح', 0.4, -3], ['اللمبة', LX, 8.4, LZ]],
    why: { 'N>rN': 'الأزرق في N: يكمل دائرة الوحدة نفسها، فتبقى تسمع الشبكة طوال الوقت.', 'L>r1': 'البني في L: يغذي الوحدة، ومنه تأخذ اللمبة كهرباءها.', 'L>r2': 'البني في L: الطرفان L متصلان في الداخل، فأيهما اخترت صحيح.', 'L2>r2': 'البني الثاني في L الآخر: يأخذ الطور نفسه وينزل به إلى المفتاح.', 'L2>r1': 'البني الثاني في L: الطرفان متصلان في الداخل، فلا فرق.', 'SW>rS': 'الأسود في SW: يحمل خبر الضغطة فقط، وتياره ضئيل جدًا.', 'K>rO': 'البرتقالي في O: خرج الريليه إلى اللمبة.',
      'L2>sC': 'البني في COM: يدخل الطور إلى المفتاح.', 'SW>s1': 'الأسود في L1: يعود إلى SW في الوحدة.', 'L2>s1': 'البني في L1: يعمل هكذا أيضًا، لأن المفتاح يصل بين السلكين فقط.', 'SW>sC': 'الأسود في COM: يعمل هكذا أيضًا، لأن المفتاح يصل بين السلكين فقط.' },
    judge: smartVerdict, fault: broke(plan, [0, MY, 2], 'نرفع القاطع، ثم نجرّب الجوال والمفتاح…'),
    test({ g, w, R, ds }) {
      const sw = ds[1]; let on = false, net = true, step = 0, tries = 0; part.on(1);
      const show = () => { R.lamp(on ? 1 : 0); R.live(on ? ['L', 'K', 'NL'] : ['L', 'N']); }, flip = () => { on = !on; g.sound('contact'); show(); };
      const app = () => g.phone({ title: 'لمبة الصالة', net, rows: [{ t: net ? (on ? 'مضاءة' : 'مطفأة') : 'لا يوجد اتصال', s: '' }, { b: on ? 'أطفئ' : 'شغّل', on, off: !net, f() { flip(); app(); if (step === 0 && ++tries === 2) { step = 1; g.say('الجوال أرسل الأمر عبر الشبكة، فأغلق الريليه نقطته. الآن جرّب مفتاح الجدار.'); wall(); } else if (step === 0) g.say('أضاءت من الجوال. وسمعت نقرة الريليه داخل الوحدة. أطفئها.'); else if (step === 2) g.say('الجوال والمفتاح يتحكمان في الريليه نفسه، فآخر أمر هو الذي ينفذ.', ['تابع', cut]); } }] });
      const wall = () => g.targets([{ id: 'sw', label: 'مفتاح الجدار', big: true, at: sw.knob, tap() { sw.set(!sw.on); g.sound('rocker'); w.wait(0.15, () => { flip(); app(); });
        if (step === 1) { step = 2; g.say('عمل المفتاح أيضًا! لا يقطع تيار اللمبة، بل يخبر الوحدة، فتعكس حالها. وظهر التغيير في الجوال. شغّلها الآن من الجوال مرة أخرى.'); }
        else if (step === 3) { step = 4; g.targets([]); w.wait(1.6, last); } } }]);
      const cut = () => { step = 3; net = false; app(); g.sound('dead'); g.say('انقطعت شبكة الـWi-Fi، فصار الجوال بلا فائدة. جرّب مفتاح الجدار.'); wall(); };
      const last = () => quiz(g, 'عمل المفتاح والشبكة مقطوعة. لماذا؟', [['لأنه موصول باللمبة مباشرة', 0, 'سلكه يذهب إلى SW في الوحدة، لا إلى اللمبة.'], ['لأنه موصول بالوحدة بسلك', 1, 'صحيح. الخبر يصل بالسلك لا بالشبكة. لهذا نختار وحدة تترك المفتاح القديم يعمل.']], () => { w.xray(0); R.live([]); g.win({ title: 'لمبة بطريقين', text: 'من الجوال ومن الجدار. وحد هذه الوحدة 16 أمبير، فلا تضعها على سخان أو مكيف كبير دون قراءة مواصفاتها. وهذه محاكاة: التوصيل الحقيقي يعمله كهربائي.' }); });
      R.lamp(0); w.xray(1); w.dimTo(0.45); g.notes(); pair(g, 'وحدة الصالة', () => { app(); g.say('شغّل اللمبة من الجوال.'); show(); });
    },
  });
};

/* ================= المقبس الذكي ================= */
/** مروحة طاولة. spin(زاوية). */
function tableFan() {
  const hub = group(orb(0.45, M.navy())), cage = new T.Group(), m = M.steel(); for (let i = 0; i < 4; i++) { const b = slab(0.95, 1.7, 0.08, 0.4, M.std(0x5fa8dc, { roughness: 0.3 }), [0, 1.15, 0]); b.rotation.y = 0.45; const a = group(b); a.rotation.z = i * Math.PI / 2; hub.add(a); }
  for (const [r, z] of [[2.25, 0], [2.1, 0.45], [1.3, 0.6]]) { const o = new T.Mesh(new T.TorusGeometry(r, 0.06, 8, 48), m); o.position.z = z; cage.add(o); } for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, s = stick([Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.68], [Math.cos(a) * 2.25, Math.sin(a) * 2.25, 0], 0.03, m); cage.add(s); }
  const key = slab(0.5, 0.35, 0.25, 0.08, M.orange(), [0, 0.45, 1]), head = group(hub, cage, rod(0.7, 1, M.white(), [0, 0, -0.6])); head.position.y = 4.6;
  const g = group(rod(1.5, 0.5, M.white(), [0, 0.25, 0], 'y', 1.7), rod(0.2, 2.6, M.white(), [0, 1.7, -0.3], 'y'), key, head); g.hub = hub; g.key = key; return g;
}
const DEV = { fan: ['المروحة', 50, true, -7.4], heater: ['المدفأة', 3000, false, -2.4], fridge: ['الثلاجة', 150, true, 3], washer: ['الغسالة', 2100, true, 8.4] };
const NO = { heater: 'المدفأة 3000 واط، والتيار 13 أمبير تقريبًا: تتجاوز حد هذا المقبس 2990 واط. وتعمل ساعات متصلة، فتسخن نقطة الريليه وقد تلتحم، فلا يطفئها الجوال أبدًا.', fridge: 'الثلاجة فيها محرك. حين يبدأ يسحب أضعاف تياره لحظات، فيُتلف نقطة الريليه. ولو انطفأت بالخطأ فسد الطعام.', washer: 'الغسالة فيها محرك كبير وسخان ماء. دليل هذا المقبس يمنعها، ولا يصح أن تعمل وحدها ولا أحد في البيت.' };
function plugScene(g, w) {
  const S = w.S, F = -6, SX = 0, SY = 3, table = group(slab(9, 0.4, 4, 0.1, M.std(0x9a7350), [6.6, F + 4.6, 0.6]), ...[2.8, 10.4].map(x => slab(0.4, 4.6, 0.4, 0.05, M.std(0x7a5a3e), [x, F + 2.3, 2]))); const wallFace = face(SX, SY); ground(S, F); S.add(wallFace, table);
  const fan = tableFan(); fan.position.set(6.4, F + 5, 2.4); const led = lum(0x123a5a, 0x3fb4ff), sp = group(slab(2.5, 2.8, 1.5, 0.35, M.white(), [0, 0, 0], [], 0.12), ...[[0, 0.6, 0.2, 0.42], [-0.45, -0.1, 0.38, 0.18], [0.45, -0.1, 0.38, 0.18]].map(([a, b, c, d]) => slab(c, d, 0.03, 0.02, M.dark(), [a, b, 1.49], [], 0.005)), rod(0.2, 0.08, led, [0.85, 1.05, 1.5]), words('13 A   Wi-Fi', 1.5, [0, -0.95, 1.52], '#1d3a63'));
  const pg = plug(), coil = wire([[0, SY - 1.4, 2.4], [0.2, -1.6, 2.6], [2.4, -2.9, 2.4], [4.6, -1.3, 2.2], [6.2, -0.7, 1]]); S.add(fan, sp, pg, coil);
  const rest = Object.fromEntries(Object.entries({ heater: kit.heater(), fridge: kit.fridge(), washer: kit.washer(), fan: tableFan() }).map(([k, o]) => { o.position.set(DEV[k][3], F, 2); o.scale.setScalar(k === 'fridge' ? 0.8 : 0.9); S.add(o); return [k, o]; }));
  let speed = 0; const tick = w.tick; let was = 0; w.tick = t => { tick?.(t); const dt = Math.min(0.05, t - was); was = t; speed += ((A.run ? 1 : 0) - speed) * Math.min(1, dt * 1.6); fan.hub.rotation.z -= dt * speed * (w.still ? 1.2 : 14); };
  const A = { run: false, F, SX, SY, fan, sp, pg, coil, led, rest, base(stage) { w.clear(); g.targets([]); g.notes(); g.meter(); g.phone(); w.lights(1); w.dimTo(0); A.run = false; const pick = stage === 'pick'; Object.values(rest).forEach(o => { o.visible = pick; }); fan.visible = table.visible = wallFace.visible = !pick; sp.position.set(SX, SY, 0.45); sp.visible = stage === 'on'; pg.visible = coil.visible = stage === 'on'; pg.position.set(SX, SY + 0.2, 1.95); led.on(stage === 'on' ? 1 : 0); fan.key.position.x = -0.35; } };
  return A;
}
const plugGame = (g, w) => {
  const A = plugScene(g, w), V = [3.4, 0.6, 17, 16], at = (x, y, z = 2.4) => () => v3(x, y, z); let on = false, net = true, own = false;
  const sync = () => { A.run = on && own; A.led.on(on ? 1 : 0.15); g.meter(on && own ? '50 W' : '0 W', on && own ? 'نحو 0.2 أمبير' : 'لا سحب', 1); };
  return [
    { name: 'الشرح', enter() { A.base(); A.sp.visible = true; A.sp.position.set(-4.2, 3, 1); w.view(1.4, 0.8, 20, 16, g.first); g.notes(note('مقبس الجدار', 0, 5.6), note('المقبس الذكي', -4.2, 5.6, 2, 'org'));
      pages(g, ['المقبس الذكي قطعة تدخلها في مقبس الجدار، ثم تدخل الجهاز فيها. لا أسلاك ولا فك.', 'في داخلها ريليه، أي مفتاح يحركه مغناطيس، ومعه دائرة Wi-Fi صغيرة. يصل الأمر من الجوال فيغلق المفتاح أو يفتحه.', 'اقرأ المكتوب عليها أولًا. نموذجنا: 13 أمبير و2990 واط. وفي أسواق أخرى نماذج 10 أمبير و16 أمبير، فالحد يختلف من منتج إلى آخر.', 'وحد المحركات أقل كثيرًا: في هذا النموذج 120 واط للمراوح. لأن المحرك يسحب عند البدء أضعاف تياره.'], () => g.next()); } },
    { name: 'اختر الجهاز', enter() { A.base('pick'); w.view(0.4, -0.6, 23, 15); const bad = new Set();
      const ask = msg => { g.meter(); g.notes(...Object.entries(DEV).map(([k, d]) => note(`${d[0]}\n${d[1]} واط`, d[3], A.F + (k === 'fridge' ? 9 : k === 'fan' ? 8.2 : 6.9), 2.4))); g.say(msg || 'أي جهاز يناسب المقبس الذكي؟ المسه.'); g.targets(Object.entries(DEV).filter(([k]) => !bad.has(k)).map(([k, d]) => ({ id: k, label: `${d[0]}، ${d[1]} واط`, big: true, at: at(d[3], A.F + 2.8, 3.2), tap() { const c = smartPlugCheck(d[1], d[2]); g.targets([]); g.notes(); g.sound(c.ok ? 'ok' : 'warn'); g.meter(c.why === 'amps' ? `${d[1]} W` : `${c.amps.toFixed(1)} A`, c.ok ? 'ضمن الحد' : c.why === 'amps' ? 'فوق حد 2990 واط' : 'محرك فوق 120 واط', c.ok); if (!c.ok) { bad.add(k); g.say(`لا نصلها به.\n${NO[k]}`, ['اختر غيرها', () => ask()]); } else g.say('صحيح. مروحة صغيرة تسحب 50 واط، أي نحو 0.2 أمبير: أقل كثيرًا من الحد، ومحركها أقل من 120 واط.', ['تابع', () => { g.meter(); g.next(); }]); } }))); }; ask(); } },
    { name: 'التركيب', enter() { A.base(); w.view(...V); g.say('أدخل المقبس الذكي في مقبس الجدار.');
      const fit = (o, to, end) => { o.visible = true; w.anim(0.9, k => o.position.set(to[0] - 3 * (1 - k), to[1] - 2 * (1 - k), to[2] + 5 * (1 - k)), () => { g.sound('snap'); end(); }); };
      g.targets([{ id: 'wall', label: 'مقبس الجدار', big: true, at: at(0, 3, 0.6), tap() { g.targets([]); fit(A.sp, [A.SX, A.SY, 0.45], () => { A.led.on(1); g.say('أضاءت لمبته: وصلته الكهرباء. الآن أدخل فيش المروحة فيه. وله ثلاثة أرجل كالعادة، والأرضي يمر عبر المقبس الذكي.'); g.targets([{ id: 'smart', label: 'المقبس الذكي', big: true, at: at(0, 3, 2), tap() { g.targets([]); fit(A.pg, [A.SX, A.SY + 0.2, 1.95], () => { A.coil.visible = true; w.wait(0.6, () => g.say('ركّبنا كل شيء دون أن نفك سلكًا. ولا تُدخل فيه توصيلة عليها أجهزة كثيرة، فالحد لمجموعها كلها.', ['تابع', () => g.next()])); }); } }]); }); } }]); } },
    { name: 'الربط بالجوال', enter() { A.base('on'); w.view(...V); on = false; own = false; A.led.on(1); pair(g, 'المقبس الذكي', () => { g.phone(); g.next(); }); } },
    { name: 'التحكم', enter() { A.base('on'); w.view(...V); on = false; own = false; net = true; sync(); let n = 0;
      const app = () => g.phone({ title: 'مروحة المكتب', rows: [{ t: on ? 'المقبس يعمل' : 'المقبس مطفأ' }, { b: on ? 'أطفئ' : 'شغّل', on, f() { on = !on; g.sound('contact'); sync(); app(); if (!own) { if (on) ask(); return; } n++; g.say(on ? 'دارت من الجوال. أطفئها مرة أخرى.' : 'توقفت من الجوال.', ...(n >= 2 && !on ? [['تابع', () => { g.phone(); g.next(); }]] : [])); } }] });
      const ask = () => { g.phone(); quiz(g, 'التطبيق يقول إن المقبس يعمل، والمروحة واقفة! ما السبب؟', [['المقبس الذكي تالف', 0, 'سمعت نقرة الريليه ولمبته مضاءة. الكهرباء وصلت إلى فتحاته.'], ['زر المروحة نفسها مطفأ', 1, 'صحيح. المقبس الذكي يقطع الكهرباء ويعيدها فقط. فلا بد أن يبقى زر الجهاز على وضع التشغيل.']], () => { g.say('المس زر المروحة وشغّله.'); g.targets([{ id: 'key', label: 'زر المروحة', big: true, at: at(6.4, A.F + 5.5, 3.8), tap() { g.targets([]); own = true; A.fan.key.position.x = 0.35; g.sound('rocker'); sync(); app(); g.say('دارت. اترك زرها هكذا دائمًا، وتحكم من الجوال. أطفئها الآن من التطبيق.'); } }]); }); };
      app(); g.say('شغّل المروحة من الجوال.'); } },
    { name: 'انقطاع الشبكة', enter() { A.base('on'); w.view(...V); on = false; own = true; net = false; A.fan.key.position.x = 0.35; sync(); g.sound('dead');
      const app = () => g.phone({ title: 'مروحة المكتب', net, rows: [{ t: net ? (on ? 'المقبس يعمل' : 'المقبس مطفأ') : 'لا يوجد اتصال' }, { b: on ? 'أطفئ' : 'شغّل', on, off: !net, f() { on = !on; g.sound('contact'); sync(); app(); g.phone(); g.win({ title: 'جهاز عادي صار ذكيًا', text: 'عادت الشبكة فعاد المقبس وحده دون ربط جديد. تذكّر: اقرأ حد التيار، ولا تضع عليه مدفأة ولا جهازًا فيه محرك كبير، ولا ما يخطر تشغيله ولا أحد بجانبه.' }); } }] });
      app(); g.say('انقطعت الشبكة، والتطبيق لا يستطيع الوصول. كيف تشغّل المروحة الآن؟ على المقبس الذكي زر صغير، المسه.');
      g.targets([{ id: 'btn', label: 'زر المقبس الذكي', big: true, at: at(0.85, 4.05, 2.1), tap() { on = true; g.targets([]); g.sound('contact'); sync(); app(); w.wait(1.6, () => quiz(g, 'عملت بالزر. وماذا عن موعد كنت ضبطته في التطبيق: «أطفئ عند العاشرة»؟', [['لن ينفذ حتى تعود الشبكة', 0, 'في هذا النموذج يُحفظ الموعد داخل المقبس نفسه، فينفذه ما دامت ساعته مضبوطة. وتختلف المنتجات في هذا، فراجع الدليل.'], ['ينفذه، لأنه محفوظ داخله', 1, 'صحيح في هذا النموذج. وبعض المنتجات تعتمد على خادم الشركة فتتوقف مواعيدها. راجع الدليل قبل الشراء.']], () => { g.meter(); net = true; app(); sync(); g.say('عادت الشبكة. أطفئ المروحة من الجوال.'); })); } }]); } },
  ];
};

/* ================= الأشعة تحت الحمراء ================= */
const SPOTS = { table: ['على الطاولة، أمام الجهازين', [3.4, -6.35, 6], 1, 'صحيح. يرى الجهازين معًا بلا حاجز، والمسافة بضعة أمتار. ومدى هذا النموذج نحو 8 أمتار.'], cabinet: ['داخل الخزانة المغلقة', [8.2, -7, 2.2], 0, 'الأشعة تحت الحمراء ضوء، وباب الخشب يحجب الضوء. ضوء الوحدة لن يخرج من الخزانة.'], behind: ['خلف التلفزيون', [-2.6, -6.8, 0.3], 0, 'التلفزيون نفسه يحجبها عن عينه التي في وجهه، وعن المكيف. لا بد أن ترى الوحدة وجه الجهاز.'], hall: ['في الغرفة المجاورة', [12.6, -3.4, 3], 0, 'الجدار يحجب الضوء. الـWi-Fi يعبر الجدران، أما الأشعة تحت الحمراء فلا. لكل غرفة وحدتها.'] };
const irGame = (g, w) => {
  const S = w.S, F = -9.4, V = [2.4, -0.6, 23, 20], wood = M.std(0x9a7350), tv = kit.tv(), ac = kit.ac(), beams = []; ground(S, F);
  tv.position.set(-2.6, F + 2.6, 1.2); ac.position.set(4.4, 6.4, 0.1); const tvEye = v3(-0.2, F + 3.5, 2), acEye = v3(6.6, 6.2, 2.2);
  const led = lum(0x123a5a, 0x3fb4ff), hub = group(rod(0.75, 0.75, M.dark(), [0, 0.38, 0], 'y', 0.85), rod(0.6, 0.06, M.std(0x3a1020, { roughness: 0.1 }), [0, 0.78, 0], 'y'), orb(0.1, led, [0, 0.25, 0.82]));
  const remote = group(slab(1, 2.8, 0.4, 0.3, M.std(0x2b2f36)), ...[0.8, 0.2, -0.4].map(y => rod(0.2, 0.1, M.orange(), [0, y, 0.45])), orb(0.16, lum(0x701a1a, 0xff4a3a), [0, 1.4, 0.2]));
  S.add(tv, ac, hub, remote, slab(8.4, 2.6, 2.4, 0.1, wood, [-2.6, F + 1.3, 0]), slab(4.4, 5.6, 2, 0.1, wood, [8.2, F + 2.8, 0]), slab(0.06, 5.2, 0.05, 0.01, M.dark(), [8.2, F + 2.8, 2]), rod(0.14, 0.3, M.steel(), [7.8, F + 3, 2.1]), rod(0.14, 0.3, M.steel(), [8.6, F + 3, 2.1]), slab(0.9, 19, 7, 0.02, M.std(0xf4f2ec), [11.1, 0.1, 0]), slab(5.4, 0.35, 3, 0.1, wood, [3.6, -6.7, 5]), ...[1.3, 5.9].map(x => slab(0.3, 2.6, 0.3, 0.05, wood, [x, -8.1, 6])));
  const blow = Array.from({ length: 14 }, (_, i) => { const q = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), new T.MeshBasicMaterial({ color: 0x8fdcff, transparent: true, opacity: 0.8, toneMapped: false })); q.i = i; q.visible = false; S.add(q); return q; }), PUFF = { 'تبريد': 0x8fdcff, 'تدفئة': 0xffa066, 'مروحة': 0xe6eef5, 'تجفيف': 0xb8c8a0 };
  let st = { ac: false, tv: false, t: 26, mode: 'تبريد', vol: 20 }; const tick = w.tick; w.tick = t => { tick?.(t); blow.forEach(q => { const k = ((w.still ? 0 : t * 0.35) + q.i / 14) % 1; q.visible = st.ac; q.position.set(2 + (q.i * 37 % 14) * 0.36, 5.2 - k * 5, 2 + k * 2.6); q.material.opacity = 0.8 * (1 - k); }); };
  const draw = () => { ac.on(st.ac ? 1 : 0); tv.on(st.tv ? 1 : 0); blow.forEach(q => q.material.color.setHex(PUFF[st.mode])); };
  /** شعاع أحمر للشرح: الأشعة الحقيقية لا تُرى. stop: يقف عند حاجز. */
  const beam = (a, b, ok, end) => { const o = stick(a.toArray(), a.clone().lerp(b, ok ? 1 : 0.22).toArray(), 0.07, new T.MeshBasicMaterial({ color: ok ? 0xff5a4a : 0xffb35c, transparent: true, opacity: 0.85, toneMapped: false })); S.add(o); beams.push(o); w.wait(0.7, () => { if (end !== 'keep') { S.remove(o); o.geometry.dispose(); } if (typeof end === 'function') end(); }); };
  const wipe = () => beams.splice(0).forEach(o => S.remove(o)), put = k => { hub.visible = true; hub.position.set(...SPOTS[k][1]); led.on(1); }, eye = () => hub.position.clone().add(v3(0, 0.75, 0));
  const base = keep => { w.clear(); wipe(); g.targets([]); g.notes(); g.meter(); g.phone(); w.lights(1); w.dimTo(0); remote.visible = false; hub.visible = false; st = { ac: false, tv: false, t: 26, mode: 'تبريد', vol: 20 }; draw(); if (keep) put('table'); };
  const tag = () => g.notes(...(st.ac ? [note(`المكيف: ${st.mode}${st.mode === 'مروحة' || st.mode === 'تجفيف' ? '' : `، ${st.t}°`}`, 4.4, 3.6, 2.4, 'org')] : []), ...(st.tv ? [note(`الصوت ${st.vol}`, -2.6, F + 8, 2, 'org')] : []));
  const send = (to, f) => { g.sound('beep'); beam(eye(), to, 1, () => { f(); draw(); tag(); }); };
  return [
    { name: 'الشرح', enter() { base(); w.view(...V, g.first); g.notes(note('المكيف', 4.4, 9), note('التلفزيون', -2.6, F + 8.2), note('خزانة', 8.2, F + 7));
      pages(g, ['في هذه الغرفة مكيف وتلفزيون، ولكل منهما ريموت. كيف يكلم الريموت الجهاز؟', ['في رأس الريموت لمبة صغيرة ضوؤها لا تراه العين، اسمه الأشعة تحت الحمراء. لوّناه لك بالأحمر لتراه.', () => { g.notes(); remote.visible = true; remote.position.set(1.6, -5.6, 8); remote.rotation.set(-0.5, 0, 0.4); beam(v3(1.2, -4.4, 8), tvEye, 1, 'keep'); }], ['تومض 38 ألف مرة في الثانية، على شكل رموز: رمز للتشغيل ورمز لرفع الصوت. وفي وجه الجهاز عين تقرأ الرمز.', () => g.notes(note('عين الجهاز', tvEye.x, tvEye.y + 1.4, 2, 'org'))], ['وحدة الأشعة تفعل الشيء نفسه: يصلها أمر الجوال بالـWi-Fi، فترسل ومضات الريموت نفسها. تتغذى من شاحن USB بخمسة فولت.', () => { wipe(); remote.visible = false; put('table'); g.notes(note('وحدة الأشعة\nIR Blaster', 3.4, -3.6, 6, 'org')); }]], () => g.next()); } },
    { name: 'أين تضعها؟', enter() { base(); w.view(...V); const bad = new Set(); const ask = () => { wipe(); hub.visible = false; g.notes(); g.say('المس المكان المناسب للوحدة، بحيث يصل ضوؤها إلى المكيف والتلفزيون معًا.'); g.targets(Object.entries(SPOTS).filter(([k]) => !bad.has(k)).map(([k, s]) => ({ id: k, label: s[0], big: true, at: () => v3(...s[1]).add(v3(0, 0.6, 0.6)), tap() { g.targets([]); put(k); g.sound(s[2] ? 'snap' : 'warn'); beam(eye(), tvEye, s[2], 'keep'); beam(eye(), acEye, s[2], 'keep'); g.notes(note(s[0], Math.min(9, s[1][0]), s[1][1] + 3.2, 3, 'org')); if (!s[2]) bad.add(k); g.say(s[3], [s[2] ? 'تابع' : 'جرّب مكانًا آخر', () => { wipe(); s[2] ? g.next() : ask(); }]); } }))); }; ask(); } },
    { name: 'الربط بالجوال', enter() { base(1); w.view(...V);
      const code = (n, what, to, end) => { g.say(n === 1 ? `اخترت ${what}. لكل شركة رموزها، فيجرّب التطبيق رمزًا بعد آخر. اضغط «جرّب» وانظر إلى ${what}.` : 'لم يستجب، فرموز هذه الشركة مختلفة. جرّب الرمز التالي.'); g.phone({ title: `رمز ${n} من 2`, rows: [{ t: what }, { b: 'جرّب', f() { g.phone({ title: `رمز ${n} من 2`, rows: [{ t: 'يرسل…' }] }); g.sound('beep'); beam(eye(), to, 1, () => { if (n === 1) { g.sound('dead'); w.wait(0.5, () => code(2, what, to, end)); } else { if (what === 'المكيف') st.ac = true; else st.tv = true; draw(); g.sound('ok'); g.phone({ title: 'هل استجاب؟', rows: [{ b: 'نعم، احفظه', f: end }] }); g.say(`اشتغل ${what}! إذن هذا رمزه الصحيح. احفظه.`); } }); } }] }); };
      const kind = left => { if (!left.length) { st.ac = st.tv = false; draw(); g.phone(); g.next(); return; } g.say(left.length === 2 ? 'الآن نعرّف الوحدة على الأجهزة. اختر نوع الجهاز.' : 'حُفظ. أضف الجهاز الثاني.'); g.phone({ title: 'نوع الجهاز', rows: left.map(([n, to]) => ({ b: n, f: () => code(1, n, to, () => kind(left.filter(q => q[0] !== n))) })) }); };
      pair(g, 'وحدة الأشعة', () => kind([['المكيف', acEye], ['التلفزيون', tvEye]])); } },
    { name: 'التحكم', enter() { base(1); w.view(...V); const used = new Set(), MODES = Object.keys(PUFF); let tab = 'ac', stop = false;
      const NEED = [['ac', 'شغّل المكيف.'], ['t', 'غيّر درجة الحرارة.'], ['mode', 'غيّر وضع المكيف.'], ['tv', 'انتقل إلى التلفزيون وشغّله.'], ['vol', 'ارفع الصوت أو اخفضه.']];
      const did = (k, to, f) => () => send(to, () => { f(); used.add(k); app(); next(); }), next = m => { const q = NEED.find(n => !used.has(n[0])); if (q) g.say(m || q[1]); else if (!stop) { stop = true; g.say('ريموت واحد لجهازين. وكل ضغطة ترسل ومضة واحدة من الوحدة إلى الجهاز.', ['تابع', () => { g.phone(); g.next(); }]); } };
      const app = () => g.phone({ title: tab === 'ac' ? 'المكيف' : 'التلفزيون', rows: [{ g: [{ b: 'مكيف', on: tab === 'ac', f() { tab = 'ac'; app(); } }, { b: 'تلفزيون', on: tab === 'tv', f() { tab = 'tv'; app(); } }] }, ...(tab === 'ac' ? [{ v: st.ac ? `${st.t}°` : '--', s: st.ac ? st.mode : 'مطفأ' }, { b: st.ac ? 'أطفئ' : 'شغّل', on: st.ac, f: did('ac', acEye, () => { st.ac = !st.ac; }) }, { g: [{ b: '−', off: !st.ac || st.t <= 16, f: did('t', acEye, () => { st.t--; }) }, { b: '+', off: !st.ac || st.t >= 30, f: did('t', acEye, () => { st.t++; }) }] }, { b: 'الوضع', off: !st.ac, f: did('mode', acEye, () => { st.mode = MODES[(MODES.indexOf(st.mode) + 1) % 4]; }) }] : [{ v: st.tv ? String(st.vol) : '--', s: st.tv ? 'الصوت' : 'مطفأ' }, { b: st.tv ? 'أطفئ' : 'شغّل', on: st.tv, f: did('tv', tvEye, () => { st.tv = !st.tv; }) }, { g: [{ b: '−', off: !st.tv, f: did('vol', tvEye, () => { st.vol -= 2; }) }, { b: '+', off: !st.tv, f: did('vol', tvEye, () => { st.vol += 2; }) }] }]) ] });
      app(); next(); } },
    { name: 'حدودها', enter() { base(1); w.view(...V); st.ac = true; draw(); tag(); const app = () => g.phone({ title: 'المكيف', rows: [{ v: '26°', s: 'يعمل' }] }); app();
      const fit = () => { g.phone(); g.notes(); quiz(g, 'أي جهاز يمكن أن تتحكم فيه هذه الوحدة؟', [['مروحة لها ريموت بالأشعة تحت الحمراء', 1, 'صحيح. كل جهاز له عين أشعة يصلح غالبًا. وإن لم تجد شركته، فأغلب الوحدات تتعلم الرمز من ريموته الأصلي.'], ['باب كراج بريموت لاسلكي', 0, 'ريموته يرسل موجات راديو لا ضوءًا. يحتاج وحدة أخرى تدعم الراديو.'], ['غسالة لا ريموت لها', 0, 'لا عين فيها تقرأ الأشعة، فلن تسمع شيئًا. وكذلك الأجهزة التي ريموتها بلوتوث فقط.']], () => g.win({ title: 'ريموت واحد في جيبك', text: 'ضوء لا تراه العين، يحتاج طريقًا مفتوحًا في الغرفة نفسها، وجهازًا له عين تقرؤه. ومدى الوحدة وعدد الرموز فيها يختلفان من منتج إلى آخر.' })); };
      g.say('المكيف يعمل. أخوك أطفأه الآن بالريموت الأصلي…', ['راقب', () => { remote.visible = true; remote.position.set(1.6, -1.6, 7); remote.rotation.set(-0.5, 0, -0.3); g.sound('beep'); beam(v3(2, -0.4, 7), acEye, 1, () => { st.ac = false; draw(); g.notes(note('انطفأ', 4.4, 3.6, 2, 'org')); w.wait(0.8, () => quiz(g, 'انطفأ المكيف، وما زال التطبيق يقول «يعمل». لماذا؟', [['التطبيق معطل', 0, 'هو سليم. لكن من أين يعرف أن المكيف انطفأ؟'], ['الوحدة ترسل ولا تستقبل ردًا', 1, 'صحيح. المكيف لا يرد على الريموت، فيعرض التطبيق آخر أمر أرسله هو. بعض الأنظمة تضيف حساس حرارة أو طاقة لتعرف الحال الحقيقي.']], fit)); }); }]); } },
  ];
};

/* ================= الستارة الذكية ================= */
const UX = -8.6, UY = 1, MX = -2.9, MOY = 8, CX = 8.4;
function curtainUnit() {
  const b = block(['N', 'L', 'O1', 'O2'], 1.1, 0.15, 0.55, M.std(0x23262c)), led = lum(0x123a5a, 0x3fb4ff), g = group(slab(5.6, 5.2, 0.2, 0.2, M.std(0xd5d9dc)), slab(5.8, 5.4, 1.4, 0.3, M.std(0xd5d9dc), [0, 0, 0], [[0, 0, 5.3, 4.9, 0.2]], 0.06), slab(4.8, 2.9, 0.4, 0.4, M.std(0x23262c), [0, -0.75, 0.2]), b.g, words('CURTAIN CONTROL', 3.2, [-0.2, -1.5, 0.63], '#dfe9f5', 340), orb(0.13, led, [1.95, -1.5, 0.62]));
  return { g, b, on: k => led.on(k), leads: { N: lead(-1.7), L: lead(-0.6, 1.7), K: lead(0.6), DN: lead(1.7, 1.7) }, lids: [{ o: group(slab(5.9, 5.5, 0.35, 0.35, M.white(), [0, 0, 0], [], 0.1), words('CURTAIN', 2.4, [0, 0, 0.38], '#1d3a63')), text: 'أغلق علبة الوحدة بغطائها.', from: [0.8, -6.4, 2], to: [0, 0, 1.4] }] };
}
function curtainMotor() {
  const b = block(['N', '1', '2', 'EARTH'], 1.05, 0.1, 0.55, M.std(0x59636e)), g = group(slab(5, 4.6, 0.3, 0.4, M.std(0xbfc6cc)), b.g, rod(0.5, 1.2, M.steel(), [0, 2.7, 0.8], 'y'));
  return { g, b, leads: { N: lead(-1.6), K: lead(-0.55, 1.7), DN: lead(0.55), E: lead(1.6, 1.7) }, lids: [{ o: group(slab(4.6, 4.6, 1.6, 0.9, M.white(), [0, 0, 0], [], 0.2), words('MOTOR', 2.2, [0, 0.4, 1.63], '#1d3a63'), slab(3, 0.1, 0.05, 0.04, M.orange(), [0, -0.6, 1.6], [], 0.01)), text: 'ركّب غطاء المحرك.', from: [0.8, -6.4, 2], to: [0, 0, 0.3] }] };
}
const curtainGame = (g, w) => {
  const cu = curtainUnit(), N = 11, Wd = 0.84, folds = []; let pos = 0, sky, sunny = () => {};
  /** open: ‏0 مغلقة، 1 مفتوحة. القماش طيّات متصلة: كلما ضاق ما بينها زاد ميلها. */
  const setOpen = k => { pos = k; const d = Wd * (0.913 + (0.17 - 0.913) * k), a = Math.acos(d / Wd); folds.forEach(f => { f.position.x = CX + f.side * (8.4 - (f.n + 0.5) * d); f.rotation.y = (f.n % 2 ? 1 : -1) * a; }); sunny(k); };
  const plan = { frame: [3.6, 1.6, 31, 32], build(k) {
    const { add } = k, go = way(k), top = UY + 1.8, mt = MOY + 2.4;
    go('L', 'L', k.from(-0.8, UX - 1, 14.85, Z, top)); go('N', 'N', k.from(-0.3, UX - 1.6, 14.2, Z, top)); go('N', 'N', [[UX - 1.6, 14.2, Z], [UX - 1.6, 15.6, Z], [MX - 0.9, 15.6, Z], [MX - 0.9, mt, Z]]);
    go('K', 'K', [[UX + 0.6, top, Z], [UX + 0.6, 13.4, Z], [MX - 0.3, 13.4, Z], [MX - 0.3, mt, Z]]); go('DN', 'V', [[UX + 1.4, top, Z], [UX + 1.4, 12.6, Z], [MX + 0.3, 12.6, Z], [MX + 0.3, mt, Z]]); go('E', 'E', [[P0[0] + 0.2, 0, Z], [P0[0] + 0.2, CY + 1.2, Z], [MX + 0.9, CY + 1.2, Z], [MX + 0.9, mt, Z]]);
    sky = M.std(0x9fd0f2, { emissive: 0x9fd0f2, emissiveIntensity: 0.5 }); const glass = [slab(13.4, 13.6, 0.1, 0.05, sky, [CX, 1.6, 0]), slab(13.4, 4, 0.05, 0.05, M.std(0x7fa562), [CX, -3.2, 0.1]), orb(1, M.std(0xffe28a, { emissive: 0xffd95a, emissiveIntensity: 1.2 }), [CX + 3, 5.8, -0.4])];
    add(...glass, slab(14.6, 14.8, 0.7, 0.1, M.white(), [CX, 1.6, 0], [[0, 0, 13.2, 13.4, 0.1]]), slab(0.35, 13.6, 0.5, 0.05, M.white(), [CX, 1.6, 0.1]), rod(0.3, 19, M.steel(), [CX - 0.6, 11.2, 2], 'x'), ...[0, 6, 12, 17.6].map(q => slab(0.3, 0.8, 1.9, 0.05, M.steel(), [q, 11.4, 0])));
    const cloth = M.std(0x2f6f8f, { roughness: 0.95, side: T.DoubleSide }), light = M.std(0x3b83a6, { roughness: 0.95, side: T.DoubleSide });
    for (const side of [-1, 1]) for (let n = 0; n < N; n++) { const f = group(slab(Wd + 0.05, 21, 0.09, 0.02, n % 2 ? cloth : light, [0, 0, -0.04], [], 0.02)); f.side = side; f.n = n; f.position.set(0, 0.5, 2.1); folds.push(f); add(f); }
    const l = new T.PointLight(0xfff0c8, 0, 60, 1.3); l.position.set(CX, 1, 9); add(l); sunny = q => { l.intensity = 240 * q; }; setOpen(0); return q => cu.on(q ? 1 : 0);
  } };
  let still = true;
  const move = (to, s, end) => { still = false; g.hum(1); const a = pos; w.anim(Math.max(0.2, s * Math.abs(to - a)), k => setOpen(a + (to - a) * k), () => { still = true; g.hum(0); g.sound('contact'); end?.(); }); };
  const cfg = {
    plan, feed: 1, show: ['L', 'K', 'N'],
    stations: [
      { make: unit, part: cu, name: 'وحدة التحكم', x: UX, y: UY, view: [UX, UY + 0.2, 8.4, 9.6], terms: [['cN', 'N', 'الطرف N'], ['cL', 'L', 'الطرف L'], ['c1', 'O1', 'الخرج O1'], ['c2', 'O2', 'الخرج O2']], cords: ['N', 'L', 'K', 'DN'], notes: [['O1 وO2: إلى المحرك', 0.4, -3.2, 'org']] },
      { make: unit, part: curtainMotor(), name: 'محرك الستارة', x: MX, y: MOY, view: [MX, MOY + 0.2, 8.2, 9.6], terms: [['mN', 'N', 'الطرف N المشترك'], ['mA', '1', 'الاتجاه 1'], ['mB', '2', 'الاتجاه 2'], ['mE', 'EARTH', 'طرف الأرضي']], cords: ['N', 'K', 'DN', 'E'], notes: [['1 و2: اتجاها الدوران', 0.2, -3.1]] }],
    intro: 'محرك في طرف السكة يسحب القماش بحزام. وتديره وحدة تحكم صغيرة تفهم أوامر الجوال. قبل التوصيل نضبط شيئًا في المحرك نفسه.\nوبعض المحركات تأتي بوحدة Wi-Fi في داخلها، وبعضها بأسلاك وألوان أخرى. اتبع مخطط محركك.',
    notes: [['من الطبلون', -10, 6.6, 0, 'src'], ['وحدة التحكم', UX, UY - 4], ['المحرك', MX, MOY - 3.6, 2], ['الستارة', CX, -5, 3]],
    why: { 'N>cN': 'الأزرق في N: تغذية الوحدة، لتسمع الشبكة طوال الوقت.', 'L>cL': 'البني في L: يغذي الوحدة، ومنه يأخذ المحرك تياره.', 'K>c1': 'البرتقالي في O1: طور يدير المحرك إلى جهة.', 'DN>c2': 'البنفسجي في O2: طور يدير المحرك إلى الجهة الأخرى.', 'K>c2': 'البرتقالي في O2: يعمل، لكن قد ينعكس الاتجاه.', 'DN>c1': 'البنفسجي في O1: يعمل، لكن قد ينعكس الاتجاه.',
      'N>mN': 'الأزرق في الطرف المشترك: يرجع منه التيار في الاتجاهين.', 'K>mA': 'البرتقالي في الاتجاه 1.', 'DN>mB': 'البنفسجي في الاتجاه 2.', 'K>mB': 'البرتقالي في الاتجاه 2: يعمل، لكن قد ينعكس الاتجاه.', 'DN>mA': 'البنفسجي في الاتجاه 1: يعمل، لكن قد ينعكس الاتجاه.', 'E>mE': 'الأرضي على هيكل المحرك: السكة معدنية وتلمسها اليد.' },
    judge: curtainVerdict, fault: broke(plan, [MX, MOY, 2.2], 'نرفع القاطع، ثم نأمر الستارة من الجوال…'),
    test({ g, w, R, at }) {
      let rev = !!curtainVerdict(at).rev, flip = false, cal = false, step = 0; const used = new Set(), T0 = 4.5; w.lights(1); w.dimTo(0); setOpen(0.5); R.lamp(1); w.xray(0);
      const run = (to, end) => { const up = to > pos, wrong = rev !== flip; if (Math.abs(to - pos) < 0.01) return end?.(); const goal = wrong ? (up ? 0 : 1) : to; w.clear(); lock = true; app(); R.live([(up !== wrong) ? 'K' : 'DN', 'L', 'N']); move(goal, T0, () => { R.live([]); lock = false; app(); end?.(wrong); }); };
      let lock = false; const pct = () => Math.round(pos * 100);
      const app = () => g.phone({ title: 'ستارة الصالة', rows: [{ v: cal ? `${pct()}%` : '--', s: lock ? 'تتحرك…' : cal ? 'نسبة الفتح' : 'لم تُعاير بعد' }, { g: [{ b: 'افتح', off: lock || step === 1, f: () => order('open', 1) }, { b: 'أغلق', off: lock || step === 1, f: () => order('close', 0) }] }, ...(rev !== flip && step === 1 ? [{ b: 'عكس الاتجاه', on: flip, f() { flip = !flip; g.sound('ok'); step = 2; app(); g.say('بدّل التطبيق عمل O1 وO2، دون أن تلمس سلكًا. جرّب «' + (pos < 0.5 ? 'افتح' : 'أغلق') + '» من جديد.'); } }] : []), ...(step === 3 ? [{ b: 'ابدأ المعايرة', off: lock, f: calib }] : []), ...(cal ? [{ r: pct(), t: 'نسبة الفتح', off: lock, f: v => order('part', v / 100) }] : [])] });
      const order = (k, to) => { if (!cal && Math.abs(to - pos) < 0.01) { g.say(`الستارة ${to ? 'مفتوحة' : 'مغلقة'} أصلًا، فلم تتحرك. اضغط «${to ? 'أغلق' : 'افتح'}».`); return; } run(to, wrong => {
        if (wrong) { step = 1; app(); g.sound('warn'); g.say('ضغطت أمرًا فتحركت بالعكس! سلكا الاتجاهين مبدّلان عند طرف واحد. لا خطر في هذا، ولا حاجة إلى الفك: في التطبيق خيار «عكس الاتجاه».'); return; }
        if (step < 3) { step = 3; app(); g.say('تحركت في الاتجاه الصحيح، ووقفت وحدها عند الحد. لكن التطبيق لا يعرف كم فتحت. نحتاج المعايرة: يفتحها كاملة ويغلقها كاملة ويحسب الزمن.'); return; }
        if (!cal) return; used.add(k === 'part' ? (to > 0 && to < 1 ? 'part' : to ? 'open' : 'close') : k); const L = [['open', 'افتحها كاملة.'], ['part', 'حرّك الشريط إلى نسبة بين الفتح والإغلاق، مثل 40%.'], ['close', 'أغلقها كاملة.']].find(q => !used.has(q[0])); if (L) g.say(L[1]); else end(); }); };
      const calib = () => { g.say('المعايرة: تفتح كاملة…'); run(1, () => { g.say('ثم تغلق كاملة…'); run(0, () => { cal = true; step = 4; app(); g.sound('ok'); g.say('عرف التطبيق زمن الرحلة. فإن طلبت 40% شغّل المحرك 40% من الزمن ثم أوقفه. افتحها كاملة.'); }); }); };
      const end = () => { g.phone(); quiz(g, 'لماذا لا تشغّل الوحدة O1 وO2 معًا أبدًا؟', [['لتوفير الكهرباء', 0, 'ليس هذا السبب. فكّر في المحرك: كل ملف يدفعه إلى جهة.'], ['لأن الملفين يتعاكسان فيسخن المحرك', 1, 'صحيح. لهذا تفصل الأول، ثم تنتظر لحظة، ثم تشغّل الثاني. ولا تُدِر محركًا كهذا بمفتاحين منفصلين يمكن ضغطهما معًا.']], () => g.win({ title: 'ستارة تطيعك', text: 'الحدّان في المحرك يوقفانه، والوحدة تختار الاتجاه، والمعايرة تعرف النسبة. وللنوافذ التي يصلها أطفال أو حيوانات اختر محركًا يقف إن أحس بعائق.' })); };
      pair(g, 'وحدة الستارة', () => { app(); g.say('الستارة الآن في المنتصف. اضغط «افتح».'); });
    },
  };
  const stages = circuit(g, w, cfg), first = stages[0].enter;
  /** الحدّان يُضبطان في المحرك قبل وصله بالوحدة. */
  const limits = next => {
    w.xray(0); g.notes(['المحرك', () => v3(MX, MOY + 4.4, 2)]); setOpen(0.4);
    const close = () => quiz(g, 'في المحرك حدّان: نقطة يقف عندها حين تنفتح الستارة، ونقطة حين تنغلق. نضبطهما بأزرار على المحرك قبل وصله بالوحدة. أين تضع حد الإغلاق؟', [['قبل أن يلتقي طرفا القماش', 0, 'ستبقى فتحة في الوسط يدخل منها الضوء كلما أغلقتها.', () => move(0.18, 3)], ['حيث يلتقي الطرفان', 1, 'صحيح. يقف المحرك حين يلتقي القماش، بلا فتحة ولا شد.', () => move(0, 3)], ['بعد التقائهما بقليل', 0, 'سيظل المحرك يدفع والقماش واقف: يسخن المحرك، ويتلف الحزام.', () => move(0, 3, () => g.sound('warn'))]], open);
    const open = () => quiz(g, 'وأين تضع حد الفتح؟', [['حيث ينتهي القماش عند طرف السكة', 1, 'صحيح. صار للمحرك نقطتا وقوف، فلا يعتمد على الجوال ليقف. بهذا الحماية في المحرك نفسه.', () => move(1, 3)], ['لا حاجة إليه، أوقفها من الجوال', 0, 'ولو انقطعت الشبكة وهي تتحرك؟ سيشد المحرك حتى يتلف. لا بد أن يقف وحده.', () => {}]], () => { g.notes(); setOpen(0); next(); }); close();
  };
  stages[0].name = 'المسار والحدّان'; stages[0].enter = () => { const n = g.next; setOpen(0.5); g.next = () => { g.next = n; limits(n); }; first(); };
  return stages;
};
export const SMART = { smartlight: { holes: [[0, 0, 2.4, 2.5, 0.12]], build: lightGame }, smartplug: { holes: [], build: plugGame }, irblaster: { holes: [], build: irGame }, curtain: { holes: [], build: curtainGame } };
