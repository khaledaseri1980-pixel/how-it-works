// مراحل الألعاب. g: واجهة اللعبة من pages/games.js.
import { M, T, backbox, cord, group, mark, orb, panel, rod, screw, slab, v3 } from './scene.js';
import { lamp, lampVerdict, socket } from './rules.js';

const NAMES = { L: 'السلك البني', N: 'السلك الأزرق', E: 'السلك الأخضر والأصفر', K1: 'السلك البرتقالي', K2: 'السلك البرتقالي', N2: 'السلك الأزرق' };
// لماذا هذا السلك في هذا الطرف. ما لا يُذكر هنا فمكانه خطأ.
const WHY = {
  plug: { 'L>TL': 'البني في L: هو الطور، ومنه تأتي الكهرباء. يمر هنا بالفيوز أولًا، فإن زاد التيار انصهر الفيوز وانقطع الطور عن الجهاز.', 'N>TN': 'الأزرق في N: هو المحايد، ومنه يعود التيار إلى المصدر فتكتمل الدائرة.', 'E>TE': 'الأخضر والأصفر في الأرضي: يتصل بهيكل الجهاز المعدني. إن لمس الطور الهيكل، سحب الأرضي التيار ففصلت الحماية قبل أن يُصعق أحد.' },
  socket: { 'L>TL': 'البني في L: هو الطور القادم من القاطع، ومنه تأخذ الأجهزة الكهرباء. مكانه الثابت يجعل فيوز الجهاز ومفتاحه على الطور.', 'N>TN': 'الأزرق في N: هو المحايد، ومنه يعود التيار من الجهاز إلى اللوحة فتكتمل الدائرة.', 'E>TE': 'الأخضر والأصفر في الأرضي: طريق آمن للتيار المتسرب من هيكل الجهاز، فتفصل الحماية بدل أن يمر التيار بجسمك.' },
  switch: {
    'L>S1': 'البني في COM: الطور القادم من القاطع يدخل المفتاح أولًا، ليقطعه المفتاح قبل اللمبة. فتبقى اللمبة المطفأة بلا كهرباء.',
    'K>S2': 'البرتقالي في L1: منه يخرج الطور إلى اللمبة، ولا تصله الكهرباء إلا عند تشغيل المفتاح.',
    'L>S2': 'البني في L1: يعمل أيضًا، فالمفتاح المفرد يقطع في الاتجاهين. لكن المعتاد أن يدخل الطور في COM.', 'K>S1': 'البرتقالي في COM: يعمل أيضًا، لكن المعتاد أن يخرج سلك اللمبة من L1.',
    'N>J': 'الأزرق في الوصلة: هنا يلتقي المحايد الراجع من اللمبة بمحايد المصدر. لا يدخل المفتاح، فعمله إعادة التيار.',
    'K>A': 'البرتقالي في L: هو الطور القادم من المفتاح، ويصل إلى نقطة الوسط في قاعدة اللمبة، بعيدًا عن القلاووظ الذي قد تلمسه.',
    'N>B': 'الأزرق في N: بعد أن يمر التيار في اللمبة يعود من هنا، عبر المحايد، إلى المصدر. فتكتمل الدائرة.',
  },
};
// الحرف الظاهر على كل طرف، فوق الأسلاك دائمًا
const TAG = { J: 'N', TL: 'L', TE: 'EARTH', TN: 'N', S1: 'COM', S2: 'L1', A: 'L', B: 'N' };
/** مرحلتا الأمان: فصل القاطع ثم فحص الجهد. */
function safety(g, w, box, cords, P, back) {
  let live = true;
  const shock = () => { const c = cords[0]; g.sound('zap'); g.flash(); w.spark(c.tip, 'arc', c.tip.clone().add(v3(0, -1.6, 0.6))); g.fail({ kind: 'bad', title: 'صعقة!', text: 'لمست السلك والقاطع يعمل. في الواقع قد تكون قاتلة. افصل القاطع وافحص الجهد قبل أي لمس.' }, back); };
  return [
    { name: 'الأمان', enter() {
      live = true; g.reset(); w.lights(1); box.set(true); w.view(...P, 8.4, 10, g.first);
      g.say(`افصل القاطع البرتقالي (${box.feed}) قبل أن تلمس أي سلك.`, ['ابدأ دون فصله', () => { w.view(...g.home); g.say('القاطع ما زال يعمل. جرّب أن تمسك سلكًا.'); g.targets(cords.map(c => ({ id: c.id, label: NAMES[c.id], at: () => c.tip, tap: shock, down: shock }))); }]);
      g.targets([{ id: 'breaker', label: 'القاطع', at: () => box.spot, tap() { live = false; g.sound('breaker'); box.set(false); g.targets([]); w.wait(0.7, g.next); } }]);
    } },
    { name: 'فحص الجهد', enter() {
      w.view(...g.home); g.say('لا تثق بالقاطع وحده. المس السلك البني بفاحص الجهد.');
      const c = cords[0]; g.targets([{ id: 'L', label: 'افحص السلك البني', at: () => c.tip, tap() { g.targets([]); const p = w.probe; p.visible = true; w.anim(0.5, k => p.position.copy(c.tip).add(v3(1.5 * (1 - k), -0.45 - 2 * (1 - k), 0.35 + 2 * (1 - k))), () => { g.sound('beep'); g.meter('0 V', 'لا يوجد جهد', 1); w.wait(1.3, () => { p.visible = false; g.meter(); g.next(); }); }); } }]);
    } },
  ];
}
const probe = () => { const p = group(rod(0.05, 0.6, M.steel(), [0, 0, 0.1]), rod(0.2, 2.6, M.orange(), [0, 0, 1.7], 'z', 0.2), rod(0.21, 0.5, M.navy(), [0, 0, 1.2]), orb(0.1, M.std(0x2fe06a, { emissive: 0x2fe06a, emissiveIntensity: 1 }), [0, 0.18, 1.9])); p.rotation.set(0.75, 0.5, 0); p.visible = false; return p; };

/** سحب الأسلاك إلى الثقوب. holes: ‏[{id, label, at()}]. عند امتلائها كلها يُستدعى full(at). */
function wiring(g, w, cords, holes, full, { name = 'التوصيل', view = () => g.home, reset = () => g.reset() } = {}) {
  const dir = v3(0, -1, 0); let picked = null; const zed = Math.max(...holes.map(h => h.at().z)) + 0.4;
  const on = id => cords.find(c => c.at === id), left = () => cords.filter(c => !c.at).length;
  const go = (c, to, d, end) => { const a = c.tip.clone(), b = c.dir.clone(); w.anim(0.28, k => { c.tip.lerpVectors(a, to, k); c.tip.z += Math.sin(k * Math.PI) * 0.35; c.dir.lerpVectors(b, d, k).normalize(); c.draw(); }, end); };
  const home = c => { c.at = ''; go(c, c.home, c.free); };
  const put = (c, h) => { const o = on(h.id); if (o && o !== c) home(o); c.at = h.id; picked = null; go(c, h.at(), h.dir || dir, () => { g.sound('connect'); list(c); }); };
  const redo = ['أعد الأسلاك', () => { cords.forEach(home); picked = null; w.wait(0.3, list); }];
  // بعد كل توصيلة: سبب المكان إن صحّ، وإلا فالتجربة تكشفه
  const told = c => g.why[`${c.id[0]}>${c.at}`] || `وضعت ${NAMES[c.id]} في ${holes.find(h => h.id === c.at).label}. أكمل لترى ما يحدث.`;
  const list = last => {
    if (last && !left()) { g.targets([]); g.say(told(last), ['تابع', () => { g.say('…'); full(Object.fromEntries(cords.map(x => [x.at, x.id]))); }], redo); return; }
    g.say(last ? `${told(last)} (بقي ${left()})` : picked ? `أمسكت ${NAMES[picked.id]}. اختر له طرفًا.` : `${g.hint || ''}اسحب كل سلك إلى طرفه. بقي ${left()}.`, redo);
    g.targets([
      ...holes.map(h => ({ id: h.id, label: h.label, cls: 'hole', tag: TAG[h.id], at: h.at, tap() { if (picked) put(picked, h); else g.say('اختر سلكًا أولًا، ثم الطرف.'); } })),
      ...cords.filter(c => !c.at || !left()).map(c => ({ id: c.id, label: NAMES[c.id], on: c === picked, at: () => c.tip.clone().addScaledVector(c.dir, 0.3), tap() { picked = picked === c ? null : c; g.sound('pick'); list(); },
        drag(p) { c.tip.lerp(p, 0.75); c.dir.lerp(c.free, 0.3).normalize(); c.draw(); }, z: zed,
        drop() { const near = holes.map(h => [h.at().setZ(0).distanceTo(c.tip.clone().setZ(0)), h]).sort((a, b) => a[0] - b[0])[0]; if (near[0] < 0.85) put(c, near[1]); else home(c); } })),
    ]);
  };
  return { name, enter() { w.lights(1); reset(); cords.forEach(c => { c.show(true); c.at = ''; c.tip.copy(c.home); c.dir.copy(c.free); c.draw(); }); picked = null; w.view(...view()); list(); } };
}
/** شد مجموعة براغٍ واحدًا بعد آخر. */
const tighten = (g, w, name, text, screws, view, done = () => g.next()) => ({ name, enter() {
  screws.forEach(s => { s.turn(0); s.visible = true; }); w.view(...view()); let n = 0;
  const list = () => { g.say(`${text} (${n} من ${screws.length})`); g.targets(screws.filter(s => s.k < 1).map((s, i) => ({ id: `s${i}`, label: 'شدّ البرغي', cls: 'scr', at: () => s.getWorldPosition(v3()).add(v3(0, 0, 0.1)), tap() { g.targets([]); w.drive(s, () => g.sound('turn'), () => { g.sound('tight'); n++; if (n === screws.length) w.wait(0.3, done); else list(); }); } }))); };
  list();
} });
/** سحب الغطاء إلى مكانه. */
const cover = (g, w, name, text, o, from, to, view) => ({ name, enter() {
  o.visible = true; const a = v3(...from), b = v3(...to); o.position.copy(a); o.rotation.z = 0.28; w.view(...view());
  const snap = () => { g.targets([]); const p = o.position.clone(), r = o.rotation.z; o.seat?.(); w.anim(0.3, k => { o.position.lerpVectors(p, b, k); o.position.z += Math.sin(k * Math.PI) * 0.5; o.rotation.z = r * (1 - k); }, () => { g.sound('snap'); w.wait(0.5, g.next); }); };
  g.say(text); g.targets([{ id: 'cover', label: 'الغطاء', big: true, at: () => o.position.clone(), tap: snap, z: 1.6, drag(p) { o.position.lerp(p, 0.6); o.rotation.z = 0.28 * Math.min(1, o.position.distanceTo(b) / 4); }, drop() { if (o.position.clone().setZ(0).distanceTo(b.clone().setZ(0)) < 1.5) snap(); else { const p = o.position.clone(); w.anim(0.3, k => { o.position.lerpVectors(p, a, k); o.rotation.z = 0.28; }); } } }]);
} });
const power = (g, w, box, end, P) => ({ name: 'التشغيل', enter() { w.view(...P, 8.4, 10); g.say(`كل شيء مغلق. شغّل قاطع ال${box.feed}.`); g.targets([{ id: 'breaker', label: 'القاطع', at: () => box.spot, tap() { g.targets([]); g.sound('breaker'); box.set(true); w.wait(0.7, end); } }]); } });
/** كتلة أطراف: أسماؤها ومواضعها، والثقوب من فوق. */
function block(names, step, y, z, skin = M.navy()) {
  const g = group(), holes = [], screws = [];
  names.forEach((n, i) => { const x = (i - (names.length - 1) / 2) * step, s = screw([x, y + 0.12, z + 0.56], 0.24); g.add(slab(step - 0.05, 1.1, 0.55, 0.08, skin, [x, y, z]), rod(0.2, 0.03, M.brass(), [x, y + 0.55, z + 0.27], 'y'), rod(0.14, 0.05, M.dark(), [x, y + 0.55, z + 0.27], 'y'), rod(0.29, 0.03, M.dark(), [x, y + 0.12, z + 0.55]), s, mark(n, 0.42, [x, y - 0.33, z + 0.565])); screws.push(s); holes.push(v3(x, y + 0.57, z + 0.27)); });
  return { g, holes, screws };
}

const bulbOf = () => {
  const glass = new T.MeshPhysicalMaterial({ color: 0xfff6e0, roughness: 0.12, transparent: true, opacity: 0.55, emissive: 0xffc85a, emissiveIntensity: 0 }), fil = M.std(0xc98a3a, { emissive: 0xffa21f, emissiveIntensity: 0 }), ball = orb(0.92, glass, [0, -2, 0.7]); ball.castShadow = false;
  return { g: group(rod(0.55, 0.7, M.navy(), [0, -0.55, 0.7], 'y'), rod(0.42, 0.4, M.brass(), [0, -1, 0.7], 'y'), ball, rod(0.03, 0.7, fil, [-0.14, -1.6, 0.7], 'y'), rod(0.03, 0.7, fil, [0.14, -1.6, 0.7], 'y'), rod(0.03, 0.3, fil, [0, -1.95, 0.7], 'x')), lit(k) { glass.emissiveIntensity = k ? 1.5 : 0; fil.emissiveIntensity = k ? 4 : 0; } };
};

/* ================= الغرفة ================= */
const P0 = [-48, 0], CY = 17, FY = -14, LX = 12, LZ = 5, SOCK = [9, -6], ROOM = [4, 1.6, 27, 32];
const HUES = { L: 0x7a4326, N: 0x1f5fd6, K: 0xe8761a, E: 0x1f9a45 }, Y = v3(0, 1, 0);
/** غرفة واحدة لكل المراحل: باب بجانبه المفتاح، ولمبة في السقف، ومقبس، ومصباح أرضي. الأسلاك داخل الجدار والسقف وتظهر حين يشفّان.
 *  o: النقطة من الغرفة التي تقع في وسط المشهد، k: التكبير، has: ما رُكّب سابقًا. */
function room(w, o, k, has = {}) {
  const R = group(), add = (...x) => R.add(...x); R.scale.setScalar(k); R.position.set(-o[0] * k, -o[1] * k, 0); w.S.add(R);
  const flat = (a, b, mt, pos, rx) => { const m = new T.Mesh(new T.PlaneGeometry(a, b), mt); m.position.set(...pos); m.rotation.x = rx; m.receiveShadow = true; return m; }, wood = M.std(0x9a7350, { roughness: 0.6 }), roof = M.std(0xefece4, { roughness: 0.95, emissive: 0xefece4, emissiveIntensity: 0.35 }); w.glassy.push(roof);
  add(flat(160, 60, roof, [0, CY, 30], Math.PI / 2), flat(160, 60, M.std(0x8d8478, { emissive: 0x8d8478, emissiveIntensity: 0.4 }), [0, CY + 2.6, 27], Math.PI / 2), flat(160, 60, M.std(0xb08d68, { roughness: 0.7 }), [0, FY, 30], -Math.PI / 2), flat(160, 60, M.std(0xa8927b, { roughness: 1 }), [0, 0, -2.8], 0), slab(160, 1.4, 0.3, 0.05, M.white(), [0, FY + 0.7, 0]));
  const door = (x, t = 1) => add(slab(14.6 * t, 26, 0.5, 0.1, M.white(), [x, FY + 13, 0]), slab(14.6 * t - 2, 25, 0.35, 0.05, wood, [x, FY + 12.5, 0.3], [[0, 6, 14.6 * t - 6, 9.5, 0.2], [0, -6.4, 14.6 * t - 6, 9.5, 0.2]], 0.12), slab(14.6 * t - 5.9, 9.6, 0.26, 0.2, wood, [x, FY + 18.5, 0.3]), slab(14.6 * t - 5.9, 9.6, 0.26, 0.2, wood, [x, FY + 6.1, 0.3]), slab(0.9, 2.6, 0.12, 0.3, M.steel(), [x + 7.3 * t - 1.9, -1.6, 0.65]), rod(0.16, 0.8, M.steel(), [x + 7.3 * t - 1.9, -1.1, 1]), rod(0.17, 2, M.steel(), [x + 7.3 * t - 2.7, -1.1, 1.35], 'x'));
  door(-10.6);
  // السيب: ممر بلون آخر وبساط وباب، يفصله جدار عن الغرفة. فيه الطبلون
  const hall = M.std(0xb9c6c2, { roughness: 0.95 }), cut = M.std(0xf4f2ec, { roughness: 0.9 }); w.glassy.push(hall);
  add(flat(44, CY - FY, hall, [-42.6, (CY + FY) / 2, 0.02], 0), slab(1.2, CY - FY, 13, 0.02, cut, [-20, (CY + FY) / 2, 0.03]), slab(1.2, CY - FY, 13, 0.02, cut, [-65, (CY + FY) / 2, 0.03]), flat(42, 7, M.std(0x7a2f35, { roughness: 1 }), [-42.6, FY + 0.03, 6.5], -Math.PI / 2), flat(42, 5.8, M.std(0xa8574f, { roughness: 1 }), [-42.6, FY + 0.05, 6.5], -Math.PI / 2)); door(-30.5, 0.9);
  // مصباح أرضي يعمل بالفيش
  const shade = M.std(0xf1e3c4, { side: T.DoubleSide, roughness: 0.9, emissive: 0xffc36a, emissiveIntensity: 0 }), glow = new T.PointLight(0xffc98a, 0, 60 * k, 1.4), F = [15.2, 3.2]; glow.position.set(F[0], FY + 11.5, F[1] + 2.5);
  add(rod(1.7, 0.4, M.dark(), [F[0], FY + 0.2, F[1]], 'y'), rod(0.14, 11, M.brass(), [F[0], FY + 5.5, F[1]], 'y'), (() => { const m = new T.Mesh(new T.CylinderGeometry(1.4, 2.4, 3, 32, 1, true), shade); m.position.set(F[0], FY + 11.6, F[1]); m.castShadow = true; return m; })(), glow);
  // الأسلاك داخل الجدار
  const run = (r, mt, pts) => pts.forEach((q, i) => { const b = v3(...q); add(orb(r, mt, q)); if (!i) return; const a = v3(...pts[i - 1]), d = b.clone().sub(a), c = rod(r, d.length(), mt, a.clone().add(b).multiplyScalar(0.5).toArray(), 'y', r, 12); c.quaternion.setFromUnitVectors(Y, d.normalize()); add(c); });
  const from = (dx, x, y, z = -0.8, end = 1.25) => [[P0[0] + dx, 0, z], [P0[0] + dx, y, z], [x, y, z], [x, end, z]], to = (x, y, d, z = -0.8) => [[x, 1.25, z], [x, y, z], [LX + d, y, z], [LX + d, y, LZ], [LX + d, CY + 0.1, LZ]], pipe = () => M.std(0xd8d8d4, { roughness: 0.8 }), sy = SOCK[1] + 1.1;
  run(0.55, pipe(), from(-0.55, -0.6, 14.6, -1.75)); run(0.55, pipe(), to(0.6, CY + 1.5, 0, -1.75).slice(0, 3)); run(0.7, pipe(), from(1.6, SOCK[0], 12.4, -2.1, sy));
  run(0.2, M.std(HUES.L), from(-0.8, -0.85, 14.85)); run(0.2, M.std(HUES.N), from(-0.3, -0.35, 14.35)); run(0.2, M.std(HUES.K), to(0.35, CY + 1.2, -0.3)); run(0.2, M.std(HUES.N), to(0.85, CY + 0.7, 0.3));
  ['L', 'N', 'E'].forEach((h, i) => run(0.2, M.std(HUES[h]), from(1.15 + i * 0.45, SOCK[0] - 0.45 + i * 0.45, 12.85 - i * 0.45, -1.3, sy)));
  // تغذية الطبلون من العداد
  [['L', -2.6], ['N', -2]].forEach(([h, d]) => run(0.28, M.std(HUES[h]), [[P0[0] + d, 0, -0.8], [P0[0] + d, CY + 2, -0.8]]));
  // ما رُكّب في المراحل السابقة
  let lamp = () => {};
  if (has.lamp) { const L = bulbOf(), t = group(rod(1.4, 1.5, M.white(), [0, 0.75, 0.4], 'y', 1.25), L.g), light = new T.PointLight(0xffd08a, 0, 90 * k, 1.4); L.g.scale.setScalar(1.6); L.g.position.set(0, 0.15, -0.72); t.position.set(LX, CY - 1.52, LZ); light.position.set(LX, 12.5, LZ + 3); add(t, light, slab(2.9, 3.2, 0.95, 0.3, M.white(), [0, 0, 0], [], 0.1), slab(1.35, 1.2, 0.2, 0.1, M.white(), [0, -0.55, 0.92]), slab(0.5, 0.08, 0.02, 0.03, M.orange(), [0, -0.2, 1.12], [], 0.005)); lamp = n => { L.lit(n); light.intensity = n ? 420 * k : 0; }; }
  else add(slab(3.5, 3.5, 0.5, 0.26, M.white(), [...SOCK, 0], [], 0.1));
  // نقاط التيار: الأصفر طور ذاهب، والأزرق الفاتح محايد راجع
  const flows = [], stream = (name, color, pts, back) => { const way = pts.map(q => v3(...q)); if (back) way.reverse(); const len = way.map((q, i) => i ? q.distanceTo(way[i - 1]) : 0), sum = len.reduce((x, y) => x + y), m = new T.MeshBasicMaterial({ color, toneMapped: false }), dots = Array.from({ length: Math.round(sum / 2) }, () => { const d = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), m); d.visible = false; add(d); return d; }); flows.push({ name, way, len, sum, dots, on: false }); };
  stream('lamp', 0xffd23f, [...from(-0.8, -0.85, 14.85, -0.4), [-0.85, -0.3, 1.2], [0.35, -0.3, 1.2], ...to(0.35, CY + 1.2, -0.3, -0.4), [LX - 0.3, 13.5, LZ + 1.6]]);
  stream('lamp', 0x8fe3ff, [...from(-0.3, -0.35, 14.35, -0.4), [0.85, 1.25, -0.4], ...to(0.85, CY + 0.7, 0.3, -0.4), [LX + 0.3, 13.5, LZ + 1.6]], true);
  stream('socket', 0xffd23f, from(1.15, SOCK[0] - 0.45, 12.85, -0.9, sy)); stream('socket', 0x8fe3ff, from(1.6, SOCK[0], 12.4, -0.9, sy), true);
  w.tick = t => flows.forEach(f => f.dots.forEach((d, i) => { d.visible = f.on; if (!f.on) return; let q = ((i / f.dots.length + (w.still ? 0 : t * 5 / f.sum)) % 1) * f.sum, n = 1; while (n < f.way.length - 1 && q > f.len[n]) q -= f.len[n++]; d.position.lerpVectors(f.way[n - 1], f.way[n], Math.min(1, q / f.len[n])); }));
  const at = (x, y, z = 0) => v3((x - o[0]) * k, (y - o[1]) * k, z * k), frame = ([x, y, a, b]) => [(x - o[0]) * k, (y - o[1]) * k, a * k, b * k], P = frame([...P0, 1, 1]).slice(0, 2), box = panel(...P, has.feed || 0); w.S.add(box);
  return { at, frame, P, box, lamp, view: (...n) => w.view(...frame(ROOM), ...n), glow(n) { shade.emissiveIntensity = n ? 1.1 : 0; glow.intensity = n ? 160 * k : 0; }, flow(name, n) { flows.forEach(f => { f.on = n && f.name === name; }); }, foot: at(F[0], FY + 0.3, F[1]) };
}

/* ================= القابس (الفيش) ================= */
function plugGame(g, w) {
  const O = [4.4, SOCK[1]], R = room(w, O, 1.6, { lamp: true }), all = group(); w.S.add(all);
  // من الداخل والأرجل بعيدة عنك: الأرضي فوق، والمحايد يسار، والطور يمين عند الفيوز
  const T0 = { E: [0.05, 1.75], N: [-1.4, -0.85], L: [0.62, 0.5] }, into = { E: v3(1, 0.25, 0).normalize(), N: v3(0, -1, 0), L: v3(0.35, 1, 0).normalize() }, screws = [], post = (id, x, y, a, b) => { const s = screw([x, y, 1.04], 0.23, 0.16); screws.push(s); all.add(slab(a + 0.34, b + 0.34, 0.5, 0.1, M.white(), [x, y, 0.2]), slab(a, b, 0.75, 0.05, M.brass(), [x, y, 0.28]), s, mark(id === 'E' ? 'EARTH' : id, 0.42, id === 'E' ? [x + 0.85, y + 0.2, 0.3] : id === 'N' ? [x, y - 0.75, 0.3] : [x - 0.1, y + 0.72, 0.3], '#1d3a63')); };
  all.add(slab(4.9, 5.5, 0.24, 1, M.white(), [0, 0, 0.02]), slab(4.9, 5.5, 1.25, 1, M.white(), [0, 0, 0.02], [[0, 0, 4.45, 5.05, 0.8]], 0.07), slab(0.75, 3, 0.8, 0.36, M.white(), [-2.62, -0.5, 0.01], [], 0.12), slab(0.75, 3, 0.8, 0.36, M.white(), [2.62, -0.5, 0.01], [], 0.12));
  post('E', ...T0.E, 0.78, 0.78); post('L', ...T0.L, 0.62, 0.62); post('N', ...T0.N, 0.78, 0.78);
  // حاملا الفيوز ووصلة الطور إليه
  const clip = y => group(slab(0.72, 0.5, 0.35, 0.05, M.brass(), [1.6, y, 0.25]), slab(0.1, 0.5, 0.6, 0.03, M.brass(), [1.22, y, 0.4], [], 0.02), slab(0.1, 0.5, 0.6, 0.03, M.brass(), [1.98, y, 0.4], [], 0.02));
  all.add(clip(1.05), clip(-0.75), slab(0.5, 0.24, 0.1, 0.02, M.brass(), [1.1, 0.75, 0.55], [], 0.02), rod(0.36, 0.5, M.white(), [-0.62, 0.62, 0.45]), rod(0.16, 0.02, M.dark(), [-0.62, 0.62, 0.71]));
  const cer = M.std(0xf6f1ea, { roughness: 0.25 }), txt = mark('13A', 0.62, [0, 0, 0.345], '#a3262a'); txt.rotation.z = -Math.PI / 2; const fuse = group(rod(0.32, 2.3, cer, [0, 0, 0], 'y'), rod(0.345, 0.5, M.copper(), [0, 0.95, 0], 'y'), rod(0.345, 0.5, M.copper(), [0, -0.95, 0], 'y'), txt);
  const sheath = rod(0.46, 5.4, M.white(), [0, -4.55, 0.72], 'y'), grip = [screw([-0.95, -2.2, 1.3], 0.2, 0.22), screw([0.95, -2.2, 1.3], 0.2, 0.22)], clampBar = slab(2.6, 0.5, 0.2, 0.22, M.std(0xe4dccb), [0, -2.2, 1.12]); all.add(fuse, sheath, clampBar, ...grip);
  const seal = screw([-0.62, 0.62, 2.2], 0.3, 0.35), lid = group(slab(5, 5.6, 1, 1.05, M.white(), [0, 0, 0], [[-0.62, 0.62, 0.8, 0.8, 0.4]], 0.28), rod(0.6, 0.06, M.white(), [-0.62, 0.62, 0.25]), slab(1.9, 0.09, 0.03, 0.04, M.std(0xd9d5ca), [0.3, -1, 1], [], 0.01), slab(1.9, 0.09, 0.03, 0.04, M.std(0xd9d5ca), [0.3, -1.3, 1], [], 0.01), slab(1.9, 0.09, 0.03, 0.04, M.std(0xd9d5ca), [0.3, -1.6, 1], [], 0.01)); all.add(lid, seal);
  const cords = [['E', [-0.05, -1.9, 0.85], [-2.5, 3.1, 1.5], [-0.5, 1, 0.1]], ['L', [0.18, -1.9, 0.72], [2.6, 3, 1.5], [0.35, 1, 0.1]], ['N', [-0.2, -1.9, 0.72], [1.9, -3.4, 1.5], [0.25, -1, 0.1]]].map(([id, root, home, free], i) => Object.assign(cord(all, { root, home, hue: id, lead: [[-0.45, 0.6, 0.25][i], 1, 0.35], free }), { id }));
  // المقبس الذي رُكّب في المرحلة السابقة، وسلك المصباح الأرضي
  const X = (SOCK[0] - O[0]) * 1.6, Q = 0.68, slots = [[0, 0.32, 0.4, 0.6], [-0.62, -0.42, 0.6, 0.35], [0.62, -0.42, 0.6, 0.35]], wallSocket = group(slab(6.4, 6.4, 0.6, 0.45, M.white(), [0, 0, 0], slots.map(([x, y, a, b]) => [x * 1.6, y * 1.6, a, b, 0.04]), 0.14), ...slots.map(([x, y, a, b]) => slab(a, b, 0.02, 0.01, M.dark(), [x * 1.6, y * 1.6, 0.2], [], 0.005))); wallSocket.scale.setScalar(0.875); wallSocket.position.x = X;
  const lead = new T.Mesh(new T.BufferGeometry(), M.white()); lead.castShadow = true; lead.frustumCulled = false; w.S.add(wallSocket, lead);
  const trail = () => { const a = v3(0, -7.1, 0.72).multiplyScalar(Q).add(all.position), f = R.foot; lead.geometry.dispose(); lead.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([a.clone().add(v3(0, 0.6, 0)), a, v3(a.x + 0.4, f.y + 1.2, a.z + 0.8), v3(a.x + 3, f.y, a.z + 2.4), v3((a.x + f.x) / 2 + 2, f.y, f.z + 1), f]), 60, 0.46 * Q, 10); };
  g.home = [0, 0, 7, 8.6]; g.hint = 'القابس من الداخل. '; g.why = WHY.plug;
  const lit = k => R.glow(k);
  g.reset = () => { all.position.set(0, 0, 0); all.scale.setScalar(1); lead.visible = false; R.lamp(false); screws.concat(grip, seal).forEach(s => s.turn(0)); fuse.visible = lid.visible = seal.visible = clampBar.visible = false; grip.forEach(s => { s.visible = false; }); lit(false); cords.forEach(c => { c.show(true); c.at = ''; c.tip.copy(c.home); c.dir.copy(c.free); c.draw(); }); };
  const spot = id => { const [x, y] = T0[id], h = id === 'L' ? 0.31 : 0.39; return v3(x, y, 0.72).addScaledVector(into[id], -h - 0.03); };
  const bad = v => { g.say('لو أدخلت القابس في المقبس الآن…'); w.wait(0.9, () => {
    const E = v3(...T0.E, 1.3);
    if (v.kind === 'shock') { g.sound('zap'); g.flash(); w.dimTo(0.75); w.spark(E, 'arc', v3(-0.6, -1.8, 1.4)); }
    else if (v.kind === 'trip') { g.sound('bang'); g.flash(); w.spark(E, 'bang'); w.lights(0); w.wait(0.5, () => g.sound('breaker')); }
    else { g.sound('warn'); w.dimTo(0.35); w.spark(v3(...T0.N, 1.3)); }
    g.fail(v, 1);
  }); };
  const near = () => [0, 0, 5.8, 6.4], bar = tighten(g, w, 'مشبك السلك', 'المشبك يمسك السلك من غلافه حتى لا ينخلع عند الشد. شدّ برغييه.', grip, () => [0, -0.9, 5.4, 6]), barIn = bar.enter; bar.enter = () => { clampBar.visible = true; barIn(); };
  const last = tighten(g, w, 'برغي الغطاء', 'أغلق القابس بالبرغي الأوسط.', [seal], near);
  return [
    { name: 'الغرفة', enter() { w.lights(1); g.reset(); all.visible = false; R.lamp(true); R.view(g.first); g.notes(['المقبس جاهز', () => R.at(SOCK[0], SOCK[1] - 3.2)], ['مصباح بلا فيش', () => R.at(13.6, 2.6, 3), 'org']); g.say('اللمبة والمقبس جاهزان. بقي هذا المصباح: سنركّب فيش سلكه، ثم ندخله في المقبس. والعمل آمن لأن السلك غير موصول.', ['ابدأ', () => { all.visible = true; g.next(); }]); } },
    wiring(g, w, cords, [['TE', 'E', 'طرف الأرضي، فوق'], ['TN', 'N', 'الطرف N، يسار'], ['TL', 'L', 'الطرف L عند الفيوز، يمين']].map(([id, t, label]) => ({ id, label, dir: into[t], at: () => spot(t) })), x => { const v = socket({ L: x.TL, E: x.TE, N: x.TN }); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); } else bad(v); }),
    tighten(g, w, 'شدّ الأطراف', 'السلك الرخو يسخن ويحترق. شدّ البراغي الثلاثة.', screws, near),
    cover(g, w, 'الفيوز', 'الفيوز على الطور ويحمي سلك الجهاز. اسحبه إلى حامليه.', fuse, [2.6, 3.9, 1.6], [1.6, 0.15, 0.85], () => [0, 0.9, 6.6, 8]),
    bar,
    cover(g, w, 'الغطاء', 'اسحب الغطاء إلى مكانه.', lid, [0.3, -6, 2.4], [0, 0, 1.2], () => [0, -1.9, 7, 11]),
    { ...last, enter() { seal.visible = true; last.enter(); } },
    { name: 'التجربة', enter() {
      const from = v3(X - 1.5, -5.4, 4), to = v3(X, 0, 0.55), put = () => { g.targets([]); g.say('…'); const p = all.position.clone(); w.anim(0.7, k => { all.position.lerpVectors(p, to, k); trail(); }, () => { g.sound('snap'); w.wait(0.25, () => { lit(true); g.say('وصل الطور من المقبس عبر الفيوز إلى المصباح، وعاد التيار بالمحايد.'); R.view(false, 1.6); w.xray(1); R.flow('socket', true); w.wait(3.6, () => { w.xray(0); R.flow('socket', false); g.win({ title: 'اكتملت الغرفة', text: 'اللمبة والمقبس والفيش تعمل. في الفيش: الأرضي فوق، والمحايد يسار، والطور يمين عند الفيوز، والأرجل بعيدة عنك. اقرأ الحروف دائمًا، فقد يختلف الترتيب.' }); }); }); }); };
      all.scale.setScalar(Q); lead.visible = true;
      all.position.copy(from); trail(); w.view(X, -1.5, 8.6, 13); w.dimTo(0.4); R.lamp(true); g.say('اسحب القابس إلى المقبس.'); g.targets([{ id: 'plug', label: 'القابس', big: true, at: () => all.position.clone().add(v3(0, 0, 1.6)), z: 3.4, tap: put, drag(q) { all.position.lerp(q, 0.6); trail(); }, drop() { if (Math.hypot(all.position.x - X, all.position.y) < 2) put(); else { const q = all.position.clone(); w.anim(0.3, k => { all.position.lerpVectors(q, from, k); trail(); }); } } }]);
    } },
  ];
}

/* ================= المقبس ================= */
function socketGame(g, w) {
  const S = w.S, R = room(w, SOCK, 1.6, { lamp: true, feed: 1 }), { P, box } = R; S.add(backbox(3.5, 3.5, 1.7)); w.probe = probe(); S.add(w.probe);
  const cords = [['L', [-0.35, 0.65, -1.6], [-1.75, -1.35, 1]], ['E', [0, 0.6, -1.6], [0.1, -1.65, 1.25]], ['N', [0.35, 0.65, -1.6], [1.85, -1.3, 0.95]]].map(([id, root, home], i) => Object.assign(cord(S, { root, home, hue: id, lead: [(i - 1) * 0.35, 0.25, 1] }), { id }));
  // المقبس من النوع G. من الأمام: الأرضي فوق، والمحايد يسار، والطور يمين. ومن الخلف حيث تدخل الأسلاك: L يسار وN يمين.
  const b = block(['L', 'EARTH', 'N'], 0.98, 0.95, 0.55), slots = [[0, 0.32, 0.26, 0.5], [-0.62, -0.42, 0.5, 0.24], [0.62, -0.42, 0.5, 0.24]], fix = [screw([-1.98, 0, 0.13], 0.22, 0.3), screw([1.98, 0, 0.13], 0.22, 0.3)];
  const bar = (x, y, a, d, z = 0.6) => slab(a, d, 0.07, 0.02, M.brass(), [x, y, z], [], 0.012), cup = (x, y, a, d) => group(slab(a + 0.2, d + 0.2, 0.42, 0.05, M.brass(), [x, y, 0.56], [[0, 0, a, d, 0.02]], 0.02), slab(a, d, 0.03, 0.01, M.dark(), [x, y, 0.58], [], 0.005));
  const back = group(slab(3.05, 3.4, 0.45, 0.14, M.white(), [0, -0.05, 0.1]), slab(2.8, 1.75, 0.04, 0.08, M.std(0x39424f), [0, -0.72, 0.53], [], 0.01), b.g, cup(0, -0.38, 0.26, 0.42), cup(-0.8, -1.12, 0.42, 0.24), cup(0.8, -1.12, 0.42, 0.24), bar(0, 0.12, 0.2, 0.7), bar(-1.06, -0.35, 0.2, 1.3), bar(1.06, -0.35, 0.2, 1.3)); back.rotation.y = Math.PI;
  const mod = group(slab(4.7, 4.5, 0.12, 0.16, M.steel(), [0, 0, 0], [[-1.98, 0.95, 0.24, 0.5, 0.11], [1.98, 0.95, 0.24, 0.5, 0.11], [-1.98, -0.95, 0.24, 0.5, 0.11], [1.98, -0.95, 0.24, 0.5, 0.11], [-0.9, 2.02, 0.5, 0.14], [0.9, 2.02, 0.5, 0.14], [-0.9, -2.02, 0.5, 0.14], [0.9, -2.02, 0.5, 0.14]], 0.03), slab(3.05, 3.4, 0.55, 0.14, M.white(), [0, 0, 0.1], slots.map(([x, y, a, c]) => [x, y - 0.1, a, c, 0.03])), ...slots.map(([x, y, a, c]) => slab(a, c, 0.04, 0.02, M.brass(), [x, y - 0.1, 0.14], [], 0.01)), mark('EARTH', 0.4, [0, 0.95, 0.67], '#1d3a63'), mark('N', 0.36, [-0.62, -1, 0.67], '#1d3a63'), mark('L', 0.36, [0.62, -1, 0.67], '#1d3a63'), back, ...fix);
  S.add(mod);
  // ميزان الماء
  const vial = M.std(0xa8e02a, { transparent: true, opacity: 0.85, emissive: 0x5c8a00, emissiveIntensity: 0.35, roughness: 0.1 }), bubble = orb(0.15, M.std(0xf7ffe0, { roughness: 0.05 }), [0, 0, 0.36]); bubble.scale.set(1.35, 0.9, 0.7);
  const tool = group(slab(5.6, 0.86, 0.42, 0.1, M.navy()), slab(5, 0.2, 0.03, 0.05, M.orange(), [0, -0.27, 0.42], [], 0.01), rod(0.2, 1.5, vial, [0, 0.08, 0.36], 'x'), rod(0.21, 0.04, M.dark(), [-0.28, 0.08, 0.36], 'x'), rod(0.21, 0.04, M.dark(), [0.28, 0.08, 0.36], 'x'), bubble); bubble.position.y = 0.12; tool.position.set(0, 2.7, 0.1); mod.add(tool);
  const lid = group(slab(5.6, 5.6, 0.85, 0.42, M.white(), [0, 0, 0], slots.map(([x, y, a, c]) => [x, y - 0.1, a, c, 0.03]), 0.14), slab(3.9, 3.9, 0.05, 0.25, M.white(), [0, 0, 0.83], slots.map(([x, y, a, c]) => [x, y - 0.1, a, c, 0.03]), 0.02), ...slots.map(([x, y, a, c]) => slab(a, c, 0.02, 0.01, M.dark(), [x, y - 0.1, 0.45], [], 0.005))); S.add(lid);
  const leds = [0, 1, 2].map(() => M.std(0x26332a)), plug = group(slab(2.3, 2.4, 1.1, 0.4, M.orange(), [0, 0, 0], [], 0.12), slab(1.5, 0.7, 0.05, 0.1, M.dark(), [0, 0.25, 1.1], [], 0.01), ...leds.map((m, i) => orb(0.15, m, [(i - 1) * 0.45, 0.25, 1.15]))); S.add(plug);
  const low = [0, -4.05, 0.8]; let tilt = 0;
  g.home = [0, -1.9, 6.4, 9.2]; g.why = WHY.socket; g.hint = 'هذا ظهر المقبس. ';
  g.reset = () => { R.lamp(false); mod.position.set(...low); mod.rotation.set(0, Math.PI, 0.03); b.screws.concat(fix).forEach(s => s.turn(0)); fix.forEach(s => { s.visible = false; }); tool.visible = lid.visible = plug.visible = false; cords.forEach(c => { c.show(true); c.tip.copy(c.home); c.at = ''; c.draw(); }); leds.forEach(m => m.emissive.set(0)); };
  const at = i => { back.updateWorldMatrix(true, false); return back.localToWorld(b.holes[i].clone()); }, mid = p => { back.updateWorldMatrix(true, false); return back.localToWorld(v3(...p)); };
  const bad = v => {   // ماذا لو شُغّل القاطع على هذا التوصيل؟
    g.say('لو شغّلت القاطع على هذا التوصيل…'); w.wait(0.9, () => {
      const E = mid([0, 1.5, 1]);
      if (v.kind === 'shock') { g.sound('zap'); g.flash(); w.dimTo(0.75); w.spark(E, 'arc', mid([0, -1.7, 1.1])); }
      else if (v.kind === 'trip') { g.sound('bang'); g.flash(); w.spark(E, 'bang'); w.lights(0); w.wait(0.5, () => g.sound('breaker')); }
      else { g.sound('warn'); w.dimTo(0.35); w.spark(mid([-0.95, 1.5, 1])); }
      g.fail(v, 3);
    });
  };
  const intro = { name: 'المصدر', enter() {
    w.lights(1); g.reset(); box.set(true); w.xray(1); R.lamp(true); R.flow('socket', true); R.view(g.first); g.notes(['من الطبلون', () => R.at(-4.6, 10.8), 'src'], ['المقبس هنا', () => R.at(SOCK[0], SOCK[1] - 3.2)]);
    g.say('اللمبة جاهزة، والآن المقبس. من الطبلون في السيب تصله ثلاثة أسلاك: البني طور ذاهب، والأزرق محايد راجع، والأخضر والأصفر أرضي للحماية لا يحمل تيارًا إلا عند العطل.', ['ابدأ', () => { R.flow('socket', false); g.next(); }]);
  } };
  const stages = [intro, ...safety(g, w, box, cords, P, 1),
    wiring(g, w, cords, [['TL', 'الطرف L'], ['TE', 'طرف الأرضي'], ['TN', 'الطرف N']].map(([id, label], i) => ({ id, label, at: () => at(i) })), x => { const v = socket({ L: x.TL, E: x.TE, N: x.TN }); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); } else bad(v); }),
    tighten(g, w, 'شدّ الأطراف', 'السلك الرخو يسخن ويحترق. شدّ البراغي الثلاثة.', b.screws, () => [0, -3.2, 5.4, 5.6]),
    { name: 'الاستواء', enter() {
      g.targets([]); g.say('نقلب المقبس وندخله في العلبة. لاحظ من الأمام: N يسار وL يمين.'); w.view(0, 0.4, 7.4, 7.8); const from = mod.position.clone(), to = v3(0, 0, 0.09); tilt = (Math.random() > 0.5 ? 1 : -1) * (0.2 + Math.random() * 0.12); let hid = false;
      w.anim(1.7, k => { mod.position.lerpVectors(from, to, k); mod.position.z += Math.sin(k * Math.PI) * 2.6; mod.rotation.y = Math.PI * (1 - k); mod.rotation.z = 0.03 * (1 - k) + tilt * k; mod.updateMatrixWorld(); if (k < 0.55) cords.forEach((c, i) => { c.tip.copy(at(i === 0 ? 0 : i === 1 ? 1 : 2)); c.draw(); }); else if (!hid) { hid = true; cords.forEach(c => c.show(false)); } }, () => {
        g.sound('snap'); tool.visible = true;
        const deg = () => tilt * 180 / Math.PI, show = () => { mod.rotation.z = tilt; bubble.position.x = Math.max(-0.6, Math.min(0.6, tilt * 3.4)); const a = deg(); g.meter(`${Math.abs(a).toFixed(1)}°`, Math.abs(a) <= 1 ? 'مستوٍ. اتركه' : a > 0 ? 'لُفّه يمينًا' : 'لُفّه يسارًا', Math.abs(a) <= 1, tilt); };
        const check = () => { if (Math.abs(deg()) > 1) return; g.targets([]); g.sound('level'); const a = tilt; w.anim(0.25, k => { tilt = a * (1 - k); show(); }, () => w.wait(0.6, () => { g.meter(); tool.visible = false; g.next(); })); };
        const nudge = s => () => { tilt += s * 0.02; show(); g.sound('turn'); check(); };
        let was = null; const angle = p => Math.atan2(p.y, p.x);
        g.say('اسحب طرف الميزان حتى تقف الفقاعة في الوسط، ثم اتركه.', ['⟲', nudge(1)], ['⟳', nudge(-1)]); show();
        g.targets([{ id: 'level', label: 'طرف الميزان', cls: 'grab', at: () => mod.localToWorld(v3(2.35, 2.72, 0.6)), z: 0.6, down() { was = null; }, drag(p) { const a = angle(p); if (was !== null) { tilt = Math.max(-0.45, Math.min(0.45, tilt + a - was)); show(); } was = a; }, drop() { was = null; check(); }, tap() { nudge(tilt > 0 ? -1 : 1)(); } }]);
      });
    } },
    tighten(g, w, 'التثبيت', 'ثبّت المقبس في العلبة بالبرغيين.', fix, () => [0, 0, 6, 6]),
    cover(g, w, 'الغطاء', 'اسحب الغطاء إلى مكانه.', lid, [0.3, -5.6, 1.2], [0, 0, 0.2], () => [0, -1.9, 7, 11]),
    power(g, w, box, () => { R.lamp(true); w.view(0, 0, 7.4, 8); plug.visible = true; g.say('نفحص المقبس بفاحص المقابس…'); w.anim(1.1, k => plug.position.set(2.5 * (1 - k), -3.5 * (1 - k), 1.05 + 4 * (1 - k)), () => { g.sound('snap'); leds.forEach((m, i) => w.wait(0.3 + i * 0.3, () => { m.emissive.set(0x35ff70); m.emissiveIntensity = 2.2; g.sound('beep'); if (i === 2) w.wait(0.9, () => { R.view(); w.dimTo(0.35); g.win(socket({ L: 'L', N: 'N', E: 'E' })); }); })); }); }, P),
  ];
  return stages;
}

/* ================= المفتاح واللمبة ================= */
function switchGame(g, w) {
  const S = w.S, R = room(w, [0, 0], 1), { P, box } = R; S.add(backbox(2.4, 2.5, 1.7)); w.probe = probe(); S.add(w.probe);
  /* الأسلاك الخارجة: ثلاثة من علبة المفتاح، واثنان من السقف */
  const mk = ([id, root, home, lead]) => Object.assign(cord(S, { root, home, hue: id[0], lead }), { id });
  const near = [['L', [-0.35, 0.45, -1.6], [-1.9, -0.95, 0.95], [-0.3, 0.22, 1]], ['K1', [0, 0.4, -1.6], [0.1, -1.2, 1.25], [0, 0.22, 1]], ['N', [0.35, 0.45, -1.6], [2.1, -0.95, 0.95], [0.3, 0.22, 1]]].map(mk), high = [['K2', [LX - 0.25, CY + 0.2, LZ], [LX - 1.3, 14.7, LZ + 0.7], [-0.25, -1, 0.1]], ['N2', [LX + 0.25, CY + 0.2, LZ], [LX + 1.3, 14.7, LZ + 0.7], [0.25, -1, 0.1]]].map(mk), cords = [...near, ...high];
  const s = block(['COM', 'L1'], 1.05, 0.75, 0.42, M.dark()), a = block(['L', 'N'], 1.05, 0.75, 0.15), j = block(['N'], 1, 0.75, 0.1, M.std(0x8a929c)), tip = v3(0, -0.55, 0.72);
  const rocker = group(slab(1.35, 1.2, 0.34, 0.1, M.white()), slab(0.5, 0.08, 0.02, 0.03, M.orange(), [0, 0.35, 0.34], [], 0.005)); rocker.position.copy(tip);
  // ظهر المفتاح: لوح أبيض بأضلاع، وآلية سوداء فيها الطرفان COM وL1
  const rib = (x, y, a, b) => slab(a, b, 0.28, 0.02, M.white(), [x, y, 0.1], [], 0.015), back = group(slab(2.6, 2.9, 0.35, 0.14, M.white(), [0, 0, 0.02], [[0, 0, 2.36, 2.66, 0.08]], 0.02), rib(0, -1, 2.3, 0.05), rib(-1.12, 0, 0.05, 2.5), rib(1.12, 0, 0.05, 2.5), slab(2.12, 2.1, 0.55, 0.08, M.dark(), [0, 0.2, 0.06]), slab(0.9, 0.5, 0.2, 0.06, M.std(0x262c36), [0, -0.4, 0.6]), s.g); back.rotation.y = Math.PI;
  const sw = group(slab(2.6, 2.9, 0.16, 0.14, M.steel(), [0, 0, 0], [], 0.03), slab(2.2, 1.5, 0.6, 0.1, M.white(), [0, -0.55, 0.12]), rocker, back);
  const L = bulbOf(), can = rod(1.4, 1.5, M.white(), [0, 0.75, 0.4], 'y', 1.25), lp = group(slab(2.4, 1.5, 0.3, 0.2, M.white(), [0, 0.7, -0.1]), a.g, can, L.g); L.g.scale.setScalar(1.6); L.g.position.set(0, 0.15, -0.72);
  const bulb = new T.PointLight(0xffd08a, 0, 90, 1.4); const lid = slab(2.9, 3.2, 0.95, 0.3, M.white(), [0, 0, 0], [[0, -0.55, 1.42, 1.27, 0.1]], 0.1); S.add(sw, j.g, lp, bulb, lid, rod(0.5, 0.03, M.dark(), [LX, CY, LZ], 'y'));
  let on = false, first = {}; const lit = k => { L.lit(k); bulb.intensity = k ? 420 : 0; }, press = k => { on = k; rocker.rotation.x = k ? 0.13 : -0.13; };
  const TOP = [LX, 13, 8.8, 10.6], hung = v3(-0.35, -3.4, 0.85), low = v3(LX, 11.9, LZ), high0 = v3(LX, CY - 1.52, LZ), side = v3(2.2, -3.4, 0.7);
  g.home = [0.2, -2.2, 6.8, 8.4]; g.why = WHY.switch;
  const place = () => { sw.position.copy(hung); sw.rotation.y = Math.PI; j.g.position.copy(side); j.g.visible = true; lp.position.copy(low); bulb.position.set(LX, 10, LZ + 3); };
  g.reset = () => { [...s.screws, ...a.screws, ...j.screws].forEach(x => x.turn(0)); lid.visible = can.visible = false; R.flow('lamp', false); place(); lit(false); press(false); cords.forEach(c => { c.show(true); c.tip.copy(c.home).add(v3(0, 0.01, 0)); c.dir.copy(c.free); c.at = ''; c.draw(); }); };
  const nets = x => [...Object.entries({ ...first, ...x }).map(([t, c]) => [t, c === 'L' ? 'P' : c === 'N' ? 'Q' : c]), ['K1', 'K2'], ['J', 'N2']];
  const bad = (v, net) => {
    g.notes(); g.say('لو شغّلت القاطع على هذا التوصيل…'); const state = lamp(net), flip = k => { press(k); g.say(k ? 'نشغّل المفتاح…' : 'نطفئ المفتاح…'); g.sound('rocker'); lit(state[k ? 'closed' : 'open'].lit); };
    w.dimTo(0.55); lit(state.open.lit); R.view();
    if (v.kind === 'latent' || v.kind === 'short') { w.view(...g.home); w.wait(1.4, () => { if (v.kind === 'latent') { g.say('نشغّل المفتاح…'); press(true); } g.sound('bang'); g.flash(); w.spark(v3(-0.35, -2.2, 2), 'bang'); w.lights(0); w.wait(0.5, () => g.sound('breaker')); g.fail(v, 3); }); }
    else { w.wait(1.4, () => flip(true)); w.wait(2.6, () => flip(false)); w.wait(3.6, () => { g.sound('warn'); if (!state.open.lit && v.kind === 'warn') { w.view(...TOP); const q = lp.localToWorld(v3(-0.6, -0.9, 1.4)); w.spark(q, 'arc', q.clone().add(v3(0.3, -2, 0.3))); g.sound('zap'); } g.fail(v, 3); }); }
  };
  const holes = l => l.map(([k, i, id, label]) => ({ id, label, at: () => { k.g.updateWorldMatrix(true, false); return k.g.localToWorld(k.holes[i].clone()); } }));
  const wireA = wiring(g, w, near, holes([[s, 0, 'S1', 'طرف المفتاح COM'], [s, 1, 'S2', 'طرف المفتاح L1'], [j, 0, 'J', 'وصلة المحايد']]), x => { first = x; g.sound('ok'); g.next(); }, { name: 'أسلاك المفتاح' }), inA = wireA.enter;
  wireA.enter = () => { inA(); g.notes(['البني: قادم من القاطع\nالبرتقالي: ذاهب إلى اللمبة\nالأزرق: راجع إلى القاطع', () => v3(0.1, 1.75, 0.2), 'src'], ['ظهر المفتاح\nCOM: مدخل الطور\nL1: مخرج إلى اللمبة', () => v3(-0.35, -5.55, 0.8)], ['وصلة المحايد\nإلى اللمبة', () => v3(2.35, -3.75, 0.8)]); };
  const wireB = wiring(g, w, high, holes([[a, 0, 'A', 'طرف اللمبة L'], [a, 1, 'B', 'طرف اللمبة N']]), x => { const net = nets(x), v = lampVerdict(net); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); } else bad(v, net); }, { name: 'أسلاك اللمبة', view: () => TOP, reset() {} }), inB = wireB.enter;
  wireB.enter = () => { inB(); g.notes(['البرتقالي: قادم من المفتاح\nالأزرق: يعود إلى المصدر', () => v3(LX, 16.3, LZ + 0.2), 'src'], ['L طور\nN محايد', () => v3(LX + 2.6, 12.8, LZ)]); };
  const walls = (t, k) => { w.xray(k); g.say(t, [k ? 'أخفِ أسلاك الجدار' : 'اكشف أسلاك الجدار', () => walls(t, k ? 0 : 1)]); }, SRC = ['من الطبلون', () => v3(-4.6, 12.6, 0), 'src'], WAY = [SRC, ['المفتاح', () => v3(4.6, 0, 0)], ['إلى اللمبة ثم العودة', () => v3(6.4, 14.6, 0), 'org'], ['اللمبة', () => v3(LX, 7, LZ)]];
  const lidIn = cover(g, w, 'الغطاء', 'اسحب الغطاء إلى المفتاح.', lid, [1.9, -4.4, 1.6], [0, 0, 0.12], () => g.home).enter;
  const step = (say, label, view, notes, then) => { view(); g.notes(...notes); g.say(say, [label, then]); };
  const intro = { name: 'المصدر', enter() {
    w.lights(1); g.reset(); box.set(true); w.xray(1);
    step('تأتي الكهرباء من محطة التوليد عبر الشبكة إلى عداد بيتك، ثم إلى الطبلون. ومكانه عادة في السيب، لا داخل الغرف.', 'التالي', () => w.view(P[0] + 7.5, 1.6, 25, 32, g.first), [['من العداد', () => v3(P[0] - 0.6, 11, 0), 'src'], ['الطبلون', () => v3(P[0], -6, 0.5)], ['السيب', () => v3(P[0] + 5.5, -11, 3)]], () => step('يدخل التيار القاطع الرئيسي أولًا، وهو يفصل البيت كله. ثم يتوزع على القواطع الفرعية، ولكل دائرة قاطعها. ودائرتنا على قاطع الإنارة البرتقالي.', 'التالي', () => w.view(...P, 8.4, 10), [], () => {
      R.flow('lamp', true); step('من قاطع الإنارة يخرج البني، وهو الطور الذي يحمل الكهرباء. والأزرق هو المحايد الذي يعيدها. وبلا طريق عودة لا يمر تيار.', 'اتبع الأسلاك', () => w.view(P[0] + 3.5, 6, 18, 23, false, 2.5), [['البني: ذاهب\nالأزرق: راجع', () => v3(P[0] + 6.5, 10.6, 0), 'src']], () => {
        step('تعبر الأسلاك من السيب إلى الغرفة. يصل الطور إلى المفتاح قرب الباب، ومنه إلى اللمبة، ثم يعود التيار بالمحايد إلى المصدر. هذه هي الدائرة الكاملة، وستوصّلها الآن.', 'ابدأ', () => R.view(false, 1.3), WAY, () => { R.flow('lamp', false); g.next(); }); }); }));
  } };
  return [intro, ...safety(g, w, box, near, P, 1),
    wireA, wireB,
    { name: 'شدّ الأطراف', enter() { const t = 'السلك الرخو يسخن ويحترق. شدّ البراغي.'; tighten(g, w, '', t, [...s.screws, ...j.screws], () => g.home, () => tighten(g, w, '', t, a.screws, () => TOP).enter()).enter(); } },
    { name: 'الغطاء', enter() {
      g.targets([]); g.say('نرفع قاعدة اللمبة إلى السقف…'); w.view(...TOP); can.visible = true;
      w.anim(1.3, k => { lp.position.lerpVectors(low, high0, k); high.forEach((c, i) => { c.tip.copy(a.g.localToWorld(a.holes[c.at === 'A' ? 0 : 1].clone())); if (k < 0.55) c.draw(); else c.show(false); }); }, () => {
        g.sound('snap'); bulb.position.set(LX, 12.5, LZ + 3); g.say('ونقلب المفتاح إلى وجهه وندخله في علبته…'); w.view(...g.home); const q = v3(0, 0, 0.05), jq = v3(0, -0.6, -1.3);
        w.wait(0.9, () => w.anim(1.5, k => { sw.position.lerpVectors(hung, q, k); sw.position.z += Math.sin(k * Math.PI) * 2; sw.rotation.y = Math.PI * (1 - k); j.g.position.lerpVectors(side, jq, Math.min(1, k * 1.8)); if (k > 0.3) { near.forEach(c => c.show(false)); if (k > 0.55) j.g.visible = false; } else near.forEach(c => { const [b, i] = c.at === 'J' ? [j, 0] : [s, c.at === 'S1' ? 0 : 1]; b.g.updateWorldMatrix(true, false); c.tip.copy(b.g.localToWorld(b.holes[i].clone())); c.draw(); }); }, () => { g.sound('snap'); lidIn(); }));
      });
    } },
    power(g, w, box, () => { w.dimTo(0.6); g.next(); }, P),
    { name: 'التجربة', enter() { let n = 0; R.view(); walls('اضغط المفتاح بجانب الباب.', 0); g.targets([{ id: 'rocker', label: 'المفتاح', big: true, at: () => rocker.getWorldPosition(v3()).add(v3(0, 0, 0.4)), tap() { press(!on); g.sound('rocker'); lit(on); R.flow('lamp', on);
      if (++n === 1) { g.notes(SRC); walls('أضاءت. الأصفر طور ذاهب من القاطع إلى المفتاح ثم اللمبة، والأزرق الفاتح محايد راجع إلى المصدر. اضغطه مرة ثانية.', 1); } else if (n === 2) walls('قطع المفتاح الطور فانطفأت. أضئها مرة أخيرة.', 1); else if (n === 3) { g.targets([]); g.notes(); w.xray(0); R.flow('lamp', false); w.wait(0.7, () => g.win({ title: 'اكتملت الدائرة', text: 'من المصدر إلى المفتاح، ومن المفتاح إلى اللمبة، ومنها يعود المحايد إلى المصدر. واللمبة المطفأة بلا جهد.' })); } } }]); } },
  ];
}
export const LEVELS = { plug: { holes: [], build: plugGame }, socket: { holes: [[0, 0, 3.5, 3.5, 0.12]], build: socketGame }, switch: { holes: [[0, 0, 2.4, 2.5, 0.12]], build: switchGame } };
