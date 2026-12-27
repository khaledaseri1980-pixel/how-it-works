// مراحل الألعاب. g: واجهة اللعبة من pages/games.js.
import { M, T, backbox, cord, group, mark, orb, panel, rod, screw, slab, v3, words } from './scene.js';
import { chainVerdict, pullState, fanVerdict, pullVerdict, bellVerdict, lampRow, parallelVerdict, seriesVerdict, double, doubleVerdict, lamp, lampVerdict, socket, stair, stairVerdict } from './rules.js';

const NAMES = { L: 'السلك البني', N: 'السلك الأزرق', E: 'السلك الأخضر والأصفر', K1: 'السلك البرتقالي', K2: 'السلك البرتقالي', N2: 'السلك الأزرق' };
// لماذا هذا السلك في هذا الطرف. ما لا يُذكر هنا فمكانه خطأ.
const WHY = {
  plug: { 'L>TL': 'البني في L: هو الطور، ومنه تأتي الكهرباء. يمر هنا بالفيوز أولًا، فإن زاد التيار انصهر الفيوز وانقطع الطور عن الجهاز.', 'N>TN': 'الأزرق في N: هو المحايد، ومنه يعود التيار إلى المصدر فتكتمل الدائرة.', 'E>TE': 'الأخضر والأصفر في الأرضي: يتصل بهيكل الجهاز المعدني. إن لمس الطور الهيكل، سحب الأرضي التيار ففصلت الحماية قبل أن يُصعق أحد.' },
  socket: { 'L>TL': 'البني في L: هو الطور القادم من القاطع، ومنه تأخذ الأجهزة الكهرباء. مكانه الثابت يجعل فيوز الجهاز ومفتاحه على الطور.', 'N>TN': 'الأزرق في N: هو المحايد، ومنه يعود التيار من الجهاز إلى اللوحة فتكتمل الدائرة.', 'E>TE': 'الأخضر والأصفر في الأرضي: طريق آمن للتيار المتسرب من هيكل الجهاز، فتفصل الحماية بدل أن يمر التيار بجسمك.' },
  switch: {
    'L>S1': 'البني في COM، أي الطرف المشترك (Common): الطور القادم من القاطع يدخل المفتاح أولًا، ليقطعه المفتاح قبل اللمبة. فتبقى اللمبة المطفأة بلا كهرباء.',
    'K>S2': 'البرتقالي في L1: منه يخرج الطور إلى اللمبة، ولا تصله الكهرباء إلا عند تشغيل المفتاح.',
    'L>S2': 'البني في L1: يعمل أيضًا، فالمفتاح المفرد يقطع في الاتجاهين. لكن المعتاد أن يدخل الطور في COM.', 'K>S1': 'البرتقالي في COM: يعمل أيضًا، لكن المعتاد أن يخرج سلك اللمبة من L1.',
    'N>J': 'المفتاح العادي ليس فيه طرف N، لأنه يقطع الطور فقط. فيُوصل أزرق المصدر بأزرق اللمبة في كونكتور (وصلة أسلاك) داخل العلبة خلف المفتاح، ليعود التيار دون انقطاع.',
    'K>A': 'البرتقالي في L: هو الطور القادم من المفتاح، ويصل إلى نقطة الوسط في قاعدة اللمبة، بعيدًا عن القلاووظ الذي قد تلمسه.',
    'N>B': 'الأزرق في N: بعد أن يمر التيار في اللمبة يعود من هنا، عبر المحايد، إلى المصدر. فتكتمل الدائرة.',
  },
};
const nm = c => c.name || NAMES[c.id];
// الحرف الظاهر على كل طرف، فوق الأسلاك دائمًا
const TAG = { J: 'N', TL: 'L', TE: 'EARTH', TN: 'N', S1: 'COM', S2: 'L1', A: 'L', B: 'N' };
/** مرحلتا الأمان: فصل القاطع ثم فحص الجهد. */
function safety(g, w, box, cords, P, back) {
  let live = true; const c = cords.find(x => x.id === 'L') || cords.find(x => x.id === 'K');   // السلك الحيّ أينما كان ترتيبه
  const shock = () => { g.sound('zap'); g.flash(); w.spark(c.tip, 'arc', c.tip.clone().add(v3(0, -1.6, 0.6))); g.fail({ kind: 'bad', title: 'صعقة!', text: 'لمست السلك والقاطع يعمل. في الواقع قد تكون قاتلة. افصل القاطع وافحص الجهد قبل أي لمس.' }, back); };
  return [
    { name: 'الأمان', enter() {
      live = true; g.reset(); w.lights(1); box.set(true); w.view(...P, 8.8, 15, g.first);
      g.say(`افصل القاطع البرتقالي (${box.feed}) قبل أن تلمس أي سلك.`, ['ابدأ دون فصله', () => { w.view(...g.home); g.say('القاطع ما زال يعمل. جرّب أن تمسك سلكًا.'); g.targets(cords.map(c => ({ id: c.id, label: nm(c), at: () => c.tip, tap: shock, down: shock }))); }]);
      g.targets([{ id: 'breaker', label: 'القاطع', at: () => box.spot, tap() { live = false; g.sound('breaker'); box.set(false); g.targets([]); w.wait(0.7, g.next); } }]);
    } },
    { name: 'فحص الجهد', enter() {
      w.view(...g.home); g.say(`لا تثق بالقاطع وحده. المس ${nm(c)} بفاحص الجهد.`);
      g.targets([{ id: 'L', label: `افحص ${nm(c)}`, at: () => c.tip, tap() { g.targets([]); const p = w.probe; p.visible = true; w.anim(0.5, k => p.position.copy(c.tip).add(v3(1.5 * (1 - k), -0.45 - 2 * (1 - k), 0.35 + 2 * (1 - k))), () => { g.sound('beep'); g.meter('0 V', 'لا يوجد جهد', 1); w.wait(1.3, () => { p.visible = false; g.meter(); g.next(); }); }); } }]);
    } },
  ];
}
const probe = () => { const p = group(rod(0.05, 0.6, M.steel(), [0, 0, 0.1]), rod(0.2, 2.6, M.orange(), [0, 0, 1.7], 'z', 0.2), rod(0.21, 0.5, M.navy(), [0, 0, 1.2]), orb(0.1, M.std(0x2fe06a, { emissive: 0x2fe06a, emissiveIntensity: 1 }), [0, 0.18, 1.9])); p.rotation.set(0.75, 0.5, 0); p.visible = false; return p; };

/** سحب الأسلاك إلى الثقوب. holes: ‏[{id, label, at()}]. عند امتلائها كلها يُستدعى full(at). */
function wiring(g, w, cords, holes, full, { name = 'التوصيل', view = () => g.home, reset = () => g.reset() } = {}) {
  const lesson = g.teach?.[g.lessons = (g.lessons ?? -1) + 1]; let taught = false;
  const dir = v3(0, -1, 0); let picked = null; const zed = Math.max(...holes.map(h => h.at().z)) + 0.4;
  const on = id => cords.find(c => c.at === id), left = () => cords.filter(c => !c.at).length;
  const go = (c, to, d, end) => { const a = c.tip.clone(), b = c.dir.clone(); w.anim(0.28, k => { c.tip.lerpVectors(a, to, k); c.tip.z += Math.sin(k * Math.PI) * 0.35; c.dir.lerpVectors(b, d, k).normalize(); c.draw(); }, end); };
  // مصدر السلك البعيد: c.from إن حُدّد، وإلا أوله. إن بعُد عن أطرافه تتسع الكاميرا لتشمل الاثنين
  const origin = c => c.from ? c.from() : c.body.parent.localToWorld(c.root.clone());
  // يومض السلك المقصود (ومعه كل ما يشاركه اللون والرقم من أوله) ثلاث ثوانٍ، ثم يعود كما كان
  let dim = null;
  const unblink = () => { dim?.(); dim = null; };
  const blink = c => { unblink(); const m = c.body.material; if (!m?.emissive) return; const e = m.emissive.getHex(), i = m.emissiveIntensity, mine = () => { m.emissive.setHex(e); m.emissiveIntensity = i; }; dim = mine;
    w.anim(3, k => { if (dim !== mine) return; const on = Math.sin(k * Math.PI * 9) > 0; m.emissive.setHex(on ? 0xffd21a : e); m.emissiveIntensity = on ? 0.9 : i; }, () => { if (dim === mine) unblink(); }); };
  const wide = (c, ends) => { const a = origin(c), far = ends.map(h => h.at()).filter(b => Math.hypot(b.x - a.x, b.y - a.y) > 14); if (!far.length) return false;
    const P = [a, ...ends.map(h => h.at())], X = P.map(q => q.x), Y = P.map(q => q.y), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
    w.view((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 1.45 + 17, (y1 - y0) * 1.15 + 10); blink(c); g.notes(['من هنا يأتي السلك', () => a, 'src'], ...ends.length === 1 ? [['وإلى هنا يذهب', () => ends[0].at(), 'org']] : []); return true; };
  const back = () => { unblink(); g.notes(); w.view(...view()); };
  const home = c => { c.at = ''; go(c, c.home, c.free); };
  const put = (c, h) => { if (c === picked && c.spread) { c.spread = false; back(); } const o = on(h.id); if (o && o !== c) home(o); c.at = h.id; picked = null; go(c, h.at(), (typeof h.dir === 'function' ? h.dir() : h.dir) || dir, () => { g.sound('connect'); list(c); }); };
  const redo = ['أعد الأسلاك', () => { cords.forEach(home); picked = null; w.wait(0.3, list); }];
  // بعد كل توصيلة: سبب المكان إن صحّ، وإلا فالتجربة تكشفه
  const told = c => g.why[`${c.k || c.id[0]}>${c.at}`] || `وضعت ${nm(c)} في ${holes.find(h => h.id === c.at).label}. أكمل لترى ما يحدث.`;
  /** الشرح قبل التوصيل: القطعة، ثم الألوان، ثم كل سلك (من أين وإلى أين، لماذا هنا، ماذا لو أخطأت)، ثم رحلة التيار كاملة. */
  const teach = () => {
    const R = g.room, W = lesson.wires, first = lesson === g.teach[0], near = () => { R.live([]); w.xray(0); w.view(...view()); g.targets(holes.map(h => ({ id: h.id, label: h.label, cls: 'hole', tag: h.tag || TAG[h.id], at: h.mark || h.at, tap() {} }))); };
    const start = () => { taught = true; g.notes(); near(); cords.forEach(home); g.targets([]); g.say('…'); w.wait(0.35, () => { g.veil(false); list(); }); }, skip = ['ابدأ التوصيل', start], next = f => ['التالي', f], far = way => { g.targets([]); w.xray(1); R.live(way); R.view(); };
    const last = () => { near(); g.say('هكذا يكون شكلها بعد التوصيل. الآن سأعيد الأسلاك إلى مكانها، والدور عليك.', skip); };
    const step = i => {
      if (i === W.length) { const all = [...new Set(W.flatMap(q => q[2] || []))].filter(q => !q.endsWith('-E')); if (all.length) far(all); g.say(`الخلاصة: رحلة التيار\n${lesson.end}`, next(last), skip); return; }
      const [id, to, way, text] = W[i], c = cords.find(q => q.id === id), h = holes.find(q => q.id === to), head = `${i + 1} من ${W.length} · ${nm(c)}`, k = c.k || c.id[0], why = g.why[`${k}>${to}`], what = g.what[to] || g.what[id] || g.what[k];
      const wrong = () => { g.notes(); near(); g.say(`${head}: ماذا لو أخطأت؟\n${what}`, next(() => step(i + 1)), skip); };
      const place = () => { g.notes(); near(); if (!way) wide(c, [h]); g.sound('pick'); c.at = to; go(c, h.at(), (typeof h.dir === 'function' ? h.dir() : h.dir) || dir, () => g.sound('connect')); g.say(way ? `${head}: لماذا هنا؟\n${why}` : `${head}\n${text} ${why}`, next(wrong), skip); };
      if (!way) { place(); return; } far(way); g.say(`${head}: من أين جاء وإلى أين يذهب؟\n${text}`, next(place), skip);
    };
    const tints = [...new Set(cords.map(c => g.tint[c.k || c.id[0]]).filter(Boolean))], colours = () => g.say(`ألوان الأسلاك في هذه المرحلة\n${tints.join('\n')}\nتختلف الألوان بين البلدان والبيوت القديمة، فلا تثق باللون وحده: افحص أولًا.`, next(() => step(0)), skip);
    g.veil(true); near(); g.say(lesson.about, next(first && tints.length ? colours : () => step(0)), skip);
  };
  const list = last => {
    if (last && !left()) { g.targets([]); g.say(told(last), ['تابع', () => { g.say('…'); full(Object.fromEntries(cords.map(x => [x.at, x.id]))); }], redo); return; }
    g.say(last ? `${told(last)} (بقي ${left()})` : picked ? `أمسكت ${nm(picked)}. اختر له طرفًا.` : `${g.hint || ''}اسحب كل سلك إلى طرفه. بقي ${left()}.`, lesson && !picked && left() === cords.length ? ['اشرح لي أولًا', teach] : redo);
    g.targets([
      ...holes.map(h => ({ id: h.id, label: h.label, cls: 'hole', tag: h.tag || TAG[h.id], at: h.mark || h.at, tap() { if (picked) put(picked, h); else g.say('اختر سلكًا أولًا، ثم الطرف.', lesson && left() === cords.length ? ['اشرح لي أولًا', teach] : redo); } })),
      ...cords.filter(c => !c.at || !left()).map(c => ({ id: c.id, label: nm(c), tag: c.tag, on: c === picked, at: () => c.tip.clone().addScaledVector(c.dir, 0.3), tap() { picked = picked === c ? null : c; g.sound('pick'); if (picked && wide(c, holes)) { c.spread = true; w.wait(3, () => { if (c.spread && picked === c) { c.spread = false; back(); } }); } else if (c.spread || cords.some(q => q.spread)) back(); cords.forEach(q => { q.spread = q === picked && !!q.spread; }); list(); },
        drag(p) { c.tip.lerp(p, 0.75); c.dir.lerp(c.free, 0.3).normalize(); c.draw(); }, z: zed,
        // يُقبل الإفلات على الطرف نفسه أو على رقمه الظاهر، بالقياس على الشاشة
        drop() { const px = p => { const [a, b] = w.screen(p), [x, y] = w.screen(c.tip); return Math.hypot(a - x, b - y); }, [d, h] = holes.map(q => [Math.min(px(q.at()), q.mark ? px(q.mark()) : 1e9), q]).sort((a, b) => a[0] - b[0])[0]; if (d < 40 || h.at().setZ(0).distanceTo(c.tip.clone().setZ(0)) < 0.85) put(c, h); else home(c); } })),
    ]);
  };
  return { name, enter() { unblink(); w.lights(1); reset(); cords.forEach(c => { c.show(true); c.at = ''; c.tip.copy(c.home); c.dir.copy(c.free); c.draw(); }); picked = null; w.view(...view()); g.veil(false); if (lesson && !taught) teach(); else list(); } };
}
/** قلب القطعة وإدخالها في علبتها والأسلاك موصولة بها: تُسحب للأمام وتُقلب، ثم تُدفع فتنطوي الأسلاك خلفها.
 *  ends: ‏[[سلك، موضع طرفه()]]، spin(k): الدوران من 0 إلى 1، side: وصلة تُدفع إلى قاع العلبة أولًا. */
function tuck(w, o, to, ends, spin, end, side) {
  const from = o.position.clone(), front = to.clone().add(v3(0, -0.9, 2.7)), soft = k => k * k * (3 - 2 * k), a = side?.g.position.clone(), deep = a?.clone().setZ(-1.5);
  w.anim(2.6, k => {
    const p = soft(Math.min(1, k / 0.6)), q = soft(Math.max(0, (k - 0.6) / 0.4)); o.position.lerpVectors(from, front, p).lerp(to, q); spin(p); o.updateMatrixWorld(true);
    if (side) { side.g.position.lerpVectors(a, deep, Math.min(1, k * 2)); side.g.updateMatrixWorld(true); }
    ends.forEach(([c, at, dir]) => { c.tip.copy(at()); if (dir) c.dir.copy(dir()); c.slack = 1 - 0.88 * q; c.draw(1); });
  }, end);
}
/** شد مجموعة براغٍ واحدًا بعد آخر. */
const tighten = (g, w, name, text, screws, view, done = () => g.next()) => ({ name, enter() {
  screws.forEach(s => { s.turn(0); s.visible = true; }); w.view(...view()); let n = 0;
  const list = () => { g.say(`${text} (${n} من ${screws.length})`); g.targets(screws.filter(s => s.k < 1).map((s, i) => ({ id: `s${i}`, label: 'شدّ البرغي', cls: 'scr', at: () => s.getWorldPosition(v3()).add(v3(0, 0, 0.1)), tap() { g.targets([]); w.drive(s, () => g.sound('turn'), () => { g.sound('tight'); n++; if (n === screws.length) w.wait(0.3, done); else list(); }); } }))); };
  list();
} });
/** سحب الغطاء إلى مكانه. */
const cover = (g, w, name, text, o, from, to, view, done = () => g.next()) => ({ name, enter() {
  o.visible = true; const a = v3(...from), b = v3(...to); if (innerWidth > innerHeight && a.y < b.y) { a.x = b.x + (b.y - a.y) * 1.3; a.y = b.y + (a.y - b.y) * 0.15; } o.position.copy(a); o.rotation.z = 0.28; w.view(...view());
  const snap = () => { g.targets([]); const p = o.position.clone(), r = o.rotation.z; o.seat?.(); w.anim(0.3, k => { o.position.lerpVectors(p, b, k); o.position.z += Math.sin(k * Math.PI) * 0.5; o.rotation.z = r * (1 - k); }, () => { g.sound('snap'); w.wait(0.5, done); }); };
  g.say(text); g.targets([{ id: 'cover', label: 'الغطاء', big: true, at: () => o.position.clone(), tap: snap, z: b.z > 2 ? b.z + 1 : 1.6, drag(p) { o.position.lerp(p, 0.6); o.rotation.z = 0.28 * Math.min(1, o.position.distanceTo(b) / 4); }, drop() { if (o.position.clone().setZ(0).distanceTo(b.clone().setZ(0)) < 1.5) snap(); else { const p = o.position.clone(); w.anim(0.3, k => { o.position.lerpVectors(p, a, k); o.rotation.z = 0.28; }); } } }]);
} });
const power = (g, w, box, end, P) => ({ name: 'التشغيل', enter() { w.view(...P, 8.8, 15); g.say(`كل شيء مغلق. شغّل القاطع البرتقالي (${box.feed}).`); g.targets([{ id: 'breaker', label: 'القاطع', at: () => box.spot, tap() { g.targets([]); g.sound('breaker'); box.set(true); w.wait(0.7, end); } }]); } });
/** كتلة أطراف: أسماؤها ومواضعها، والثقوب من فوق. */
function block(names, step, y, z, skin = M.navy(), down = false) {
  const g = group(), holes = [], screws = [], v = down ? -1 : 1;
  names.forEach((n, i) => { const x = (i - (names.length - 1) / 2) * step, s = screw([x, y + 0.12 * v, z + 0.56], 0.24); g.add(slab(step - 0.05, 1.1, 0.55, 0.08, skin, [x, y, z]), rod(0.2, 0.03, M.brass(), [x, y + 0.55 * v, z + 0.27], 'y'), rod(0.14, 0.05, M.dark(), [x, y + 0.55 * v, z + 0.27], 'y'), rod(0.29, 0.03, M.dark(), [x, y + 0.12 * v, z + 0.55]), s, mark(n, 0.42, [x, y - 0.33 * v, z + 0.565])); screws.push(s); holes.push(v3(x, y + 0.57 * v, z + 0.27)); });
  return { g, holes, screws, dirs: down ? names.map(() => v3(0, 1, 0)) : null };
}

/** آلية المفتاح من الخلف: وحدة سوداء، COM أعلاها والمخارج أسفلها، والأسلاك تدخل فتحات في وجهها.
 *  mods: مراكز الوحدات، t: ‏[[حرفه، موضعه، أعلى؟، جهة قدوم سلكه]]، link: وصلة جاهزة بين COM الوحدتين. */
const GEAR = {
  dim: { mods: [0], w: 2, t: [['L', 0, 1], ['LOAD', -0.5, 0, -1], ['L1', 0.5, 0, 1]] },
  one: { mods: [0], w: 1.5, t: [['COM', 0, 1], ['L1', 0, 0, -1]] }, push: { mods: [0], w: 1.5, t: [['1', 0, 1], ['2', 0, 0, -1]] },
  end: { mods: [0], w: 1.6, t: [['COM', 0, 1], ['L1', -0.42, 0, -1], ['L2', 0.42, 0, 1]] }, mid: { mods: [0], w: 1.8, t: [['1', -0.45, 1], ['2', 0.45, 1], ['3', -0.45, 0, -1], ['4', 0.45, 0, 1]] },
  double: { mods: [-0.6, 0.6], w: 1.1, link: 1, t: [['COM', 0.6, 1], ['L1', 0.6, 0, 1], ['L1', -0.6, 0, -1]] },
};
function gear(kind) {
  const { mods, w, t, link } = GEAR[kind], g = group(), holes = [], screws = [], dirs = [], skin = M.dark(), F = 0.93;
  for (const x of mods) g.add(slab(w, 2, 0.87, 0.07, skin, [x, 0.27, 0.06], [], 0.03), slab(Math.min(w + 0.4, mods.length > 1 ? 1.16 : 2.2), 0.62, 0.52, 0.06, skin, [x, -1.0, 0.06], [], 0.03), ...[-1, 1].flatMap(q => [0.72, -0.1].map(y => slab(0.1, 0.24, 0.02, 0.03, M.std(0x0b0d11), [x + q * (w / 2 - 0.1), y, F], [], 0.004))));
  const term = (n, x, up) => { const y = up ? 0.96 : -0.46, q = screw(up ? [x, 0.47, F + 0.02] : [x, -1.02, 0.62], 0.2); g.add(rod(0.23, 0.03, M.brass(), [x, y, F]), rod(0.17, 0.04, std0(), [x, y, F + 0.005]), q, mark(n, n.length > 2 ? 0.46 : 0.36, [x, up ? 0.13 : -0.13, F + 0.03])); return [q, v3(x, y, F + 0.04)]; };
  t.forEach(([n, x, up, side]) => { const [q, h] = term(n, x, up); screws.push(q); holes.push(h); dirs.push((up ? v3(0, -0.45, -1) : v3(-0.62 * side, -0.1, -1)).normalize()); });
  if (link) { term('COM', -0.6, 1); const c = new T.CubicBezierCurve3(v3(-0.6, 0.93, F - 0.1), v3(-0.5, 0.8, F + 0.75), v3(0.42, 0.8, F + 0.75), v3(0.52, 0.93, F - 0.1)), o = new T.Mesh(new T.TubeGeometry(c, 30, 0.1, 12), M.std(0x7a4326)); o.castShadow = true; g.add(o); }
  return { g, holes, screws, dirs };
}
const YEL = 0xffd23f, BLU = 0x8fe3ff, GRN = 0x7dffa8;
const std0 = () => M.std(0x07080a);
/** طرف: موضعه واتجاه دخول السلك فيه الآن، ولو كانت القطعة تدور. */
const spot = (b, i) => { b.g.updateWorldMatrix(true, false); return b.g.localToWorld(b.holes[i].clone()); }, aim = (b, i) => { b.g.updateWorldMatrix(true, false); return b.dirs ? b.dirs[i].clone().transformDirection(b.g.matrixWorld) : v3(0, -1, 0); };
/** وصلة المحايد داخل العلبة خلف المفتاح: يدخلها أزرق المصدر، وفيها أزرق جاهز يذهب إلى الحمل. */
function joint2(S, x, y) {
  const j = block(['N', 'N'], 0.8, 0.75, 0.1, M.std(0x8a929c)), tail = cord(S, { root: [x + 0.72, y + 0.62, -1.6], home: [x + 0.9, y, -0.5], hue: 'N', lead: [0.2, 0.3, 1], free: [0, -1, 0] }), at = v3(x + 0.6, y - 1.05, -0.72); j.g.scale.setScalar(0.72); j.g.add(slab(1.55, 0.44, 0.12, 0.08, M.white(), [0, -0.04, 0.45], [], 0.02), words('كونكتور', 1.5, [0, -0.05, 0.6], '#1d3a63')); S.add(j.g); j.live = j.screws.slice(0, 1); j.end = [tail, () => spot(j, 1), () => v3(0, -1, 0)];
  j.home = () => { j.g.position.copy(at); j.g.visible = true; tail.show(true); tail.tip.copy(j.end[1]()); tail.dir.set(0, -1, 0); tail.draw(); }; return j;
}

const bulbOf = () => {
  const glass = new T.MeshPhysicalMaterial({ color: 0xfff6e0, roughness: 0.12, transparent: true, opacity: 0.55, emissive: 0xffc85a, emissiveIntensity: 0 }), fil = M.std(0xc98a3a, { emissive: 0xffa21f, emissiveIntensity: 0 }), ball = orb(0.92, glass, [0, -2, 0.7]); ball.castShadow = false;
  return { g: group(rod(0.55, 0.7, M.navy(), [0, -0.55, 0.7], 'y'), rod(0.42, 0.4, M.brass(), [0, -1, 0.7], 'y'), ball, rod(0.03, 0.7, fil, [-0.14, -1.6, 0.7], 'y'), rod(0.03, 0.7, fil, [0.14, -1.6, 0.7], 'y'), rod(0.03, 0.3, fil, [0, -1.95, 0.7], 'x')), lit(k) { glass.emissiveIntensity = 1.5 * k; fil.emissiveIntensity = 4 * k; } };
};

/* ================= الغرفة ================= */
const P0 = [-48, 0], CY = 17, FY = -14, LX = 12, LZ = 5, SOCK = [9, -6], ROOM = [4, 1.6, 27, 32];
const HUES = { L: 0x7a4326, N: 0x1f5fd6, K: 0xe8761a, E: 0x1f9a45, B: 0x23262c, G: 0x9aa1a8, V: 0x8450c0, R: 0xc62f2b }, Y = v3(0, 1, 0);
/** غرفة واحدة لكل المراحل: باب بجانبه المفتاح، ولمبة في السقف، ومقبس، ومصباح أرضي. الأسلاك داخل الجدار والسقف وتظهر حين يشفّان.
 *  o: النقطة من الغرفة التي تقع في وسط المشهد، k: التكبير، has: ما رُكّب سابقًا. */
function room(w, o, k, has = {}) {
  const R = group(), add = (...x) => R.add(...x); R.scale.setScalar(k); R.position.set(-o[0] * k, -o[1] * k, 0); w.S.add(R);
  const flat = (a, b, mt, pos, rx) => { const m = new T.Mesh(new T.PlaneGeometry(a, b), mt); m.position.set(...pos); m.rotation.x = rx; m.receiveShadow = true; return m; }, wood = M.std(0x9a7350, { roughness: 0.6 }), roof = M.std(0xefece4, { roughness: 0.95, emissive: 0xefece4, emissiveIntensity: 0.35 }); w.glassy.push(roof);
  add(flat(160, 60, roof, [0, CY, 30], Math.PI / 2), flat(160, 60, M.std(0x8d8478, { emissive: 0x8d8478, emissiveIntensity: 0.4 }), [0, CY + 2.6, 27], Math.PI / 2), flat(160, 60, M.std(0xb08d68, { roughness: 0.7 }), [0, FY, 30], -Math.PI / 2), flat(160, 60, M.std(0xa8927b, { roughness: 1 }), [0, 0, -2.8], 0), slab(160, 1.4, 0.3, 0.05, M.white(), [0, FY + 0.7, 0]));
  const door = (x, t = 1) => add(slab(14.6 * t, 26, 0.5, 0.1, M.white(), [x, FY + 13, 0]), slab(14.6 * t - 2, 25, 0.35, 0.05, wood, [x, FY + 12.5, 0.3], [[0, 6, 14.6 * t - 6, 9.5, 0.2], [0, -6.4, 14.6 * t - 6, 9.5, 0.2]], 0.12), slab(14.6 * t - 5.9, 9.6, 0.26, 0.2, wood, [x, FY + 18.5, 0.3]), slab(14.6 * t - 5.9, 9.6, 0.26, 0.2, wood, [x, FY + 6.1, 0.3]), slab(0.9, 2.6, 0.12, 0.3, M.steel(), [x + 7.3 * t - 1.9, -1.6, 0.65]), rod(0.16, 0.8, M.steel(), [x + 7.3 * t - 1.9, -1.1, 1]), rod(0.17, 2, M.steel(), [x + 7.3 * t - 2.7, -1.1, 1.35], 'x'));
  const plan = has.plan; if (!plan) door(-10.6);
  // السيب: ممر بلون آخر وبساط وباب، يفصله جدار عن الغرفة. فيه الطبلون
  const hall = M.std(0xb9c6c2, { roughness: 0.95 }), cut = M.std(0xf4f2ec, { roughness: 0.9 }); w.glassy.push(hall);
  add(flat(44, CY - FY, hall, [-42.6, (CY + FY) / 2, 0.02], 0), slab(1.2, CY - FY, 13, 0.02, cut, [-20, (CY + FY) / 2, 0.03]), slab(1.2, CY - FY, 13, 0.02, cut, [-65, (CY + FY) / 2, 0.03]), flat(42, 7, M.std(0x7a2f35, { roughness: 1 }), [-42.6, FY + 0.03, 6.5], -Math.PI / 2), flat(42, 5.8, M.std(0xa8574f, { roughness: 1 }), [-42.6, FY + 0.05, 6.5], -Math.PI / 2)); if (!plan?.wide) door(-30.5, 0.9);
  // مصباح أرضي يعمل بالفيش
  const shade = M.std(0xf1e3c4, { side: T.DoubleSide, roughness: 0.9, emissive: 0xffc36a, emissiveIntensity: 0 }), glow = new T.PointLight(0xffc98a, 0, 60 * k, 1.4), F = [15.2, 3.2]; glow.position.set(F[0], FY + 11.5, F[1] + 2.5);
  if (!plan) add(rod(1.7, 0.4, M.dark(), [F[0], FY + 0.2, F[1]], 'y'), rod(0.14, 11, M.brass(), [F[0], FY + 5.5, F[1]], 'y'), (() => { const m = new T.Mesh(new T.CylinderGeometry(1.4, 2.4, 3, 32, 1, true), shade); m.position.set(F[0], FY + 11.6, F[1]); m.castShadow = true; return m; })(), glow);
  // الأسلاك داخل الجدار
  const run = (r, mt, pts) => pts.forEach((q, i) => { const b = v3(...q); add(orb(r, mt, q)); if (!i) return; const a = v3(...pts[i - 1]), d = b.clone().sub(a), c = rod(r, d.length(), mt, a.clone().add(b).multiplyScalar(0.5).toArray(), 'y', r, 12); c.quaternion.setFromUnitVectors(Y, d.normalize()); add(c); });
  const from = (dx, x, y, z = -0.8, end = 1.25) => [[P0[0] + dx, 0, z], [P0[0] + dx, y, z], [x, y, z], [x, end, z]], to = (x, y, d, z = -0.8) => [[x, 1.25, z], [x, y, z], [LX + d, y, z], [LX + d, y, LZ], [LX + d, CY + 0.1, LZ]], pipe = () => M.std(0xd8d8d4, { roughness: 0.8 }), sy = SOCK[1] + 1.1;
  // تغذية الطبلون من العداد
  [['L', -2.6], ['N', -2]].forEach(([h, d]) => run(0.28, M.std(HUES[h]), [[P0[0] + d, 0, -0.8], [P0[0] + d, FY - 1, -0.8]]));
  // ما رُكّب في المراحل السابقة
  const bulbAt = (x, z = LZ) => { const L = bulbOf(), t = group(rod(1.4, 1.5, M.white(), [0, 0.75, 0.4], 'y', 1.25), L.g), light = new T.PointLight(0xffd08a, 0, 90 * k, 1.4); L.g.scale.setScalar(1.6); L.g.position.set(0, 0.15, -0.72); t.position.set(x, CY - 1.52, z); light.position.set(x, 12.5, z + 3); add(t, light); return n => { L.lit(n); light.intensity = n ? 420 * k * n * n : 0; }; };
  let lamp = () => {};
  // نقاط التيار: الأصفر طور ذاهب، والأزرق الفاتح محايد راجع
  // rest: الأرضي، نقاطه ثابتة لأنه لا يحمل تيارًا، ولا يظهر إلا بطلبه صراحةً (name-E)
  const flows = [], stream = (name, color, pts, back, rest) => { const way = pts.map(q => v3(...q)); if (back) way.reverse(); const len = way.map((q, i) => i ? q.distanceTo(way[i - 1]) : 0), sum = len.reduce((x, y) => x + y), m = new T.MeshBasicMaterial({ color, toneMapped: false }), dots = Array.from({ length: Math.round(sum / 2) }, () => { const d = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), m); d.visible = false; add(d); return d; }); flows.push({ name, sub: `${name}-${rest ? 'E' : back ? 'N' : 'L'}`, rest, way, len, sum, dots, on: false }); };
  if (plan) lamp = plan.build({ add, run, from, stream, flat, door, bulbAt, glassy: m => { w.glassy.push(m); return m; } }) || lamp;
  else {
    run(0.55, pipe(), from(-0.55, -0.6, 14.6, -1.75)); run(0.55, pipe(), to(0.6, CY + 1.5, 0, -1.75).slice(0, 3)); run(0.7, pipe(), from(1.6, SOCK[0], 12.4, -2.1, sy));
    run(0.2, M.std(HUES.L), from(-0.8, -0.85, 14.85)); run(0.2, M.std(HUES.N), from(-0.3, -0.35, 14.35)); run(0.2, M.std(HUES.K), to(0.35, CY + 1.2, -0.3)); run(0.2, M.std(HUES.N), to(0.85, CY + 0.7, 0.3));
    ['L', 'N', 'E'].forEach((h, i) => run(0.2, M.std(HUES[h]), from(1.15 + i * 0.45, SOCK[0] - 0.45 + i * 0.45, 12.85 - i * 0.45, -1.3, sy)));
    if (has.lamp) { lamp = bulbAt(LX); add(slab(2.9, 3.2, 0.95, 0.3, M.white(), [0, 0, 0], [], 0.1), slab(1.35, 1.2, 0.2, 0.1, M.white(), [0, -0.55, 0.92]), slab(0.5, 0.08, 0.02, 0.03, M.orange(), [0, -0.2, 1.12], [], 0.005)); } else add(slab(3.5, 3.5, 0.5, 0.26, M.white(), [...SOCK, 0], [], 0.1));
    stream('lamp', 0xffd23f, [...from(-0.8, -0.85, 14.85, -0.4), [-0.85, -0.3, 1.2], [0.35, -0.3, 1.2], ...to(0.35, CY + 1.2, -0.3, -0.4), [LX - 0.3, 13.5, LZ + 1.6]]);
    stream('lamp', 0x8fe3ff, [...from(-0.3, -0.35, 14.35, -0.4), [0.85, 1.25, -0.4], ...to(0.85, CY + 0.7, 0.3, -0.4), [LX + 0.3, 13.5, LZ + 1.6]], true);
    stream('socket', 0xffd23f, from(1.15, SOCK[0] - 0.45, 12.85, -0.9, sy)); stream('socket', 0x8fe3ff, from(1.6, SOCK[0], 12.4, -0.9, sy), true); stream('socket', GRN, from(2.05, SOCK[0] + 0.45, 11.95, -0.9, sy), false, true);
  }
  w.tick = t => flows.forEach(f => f.dots.forEach((d, i) => { d.visible = f.on; if (!f.on) return; let q = ((i / f.dots.length + (w.still || f.rest ? 0 : t * 5 / f.sum)) % 1) * f.sum, n = 1; while (n < f.way.length - 1 && q > f.len[n]) q -= f.len[n++]; d.position.lerpVectors(f.way[n - 1], f.way[n], Math.min(1, q / f.len[n])); }));
  const at = (x, y, z = 0) => v3((x - o[0]) * k, (y - o[1]) * k, z * k), frame = ([x, y, a, b]) => [(x - o[0]) * k, (y - o[1]) * k, a * k, b * k], P = frame([...P0, 1, 1]).slice(0, 2), box = panel(...P, has.feed || 0); w.S.add(box);
  return { at, frame, P, box, lamp, view: (...n) => w.view(...frame(plan?.frame || ROOM), ...n), glow(n) { shade.emissiveIntensity = n ? 1.1 : 0; glow.intensity = n ? 160 * k : 0; }, flow(name, n) { flows.forEach(f => { f.on = n && !f.rest && f.name === name; }); }, live(names) { flows.forEach(f => { f.on = names.includes(f.sub) || (!f.rest && names.includes(f.name)); }); }, foot: at(F[0], FY + 0.3, F[1]) };
}

/* ================= الفيش ================= */
/** الفيش من الداخل: أطرافه وفيوزه ومشبكه وغطاؤه، وأسلاكه الثلاثة. */
function plugKit(w) {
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
  const cords = [['E', [0, -1.9, 0.98], [-1.7, 3.1, 1.5], [-0.5, 1, 0.1]], ['L', [0.21, -1.9, 0.62], [2.6, 3, 1.5], [0.35, 1, 0.1]], ['N', [-0.21, -1.9, 0.62], [1.9, -3.4, 1.5], [0.25, -1, 0.1]]].map(([id, root, home, free], i) => Object.assign(cord(all, { root, home, hue: id, lead: [[-0.11, 1, -0.26], [0.11, 1, 0.04], [-0.98, 1, 0.35]][i], arch: [[-0.16, 0.62], [0.17, 0.37], [0.32, 0.59]][i], free }), { id }));
  const spot = id => { const [x, y] = T0[id], h = id === 'L' ? 0.31 : 0.39; return v3(x, y, 0.72).addScaledVector(into[id], -h - 0.03); };
  const clear = () => { all.position.set(0, 0, 0); all.scale.setScalar(1); screws.concat(grip, seal).forEach(s => s.turn(0)); fuse.visible = lid.visible = seal.visible = clampBar.visible = false; grip.forEach(s => { s.visible = false; }); cords.forEach(c => { c.show(true); c.at = ''; c.tip.copy(c.home); c.dir.copy(c.free); c.draw(); }); };
  const holes = [['TE', 'E', 'طرف الأرضي، فوق'], ['TN', 'N', 'الطرف N، يسار'], ['TL', 'L', 'الطرف L عند الفيوز، يمين']].map(([id, t, label]) => ({ id, label, dir: into[t], at: () => spot(t) }));
  return { all, T0, screws, fuse, clampBar, grip, seal, lid, cords, holes, clear };
}
function plugGame(g, w) {
  const O = [4.4, SOCK[1]], R = g.room = room(w, O, 1.6, { lamp: true }), { all, T0, screws, fuse, clampBar, grip, seal, lid, cords, holes, clear } = plugKit(w);
  // المقبس الذي رُكّب في المرحلة السابقة، وسلك المصباح الأرضي
  const X = (SOCK[0] - O[0]) * 1.6, Q = 0.68, slots = [[0, 0.32, 0.4, 0.6], [-0.62, -0.42, 0.6, 0.35], [0.62, -0.42, 0.6, 0.35]], wallSocket = group(slab(6.4, 6.4, 0.6, 0.45, M.white(), [0, 0, 0], slots.map(([x, y, a, b]) => [x * 1.6, y * 1.6, a, b, 0.04]), 0.14), ...slots.map(([x, y, a, b]) => slab(a, b, 0.02, 0.01, M.dark(), [x * 1.6, y * 1.6, 0.2], [], 0.005))); wallSocket.scale.setScalar(0.875); wallSocket.position.x = X;
  const lead = new T.Mesh(new T.BufferGeometry(), M.white()); lead.castShadow = true; lead.frustumCulled = false; w.S.add(wallSocket, lead);
  const trail = () => { const a = v3(0, -7.1, 0.72).multiplyScalar(Q).add(all.position), f = R.foot; lead.geometry.dispose(); lead.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([a.clone().add(v3(0, 0.6, 0)), a, v3(a.x + 0.4, f.y + 1.2, a.z + 0.8), v3(a.x + 3, f.y, a.z + 2.4), v3((a.x + f.x) / 2 + 2, f.y, f.z + 1), f]), 60, 0.46 * Q, 10); };
  g.home = [0, 0, 7, 8.6]; g.hint = 'الفيش من الداخل. '; g.why = WHY.plug;
  const lit = k => R.glow(k);
  g.reset = () => { clear(); lead.visible = false; R.lamp(false); lit(false); };
  const bad = v => { g.say('لو أدخلت الفيش في المقبس الآن…'); w.wait(0.9, () => {
    const E = v3(...T0.E, 1.3);
    if (v.kind === 'shock') { g.sound('zap'); g.flash(); w.dimTo(0.75); w.spark(E, 'arc', v3(-0.6, -1.8, 1.4)); }
    else if (v.kind === 'trip') { g.sound('bang'); g.flash(); w.spark(E, 'bang'); w.lights(0); w.wait(0.5, () => g.sound('breaker')); }
    else { g.sound('warn'); w.dimTo(0.35); w.spark(v3(...T0.N, 1.3)); }
    g.fail(v, 1);
  }); };
  const near = () => [0, 0, 5.8, 6.4], bar = tighten(g, w, 'مشبك السلك', 'المشبك يمسك السلك من غلافه حتى لا ينخلع عند الشد. شدّ برغييه.', grip, () => [0, -0.9, 5.4, 6]), barIn = bar.enter; bar.enter = () => { clampBar.visible = true; barIn(); };
  const last = tighten(g, w, 'برغي الغطاء', 'أغلق الفيش بالبرغي الأوسط.', [seal], near);
  return [
    { name: 'الغرفة', enter() { w.lights(1); g.reset(); all.visible = false; R.lamp(true); R.view(g.first); g.notes(['المقبس جاهز', () => R.at(SOCK[0], SOCK[1] - 3.2)], ['مصباح بلا فيش', () => R.at(13.6, 2.6, 3), 'org']); g.say('اللمبة والمقبس جاهزان. بقي هذا المصباح: سنركّب فيش سلكه، ثم ندخله في المقبس. والعمل آمن لأن السلك غير موصول.', ['ابدأ', () => { all.visible = true; g.next(); }]); } },
    wiring(g, w, cords, holes, x => { const v = socket({ L: x.TL, E: x.TE, N: x.TN }); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); } else bad(v); }),
    tighten(g, w, 'شدّ الأطراف', 'السلك الرخو يسخن ويحترق. شدّ البراغي الثلاثة.', screws, near),
    cover(g, w, 'الفيوز', 'الفيوز على الطور ويحمي سلك الجهاز. اسحبه إلى حامليه.', fuse, [2.6, 3.9, 1.6], [1.6, 0.15, 0.85], () => [0, 0.9, 6.6, 8]),
    bar,
    cover(g, w, 'الغطاء', 'اسحب الغطاء إلى مكانه.', lid, [0.3, -6, 2.4], [0, 0, 1.2], () => [0, -1.9, 7, 11]),
    { ...last, enter() { seal.visible = true; last.enter(); } },
    { name: 'التجربة', enter() {
      const from = v3(X - 1.5, -5.4, 4), to = v3(X, 0, 0.55), put = () => { g.targets([]); g.say('…'); const p = all.position.clone(); w.anim(0.7, k => { all.position.lerpVectors(p, to, k); trail(); }, () => { g.sound('snap'); w.wait(0.25, () => { lit(true); g.say('وصل الطور من المقبس عبر الفيوز إلى المصباح، وعاد التيار بالمحايد.'); R.view(false, 1.6); w.xray(1); R.flow('socket', true); w.wait(3.6, () => { w.xray(0); R.flow('socket', false); g.win({ title: 'اكتملت الغرفة', text: 'اللمبة والمقبس والفيش تعمل. في الفيش: الأرضي فوق، والمحايد يسار، والطور يمين عند الفيوز، والأرجل بعيدة عنك. اقرأ الحروف دائمًا، فقد يختلف الترتيب.' }); }); }); }); };
      all.scale.setScalar(Q); lead.visible = true;
      all.position.copy(from); trail(); w.view(X, -1.5, 8.6, 13); w.dimTo(0.4); R.lamp(true); g.say('اسحب الفيش إلى المقبس.'); g.targets([{ id: 'plug', label: 'الفيش', big: true, at: () => all.position.clone().add(v3(0, 0, 1.6)), z: 3.4, tap: put, drag(q) { all.position.lerp(q, 0.6); trail(); }, drop() { if (Math.hypot(all.position.x - X, all.position.y) < 2) put(); else { const q = all.position.clone(); w.anim(0.3, k => { all.position.lerpVectors(q, from, k); trail(); }); } } }]);
    } },
  ];
}

/* ================= المقبس ================= */
function outlet(two) {
  const H = two ? [-1.95, 1.95] : [0], X = two ? 1.8 : 0;
  // المقبس من النوع G. من الأمام: الأرضي فوق، والمحايد يسار، والطور يمين. ومن الخلف حيث تدخل الأسلاك: L يسار وN يمين.
  const b = block(['L', 'EARTH', 'N'], 0.98, 0.95, 0.55), slots = [[0, 0.32, 0.26, 0.5], [-0.62, -0.42, 0.5, 0.24], [0.62, -0.42, 0.5, 0.24]].flatMap(([x, y, a, c]) => H.map(h => [x + h, y, a, c])), fix = [-1, 1].map(q => screw([q * (1.98 + X), 0, 0.13], 0.22, 0.3));
  const bar = (x, y, a, d, z = 0.6) => slab(a, d, 0.07, 0.02, M.brass(), [x, y, z], [], 0.012), cup = (x, y, a, d) => group(slab(a + 0.2, d + 0.2, 0.42, 0.05, M.brass(), [x, y, 0.56], [[0, 0, a, d, 0.02]], 0.02), slab(a, d, 0.03, 0.01, M.dark(), [x, y, 0.58], [], 0.005));
  const metal = two ? [...H.flatMap(h => [cup(h, -0.38, 0.26, 0.42), cup(h - 0.8, -1.12, 0.42, 0.24), cup(h + 0.8, -1.12, 0.42, 0.24)]), bar(0, 0.22, 0.2, 0.5), bar(0, 0.04, 4.1, 0.13), bar(-1.85, 0.32, 1.9, 0.13), bar(-2.75, -0.36, 0.16, 1.5), bar(-2.75, -1.4, 0.16, 0.4), bar(-0.8, -1.52, 4.06, 0.13), bar(1.15, -1.4, 0.16, 0.3), bar(1.85, 0.32, 1.9, 0.13), bar(2.75, -0.36, 0.16, 1.5), bar(0.8, -0.8, 4.06, 0.11), bar(-1.15, -0.9, 0.16, 0.2)]
    : [cup(0, -0.38, 0.26, 0.42), cup(-0.8, -1.12, 0.42, 0.24), cup(0.8, -1.12, 0.42, 0.24), bar(0, 0.12, 0.2, 0.7), bar(-1.06, -0.35, 0.2, 1.3), bar(1.06, -0.35, 0.2, 1.3)];   // شرائح النحاس: كل طرف يغذي المقبسين معًا
  const back = group(slab(3.05 + 2 * X, 3.4, 0.45, 0.14, M.white(), [0, -0.05, 0.1]), slab(2.8 + 2 * X, two ? 2.1 : 1.75, 0.04, 0.08, M.std(0x39424f), [0, two ? -0.62 : -0.72, 0.53], [], 0.01), b.g, ...metal); back.rotation.y = Math.PI;
  const mod = group(slab(4.7 + 2 * X, 4.5, 0.12, 0.16, M.steel(), [0, 0, 0], [[-1.98 - X, 0.95, 0.24, 0.5, 0.11], [1.98 + X, 0.95, 0.24, 0.5, 0.11], [-1.98 - X, -0.95, 0.24, 0.5, 0.11], [1.98 + X, -0.95, 0.24, 0.5, 0.11], [-0.9, 2.02, 0.5, 0.14], [0.9, 2.02, 0.5, 0.14], [-0.9, -2.02, 0.5, 0.14], [0.9, -2.02, 0.5, 0.14]], 0.03), slab(3.05 + 2 * X, 3.4, 0.55, 0.14, M.white(), [0, 0, 0.1], slots.map(([x, y, a, c]) => [x, y - 0.1, a, c, 0.03])), ...slots.map(([x, y, a, c]) => slab(a, c, 0.04, 0.02, M.brass(), [x, y - 0.1, 0.14], [], 0.01)), ...H.flatMap(h => [mark('EARTH', 0.4, [h, 0.95, 0.67], '#1d3a63'), mark('N', 0.36, [h - 0.62, -1, 0.67], '#1d3a63'), mark('L', 0.36, [h + 0.62, -1, 0.67], '#1d3a63')]), back, ...fix);
  const lid = group(slab(5.6 + 2 * X, 5.6, 0.85, 0.42, M.white(), [0, 0, 0], slots.map(([x, y, a, c]) => [x, y - 0.1, a, c, 0.03]), 0.14), slab(3.9 + 2 * X, 3.9, 0.05, 0.25, M.white(), [0, 0, 0.83], slots.map(([x, y, a, c]) => [x, y - 0.1, a, c, 0.03]), 0.02), ...slots.map(([x, y, a, c]) => slab(a, c, 0.02, 0.01, M.dark(), [x, y - 0.1, 0.45], [], 0.005)));
  const leds = [0, 1, 2].map(() => M.std(0x26332a)), plug = group(slab(2.3, 2.4, 1.1, 0.4, M.orange(), [0, 0, 0], [], 0.12), slab(1.5, 0.7, 0.05, 0.1, M.dark(), [0, 0.25, 1.1], [], 0.01), ...leds.map((m, i) => orb(0.15, m, [(i - 1) * 0.45, 0.25, 1.15])));
  return { b, slots, fix, back, mod, lid, leds, plug };
}
const socketGame = two => (g, w) => {
  const S = w.S, R = g.room = room(w, SOCK, 1.6, { lamp: true, feed: 1 }), { P, box } = R, H = two ? [-1.95, 1.95] : [0], X = two ? 1.8 : 0; S.add(backbox(two ? 6.9 : 3.5, 3.5, 1.7));   // H: مركز كل مقبس، وX: نصف الزيادة في العرض
  w.probe = probe(); S.add(w.probe);
  const cords = [['L', [-0.35, 0.65, -1.6], [-1.75, -1.35, 1]], ['E', [0, 0.6, -1.6], [0.1, -1.65, 1.25]], ['N', [0.35, 0.65, -1.6], [1.85, -1.3, 0.95]]].map(([id, root, home], i) => Object.assign(cord(S, { root, home, hue: id, lead: [(i - 1) * 0.35, 0.25, 1] }), { id }));
  const { b, slots, fix, back, mod, lid, leds, plug } = outlet(two); S.add(lid, plug);
  S.add(mod);
  // ميزان الماء
  const vial = M.std(0xa8e02a, { transparent: true, opacity: 0.85, emissive: 0x5c8a00, emissiveIntensity: 0.35, roughness: 0.1 }), bubble = orb(0.15, M.std(0xf7ffe0, { roughness: 0.05 }), [0, 0, 0.36]); bubble.scale.set(1.35, 0.9, 0.7);
  const tool = group(slab(5.6, 0.86, 0.42, 0.1, M.navy()), slab(5, 0.2, 0.03, 0.05, M.orange(), [0, -0.27, 0.42], [], 0.01), rod(0.2, 1.5, vial, [0, 0.08, 0.36], 'x'), rod(0.21, 0.04, M.dark(), [-0.28, 0.08, 0.36], 'x'), rod(0.21, 0.04, M.dark(), [0.28, 0.08, 0.36], 'x'), bubble); bubble.position.y = 0.12; tool.position.set(0, 2.7, 0.1); mod.add(tool);
  const low = [0, -4.05, 0.8]; let tilt = 0;
  const V = two ? 3.4 : 0; g.home = [0, -1.9, 6.4 + V, 9.2]; g.why = WHY.socket; g.hint = two ? 'ظهر المقبس المزدوج: النحاس يصل بين المقبسين. ' : 'هذا ظهر المقبس. ';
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
    g.say((two ? 'المقبس المزدوج مقبسان في لوح واحد، ويكفيه سلك واحد من كل نوع.' : 'اللمبة جاهزة، والآن المقبس.') + ' من الطبلون في السيب تصله ثلاثة أسلاك: البني طور ذاهب، والأزرق محايد راجع، والأخضر والأصفر أرضي للحماية لا يحمل تيارًا إلا عند العطل.', ['ابدأ', () => { R.flow('socket', false); g.next(); }]);
  } };
  const stages = [intro, ...safety(g, w, box, cords, P, 1),
    wiring(g, w, cords, [['TL', 'الطرف L'], ['TE', 'طرف الأرضي'], ['TN', 'الطرف N']].map(([id, label], i) => ({ id, label, at: () => at(i) })), x => { const v = socket({ L: x.TL, E: x.TE, N: x.TN }); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); } else bad(v); }),
    tighten(g, w, 'شدّ الأطراف', 'السلك الرخو يسخن ويحترق. شدّ البراغي الثلاثة.', b.screws, () => [0, -3.2, 5.4, 5.6]),
    { name: 'الاستواء', enter() {
      g.targets([]); g.say('نقلب المقبس وندخله في العلبة. لاحظ من الأمام: N يسار وL يمين.'); w.view(0, 0.4, 7.4 + V, 7.8); const to = v3(0, 0, 0.09); tilt = (Math.random() > 0.5 ? 1 : -1) * (0.2 + Math.random() * 0.12);
      tuck(w, mod, to, cords.map((c, i) => [c, () => at(['TL', 'TE', 'TN'].indexOf(c.at))]), p => { mod.rotation.y = Math.PI * (1 - p); mod.rotation.z = 0.03 * (1 - p) + tilt * p; }, () => {
        g.sound('snap'); tool.visible = true;
        const deg = () => tilt * 180 / Math.PI, show = () => { mod.rotation.z = tilt; bubble.position.x = Math.max(-0.6, Math.min(0.6, tilt * 3.4)); const a = deg(); g.meter(`${Math.abs(a).toFixed(1)}°`, Math.abs(a) <= 1 ? 'مستوٍ. اتركه' : a > 0 ? 'لُفّه يمينًا' : 'لُفّه يسارًا', Math.abs(a) <= 1, tilt); };
        const check = () => { if (Math.abs(deg()) > 1) return; g.targets([]); g.sound('level'); const a = tilt; w.anim(0.25, k => { tilt = a * (1 - k); show(); }, () => w.wait(0.6, () => { g.meter(); tool.visible = false; g.next(); })); };
        const nudge = s => () => { tilt += s * 0.02; show(); g.sound('turn'); check(); };
        let was = null; const angle = p => Math.atan2(p.y, p.x);
        g.say('اسحب طرف الميزان حتى تقف الفقاعة في الوسط، ثم اتركه.', ['⟲', nudge(1)], ['⟳', nudge(-1)]); show();
        g.targets([{ id: 'level', label: 'طرف الميزان', cls: 'grab', at: () => mod.localToWorld(v3(2.35, 2.72, 0.6)), z: 0.6, down() { was = null; }, drag(p) { const a = angle(p); if (was !== null) { tilt = Math.max(-0.45, Math.min(0.45, tilt + a - was)); show(); } was = a; }, drop() { was = null; check(); }, tap() { nudge(tilt > 0 ? -1 : 1)(); } }]);
      });
    } },
    tighten(g, w, 'التثبيت', 'ثبّت المقبس في العلبة بالبرغيين.', fix, () => [0, 0, 6 + V, 6]),
    cover(g, w, 'الغطاء', 'اسحب الغطاء إلى مكانه.', lid, [0.3, -5.6, 1.2], [0, 0, 0.2], () => [0, -1.9, 7 + V, 11]),
    power(g, w, box, () => { R.lamp(true); w.view(0, 0, 7.4 + V, 8); plug.visible = true; const check = (h, end) => { leds.forEach(m => m.emissive.set(0)); g.say(two ? `نفحص المقبس ${h < 0 ? 'الأيسر' : 'الأيمن'}…` : 'نفحص المقبس بفاحص المقابس…'); w.anim(1.1, k => plug.position.set(h + 2.5 * (1 - k), -3.5 * (1 - k), 1.05 + 4 * (1 - k)), () => { g.sound('snap'); leds.forEach((m, i) => w.wait(0.3 + i * 0.3, () => { m.emissive.set(0x35ff70); m.emissiveIntensity = 2.2; g.sound('beep'); if (i === 2) w.wait(0.9, end); })); }); }, fin = () => { R.view(); w.dimTo(0.35); g.win(two ? { title: 'المقبسان يعملان', text: 'ثلاثة أسلاك غذّت المقبسين، لأن شرائح النحاس تصل بينهما من الداخل. لكنهما يتقاسمان تيارًا واحدًا، فلا تشغّل عليهما جهازين ثقيلين معًا.' } : socket({ L: 'L', N: 'N', E: 'E' })); }; two ? check(H[0], () => check(H[1], fin)) : check(0, fin); }, P),
  ];
  return stages;
}

/* ================= المفتاح واللمبة ================= */
function switchGame(g, w) {
  const S = w.S, R = g.room = room(w, [0, 0], 1), { P, box } = R; S.add(backbox(2.4, 2.5, 1.7)); w.probe = probe(); S.add(w.probe);
  /* الأسلاك الخارجة: ثلاثة من علبة المفتاح، واثنان من السقف */
  const mk = ([id, root, home, lead]) => Object.assign(cord(S, { root, home, hue: id[0], lead }), { id });
  const near = [['K1', [-0.45, 0.45, -1.6], [-1.9, -0.95, 0.95], [-0.3, 0.22, 1]], ['L', [-0.12, 0.4, -1.6], [-0.1, -1.2, 1.25], [0, 0.22, 1]], ['N', [0.3, 0.45, -1.6], [2.1, -0.95, 0.95], [0.3, 0.22, 1]]].map(mk), high = [['K2', [LX - 0.25, CY + 0.2, LZ], [LX - 1.3, 14.7, LZ + 0.7], [-0.25, -1, 0.1]], ['N2', [LX + 0.25, CY + 0.2, LZ], [LX + 1.3, 14.7, LZ + 0.7], [0.25, -1, 0.1]]].map(mk), cords = [...near, ...high];
  const s = gear('one'), a = block(['L', 'N'], 1.05, 0.75, 0.15), j = joint2(S, 0, 0), tip = v3(0, -0.55, 0.72);
  const rocker = group(slab(1.35, 1.2, 0.34, 0.1, M.white()), slab(0.5, 0.08, 0.02, 0.03, M.orange(), [0, 0.35, 0.34], [], 0.005)); rocker.position.copy(tip);
  // ظهر المفتاح: لوح أبيض بأضلاع، وآلية سوداء فيها الطرفان COM وL1
  const rib = (x, y, a, b) => slab(a, b, 0.28, 0.02, M.white(), [x, y, 0.1], [], 0.015), back = group(slab(2.6, 2.9, 0.35, 0.14, M.white(), [0, 0, 0.02], [[0, 0, 2.36, 2.66, 0.08]], 0.02), rib(0, -1, 2.3, 0.05), rib(-1.12, 0, 0.05, 2.5), rib(1.12, 0, 0.05, 2.5), s.g); back.rotation.y = Math.PI;
  const sw = group(slab(2.6, 2.9, 0.16, 0.14, M.steel(), [0, 0, 0], [], 0.03), slab(2.2, 1.5, 0.6, 0.1, M.white(), [0, -0.55, 0.12]), rocker, back);
  const L = bulbOf(), can = rod(1.4, 1.5, M.white(), [0, 0.75, 0.4], 'y', 1.25), lp = group(slab(2.4, 1.5, 0.3, 0.2, M.white(), [0, 0.7, -0.1]), a.g, can, L.g); L.g.scale.setScalar(1.6); L.g.position.set(0, 0.15, -0.72);
  const bulb = new T.PointLight(0xffd08a, 0, 90, 1.4); const lid = slab(2.9, 3.2, 0.95, 0.3, M.white(), [0, 0, 0], [[0, -0.55, 1.42, 1.27, 0.1]], 0.1); S.add(sw, lp, bulb, lid, rod(0.5, 0.03, M.dark(), [LX, CY, LZ], 'y'));
  let on = false, first = {}; const lit = k => { L.lit(k); bulb.intensity = k ? 420 : 0; }, press = k => { on = k; rocker.rotation.x = k ? 0.13 : -0.13; };
  const TOP = [LX, 13, 8.8, 10.6], hung = v3(0, -3.4, 0.85), low = v3(LX, 11.9, LZ), high0 = v3(LX, CY - 1.52, LZ);
  g.home = [0.2, -2.2, 6.8, 8.4]; g.why = WHY.switch;
  const place = () => { sw.position.copy(hung); sw.rotation.y = Math.PI; j.home(); lp.position.copy(low); bulb.position.set(LX, 10, LZ + 3); };
  g.reset = () => { [...s.screws, ...a.screws, ...j.screws].forEach(x => x.turn(0)); lid.visible = can.visible = false; R.flow('lamp', false); place(); lit(false); press(false); cords.forEach(c => { c.show(true); c.tip.copy(c.home).add(v3(0, 0.01, 0)); c.dir.copy(c.free); c.at = ''; c.draw(); }); };
  const nets = x => [...Object.entries({ ...first, ...x }).map(([t, c]) => [t, c === 'L' ? 'P' : c === 'N' ? 'Q' : c]), ['K1', 'K2'], ['J', 'N2']];
  const bad = (v, net) => {
    g.notes(); g.say('لو شغّلت القاطع على هذا التوصيل…'); const state = lamp(net), flip = k => { press(k); g.say(k ? 'نشغّل المفتاح…' : 'نطفئ المفتاح…'); g.sound('rocker'); lit(state[k ? 'closed' : 'open'].lit); };
    w.dimTo(0.55); lit(state.open.lit); R.view();
    if (v.kind === 'latent' || v.kind === 'short') { w.view(...g.home); w.wait(1.4, () => { if (v.kind === 'latent') { g.say('نشغّل المفتاح…'); press(true); } g.sound('bang'); g.flash(); w.spark(v3(0, -2.2, 2), 'bang'); w.lights(0); w.wait(0.5, () => g.sound('breaker')); g.fail(v, 3); }); }
    else { w.wait(1.4, () => flip(true)); w.wait(2.6, () => flip(false)); w.wait(3.6, () => { g.sound('warn'); if (!state.open.lit && v.kind === 'warn') { w.view(...TOP); const q = lp.localToWorld(v3(-0.6, -0.9, 1.4)); w.spark(q, 'arc', q.clone().add(v3(0.3, -2, 0.3))); g.sound('zap'); } g.fail(v, 3); }); }
  };
  const holes = l => l.map(([k, i, id, label]) => ({ id, label, at: () => spot(k, i), dir: () => aim(k, i) }));
  const wireA = wiring(g, w, near, holes([[s, 0, 'S1', 'طرف المفتاح COM'], [s, 1, 'S2', 'طرف المفتاح L1'], [j, 0, 'J', 'الكونكتور']]), x => { first = x; g.sound('ok'); g.next(); }, { name: 'أسلاك المفتاح' }), inA = wireA.enter;
  wireA.enter = () => { inA(); g.notes(['البني: قادم من القاطع\nالبرتقالي: ذاهب إلى اللمبة\nالأزرق: راجع إلى القاطع', () => v3(0.1, 1.75, 0.2), 'src'], ['ظهر المفتاح\nCOM: المشترك (Common)\nيدخل منه الطور\nL1: مخرج إلى اللمبة', () => v3(-0.2, -5.55, 0.8)], ['كونكتور: وصلة\nتجمع السلكين\nالأزرقين N', () => v3(2.45, -2.45, 0.8)]); };
  const wireB = wiring(g, w, high, holes([[a, 0, 'A', 'طرف اللمبة L'], [a, 1, 'B', 'طرف اللمبة N']]), x => { const net = nets(x), v = lampVerdict(net); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); } else bad(v, net); }, { name: 'أسلاك اللمبة', view: () => TOP, reset() {} }), inB = wireB.enter;
  wireB.enter = () => { inB(); g.notes(['البرتقالي: قادم من المفتاح\nالأزرق: يعود إلى المصدر', () => v3(LX, 16.3, LZ + 0.2), 'src'], ['L طور\nN محايد', () => v3(LX + 2.6, 12.8, LZ)]); };
  const walls = (t, k) => { w.xray(k); g.say(t, [k ? 'أخفِ أسلاك الجدار' : 'اكشف أسلاك الجدار', () => walls(t, k ? 0 : 1)]); }, SRC = ['من الطبلون', () => v3(-4.6, 12.6, 0), 'src'], WAY = [SRC, ['المفتاح', () => v3(4.6, 0, 0)], ['إلى اللمبة ثم العودة', () => v3(6.4, 14.6, 0), 'org'], ['اللمبة', () => v3(LX, 7, LZ)]];
  const lidIn = cover(g, w, 'الغطاء', 'اسحب الغطاء إلى المفتاح.', lid, [1.9, -4.4, 1.6], [0, 0, 0.12], () => g.home).enter;
  const step = (say, label, view, notes, then) => { view(); g.notes(...notes); g.say(say, [label, then]); };
  const intro = { name: 'المصدر', enter() {
    w.lights(1); g.reset(); box.set(true); box.open(0); w.xray(1);
    step('تأتي الكهرباء من محطة التوليد عبر الشبكة إلى عداد بيتك، ثم إلى الطبلون. ومكانه عادة في السيب، لا داخل الغرف.', 'التالي', () => w.view(P[0] + 7.5, 1.6, 25, 32, g.first), [['من العداد', () => v3(P[0] - 0.4, -9.5, 0.3), 'src'], ['الطبلون', () => v3(P[0], 8.3, 0.5)], ['السيب', () => v3(P[0] + 5.5, -11, 3)]], () => step('يدخل التيار القاطع الرئيسي أولًا، وهو يفصل البيت كله. ثم يتوزع على القواطع الفرعية، ولكل دائرة قاطعها. والأحمر والأصفر والأزرق ألوان الأطوار الثلاثة. ودائرتنا على القاطع البرتقالي رقم 1.', 'التالي', () => { w.view(...P, 8.8, 15); w.anim(1.2, k => box.open(k)); g.sound('snap'); }, [], () => {
      R.flow('lamp', true); step('من قاطع الإنارة يخرج البني، وهو الطور الذي يحمل الكهرباء. والأزرق هو المحايد الذي يعيدها. وبلا طريق عودة لا يمر تيار.', 'اتبع الأسلاك', () => w.view(P[0] + 3.5, 6, 18, 23, false, 2.5), [['البني: ذاهب\nالأزرق: راجع', () => v3(P[0] + 6.5, 10.6, 0), 'src']], () => {
        step('تعبر الأسلاك من السيب إلى الغرفة. يصل الطور إلى المفتاح قرب الباب، ومنه إلى اللمبة، ثم يعود التيار بالمحايد إلى المصدر. هذه هي الدائرة الكاملة، وستوصّلها الآن.', 'ابدأ', () => R.view(false, 1.3), WAY, () => { R.flow('lamp', false); box.open(1); g.next(); }); }); }));
  } };
  return [intro, ...safety(g, w, box, near, P, 1),
    wireA, wireB,
    { name: 'شدّ الأطراف', enter() { const t = 'السلك الرخو يسخن ويحترق. شدّ البراغي.'; tighten(g, w, '', t, [...s.screws, ...j.live], () => g.home, () => tighten(g, w, '', t, a.screws, () => TOP).enter()).enter(); } },
    { name: 'الغطاء', enter() {
      g.targets([]); g.say('نرفع قاعدة اللمبة إلى السقف…'); w.view(...TOP); can.visible = true;
      w.anim(1.3, k => { lp.position.lerpVectors(low, high0, k); high.forEach((c, i) => { c.tip.copy(a.g.localToWorld(a.holes[c.at === 'A' ? 0 : 1].clone())); c.slack = 1 - 0.8 * k; c.draw(); }); }, () => {
        g.sound('snap'); bulb.position.set(LX, 12.5, LZ + 3); g.say('ونقلب المفتاح إلى وجهه وندخله في علبته…'); w.view(...g.home);
        w.wait(0.9, () => tuck(w, sw, v3(0, 0, 0.05), [...near.map(c => { const [b, i] = c.at === 'J' ? [j, 0] : [s, c.at === 'S1' ? 0 : 1]; return [c, () => spot(b, i), () => aim(b, i)]; }), j.end], p => { sw.rotation.y = Math.PI * (1 - p); }, () => { g.sound('snap'); lidIn(); }, j));
      });
    } },
    power(g, w, box, () => { w.dimTo(0.6); g.next(); }, P),
    { name: 'التجربة', enter() { let n = 0; R.view(); walls('اضغط المفتاح بجانب الباب.', 0); g.targets([{ id: 'rocker', label: 'المفتاح', big: true, at: () => rocker.getWorldPosition(v3()).add(v3(0, 0, 0.4)), tap() { press(!on); g.sound('rocker'); lit(on); R.flow('lamp', on);
      if (++n === 1) { g.notes(SRC); walls('أضاءت. الأصفر طور ذاهب من القاطع إلى المفتاح ثم اللمبة، والأزرق الفاتح محايد راجع إلى المصدر. اضغطه مرة ثانية.', 1); } else if (n === 2) walls('قطع المفتاح الطور فانطفأت. أضئها مرة أخيرة.', 1); else if (n === 3) { g.targets([]); g.notes(); w.xray(0); R.flow('lamp', false); w.wait(0.7, () => g.win({ title: 'اكتملت الدائرة', text: 'من المصدر إلى المفتاح، ومن المفتاح إلى اللمبة، ومنها يعود المحايد إلى المصدر. واللمبة المطفأة بلا جهد.' })); } } }]); } },
  ];
}
/* ================= دوائر من عدة قطع: الدرج والجرس ================= */
const CORD = { L2: ['L', 'L2', 'البني الذاهب إلى المفتاح'], SW: ['B', 'SW', 'السلك الأسود'], DN: ['V', 'DN', 'السلك البنفسجي'], NO: ['N', 'NO', 'الأزرق الذاهب إلى السخان'], E: ['E', 'E', 'السلك الأخضر والأصفر'], RD: ['R', 'R', 'السلك الأحمر'], BK: ['B', 'D', 'السلك الأسود'], L: ['L', 'L', 'السلك البني'], N: ['N', 'N', 'السلك الأزرق'], N2: ['N', 'N', 'السلك الأزرق'], K: ['K', 'K', 'السلك البرتقالي'], J1: ['K', 'J', 'البرتقالي الذاهب إلى الثانية'], J2: ['K', 'J', 'السلك البرتقالي'], I1: ['K', 'I', 'البرتقالي الذاهب إلى الثالثة'], I2: ['K', 'I', 'السلك البرتقالي'], O1: ['N', 'O', 'الأزرق القادم من الثانية'], O2: ['N', 'O', 'السلك الأزرق'], X1: ['V', 'X', 'السلك البنفسجي'], H1: ['N', 'H', 'الأزرق القادم من الثالثة'], H2: ['N', 'H', 'السلك الأزرق'], X2: ['V', 'X', 'السلك البنفسجي'], Y1: ['B', 'Y', 'السلك الأسود'], Y2: ['B', 'Y', 'السلك الأسود'], F: ['K', 'F', 'السلك البرتقالي'], K1: ['K', 'K', 'السلك البرتقالي'], K2: ['K', 'K', 'السلك البرتقالي'], M: ['V', 'M', 'السلك البنفسجي'], T1: ['B', 'T', 'السلك الأسود'], T2: ['G', 'T', 'السلك الرمادي'], U1: ['B', 'U', 'السلك الأسود'], U2: ['G', 'U', 'السلك الرمادي'] };
/** قطعة تُوصَّل: مفتاح أو ضاغط أو جرس. terms: ‏[[معرّف، حرفه، وصفه]]، cords: معرّفات أسلاكها، joint: وصلة المحايد. */
function device(S, { kind, x, y, terms, cords, joint, name, notes }) {
  const bell = kind === 'bell', W = 2.6, d = { name, notes, x, y, kind, on: false };
  const b = bell ? block(terms.map(t => t[1]), 1.05, 0.75, 0.15, M.navy()) : gear(kind), j = joint && joint2(S, x, y), knob = group(), knob2 = group(), body = group(); let lid, seat, hung;
  if (bell) {
    const dome = new T.Mesh(new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.brass()); dome.rotation.x = Math.PI / 2; dome.scale.y = 0.6; dome.castShadow = true; knob.add(dome, rod(0.14, 0.3, M.steel(), [0, 0, 0.6])); knob.position.set(0, -1.15, 0.42);
    body.add(slab(3.1, 4.4, 0.35, 0.3, M.white(), [0, -0.2, 0]), b.g, knob); hung = v3(x, y - 1, 0.05); seat = v3(x, y + 2.3, 0.05); S.add(rod(0.45, 0.03, M.dark(), [x, y + 3.2, 0.03]));
    lid = group(slab(3.2, 2.2, 1.05, 0.3, M.white(), [0, 0, 0], [], 0.12), ...[-0.4, 0, 0.4].map(q => slab(1.8, 0.12, 0.02, 0.05, M.std(0x9aa0a6), [0, q, 1.04], [], 0.005))); d.lidAt = v3(x, y + 3.15, 0.2);
  } else {
    const rib = (q, p, w, h) => slab(w, h, 0.28, 0.02, M.white(), [q, p, 0.1], [], 0.015), back = group(slab(W, 2.9, 0.35, 0.14, M.white(), [0, 0, 0.02], [[0, 0, W - 0.24, 2.66, 0.08]], 0.02), rib(0, -1, W - 0.3, 0.05), rib(-1.12, 0, 0.05, 2.5), rib(1.12, 0, 0.05, 2.5), b.g); back.rotation.y = Math.PI;
    if (kind === 'double') { [knob, knob2].forEach((q, i) => { q.add(slab(0.67, 1.2, 0.34, 0.08, M.white()), slab(0.3, 0.08, 0.02, 0.03, i ? M.std(0x8450c0) : M.orange(), [0, 0.35, 0.34], [], 0.005)); }); body.add(knob2); knob2.position.set(0.35, -0.55, 0.72); }
    else if (kind === 'dim') knob.add(rod(0.6, 0.45, M.white(), [0, 0, 0.22], 'z', 0.55), slab(0.09, 0.35, 0.03, 0.03, M.orange(), [0, 0.33, 0.45], [], 0.005)); else if (kind === 'push') knob.add(rod(0.62, 0.34, M.white(), [0, 0, 0.17]), rod(0.24, 0.04, M.orange(), [0, 0, 0.35])); else knob.add(slab(1.35, 1.2, 0.34, 0.1, M.white()), slab(0.5, 0.08, 0.02, 0.03, M.orange(), [0, 0.35, 0.34], [], 0.005));
    knob.position.set(kind === 'double' ? -0.35 : 0, -0.55, 0.72); body.add(slab(W, 2.9, 0.16, 0.14, M.steel(), [0, 0, 0], [], 0.03), slab(W - 0.4, 1.5, 0.6, 0.1, M.white(), [0, -0.55, 0.12]), knob, back); hung = v3(x, y - 3.4, 0.85); seat = v3(x, y, 0.05);
    const bx = backbox(2.4, 2.5, 1.7, x, y); S.add(bx); lid = slab(W + 0.3, 3.2, 0.95, 0.3, M.white(), [0, 0, 0], [[0, -0.55, 1.42, 1.27, 0.1]], 0.1); d.lidAt = v3(x, y, 0.12);
  }
  S.add(body, lid); const m = cords.length;
  d.cords = cords.map((id, i) => { const q = i - (m - 1) / 2, [hue, k, nmv] = CORD[id], gap = m > 3 ? 1.15 : m > 2 ? 1.75 : 2.6; return Object.assign(cord(S, bell ? { root: [x + q * 0.4, y + 3.2, -0.5], home: [x + q * gap, y + 1.1, 1.5], hue, lead: [q * 0.3, -0.1, 1] } : { root: [x + q * 0.32 - (joint ? 0.1 : 0), y + 0.45, -1.6], home: [x + q * gap + 0.1, y - 0.95 - (i % 2) * 0.25, 1.05], hue, lead: [q * 0.3, 0.22, 1] }), { id, k, name: nmv }); });
  d.holes = [...terms.map(([id, tag, label], i) => ({ id, tag, label, b, i })), ...(j ? [{ id: joint, tag: 'N', label: 'الكونكتور', b: j, i: 0 }] : [])].map(h => ({ ...h, at: () => spot(h.b, h.i), dir: () => aim(h.b, h.i) }));
  d.screws = [...b.screws, ...(j ? j.live : [])]; d.view = bell ? [x, y + 0.6, 6.4, 8] : [x + 0.1, y - 2.2, 6.8, 8.4]; d.knob = () => knob.getWorldPosition(v3()).add(v3(0, 0, 0.5));
  d.knob2 = () => knob2.getWorldPosition(v3()).add(v3(0, 0, 0.5)); d.set2 = k => { d.on2 = k; knob2.rotation.x = k ? 0.13 : -0.13; };
  d.set = k => { d.on = k; if (kind === 'push') knob.position.z = k ? 0.56 : 0.72; else if (kind === 'dim') knob.rotation.z = 2.3; else if (!bell) knob.rotation.x = k ? 0.13 : -0.13; };
  d.turn = k => { knob.rotation.z = 2.3 - 4.6 * k; };
  d.shake = (w, end) => w.anim(1.1, k => { knob.position.x = Math.sin(k * 90) * 0.06 * (1 - k); knob.rotation.z = Math.sin(k * 80) * 0.05 * (1 - k); }, end);
  d.reset = () => { d.screws.forEach(q => q.turn(0)); lid.visible = false; body.position.copy(hung); body.rotation.y = bell ? 0 : Math.PI; if (j) j.home(); d.set(false); d.set2(false); d.cords.forEach(c => { c.show(true); c.tip.copy(c.home).add(v3(0, 0.01, 0)); c.dir.copy(c.free); c.at = ''; c.draw(); }); };
  d.lid = (g, w, done) => ({ enter() {
    g.targets([]); g.say(bell ? 'نرفع الجرس فوق فتحة الأسلاك…' : `${name}: نقلبه إلى وجهه وندخله في علبته…`); w.view(...d.view);
    const ends = [...d.cords.map(c => { const h = d.holes.find(h => h.id === c.at); return [c, h.at, h.dir]; }), ...(j ? [j.end] : [])], go = f => bell ? w.anim(1.5, k => { body.position.lerpVectors(hung, seat, k); ends.forEach(([c, at]) => { c.tip.copy(at()); c.slack = 1 - 0.75 * k; c.draw(); }); }, f) : tuck(w, body, seat, ends, p => { body.rotation.y = Math.PI * (1 - p); }, f, j);
    w.wait(0.7, () => go(() => { g.sound('snap'); cover(g, w, '', `اسحب غطاء ${name}.`, lid, [x + (bell ? 1.2 : 1.8), y - (bell ? 2.6 : 4.4), 1.6], d.lidAt.toArray(), () => bell ? [x, y + 0.6, 6.4, 9.5] : d.view, done).enter(); }));
  } });
  return d;
}
/** cfg: ‏{plan, feed, stations, why, intro, notes, judge(at), fault(api, v), test(api)}. */
function circuit(g, w, cfg) {
  const S = w.S, R = g.room = room(w, cfg.o || [0, 0], cfg.k || 1, { plan: cfg.plan, feed: cfg.feed }), { P, box } = R, ds = cfg.stations.map(q => ({ lamps: holders, pull: pullDev, fan: fanDev, outlet: outletDev }[q.kind] || q.make || device)(S, q)); w.probe = probe(); S.add(w.probe); let at = {};
  g.home = ds[0].view; g.why = cfg.why; g.reset = () => { at = {}; ds.forEach(d => d.reset()); R.lamp(false); R.live([]); };
  const api = { g, w, R, ds, get at() { return at; }, back: cfg.signal ? 2 : 3 }, each = (make, i = 0) => () => { if (i === ds.length) g.next(); else make(ds[i], each(make, i + 1)).enter(); };
  return [
    { name: 'المسار', enter() { w.lights(1); g.reset(); box.set(true); R.view(g.first); w.xray(1); R.live(cfg.show); g.notes(...cfg.notes.map(([t, x, y, z = 0, k = '']) => [t, () => R.at(x, y, z), k])); g.say(cfg.intro, ['ابدأ', () => { R.live([]); g.next(); }]); } },
    ...(cfg.signal ? [cfg.prep(api)] : safety(g, w, box, ds[0].cords, P, 1)),
    ...ds.map((d, i) => { const q = wiring(g, w, d.cords, d.holes, x => { Object.assign(at, x); if (i < ds.length - 1) { g.sound('ok'); g.next(); return; } const v = cfg.judge(at); if (v.kind === 'ok') { g.sound('ok'); w.wait(0.4, g.next); } else { g.notes(); g.say(cfg.signal ? 'لو وصّلنا الجهاز على هذا التوصيل…' : 'لو شغّلت القاطع على هذا التوصيل…'); cfg.fault(api, v); } }, { name: d.name, view: () => d.view, reset: i ? () => {} : () => g.reset() }), go = q.enter; q.enter = () => { go(); g.notes(...d.notes.map(([t, x, y, k]) => [t, () => v3(d.x + x, d.y + y, d.nz ?? 0.8), k])); }; return q; }),
    { name: cfg.fixName || 'شدّ الأطراف', enter: each((d, done) => d.fix ? { enter: () => d.fix(g, w, done) } : !d.screws.length ? { enter: done } : tighten(g, w, '', `${d.name}: شدّ البراغي، فالسلك الرخو يسخن ويحترق.`, d.screws, () => d.view, done)) },
    { name: 'الأغطية', enter: each((d, done) => d.lid(g, w, done)) },
    ...(cfg.signal ? [] : [power(g, w, box, () => { w.dimTo(0.6); g.next(); }, P)]),
    { name: 'التجربة', enter() { R.view(); cfg.test(api); } },
  ];
}

/* ---------- الدرج: طرف السلم، ومعه الوسط ---------- */
const DN = [-11, 0], MD = [0, 6.4], UP = [11, 12.8];
const stairPlan = mid => ({ frame: [-0.8, 1.6, 32, 32], build({ add, run, from, stream, bulbAt }) {
  const stone = M.std(0xc9bfae, { roughness: 0.8 }), Z = -0.8, z = pts => pts.map(q => [q[0], q[1], q[2] ?? Z]);
  for (let i = 0; i < 8; i++) { const h = 1.6 * (i + 1), x = -9.6 + 2.4 * i; add(slab(2.4, h, 8, 0.02, stone, [x + 1.2, FY + h / 2, 0.02], [], 0.02), slab(2.55, 0.22, 8.2, 0.04, M.std(0x8b6b4a, { roughness: 0.6 }), [x + 1.15, FY + h, 0.02], [], 0.03)); if (i % 2 === 0) add(rod(0.09, 5, M.steel(), [x + 1.2, FY + h + 2.5, 7.6], 'y')); }
  add(slab(30, 12.8, 8, 0.02, stone, [24.6, FY + 6.4, 0.02], [], 0.02)); const rail = rod(0.16, 20.6, M.std(0x8b6b4a), [0, FY + 12, 7.6], 'x'); rail.rotation.z = Math.atan2(1.6, 2.4); add(rail);
  const way = [['L', 'L', from(-0.8, DN[0], 14.85)], ...(mid ? [['T1', 'B', [[-9.8, 0.3], [-0.35, 0.3], [-0.35, 5.15]]], ['T2', 'G', [[-9.8, -0.3], [0.35, -0.3], [0.35, 5.15]]], ['U1', 'B', [[1.2, 6.7], [10.65, 6.7], [10.65, 11.55]]], ['U2', 'G', [[1.2, 6.1], [11.35, 6.1], [11.35, 11.55]]]] : [['T1', 'B', [[-9.8, 0.3], [10.65, 0.3], [10.65, 11.55]]], ['T2', 'G', [[-9.8, -0.3], [11.35, -0.3], [11.35, 11.55]]]]), ['K', 'K', [[11, 14.05], [11, CY + 1.2], [-0.3, CY + 1.2], [-0.3, CY + 1.2, LZ], [-0.3, CY + 0.1, LZ]]], ['N', 'N', [[P0[0] - 0.3, 0], [P0[0] - 0.3, CY + 0.7], [0.3, CY + 0.7], [0.3, CY + 0.7, LZ], [0.3, CY + 0.1, LZ]]]];
  for (const [n, h, p] of way) { run(0.2, M.std(HUES[h]), z(p)); stream(n, n === 'N' ? BLU : YEL, z(p).map(q => [q[0], q[1], q[2] + 0.4]), n === 'N'); }
  return bulbAt(0);
} });
const endTerms = p => [[p + 0, 'COM', 'الطرف COM'], [p + 1, 'L1', 'الطرف L1'], [p + 2, 'L2', 'الطرف L2']];
const stairs = mid => (g, w) => circuit(g, w, {
  plan: stairPlan(mid), feed: 2, show: ['L', 'T1', ...(mid ? ['U1'] : []), 'K', 'N'],
  stations: [
    { kind: 'end', name: 'المفتاح السفلي', x: DN[0], y: DN[1], terms: endTerms('a'), cords: ['T1', 'L', 'T2'], notes: [['البني: من القاطع\nالأسود والرمادي: سلكا الوصل', 0.1, 1.8, 'src'], ['COM: المشترك (Common)\nيتنقل بين L1 وL2', 0, -5.5]] },
    ...(mid ? [{ kind: 'mid', name: 'مفتاح الوسط', x: MD[0], y: MD[1], terms: [['m0', '1', 'الطرف 1'], ['m1', '2', 'الطرف 2'], ['m2', '3', 'الطرف 3'], ['m3', '4', 'الطرف 4']], cords: ['U1', 'T1', 'T2', 'U2'], notes: [['السلكان الأوسطان: من السفلي\nوالطرفيان: إلى العلوي', 0.1, 1.8, 'src'], ['1 و2: زوج السفلي\n3 و4: زوج العلوي', 0, -5.5]] }] : []),
    { kind: 'end', name: 'المفتاح العلوي', x: UP[0], y: UP[1], terms: endTerms('b'), cords: [mid ? 'U1' : 'T1', 'K', mid ? 'U2' : 'T2'], notes: [['البرتقالي: إلى اللمبة\nالأسود والرمادي: سلكا الوصل', 0.1, 1.8, 'org'], ['COM: المشترك (Common)\nيتنقل بين L1 وL2', 0, -5.5]] },
  ],
  intro: mid ? 'درج طويل: مفتاحا طرف تحت وفوق، وبينهما مفتاح وسط بأربعة أطراف يعكس سلكي الوصل. فتشغّل اللمبة وتطفئها من ثلاثة أماكن.' : 'لمبة الدرج تعمل من مكانين. يدخل الطور المفتاح السفلي، ثم يعبر أحد سلكي الوصل إلى العلوي، ومنه إلى اللمبة، ثم يعود بالمحايد إلى المصدر.',
  notes: [['من الطبلون', -8, 13.6, 0, 'src'], ['المفتاح السفلي', -9, -6.2], ['المفتاح العلوي', 10.4, 9.4], ...(mid ? [['مفتاح الوسط', 0, 3.2]] : [['سلكا الوصل', 1, 1.7, 0, 'org']])],
  why: {
    'L>a0': 'البني في COM: الطور يدخل من الطرف المشترك، والمفتاح يرسله إلى L1 أو L2 حسب وضعه.', 'T>a1': 'سلك وصل في L1: أحد طريقين بين المفتاحين. تبديل السلكين بين L1 وL2 لا يضر.', 'T>a2': 'سلك وصل في L2: الطريق الثاني بين المفتاحين. تبديل السلكين بين L1 وL2 لا يضر.',
    'K>b0': 'البرتقالي في COM: الطرف المشترك يأخذ الطور من أي السلكين وصل، ويرسله إلى اللمبة.', 'T>b1': 'سلك وصل في L1: يستقبل الطور من المفتاح السفلي في أحد الوضعين.', 'T>b2': 'سلك وصل في L2: يستقبل الطور في الوضع الآخر.', 'U>b1': 'سلك وصل في L1: يستقبل الطور من مفتاح الوسط في أحد الوضعين.', 'U>b2': 'سلك وصل في L2: يستقبل الطور من مفتاح الوسط في الوضع الآخر.',
    ...Object.fromEntries(['m0', 'm1'].map(k => ['T>' + k, 'سلك قادم من المفتاح السفلي في الزوج 1 و2: منه يدخل الطور إلى مفتاح الوسط.'])), ...Object.fromEntries(['m2', 'm3'].map(k => ['U>' + k, 'سلك ذاهب إلى المفتاح العلوي في الزوج 3 و4. كل ضغطة تعكس وصل الزوجين، فيتغير حال اللمبة.'])),
  },
  judge: stairVerdict,
  fault({ g, w, R, ds, at, back }, v) {
    const pos = () => ({ a: +ds[0].on, m: mid ? +ds[1].on : 0, b: +ds.at(-1).on }), show = () => R.lamp(stair(at, pos()).lit); w.dimTo(0.55); R.view(); show();
    [...ds, ds[0]].forEach((d, i) => w.wait(1 + i * 0.8, () => { d.set(!d.on); g.sound('rocker'); show(); g.say(`نضغط ${d.name}… ${stair(at, pos()).lit ? 'مضاءة' : 'مطفأة'}`); })); w.wait(1.5 + ds.length * 0.8, () => { g.sound(v.kind === 'dead' ? 'dead' : 'warn'); g.fail(v, back); });
  },
  test({ g, w, R, ds, at }) {
    const used = new Set(), pos = () => ({ a: +ds[0].on, m: mid ? +ds[1].on : 0, b: +ds.at(-1).on }); let done = false;
    const show = () => { const q = stair(at, pos()); R.lamp(q.lit); R.live(q.lit ? ['L', ...q.live, 'K', 'N'] : []); return q.lit; }; w.xray(1); show();
    g.say(`اضغط ${mid ? 'المفاتيح الثلاثة' : 'المفتاحين'}، وراقب الطريق داخل الجدار.`, ['أنهِ التجربة', () => end()]);
    const end = () => { if (done) return; done = true; if (!stair(at, pos()).lit) { ds[0].set(!ds[0].on); show(); } g.targets([]); w.xray(0); R.live([]); w.wait(0.6, () => g.win({ title: mid ? 'ثلاثة مفاتيح ولمبة واحدة' : 'الدرج جاهز', text: mid ? 'كل ضغطة من أي مكان تغيّر حال اللمبة. وللمزيد من الأماكن أضف مفاتيح وسط أخرى بين الطرفين.' : 'تضيئها من تحت وتطفئها من فوق. مفتاح الطرف لا يقطع فقط، بل يحوّل الطور بين سلكي الوصل.' })); };
    g.targets(ds.map((d, i) => ({ id: 's' + i, label: d.name, big: true, at: d.knob, tap() { d.set(!d.on); g.sound('rocker'); used.add(i); const lit = show(); g.say(lit ? 'أضاءت: اكتمل الطريق عبر أحد سلكي الوصل.' : mid ? 'انطفأت: لم يعد الطريق متصلًا بين المفاتيح.' : 'انطفأت: المفتاحان على سلكين مختلفين، فانقطع الطريق.', ['أنهِ التجربة', end]); if (used.size === ds.length && lit) { g.targets([]); w.wait(2.4, end); } } })));
  },
});
/* ---------- المفتاح المزدوج: زران ولمبتان ---------- */
const doublePlan = { frame: [3.4, 1.6, 29, 32], build({ add, run, from, stream, door, bulbAt }) {
  door(-10.6); const Z = -0.8, A = 4, B = 13.5, top = (x, d, lx, y) => [[x, 1.25, Z], [x, y, Z], [lx + d, y, Z], [lx + d, y, LZ], [lx + d, CY + 0.1, LZ]], back = lx => [[P0[0] - 0.3, 0, Z], [P0[0] - 0.3, CY + 0.5, Z], [lx + 0.3, CY + 0.5, Z], [lx + 0.3, CY + 0.5, LZ], [lx + 0.3, CY + 0.1, LZ]];
  for (const [n, h, p] of [['L', 'L', from(-0.8, -0.5, 14.85)], ['K', 'K', top(0, -0.3, A, CY + 1)], ['M', 'V', top(0.5, -0.3, B, CY + 1.6)], ['N1', 'N', back(A)], ['N2', 'N', back(B)]]) { run(0.2, M.std(HUES[h]), p); stream(n, h === 'N' ? BLU : YEL, p.map(q => [q[0], q[1], q[2] + 0.4]), h === 'N'); }
  const a = bulbAt(A), b = bulbAt(B); return (n, i) => { if (i !== 1) a(n); if (i !== 0) b(n); };
} };
const doubleGame = (g, w) => circuit(g, w, {
  plan: doublePlan, feed: 0, show: ['L', 'K', 'M', 'N1', 'N2'],
  stations: [{ kind: 'double', name: 'المفتاح المزدوج', x: 0, y: 0, terms: [['d0', 'COM', 'الطرف COM'], ['d1', 'L1', 'L1 للزر الأول'], ['d2', 'L1', 'L1 للزر الثاني']], cords: ['M', 'L', 'K'], notes: [['البني: من القاطع\nالبرتقالي: إلى اللمبة الأولى\nالبنفسجي: إلى اللمبة الثانية', 0.1, 1.9, 'src'], ['من الخلف ينعكس اليمين واليسار:\nالوحدة اليمنى للزر الأول، واليسرى للثاني\nوالبني القصير يصل COM بينهما', 0, -5.7]] }],
  intro: 'مفتاح واحد بزرّين، وكل زر يشغّل لمبة. يدخل الطور مرة واحدة إلى الطرف المشترك، ويخرج من كل زر سلك إلى لمبته، ثم يعود المحايد من اللمبتين إلى المصدر.',
  notes: [['من الطبلون', -4.6, 12.4, 0, 'src'], ['المفتاح المزدوج', 0.6, -6.2], ['اللمبة الأولى', 4, 8, LZ], ['اللمبة الثانية', 12.6, 8, LZ]],
  why: { 'L>d0': 'البني في COM، أي الطرف المشترك: والوصلة القصيرة تنقل الطور إلى COM الزر الثاني، فلا تحتاج سلك مصدر لكل زر.', 'K>d1': 'البرتقالي في L1 للزر الأول: يخرج منه الطور إلى اللمبة الأولى حين تضغط الزر الأول.', 'M>d2': 'البنفسجي في L1 للزر الثاني: يخرج منه الطور إلى اللمبة الثانية حين تضغط الزر الثاني.', 'K>d2': 'البرتقالي في L1 للزر الثاني: تعمل اللمبة الأولى، لكن بالزر الثاني.', 'M>d1': 'البنفسجي في L1 للزر الأول: تعمل اللمبة الثانية، لكن بالزر الأول.' },
  judge: doubleVerdict,
  fault({ g, w, R, ds: [d], at, back }, v) {
    const show = () => { const q = double(at, d.on, d.on2); R.lamp(q.k, 0); R.lamp(q.m, 1); }; w.dimTo(0.55); R.view(); show();
    [['نضغط الزر الأول وحده…', 1, 0], ['نضغط الزر الثاني وحده…', 0, 1], ['نضغط الزرين معًا…', 1, 1]].forEach(([t, a, b], i) => w.wait(1 + i * 1.1, () => { d.set(!!a); d.set2(!!b); g.sound('rocker'); show(); g.say(t); })); w.wait(4.6, () => { g.sound('warn'); g.fail(v, back); });
  },
  test({ g, w, R, ds: [d], at }) {
    const used = new Set(); let done = false; w.xray(1); g.say('اضغط كل زر وحده، وراقب لمبته.');
    const tap = i => () => { if (done) return; i ? d.set2(!d.on2) : d.set(!d.on); used.add(i); g.sound('rocker'); const q = double(at, d.on, d.on2); R.lamp(q.k, 0); R.lamp(q.m, 1); R.live([...(q.k || q.m ? ['L'] : []), ...(q.k ? ['K', 'N1'] : []), ...(q.m ? ['M', 'N2'] : [])]);
      g.say(q.k && q.m ? 'اللمبتان مضاءتان، وكل واحدة في طريق مستقل.' : q.k ? 'أضاءت الأولى وحدها. جرّب الزر الآخر.' : q.m ? 'أضاءت الثانية وحدها. جرّب الزر الآخر.' : 'انطفأت اللمبتان.');
      if (used.size === 2 && q.k && q.m) { done = true; g.targets([]); w.wait(2.2, () => { w.xray(0); R.live([]); w.wait(0.5, () => g.win({ title: 'زران ولمبتان', text: 'طور واحد في COM، ومخرج مستقل لكل لمبة، والمحايد مشترك بينهما ولا يمر بالمفتاح.' })); }); } };
    g.targets([{ id: 's0', label: 'الزر الأول', at: () => d.knob().add(v3(-1.5, 0, 0)), tap: tap(0) }, { id: 's1', label: 'الزر الثاني', at: () => d.knob2().add(v3(1.5, 0, 0)), tap: tap(1) }]);
  },
});
/* ---------- ثلاث لمبات: توازٍ وتوالٍ ---------- */
/** حاملات لمبات في السقف. lamps: ‏[{dx, terms}]، cords: ‏[[معرّف، ترتيب اللمبة]]. */
function holders(S, { name, notes, x, z = LZ, lamps, cords, ready }) {
  const d = { name, notes, x, y: 13, nz: z, bulbs: [] }, low = 11.9, high = CY - 1.52;
  const hs = lamps.map(({ dx, terms }) => {
    const n = terms.length, W = n > 2 ? 3.6 : 2.4, r = n > 2 ? 1.95 : 1.4, b = block(terms.map(t => t[1]), n > 2 ? 0.84 : 1.05, 0.75, 0.15), L = bulbOf(), can = rod(r, 1.5, M.white(), [0, 0.75, 0.4], 'y', r * 0.9), body = group(slab(W, 1.5, 0.3, 0.2, M.white(), [0, 0.7, -0.1]), b.g, can, L.g), light = new T.PointLight(0xffd08a, 0, 90, 1.4);
    L.g.scale.setScalar(1.6); light.position.set(x + dx, 12.5, z + 3); S.add(body, light, rod(0.5, 0.03, M.dark(), [x + dx, CY, z], 'y'));
    d.bulbs.push({ lit(k) { L.lit(k); light.intensity = 220 * k; }, at: () => L.g.localToWorld(v3(0, -2, 1.5)), turn(w, out, end) { w.anim(0.9, k => { const t = out ? k : 1 - k; L.g.position.set(0, 0.15 - 1.9 * t, -0.72); }, end); }, home() { L.g.position.set(0, 0.15, -0.72); } });
    return { b, can, body, terms, X: x + dx, n };
  });
  d.cords = cords.map(([id, i]) => { const h = hs[i], mine = cords.filter(c => c[1] === i), q = mine.findIndex(c => c[0] === id) - (mine.length - 1) / 2, [hue, k, nmv] = CORD[id], gap = mine.length > 2 ? 1.3 : 2.3; return Object.assign(cord(S, { root: [h.X + q * 0.28, CY + 0.2, z], home: [h.X + q * gap, 14.7 - (mine.length > 2 && Math.abs(q) < 1 ? 0.25 : 0), z + 0.7], hue, lead: [q * 0.3, -1, 0.1] }), { id, k, name: nmv }); });
  d.holes = hs.flatMap(h => h.terms.map(([id, tag, label], i) => ({ id, tag, label, at: () => spot(h.b, i) }))); d.screws = ready ? [] : hs[0].b.screws; const tight = hs.flatMap(h => h.b.screws).filter(q => !d.screws.includes(q)); d.view = [x - (z - 5) * 0.11, 13, 6.7 + z / 3.08, 8.6 + z / 2.4]; d.set = () => {};
  d.reset = () => { d.screws.forEach(q => q.turn(0)); tight.forEach(q => q.turn(1)); hs.forEach(h => { h.body.position.set(h.X, low, z); h.can.visible = false; }); d.bulbs.forEach(b => { b.home(); b.lit(0); }); d.cords.forEach(c => { c.show(true); c.tip.copy(c.home).add(v3(0, 0.01, 0)); c.dir.copy(c.free); c.at = ''; c.draw(); }); };
  d.lid = (g, w, done) => ({ enter() { g.targets([]); g.say(`${name}: نرفع القاعدة إلى السقف…`); w.view(...d.view); hs.forEach(h => { h.can.visible = true; });
    w.anim(1.4, k => { hs.forEach(h => h.body.position.set(h.X, low + (high - low) * k, z)); d.cords.forEach(c => { c.tip.copy(d.holes.find(h => h.id === c.at).at()); c.slack = 1 - 0.8 * k; c.draw(); }); }, () => { g.sound('snap'); w.wait(0.5, done); }); } });
  return d;
}
/** غرفة فيها مفتاح جاهز وثلاث لمبات موزعة في السقف. كل موضع: ‏[س، بعده عن الجدار]. */
const lampPlan = (A, B, C, row) => { const plan = { frame: [3.6, 1.6, 31, 32], build({ add, run, from, stream, door }) {
  door(-10.6); const Z = -0.8, c = CY + 0.1, up = (y, [x, z], q) => [[0, 1.25, Z], [0, y, Z], [x + q, y, Z], [x + q, y, z], [x + q, c, z]], back = ([x, z], q) => [[P0[0] - 0.3, 0, Z], [P0[0] - 0.3, CY + 0.5, Z], [x + q, CY + 0.5, Z], [x + q, CY + 0.5, z], [x + q, c, z]], link = ([a, za], p, [b, zb], q, y) => [[a + p, c, za], [a + p, y, za], [b + q, y, za], [b + q, y, zb], [b + q, c, zb]];
  const rock = group(slab(1.35, 1.2, 0.34, 0.1, M.white()), slab(0.5, 0.08, 0.02, 0.03, M.orange(), [0, 0.35, 0.34], [], 0.005)); rock.position.set(0, -0.2, 0.85); add(slab(2.9, 3.2, 0.95, 0.3, M.white(), [0, 0, 0], [], 0.1), rock); plan.knob = () => v3(0, -0.2, 1.5); plan.press = k => { rock.rotation.x = k ? 0.13 : -0.13; };
  const ways = [['L', 'L', from(-0.8, -0.5, 14.85)], ['K', 'K', up(CY + 1, A, -0.35)], ...(row ? [['X', 'V', link(A, 0.35, B, -0.35, CY + 1.4)], ['Y', 'B', link(B, 0.35, C, -0.35, CY + 1.8)], ['N', 'N', back(C, 0.35)]] : [['N', 'N', back(A, 0.35)], ['J', 'K', link(A, -0.1, B, -0.35, CY + 1.4)], ['O', 'N', link(A, 0.1, B, 0.1, CY + 0.9)], ['I', 'K', link(B, -0.1, C, -0.3, CY + 1.4)], ['H', 'N', link(B, 0.35, C, 0.3, CY + 0.9)]])];
  for (const [n, h, p] of ways) { run(0.2, M.std(HUES[h]), p); stream(n, h === 'N' ? BLU : YEL, p.map(q => [q[0], q[1], q[2] + 0.4]), h === 'N'); }
} }; return plan; };
const rowGame = row => (g, w) => {
  const A = [2.6, 5], B = [8.4, 16], C = [14.2, 6.5], at3 = i => ({ x: [A, B, C][i][0], z: [A, B, C][i][1] }), plan = lampPlan(A, B, C, row), net = at => Object.entries(at).map(([t, c]) => [t.slice(0, 2), { K: 'P', N: 'Q' }[c] || c[0]]), ALL = row ? ['L', 'K', 'X', 'Y', 'N'] : ['L', 'K', 'J', 'I', 'H', 'O', 'N'];
  const show = (ds, at, out = -1) => { const { k } = lampRow(net(at), out); ds.flatMap(d => d.bulbs).forEach((b, i) => b.lit(k[i] < 0.9 ? Math.sqrt(k[i]) * 0.55 : 1)); return k; };
  const four = q => [['A' + q, 'L', 'الطرف L'], ['A' + q + 'x', 'L', 'الطرف L الثاني'], ['B' + q, 'N', 'الطرف N'], ['B' + q + 'x', 'N', 'الطرف N الثاني']], ORD = ['الأولى', 'الثانية', 'الثالثة'];
  const two = q => [['A' + q, 'L', `الطرف L في اللمبة ${ORD[q - 1]}`], ['B' + q, 'N', `الطرف N في اللمبة ${ORD[q - 1]}`]], both = (k, t, m) => Object.fromEntries(['', 'x'].map(q => [`${k}>${t}${q}`, m]));
  return circuit(g, w, {
    plan, feed: 0, show: ALL,
    stations: row ? [[['K', 'X1'], 'البرتقالي: قادم من المفتاح\nالبنفسجي: ذاهب إلى الثانية'], [['X2', 'Y1'], 'البنفسجي: قادم من الأولى\nالأسود: ذاهب إلى الثالثة'], [['Y2', 'N'], 'الأسود: قادم من الثانية\nالأزرق: يعود إلى المصدر']].map(([c, t], i) => ({ kind: 'lamps', ready: i > 0, name: `اللمبة ${ORD[i]}`, ...at3(i), lamps: [{ dx: 0, terms: two(i + 1) }], cords: c.map(id => [id, 0]), notes: [[t, 0, 4.5, 'src']] }))
      : [{ kind: 'lamps', name: 'اللمبة الأولى', ...at3(0), lamps: [{ dx: 0, terms: four(1) }], cords: [['K', 0], ['J1', 0], ['O1', 0], ['N', 0]], notes: [['البرتقالي الأول: قادم من المفتاح\nوالثاني: ذاهب إلى اللمبة الثانية\nوالأزرقان: راجعان', 0, 4.6, 'src'], ['L وL متصلان من الداخل\nوكذلك N وN', 2.2, -1.5]] },
        { kind: 'lamps', ready: true, name: 'اللمبة الثانية', ...at3(1), lamps: [{ dx: 0, terms: four(2) }], cords: [['J2', 0], ['I1', 0], ['H1', 0], ['O2', 0]], notes: [['الطرفيان: من اللمبة الأولى\nوالأوسطان: إلى الثالثة', 0, 4.4, 'src']] },
        { kind: 'lamps', ready: true, name: 'اللمبة الثالثة', ...at3(2), lamps: [{ dx: 0, terms: two(3) }], cords: [['I2', 0], ['H2', 0]], notes: [['السلكان قادمان\nمن اللمبة الثانية', 0, 4.4, 'src']] }],
    intro: row ? 'ثلاث لمبات على التوالي: طريق واحد يمر بها واحدة بعد أخرى ثم يعود. راقب ما يحدث لشدة الإضاءة، ولماذا لا نوصّل لمبات البيت هكذا.' : 'ثلاث لمبات على التوازي: لكل لمبة طريقها الخاص بين الطور والمحايد. وهكذا توصَّل لمبات البيت. والمفتاح جاهز في مكانه.',
    notes: [['من الطبلون', -4.6, 12.4, 0, 'src'], ['المفتاح', 3.8, 0], ...[A, B, C].map(([x, z], i) => [`${i + 1}`, x, 7.8, z])],
    why: row ? { 'K>A1': 'البرتقالي في L الأولى: منه يدخل الطور إلى أول لمبة.', 'X>B1': 'البنفسجي في N الأولى: التيار الخارج من اللمبة الأولى لا يعود إلى المصدر، بل يكمل إلى الثانية.', 'X>A2': 'البنفسجي في L الثانية: يدخل إليها التيار نفسه الذي مر بالأولى.', 'Y>B2': 'الأسود في N الثانية: يحمل التيار نفسه إلى الثالثة.', 'Y>A3': 'الأسود في L الثالثة: وصلها التيار بعد أن مر باللمبتين.', 'N>B3': 'الأزرق في N الثالثة: يعود التيار إلى المصدر بعد أن مر باللمبات الثلاث.' }
      : { ...both('K', 'A1', 'البرتقالي في L: منه يدخل الطور. والطرفان L متصلان، فيخرج الطور من الآخر إلى اللمبة الثانية.'), ...both('J', 'A1', 'البرتقالي الثاني في L: يأخذ الطور كاملًا إلى الثانية قبل أن يمر بفتيل الأولى.'), ...both('N', 'B1', 'الأزرق في N: يعيد تيار اللمبات الثلاث إلى المصدر.'), ...both('O', 'B1', 'الأزرق الآخر في N: يصل به محايد اللمبة الثانية.'), ...both('J', 'A2', 'البرتقالي في L: وصل الطور إلى الثانية بجهد المصدر كاملًا.'), ...both('I', 'A2', 'البرتقالي الآخر في L: يكمل بالطور إلى الثالثة.'), ...both('O', 'B2', 'الأزرق في N: يعود به تيار الثانية إلى الأولى ثم المصدر.'), ...both('H', 'B2', 'الأزرق الآخر في N: يصل به محايد الثالثة.'), 'I>A3': 'البرتقالي في L: وصل الطور إلى الثالثة بجهد المصدر كاملًا.', 'H>B3': 'الأزرق في N: يعود تيار الثالثة، فصار لكل لمبة طريق.' },
    judge: at => (row ? seriesVerdict : parallelVerdict)(net(at)),
    fault({ g, w, R, ds, at, back }, v) {
      w.dimTo(0.55); plan.press(false); R.view(); w.wait(1.4, () => { g.say('نشغّل المفتاح…'); plan.press(true); g.sound('rocker');
        if (v.kind === 'latent') { g.sound('bang'); g.flash(); w.spark(v3(A[0], 12.6, A[1] + 1.5), 'bang'); w.lights(0); w.wait(0.5, () => g.sound('breaker')); g.fail(v, back); return; }
        show(ds, at); w.wait(1.6, () => { g.sound('warn'); g.fail(v, back); }); });
    },
    test({ g, w, R, ds, at }) {
      const bulbs = ds.flatMap(d => d.bulbs), flow = out => R.live(out < 0 ? ALL : row ? [] : out === 2 ? ['L', 'K', 'J', 'O', 'N'] : ALL); w.xray(1); plan.press(false); g.say('اضغط المفتاح.');
      const pull = i => () => { g.targets([]); show(ds, at, i); flow(i); g.sound('turn'); bulbs[i].turn(w, true, () => g.say(row ? 'انطفأت كلها! الطريق واحد، فإذا انقطع عند لمبة انقطع عن الجميع.' : 'انطفأت التي فككتها وحدها، والأخريان تعملان بكامل إضاءتهما، لأن لكل لمبة طريقًا مستقلًا.', ['أعد اللمبة', () => { g.say('…'); g.sound('turn'); bulbs[i].turn(w, false, () => { g.sound('tight'); show(ds, at); flow(-1); w.wait(1, () => { w.xray(0); R.live([]); g.win(row ? { title: 'التوالي: طريق واحد', text: 'تقاسمت اللمبات الجهد فخفتت الإضاءة، وعطل واحدة يطفئ الجميع. لهذا لا تُوصل لمبات البيت على التوالي.' } : { title: 'التوازي: طريق لكل لمبة', text: 'كل لمبة تأخذ الجهد كاملًا، وعطل واحدة لا يؤثر في غيرها. لهذا تُوصل لمبات البيت ومقابسه على التوازي.' }); }); }); }])); };
      g.targets([{ id: 'rocker', label: 'المفتاح', big: true, at: plan.knob, tap() { plan.press(true); g.sound('rocker'); show(ds, at); flow(-1); g.say(row ? 'أضاءت بضوء خافت: الجهد انقسم بينها، فلكل لمبة ثلثه. الآن فك أي لمبة.' : 'أضاءت بكامل الشدة: كل لمبة تأخذ الجهد كاملًا. الآن فك أي لمبة.'); g.targets(bulbs.map((b, i) => ({ id: 'b' + i, label: `فك اللمبة ${ORD[i]}`, big: true, at: b.at, tap: pull(i) }))); } }]);
    },
  });
};
/* ---------- الحمام: مفتاح السحب ومروحة الشفط ---------- */
const lookUp = (x, z) => [x - (z - 5) * 0.11, 13, 6.7 + z / 3.08, 8.6 + z / 2.4];
/** غطاء مفتاح السحب بحبله. tug: شدّة على الحبل. */
function pullCap() {
  const rope = group(rod(0.05, 13, M.std(0xf2efe6), [0.8, -6.9, 0], 'y'), rod(0.2, 0.9, M.orange(), [0.8, -13.7, 0], 'y', 0.34)), g = group(rod(1.75, 0.9, M.white(), [0, 0, 0], 'y', 1.45), rod(1.98, 0.25, M.white(), [0, 0.55, 0], 'y'), rod(0.16, 0.12, M.steel(), [0.8, -0.48, 0], 'y'), rope);
  return { g, knob: () => rope.localToWorld(v3(0.8, -13.7, 0.5)), tug(w, end) { w.anim(0.45, k => { rope.position.y = -0.8 * Math.sin(k * Math.PI); }, end); } };
}
/** مفتاح السحب: قاعدة دائرية في السقف، تُرى أطرافها من تحت. */
function pullDev(S, { name, notes, x, z, terms, cords }) {
  const low = 11.9, high = CY - 0.12, b = gear('end'), body = group(rod(1.95, 0.22, M.white(), [0, 0, -0.06]), ...[-1.5, 1.5].map(q => rod(0.16, 0.03, M.steel(), [q, 0, 0.07])), b.g), cap = pullCap(), d = { name, notes, x, y: 13, nz: z, cap, screws: b.screws.slice(0, 2), view: lookUp(x, z), set() {} }; S.add(body, cap.g, rod(0.5, 0.03, M.dark(), [x, CY, z], 'y'));
  d.cords = cords.map((id, i) => { const q = i - (cords.length - 1) / 2, [hue, k, nmv] = CORD[id]; return Object.assign(cord(S, { root: [x + q * 0.32, CY + 0.2, z], home: [x + q * 2.6, 14.6, z + 1.2], hue, lead: [q * 0.3, -1, 0.35] }), { id, k, name: nmv }); });
  d.holes = terms.map(([id, tag, label], i) => ({ id, tag, label, at: () => spot(b, i), dir: () => aim(b, i) }));
  d.reset = () => { b.screws.forEach(q => q.turn(0)); body.position.set(x, low, z); body.rotation.x = 0; cap.g.visible = false; d.cords.forEach(c => { c.show(true); c.tip.copy(c.home).add(v3(0, 0.01, 0)); c.dir.copy(c.free); c.at = ''; c.draw(); }); };
  d.mount = k => { body.position.set(x, low + (high - low) * k, z); body.rotation.x = Math.PI / 2 * Math.min(1, k * 1.3); body.updateMatrixWorld(true); d.cords.forEach(c => { const h = d.holes.find(h => h.id === c.at); c.tip.copy(h.at()); c.dir.copy(h.dir()); c.slack = 1 - 0.9 * k; c.draw(1); }); };
  d.lid = (g, w, done) => ({ enter() { g.targets([]); g.say(`${name}: نقلبه إلى أسفل ونثبّته في السقف…`); w.view(...d.view);
    w.anim(1.8, d.mount, () => { g.sound('snap'); cover(g, w, '', 'اسحب الغطاء بحبله إلى القاعدة.', cap.g, [x + 1.4, 10.6, z + 1], [x, CY - 1.25, z], () => d.view, done).enter(); }); } });
  return d;
}
/** مروحة الشفط مفتوحة: إطار، وعلبة الريش والمحرك، وكتلة الأطراف أسفلها. الأسلاك تخرج من فتحة في الجدار تحت الكتلة. */
function fanDev(S, { name, notes, x, y, terms, cords }) {
  const f = fanBody(), d = { name, notes, x, y, view: [x, y - 1.2, 7.8, 10], screws: f.b.screws, set() {}, spin: f.spin }; f.g.position.set(x, y, 0); S.add(f.g, f.lid);
  d.cords = cords.map((id, i) => { const q = i - (cords.length - 1) / 2, [hue, k, nmv] = CORD[id]; return Object.assign(cord(S, { root: [x + q * 0.28, y - 2.8, -0.3], home: [x + q * 1.75, y - 4.7 - (i % 2) * 0.25, 1.3], hue, lead: [q * 0.35, -0.35, 1], free: [q * 0.5, -0.75, 0.5] }), { id, k, name: nmv }); });
  d.holes = terms.map(([id, tag, label], i) => ({ id, tag, label, at: () => spot(f.b, i), dir: () => aim(f.b, i) }));
  d.reset = () => { f.stop(); d.screws.forEach(q => q.turn(0)); f.lid.visible = false; d.cords.forEach(c => { c.show(true); c.tip.copy(c.home).add(v3(0, 0.01, 0)); c.dir.copy(c.free); c.at = ''; c.draw(); }); }; d.stop = f.stop;
  d.lid = (g, w, done) => ({ enter() { w.anim(0.6, k => d.cords.forEach(c => { c.slack = 1 - 0.7 * k; c.draw(1); })); cover(g, w, '', 'اسحب غطاء المروحة.', f.lid, [x + 1.4, y - 6.2, 2], [x, y, 0.75], () => d.view, done).enter(); } });
  return d;
}
function fanBody() {
  const b = block(['L', 'T', 'N'], 0.98, 0, 0.12, M.navy(), true), hub = M.std(0x3a4350), rotor = group(rod(0.62, 0.5, hub), rod(0.4, 0.08, M.orange(), [0, 0, 0.27])), C = [0, 0.75]; b.g.scale.setScalar(0.88); b.g.position.y = -1.98;
  for (let i = 0; i < 6; i++) { const q = slab(0.8, 1.3, 0.05, 0.25, M.std(0xdfe6ea), [0, 1.15, 0], [], 0.02), a = group(q); q.rotation.y = 0.55; a.rotation.z = i * Math.PI / 3; rotor.add(a); } rotor.position.set(...C, 0.5);
  const ring = new T.Mesh(new T.TorusGeometry(2.06, 0.13, 12, 48), M.white()); ring.position.set(...C, 0.62); const g = group(slab(5.2, 6.4, 0.1, 0.25, M.white(), [0, 0, 0]), slab(5.4, 6.6, 0.75, 0.35, M.white(), [0, 0, 0.02], [[0, 0, 5, 6.2, 0.25]], 0.05), rod(2.05, 0.06, M.dark(), [...C, 0.14]), ...[0, 1, 2].map(i => { const q = slab(0.18, 4.1, 0.08, 0.02, M.std(0xcfd4d6), [...C, 0.17]); q.rotation.z = i * Math.PI / 3; return q; }), ring, rotor, rod(0.42, 0.03, M.dark(), [0, -2.8, 0.13]), b.g);
  const lid = group(slab(5.6, 6.8, 0.75, 0.4, M.white(), [0, 0, 0], [1.9, 1.3, 0.7, 0.1, -0.5].map(q => [0, q, 3.9, 0.36, 0.15]), 0.1), slab(1.5, 0.3, 0.03, 0.1, M.std(0xd9d5ca), [0, -2.4, 0.76], [], 0.01)); let on = false;
  return { b, g, lid, stop() { on = false; }, spin(w) { if (on) return; on = true; const turn = () => { if (!on) return; const a = rotor.rotation.z; w.anim(1, k => { rotor.rotation.z = a - k * 11; }, w.still ? undefined : turn); }; turn(); } };
}
const PL = [-0.4, 6], BLB = [6, 8], FN = [13.2, 9.6], TILE = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'); k.fillStyle = '#b9c4c6'; k.fillRect(0, 0, 128, 128); k.fillStyle = '#e3eced'; k.fillRect(3, 3, 122, 122); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(27, 12); return t; };
/** الحمام: بلاط ومغسلة ومرآة. fan: مفتاح السحب واللمبة جاهزان، والأسلاك تكمل إلى المروحة. */
const bathPlan = fan => { const plan = { frame: [3.4, 1.6, 31, 32], build({ add, run, stream, flat, door, bulbAt, glassy }) {
  const Z = -0.8, c = CY + 0.1, [px, pz] = PL, [bx, bz] = BLB, [fx, fy] = FN; door(-10.6);
  add(flat(70, CY - FY, glassy(M.std(0xffffff, { roughness: 0.35, map: TILE() })), [15.6, (CY + FY) / 2, 0.02], 0), slab(6.2, 0.9, 4, 0.3, M.white(), [6, -4.4, 0.05], [], 0.15), rod(0.55, 8.6, M.white(), [6, FY + 4.6, 1.6], 'y'), slab(5.2, 7, 0.15, 0.4, M.std(0xbfd6e0, { roughness: 0.05, metalness: 0.6 }), [6, 1.8, 0.1]), rod(0.16, 1.2, M.steel(), [6, -3.4, 0.9], 'y'), rod(0.13, 1.3, M.steel(), [6, -2.9, 1.5]));
  const drop = (y, [x, z], q) => [[P0[0] - 0.8, 0, Z], [P0[0] - 0.8, y, Z], [x + q, y, Z], [x + q, y, z], [x + q, c, z]], ways = [['L', 'L', drop(CY + 1, PL, -0.35)], ['K', 'K', [[px + 0.35, c, pz], [px + 0.35, CY + 1.4, pz], [bx - 0.35, CY + 1.4, pz], [bx - 0.35, CY + 1.4, bz], [bx - 0.35, c, bz]]], ['N', 'N', drop(CY + 0.5, BLB, 0.35).map((q, i) => i < 2 ? [q[0] + 0.5, q[1], q[2]] : q)]];
  if (fan) ways.push(['FL', 'L', [[px - 0.35, CY + 1.9, pz], [fx - 0.45, CY + 1.9, pz], [fx - 0.45, CY + 1.9, Z], [fx - 0.45, fy - 2.8, Z]]], ['FT', 'K', [[bx - 0.1, c, bz], [bx - 0.1, CY + 1.4, bz], [fx, CY + 1.4, bz], [fx, CY + 1.4, Z], [fx, fy - 2.8, Z]]], ['FN', 'N', [[bx + 0.35, CY + 0.5, bz], [fx + 0.45, CY + 0.5, bz], [fx + 0.45, CY + 0.5, Z], [fx + 0.45, fy - 2.8, Z]]]);
  for (const [n, h, p] of ways) { run(0.2, M.std(HUES[h]), p); stream(n, h === 'N' ? BLU : YEL, p.map(q => [q[0], q[1], q[2] + 0.4]), h === 'N'); }
  if (!fan) return; plan.cap = pullCap(); plan.cap.g.position.set(px, CY - 1.25, pz); add(plan.cap.g, rod(1.95, 0.7, M.white(), [px, CY - 0.35, pz], 'y')); return bulbAt(bx, bz);
} }; return plan; };
const pullGame = (g, w) => { const plan = bathPlan(false), net = pullState; return circuit(g, w, {
  plan, feed: 0, show: ['L', 'K', 'N'],
  stations: [{ kind: 'pull', name: 'مفتاح السحب', x: PL[0], z: PL[1], terms: [['p0', 'COM', 'الطرف COM'], ['p1', 'L1', 'الطرف L1'], ['p2', 'L2', 'الطرف L2']], cords: ['K1', 'L'], notes: [['البني: من القاطع\nالبرتقالي: إلى اللمبة', 0, 4.6, 'src'], ['قاعدة المفتاح من تحت\nL2 يبقى فارغًا: يُستعمل\nللتحكم من مكانين', 0.6, -2.5]] },
    { kind: 'lamps', name: 'لمبة الحمام', x: BLB[0], z: BLB[1], lamps: [{ dx: 0, terms: [['A', 'L', 'طرف اللمبة L'], ['B', 'N', 'طرف اللمبة N']] }], cords: [['K2', 0], ['N', 0]], notes: [['البرتقالي: قادم من المفتاح\nالأزرق: يعود إلى المصدر', 0, 4.5, 'src']] }],
  intro: 'في الحمام يد مبللة وبخار، فيوضع المفتاح في السقف بعيدًا عن اليد، ويتدلى منه حبل عازل. المسار كأي مفتاح: من القاطع إلى المفتاح، ثم اللمبة، ثم يعود بالمحايد.',
  notes: [['من الطبلون', -5.4, 13.6, 0, 'src'], ['مفتاح السحب', PL[0] - 0.4, 6.6, PL[1]], ['اللمبة', BLB[0], 7.8, BLB[1]]],
  why: { 'L>p0': 'البني في COM، أي الطرف المشترك: منه يدخل الطور، وشدّة الحبل تصله بـL1 أو تفصله. والمفتاح يقطع الطور فقط، فلا يدخله المحايد.', 'K>p1': 'البرتقالي في L1: يخرج منه الطور إلى اللمبة بعد الشدّة.', 'K>p2': 'البرتقالي في L2: تعمل اللمبة أيضًا، لكن المعتاد L1، ويُترك L2 للتحكم من مكانين.', 'K>p0': 'البرتقالي في COM: يعمل إن كان البني في L1، لكن المعتاد أن يدخل المصدر من COM.', 'K>A': 'البرتقالي في L: الطور القادم من المفتاح يصل إلى نقطة الوسط في اللمبة.', 'N>B': 'الأزرق في N: يعود التيار إلى المصدر، فتكتمل الدائرة.' },
  judge: pullVerdict,
  fault({ g, w, R, ds, at, back }, v) { const cap = ds[0].cap; w.dimTo(0.55); R.view(); ds[0].mount(1); cap.g.visible = true; cap.g.position.set(PL[0], CY - 1.25, PL[1]); cap.g.rotation.z = 0; let on = false;
    for (let i = 0; i < 2; i++) w.wait(1.2 + i * 1.3, () => { g.say('نشدّ الحبل…'); on = !on; cap.tug(w); g.sound('rocker'); ds[1].bulbs[0].lit(pullState(at, on).lit ? 1 : 0); }); w.wait(4, () => { g.sound(v.kind === 'dead' ? 'dead' : 'warn'); g.fail(v, back); }); },
  test({ g, w, R, ds, at }) { const cap = ds[0].cap; let on = !pullState(at, false).lit ? false : true, n = 0, busy = false; w.xray(1); const show = () => { const q = net(at, on).lit; ds[1].bulbs[0].lit(q ? 1 : 0); R.live(q ? ['L', 'K', 'N'] : []); return q; }; show(); g.say('شدّ الحبل.');
    g.targets([{ id: 'pull', label: 'حبل المفتاح', big: true, at: cap.knob, tap() { if (busy) return; busy = true; cap.tug(w, () => { busy = false; }); g.sound('rocker'); on = !on; const lit = show(); n++; if (n >= 3 && lit) { g.targets([]); w.wait(1, () => { w.xray(0); R.live([]); g.win({ title: 'مفتاح السحب جاهز', text: 'شدّة تضيء وشدّة تطفئ، واليد لا تلمس إلا حبلًا عازلًا. ومع ذلك يوضع المفتاح بعيدًا عن رذاذ الدش، حسب قواعد بلدك.' }); }); } else g.say(lit ? 'أضاءت. شدّه مرة ثانية.' : 'انطفأت. شدّه مرة أخيرة.'); } }]); },
}); };
const fanGame = (g, w) => { const plan = bathPlan(true); return circuit(g, w, {
  plan, feed: 0, show: ['L', 'K', 'N', 'FL', 'FT', 'FN'],
  stations: [{ kind: 'fan', name: 'مروحة الشفط', x: FN[0], y: FN[1], terms: [['f0', 'L', 'الطرف L الدائم'], ['f1', 'T', 'طرف المؤقت T'], ['f2', 'N', 'الطرف N']], cords: ['L', 'F', 'N'], notes: [['علبة الريش والمحرك', 0, 4.1], ['البني: طور دائم\nالبرتقالي: من مفتاح اللمبة\nالأزرق: محايد', 0.3, -5.6, 'src']] }],
  intro: 'مروحة تسحب البخار من الحمام وفيها مؤقت. يصلها طور دائم لتعمل، وطور من مفتاح اللمبة ليخبرها متى تبدأ، ومحايد يعيد التيار. فتبقى تدور قليلًا بعد إطفاء الإضاءة.',
  notes: [['من الطبلون', -5.4, 13.6, 0, 'src'], ['مفتاح السحب', PL[0] - 0.4, 6.6, PL[1]], ['المروحة', FN[0], 4.8, 1]],
  why: { 'L>f0': 'البني في L: طور دائم من قبل المفتاح، ليبقى للمحرك مصدر بعد إطفاء الإضاءة.', 'F>f1': 'البرتقالي في T: طور يأتي من مفتاح اللمبة، فيبدأ المؤقت حين تضيء. وقد يُكتب SL أو LT.', 'N>f2': 'الأزرق في N: يعيد التيار إلى المصدر. ولا سلك أرضي هنا، لأن هذه المروحة معزولة عزلًا مزدوجًا. فإن وجدت في مروحتك طرف أرضي فوصّله.', 'F>f0': 'البرتقالي في L: صار مصدر المحرك ينقطع مع المفتاح. أكمل لترى ما يحدث.', 'L>f1': 'البني في T: صار المؤقت يتلقى إشارة دائمة. أكمل لترى ما يحدث.' },
  judge: fanVerdict,
  fault({ g, w, R, ds: [d], back }, v) { w.dimTo(0.55); R.view(); w.wait(1.2, () => { g.say('نضيء اللمبة…'); plan.cap.tug(w); g.sound('rocker'); R.lamp(1); if (v.runs) { d.spin(w); g.sound('fan'); } }); w.wait(3.2, () => { g.say('ونطفئها…'); plan.cap.tug(w); g.sound('rocker'); R.lamp(0); d.stop(); }); w.wait(4.6, () => { g.sound('warn'); g.fail(v, back); }); },
  test({ g, w, R, ds: [d] }) { w.xray(1); let on = false; g.say('شدّ الحبل لتضيء اللمبة.');
    const tap = () => { on = !on; plan.cap.tug(w); g.sound('rocker'); R.lamp(on ? 1 : 0); if (on) { d.spin(w); g.sound('fan'); R.live(['L', 'K', 'N', 'FL', 'FT', 'FN']); g.say('أضاءت اللمبة ودارت المروحة معها. الآن شدّه لتطفئ اللمبة.'); return; }
      g.targets([]); R.live(['FL', 'FN']); g.sound('fan'); g.say('انطفأت اللمبة والمروحة ما زالت تدور: الطور الدائم يغذيها، والمؤقت يعدّ.'); let n = 5; const count = () => { g.meter(`${n}`, 'المؤقت', 1); if (n-- > 0) w.wait(0.9, count); else { g.meter(); d.stop(); w.xray(0); R.live([]); w.wait(0.8, () => g.win({ title: 'المروحة جاهزة', text: 'المؤقت يعطيها وقتًا لطرد البخار الباقي، وفي الواقع دقائق يحددها ضبطها. ولأن طورها دائم فإطفاء اللمبة لا يعزلها: افصل القاطع قبل تنظيفها أو فتحها.' })); } }; count(); };
    g.targets([{ id: 'pull', label: 'حبل المفتاح', big: true, at: plan.cap.knob, tap }]); },
}); };
/* ---------- عدة مقابس على دائرة واحدة ---------- */
/** سلكان من لون واحد يدخلان الطرف نفسه: القادم والذاهب. */
function twinCord(S, o, two) {
  const a = cord(S, o); if (!two) return a; const [x, y, z] = o.root, m = cord(S, { ...o, root: [x + 0.12, y - 0.42, z] }), draw = a.draw, show = a.show;
  a.draw = f => { draw(f); m.tip.copy(a.tip).add(v3(0.2, 0, 0.04)); m.dir.copy(a.dir); m.slack = a.slack; m.draw(f); }; a.show = k => { show(k); m.show(k); }; return a;
}
function outletDev(S, { name, notes, x, two, ready, n, usb }) {
  const { b, fix, back, mod, lid, leds, plug } = outlet(false), d = { name, notes, x, y: 0, view: [x, -1.9, 6.4, 9.2], screws: ready ? [] : b.screws, set() {}, plug, leds }; S.add(backbox(3.5, 3.5, 1.7, x, 0), mod, lid, plug);
  if (usb) { d.ports = [-0.62, 0.62].map(q => v3(x + q, 1.35, 1.1)); for (const q of [-0.62, 0.62]) lid.add(slab(0.78, 0.42, 0.02, 0.04, M.dark(), [q, 1.35, 0.9], [], 0.005), slab(0.56, 0.12, 0.02, 0.01, M.std(0x2f7fe0), [q, 1.42, 0.92], [], 0.005)); lid.add(words('USB', 0.8, [0, 1.75, 0.92])); back.add(slab(2.7, 0.62, 0.75, 0.08, M.navy(), [0, -1.72, 0.3]), words('230V~  5V⎓', 2.2, [0, -1.72, 1.07], '#ffffff')); }
  const word = { L: 'البني', E: 'الأخضر والأصفر', N: 'الأزرق' };
  d.cords = ['L', 'E', 'N'].map((h, i) => Object.assign(twinCord(S, { root: [x + (i - 1) * 0.4, 0.7, -1.6], home: [x + (i - 1) * 1.85, -1.35 - (i % 2) * 0.3, 1.1], hue: h, lead: [(i - 1) * 0.35, 0.25, 1] }, two), { id: h, k: h, name: two ? `زوج ${word[h]}` : `السلك ${word[h]}` }));
  d.holes = [['L', 'الطرف L'], ['E', 'طرف الأرضي'], ['N', 'الطرف N']].map(([h, label], i) => ({ id: `T${h}${n}`, tag: TAG[`T${h}`], label, at: () => spot(b, i) })); d.mid = p => { back.updateWorldMatrix(true, false); return back.localToWorld(v3(...p)); };
  d.lamp = k => leds.forEach(m => { m.emissive.set(k ? 0x35ff70 : 0); m.emissiveIntensity = 2.2; });
  d.reset = () => { b.screws.concat(fix).forEach(q => q.turn(0)); if (ready) b.screws.forEach(q => q.turn(1)); fix.forEach(q => { q.visible = false; }); lid.visible = plug.visible = false; d.lamp(0); mod.position.set(x, -4.05, 0.8); mod.rotation.set(0, Math.PI, 0); d.cords.forEach(c => { c.show(true); c.tip.copy(c.home).add(v3(0, 0.01, 0)); c.dir.copy(c.free); c.at = ''; c.draw(); }); };
  d.lid = (g, w, done) => ({ enter() { g.targets([]); g.say(`${name}: ندخله في علبته…`); w.view(...d.view); w.wait(0.6, () => tuck(w, mod, v3(x, 0, 0.09), d.cords.map(c => { const h = d.holes.find(h => h.id === c.at); return [c, h.at]; }), p => { mod.rotation.y = Math.PI * (1 - p); }, () => { g.sound('snap'); fix.forEach(q => { q.visible = true; q.turn(1); });
    if (!ready) cover(g, w, '', `اسحب غطاء ${name}.`, lid, [x + 0.3, -5.2, 1.2], [x, 0, 0.2], () => d.view, done).enter(); else { lid.visible = true; lid.rotation.z = 0; w.anim(0.6, k => lid.position.set(x, -5 * (1 - k), 0.2 + 2 * (1 - k)), () => { g.sound('snap'); w.wait(0.3, done); }); } })); } });
  return d;
}
const SX = [1, 8.5, 16], chainPlan = { frame: [6.6, 1.6, 28, 32], build({ add, run, from, stream, door }) {
  door(-10.6); ['L', 'N', 'E'].forEach((h, i) => { const pts = [from(1.15 + i * 0.45, SX[0] - 0.45 + i * 0.45, 12.85 - i * 0.45, -1.2, -4.4), ...[0, 1].map(j => [[SX[j] + 1.3, -5.6 - i * 0.45, -1], [SX[j + 1] - 1.3, -5.6 - i * 0.45, -1]])]; pts.forEach((p, j) => { run(0.2, M.std(HUES[h]), p); stream('s' + (j + 1), h === 'N' ? BLU : h === 'E' ? GRN : YEL, p.map(q => [q[0], q[1], q[2] + 0.4]), h === 'N', h === 'E'); }); });
} };
const chainGame = (g, w) => { const ORD = ['الأول', 'الثاني', 'الثالث'], at3 = i => (SX[i] - SX[1]) * 1.6; return circuit(g, w, {
  plan: chainPlan, feed: 1, o: [SX[1], SOCK[1]], k: 1.6, show: ['s1', 's2', 's3'],
  stations: ORD.map((t, i) => ({ kind: 'outlet', n: i, name: `المقبس ${t}`, x: at3(i), two: i < 2, ready: i > 0, notes: [[i < 2 ? `من كل لون سلكان:\nقادم من ${i ? 'الأول' : 'الطبلون'}، وذاهب إلى ${i ? 'الثالث' : 'الثاني'}` : 'آخر مقبس:\nسلك واحد من كل لون', 0.9, 2.6, 'src']] })),
  intro: 'ثلاثة مقابس على قاطع واحد. يدخل السلك المقبس الأول، ومن الأطراف نفسها يخرج سلك إلى الثاني، ثم الثالث. وهكذا يأخذ كل مقبس الجهد كاملًا.',
  notes: [['من الطبلون', -2.6, 9.6, 0, 'src'], ...SX.map((x, i) => [`${i + 1}`, x, -11.2])],
  why: Object.fromEntries([0, 1, 2].flatMap(i => { const e = i < 2 ? ' السلكان في الطرف نفسه: واحد يغذي هذا المقبس، والآخر يكمل إلى التالي.' : ' وهنا تنتهي الدائرة، فلا سلك يخرج.'; return [[`L>TL${i}`, 'البني في L: الطور.' + e], [`E>TE${i}`, 'الأخضر والأصفر في الأرضي: الحماية يجب أن تصل إلى كل مقبس دون انقطاع.'], [`N>TN${i}`, 'الأزرق في N: المحايد الراجع.' + e]]; })),
  judge: chainVerdict,
  fault({ g, w, ds, back }, v) { const d = ds[v.at]; w.view(...d.view); w.wait(1.4, () => { const E = d.mid([0, 1.5, 1]); if (v.kind === 'shock') { g.sound('zap'); g.flash(); w.dimTo(0.75); w.spark(E, 'arc', d.mid([0, -1.7, 1.1])); } else if (v.kind === 'trip') { g.sound('bang'); g.flash(); w.spark(E, 'bang'); w.lights(0); w.wait(0.5, () => g.sound('breaker')); } else { g.sound('warn'); w.dimTo(0.35); w.spark(d.mid([-0.95, 1.5, 1])); } g.fail(v, back); }); },
  test({ g, w, R, ds }) { const seen = new Set(); w.xray(1); R.live(['s1', 's2', 's3']); g.say('المس كل مقبس لتفحصه.');
    const list = () => g.targets(ds.map((d, i) => ({ id: 'p' + i, label: d.name, big: true, at: () => v3(d.x, 0, 1.5), tap: () => check(d, i) })).filter((_, i) => !seen.has(i)));
    const loose = () => { g.notes(['السلك المرتخي', () => v3(ds[0].x + 1.5, -3.6, 1), 'src']); g.sound('dead'); R.live(['s1']); ds[1].lamp(0); ds[2].lamp(0); g.say('المقبس الأول يعمل، والثاني والثالث انقطعا، لأن الكهرباء تصل إليهما عبره. لهذا فشدّ البراغي مهم.', ['شدّه من جديد', () => { g.say('…'); g.notes(); g.sound('tight'); R.live(['s1', 's2', 's3']); ds.forEach(d => d.lamp(1)); w.wait(1.2, () => { w.xray(0); R.live([]); g.win({ title: 'ثلاثة مقابس على دائرة', text: 'المقابس على التوازي، فلكل منها الجهد كاملًا. لكنها تتقاسم قاطعًا وسلكًا واحدًا، فإن زاد مجموع أحمالها فصل القاطع.' }); }); }]); };
    const check = (d, i) => { seen.add(i); g.targets([]); d.plug.visible = true; g.say(`نفحص ${d.name}…`); w.anim(0.8, k => d.plug.position.set(d.x + 2 * (1 - k), -3 * (1 - k), 1.05 + 4 * (1 - k)), () => { g.sound('snap'); d.lamp(1); g.sound('beep'); if (seen.size < 3) { g.say(`${d.name} سليم. افحص الباقي.`); list(); } else g.say('الثلاثة تعمل. ماذا لو ارتخى السلك الخارج من المقبس الأول؟', ['أرخِه', loose]); }); };
    list(); },
}); };
/* ---------- الجرس ---------- */
const BL = [-27, 4];
const bellPlan = { wide: true, frame: [-13.6, 1.6, 40, 33], build({ add, run, from, stream, flat, door, glassy }) {
  const out = glassy(M.std(0xc9a77e, { roughness: 0.95 })), part = (x0, x1, y0, y1) => flat(x1 - x0, y1 - y0, out, [(x0 + x1) / 2, (y0 + y1) / 2, 0.02], 0);   // لون الواجهة حول فتحة العلبة
  add(part(-19.4, -1.2, FY, CY), part(1.2, 50, FY, CY), part(-1.2, 1.2, 1.25, CY), part(-1.2, 1.2, FY, -1.25), slab(7, 0.12, 3.4, 0.02, M.std(0x4a5a3c, { roughness: 1 }), [-10.6, FY + 0.1, 1.5])); door(-10.6);
  const way = [['L', 'L', from(-0.8, -0.85, 14.85)], ['N', 'N', from(-0.3, -0.35, 14.35)], ['K', 'K', [[0.35, 1.25, -0.8], [0.35, 16.2, -0.8], [BL[0] - 0.3, 16.2, -0.8], [BL[0] - 0.3, BL[1] + 3.2, -0.8]]], ['N', 'N', [[0.85, 1.25, -0.8], [0.85, 15.6, -0.8], [BL[0] + 0.3, 15.6, -0.8], [BL[0] + 0.3, BL[1] + 3.2, -0.8]]]];
  for (const [n, h, p] of way) { run(0.2, M.std(HUES[h]), p); stream(n, n === 'N' ? BLU : YEL, p.map(q => [q[0], q[1], q[2] + 0.4]), n === 'N'); }
} };
const bellNets = at => [...Object.entries(at).map(([t, c]) => [t, c === 'L' ? 'P' : c === 'N' ? 'Q' : c]), ['K1', 'K2'], ['J', 'N2']];
const bellGame = (g, w) => circuit(g, w, {
  plan: bellPlan, feed: 3, show: ['L', 'K', 'N'],
  stations: [
    { kind: 'push', name: 'مفتاح الجرس', x: 0, y: 0, joint: 'J', terms: [['S1', '1', 'الطرف 1'], ['S2', '2', 'الطرف 2']], cords: ['K1', 'L', 'N'], notes: [['البني: قادم من القاطع\nالبرتقالي: ذاهب إلى الجرس\nالأزرق: راجع إلى القاطع', 0.1, 1.9, 'src'], ['ضاغط: يوصل ما دمت\nتضغطه، ثم يفصل', -0.35, -5.5], ['كونكتور: وصلة\nتجمع السلكين\nالأزرقين N', 2.45, -2.45]] },
    { kind: 'bell', name: 'الجرس', x: BL[0], y: BL[1], terms: [['A', 'L', 'طرف الجرس L'], ['B', 'N', 'طرف الجرس N']], cords: ['K2', 'N2'], notes: [['البرتقالي: قادم من مفتاح الجرس\nالأزرق: يعود إلى المصدر', 0, 4.5, 'src']] },
  ],
  intro: 'مفتاح الجرس خارج الباب، والجرس في السيب. يصل الطور من القاطع إلى المفتاح، ومنه إلى الجرس، ثم يعود بالمحايد إلى المصدر.',
  notes: [['من الطبلون', -19, 12.6, 0, 'src'], ['مفتاح الجرس', 0.2, -5.4], ['الجرس', BL[0], -1], ['خارج البيت', -4, -11.5, 2], ['السيب', -25, -11.5, 4]],
  why: { 'L>S1': 'البني في الطرف 1: الطور يصل إلى الضاغط أولًا، فلا يبلغ الجرس إلا عند الضغط. وطرفا الضاغط متماثلان.', 'L>S2': 'البني في الطرف 2: الطور يصل إلى الضاغط أولًا، فلا يبلغ الجرس إلا عند الضغط. وطرفا الضاغط متماثلان.', 'K>S1': 'البرتقالي في الطرف 1: يحمل الطور من الضاغط إلى الجرس ما دام الإصبع عليه.', 'K>S2': 'البرتقالي في الطرف 2: يحمل الطور من الضاغط إلى الجرس ما دام الإصبع عليه.', 'N>J': 'مفتاح الجرس ليس فيه طرف N، لأنه يقطع الطور فقط. فيُوصل أزرق المصدر بأزرق الجرس في كونكتور (وصلة أسلاك) داخل العلبة خلف المفتاح.', 'K>A': 'البرتقالي في L: الطور القادم من الضاغط يدخل ملف الجرس، فيحرّك المطرقة أو يصدر النغمة.', 'N>B': 'الأزرق في N: يعود التيار من الجرس إلى المصدر، فتكتمل الدائرة.', 'K>B': 'البرتقالي في N: يرن الجرس أيضًا، لكن اتبع الحروف المكتوبة دائمًا.', 'N>A': 'الأزرق في L: يرن الجرس أيضًا، لكن اتبع الحروف المكتوبة دائمًا.' },
  judge: at => bellVerdict(bellNets(at)),
  fault({ g, w, R, ds, back }, v) {
    const [push, bell] = ds, press = () => { g.say('نضغط مفتاح الجرس…'); push.set(true); g.sound('rocker'); };
    if (v.kind === 'short' || v.kind === 'latent') { w.view(...push.view); w.wait(1.4, () => { if (v.kind === 'latent') press(); g.sound('bang'); g.flash(); w.spark(v3(0, -2.2, 2), 'bang'); w.lights(0); w.wait(0.5, () => g.sound('breaker')); g.fail(v, back); }); return; }
    w.dimTo(0.4); w.view(...bell.view);
    if (v.kind === 'stuck') { for (let i = 0; i < 3; i++) w.wait(1 + i * 1.2, () => { g.say('يرن ولا أحد يضغط!'); g.sound('bell'); bell.shake(w); }); w.wait(4.6, () => g.fail(v, back)); return; }
    w.wait(1.2, press); w.wait(2, () => { if (v.kind === 'dead') g.sound('dead'); else { push.set(false); g.sound('zap'); const q = v3(BL[0] - 0.6, BL[1] - 0.6, 1.2); w.spark(q, 'arc', q.clone().add(v3(1.3, -1.4, 0.2))); } g.fail(v, back); });
  },
  test({ g, w, R, ds: [push, bell] }) {
    let n = 0, busy = false; w.xray(1); g.say('اضغط مفتاح الجرس عند الباب.');
    g.targets([{ id: 'push', label: 'مفتاح الجرس', big: true, at: push.knob, tap() { if (busy) return; busy = true; push.set(true); g.sound('rocker'); g.sound('bell'); R.live(['L', 'K', 'N']); bell.shake(w, () => { push.set(false); R.live([]); busy = false; if (++n < 2) g.say('رنّ، ثم توقف لأن الضاغط فصل الدائرة. اضغطه مرة ثانية.'); else { g.targets([]); w.xray(0); w.wait(0.6, () => g.win({ title: 'الجرس جاهز', text: 'الضاغط يصل الطور ما دمت تضغطه فقط. ولا تستبدله بمفتاح إنارة، فسيبقى الجرس يرن. وبعض الأجراس تعمل بمحوّل وجهد منخفض، فاقرأ لوحة الجرس قبل توصيله.' })); } }); } }]);
  },
});
export const LEVELS = { plug: { holes: [], build: plugGame }, socket: { holes: [[0, 0, 3.5, 3.5, 0.12]], build: socketGame(false) }, twin: { holes: [[0, 0, 6.9, 3.5, 0.12]], build: socketGame(true) }, pull: { holes: [], build: pullGame }, fan: { holes: [], build: fanGame }, chain: { holes: [-12, 0, 12].map(x => [x, 0, 3.5, 3.5, 0.12]), build: chainGame }, parallel: { holes: [], build: rowGame(false) }, series: { holes: [], build: rowGame(true) }, switch: { holes: [[0, 0, 2.4, 2.5, 0.12]], build: switchGame }, double: { holes: [[0, 0, 2.4, 2.5, 0.12]], build: doubleGame }, stairs: { holes: [DN, UP].map(q => [...q, 2.4, 2.5, 0.12]), build: stairs(false) }, middle: { holes: [DN, MD, UP].map(q => [...q, 2.4, 2.5, 0.12]), build: stairs(true) }, bell: { holes: [[0, 0, 2.4, 2.5, 0.12]], build: bellGame } };
export { BLU, CORD, WHY, outlet, plugKit, GRN, CY, HUES, LX, LZ, P0, SOCK, YEL, aim, block, circuit, cover, device, holders, lookUp, outletDev, probe, room, spot, tighten, tuck, wiring };
