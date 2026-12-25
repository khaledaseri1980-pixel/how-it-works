// مراحل اللعبتين. g: واجهة اللعبة من pages/games.js.
import { M, T, backbox, cord, group, mark, orb, panel, rod, screw, slab, v3 } from './scene.js';
import { lamp, lampVerdict, socket } from './rules.js';

const PANEL = [14, 0], NAMES = { L: 'السلك البني', N: 'السلك الأزرق', E: 'السلك الأخضر والأصفر', K1: 'السلك البرتقالي 1', K2: 'السلك البرتقالي 2' };
// الحرف الظاهر على كل طرف، فوق الأسلاك دائمًا
const TAG = { TL: 'L', TE: 'EARTH', TN: 'N', S1: 'COM', S2: 'L1', A: 'L', B: 'N' };
/** مرحلتا الأمان: فصل القاطع ثم فحص الجهد. */
function safety(g, w, box, cords) {
  let live = true;
  const shock = () => { const c = cords[0]; g.sound('zap'); g.flash(); w.spark(c.tip, 'arc', c.tip.clone().add(v3(0, -1.6, 0.6))); g.fail({ kind: 'bad', title: 'صعقة!', text: 'لمست السلك والقاطع يعمل. في الواقع قد تكون قاتلة. افصل القاطع وافحص الجهد قبل أي لمس.' }, 0); };
  return [
    { name: 'الأمان', enter() {
      live = true; g.reset(); w.lights(1); box.set(true); w.view(...PANEL, 7, 7, g.first);
      g.say('افصل القاطع البرتقالي قبل أن تلمس أي سلك.', ['ابدأ دون فصله', () => { w.view(...g.home); g.say('القاطع ما زال يعمل. جرّب أن تمسك سلكًا.'); g.targets(cords.map(c => ({ id: c.id, label: NAMES[c.id], at: () => c.tip, tap: shock, down: shock }))); }]);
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
function wiring(g, w, cords, holes, full) {
  const dir = v3(0, -1, 0); let picked = null; const zed = Math.max(...holes.map(h => h.at().z)) + 0.4;
  const on = id => cords.find(c => c.at === id), left = () => cords.filter(c => !c.at).length;
  const go = (c, to, d, end) => { const a = c.tip.clone(), b = c.dir.clone(); w.anim(0.28, k => { c.tip.lerpVectors(a, to, k); c.tip.z += Math.sin(k * Math.PI) * 0.35; c.dir.lerpVectors(b, d, k).normalize(); c.draw(); }, end); };
  const home = c => { c.at = ''; go(c, c.home, c.free); };
  const put = (c, h) => { const o = on(h.id); if (o && o !== c) home(o); c.at = h.id; picked = null; go(c, h.at(), h.dir || dir, () => { g.sound('connect'); list(); if (!left()) { g.targets([]); w.wait(0.35, () => full(Object.fromEntries(cords.map(x => [x.at, x.id])))); } }); };
  const list = () => {
    g.say(picked ? `أمسكت ${NAMES[picked.id]}. اختر له طرفًا.` : `${g.hint || ''}اسحب كل سلك إلى طرفه. بقي ${left()}.`, ['أعد الأسلاك', () => { cords.forEach(home); picked = null; w.wait(0.3, list); }]);
    g.targets([
      ...holes.map(h => ({ id: h.id, label: h.label, cls: 'hole', tag: TAG[h.id], at: h.at, tap() { if (picked) put(picked, h); else g.say('اختر سلكًا أولًا، ثم الطرف.'); } })),
      ...cords.filter(c => !c.at || !left()).map(c => ({ id: c.id, label: NAMES[c.id], on: c === picked, at: () => c.tip.clone().addScaledVector(c.dir, 0.3), tap() { picked = picked === c ? null : c; g.sound('pick'); list(); },
        drag(p) { c.tip.lerp(p, 0.75); c.dir.lerp(c.free, 0.3).normalize(); c.draw(); }, z: zed,
        drop() { const near = holes.map(h => [h.at().setZ(0).distanceTo(c.tip.clone().setZ(0)), h]).sort((a, b) => a[0] - b[0])[0]; if (near[0] < 0.85) put(c, near[1]); else home(c); } })),
    ]);
  };
  return { name: 'التوصيل', enter() { w.lights(1); g.reset(); cords.forEach(c => { c.show(true); c.at = ''; c.tip.copy(c.home); c.dir.copy(c.free); c.draw(); }); picked = null; w.view(...g.home); list(); } };
}
/** شد مجموعة براغٍ واحدًا بعد آخر. */
const tighten = (g, w, name, text, screws, view) => ({ name, enter() {
  screws.forEach(s => { s.turn(0); s.visible = true; }); w.view(...view()); let n = 0;
  const list = () => { g.say(`${text} (${n} من ${screws.length})`); g.targets(screws.filter(s => s.k < 1).map((s, i) => ({ id: `s${i}`, label: 'شدّ البرغي', cls: 'scr', at: () => s.getWorldPosition(v3()).add(v3(0, 0, 0.1)), tap() { g.targets([]); w.drive(s, () => g.sound('turn'), () => { g.sound('tight'); n++; if (n === screws.length) w.wait(0.3, g.next); else list(); }); } }))); };
  list();
} });
/** سحب الغطاء إلى مكانه. */
const cover = (g, w, name, text, o, from, to, view) => ({ name, enter() {
  o.visible = true; const a = v3(...from), b = v3(...to); o.position.copy(a); o.rotation.z = 0.28; w.view(...view());
  const snap = () => { g.targets([]); const p = o.position.clone(), r = o.rotation.z; o.seat?.(); w.anim(0.3, k => { o.position.lerpVectors(p, b, k); o.position.z += Math.sin(k * Math.PI) * 0.5; o.rotation.z = r * (1 - k); }, () => { g.sound('snap'); w.wait(0.5, g.next); }); };
  g.say(text); g.targets([{ id: 'cover', label: 'الغطاء', big: true, at: () => o.position.clone(), tap: snap, z: 1.6, drag(p) { o.position.lerp(p, 0.6); o.rotation.z = 0.28 * Math.min(1, o.position.distanceTo(b) / 4); }, drop() { if (o.position.clone().setZ(0).distanceTo(b.clone().setZ(0)) < 1.5) snap(); else { const p = o.position.clone(); w.anim(0.3, k => { o.position.lerpVectors(p, a, k); o.rotation.z = 0.28; }); } } }]);
} });
const power = (g, w, box, end) => ({ name: 'التشغيل', enter() { w.view(...PANEL, 7, 7); g.say('كل شيء مغلق. شغّل القاطع.'); g.targets([{ id: 'breaker', label: 'القاطع', at: () => box.spot, tap() { g.targets([]); g.sound('breaker'); box.set(true); w.wait(0.7, end); } }]); } });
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

/* ================= القابس (الفيش) ================= */
function plugGame(g, w) {
  const all = group(); w.S.add(all);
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
  // مقبس ولمبة على الجدار للتجربة
  const X = 16, slots = [[0, 0.32, 0.4, 0.6], [-0.62, -0.42, 0.6, 0.35], [0.62, -0.42, 0.6, 0.35]], L = bulbOf(), light = new T.PointLight(0xffd08a, 0, 40, 1.5), lamp = group(slab(2.4, 1.2, 0.5, 0.25, M.white(), [0, 0.1, 0]), L.g); lamp.position.set(X, 6.6, 0); light.position.set(X, 4.6, 3);
  w.S.add(slab(6.4, 6.4, 0.6, 0.45, M.white(), [X, 0, 0], slots.map(([x, y, a, b]) => [x * 1.6, y * 1.6, a, b, 0.04]), 0.14), ...slots.map(([x, y, a, b]) => slab(a, b, 0.02, 0.01, M.dark(), [X + x * 1.6, y * 1.6, 0.2], [], 0.005)), lamp, light);
  g.home = [0, 0, 7, 8.6]; g.hint = 'القابس من الداخل. ';
  const lit = k => { L.lit(k); light.intensity = k ? 80 : 0; };
  g.reset = () => { all.position.set(0, 0, 0); screws.concat(grip, seal).forEach(s => s.turn(0)); fuse.visible = lid.visible = seal.visible = clampBar.visible = false; grip.forEach(s => { s.visible = false; }); lit(false); cords.forEach(c => { c.show(true); c.at = ''; c.tip.copy(c.home); c.dir.copy(c.free); c.draw(); }); };
  const spot = id => { const [x, y] = T0[id], h = id === 'L' ? 0.31 : 0.39; return v3(x, y, 0.72).addScaledVector(into[id], -h - 0.03); };
  const bad = v => { g.say('لو أدخلت القابس في المقبس الآن…'); w.wait(0.9, () => {
    const E = v3(...T0.E, 1.3);
    if (v.kind === 'shock') { g.sound('zap'); g.flash(); w.dimTo(0.75); w.spark(E, 'arc', v3(-0.6, -1.8, 1.4)); }
    else if (v.kind === 'trip') { g.sound('bang'); g.flash(); w.spark(E, 'bang'); w.lights(0); w.wait(0.5, () => g.sound('breaker')); }
    else { g.sound('warn'); w.dimTo(0.35); w.spark(v3(...T0.N, 1.3)); }
    g.fail(v, 0);
  }); };
  const near = () => [0, 0, 5.8, 6.4], bar = tighten(g, w, 'مشبك السلك', 'المشبك يمسك السلك من غلافه حتى لا ينخلع عند الشد. شدّ برغييه.', grip, () => [0, -0.9, 5.4, 6]), barIn = bar.enter; bar.enter = () => { clampBar.visible = true; barIn(); };
  const last = tighten(g, w, 'برغي الغطاء', 'أغلق القابس بالبرغي الأوسط.', [seal], near);
  return [
    wiring(g, w, cords, [['TE', 'E', 'طرف الأرضي، فوق'], ['TN', 'N', 'الطرف N، يسار'], ['TL', 'L', 'الطرف L عند الفيوز، يمين']].map(([id, t, label]) => ({ id, label, dir: into[t], at: () => spot(t) })), x => { const v = socket({ L: x.TL, E: x.TE, N: x.TN }); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); } else bad(v); }),
    tighten(g, w, 'شدّ الأطراف', 'السلك الرخو يسخن ويحترق. شدّ البراغي الثلاثة.', screws, near),
    cover(g, w, 'الفيوز', 'الفيوز على الطور ويحمي سلك الجهاز. اسحبه إلى حامليه.', fuse, [2.6, 3.9, 1.6], [1.6, 0.15, 0.85], () => [0, 0.9, 6.6, 8]),
    bar,
    cover(g, w, 'الغطاء', 'اسحب الغطاء إلى مكانه.', lid, [0.3, -6, 2.4], [0, 0, 1.2], () => [0, -1.9, 7, 11]),
    { ...last, enter() { seal.visible = true; last.enter(); } },
    { name: 'التجربة', enter() {
      const from = v3(X, -5.6, 3.4), to = v3(X, 0, 0.6), put = () => { g.targets([]); const p = all.position.clone(); w.anim(0.7, k => all.position.lerpVectors(p, to, k), () => { g.sound('snap'); w.wait(0.25, () => { lit(true); w.wait(0.7, () => g.win({ title: 'توصيل صحيح', text: 'الأرضي فوق، والمحايد يسار، والطور يمين عند الفيوز. تراها هكذا والأرجل بعيدة عنك. اقرأ الحروف دائمًا، فقد يختلف الترتيب بين الأنواع.' })); }); }); };
      all.position.copy(from); w.view(X, 1, 7.6, 14.5); w.dimTo(0.4); g.say('اسحب القابس إلى المقبس.'); g.targets([{ id: 'plug', label: 'القابس', big: true, at: () => all.position.clone().add(v3(0, 0, 2.2)), z: 3.4, tap: put, drag(q) { all.position.lerp(q, 0.6); }, drop() { if (Math.hypot(all.position.x - X, all.position.y) < 2) put(); else { const q = all.position.clone(); w.anim(0.3, k => all.position.lerpVectors(q, from, k)); } } }]);
    } },
  ];
}

/* ================= المقبس ================= */
function socketGame(g, w) {
  const S = w.S; S.add(backbox(3.5, 3.5, 1.7)); const box = panel(...PANEL); S.add(box); w.probe = probe(); S.add(w.probe);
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
  g.home = [0, -1.9, 6.4, 9.2]; g.hint = 'هذا ظهر المقبس. ';
  g.reset = () => { mod.position.set(...low); mod.rotation.set(0, Math.PI, 0.03); b.screws.concat(fix).forEach(s => s.turn(0)); fix.forEach(s => { s.visible = false; }); tool.visible = lid.visible = plug.visible = false; cords.forEach(c => { c.show(true); c.tip.copy(c.home); c.at = ''; c.draw(); }); leds.forEach(m => m.emissive.set(0)); };
  const at = i => { back.updateWorldMatrix(true, false); return back.localToWorld(b.holes[i].clone()); }, mid = p => { back.updateWorldMatrix(true, false); return back.localToWorld(v3(...p)); };
  const bad = v => {   // ماذا لو شُغّل القاطع على هذا التوصيل؟
    g.say('لو شغّلت القاطع على هذا التوصيل…'); w.wait(0.9, () => {
      const E = mid([0, 1.5, 1]);
      if (v.kind === 'shock') { g.sound('zap'); g.flash(); w.dimTo(0.75); w.spark(E, 'arc', mid([0, -1.7, 1.1])); }
      else if (v.kind === 'trip') { g.sound('bang'); g.flash(); w.spark(E, 'bang'); w.lights(0); w.wait(0.5, () => g.sound('breaker')); }
      else { g.sound('warn'); w.dimTo(0.35); w.spark(mid([-0.95, 1.5, 1])); }
      g.fail(v, 2);
    });
  };
  const stages = [...safety(g, w, box, cords),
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
    power(g, w, box, () => { w.view(0, 0, 7.4, 8); plug.visible = true; g.say('نفحص المقبس بفاحص المقابس…'); w.anim(1.1, k => plug.position.set(2.5 * (1 - k), -3.5 * (1 - k), 1.05 + 4 * (1 - k)), () => { g.sound('snap'); leds.forEach((m, i) => w.wait(0.3 + i * 0.3, () => { m.emissive.set(0x35ff70); m.emissiveIntensity = 2.2; g.sound('beep'); if (i === 2) w.wait(0.5, () => g.win(socket({ L: 'L', N: 'N', E: 'E' }))); })); }); }),
  ];
  return stages;
}

/* ================= المفتاح واللمبة ================= */
function switchGame(g, w) {
  const S = w.S; S.add(backbox(3.9, 2.9, 1.7), backbox(2.2, 2.4, 1.7, -1.65, -4.1)); const box = panel(...PANEL); S.add(box); w.probe = probe(); S.add(w.probe);
  const cords = [['L', [-0.5, 0.5, -1.6], [-2.3, -1.3, 0.9]], ['K1', [-0.18, 0.4, -1.6], [-0.8, -1.7, 1.2]], ['K2', [0.18, 0.4, -1.6], [0.75, -1.65, 1.15]], ['N', [0.5, 0.5, -1.6], [2.3, -1.25, 0.9]]].map(([id, root, home], i) => Object.assign(cord(S, { root, home, hue: id[0], lead: [(i - 1.5) * 0.3, 0.22, 1] }), { id }));
  const s = block(['COM', 'L1'], 1.05, 0.75, 0.42, M.dark()), a = block(['L', 'N'], 1.05, 0.75, 0.15), tip = v3(0, -0.55, 0.72), seatZ = 0.05;
  const rocker = group(slab(1.35, 1.2, 0.34, 0.1, M.white()), slab(0.5, 0.08, 0.02, 0.03, M.orange(), [0, 0.35, 0.34], [], 0.005)); rocker.position.copy(tip);
  // ظهر المفتاح: لوح أبيض بأضلاع، وآلية سوداء فيها الطرفان COM وL1
  const rib = (x, y, a, b) => slab(a, b, 0.28, 0.02, M.white(), [x, y, 0.1], [], 0.015), back = group(slab(2.6, 2.9, 0.35, 0.14, M.white(), [0, 0, 0.02], [[0, 0, 2.36, 2.66, 0.08]], 0.02), rib(0, -1, 2.3, 0.05), rib(-1.12, 0, 0.05, 2.5), rib(1.12, 0, 0.05, 2.5), slab(2.12, 2.1, 0.55, 0.08, M.dark(), [0, 0.2, 0.06]), slab(0.9, 0.5, 0.2, 0.06, M.std(0x262c36), [0, -0.4, 0.6]), s.g); back.rotation.y = Math.PI;
  const sw = group(slab(2.6, 2.9, 0.16, 0.14, M.steel(), [0, 0, 0], [], 0.03), slab(2.2, 1.5, 0.6, 0.1, M.white(), [0, -0.55, 0.12]), rocker, back);
  const L = bulbOf(), lp = group(slab(2.6, 1.7, 0.4, 0.2, M.white(), [0, 0.55, 0]), a.g, L.g); lp.position.set(1.65, -4.1, 0.05);
  const bulb = new T.PointLight(0xffd08a, 0, 40, 1.5); bulb.position.set(1.65, -6, 2.6); S.add(sw, lp, bulb);
  const lid = group(slab(2.9, 3.2, 0.95, 0.3, M.white(), [0, 0, 0], [[0, -0.55, 1.42, 1.27, 0.1]], 0.1)), blank = slab(4.6, 3.6, 0.75, 0.3, M.white(), [0, 0, 0.05], [], 0.1), cap = slab(2.45, 1.35, 0.3, 0.14, M.white(), [1.65, -3.35, 0.65]); S.add(lid, blank, cap);
  // عند إغلاق المفتاح تُطوى الأسلاك وتُغطى العلبة وأطراف اللمبة
  lid.seat = () => { blank.visible = cap.visible = true; w.anim(0.45, k => { cords.forEach(c => { c.body.scale.z = 1 - 0.7 * k; }); blank.position.z = 0.05 + 3 * (1 - k); cap.position.z = 0.65 + 3 * (1 - k); }); };
  let on = false; const lit = k => { L.lit(k); bulb.intensity = k ? 90 : 0; }, press = k => { on = k; rocker.rotation.x = k ? 0.13 : -0.13; };
  const all = [...s.screws, ...a.screws], at = [[back, s, 0, 'S1', 'طرف المفتاح COM'], [back, s, 1, 'S2', 'طرف المفتاح L1'], [lp, a, 0, 'A', 'طرف اللمبة L'], [lp, a, 1, 'B', 'طرف اللمبة N']];
  g.home = [0, -2.7, 7, 11]; g.hint = 'ترى ظهر المفتاح. ';
  g.reset = () => { all.forEach(x => x.turn(0)); lid.visible = blank.visible = cap.visible = false; cords.forEach(c => { c.body.scale.z = 1; }); sw.position.set(-1.65, -4.1, 0.85); sw.rotation.y = Math.PI; lit(false); press(false); cords.forEach(c => { c.show(true); c.tip.copy(c.home); c.at = ''; c.draw(); }); };
  const nets = x => [...Object.entries(x).map(([t, c]) => [t, c === 'L' ? 'P' : c === 'N' ? 'Q' : c]), ['K1', 'K2']];
  const bad = (v, net) => {
    g.say('لو شغّلت القاطع على هذا التوصيل…'); const state = lamp(net), swAt = v3(-1.65, -3.2, 2), flip = k => { press(k); g.say(k ? 'نضغط المفتاح…' : 'نطفئ المفتاح…'); g.sound('rocker'); lit(state[k ? 'closed' : 'open'].lit); };
    w.dimTo(0.6); lit(state.open.lit);
    if (v.kind === 'latent') w.wait(1.2, () => { g.say('نضغط المفتاح…'); press(true); g.sound('bang'); g.flash(); w.spark(swAt, 'bang'); w.lights(0); w.wait(0.5, () => g.sound('breaker')); g.fail(v, 2); });
    else { w.wait(0.9, () => flip(true)); w.wait(1.8, () => flip(false)); w.wait(2.6, () => { g.sound('warn'); if (!state.open.lit) { const q = lp.localToWorld(v3(0, 0.9, 0.8)); w.spark(q, 'arc', q.clone().add(v3(0, -1.6, 0.3))); g.sound('zap'); } g.fail(v, 2); }); }
  };
  const wire = wiring(g, w, cords, at.map(([o, k, i, id, label]) => ({ id, label, at: () => { o.updateWorldMatrix(true, false); return o.localToWorld(k.holes[i].clone()); } })), x => { const net = nets(x), v = lampVerdict(net); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); } else bad(v, net); }), enter = wire.enter;
  wire.enter = () => { lit(false); press(false); enter(); };
  const lidIn = cover(g, w, 'الغطاء', 'اسحب الغطاء إلى المفتاح.', lid, [-0.6, -8, 1.2], [-1.65, -4.1, 0.12], () => [0, -4.6, 7, 9.5]).enter;
  return [...safety(g, w, box, cords), wire,
    tighten(g, w, 'شدّ الأطراف', 'السلك الرخو يسخن ويحترق. شدّ البراغي الأربعة.', all, () => [0, -4, 6.6, 6]),
    { name: 'الغطاء', enter() {
      g.targets([]); g.say('نقلب المفتاح إلى وجهه وندخله في علبته…'); w.view(0, -3.6, 7, 9); const p = sw.position.clone(), q = v3(-1.65, -4.1, seatZ), mine = cords.filter(c => c.at[0] === 'S'); let hid = false;
      w.anim(1.5, k => { sw.position.lerpVectors(p, q, k); sw.position.z += Math.sin(k * Math.PI) * 2; sw.rotation.y = Math.PI * (1 - k); if (k < 0.45) mine.forEach(c => { const [o, b, i] = at.find(z => z[3] === c.at); o.updateWorldMatrix(true, false); c.tip.copy(o.localToWorld(b.holes[i].clone())); c.draw(); }); else if (!hid) { hid = true; mine.forEach(c => c.show(false)); } }, () => { g.sound('snap'); lidIn(); });
    } },
    power(g, w, box, () => { w.view(0, -3.2, 7, 10); w.dimTo(0.72); g.next(); }),
    { name: 'التجربة', enter() { let n = 0; g.say('اضغط المفتاح.'); g.targets([{ id: 'rocker', label: 'المفتاح', big: true, at: () => rocker.getWorldPosition(v3()).add(v3(0, 0, 0.4)), tap() { press(!on); g.sound('rocker'); lit(on); if (++n === 1) { g.say('أضاءت. اضغطه مرة ثانية لتطفئها.'); } else if (n === 2) g.say('يطفئها أيضًا. أضئها مرة أخيرة.'); else if (n === 3) { g.targets([]); w.wait(0.7, () => g.win({ title: 'توصيل صحيح', text: 'الطور إلى المفتاح، ومن المفتاح إلى اللمبة، والمحايد يذهب إلى اللمبة مباشرة. واللمبة المطفأة بلا جهد.' })); } } }]); } },
  ];
}
export const LEVELS = { plug: { holes: [], build: plugGame }, socket: { holes: [[0, 0, 3.5, 3.5, 0.12]], build: socketGame }, switch: { holes: [[0, 0, 3.9, 2.9, 0.12], [-1.65, -4.1, 2.2, 2.4, 0.12]], build: switchGame } };
