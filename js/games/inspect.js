// «مفتش السلامة»: ثلاث غرف، في كل منها أخطار وأشياء سليمة. المس ما تشك فيه، ثم أصلحه.
import { M, T, group, orb, rod, slab, v3 } from './scene.js';
import { face, ground, kit, lum, note, pages, plug, wire } from './story.js';

const FL = -9, FULL = [0, -0.4, 21, 23], wood = 0x9a7350;
const strip = (n, m = M.white()) => { const g = group(slab(n * 1.5 + 0.6, 1.1, 0.7, 0.2, m, [0, 0, 0])); g.rotation.x = -Math.PI / 2; return g; };
const pair = (bad, good) => { const g = group(bad, good); g.fix = k => { bad.visible = !k; good.visible = !!k; }; g.fix(0); return g; };

/** كل شيء: ‏{id, name, at, bad: [العنوان، لماذا، زر الإصلاح، بعد الإصلاح] أو ok: لماذا هو سليم، fix}. */
function living() {
  const g = group(), tv = kit.tv(), stand = slab(8, 2.6, 3, 0.15, M.std(wood), [-3.6, FL + 1.3, 0.1]); tv.position.set(-3.6, FL + 2.6, 1.6); tv.on(1);
  // سلك تحت السجادة
  const rug = slab(9, 5.6, 0.12, 0.3, M.std(0x7a2f35, { roughness: 1 }), [-2.4, FL + 0.05, 8.6]); rug.rotation.x = -Math.PI / 2; const hump = rod(0.24, 9.02, M.std(0x8c3a41, { roughness: 1 }), [-2.4, FL + 0.16, 8.6], 'x');
  const under = pair(group(hump, wire([[-9, FL + 0.2, 8.6], [-6.9, FL + 0.2, 8.6]], 0.16), wire([[2.1, FL + 0.2, 8.6], [4.5, FL + 0.2, 8], [6.4, FL + 0.2, 6]], 0.16)), group(wire([[-9, FL + 1.1, 0.5], [0, FL + 1.1, 0.5], [6, FL + 1.1, 0.6], [6.6, FL + 0.3, 4.5]], 0.16)));
  // توصيلة في توصيلة
  const s1 = strip(3), s2 = strip(3, M.dark()), load = [0, 1, 2].map(i => { const p = plug(i === 1 ? M.std(0xf28322) : M.dark()); p.rotation.x = -Math.PI / 2; p.scale.setScalar(0.85); return p; }), s3 = strip(3), lone = plug(); lone.rotation.x = -Math.PI / 2; lone.scale.setScalar(0.85);
  s1.position.set(4.4, FL, 11); s2.position.set(5.4, FL, 13.2); load.forEach((p, i) => p.position.set(i ? 4.4 + i * 1.5 : 3, FL + 0.7, i ? 13.2 : 11)); s3.position.set(4.4, FL, 11.6); lone.position.set(4.4, FL + 0.7, 11.6);
  const daisy = pair(group(s1, s2, ...load, wire([[4.4, FL + 1, 11], [6.9, FL + 1.2, 11.6], [7.4, FL + 0.3, 12.6], [7.6, FL + 0.3, 13.2]])), group(s3, lone));
  // قماش فوق مصباح
  const lamp = kit.lamp(), side = group(slab(3, 0.3, 3, 0.1, M.std(wood), [0, 4, -1.5]), rod(0.25, 4, M.std(wood), [0, 2, 0], 'y')); side.position.set(6.8, FL, 3); lamp.position.set(6.8, FL + 4.3, 3); lamp.on(1);
  const cl = new T.Mesh(new T.CylinderGeometry(0.95, 1.7, 1.9, 9, 1, false), M.std(0x3f7f8f, { roughness: 1 })); cl.position.set(6.8, FL + 7.5, 3); cl.castShadow = true; const cloth = pair(cl, group());
  // سلك مكشوف
  const cu = M.copper(), bare = pair(group(wire([[-8.6, -2.9, 0.6], [-8.9, -5, 1.4]]), wire([[-8.9, -5, 1.4], [-8.7, -5.8, 1.7]], 0.09, cu), wire([[-8.85, -5, 1.45], [-9.05, -5.8, 1.75]], 0.07, cu), wire([[-8.7, -5.8, 1.7], [-8, -7.4, 1.6], [-7, -8, 1]])), group(wire([[-8.6, -2.9, 0.6], [-8.9, -5, 1.4], [-8, -7.4, 1.6], [-7, -8, 1]]))), p0 = plug(); p0.position.set(-8.6, -1.6, 0.45);
  const caps = group(face(3.2, -3.4), ...[[0, 0.45, 0.3, 0.5], [-0.45, -0.25, 0.48, 0.28], [0.45, -0.25, 0.48, 0.28]].map(([a, b, c, d]) => slab(c, d, 0.1, 0.05, M.std(0xffffff), [3.2 + a, -3.4 + b, 0.45])));
  g.add(stand, tv, rug, under, daisy, side, lamp, cloth, face(-8.6, -1.6), p0, bare, caps);
  return { g, name: 'الصالة', items: [
    { id: 'rug', name: 'السجادة', at: [-3, FL + 0.6, 8.8], fix: under.fix, bad: ['سلك تحت السجادة', 'السجادة تحبس حرارة السلك، وكل من يمشي عليها يدوسه. فيتلف العازل ولا يراه أحد، وقد تبدأ منه شرارة تحت القماش.', 'أبعد السلك', 'مددنا السلك بجانب الجدار، مكشوفًا وبعيدًا عن الأقدام.'] },
    { id: 'daisy', name: 'التوصيلة', at: [5.6, FL + 1.2, 12], fix: daisy.fix, bad: ['توصيلة داخل توصيلة', 'أحمال التوصيلتين كلها تمر في سلك الأولى وفيشها. فيسخنان، والقاطع قد لا يفصل لأن سلك الجدار ما زال ضمن حده.', 'أزل الثانية', 'توصيلة واحدة من الجدار، وعليها أجهزة خفيفة فقط.'] },
    { id: 'cloth', name: 'المصباح', at: [6.8, FL + 7.4, 4.2], fix: cloth.fix, bad: ['قماش فوق مصباح', 'المصباح يسخن والقماش يحبس حرارته ويلامسه. اللمبات القديمة قد تشعل القماش في دقائق.', 'ارفع القماش', 'المصباح مكشوف والهواء يبرده. ولمبة LED أبرد وأوفر.'] },
    { id: 'bare', name: 'السلك', at: [-8.6, -5.4, 2], fix: bare.fix, bad: ['سلك مكشوف النحاس', 'العازل مقطوع والنحاس ظاهر. لمسه صعقة، وتلامس السلكين شرارة. والشريط اللاصق ليس إصلاحًا.', 'افصله وبدّله', 'نزعنا الفيش أولًا، ثم بدّلنا السلك كله.'] },
    { id: 'tv', name: 'التلفاز', at: [-3.6, FL + 5.2, 2.4], ok: 'التلفاز سليم: حوله هواء يبرده، وفيشه في الجدار مباشرة.' },
    { id: 'caps', name: 'المقبس الفارغ', at: [3.2, -3.4, 1], ok: 'هذا المقبس سليم، وفي فتحاته أغطية تمنع الأطفال من إدخال شيء فيها.' }] };
}
function kitchen() {
  const g = group(), top = slab(20, 0.5, 6, 0.1, M.std(0x5e6570), [2, -3.4, 0.05]), base = slab(20, 5.4, 5.4, 0.1, M.std(0xe2ded2), [2, FL + 2.7, 0.05]), fridge = kit.fridge(); fridge.position.set(-7.6, FL, 3.6);
  const sink = group(slab(3.6, 0.1, 3, 0.2, M.steel(), [0, 0, 0]), slab(3, 0.08, 2.4, 0.2, M.std(0x6f7880), [0, 0.06, 0.3]), rod(0.15, 2.4, M.steel(), [0, 1.2, -0.2], 'y'), rod(0.15, 1.6, M.steel(), [0, 2.4, 0.5]), rod(0.1, 1.4, M.std(0x9fd8f5, { transparent: true, opacity: 0.7 }), [0, 1.6, 1.25], 'y')); sink.position.set(-2.4, -3.1, 2.2);
  const k1 = kit.kettle(), k2 = kit.kettle(); k1.position.set(-0.6, -3.1, 3.8); k1.on(1); k2.position.set(4.6, -3.1, 3.6); k1.scale.setScalar(0.85); k2.scale.setScalar(0.85);
  const drops = [[-0.8, 4.9], [0.1, 5.4], [0.9, 5]].map(([x, z]) => { const d = orb(0.22, M.std(0x9fd8f5, { roughness: 0.05 }), [x, -3.05, z]); d.scale.y = 0.35; return d; }), wet = pair(group(k1, ...drops), group(k2));
  const toast = kit.toaster(); toast.position.set(2.1, -3.1, 4.2); toast.scale.setScalar(0.9); toast.on(1); const f1 = group(rod(0.08, 2.4, M.steel(), [0, 1.2, 0], 'y'), slab(0.5, 0.7, 0.06, 0.1, M.steel(), [0, 0.1, 0])); f1.position.set(2.1, -1.7, 3.6); f1.rotation.z = 0.35; const fork = pair(f1, group());
  const hob = group(slab(3.6, 0.12, 3.4, 0.15, M.dark(), [0, 0, 0])), ring = lum(0x40130a, 0xff4a12); hob.add(rod(1.1, 0.06, ring, [0, 0.12, 1.7], 'y')); ring.on(1); hob.position.set(9.4, -3.1, 1.8); hob.scale.setScalar(0.85); const over = pair(wire([[5.4, 1.2, 0.6], [7, -1.2, 1.6], [8.6, -2.8, 3.2], [9.6, -2.8, 3.4]]), group());
  const okFace = face(-4.8, 1.2), crack = pair(group(face(3, 1.2), wire([[2, 2.2, 0.5], [2.6, 1.6, 0.5], [2.5, 1.1, 0.5], [3.3, 0.6, 0.5], [3.2, 0, 0.5]], 0.06), slab(0.7, 0.6, 0.06, 0.05, M.std(0x5a3a22), [3.6, 0.6, 0.42])), face(3, 1.2)), p = plug(); p.position.set(-4.8, 1.2, 0.45);
  const ext = group(rod(0.6, 2.4, M.std(0xc62f2b, { roughness: 0.3 }), [0, 0, 0.9], 'y'), rod(0.25, 0.5, M.dark(), [0, 1.4, 0.9], 'y'), slab(0.9, 0.2, 0.3, 0.05, M.dark(), [0.2, 1.7, 0.75])); ext.position.set(-1.6, 4.6, 0);
  g.add(top, base, fridge, sink, wet, toast, fork, hob, over, okFace, crack, p, face(5.4, 1.2), ext); { const q = plug(); q.position.set(5.4, 1.2, 0.45); g.add(q); }
  return { g, name: 'المطبخ', items: [
    { id: 'wet', name: 'الغلاية', at: [-0.6, -1.8, 5], fix: wet.fix, bad: ['غلاية بجانب الماء الجاري', 'الرذاذ يصل إلى قاعدتها وفيها أطراف الكهرباء. والماء يوصل التيار إلى يدك.', 'أبعدها عن الحوض', 'صارت في مكان جاف، بعيدًا عن الحوض وعن الموقد.'] },
    { id: 'fork', name: 'المحمصة', at: [2.1, -1.4, 5], fix: fork.fix, bad: ['شوكة في المحمصة', 'أسلاك التسخين في الداخل مكشوفة وعليها الجهد، والشوكة معدن يصل بها إلى يدك.', 'انزع الفيش ثم أخرجها', 'نزعنا الفيش أولًا وتركناها تبرد. وإن علق الخبز فاقلبها، ولا تدخل فيها شيئًا.'] },
    { id: 'crack', name: 'المقبس', at: [3, 1.2, 1], fix: crack.fix, bad: ['مقبس مكسور ومسودّ', 'الكسر يكشف الأطراف. والسواد علامة سخونة من طرف مرتخٍ أو حمل زائد.', 'افصل القاطع وبدّله', 'مقبس جديد، وشُدّت أطرافه. ولو عاد السواد فالسبب في الأسلاك، وهذا عمل كهربائي.'] },
    { id: 'hob', name: 'الموقد', at: [8.6, -2.2, 4], fix: over.fix, bad: ['سلك فوق الموقد', 'الحرارة تذيب العازل، فيلامس النحاس سطح الموقد المعدني فيصير مكهربًا.', 'انقل السلك', 'أبعدنا السلك إلى مقبس لا يمر من فوق الموقد.'] },
    { id: 'fridge', name: 'الثلاجة', at: [-7.4, -2.6, 4.6], ok: 'الثلاجة سليمة: على مقبس وحدها، وفيشها كامل في مكانه.' },
    { id: 'ext', name: 'الطفاية', at: [-1.6, 4.6, 1.8], ok: 'الطفاية في مكان ظاهر، وهذا جيد. وتأكد أنها تصلح لحريق الكهرباء، فالماء لا يُستعمل عليه.' }] };
}
function bath() {
  const g = group(), tile = slab(60, 30, 0.1, 0.05, M.std(0xbfd3d6, { roughness: 0.4 }), [0, 3, 0.02]), tub = group(slab(9.4, 3.4, 5, 0.7, M.white(), [0, 1.7, 0]), slab(8.4, 0.06, 4.2, 0.4, M.std(0x7cc4e4, { roughness: 0.1 }), [0, 3.42, 0.4])); tub.position.set(-4.4, FL, 0.6);
  const dryer = () => group(rod(0.75, 2.2, M.std(0x8450c0), [0, 0, 0], 'x', 0.6), slab(0.5, 1.7, 0.5, 0.18, M.std(0x8450c0), [0.4, -1.2, -0.25])), d1 = dryer(); d1.position.set(-2.2, FL + 4.2, 5); d1.rotation.z = 0.3;
  const hair = pair(group(d1, wire([[-1.7, FL + 2.9, 5.2], [0.6, FL + 1.6, 5.2], [1.8, -4.4, 1.2], [1.6, -2.4, 0.7]]), (() => { const p = plug(); p.position.set(1.6, -1.2, 0.45); return p; })()), slab(2.9, 2.9, 0.75, 0.2, M.white(), [1.6, -1.2, 0]));
  const bulb = pair(group(orb(0.85, lum(0xfff2cf, 0xffd98a), [-5.6, 6.2, 1.8]), rod(0.45, 0.8, M.dark(), [-5.6, 7.3, 1.8], 'y')), group((() => { const o = orb(1.6, M.std(0xffffff, { transparent: true, opacity: 0.75, emissive: 0xffd98a, emissiveIntensity: 0.8 }), [-5.6, 6.9, 1.8]); o.scale.y = 0.6; return o; })(), rod(1.7, 0.3, M.white(), [-5.6, 7.7, 1.8], 'y')));
  const wash = kit.washer(); wash.position.set(6.6, FL, 3.6); wash.on(1); const ad = slab(1.5, 1.2, 0.9, 0.15, M.std(0xf0c419), [8.4, -1.2, 0.45]), p2 = plug(); p2.position.set(8.4, -1.2, 1.3); const p3 = plug(); p3.position.set(8.4, -1.2, 0.45); const earth = pair(group(ad, p2), group(p3));
  const tank = group(rod(1.7, 4.4, M.white(), [0, 0, 1.9], 'y'), rod(1.72, 0.2, M.steel(), [0, 1.4, 1.9], 'y'), rod(0.14, 3, M.copper(), [-0.7, -3.4, 1.6], 'y'), rod(0.14, 3, M.copper(), [0.7, -3.4, 1.6], 'y')); tank.position.set(6, 5, 0); const pul = group(slab(1.6, 0.4, 1.6, 0.2, M.white(), [0, 0, 0]), rod(0.05, 4, M.white(), [0, -2, 0.8], 'y'), orb(0.22, M.orange(), [0, -4, 0.8])); pul.position.set(0.4, 8.4, 0.4);
  g.add(tile, tub, hair, bulb, wash, earth, tank, pul, face(1.6, -1.2), face(8.4, -1.2));
  return { g, name: 'الحمام', items: [
    { id: 'hair', name: 'مجفف الشعر', at: [-2.2, FL + 4.4, 6], fix: hair.fix, bad: ['مجفف موصول عند حوض الماء', 'لو سقط في الماء صار الماء كله مكهربًا، ولو كان المجفف مطفأً. فالطور يبقى داخله ما دام فيشه في الجدار.', 'أخرجه وألغِ المقبس', 'المجفف مكانه غرفة أخرى. والمقبس العادي لا يوضع قرب الحوض، فألغاه كهربائي ووضع مكانه غطاء مصمتًا.'] },
    { id: 'bulb', name: 'لمبة الحمام', at: [-5.6, 6.6, 3], fix: bulb.fix, bad: ['لمبة مكشوفة فوق الماء', 'البخار يدخل قاعدتها، والرذاذ قد يكسر زجاجها الساخن.', 'ركّب غطاء محكمًا', 'لمبة مغطاة مكتوب عليها IP65، أي لا يدخلها ماء الرش.'] },
    { id: 'earth', name: 'فيش الغسالة', at: [8, -1.2, 2.6], fix: earth.fix, bad: ['محوّل يلغي الأرضي', 'المحوّل الأصفر يأخذ رِجلين فقط، فينقطع أرضي الغسالة. وإن لمس الطور هيكلها بقي مكهربًا، وأنت على أرض مبللة.', 'أزل المحوّل', 'فيش بثلاث أرجل في مقبس بثلاث فتحات، فعادت الحماية. وهذا المقبس بعيد عن الحوض وعليه حماية تسرب.'] },
    { id: 'tank', name: 'سخان الماء', at: [6, 5, 4], ok: 'السخان سليم: مرتفع بعيد عن الرذاذ، ومفتاحه خارج الحمام.' },
    { id: 'pull', name: 'مفتاح الحبل', at: [0.4, 5, 1.6], ok: 'مفتاح الحبل اختيار صحيح في الحمام: يدك المبللة تلمس حبلًا عازلًا، لا مفتاحًا فيه كهرباء.' }] };
}
function game(g, w) {
  const S = w.S; ground(S, FL); const rooms = [living(), kitchen(), bath()]; rooms.forEach(r => S.add(r.g)); let missed = 0;
  const show = i => { w.lights(1); w.dimTo(0); rooms.forEach((r, j) => { r.g.visible = i === j; r.items.forEach(q => q.fix?.(0)); }); };
  const stage = (r, i) => ({ name: r.name, enter() {
    if (!i) missed = 0; show(i); w.view(...FULL, !i && g.first); const done = new Set(), bad = r.items.filter(q => q.bad), left = () => bad.filter(q => !done.has(q.id)).length;
    const list = msg => { g.notes(); g.meter(`${bad.length - left()} / ${bad.length}`, 'أخطار أصلحتها', !left()); if (!left()) { g.targets([]); g.sound('ok'); g.say(`${r.name} ${i ? 'آمن' : 'آمنة'} الآن. أصلحت ${bad.length === 3 ? 'ثلاثة أخطار' : 'أربعة أخطار'}.`, ['تابع', () => { g.meter(); if (i < 2) g.next(); else g.win({ title: 'البيت آمن', text: `أصلحت أحد عشر خطرًا في ثلاث غرف${missed ? '' : ' دون أن تخطئ في شيء سليم'}. افعل هذا في بيتك مرة كل شهر: ابدأ بالأسلاك، ثم المقابس، ثم كل ما هو قريب من الماء أو الحرارة.` }); }]); return; }
      g.say(msg || `في ${r.name} ${bad.length === 3 ? 'ثلاثة أخطار' : 'أربعة أخطار'}، وبينها أشياء سليمة. المس ما تشك فيه. بقي ${left()}.`); g.targets(r.items.filter(q => !done.has(q.id)).map(q => ({ id: q.id, label: q.name, big: true, at: () => v3(...q.at), tap: () => look(q) }))); };
    const look = q => { g.targets([]); g.notes(note(q.name, q.at[0], q.at[1] + 2.2, q.at[2], 'org')); if (q.ok) { missed++; done.add(q.id); g.sound('dead'); g.say(`ليس خطرًا.\n${q.ok}`, ['أكمل البحث', () => list()]); return; }
      g.sound('warn'); g.say(`خطر: ${q.bad[0]}.\n${q.bad[1]}`, [q.bad[2], () => { q.fix(1); g.sound('tight'); done.add(q.id); g.say(`أُصلح.\n${q.bad[3]}`, ['تابع', () => list()]); }]); };
    if (i) list(); else pages(g, ['أنت مفتش السلامة. ستدخل ثلاث غرف في بيت عادي: الصالة، ثم المطبخ، ثم الحمام. في كل غرفة أخطار كهرباء لا ينتبه لها أهل البيت.', 'ابحث عن أربعة أشياء: سلك تالف أو مضغوط، وحمل كثير على فيش واحد، وكهرباء قرب الماء، وكهرباء قرب الحرارة أو القماش.'], () => list());
  } });
  return rooms.map(stage);
}
export default { holes: [], build: game };
