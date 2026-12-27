// صنع توصيلة بثلاثة مقابس: كيبل، ثم ثلاثة مقابس على التوازي، ثم الفيش، ثم الفحص والتجربة والحمل الزائد. الحكم extVerdict في rules.js.
import { M, T, cord, group, mark, rod, screw, slab, v3 } from './scene.js';
import { SOCK, WHY, cover, outlet, plugKit, room, spot, tighten, wiring } from './levels.js';
import { ampTxt, extLoad, extVerdict } from './rules.js';

const ORD = ['الأول', 'الثاني', 'الثالث'], X = [-3.9, 0, 3.9], HUE = ['L', 'E', 'N'], SHORT = { L: 'البني', E: 'الأخضر والأصفر', N: 'الأزرق' }, TERM = { L: 'الطرف L', E: 'طرف الأرضي', N: 'الطرف N' };
const SLOTS = [[0, 0.22, 0.26, 0.5], [-0.62, -0.52, 0.5, 0.24], [0.62, -0.52, 0.5, 0.24]], WD = 13.6, HT = 6.4;
// أجهزة التجربة: ‏[الاسم، قدرته بالواط]
const SMALL = [['مصباح', 10], ['حاسوب', 60], ['مروحة', 50]], BIG = [['مدفأة', 2000], ['غلاية', 2200], ['مكواة', 2000]];

function game(g, w) {
  const S = w.S, had = S.children.length, R = g.room = room(w, SOCK, 1.6, { lamp: true }), house = S.children.slice(had);
  /* ---------- الطاولة والقطع ---------- */
  const bench = slab(120, 90, 0.2, 0.1, M.std(0xa98a68, { roughness: 0.85 }), [0, 0, 1.2]); S.add(bench);
  // العلبة: وجهها للأمام (+z)، وعلى الطاولة تُقلب فنرى ظهرها. المقبس الأول يسار من الخلف، ويمين من الأمام
  const parts = X.map(() => outlet(false)), face = X.flatMap(x => SLOTS.map(([a, b, c, d]) => [x + a, b - 1.05, c, d, 0.03]));
  parts.forEach((p, i) => { p.back.position.set(-X[i], -0.55, 0); });
  const strip = group(slab(WD, HT, 2.1, 0.6, M.white(), [0, 0.5, -1.3], [[0, 0, WD - 0.6, HT - 0.6, 0.4]], 0.07), slab(WD, HT, 0.32, 0.6, M.white(), [0, 0.5, 0.8], face, 0.07), ...X.map(x => slab(3.3, 3.5, 0.05, 0.25, M.std(0xe9e6dd), [x, -0.55, 1.1], SLOTS.map(([a, b, c, d]) => [a, b, c, d, 0.03]), 0.015)),
    ...X.flatMap(x => [...SLOTS.map(([a, b, c, d]) => slab(c, d, 0.02, 0.01, M.dark(), [x + a, b - 0.55, 0.82], [], 0.005)), mark('EARTH', 0.42, [x + 0.62, -0.25, 1.16], '#1d3a63'), mark('N', 0.4, [x - 0.62, -1.6, 1.16], '#1d3a63'), mark('L', 0.4, [x + 0.62, -1.6, 1.16], '#1d3a63')]), ...parts.map(p => p.back)); S.add(strip);
  const Z = 3.75, plate = slab(WD, HT, 0.22, 0.6, M.std(0xdcd8cc), [0, 0, 0], [], 0.06); S.add(plate);
  const skin = M.std(0xf4f2ec, { roughness: 0.35 }), sheath = group(rod(0.46, 12, skin, [-11.5, 2.65, 1.95], 'x'), rod(0.62, 0.7, M.dark(), [-7.05, 2.65, 1.95], 'x')), bar = slab(0.55, 1.75, 0.18, 0.2, M.std(0xe4dccb), [-5.95, 2.65, 2.4]), grip = [screw([-5.95, 3.28, 2.62], 0.2, 0.22), screw([-5.95, 2.02, 2.62], 0.2, 0.22)]; S.add(sheath, bar, ...grip);
  // أسلاك كل مقبس: الأول من الكيبل، وما بعده من أطراف المقبس الذي قبله
  const hole = (i, j) => spot(parts[i].b, j); const flat = () => { strip.rotation.y = Math.PI; strip.scale.setScalar(1); strip.position.set(0, 0, 1.2 + 1.2); strip.updateMatrixWorld(true); }; flat();
  const sets = X.map((x, i) => HUE.map((h, j) => { const r = i ? hole(i - 1, j).add(v3(0.14, -0.05, 0)) : v3(-5.4, 2.65 + (j - 1) * 0.2, 1.95 + (j === 1 ? 0.2 : -0.12)); return Object.assign(cord(S, { root: r.toArray(), home: [x + (j - 1) * 1.55, 4.5 + (j % 2) * 0.35, 4.1], hue: h, lead: i ? [[0.44, 1, 0.42], [-0.35, 1, 1.27], [0.22, 1, 0.01]][j] : [1, 0.12 * (1 - j), 0.35], arch: (i ? [[-0.28, 1.95], [0.53, 0.17], [-1.23, 3.02]] : [[-0.56, -0.71], [0.47, 1.3], [1, 0.12]])[j], free: [0, -1, -0.12] }), { id: h, k: h, name: i ? `الوصلة ${{ L: 'البنية', E: 'الخضراء والصفراء', N: 'الزرقاء' }[h]}` : `السلك ${SHORT[h]}` }); }));
  const holesOf = i => HUE.map((h, j) => ({ id: `T${h}${i}`, tag: h === 'E' ? 'EARTH' : h, label: `${TERM[h]} في المقبس ${ORD[i]}`, at: () => hole(i, j) }));
  const plug = plugKit(w), { all } = plug, gear = group(); S.add(gear);
  // أرجل الفيش في ظهره، ومجسّا جهاز القياس. PIN: موضع كل رِجل
  const PIN = { L: [1.28, -0.86], E: [0, 0.66], N: [-1.28, -0.86] }, back = (t, x, y) => { const m = mark(t, 0.62, [x, y, 0], '#1d3a63'); m.rotation.y = Math.PI; return m; };
  for (const h of HUE) { const [x, y] = PIN[h], e = h === 'E'; all.add(slab(e ? 0.42 : 0.68, e ? 0.68 : 0.36, e ? 2 : 1.6, 0.04, M.brass(), [x, y, e ? -2 : -1.6], [], 0.03), back(e ? 'EARTH' : h, x, e ? 1.45 : -1.5)); }
  const probes = [0xc62f2b, 0x23262c].map((c, i) => { const q = group(rod(0.07, 0.9, M.steel(), [0, 0, 0.45]), rod(0.2, 2.6, M.std(c), [0, 0, 2.2], 'z', 0.24)); q.rotation.set(i ? 0.75 : -0.75, i ? 0.35 : -0.35, 0); q.visible = false; S.add(q); return q; });
  /* ---------- مقطع الكيبل: ثلاثة خيارات ---------- */
  const COL = { L: M.std(0x7a4326), N: M.std(0x1f5fd6), E: M.std(0x1f9a45) }, YL = M.std(0xf3d21b), cut = (x, r, ids) => { const n = ids.length, o = group(rod(ids.length > 2 ? r * 2.75 : r * 2.4, 5, skin, [0, 0, 0], 'y')); ids.forEach((h, i) => { const a = Math.PI / 2 + i * 2 * Math.PI / n, q = [Math.cos(a) * r * 1.25, 0, Math.sin(a) * r * 1.25]; o.add(rod(r, 1.6, COL[h], [q[0], 3.1, q[2]], 'y'), rod(r * 0.62, 0.8, M.copper(), [q[0], 4.2, q[2]], 'y')); if (h === 'E') o.add(rod(r * 0.3, 1.58, YL, [q[0] - r * 0.15, 3.1, q[2] + r * 0.76], 'y')); }); o.position.set(x, -1.2, 2.6); return o; };
  const cuts = [[-4.2, 0.2, ['L', 'E', 'N'], '\u20663 × 0.75 mm²\u2069'], [0, 0.4, ['L', 'N'], '\u20662 × 1.5 mm²\u2069'], [4.2, 0.4, ['L', 'E', 'N'], '\u20663 × 1.5 mm²\u2069']].map(([x, r, ids, t]) => Object.assign(cut(x, r, ids), { t })); S.add(...cuts);
  /* ---------- غرفة التجربة ---------- */
  const Q = 0.68, slots = [[0, 0.32, 0.4, 0.6], [-0.62, -0.42, 0.6, 0.35], [0.62, -0.42, 0.6, 0.35]], wallSocket = group(slab(6.4, 6.4, 0.6, 0.45, M.white(), [0, 0, 0], slots.map(([x, y, a, b]) => [x * 1.6, y * 1.6, a, b, 0.04]), 0.14), ...slots.map(([x, y, a, b]) => slab(a, b, 0.02, 0.01, M.dark(), [x * 1.6, y * 1.6, 0.2], [], 0.005))); wallSocket.scale.setScalar(0.875);
  const hot = M.std(0xf4f2ec, { roughness: 0.35, emissive: 0xff3a10, emissiveIntensity: 0 }), cold = new T.Color(0xf4f2ec), red = new T.Color(0xff4a18), heat = k => { hot.color.lerpColors(cold, red, k); hot.emissiveIntensity = 0.75 * k; }, tube = (m, r) => { const o = new T.Mesh(new T.BufferGeometry(), m); o.castShadow = true; o.frustumCulled = false; gear.add(o); o.run = pts => { o.geometry.dispose(); o.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, r, 10); }; return o; }, lead = tube(hot, 0.3), FL = -12.4, ST = [0, -10.2, 1.7], K = 1.15, inlet = v3(WD / 2 * K, ST[1] + 2.65 * K, 1.2);
  const trail = () => { const a = v3(0, -7.1, 0.72).multiplyScalar(Q).add(plug.all.position); lead.run([a.clone().add(v3(0, 0.6, 0)), a, v3(a.x + 3.5, a.y - 1.2, 2.6), v3(11.6, -5.2, 2.6), v3(11.4, inlet.y - 0.2, 1.8), inlet.clone().add(v3(0.9, 0, 0)), inlet]); };
  // مروحة أرضية يسار التوصيلة
  const blades = group(...[0, 1, 2].map(i => { const b = slab(1, 2.1, 0.08, 0.45, M.std(0x9fc3e8), [0, 1.2, 0]); const q = group(b); q.rotation.z = i * 2.094; return q; }), rod(0.35, 0.4, M.navy(), [0, 0, 0.1])), ring = new T.Mesh(new T.TorusGeometry(2.6, 0.12, 10, 40), M.navy()); const fan = group(rod(1.5, 0.35, M.navy(), [0, -7, 0], 'y'), rod(0.16, 5, M.steel(), [0, -4.6, -0.2], 'y'), ring, blades); fan.position.set(-10.6, FL + 7.1, 3); gear.add(wallSocket, fan);
  // فيش جهاز صغير وسلكه. المكان من الأمام: الأول يمين
  const px = i => -X[i] * K, py = ST[1] - 0.55 * K, load = (color, i, to) => { const o = group(slab(2.5, 2.7, 0.95, 0.45, color, [0, 0, 0], [], 0.12), slab(1.4, 0.5, 0.05, 0.1, M.std(0xffffff, { transparent: true, opacity: 0.25 }), [0, 0.3, 0.95], [], 0.01)), c = tube(M.dark(), 0.13); o.in = v3(px(i), py, ST[2] + 1.35); gear.add(o); o.put = k => { o.visible = c.visible = k >= 0; if (k < 0) return; o.position.copy(o.in).add(v3(0, -1.5 * (1 - k), 5 * (1 - k))); const a = o.position; c.run([v3(a.x, a.y - 1.2, a.z + 0.4), v3(a.x, FL + 0.3, a.z + 1.5), v3((a.x + to[0]) / 2, FL + 0.2, 5.5), v3(...to)]); }; o.put(-1); return o; };
  const small = [load(M.navy(), 0, [9.92, FL + 0.3, 5.1]), load(M.dark(), 1, [1.5, FL + 0.2, 14]), load(M.white(), 2, [-10.6, FL + 0.3, 3])], big = [load(M.orange(), 0, [6, FL + 0.2, 14]), load(M.steel(), 1, [-1, FL + 0.2, 14]), load(M.navy(), 2, [-8, FL + 0.2, 14])];
  const spin = on => { fan.on = on; const go = () => fan.on && w.anim(1, k => { blades.rotation.z = -k * 12.566; }, go); if (on && !w.still) go(); };

  /* ---------- مشاهد اللعبة ---------- */
  const BOX = [0, 0.7, 15, 12], amp = l => `${ampTxt(extLoad(l).amps)} A`;
  const show = what => { const box = what === 'box', end = what === 'plug', trial = what === 'room', goal = what === 'goal'; bench.visible = !trial; bench.position.z = end ? -0.19 : 1.2; house.forEach(o => { o.visible = trial; }); strip.visible = box || trial || goal; plug.all.visible = end || trial || goal; sheath.visible = box; bar.visible = box && bar.on; grip.forEach(q => { q.visible = box && !!bar.on; }); plate.visible = false; gear.visible = trial; cuts.forEach(q => { q.visible = what === 'cut'; }); sets.flat().forEach(c => c.show(box && !!c.set)); if (box) flat(); if (end) plug.clear(); all.rotation.y = 0; probes.forEach(q => { q.visible = false; }); };
  const tidyPlug = () => { plug.clear(); plug.fuse.visible = plug.lid.visible = plug.seal.visible = true; plug.lid.position.set(0, 0, 1.2); plug.fuse.position.set(1.6, 0.15, 0.85); plug.fuse.rotation.z = 0; plug.lid.rotation.z = 0; plug.seal.turn(1); plug.cords.forEach(c => c.show(false)); };
  const fresh = () => { bar.on = false; w.lights(1); R.glow(0); R.lamp(false); spin(false); heat(0); small.concat(big).forEach(o => o.put(-1)); parts.forEach(p => p.b.screws.forEach(q => q.turn(0))); grip.forEach(q => q.turn(0)); sets.flat().forEach(c => { c.set = 0; }); };
  g.why = { ...WHY.plug, ...Object.fromEntries([0, 1, 2].flatMap(i => [
    [`L>TL${i}`, i ? `الوصلة البنية من L إلى L. فصار ${ORD[i]} على الطور نفسه، ويأخذ الجهد كاملًا لا نصفه.` : 'البني في L: هو الطور، ومنه تأتي الكهرباء إلى المقابس الثلاثة.'],
    [`N>TN${i}`, i ? 'الوصلة الزرقاء من N إلى N، فيجد تيار هذا المقبس طريق رجوعه.' : 'الأزرق في N: هو المحايد، ومنه يرجع تيار المقابس الثلاثة كلها.'],
    [`E>TE${i}`, i ? 'وصلة الأرضي من طرف إلى طرف. إن انقطعت هنا بقي هذا المقبس وما بعده بلا حماية.' : 'الأخضر والأصفر في طرف الأرضي: طريق آمن للتيار إن لمس الطور هيكل جهاز.'],
  ])) };
  let stages;
  const at = n => stages.findIndex(s => s.key === n), fault = (v, p, q, back) => { w.wait(0.9, () => { if (v.kind === 'shock') { g.sound('zap'); g.flash(); w.dimTo(0.75); w.spark(p, 'arc', q); } else if (v.kind === 'trip') { g.sound('bang'); g.flash(); w.spark(p, 'bang'); w.lights(0); w.wait(0.5, () => g.sound('breaker')); } else { g.sound('warn'); w.dimTo(0.35); w.spark(p); } g.fail(v, at(back)); }); };
  const wire = i => {
    const near = [X[i] - (i ? 1.5 : 0.7), 1.7, i ? 8.4 : 7.6, 9.6], q = wiring(g, w, sets[i], holesOf(i), a => { const v = extVerdict({ L: a[`TL${i}`], E: a[`TE${i}`], N: a[`TN${i}`] }, i); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.notes(); g.say('لو أدخلت الفيش في الجدار على هذا التوصيل…'); fault(v, hole(i, 1).add(v3(0, 0, 0.6)), v3(X[i], -2, 3), 'w' + i); },
      { name: `المقبس ${ORD[i]}`, view: () => near, reset() { sets.forEach((l, j) => l.forEach(c => { c.set = j <= i ? 1 : 0; })); show('box'); g.hint = i ? `هذه وصلات قصيرة، أولها مثبت في المقبس ${ORD[i - 1]}. ` : 'ظهر العلبة، والكيبل يدخل من اليسار. '; } }), go = q.enter;
    q.key = 'w' + i; q.enter = () => { go(); g.notes([i ? `من هنا يأتي:\nالمقبس ${ORD[i - 1]}` : 'من هنا يأتي:\nكيبل التوصيلة', () => i ? v3(X[i - 1] + 0.3, -1.6, 2.6) : v3(-6.4, 3.9, 2.6), 'src'], [`المقبس ${ORD[i]}`, () => v3(X[i], -2.6, 2.6)]); }; return q;
  };
  const close = cover(g, w, 'غطاء الظهر', 'اسحب الغطاء إلى ظهر العلبة، فلا تصل يد إلى الأطراف.', plate, [1, -8.4, 4.4], [0, 0.5, Z], () => [0, -2.2, 15, 16]), closeIn = close.enter; close.enter = () => { bar.on = true; show('box'); closeIn(); }; plate.seat = () => sets.flat().forEach(c => c.show(false));
  const bind = tighten(g, w, 'مشبك الكيبل', 'المشبك يمسك الكيبل من غلافه. لو شدّه أحد أو تعثر به، وقعت الشدة على الغلاف لا على الأطراف. شدّ برغييه.', grip, () => [-4.6, 2, 7, 7.6]), bindIn = bind.enter; bind.enter = () => { bar.on = true; show('box'); bindIn(); };
  const first = tighten(g, w, 'شدّ الأطراف', 'المقبس الأول فيه سلكان في كل طرف، وتيار المقابس كلها يمر به. شدّ براغيه جيدًا، فالطرف المرتخي يسخن وقد يحترق.', parts[0].b.screws, () => [X[0], 0, 5.6, 6], () => { const rest = parts.slice(1).flatMap(p => p.b.screws), one = n => { if (n === rest.length) { w.wait(0.4, g.next); return; } g.sound('turn'); w.anim(0.22, k => rest[n].turn(k), () => { g.sound('tight'); one(n + 1); }); }; g.targets([]); g.say('ممتاز. نشدّ براغي المقبسين الآخرين بالطريقة نفسها…'); w.view(2, 0, 9.5, 7); w.wait(0.6, () => one(0)); });
  const { T0, holes, seal } = plug, tip = () => [0, 0, 5.8, 6.4];
  const wires = [0, 1, 2].map(wire), plugWire = wiring(g, w, plug.cords, holes, x => { const v = extVerdict({ L: x.TL, E: x.TE, N: x.TN }, -1); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); return; } g.say('لو أدخلت الفيش في الجدار على هذا التوصيل…'); fault(v, v3(...T0.E, 1.3), v3(-0.6, -1.8, 1.4), 'plug'); }, { name: 'الفيش', view: () => [-0.5, 0.7, 7.8, 9.8], reset() { show('plug'); g.hint = 'الفيش من الداخل. '; } }); plugWire.key = 'plug';
  const plugBar = tighten(g, w, 'مشبك الفيش', 'هنا أيضًا مشبك يمسك الكيبل من غلافه. شدّ برغييه.', plug.grip, () => [0, -0.9, 5.4, 6]), plugBarIn = plugBar.enter; plugBar.enter = () => { plug.clampBar.visible = true; plugBarIn(); };
  const seat = () => { strip.rotation.y = 0; strip.scale.setScalar(K); strip.position.set(...ST); };

  stages = [
    { name: 'الفكرة', enter() {
      fresh(); show('goal'); tidyPlug(); strip.rotation.y = 0; strip.scale.setScalar(1); strip.position.set(0, 3.2, 2.6); all.scale.setScalar(0.62); all.position.set(0, -5.4, 1.6); w.view(0, 0, 17, 17.5, g.first);
      g.notes(['ثلاثة مقابس في علبة', () => v3(0, 7.4, 3)], ['الفيش: يدخل في الجدار', () => v3(0, -2.6, 3), 'src']);
      const pages = ['التوصيلة سلك يمد كهرباء مقبس واحد إلى مكان آخر، ويجعله ثلاثة. سنصنع واحدة من البداية.', 'لها ثلاث قطع: فيش يدخل في الجدار، وكيبل فيه ثلاثة أسلاك، وعلبة فيها ثلاثة مقابس.', 'المقابس على التوازي: لكل مقبس طريقه بين الطور والمحايد، فيأخذ جهد البيت كاملًا، ويعمل ولو كان جاره فارغًا.', 'لا شيء موصول بالجدار الآن، فالعمل آمن. ونترك إدخال الفيش إلى آخر خطوة، بعد إغلاق كل شيء وفحصه.'];
      const page = n => g.say(pages[n], n < pages.length - 1 ? ['التالي', () => page(n + 1)] : ['ابدأ', g.next]); page(0);
    } },
    { name: 'اختيار الكيبل', enter() {
      fresh(); show('cut'); w.view(0, 0.3, 14, 11.5); g.notes(...cuts.map(c => [c.t, () => v3(c.position.x, -4.6, 3)]));
      const SAY = [['الكيبل الرفيع', '0.75 mm² يتحمل نحو 6 أمبير، والفيش يسمح بمرور 13. فيسخن السلك ويذوب عازله قبل أن ينصهر الفيوز. اختر غيره.'], ['كيبل بسلكين', 'فيه طور ومحايد، ولا أرضي فيه. ستعمل الأجهزة، لكن إن لمس الطور هيكل غسالة أو غلاية بقي مكهربًا. اختر غيره.'], ['الاختيار الصحيح', 'ثلاثة أسلاك: طور ومحايد وأرضي. ومقطع كل سلك 1.5 mm²، فيتحمل تيار الفيش كله دون أن يسخن كثيرًا.']];
      const ask = () => { g.say('أي كيبل يصلح للتوصيلة؟ الرقم الأول عدد الأسلاك، والثاني مساحة مقطع نحاس كل سلك. كلما كبرت المساحة تحمّل السلك تيارًا أكبر. المس اختيارك.'); g.targets(cuts.map((c, i) => ({ id: 'c' + i, label: c.t, big: true, at: () => v3(c.position.x, -0.6, 3.4), tap() { g.targets([]); g.sound(i === 2 ? 'ok' : 'warn'); g.say(`${SAY[i][0]}:\n${SAY[i][1]}`, i === 2 ? ['تابع', g.next] : ['اختر من جديد', ask]); } }))); }; ask();
    } },
    ...wires,
    { ...first, enter() { show('box'); parts.forEach(p => p.b.screws.forEach(q => q.turn(0))); first.enter(); } }, bind, close, plugWire,
    tighten(g, w, 'شدّ أطراف الفيش', 'شدّ البراغي الثلاثة. فالتيار كله يدخل من هنا.', plug.screws, tip),
    cover(g, w, 'الفيوز', 'الفيوز سلك دقيق داخل أنبوب، على طريق الطور. إن زاد التيار كثيرًا على 13 أمبير انصهر وقطع الكهرباء. أما الزيادة القليلة فقد لا تصهره، فلا تعتمد عليه وحده. اسحبه إلى حامليه.', plug.fuse, [2.6, 3.9, 1.6], [1.6, 0.15, 0.85], () => [0, 0.9, 6.6, 8]),
    plugBar,
    cover(g, w, 'غطاء الفيش', 'اسحب الغطاء إلى مكانه.', plug.lid, [0.3, -6, 2.4], [0, 0, 1.2], () => [0, -1.9, 7, 11], () => { seal.visible = true; g.targets([]); w.view(...tip()); w.wait(0.3, () => w.drive(seal, () => g.sound('turn'), () => { g.sound('tight'); w.wait(0.4, g.next); })); }),
    { name: 'الفحص', enter() {
      show('goal'); tidyPlug(); strip.rotation.y = 0; strip.scale.setScalar(1); strip.position.set(0, 1.4, 2.6); all.scale.setScalar(0.62); all.position.set(0, -6.6, 1.6); w.view(...BOX.slice(0, 1), -1.4, 15, 16);
      all.rotation.y = Math.PI; all.position.z = 2.9;
      const done = new Set(), front = i => v3(-X[i], 0.9, 4.2), list = () => g.targets(X.map((_, i) => ({ id: 'p' + i, label: `افحص المقبس ${ORD[i]}`, big: true, at: () => front(i), tap: () => test(i) })).filter((_, i) => !done.has(i)));
      const pin = h => all.localToWorld(v3(...PIN[h], h === 'E' ? -2 : -1.6)), slot = (i, h) => strip.localToWorld(v3(-X[i] + { L: 0.62, E: 0, N: -0.62 }[h], h === 'E' ? -0.33 : -1.07, 1)), touch = (a, b) => { all.updateMatrixWorld(true); strip.updateMatrixWorld(true); probes[0].position.copy(b); probes[1].position.copy(a); probes.forEach(q => { q.visible = true; }); };
      const WAY = [['L', 'الطور'], ['N', 'المحايد'], ['E', 'الأرضي']];
      const test = i => { g.targets([]); done.add(i); g.say(`المقبس ${ORD[i]}: المجس الأسود على رِجل الفيش، والأحمر داخل الفتحة التي تقابلها.`);
        const step = n => { if (n < 3) { const [h, t] = WAY[n]; touch(pin(h), slot(i, h)); g.sound('beep'); g.meter('0.1 Ω', `${t}: متصل`, 1); w.wait(1.1, () => step(n + 1)); return; } g.meter(); probes.forEach(q => { q.visible = false; }); if (done.size < 3) { g.say(`المقبس ${ORD[i]} سليم: أصدر الجهاز صفيرًا مع الأسلاك الثلاثة. افحص الباقي.`); list(); } else g.say('المقابس الثلاثة متصلة بالفيش. بقي فحص مهم: هل يلامس الطور المحايد أو الأرضي في مكان ما؟', ['افحص الطور مع البقية', short]); }; w.wait(0.5, () => step(0)); };
      const short = () => { touch(pin('N'), pin('L')); g.meter('OL', 'الطور مع المحايد: لا اتصال', 1); w.wait(1.8, () => { touch(pin('E'), pin('L')); g.meter('OL', 'الطور مع الأرضي: لا اتصال', 1); }); g.say('OL تعني أن الطريق مفتوح، فلا تلامس بين الطور وغيره. وهذا هو المطلوب. لو أصدر الجهاز صفيرًا هنا ففي التوصيلة قصر، ولا يجوز إدخالها في الجدار.', ['إلى التجربة', () => { g.meter(); g.next(); }]); };
      g.notes(['الأول', () => v3(-X[0], 3.4, 4)], ['الثاني', () => v3(-X[1], 3.4, 4)], ['الثالث', () => v3(-X[2], 3.4, 4)]); g.say('قبل الكهرباء نفحص بجهاز القياس على وضع الصفير: يصدر صفيرًا إن كان الطريق متصلًا. ولأننا قلبنا العلبة على وجهها، صار المقبس الأول الآن على اليمين. المس كل مقبس لتفحصه.'); list();
    } },
    { name: 'التجربة', enter() {
      fresh(); show('room'); tidyPlug(); seat(); w.dimTo(0.35); R.lamp(true); all.scale.setScalar(Q); const from = v3(-3.2, -3.4, 4.2), to = v3(0, 0, 0.55), on = new Set(), W = [0.2, -4.9, 26, 19]; all.position.copy(from); trail(); w.view(0, -4.9, 17, 19);
      const put = () => { g.targets([]); g.say('…'); const p = all.position.clone(); w.anim(0.7, k => { all.position.lerpVectors(p, to, k); trail(); }, () => { g.sound('snap'); w.wait(0.5, devices); }); };
      const plugIn = (o, end) => { g.targets([]); w.anim(0.7, k => o.put(k), () => { g.sound('snap'); end(); }); };
      const watts = l => l.reduce((a, b) => a + b, 0), names = () => g.notes(...SMALL.map(([t, p], i) => [`${t}\n${p} W`, () => v3(px(i), py + 5.6, 4), on.has(i) ? '' : 'org']));
      const devices = () => { w.view(...W); names(); g.say(on.size ? `${on.size} من 3 تعمل. أدخل الباقي.` : 'التوصيلة جاهزة، والكهرباء في المقابس الثلاثة. المس كل مقبس لتدخل فيه جهازه.'); g.targets(SMALL.map(([t], i) => ({ id: 'd' + i, label: `أدخل فيش ${t}`, big: true, at: () => small[i].in, tap: () => plugIn(small[i], () => { on.add(i); if (!i) R.glow(1); if (i === 2) { spin(true); g.sound('fan'); } const l = [...on].map(j => SMALL[j][1]); g.meter(amp(l), `${watts(l)} W من نحو 3000`, 1); if (on.size < 3) devices(); else { names(); g.say('الثلاثة تعمل معًا، ومجموعها أقل من أمبير واحد. ولو نزعت أحدها لبقي الآخران، لأنها على التوازي.', ['ماذا لو وصّلت أجهزة تسخين؟', heavy]); } }) })).filter((_, i) => !on.has(i))); };
      const heavy = () => { small.forEach(o => o.put(-1)); R.glow(0); spin(false); g.meter(); const l = [], tags = () => g.notes(...BIG.map(([t, p], i) => [`${t}\n${p} W`, () => v3(px(i), py + 5.6, 4), l.length > i ? 'src' : 'org'])); tags();
        const add = i => { g.say(i === 2 ? 'أدخل المكواة في المقبس الثالث، وراقب التيار.' : i ? 'المدفأة وحدها مقبولة: 8.7 أمبير. والآن المس الثاني لتدخل الغلاية معها.' : 'نزعنا الأجهزة الصغيرة. المس المقبس الأول لتدخل المدفأة.'); g.targets([{ id: 'h' + i, label: `أدخل فيش ${BIG[i][0]}`, big: true, at: () => big[i].in, tap: () => plugIn(big[i], () => { l.push(BIG[i][1]); tags(); const r = extLoad(l); g.meter(amp(l), r.ok ? 'تحت 13 أمبير' : 'فوق 13 أمبير', r.ok); if (i === 2) burn(); else if (i) warm(); else add(1); }) }]); }; 
        const warm = () => { g.sound('warn'); w.anim(2, k => heat(k * 0.55)); g.say('التيار فوق 13 أمبير والكيبل يسخن، ومع ذلك لم ينصهر الفيوز. الزيادة القليلة قد يحملها الفيوز ساعات، وهذا أخطر ما فيها: كل شيء يعمل والحرارة تتجمع بصمت.', ['وماذا لو أضفت جهازًا ثالثًا؟', () => add(2)]); };
        add(0); };
      const burn = () => { g.sound('warn'); g.say('27 أمبير: ضعف الحد. الكيبل يسخن أكثر. في الواقع ينصهر الفيوز هنا خلال ثوانٍ إلى نصف ساعة، وقد اختصرناه.'); w.anim(3, k => heat(0.55 + 0.45 * k), () => { g.sound('dead'); g.meter('0 A', 'انصهر الفيوز'); w.anim(1.2, k => heat(1 - k)); g.say('انصهر الفيوز أخيرًا وقطع الكهرباء. لكنه تأخر، فالحماية الأولى هي أنت: اجمع الأحمال قبل التشغيل. المقابس ثلاثة، والكيبل واحد يمر فيه تيارها كلها.', ['كيف أستعملها بأمان؟', rules]); }); };
      const rules = () => { g.meter(); g.notes(); const L = ['استعمال آمن:\nاجمع واط الأجهزة قبل تشغيلها، ولا تتجاوز الأمبير المكتوب على التوصيلة. وفي بلاد كثيرة حدها 10 أمبير لا 13.', 'استعمال آمن:\nالمدفأة والمكيف والفرن تدخل في الجدار مباشرة، لا في توصيلة.', 'استعمال آمن:\nافرد الكيبل ولا تلفّه ولا تغطّه بسجادة. الملفوف لا يخرج حرارته، فيذوب عازله بتيار أقل.', 'استعمال آمن:\nلا تدخل توصيلة في توصيلة، وأبعدها عن الماء والأطفال. وإن سخن فيشها أو اسودّ فتوقف عن استعمالها.'], page = n => g.say(L[n], n < L.length - 1 ? ['التالي', () => page(n + 1)] : ['فهمت', () => { w.lights(1); g.win(extVerdict({ L: 'L', E: 'E', N: 'N' }, 3)); }]); page(0); };
      g.say('كل شيء مغلق ومفحوص. اسحب الفيش إلى مقبس الجدار.');
      g.targets([{ id: 'plug', label: 'الفيش', big: true, at: () => all.position.clone().add(v3(0, 0, 1.6)), z: 3.4, tap: put, drag(q) { all.position.lerp(q, 0.6); trail(); }, drop() { if (Math.hypot(all.position.x, all.position.y) < 2) put(); else { const q = all.position.clone(); w.anim(0.3, k => { all.position.lerpVectors(q, from, k); trail(); }); } } }]);
    } },
  ];
  g.reset = fresh; return stages;
}
export const EXTENSION = { extension: { holes: [], build: game } };
