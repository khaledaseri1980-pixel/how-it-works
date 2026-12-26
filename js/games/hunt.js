// «ابحث عن العطل»: شكوى واحدة وأربعة أسباب، ثم قاطع يفصل. كل القراءات من faultRead في rules.js.
import { M, T, backbox, cord, group, orb, rod, slab, v3, words } from './scene.js';
import { faultRead } from './rules.js';
import { BLU, CY, HUES, LX, LZ, P0, YEL, device, holders, probe, room } from './levels.js';

const PLAN = { frame: [4.6, 2, 29, 32], build({ add, run, from, stream, door }) {
  door(-10.6); const Z = -0.8, L = from(-0.8, -0.5, 14.85), K = [[0, 1.25, Z], [0, CY + 1, Z], [LX - 0.3, CY + 1, Z], [LX - 0.3, CY + 1, LZ], [LX - 0.3, CY + 0.1, LZ]], N = [[P0[0] - 0.3, 0, Z], [P0[0] - 0.3, CY + 0.4, Z], [LX + 0.3, CY + 0.4, Z], [LX + 0.3, CY + 0.4, LZ], [LX + 0.3, CY + 0.1, LZ]];
  for (const [n, h, p] of [['L', 'L', L], ['K', 'K', K], ['N', 'N', N]]) { run(0.2, M.std(HUES[h]), p); stream(n, h === 'N' ? BLU : YEL, p.map(q => [q[0], q[1], q[2] + 0.4]), h === 'N'); }
} };
const SPOTS = { mcb: 'خرج القاطع', com: 'دخل المفتاح (COM)', l1: 'خرج المفتاح (L1)', ab: 'بين طرفي اللمبة', nb: 'المحايد عند اللمبة، مع الأرضي' };
const SHORT = { mcb: 'القاطع', com: 'دخل المفتاح', l1: 'خرج المفتاح', ab: 'طرفا اللمبة', nb: 'المحايد مع الأرضي' };
const FAULTS = {
  loose: ['سلك الطور قبل المفتاح', 'سلك البني مفكوك في صندوق التوزيع قبل المفتاح، فلم تصل الكهرباء إلى COM.', 'شدّ السلك في وصلته'],
  sw: ['المفتاح', 'تلامس المفتاح احترق: يدخله 230 فولت ولا يخرج منه شيء وهو مضغوط.', 'بدّل المفتاح'],
  bulb: ['اللمبة', 'وصل 230 فولت كاملًا بين طرفي اللمبة ولم تضئ، فالعطل فيها هي.', 'بدّل اللمبة'],
  neutral: ['سلك المحايد', 'المحايد مقطوع: وصل الطور إلى اللمبة ولم يجد طريقًا للعودة، فظهر 230 فولت على السلك الأزرق نفسه. لهذا لا تثق باللون.', 'أعد وصل المحايد'],
};
export const ORDER = ['mcb', 'com', 'l1', 'ab', 'nb'];

function huntGame(g, w) {
  const S = w.S, R = g.room = room(w, [0, 0], 1, { plan: PLAN, feed: 0 }), { P, box } = R; w.probe = probe(); S.add(w.probe);
  const sw = device(S, { kind: 'one', name: 'المفتاح', x: 0, y: 0, terms: [['S1', 'COM', 'الطرف COM'], ['S2', 'L1', 'الطرف L1']], cords: ['L', 'K'], notes: [] }), la = holders(S, { name: 'اللمبة', x: LX, lamps: [{ dx: 0, terms: [['A', 'L', 'الطرف L'], ['B', 'N', 'الطرف N']] }], cords: [['K1', 0], ['N', 0]], notes: [] });
  const link = (d, m) => { d.reset(); d.screws.forEach(q => q.turn(1)); for (const [id, to] of m) { const c = d.cords.find(q => q.id === id), h = d.holes.find(q => q.id === to); c.at = to; c.tip.copy(h.at()); c.dir.copy(h.dir ? h.dir() : v3(0, -1, 0)); c.draw(1); } };
  const at = { mcb: () => box.spot, com: () => sw.holes[0].at(), l1: () => sw.holes[1].at(), ab: () => la.holes[0].at(), nb: () => la.holes[1].at() };
  const view = s => s === 'mcb' ? w.view(...P, 8.8, 15) : w.view(...(s === 'com' || s === 'l1' ? sw : la).view);
  const setup = fault => { w.lights(1); w.xray(0); bench.visible = false; link(sw, [['L', 'S1'], ['K', 'S2']]); link(la, [['K1', 'A'], ['N', 'B']]); box.set(true); sw.set(true); la.bulbs[0].lit(fault ? 0 : 0.45); R.live([]); w.dimTo(fault ? 0.45 : 0.3); };
  const touch = (s, done) => { const p = w.probe, q = at[s]().clone(); p.visible = true; w.anim(0.6, k => p.position.copy(q).add(v3(1.5 * (1 - k), -0.45 - 2 * (1 - k), 0.35 + 2 * (1 - k))), () => { g.sound('beep'); done(); }); };
  const lift = () => { w.probe.visible = false; g.meter(); };
  const show = v => g.meter(`${v} V`, v ? 'يوجد جهد' : 'لا يوجد جهد', v > 0);

  /* ---- الشرح على دائرة سليمة ---- */
  const LESSON = { mcb: 'نبدأ من المصدر. 230 فولت عند خرج القاطع: المصدر سليم. لو قرأت صفرًا هنا لكان العطل في القاطع أو قبله، ولا معنى لفحص ما بعده.', com: 'ننتقل إلى دخل المفتاح. 230: السلك من القاطع إلى هنا سليم. لو قرأت صفرًا هنا و230 عند القاطع، فالعطل بين النقطتين: أي في السلك.', l1: 'خرج المفتاح وهو مضغوط. 230: المفتاح يوصل. لو دخله 230 وخرج صفر، فالمفتاح تالف.', ab: 'بين طرفي اللمبة: 230 فولت، أي وصل الطور ووصل المحايد معًا. لو كانت القراءة 230 واللمبة مطفأة، فاللمبة محترقة.', nb: 'وهذه حيلة الفنيين: السلك الأزرق مع الأرضي. السليم يقرأ نحو صفر. لو قرأ 230 فالمحايد مقطوع بعده، ورجع إليه الطور عبر اللمبة.' };
  const lesson = { name: 'الشرح', enter() { setup(null); const start = ['ابدأ الفحص', () => { lift(); g.next(); }];
    const step = i => { if (i === ORDER.length) { lift(); R.view(); w.xray(1); R.live(['L', 'K', 'N']); g.notes(); g.say('الخلاصة: امشِ مع التيار من المصدر إلى الحمل. العطل يقع بين آخر نقطة سليمة وأول نقطة معطلة.\nالقياس والكهرباء موصولة عمل فني مدرّب، وهنا نتعلمه بأمان.', start); return; }
      const s = ORDER[i]; w.xray(0); R.live([]); lift(); view(s); g.say(`${i + 1} من ${ORDER.length} · ${SPOTS[s]}\n…`); w.wait(0.9, () => touch(s, () => { show(faultRead(null, s)); g.say(`${i + 1} من ${ORDER.length} · ${SPOTS[s]}\n${LESSON[s]}`, ['التالي', () => step(i + 1)], start); })); }; step(0); } };

  /* ---- أربعة أعطال بالشكوى نفسها ---- */
  const kinds = Object.keys(FAULTS); for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  const hunt = (fault, n) => ({ name: `العطل ${['الأول', 'الثاني', 'الثالث', 'الرابع'][n]}`, enter() {
    setup(fault); g.fault = fault; const seen = {}, me = n + 2;
    const hub = first => { lift(); R.view(); w.xray(0); g.notes(['المفتاح', () => v3(0.4, 3.4, 1), ''], ['اللمبة', () => v3(LX - 0.6, 7.6, LZ), '']);
      g.say(first ? `الشكوى: «ضغطت المفتاح واللمبة لا تضيء»${n ? '. الشكوى نفسها، لكن السبب مختلف' : ''}. قِس حيث تريد، ثم حدّد السبب.` : `قراءاتك: ${ORDER.filter(s => s in seen).map(s => `${SHORT[s]} ${seen[s]}`).join('، ')}.\nهل عرفت السبب، أم تقيس نقطة أخرى؟`, ['قِس عند القاطع', () => { g.targets([]); g.notes(); view('mcb'); w.wait(0.8, () => read('mcb')); }], ...(first ? [] : [['حدّدت السبب', pick]]));
      g.targets([{ id: 'sw', label: 'افحص المفتاح', big: true, at: () => v3(0, -2.4, 1.6), tap: () => zoom(['com', 'l1']) }, { id: 'lamp', label: 'افحص اللمبة', big: true, at: () => v3(LX, 12, LZ + 1), tap: () => zoom(['ab', 'nb']) }]); };
    const zoom = L => { g.notes(); lift(); view(L[0]); g.say(L[0] === 'com' ? 'ظهر المفتاح، وهو على وضع التشغيل. أي طرف تقيس؟' : 'أطراف اللمبة. الطرف L: القياس بين الطرفين. والطرف N: القياس بين الأزرق والأرضي.', ['رجوع', () => hub()]);
      g.targets(L.map((s, i) => ({ id: s, label: SPOTS[s], cls: 'hole', tag: [['COM', 'L1'], ['L', 'N']][+(L[0] === 'ab')][i], at: at[s], tap: () => read(s, L) }))); };
    const read = (s, L) => { g.targets([]); g.say(`${SPOTS[s]}…`); touch(s, () => { const v = seen[s] = faultRead(fault, s); show(v); if (L) { const more = L.find(q => q !== s); g.say(`${SPOTS[s]}: ${v} فولت.`, ['رجوع', () => hub()], ...(more in seen ? [] : [[`قِس ${{ com: 'COM', l1: 'L1', ab: 'الطرفين', nb: 'الأزرق' }[more]}`, () => { lift(); read(more, L); }]])); } else g.say(`${SPOTS[s]}: ${v} فولت.`, ['إلى الغرفة', () => hub()]); }); };
    const PLACE = { loose: [-4.8, 14.6, 0.6], sw: [0, -2.4, 1.6], neutral: [5.2, CY - 0.4, 0.6], bulb: [LX, 10.6, LZ + 1] };
    const pick = () => { lift(); w.xray(1); R.view(); g.notes(...Object.entries(PLACE).map(([k, p]) => [FAULTS[k][0], () => v3(p[0] + (k === 'loose' ? 3.3 : 0), p[1] - (k === 'loose' ? 5 : 3), p[2]), k === 'neutral' || k === 'loose' ? 'src' : ''])); g.say('أين العطل؟ المس مكانه.', ['أقيس أكثر', () => hub()]);
      g.targets(Object.entries(PLACE).map(([k, p]) => ({ id: 'f-' + k, label: FAULTS[k][0], big: true, at: () => v3(...p), tap: () => k === fault ? right() : miss(k) }))); };
    const miss = k => { g.sound('dead'); const s = ORDER.find(q => faultRead(k, q) !== faultRead(fault, q)), a = faultRead(k, s), b = faultRead(fault, s); seen[s] = b; g.targets([]); g.say(`ليس هنا. لو كان العطل في ${FAULTS[k][0]} لقرأ الجهاز ${a} فولت عند «${SPOTS[s]}»، لكنه يقرأ ${b}. القياس يستبعد قبل أن تفك شيئًا.`, ['أكمل الفحص', () => hub()]); };
    const right = () => { g.sound('ok'); g.notes(); g.targets([]); w.xray(0); g.say(`صحيح. ${FAULTS[fault][1]}\nعرفت المكان، فماذا قبل أن تمد يدك؟`, ['أفصل القاطع', off], ['أصلحه مباشرة', () => { view(fault === 'bulb' || fault === 'neutral' ? 'ab' : 'com'); w.wait(0.8, () => { const q = at[fault === 'bulb' || fault === 'neutral' ? 'nb' : 'com'](); g.sound('zap'); g.flash(); w.spark(q, 'arc', q.clone().add(v3(0, -1.6, 0.6))); g.fail({ kind: 'bad', title: 'صعقة!', text: 'شخّصت العطل صحيحًا، لكنك لمست الأسلاك والقاطع يعمل. افصله أولًا، ثم افحص الجهد مرة أخيرة، ثم أصلح.' }, me); }); }]); };
    const off = () => { view('mcb'); g.say('افصل القاطع البرتقالي.'); g.targets([{ id: 'breaker', label: 'القاطع', at: at.mcb, tap() { g.targets([]); g.sound('breaker'); box.set(false); w.wait(0.7, mend); } }]); };
    const mend = () => { const lampSide = fault === 'bulb' || fault === 'neutral', c = fault === 'neutral' ? la.cords[1] : sw.cords[0]; w.view(...(lampSide ? la : sw).view); g.say(`${FAULTS[fault][2]}.`); if (fault === 'neutral' || fault === 'loose') { const h = c.tip.clone(); w.anim(0.5, k => { c.tip.copy(h).add(v3(0, 0.6 * k, 0.5 * k)); c.draw(1); }); c.was = h; }
      g.targets([{ id: 'fix', label: FAULTS[fault][2], big: true, at: () => lampSide && fault === 'bulb' ? la.bulbs[0].at() : c.tip.clone(), tap() { g.targets([]); g.sound('turn'); const done = () => { g.sound('tight'); w.wait(0.5, back); };
        if (fault === 'bulb') la.bulbs[0].turn(w, true, () => { g.sound('turn'); la.bulbs[0].turn(w, false, done); }); else if (fault === 'sw') { sw.shake(w, done); g.sound('snap'); } else { const a = c.tip.clone(); w.anim(0.5, k => { c.tip.lerpVectors(a, c.was, k); c.draw(1); }, done); } } }]); };
    const back = () => { view('mcb'); g.say('أعد القاطع.'); g.targets([{ id: 'breaker', label: 'القاطع', at: at.mcb, tap() { g.targets([]); g.sound('breaker'); box.set(true); w.wait(0.6, () => { R.view(); w.xray(1); w.dimTo(0.2); la.bulbs[0].lit(1); R.live(['L', 'K', 'N']); g.sound('ok'); g.say(`أضاءت. ${n < 3 ? 'عطل آخر بالشكوى نفسها؟' : 'بقي عطل من نوع مختلف: قاطع يفصل كلما أعدته.'}`, ['التالي', () => { R.live([]); g.next(); }]); }); } }]); };
    hub(true);
  } });

  /* ---- القاطع يفصل ---- */
  const bench = group(slab(17, 0.5, 5, 0.1, M.std(0x9a7350), [10.6, -8.2, 0.1])), X = [5, 10.6, 16.2], N3 = ['الغلاية', 'المحمصة', 'المصباح']; S.add(bench);
  const shade = M.std(0xf1e3c4, { side: T.DoubleSide, emissive: 0xffc36a, emissiveIntensity: 0 }), cone = new T.Mesh(new T.CylinderGeometry(0.7, 1.3, 1.5, 28, 1, true), shade); cone.position.set(X[2], -4.6, 2.6);
  bench.add(rod(1.3, 2.4, M.steel(), [X[0], -6.7, 2.6], 'y', 1.45), orb(0.2, M.dark(), [X[0], -5.4, 2.6]), rod(1.1, 0.2, M.steel(), [X[0], -5.55, 2.6], 'y'), slab(0.4, 1.8, 0.4, 0.15, M.dark(), [X[0] + 1.65, -6.6, 2.4]), slab(3.6, 2.2, 2, 0.35, M.std(0xc8372d, { roughness: 0.35 }), [X[1], -6.8, 1.6], [], 0.12), slab(2.8, 0.2, 1, 0.08, M.dark(), [X[1], -5.68, 2.1]), slab(0.3, 0.6, 0.3, 0.08, M.dark(), [X[1] + 1.95, -6.5, 2.4]), rod(0.9, 0.25, M.dark(), [X[2], -7.6, 2.6], 'y'), rod(0.1, 2.6, M.brass(), [X[2], -6.3, 2.6], 'y'), cone, ...X.map(x => slab(2.6, 2.6, 0.45, 0.2, M.white(), [x, -1.6, 0])), ...X.flatMap(x => [[0, 0.45, 0.2, 0.4], [-0.45, -0.25, 0.38, 0.18], [0.45, -0.25, 0.38, 0.18]].map(([a, b, c, d]) => slab(c, d, 0.03, 0.02, M.dark(), [x + a, -1.6 + b, 0.44], [], 0.005))));
  const leads = X.map((x, i) => { const c = cord(S, { root: [x - 1.1, -7.3, 1.4], home: [x - 1.6, -7.5, 4], hue: 'B', r: 0.13, lead: [-1, 0.2, 0], free: [0, 0.2, -1] }), p = slab(1.5, 1.5, 0.8, 0.25, M.dark(), [0, 0, 0]); bench.add(p); c.plug = p; c.i = i; return c; });
  bench.visible = false; leads.forEach(c => { c.show(false); c.plug.visible = true; });
  const trip = { name: 'القاطع يفصل', enter() {
    setup(null); la.bulbs[0].lit(1); bench.visible = true; const bad = g.bad = Math.floor(Math.random() * 3), into = [1, 1, 1], tried = new Set(); let on = false, combos = 0; box.set(false);
    const set = (i, k) => { const c = leads[i], a = c.tip.clone(), b = k ? v3(X[i], -1.6, 1.2) : v3(X[i] - 1.4, -7.3, 4); into[i] = +k; w.anim(0.4, q => { c.tip.lerpVectors(a, b, q); c.plug.position.copy(c.tip).add(v3(0, 0, -0.75)); c.draw(1); }); };
    leads.forEach((c, i) => { c.show(true); c.end.visible = false; c.tip.set(X[i], -1.6, 1.2); c.plug.position.set(X[i], -1.6, 0.45); c.dir.set(0, 0.2, -1).normalize(); c.draw(1); });
    const glow = () => { shade.emissiveIntensity = on && into[2] ? 1.2 : 0; }, boom = f => { g.sound('bang'); g.flash(); on = false; box.set(false); glow(); w.wait(0.5, f); };
    const bench0 = msg => { w.view(10.4, -4, 18.5, 15); g.notes(...X.map((x, i) => [N3[i], () => v3(x, -10, 3), into[i] ? 'org' : ''])); g.say(msg || `القاطع ${on ? 'يعمل' : 'مفصول'}. المس جهازًا لتفصله أو توصله.`, ['جرّب القاطع', () => attempt()], ...(tried.size ? [['حدّدت الجهاز', choose]] : []));
      g.targets(X.map((x, i) => ({ id: 'd' + i, label: `${into[i] ? 'افصل' : 'وصّل'} ${N3[i]}`, big: true, on: !!into[i], at: () => v3(x, -6.6, 4), tap() { g.targets([]); g.sound('snap'); set(i, !into[i]); w.wait(0.5, () => { glow(); if (on && into[bad]) { tried.add('t'); boom(() => bench0(`وصّلت ${N3[i]} فدوّى صوت وفصل القاطع. ما الذي تستنتجه؟`)); } else bench0(); }); } }))); };
    const attempt = () => { g.targets([]); g.notes(); view('mcb'); combos++; g.say('نرفع القاطع…'); w.wait(1, () => { g.sound('breaker'); box.set(true); on = true; w.wait(0.45, () => { if (into[bad]) { tried.add('t'); boom(() => g.say(`فصل من جديد في لحظته. الفصل الفوري يعني تماسًا، لا حملًا زائدًا.${into.every(Boolean) ? ' أي جهاز؟ افصلها ثم أعدها واحدًا بعد آخر.' : ''}`, ['إلى الأجهزة', () => bench0()])); } else { tried.add('h'); g.sound('ok'); g.say(into.some(Boolean) ? 'ثبت القاطع. إذن الأجهزة الموصولة الآن سليمة.' : 'ثبت القاطع والأجهزة كلها مفصولة. إذن الأسلاك في الجدار سليمة، والعطل في جهاز.', ['إلى الأجهزة', () => bench0()]); } }); }); };
    const choose = () => { g.say('أي جهاز فيه التماس؟ المسه.', ['أجرّب أكثر', () => bench0()]); g.targets(X.map((x, i) => ({ id: 'c' + i, label: N3[i], big: true, at: () => v3(x, -6.6, 4), tap() { g.targets([]); if (i !== bad) { g.sound('dead'); g.say(`${N3[i]} ليس السبب. وصّله وحده وارفع القاطع، وستراه يثبت.`, ['أكمل', () => bench0()]); return; } g.notes(); set(i, false); g.sound('ok'); box.set(true); on = true; w.wait(0.6, () => { glow(); g.win({ title: 'وجدت الأعطال الخمسة', text: `كان التماس داخل ${N3[i]}. القاعدة في كل الأعطال واحدة: قسّم الدائرة، واختبر كل قسم، حتى يبقى قسم واحد. ولا تُعد قاطعًا يفصل مرارًا قبل أن تعرف السبب.` }); }); } }))); };
    bench0('الشكوى: «القاطع يفصل كلما رفعته». ثلاثة أجهزة على الدائرة نفسها. كيف تعرف المتهم؟');
  } };
  const quiet = s => { const f = s.enter; s.enter = () => { leads.forEach(c => { if (s !== trip) c.show(false); }); f(); }; return s; };
  const intro = { name: 'المسار', enter() { setup(null); R.view(g.first); w.xray(1); R.live(['L', 'K', 'N']); g.notes(['من الطبلون', () => v3(-3.4, 12, 0), 'src'], ['المفتاح', () => v3(0.4, 3.6, 1)], ['اللمبة', () => v3(LX - 0.6, 7.4, LZ)]); g.say('هذه دائرة سليمة: طور من القاطع إلى المفتاح، ثم إلى اللمبة، ثم يعود المحايد. سنتعلم فحصها نقطة نقطة، ثم أعطيك أعطالًا حقيقية لتجد سببها.', ['ابدأ', () => { R.live([]); g.notes(); g.next(); }]); } };
  return [intro, lesson, ...kinds.map(hunt), trip].map(quiet);
}
export const HUNT = { hunt: { holes: [[0, 0, 2.4, 2.5, 0.12]], build: huntGame } };
