// «إنارة تعمل عند الظلام» و«مروحة السقف» و«خزان الماء بالعوامة». محرك التوصيل في levels.js، والأحكام في rules.js.
import { M, T, group, orb, rod, slab, v3, words } from './scene.js';
import { ceilVerdict, duskStep, duskVerdict, floatStep, tankVerdict } from './rules.js';
import { BLU, CY, GRN, HUES, P0, YEL, block, circuit } from './levels.js';
import { SRC, broke, id3, kit, lum, shine, stick, unit } from './more.js';
import { note, quiz, wire } from './story.js';

const Z = -0.8, FY = -14;
const lead = (x, y = 1.25) => ({ root: [x * 0.45, 2.1, 0], home: [x * 1.12, y + 0.45, 1.8], lead: [x * 0.2, -0.1, 1], free: [0, -1, 0.1] });
const box = (a, b, hue = 0xd5d9dc) => [slab(a, b, 0.2, 0.2, M.std(hue)), slab(a + 0.2, b + 0.2, 1.3, 0.3, M.std(hue), [0, 0, 0], [[0, 0, a - 0.3, b - 0.3, 0.2]], 0.06)];
const cap = (a, b, ...more) => group(slab(a + 0.3, b + 0.3, 0.4, 0.35, M.white(), [0, 0, 0], [], 0.1), ...more);

/* ================= إنارة تعمل عند الظلام ================= */
const EA = [2.4, 4], LA = [12.6, 8], SKY = [11.4, 0.6];
function eyePart() {
  const b = block(['L', 'N', 'L1'], 1.1, 0.1, 0.35), red = lum(0x5a1512), eye = orb(0.95, M.std(0xdfeef8, { roughness: 0.15, transparent: true, opacity: 0.85 }), [0, 0.7, 0.4]);
  const g = group(...box(4.4, 4.2), b.g), lid = cap(4.4, 4.2, eye, rod(0.4, 0.1, M.orange(), [0, 0.7, 0.42]), rod(0.45, 0.25, M.std(0x59636e), [0, -1.1, 0.45]), slab(0.09, 0.35, 0.04, 0.03, M.white(), [0, -1, 0.6], [], 0.005), words('LUX', 1, [1.2, -1.1, 0.42], '#1d3a63', 160), orb(0.13, red, [-1.3, -1.1, 0.42]));
  return { g, b, on: k => red.on(k), leads: { L: lead(-1.1), N: lead(0, 1.6), K: lead(1.1) }, lids: [{ o: lid, text: 'ركّب وجه الخلية، وفيه العين الشفافة وقرص LUX.', from: [0.8, -6.2, 2], to: [0, 0, 1.2] }] };
}
const duskGame = (g, w) => {
  const part = eyePart(); let sky, disc, glow = () => {}, moon; const DAY = new T.Color(0x9fd3f5), DUSK = new T.Color(0xf0a05a), NIGHT = new T.Color(0x0d1730);
  const plan = kit({ W: EA, keys: 0, split(way) { way('K', 'K', [[EA[0] + 0.7, EA[1] + 1.9, Z], [EA[0] + 0.7, CY + 1.6, Z], [LA[0] - 0.3, CY + 1.6, Z], [LA[0] - 0.3, CY + 1.6, LA[1]], [LA[0] - 0.3, CY + 0.1, LA[1]]]); way('N', 'N', [[EA[0] + 0.35, CY + 0.5, Z], [LA[0] + 0.3, CY + 0.5, Z], [LA[0] + 0.3, CY + 0.5, LA[1]], [LA[0] + 0.3, CY + 0.1, LA[1]]]); },
    more({ add }) { const m = lum(0xfff0cf), s = shine(add, LA[0], 12.4, LA[1] + 1, 300); sky = M.std(0x9fd3f5, { emissive: 0x9fd3f5, emissiveIntensity: 0.6 }); disc = orb(0.9, M.std(0xffe28a, { emissive: 0xffd95a, emissiveIntensity: 1.4 })); moon = orb(0.7, M.std(0xf0f3fa, { emissive: 0xdfe6f5, emissiveIntensity: 0.9 }), [SKY[0] + 2.6, 6.5, 0.2]);
      add(slab(11, 16, 0.1, 0.05, sky, [...SKY, 0]), slab(11, 3.4, 0.4, 0.05, M.std(0x4f7042), [SKY[0], -5.7, 0]), slab(11.8, 16.8, 0.9, 0.1, M.std(0xb99b78), [...SKY, 0], [[0, 0, 10.8, 15.8, 0.05]]), disc, moon, rod(1.9, 0.25, M.dark(), [LA[0], CY - 0.12, LA[1]], 'y'), rod(1.1, 1.8, M.dark(), [LA[0], CY - 1, LA[1]], 'y', 1.5), orb(1.05, m, [LA[0], CY - 2, LA[1]])); day(1); return k => { m.on(k ? 1 : 0); s(k ? 1 : 0); }; } });
  /** k: ‏1 نهار، 0 ليل. يرجع الإضاءة بوحدة لوكس تقريبًا. */
  function day(k) { const c = k > 0.35 ? DUSK.clone().lerp(DAY, Math.min(1, (k - 0.35) / 0.35)) : NIGHT.clone().lerp(DUSK, k / 0.35); sky.color.copy(c); sky.emissive.copy(c); disc.position.set(SKY[0] - 2.6, -6 + k * 12.6, 0.1); disc.visible = k > 0.08; moon.visible = k < 0.2; w.dimTo(0.72 * (1 - k)); return Math.round(10 ** (k * 4.2)); }
  return circuit(g, w, {
    plan, feed: 0, show: ['L', 'K', 'N'],
    stations: [{ make: unit, part, name: 'الخلية الضوئية', x: EA[0], y: EA[1], view: [EA[0], EA[1] + 0.2, 7.6, 9.4], terms: [['mL', 'L', 'الطرف L'], ['mN', 'N', 'الطرف N'], ['mO', 'L1', 'الطرف L1']], cords: ['L', 'N', 'K'], notes: [['L1: الخرج إلى اللمبة', 0.3, -2.9, 'org']] }],
    intro: 'إنارة المدخل: تضيء عند الغروب وتنطفئ عند الشروق وحدها. يحركها عين صغيرة تقيس الضوء، اسمها الخلية الضوئية.\nهذا النموذج فيه العين والمفتاح معًا بثلاثة أطراف. وبعض النماذج عينها منفصلة، ومفتاحها في الطبلون بأطراف أخرى.',
    notes: [SRC, ['الخلية الضوئية', EA[0], EA[1] - 4], ['لمبة المدخل', LA[0] - 1, 10.6, LA[1]], ['خارج البيت', SKY[0], -3.4]],
    why: { 'L>mL': 'البني في L: طور دائم، فالخلية جهاز صغير يقيس الضوء ليلًا ونهارًا.', 'N>mN': 'الأزرق في N: يكمل دائرة الخلية. المفتاح العادي لا يحتاجه، أما هذه فتحتاجه.', 'K>mO': 'البرتقالي في L1: يخرج منه الطور إلى اللمبة في الظلام فقط.' },
    judge: duskVerdict, fault: broke(plan, [EA[0], EA[1], 2], 'نرفع القاطع، وننتظر الغروب…'),
    test({ g, w, R }) {
      w.lights(1); let on = false; const lit = k => { if (k !== on) g.sound(k ? 'snap' : 'contact'); on = k; R.lamp(k ? 1 : 0); part.on(k ? 1 : 0); R.live(k ? ['L', 'K', 'N'] : []); }, lux = n => g.meter(`${n} lx`, on ? 'اللمبة مضاءة' : 'اللمبة مطفأة', 1);
      const pass = (a, b, s, set, end) => w.anim(s, k => { const n = day(a + (b - a) * k); lit(duskStep(n, set, on)); lux(n); }, end), clear = () => { g.meter(); g.notes(); };
      const one = () => { lit(false); lux(day(1)); g.say('النهار: آلاف من وحدات اللوكس (lx)، وهي وحدة قياس الضوء. الخلية ترى الضوء فتبقي مفتاحها مفتوحًا.', ['دع الشمس تغرب', () => { g.say('…'); pass(1, 0.62, 4, 500, () => quiz(g, 'أضاءت، لكن مبكرًا جدًا، والشمس ما زالت في السماء. على أي رقم تضبط قرص LUX؟', [['500 لوكس', 0, 'هذا ضوء مكتب مضاء جيدًا. ستعمل اللمبة قبل أن تحتاجها، فتضيع الكهرباء.'], ['نحو 20 لوكس', 1, 'صحيح. قريب من ضوء الشارع ليلًا، وهو وقت احتياجك إلى الضوء.'], ['أقل من 1 لوكس', 0, 'قريب من ضوء القمر، أي ظلام شبه تام. ستتعثر في المدخل قبل أن تضيء.']], two)); }]); };
      const two = () => { clear(); lit(false); day(1); g.say('ضبطناها على 20 لوكس. جرّبها ليلة كاملة.', ['ابدأ', () => { g.say('الغروب…'); pass(1, 0, 5, 20, () => { g.say('أضاءت حين احتجناها. والآن الشروق…'); w.wait(1.4, () => pass(0, 1, 5, 20, () => g.say('انطفأت وحدها. وتنطفئ عند ضوء أعلى قليلًا من الذي أضاءت عنده، حتى لا ترتجف عند الحد بينهما.', ['تابع', three]))); }); }]); };
      const three = () => { clear(); day(0); lit(true); g.say('ليلة أخرى. لكن أحدهم وجّه اللمبة إلى الخلية. نسرّع الوقت…'); let n = 0; const blink = () => { if (n++ > 6) { quiz(g, 'تضيء وتنطفئ بلا توقف! لماذا؟', [['الخلية تالفة', 0, 'هي تعمل كما صُممت. فكّر فيما تراه عينها حين تضيء اللمبة.'], ['ضوء اللمبة يقع على الخلية', 1, 'صحيح. تضيء اللمبة فتظن الخلية أن النهار طلع فتطفئها، فيعود الظلام فتضيء. أبعدها أو ضعها خلف حاجز، حتى لا ترى إلا السماء.'], ['القاطع ضعيف', 0, 'القاطع لا يفصل ويصل وحده. لو فصل لبقيت مطفأة.']], four); return; } lit(!on); w.wait(0.55, blink); }; blink(); };
      const four = () => { day(0); lit(true); g.say('مرت سيارة وأضاءت مصابيحها الخلية لحظة…'); w.wait(1.6, () => quiz(g, 'لم تنطفئ اللمبة. لماذا؟', [['لأن الخلية تنتظر قليلًا', 1, 'صحيح. لا تصدق أي تغير إلا إذا استمر عشرات الثواني. لذلك حين تختبرها بيدك انتظر دقيقة قبل أن تحكم عليها.'], ['لأن ضوء السيارة ضعيف', 0, 'مصابيح السيارة القريبة أقوى كثيرًا من حد 20 لوكس.']], () => { w.xray(0); R.live([]); clear(); g.win({ title: 'الغروب صار مفتاحك', text: 'عين ترى السماء لا اللمبة، وحد نحو 20 لوكس، ومهلة تتجاهل الضوء العابر. وفي الخارج اختر خلية ولمبة تتحملان المطر، ورمزها IP44 فأعلى.' }); })); };
      one();
    },
  });
};

/* ================= مروحة السقف ================= */
const FA = [7.4, 7];
function dialPart() {
  const b = block(['L', 'OUT'], 1.5, 0.1, 0.35), knob = group(rod(1.05, 0.55, M.white(), [0, 0, 0.28], 'z', 0.95), slab(0.14, 0.6, 0.05, 0.05, M.orange(), [0, 0.6, 0.55], [], 0.01)), nums = [0, 1, 2, 3, 4, 5].map(i => { const a = 2.2 - i * 0.88; return words(i ? String(i) : 'OFF', i ? 0.75 : 1.05, [-Math.sin(a) * 1.65, Math.cos(a) * 1.65 - 0.1, 0.43], '#1d3a63', i ? 90 : 150); });
  knob.position.set(0, -0.1, 0.4); const lid = cap(4.4, 4.4, knob, ...nums), leads = { L: lead(-1), K: lead(1) }; return { g: group(...box(4.4, 4.4), b.g), b, leads, turn: k => { knob.rotation.z = 2.2 - k * 0.88; }, lids: [{ o: lid, text: 'ركّب وجه المنظم وقرصه.', from: [0.8, -6.2, 2], to: [0, 0, 1.2] }] };
}
function ceilPart() {
  const b = block(['L', 'EARTH', 'N'], 0.95, 0.35, 0.5), hub = group(rod(1.5, 0.9, M.std(0x7a4f33), [0, 0, 0], 'y', 1.65), rod(1.1, 0.3, M.brass(), [0, -0.6, 0], 'y', 0.8));
  for (let i = 0; i < 3; i++) { const bl = slab(1.5, 5.2, 0.12, 0.5, M.std(0x8b5a3a, { roughness: 0.5 }), [0, 4.4, 0]); bl.rotation.y = 0.2; const a = group(bl, slab(0.4, 1.8, 0.14, 0.05, M.brass(), [0, 1.9, 0.02])); a.rotation.set(-Math.PI / 2, 0, i * Math.PI * 2 / 3, 'YXZ'); const h = group(a); a.rotation.set(-Math.PI / 2, 0, 0); h.rotation.y = i * Math.PI * 2 / 3; hub.add(h); }
  hub.position.y = -3.6; const g = group(slab(3.4, 1.7, 0.4, 0.1, M.white(), [0, 0.35, 0.05]), b.g, rod(0.22, 3.4, M.brass(), [0, -1.9, 0], 'y'), hub, stick([0, 0.6, -0.1], [0, 1.9, -0.1], 0.13, M.steel())), cover = rod(2.1, 1.7, M.std(0x7a4f33), [0, 0, 0], 'y', 1.1);
  return { g, b, hub, high: CY - 1.5, cut: 0.6, lids: [{ o: cover, text: 'ارفع غطاء الأطراف على العمود حتى يلامس السقف.', from: [2.6, -5.6, 2.6], to: [0, 0.6, 0.1] }] };
}
const ceilGame = (g, w) => {
  const dial = dialPart(), fan = ceilPart(), plan = kit({ A: FA, keys: 0, device: 1, earth: 1, more: () => () => {} }); let want = 0, speed = 0, was = 0;
  const S = circuit(g, w, {
    plan, feed: 0, show: ['L', 'K', 'N'],
    stations: [
      { make: unit, part: dial, name: 'منظم السرعة', x: 0, y: 0, view: [0, 0.2, 7.6, 9.4], terms: [['gL', 'L', 'الطرف L'], ['gO', 'OUT', 'الطرف OUT']], cords: ['L', 'K'], notes: [['OUT: إلى المروحة', 0.4, -3, 'org']] },
      { make: unit, part: fan, name: 'مروحة السقف', x: FA[0], z: FA[1], rise: 'نعلّق المروحة على خطافها في السقف…', terms: id3('f'), cords: ['K', 'E', 'N'], notes: [['البرتقالي: من المنظم\nالأزرق: محايد\nالأخضر والأصفر: أرضي', 0, 4.6, 'src']] }],
    intro: 'مروحة سقف ومنظم سرعة على الجدار. المنظم على طريق الطور فقط، كالمفتاح، لكنه يغيّر السرعة أيضًا.\nأقل ارتفاع للريش فوق الأرض 2.1 متر، والخطاف مثبت في السقف الصلب ويحمل وزنها وهي تدور.',
    notes: [SRC, ['منظم السرعة', 0.4, -3.4], ['المروحة', FA[0], 6.4, FA[1]]],
    why: { 'L>gL': 'البني في L: الطور القادم من القاطع يدخل المنظم.', 'K>gO': 'البرتقالي في OUT: يخرج منه الطور إلى المروحة بعد ضبط السرعة.', 'K>fL': 'البرتقالي في L: الطور القادم من المنظم يغذي ملفي المحرك.', 'N>fN': 'الأزرق في N: طريق رجوع التيار إلى المصدر.', 'E>fE': 'الأرضي على جسم المروحة: معدنها يهتز سنوات، وقد يُجرح سلك في داخلها.' },
    judge: ceilVerdict, fault: broke(plan, [FA[0], 14, FA[1] + 1.5], 'نرفع القاطع وندير المنظم…'),
    test({ g, w, R }) {
      let k = 0, bad = false, up = 0; const V = [4.4, 7, 24, 36], old = w.tick; w.lights(1); w.dimTo(0); w.view(...V); g.notes();
      if (!old.fan) { w.tick = t => { old(t); const dt = Math.min(0.05, Math.max(0, t - was)); was = t; speed += (want - speed) * Math.min(1, dt * 1.1); fan.hub.rotation.y -= dt * speed * (w.still ? 0.6 : 2.6); }; w.tick.fan = 1; }
      const set = n => { k = n; dial.turn(n); g.sound('dial'); want = bad ? 0 : n; R.live(n ? ['L', 'K', 'N'] : []); g.meter(n ? `سرعة ${n}` : 'مطفأة', bad && n ? 'تطن ولا تدور' : n === 5 ? 'وصل مباشر' : n ? 'عبر مكثف' : '', !bad); };
      const knob = f => g.targets([{ id: 'dial', label: 'قرص المنظم', big: true, at: () => v3(0, -0.1, 2.4), tap: f }]); set(0); dial.turn(0); w.xray(1);
      const run = () => { g.say('المس القرص لترفع السرعة درجة درجة.'); knob(() => { set((k + 1) % 6); up = Math.max(up, k); if (k === 1) g.say('السرعة 1: المنظم وضع مكثفًا صغيرًا على طريق التيار، فقلّ الجهد الواصل إلى المحرك.'); if (k === 3) g.say('السرعة 3: مكثف أكبر، فيمر تيار أكثر. والمكثف لا يسخن كما تسخن المقاومة في المنظمات القديمة.'); if (k === 5) { g.targets([]); g.say('السرعة 5: وصل مباشر بلا مكثف، فأقصى سرعة.', ['تابع', dim]); } }); };
      const dim = () => quiz(g, 'عندك ديمر لمبات في الدرج. هل تضعه مكان منظم المروحة؟', [['نعم، كلاهما قرص', 0, 'ديمر اللمبات يقطّع موجة التيار، فيطن المحرك ويسخن وقد يتلف هو والديمر.'], ['لا، لكل منهما جهازه', 1, 'صحيح. اللمبة لا تهتم بشكل الموجة، أما المحرك فيهتم. استعمل منظمًا مكتوبًا عليه أنه للمراوح.']], year);
      const year = () => { bad = true; set(0); g.say('مرت سنوات. أدر المنظم.'); knob(() => { g.targets([]); set(5); g.hum(1); w.wait(2.2, () => quiz(g, 'المروحة تطن ولا تدور. ما القطعة المشتبه بها أولًا؟', [['المكثف داخل المروحة', 1, 'صحيح. في المروحة ملفان، والمكثف يؤخر تيار أحدهما فيصنع دفعة البداية. حين يضعف تصل الكهرباء ويطن المحرك، ولا يجد من يدفعه.'], ['القاطع', 0, 'لو فصل القاطع لما سمعت طنينًا. الصوت يعني أن الكهرباء وصلت.'], ['المحايد مقطوع', 0, 'بلا محايد لا يمر تيار، فلا طنين ولا حركة.']], safe)); }); };
      const safe = () => quiz(g, 'كيف تبدأ الإصلاح؟', [['أدفع الريشة بيدي لتدور', 0, 'قد تدور فعلًا، لكن الريش يضرب يدك، والمكثف ما زال تالفًا.'], ['أفصل القاطع وأفحص، ثم أفرّغ المكثف', 1, 'صحيح. المكثف يحتفظ بشحنته بعد فصل القاطع. يفرّغه الفني بمقاومة قبل لمسه.', () => { g.hum(0); set(0); }], ['أرفع السرعة وأنتظر', 0, 'المحرك الواقف يسحب تيارًا ويسخن، وقد يحترق ملفه.']], value);
      const value = () => quiz(g, 'مكتوب على المكثف القديم 2.5 µF و440 فولت. أي بديل تختار؟', [['2.5 µF و440 فولت', 1, 'صحيح. السعة نفسها، والجهد مساوٍ أو أعلى.', () => { bad = false; }], ['4 µF و440 فولت', 0, 'السعة الأكبر تزيد تيار الملف المساعد فيسخن. اختر السعة نفسها.'], ['2.5 µF و250 فولت', 0, 'جهد المكثف في المروحة يعلو على جهد البيت، فينهار هذا بعد وقت.']], again);
      const again = () => { set(0); g.say('ركّب الفني المكثف الجديد وأعاد القاطع. جرّبها.'); knob(() => { g.targets([]); set(4); w.wait(2.6, () => { g.sound('ok'); w.xray(0); R.live([]); g.meter(); g.win({ title: 'المروحة تدور', text: 'طور عبر المنظم، ومحايد مباشر، وأرضي على الجسم. طنين بلا دوران يعني غالبًا المكثف. وعند اهتزازها أوقفها وافحص براغي الريش والخطاف.' }); }); }); };
      run();
    },
  }); return S;
};

/* ================= خزان الماء بالعوامة ================= */
const JX = -0.4, JY = 6.4, PX = 1.6, PY = -8.4, TX = 13, T0 = 0.6, TIE = [10.4, 6.6], LEN = 3.1;
function joinPart() {
  const b = block(['', '', ''], 1.2, 0.1, 0.35, M.std(0x59636e)), g = group(...box(4.8, 4.4), b.g, ...[['BK', '#23262c'], ['BU', '#1f5fd6'], ['BN', '#7a4326']].map(([t, c], i) => words(t, 0.95, [(i - 1) * 1.2, -0.22, 0.94], '#ffffff', 130)));
  for (const [i, c] of [[0, 0x23262c], [1, 0x1f5fd6], [2, 0x7a4326]]) { const x = (i - 1) * 1.2; g.add(wire([[x, -0.5, 0.6], [x, -1.2, 0.7], [x * 0.4 + 0.9, -1.8, 0.7], [2.2, -1.75, 0.6]], 0.13, M.std(c))); } g.add(rod(0.32, 1, M.dark(), [2.7, -1.75, 0.6], 'x'));
  return { g, b, leads: { L: lead(-1), K: lead(1) }, lids: [{ o: cap(4.8, 4.4, words('FLOAT', 2.2, [0, 0, 0.42], '#1d3a63')), text: 'أغلق العلبة بغطائها، فهي قرب الماء.', from: [0.8, -6.2, 2], to: [0, 0, 1.2] }] };
}
function pumpPart() {
  const b = block(['L', 'EARTH', 'N'], 1.1, 0.1, 0.35), g = group(...box(4.4, 4, 0x4b6f96), b.g); return { g, b, leads: { K: lead(-1.1), E: lead(0, 1.6), N: lead(1.1) }, lids: [{ o: cap(4.4, 4, words('PUMP 0.5 HP', 2.8, [0, 0, 0.42], '#1d3a63', 330)), text: 'ركّب غطاء أطراف المضخة.', from: [0.8, -6.2, 2], to: [0, 0, 1.2] }] };
}
const tankGame = (g, w) => {
  let water, ball, line, flow, rotor, spill, lvl = 60, run = false; const Y = l => T0 + l * 0.1;
  const setLevel = l => { lvl = l; const h = Math.max(0.05, l * 0.1); water.scale.y = h / 10; water.position.y = T0 + h / 2; const dy = Math.max(-LEN * 0.97, Math.min(LEN * 0.97, Y(l) - TIE[1])), x = TIE[0] + Math.sqrt(LEN * LEN - dy * dy), p = v3(x, TIE[1] + dy, 5.2); ball.position.copy(p); ball.rotation.z = Math.asin(dy / LEN); const a = v3(TIE[0], TIE[1], 5.2), d = p.clone().sub(a); line.position.copy(a.clone().add(p).multiplyScalar(0.5)); line.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); };
  const plan = { frame: [3.8, 1.6, 31, 32], build(k) {
    const { add, run: pipe, stream, from } = k, way = (n, h, p) => { pipe(h === 'E' ? 0.17 : 0.2, M.std(HUES[h]), p); stream(n, h === 'N' ? BLU : h === 'E' ? GRN : YEL, p.map(q => [q[0], q[1], q[2] + 0.4]), h === 'N', h === 'E'); }, jt = JY + 1.9, pt = PY + 1.9;
    k.door(-12);
    way('L', 'L', from(-0.8, JX - 0.6, 14.85, Z, jt)); way('K', 'K', [[JX + 0.6, jt, Z], [JX + 0.6, jt + 1.4, Z], [JX + 3.2, jt + 1.4, Z], [JX + 3.2, -4.6, Z], [PX - 0.6, -4.6, Z], [PX - 0.6, pt, Z]]); way('N', 'N', [[P0[0] - 0.3, 0, Z], [P0[0] - 0.3, 13.6, Z], [JX + 4, 13.6, Z], [JX + 4, -5.2, Z], [PX + 0.6, -5.2, Z], [PX + 0.6, pt, Z]]); way('E', 'E', [[P0[0] + 0.2, 0, Z], [P0[0] + 0.2, 12.6, Z], [JX + 4.8, 12.6, Z], [JX + 4.8, -5.8, Z], [PX, -5.8, Z], [PX, pt, Z]]);
    const steel = M.std(0xb9c4cd, { metalness: 0.5, roughness: 0.4 }), blue = M.std(0x3f8fe0, { roughness: 0.15, transparent: true, opacity: 0.75 });
    add(slab(10.4, 11.4, 0.3, 0.3, steel, [TX, T0 + 5.4, 1.4]), slab(10.4, 11.4, 5, 0.3, steel, [TX, T0 + 5.4, 1.4], [[0, 0.1, 9.6, 10.7, 0.2]], 0.08), slab(11, 0.6, 5.6, 0.1, M.std(0x7a5a3e), [TX, T0 - 0.7, 1.2]), ...[8.6, 17.2].map(x => slab(0.7, 14, 0.7, 0.05, M.std(0x7a5a3e), [x, -7.2, 3])));
    water = slab(9.5, 10, 3.6, 0.05, blue, [0, 0, 0], [], 0.02); water.position.set(TX, T0 + 5, 1.8); add(water);
    ball = group((() => { const o = new T.Mesh(new T.CapsuleGeometry(0.55, 0.9, 8, 18), M.orange()); o.rotation.z = Math.PI / 2; o.castShadow = true; return o; })()); line = rod(0.09, LEN, M.dark(), [0, 0, 0], 'y'); add(ball, line, rod(0.3, 0.5, M.std(0x59636e), [TIE[0], TIE[1], 5.2], 'y'), stick([TIE[0], TIE[1], 5.2], [TIE[0], 12.2, 5.2], 0.09, M.dark()), wire([[TIE[0], 12.2, 5.2], [8.6, 12.9, 4], [5.6, 10, 1], [JX + 3.2, JY - 1.75, 0.6]], 0.13));
    // المضخة وأنبوبها، وحنفية البيت
    const body = M.std(0x2f5f94, { roughness: 0.45 }); rotor = group(...[0, 1, 2].map(i => { const o = slab(0.24, 2.2, 0.1, 0.05, M.white()); o.rotation.z = i * Math.PI / 3; return o; })); rotor.position.set(PX - 4.4, PY - 3.2, 4.2);
    add(rod(1.6, 5.4, body, [PX - 0.6, PY - 3.2, 2.2], 'x'), ...[-2, -1, 0, 1].map(q => rod(1.72, 0.16, body, [PX - 0.6 + q, PY - 3.2, 2.2], 'x')), rod(1.9, 1.4, M.std(0x59636e), [PX + 2.7, PY - 3.2, 2.2], 'x'), slab(6, 0.5, 3, 0.1, M.dark(), [PX, FY + 0.25, 0.8])); const pc = M.std(0xd7dde2, { roughness: 0.4 }), pp = (a, b) => add(stick(a, b, 0.32, pc), orb(0.34, pc, b));
    pp([PX + 2.7, PY - 1.6, 2.2], [PX + 2.7, 13.4, 2.2]); pp([PX + 2.7, 13.4, 2.2], [10.6, 13.4, 3]); pp([10.6, 13.4, 3], [10.6, 11.2, 3]); pp([PX + 3.4, PY - 3.2, 2.2], [20, PY - 3.2, 2.2]); pp([18.1, 1.2, 3], [19.2, 1.2, 3]);
    flow = rod(0.24, 8, M.std(0x6fb4f0, { transparent: true, opacity: 0.8 }), [10.6, 7.4, 3], 'y'); spill = group(...Array.from({ length: 10 }, (_, i) => { const o = orb(0.2, M.std(0x6fb4f0)); o.i = i; return o; })); add(rotor, flow, spill); rotor.visible = false; flow.visible = spill.visible = false; setLevel(60);
    return () => {};
  } };
  const pump = k => { if (k !== run) g.sound('contact'); run = k; g.hum(k ? 1 : 0); g.room.live(k ? ['L', 'K', 'N'] : []); flow.visible = k; };
  const hook = () => { const old = w.tick; if (old.tank) return; w.tick = t => { old(t); if (flow.visible) { const top = 11.2, bot = Y(lvl); flow.scale.y = Math.max(0.05, (top - bot) / 8); flow.position.y = (top + bot) / 2; flow.position.x = 10.6 + (w.still ? 0 : Math.sin(t * 40) * 0.02); } if (spill.visible) spill.children.forEach(o => { const q = (t * 0.7 + o.i / 10) % 1; o.position.set(18.3 + (o.i % 3) * 0.25, 11.4 - q * q * 24, 5 + (o.i % 2) * 0.5); }); }; w.tick.tank = 1; };
  return circuit(g, w, {
    plan, feed: 1, show: ['L', 'K', 'N'],
    stations: [
      { make: unit, part: joinPart(), name: 'علبة العوامة', x: JX, y: JY, view: [JX, JY + 0.1, 8, 9.6], terms: [['jC', 'COM', 'الطرف الأسود المشترك'], ['jB', 'BU', 'الطرف الأزرق'], ['jN', 'BN', 'الطرف البني']], cords: ['L', 'K'], notes: [['من تحت: أسلاك العوامة الثلاثة\nأسود BK، أزرق BU، بني BN', 0.2, -3.3]] },
      { make: unit, part: pumpPart(), name: 'المضخة', x: PX, y: PY, view: [PX, PY + 0.2, 7.8, 9.4], terms: id3('p'), cords: ['K', 'E', 'N'], notes: [['من علبة العوامة ومن الطبلون', 0.2, 3.3, 'src']] }],
    intro: 'العوامة كرة تطفو على الماء، وفي داخلها مفتاح يتقلب مع ميلها. حين ينقص الماء تتدلى فتشغّل المضخة، وحين يمتلئ الخزان ترتفع فتوقفها.\nألوان أسلاك العوامة هنا شائعة، لكنها تختلف بين المصانع. اتبع الورقة التي معها.',
    notes: [SRC, ['علبة العوامة', JX, JY - 3.6], ['المضخة', PX - 1, PY + 3.6, 2], ['الخزان', TX, 12.8, 4], ['العوامة', 12.4, 4.2, 5.5, 'org']],
    why: { 'L>jC': 'البني القادم من الطبلون في الأسود المشترك: منه يدخل الطور إلى مفتاح العوامة.', 'K>jB': 'البرتقالي في الأزرق: يتصل بالمشترك حين تنزل العوامة، أي حين ينقص الماء.', 'K>pL': 'البرتقالي في L: يصل الطور إلى المضخة حين تسمح العوامة.', 'N>pN': 'الأزرق في N: محايد من الطبلون مباشرة، لا يمر بالعوامة.', 'E>pE': 'الأرضي على جسم المضخة: معدن قرب الماء، فلا تهمله أبدًا.' },
    judge: tankVerdict,
    fault({ g, w, R, back }, v) {
      if (!v.over) { broke(plan, [PX, PY, 2], 'نرفع القاطع والخزان ناقص…')({ g, w, R, back }, v); return; }
      hook(); w.dimTo(0); R.view(); setLevel(70); w.wait(0.8, () => { g.say('الخزان شبه ممتلئ، والعوامة مرتفعة، والمضخة تعمل…'); setLevel(88); pump(true); w.anim(3, k => { setLevel(88 + 18 * Math.min(1, k * 1.2)); if (k > 0.7) spill.visible = true; }, () => { g.sound('warn'); w.wait(1.2, () => { pump(false); g.fail(v, back); w.wait(1.4, () => { spill.visible = false; }); }); }); });
    },
    test({ g, w, R }) {
      hook(); spill.visible = false; w.lights(1); w.dimTo(0); w.xray(1); w.view(9, 0.8, 26, 30); g.notes(); setLevel(60); pump(false); let open = false;
      const show = () => g.meter(`${Math.round(lvl)}%`, run ? 'المضخة تعمل' : 'المضخة واقفة', 1), go = (to, s, end) => { const a = lvl; w.anim(s, k => { setLevel(a + (to - a) * k); const n = floatStep(lvl, run); if (n !== run) pump(n); show(); }, end); };
      show(); g.say('الخزان في منتصفه، والمضخة واقفة. افتح حنفية البيت.'); g.targets([{ id: 'tap', label: 'حنفية البيت', big: true, at: () => v3(18.4, 1.4, 4), tap() { if (open) return; open = true; g.targets([]); g.say('الماء ينقص، والعوامة تنزل معه…'); go(29.5, 4, () => { g.sound('snap'); g.say('مالت العوامة إلى أسفل فأغلقت مفتاحها، فاشتغلت المضخة وحدها. الخزان يمتلئ…'); go(90.5, 6, () => g.say('ارتفعت العوامة ومالت إلى أعلى، ففتحت مفتاحها ووقفت المضخة. لم يلمس أحد شيئًا.', ['تابع', tie])); }); } }]);
      const tie = () => { g.meter(); g.notes(note('طول السلك الحر', 12, 13, 5.4, 'org')); quiz(g, 'تعمل المضخة عند 30% وتقف عند 90%. ماذا لو قصّرت السلك الحر بين الثقل والعوامة؟', [['تعمل وتقف مرات كثيرة', 1, 'صحيح. السلك القصير يتقلب مع تغير صغير في الماء، فتبدأ المضخة كل دقائق وتتلف. الطول الحر هو الذي يحدد المسافة بين البدء والوقوف.'], ['لا يتغير شيء', 0, 'العوامة تدور حول نقطة تثبيت السلك. فكّر: كم يتحرك الماء حتى تنقلب لو كان سلكها قصيرًا؟']], amps); };
      const amps = () => { g.notes(); quiz(g, 'مضختنا تسحب نحو 4 أمبير. ومكتوب على العوامة 10(8) A. وعند جارك مضخة تسحب 11 أمبير، فهل يوصلها بهذه العوامة مباشرة؟', [['لا، يحتاج كونتاكتور', 1, 'صحيح. الرقم بين القوسين حد المحركات: 8 أمبير. فتشغّل العوامة ملف الكونتاكتور بتيار صغير، والكونتاكتور يشغّل المضخة.'], ['نعم، الفرق بسيط', 0, 'تيار بدء المحرك أضعاف 11 أمبير. ستلتحم نقاط العوامة، فتبقى المضخة تعمل والماء يفيض.']], dry); };
      const dry = () => quiz(g, 'المضخة تسحب من خزان أرضي. ماذا لو فرغ وهي تعمل؟', [['تتوقف وحدها', 0, 'عوامة الخزان العلوي تراها ناقصة فتبقيها تعمل بلا ماء، فتسخن ويتلف مانع التسرب فيها.'], ['تحتاج عوامة ثانية في الأرضي', 1, 'صحيح. عوامة ثانية على التوالي مع الأولى، نستعمل سلكها البني: تتصل ما دام في الأرضي ماء، وتقطع حين يفرغ.']], () => { w.xray(0); R.live([]); g.win({ title: 'الخزان يملأ نفسه', text: 'الأسود والأزرق للملء، والأسود والبني للتفريغ والحماية من الجفاف. اعزل السلك غير المستعمل وحده، واجعل الوصلات في علبة جافة خارج الماء، وعلى الدائرة حماية تسرب 30 مللي أمبير.' }); });
    },
  });
};
export const AUTO = { dusk: { holes: [], build: duskGame }, ceilfan: { holes: [], build: ceilGame }, tank: { holes: [], build: tankGame } };
