// مراحل الإضاءة والمقابس الخاصة. تستعمل محرك levels.js، والأحكام في rules.js.
import { M, T, cord, group, mark, orb, rod, screw, slab, v3, words } from './scene.js';
import { chandVerdict, dimVerdict, earthed, supply, tubeVerdict } from './rules.js';
import { BLU, CORD, CY, GRN, HUES, LZ, P0, SOCK, YEL, aim, block, circuit, cover, lookUp, outletDev, spot } from './levels.js';

const Z = -0.8, C = CY + 0.1, FRAME = [3.6, 1.6, 31, 32];
const lum = (color, dim = 0x000000) => { const m = M.std(color, { emissive: color, emissiveIntensity: 0, roughness: 0.5 }); m.on = k => { m.emissiveIntensity = 1.6 * k; }; m.off = dim; return m; };
/** قضيب بين نقطتين: ساق أو سلك ثابت. */
const stick = (a, b, r, m) => { const p = v3(...a), q = v3(...b), d = q.clone().sub(p), o = rod(r, d.length(), m, p.clone().add(q).multiplyScalar(0.5).toArray(), 'y', r, 10); o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); return o; };
/** كتلتا أطراف في قطعة واحدة. parts: ‏[[كتلة، س، ص]]. */
const join = (...parts) => { const b = { g: group(), holes: [], screws: [], dirs: [] }; for (const [p, x, y] of parts) { p.g.position.set(x, y, 0); b.g.add(p.g); p.holes.forEach((h, i) => { b.holes.push(h.clone().add(v3(x, y, 0))); b.dirs.push(p.dirs ? p.dirs[i] : v3(0, -1, 0)); }); b.screws.push(...p.screws); } return b; };

/** قطعة تُوصَّل ثم تُركّب. part: ‏{g, b, high, pose(k), lids:[{o, text, from, to, pre, end}], leads:{سلك: {root, home, lead, free}}}.
 *  في السقف (z معطى): تتدلى أمامك ثم ترتفع. وعلى الجدار: ثابتة. */
function unit(S, { name, notes, x, y = 13, z, terms, cords, part: p, view, rise, tight }) {
  const up = z !== undefined, low = up ? v3(x, 11.9, z) : v3(x, y, 0), hi = up ? v3(x, p.high, z) : low.clone(), d = { name, notes, x, y, nz: z, part: p, screws: tight ? [] : p.b.screws, view: view || lookUp(x, z), set() {} }, lids = p.lids || [], mains = cords.filter(c => !p.leads?.[c]), gap = mains.length > 2 ? 1.35 : 2.3;
  S.add(p.g, ...lids.map(l => l.o)); if (up) S.add(rod(p.cut || 0.5, 0.03, M.dark(), [x, CY, z], 'y'));
  d.cords = cords.map(id => { const [hue, k, nmv] = CORD[id], l = p.leads?.[id], q = mains.indexOf(id) - (mains.length - 1) / 2, o = l ? { root: v3(...l.root).add(low).toArray(), home: v3(...l.home).add(low).toArray(), lead: l.lead, free: l.free } : { root: [x + q * 0.28, CY + 0.2, z], home: [x + q * gap, 14.7 - (Math.abs(q) < 1 && mains.length > 2 ? 0.25 : 0), z + 0.7], lead: [q * 0.3, -1, 0.1] }, c = Object.assign(cord(S, { ...o, hue, r: p.fat }), { id, k, name: nmv }); if (l && up) c.local = v3(...l.root); return c; });
  d.holes = terms.map(([id, tag, label], i) => ({ id, tag, label, at: () => spot(p.b, i), dir: () => aim(p.b, i) }));
  const seat = (k, slack) => { p.g.position.lerpVectors(low, hi, k); p.pose?.(k); p.g.updateMatrixWorld(true); d.cords.forEach(c => { const h = d.holes.find(h => h.id === c.at); if (c.local) c.root.copy(p.g.localToWorld(c.local.clone())); if (h) { c.tip.copy(h.at()); c.dir.copy(h.dir()); } c.slack = slack; c.draw(1); }); };
  d.reset = () => { p.b.screws.forEach(q => q.turn(tight ? 1 : 0)); lids.forEach(l => { S.add(l.o); l.o.rotation.set(0, 0, 0); l.o.visible = false; l.undo?.(); }); p.on?.(0); d.cords.forEach(c => { c.show(true); c.at = ''; }); seat(0, 1); d.cords.forEach(c => { c.tip.copy(c.home).add(v3(0, 0.01, 0)); c.dir.copy(c.free); c.draw(1); }); };
  d.lid = (g, w, done) => ({ enter() {
    const put = (list, base, end) => { const [l, ...rest] = list; if (!l) { end(); return; } const at = q => base.clone().add(v3(...q)).toArray(); cover(g, w, '', l.text, l.o, at(l.from), at(l.to), () => d.view, () => { p.g.attach(l.o); if (l.end) l.end(w, g, () => put(rest, base, end)); else put(rest, base, end); }).enter(); };
    const lift = end => { if (up) { g.targets([]); g.say(rise || `${name}: نرفعه إلى السقف…`); w.view(...d.view); } w.anim(up ? 1.7 : 0.6, k => seat(up ? k : 1, 1 - 0.85 * k), () => { if (up) g.sound('snap'); w.wait(up ? 0.5 : 0.1, end); }); };
    put(lids.filter(l => l.pre), low, () => lift(() => put(lids.filter(l => !l.pre), hi, done)));
  } });
  return d;
}

/* ---------- غرفة بمفتاح جاهز، وطرق الأسلاك إلى القطعة ---------- */
/** A: ‏[س، بعده عن الجدار] في السقف، أو W: ‏[س، ص] على الجدار. more: إضافات تُرجع دالة إضاءة. */
function kit({ A, W, keys = 1, earth, device: own, more, split }) {
  const plan = { frame: FRAME, build(k) {
    const { add, run, from, stream, door } = k, [ax, b] = A || W, end = (y, q) => A ? [[ax + q, y, Z], [ax + q, y, b], [ax + q, C, b]] : [[ax + q, y, Z], [ax + q, b, Z]]; door(-10.6);
    const way = (n, h, pts) => { run(0.2, M.std(HUES[h]), pts); stream(n, h === 'N' ? BLU : h === 'E' ? GRN : YEL, pts.map(q => [q[0], q[1], q[2] + 0.4]), h === 'N', h === 'E'); }, down = (d, y, q) => [[P0[0] + d, 0, Z], [P0[0] + d, y, Z], ...end(y, q)]; plan.way = way;
    if (keys) {
      const rocks = Array.from({ length: keys }, (_, i) => { const r = group(slab(keys > 1 ? 0.67 : 1.35, 1.2, 0.34, 0.1, M.white()), slab(0.4, 0.08, 0.02, 0.03, i ? M.std(0x8450c0) : M.orange(), [0, 0.35, 0.34], [], 0.005)); r.position.set(keys > 1 ? (i ? 0.36 : -0.36) : 0, -0.2, 0.85); return r; });
      add(slab(2.9, 3.2, 0.95, 0.3, M.white(), [0, 0, 0], [], 0.1), ...rocks); plan.knob = (i = 0) => v3(rocks[i].position.x + (keys > 1 ? (i ? 1.2 : -1.2) : 0), -0.2, 1.5); plan.press = (v, i = 0) => { rocks[i].rotation.x = v ? 0.13 : -0.13; };
    }
    if (keys || own) { way('L', 'L', from(-0.8, -0.5, 14.85)); way('K', 'K', [[0, 1.25, Z], [0, CY + 1, Z], ...end(CY + 1, -0.35)]); if (keys > 1) way('M', 'V', [[0.5, 1.25, Z], [0.5, CY + 1.6, Z], ...end(CY + 1.6, 0)]); } else way('L', 'L', down(-0.8, CY + 1, -0.35));
    way('N', 'N', down(-0.3, CY + 0.5, 0.35)); if (earth) way('E', 'E', down(0.2, CY + 2, 0)); if (split) split(way);
    return more?.(k, plan);
  } }; return plan;
}
/** ضوء يصدر من السقف أو الجدار. */
const shine = (add, x, y, z, n = 300) => { const l = new T.PointLight(0xffe0b0, 0, 90, 1.4); l.position.set(x, y, z); add(l); return k => { l.intensity = n * k; }; };
/** ما يحدث لو شُغّلت الدائرة خطأ. pt: موضع الشرر. */
const broke = (plan, pt, say = 'نشغّل المفتاح…') => ({ g, w, R, back }, v) => {
  w.dimTo(0.55); plan.press?.(false); R.view(); w.wait(1.3, () => { g.say(say); plan.press?.(true); g.sound(plan.press ? 'rocker' : 'breaker'); const P = v3(...pt);
    if (v.kind === 'shock') { g.sound('zap'); g.flash(); w.dimTo(0.75); w.spark(P, 'arc', P.clone().add(v3(1.3, -1.6, 0.6))); g.fail(v, back); return; }
    if (v.kind === 'bang' || v.kind === 'trip') { g.flash(); if (v.kind === 'bang') { g.sound('bang'); w.spark(P, 'bang'); } w.lights(0); w.wait(0.4, () => g.sound('breaker')); g.fail(v, back); return; }
    if (v.lit) R.lamp(v.lit === true ? 1 : v.lit); w.wait(1.7, () => { g.sound(v.lit ? 'warn' : 'dead'); g.fail(v, back); }); });
};
/** تجربة بمفتاح واحد: تشغيل ثم إطفاء ثم تشغيل. */
const flick = (plan, live, lines, won) => ({ g, w, R }) => {
  let on = false, n = 0; w.xray(1); plan.press(false); g.say('اضغط المفتاح.');
  g.targets([{ id: 'rocker', label: 'المفتاح', big: true, at: plan.knob, tap() { on = !on; n++; plan.press(on); g.sound('rocker'); R.lamp(on ? 1 : 0); R.live(on ? live : []); g.say(lines[Math.min(n, lines.length) - 1]); if (n === 3) { g.targets([]); w.wait(1.6, () => { w.xray(0); R.live([]); g.win(won); }); } } }]);
};
const SRC = ['من الطبلون', -4.6, 12.4, 0, 'src'], KEY = ['المفتاح', 3.8, 0], LEN = { LNE: [['L', 'L', 'الطرف L'], ['E', 'EARTH', 'طرف الأرضي'], ['N', 'N', 'الطرف N']] };
const id3 = p => LEN.LNE.map(([k, t, n]) => [p + k, t, n]), read = (at, p) => ({ L: at[p + 'L'], E: at[p + 'E'], N: at[p + 'N'] });

/* ---------- سبوت لايت ---------- */
const springs = r => [-1, 1].map(s => { const q = group(stick([0, 0, 0], [s * 1.25, 0, 0], 0.07, M.steel()), rod(0.13, 0.35, M.steel(), [0, 0, 0])); q.position.set(s * r, 0, 0); q.s = s; return q; });
const fold = (list, k) => list.forEach(q => { q.rotation.z = q.s * (k < 0.2 ? k * 5 : k < 0.75 ? 1 : (1 - k) * 4) * 1.45; });
function spotPart() {
  const b = block(['L', 'EARTH', 'N'], 0.9, 0.75, 0.75), sp = springs(1.12), g = group(slab(3.1, 1.35, 0.8, 0.12, M.white(), [0, 0.72, -0.1]), b.g, rod(1.12, 2.1, M.std(0xb9bec4, { metalness: 0.7, roughness: 0.4 }), [0, -1.25, 0], 'y'), rod(1.6, 0.16, M.white(), [0, -2.35, 0], 'y', 1.7), rod(1.05, 0.05, M.dark(), [0, -2.44, 0], 'y'), ...sp);
  sp.forEach(q => { q.position.y = -1.3; }); const lens = lum(0xfff0cf), lamp = group(rod(0.95, 0.35, lens, [0, 0, 0], 'y'), rod(0.95, 1, M.white(), [0, 0.65, 0], 'y', 0.95), rod(0.5, 0.7, M.white(), [0, 1.45, 0], 'y'), ...[-0.25, 0.25].map(q => rod(0.09, 0.4, M.steel(), [q, 1.95, 0], 'y', 0.12)));
  return { g, b, high: CY + 2.42, cut: 1.2, pose: k => fold(sp, k), on: k => lens.on(k), lids: [{ o: lamp, pre: 1, text: 'أدخل لمبة GU10 من تحت: دبّوساها يدخلان الحامل، ثم تُلف قليلًا فتثبت.', from: [2.2, -4.2, 1], to: [0, -2.62, 0], end(w, g, go) { g.sound('turn'); w.anim(0.4, k => { lamp.rotation.y = 0.8 * k; }, go); } }] };
}
const SA = [7, 6], SB = [[1.8, 9], [12.6, 9], [7.2, 15]];
const spotGame = (g, w) => { let part; const plan = kit({ A: SA, earth: 1, split(way) { for (const [x, z] of SB) { way('K', 'K', [[SA[0] - 0.5, CY + 1.3, SA[1]], [x - 0.3, CY + 1.3, SA[1]], [x - 0.3, CY + 1.3, z], [x - 0.3, C, z]]); way('N', 'N', [[SA[0] + 0.5, CY + 0.8, SA[1]], [x + 0.3, CY + 0.8, SA[1]], [x + 0.3, CY + 0.8, z], [x + 0.3, C, z]]); } },
  more({ add }) { const m = lum(0xfff0cf); for (const [x, z] of SB) add(rod(1.6, 0.16, M.white(), [x, CY - 0.06, z], 'y', 1.7), rod(0.95, 0.06, m, [x, CY - 0.15, z], 'y')); const s = shine(add, 7, 13, 11, 300); return k => { m.on(k); s(k ? 1 : 0); part.on(k); }; } });
  part = spotPart(); return circuit(g, w, {
    plan, feed: 0, show: ['L', 'K', 'N'],
    stations: [{ make: unit, part, name: 'السبوت لايت', x: SA[0], z: SA[1], rise: 'نثني النابضين إلى أعلى، وندخل السبوت في فتحة السقف، فينفتحان ويشدّانه…', terms: id3('s'), cords: ['K', 'E', 'N'], notes: [['البرتقالي: من المفتاح\nالأزرق: محايد\nالأخضر والأصفر: أرضي', 0, 4.5, 'src'], ['نابضان يمسكان\nالسقف من فوق', 3, -2.6]] }],
    intro: 'سبوت GU10 يُركّب داخل فتحة في السقف المستعار. اللمبة فيه تُفك وتُبدّل وحدها، وتعمل بجهد البيت مباشرة. ثلاثة منها جاهزة، وعليك الرابع.',
    notes: [SRC, KEY, ['السبوت', SA[0], 7.4, SA[1]]],
    why: { 'K>sL': 'البرتقالي في L: الطور القادم من المفتاح. ومن الطرف نفسه يكمل سلك إلى السبوت التالي، فكلها على التوازي.', 'N>sN': 'الأزرق في N: يعود التيار إلى المصدر فتكتمل الدائرة.', 'E>sE': 'الأخضر والأصفر في الأرضي: هيكل السبوت معدني، فإن لمسه الطور سحب الأرضي التيار وفصلت الحماية.' },
    judge: at => earthed(read(at, 's')), fault: broke(plan, [SA[0], 12, SA[1] + 1.5]),
    test: flick(plan, ['L', 'K', 'N'], ['أضاءت الأربعة معًا، وكل واحد يأخذ الجهد كاملًا. أطفئها.', 'انطفأت كلها. شغّلها مرة أخيرة.', 'تعمل.'], { title: 'السبوت جاهز', text: 'إذا تلفت اللمبة فافصل القاطع، ولفّها وبدّلها بأخرى GU10 لا تزيد قدرتها على المكتوب في السبوت. واترك حوله هواءً، فالحرارة تقصّر عمره.' }),
  }); };

/* ---------- داون لايت بمحوّل ---------- */
function downPart() {
  const b = join([block(['L', 'N'], 0.85, 0.75, 0.6), -1.35, 0], [block(['+', '–'], 0.85, 0.15, 0.6, M.std(0x8a2f2f), true), 1.35, 0]), sp = springs(1.7), face = lum(0xfff4dd), g = group(slab(4.9, 2.4, 0.7, 0.12, M.white(), [0, 0.2, 0]), words('INPUT 230V~', 1.9, [-1.35, -0.35, 0.72], '#1d3a63'), words('OUTPUT DC', 1.9, [1.35, 1.05, 0.72], '#8a2f2f'), b.g, rod(2.3, 0.22, M.white(), [0, -3.6, 0], 'y', 2.4), rod(2.05, 0.05, face, [0, -3.73, 0], 'y'), rod(1.6, 0.5, M.std(0xb9bec4, { metalness: 0.6 }), [0, -3.25, 0], 'y'), ...sp); sp.forEach(q => { q.position.y = -3.2; });
  return { g, b, high: CY + 3.62, cut: 1.75, pose: k => fold(sp, k), on: k => face.on(k), leads: { RD: { root: [0.4, -3, 0.5], home: [0.2, -1.5, 1.5], lead: [-0.1, 1, 0.5], free: [-0.1, 1, 0.1] }, BK: { root: [0.9, -3, 0.5], home: [2, -1.5, 1.5], lead: [0.3, 1, 0.5], free: [-0.1, 1, 0.1] } } };
}
const downGame = (g, w) => { let part; const plan = kit({ A: SA, more({ add }) { const s = shine(add, 7, 13, 9, 300); return k => { s(k ? 1 : 0); part.on(k); }; } }); part = downPart(); return circuit(g, w, {
  plan, feed: 0, show: ['L', 'K', 'N'],
  stations: [{ make: unit, part, name: 'الداون لايت', x: SA[0], z: SA[1], rise: 'المحوّل يدخل الفتحة أولًا، ثم اللوح، ويمسكه النابضان…', terms: [['l', 'L', 'الدخل L'], ['n', 'N', 'الدخل N'], ['p', '+', 'المخرج الموجب +'], ['m', '–', 'المخرج السالب –']], cords: ['K', 'N', 'RD', 'BK'], notes: [['البرتقالي والأزرق: كهرباء البيت', 0, 4.4, 'src'], ['من لوح LED:\nالأحمر والأسود', -0.5, -2.1, 'org']] }],
  intro: 'الداون لايت لوح LED واسع يُدفن في السقف. لا يعمل بكهرباء البيت مباشرة، بل بمحوّل (Driver) يأخذ 230 فولت متناوبة ويعطي تيارًا مستمرًا مضبوطًا للوح.',
  notes: [SRC, KEY, ['المحوّل واللوح', SA[0], 5.6, SA[1]]],
  why: { 'K>l': 'البرتقالي في L عند INPUT: طور البيت يدخل المحوّل من جهة الدخل فقط.', 'N>n': 'الأزرق في N: محايد البيت، وبه تكتمل دائرة الدخل.', 'R>p': 'الأحمر في +: تيار LED يمر في اتجاه واحد، فالموجب للموجب.', 'D>m': 'الأسود في –: طريق رجوع التيار المستمر من اللوح إلى المحوّل.' },
  judge: at => supply(at, 'اللوح'), fault: broke(plan, [SA[0], 12, SA[1] + 1.5]),
  test: flick(plan, ['L', 'K', 'N'], ['أضاء اللوح بضوء واسع وناعم. أطفئه.', 'انطفأ. شغّله مرة أخيرة.', 'يعمل.'], { title: 'الداون لايت جاهز', text: 'الفرق عن السبوت: ضوؤه أوسع، ولمبته غالبًا جزء منه. فإن انطفأ فقد يكون العطل في المحوّل وحده، ويُبدّل بآخر له التيار نفسه (mA) ومدى الجهد نفسه.' }),
}); };

/* ---------- اللمبة الدائرية ---------- */
function roundPart() {
  const b = block(['L', 'EARTH', 'N'], 0.86, 0.35, 0.3), chip = lum(0xfff0c4), g = group(rod(2.5, 0.22, M.std(0xe9ebec, { metalness: 0.3 }), [0, 0, 0]), b.g, slab(1.9, 0.8, 0.45, 0.08, M.std(0x2b3440), [0, -0.95, 0.12]), words('AC 220-240V', 1.5, [0, -0.95, 0.6], '#ffffff'), ...Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2 + 0.16, q = slab(0.3, 0.3, 0.08, 0.03, chip, [2.08 * Math.cos(a), 2.08 * Math.sin(a), 0.13], [], 0.01); return q; }), ...[-1.45, 1.45].map(q => rod(0.14, 0.03, M.dark(), [q, -0.2, 0.12])));
  b.g.scale.setScalar(0.95); const dome = lum(0xfffaf0), lid = group(rod(2.62, 1.6, dome, [0, 0, 0], 'y', 2.2), rod(2.68, 0.16, M.white(), [0, 0.78, 0], 'y'));
  return { g, b, high: CY - 0.14, pose: k => { g.rotation.x = Math.PI / 2 * Math.min(1, k * 1.3); }, on: k => { chip.on(k); dome.on(k); }, lids: [{ o: lid, text: 'ركّب الغطاء الناشر ولفّه حتى يثبت.', from: [1.6, -5.2, 1], to: [0, -0.9, 0], end(w, g, go) { g.sound('turn'); w.wait(0.3, go); } }] };
}
const roundGame = (g, w) => { let part; const plan = kit({ A: SA, earth: 1, more({ add }) { const s = shine(add, 7, 12.5, 9, 300); return k => { s(k ? 1 : 0); part.on(k); }; } }); part = roundPart(); return circuit(g, w, {
  plan, feed: 0, show: ['L', 'K', 'N'],
  stations: [{ make: unit, part, name: 'اللمبة الدائرية', x: SA[0], z: SA[1], rise: 'نقلب القاعدة إلى أسفل ونثبتها في السقف ببرغيين…', terms: id3('o'), cords: ['K', 'E', 'N'], notes: [['البرتقالي: من المفتاح\nالأزرق: محايد\nالأخضر والأصفر: أرضي', 0, 4.5, 'src'], ['حلقة LED ومحوّلها\nعلى قاعدة معدنية', 0.4, -3.3]] }],
  intro: 'لمبة دائرية تُثبّت على سطح السقف دون فتحة كبيرة. نفك غطاءها الناشر فنرى قاعدة معدنية، وحلقة LED، ومحوّلًا صغيرًا، وكتلة أطراف.',
  notes: [SRC, KEY, ['اللمبة الدائرية', SA[0], 7.6, SA[1]]],
  why: { 'K>oL': 'البرتقالي في L: الطور القادم من المفتاح يدخل محوّل اللمبة.', 'N>oN': 'الأزرق في N: يعود التيار إلى المصدر فتكتمل الدائرة.', 'E>oE': 'الأخضر والأصفر في الأرضي: القاعدة معدنية، فيجب أن تتصل بالأرضي.' },
  judge: at => earthed(read(at, 'o')), fault: broke(plan, [SA[0], 12, SA[1] + 1.5]),
  test: flick(plan, ['L', 'K', 'N'], ['أضاءت، والغطاء ينشر الضوء فلا ترى نقاط LED. أطفئها.', 'انطفأت. شغّلها مرة أخيرة.', 'تعمل.'], { title: 'اللمبة الدائرية جاهزة', text: 'في الحمام اختر لمبة مكتوبًا عليها IP44 على الأقل، أي محمية من رذاذ الماء، والتزم بقواعد بلدك في موضعها. وإن بقيت تتوهج خافتة وهي مطفأة فقد يتسرب إليها تيار صغير من مفتاح فيه لمبة بيان.' }),
}); };

/* ---------- اللمبة الأنبوبية ---------- */
const TB = [7, 8];
function tubePart() {
  const b = join([block(['L', 'N'], 0.95, 0, 0.3, M.std(0x59636e), true), -3.1, -0.5], [block(['EARTH'], 0.95, 0, 0.3, M.std(0x59636e), true), 0, -0.5], [block(['', ''], 0.95, 0, 0.3, M.std(0x59636e), true), 3.1, -0.5]), foot = s => slab(0.5, 1.5, 1.3, 0.1, M.white(), [s * 3.85, 0.65, 0.12]), g = group(slab(8.6, 3, 0.2, 0.15, M.white(), [0, 0, 0]), foot(-1), foot(1), b.g, rod(0.4, 0.03, M.dark(), [0, -1.25, 0.21])), glass = lum(0xf6fbff);
  const tube = group(rod(0.4, 6.4, glass, [0, 0, 0], 'x'), ...[-1, 1].map(s => rod(0.42, 0.45, M.steel(), [s * 3.25, 0, 0], 'x')), ...[-1, 1].flatMap(s => [-0.16, 0.16].map(q => rod(0.05, 0.3, M.brass(), [s * 3.55, q, 0], 'x'))), words('L N', 0.8, [-2.5, 0, 0.43], '#1d3a63')), lid = slab(6.9, 1.35, 1, 0.12, M.white(), [0, 0, 0]);
  const rootAt = q => [q * 0.22, -1.25, 0.1]; return { g, b, on: k => glass.on(k), leads: { K: { root: rootAt(-1), home: [-2.6, -3.2, 1.3], lead: [-0.3, -0.5, 1], free: [0, 1, 0.1] }, E: { root: rootAt(0), home: [0, -3.4, 1.3], lead: [0, -0.5, 1], free: [0, 1, 0.1] }, N: { root: rootAt(1), home: [2.6, -3.2, 1.3], lead: [0.3, -0.5, 1], free: [0, 1, 0.1] } },
    lids: [{ o: lid, text: 'غطِّ الأسلاك بغطاء الجسم.', from: [0.6, -4.6, 1.6], to: [0, -0.75, 0.18] }, { o: tube, text: 'أدخل الأنبوب بين الحاملين، وطرفه المكتوب عليه L N إلى اليسار، ثم لفّه ربع لفة.', from: [0.6, -4.2, 2], to: [0, 0.8, 0.95], end(w, g, go) { g.sound('turn'); w.anim(0.5, k => { tube.rotation.x = -Math.PI / 2 * k * (1 - k) * 2; }, go); } }] };
}
const tubeGame = (g, w) => { let part; const plan = kit({ W: [TB[0], TB[1] - 1.2], earth: 1, more({ add }) { const s = shine(add, 7, 8.5, 7, 320); return k => { s(k ? 1 : 0); part.on(k); }; } }); part = tubePart(); return circuit(g, w, {
  plan, feed: 0, show: ['L', 'K', 'N'],
  stations: [{ make: unit, part, name: 'اللمبة الأنبوبية', x: TB[0], y: TB[1], view: [TB[0], TB[1] - 1.7, 9.6, 9], terms: [['a0', 'L', 'طرف L في الحامل الأيسر'], ['a1', 'N', 'طرف N في الحامل الأيسر'], ['e', 'EARTH', 'طرف الأرضي'], ['b0', '·', 'الحامل الأيمن، الطرف الأول'], ['b1', '·', 'الحامل الأيمن، الطرف الثاني']], cords: ['K', 'E', 'N'], notes: [['الحامل الأيسر:\nجهة التغذية', -2.2, 2.6], ['الحامل الأيمن:\nيمسك الأنبوب فقط', 2.4, 2.6]] }],
  intro: 'أنبوب LED يشبه الفلورسنت القديم، لكن محوّله في داخله فلا يحتاج خانقًا ولا بادئًا. هذا النوع يُغذّى من طرف واحد: L وN في جهة، والجهة الأخرى تمسكه فقط.',
  notes: [SRC, KEY, ['اللمبة الأنبوبية', TB[0], 11.2]],
  why: { 'K>a0': 'البرتقالي في L عند جهة التغذية: الطور القادم من المفتاح.', 'N>a1': 'الأزرق في N في الجهة نفسها: لأن هذا الأنبوب يأخذ السلكين من طرف واحد كما كُتب عليه.', 'E>e': 'الأخضر والأصفر في الأرضي: جسم المصباح معدني.' },
  judge: tubeVerdict, fault: broke(plan, [TB[0], TB[1] - 1, 1.6]),
  test: flick(plan, ['L', 'K', 'N'], ['أضاء فورًا دون وميض، فلا بادئ هنا. أطفئه.', 'انطفأ. شغّله مرة أخيرة.', 'يعمل.'], { title: 'اللمبة الأنبوبية جاهزة', text: 'اقرأ ملصق الأنبوب أولًا: بعضه يُغذّى من طرف واحد وبعضه من الطرفين، وبعضه صُمم ليبقى الخانق. والخلط بينها قد يسبب قصرًا.' }),
}); };

/* ---------- النجفة ---------- */
function chandPart() {
  const b = block(['L1', 'L2', 'N', 'EARTH'], 0.84, 0.75, 0.15), gold = M.brass(), g = group(slab(3.7, 1.5, 0.3, 0.2, M.white(), [0, 0.7, -0.1]), b.g, rod(0.13, 5.2, gold, [0, -2.6, -0.2], 'y'), orb(0.62, gold, [0, -5.2, -0.2])), sets = [lum(0xffe3a8), lum(0xffe3a8)];
  [[-1.26, 0x7a4326, 3], [-0.42, 0x8450c0, 2], [0.42, 0x1f5fd6, 5]].forEach(([x, c, n]) => { for (let i = 0; i < n; i++) g.add(stick([x + (i - (n - 1) / 2) * 0.13, 0.2, 0.42], [(i - (n - 1) / 2) * 0.05 + x * 0.1, -1.6, -0.05], 0.05, M.std(c))); }); g.add(stick([1.26, 0.2, 0.42], [0.1, -1.4, -0.05], 0.06, M.std(0x1f9a45)));
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, x = Math.cos(a), z = Math.sin(a), c = new T.CubicBezierCurve3(v3(0, -5.2, -0.2), v3(x * 1.6, -6.6, z * 1.6 - 0.2), v3(x * 3.6, -6.4, z * 3.6 - 0.2), v3(x * 3.6, -4.7, z * 3.6 - 0.2)), o = new T.Mesh(new T.TubeGeometry(c, 24, 0.12, 10), gold); o.castShadow = true; g.add(o, rod(0.55, 0.12, gold, [x * 3.6, -4.65, z * 3.6 - 0.2], 'y'), rod(0.24, 0.8, M.white(), [x * 3.6, -4.2, z * 3.6 - 0.2], 'y')); const f = orb(0.42, sets[i % 2 ? 1 : 0], [x * 3.6, -3.45, z * 3.6 - 0.2]); f.scale.y = 1.45; f.castShadow = false; g.add(f); }
  const cup = M.std(0xc9a24e, { metalness: 0.55, roughness: 0.4 }), bowl = group(rod(2.35, 1.8, cup, [0, 0, 0], 'y', 2.1), rod(2.1, 1.7, cup, [0, -1.75, 0], 'y', 0.3));
  return { g, b, high: CY - 1.5, on: (a, c = a) => { sets[0].on(a); sets[1].on(c); }, lids: [{ o: bowl, text: 'ارفع غطاء النجفة إلى السقف ليخفي الأطراف.', from: [1.4, -4, 1.5], to: [0, 0.6, 0.1] }] };
}
const chandGame = (g, w) => { let part; const CA = [7, 8], S = [0, 0], plan = kit({ A: CA, keys: 2, earth: 1, more({ add }) { const a = shine(add, 5, 11, 11, 260), b = shine(add, 9, 11, 11, 180); return (k, i) => { if (!k && i === undefined) S.fill(0); else if (i === undefined) S.fill(1); else S[i] = k ? 1 : 0; a(S[0]); b(S[1]); part.on(S[0], S[1]); }; } }); part = chandPart(); return circuit(g, w, {
  plan, feed: 0, show: ['L', 'K', 'M', 'N'],
  stations: [{ make: unit, part, name: 'النجفة', x: CA[0], z: CA[1], rise: 'نعلّق النجفة في خطاف يحمل وزنها، لا في أسلاكها…', terms: [['c0', 'L1', 'L1 لثلاث لمبات'], ['c1', 'L2', 'L2 للمبتين'], ['c2', 'N', 'الطرف N'], ['c3', 'EARTH', 'طرف الأرضي']], cords: ['K', 'M', 'N', 'E'], notes: [['البرتقالي: من الزر الأول\nالبنفسجي: من الزر الثاني\nالأزرق: محايد', 0, 4.6, 'src'], ['من تحت: أسلاك الأذرع\nمجموعة في كل طرف', 2.6, -1.5]] }],
  intro: 'نجفة بخمس لمبات في مجموعتين: ثلاث على زر واثنتان على زر آخر. أسلاك الأذرع مجموعة من المصنع عند كتلة الأطراف، وعليك أسلاك السقف.',
  notes: [SRC, ['مفتاح مزدوج', 4.2, 0], ['النجفة', CA[0], 2.2, CA[1]]],
  why: { 'K>c0': 'البرتقالي في L1: الزر الأول يغذي ثلاث لمبات، وهي على التوازي فيما بينها.', 'M>c1': 'البنفسجي في L2: الزر الثاني يغذي اللمبتين الباقيتين.', 'K>c1': 'البرتقالي في L2: يعمل، لكن الزر الأول سيشغّل اللمبتين بدل الثلاث.', 'M>c0': 'البنفسجي في L1: يعمل، لكن الزر الثاني سيشغّل الثلاث بدل اللمبتين.', 'N>c2': 'الأزرق في N: محايد واحد مشترك يعيد تيار اللمبات الخمس.', 'E>c3': 'الأخضر والأصفر في الأرضي: جسم النجفة معدن، وقد تلمسه عند تنظيفها.' },
  judge: chandVerdict, fault: broke(plan, [CA[0], 12, CA[1] + 1.5]),
  test({ g, w, R, at }) { const swap = at.c0 === 'M', on = [0, 0], used = new Set(); w.xray(1); plan.press(false); plan.press(false, 1); g.say('اضغط كل زر وحده.'); let over = false;
    const tap = i => () => { if (over) return; on[i] ^= 1; used.add(i); plan.press(on[i], i); g.sound('rocker'); R.lamp(on[i], swap ? 1 - i : i); const n = (on[0] ? (swap ? 2 : 3) : 0) + (on[1] ? (swap ? 3 : 2) : 0); R.live([...(n ? ['L', 'N'] : []), ...(on[0] ? ['K'] : []), ...(on[1] ? ['M'] : [])]); g.say(n === 5 ? 'أضاءت الخمس. هكذا تختار ثلاث درجات من الإضاءة.' : n ? `أضاءت ${n === 3 ? 'ثلاث لمبات' : 'لمبتان'}. جرّب الزر الآخر.` : 'انطفأت كلها.');
      if (used.size === 2 && n === 5) { over = true; g.targets([]); w.wait(2, () => { w.xray(0); R.live([]); g.win({ title: 'النجفة جاهزة', text: 'كل المجموعات على التوازي ولها محايد واحد. ويحمل النجفة خطاف مثبت في السقف نفسه، فالأسلاك والسقف المستعار لا يتحملان وزنها.' }); }); } };
    g.targets([0, 1].map(i => ({ id: 's' + i, label: i ? 'الزر الثاني' : 'الزر الأول', at: () => plan.knob(i), tap: tap(i) }))); },
}); };

/* ---------- الديمر ---------- */
const dimGame = (g, w) => { const plan = kit({ A: SA, keys: 0, device: 1, more: ({ bulbAt }) => bulbAt(...SA) }); return circuit(g, w, {
  plan, feed: 0, show: ['L', 'K', 'N'],
  stations: [{ kind: 'dim', name: 'الديمر', x: 0, y: 0, joint: 'J', terms: [['q0', 'L', 'الطرف L'], ['q1', 'LOAD', 'طرف الحمل'], ['q2', 'L1', 'الطرف L1']], cords: ['K', 'L', 'N'], notes: [['البني: من القاطع\nالبرتقالي: إلى اللمبة\nالأزرق: محايد يمر إلى اللمبة', 0.1, 1.9, 'src'], ['صفيحة معدنية تبرّد الديمر\nL1 يبقى فارغًا', 0, -5.5]] }],
  intro: 'الديمر يحل محل المفتاح ويضبط شدة الإضاءة. لا يخفض الجهد كصنبور الماء، بل يقطع جزءًا من كل موجة كهرباء بسرعة لا تراها العين. وكلما طال القطع خفت الضوء.',
  notes: [SRC, ['الديمر', 0.6, -6.2], ['لمبة قابلة للتعتيم', SA[0], 7.8, SA[1]]],
  why: { 'L>q0': 'البني في L: الطور الدائم يغذي إلكترونيات الديمر.', 'K>q1': 'البرتقالي في LOAD، أي الحمل: منه يخرج الطور المقطّع إلى اللمبة. وقد يُكتب بدله سهم أو موجة.', 'N>J': 'هذا الديمر بلا طرف N، فيمر المحايد في كونكتور داخل العلبة إلى اللمبة. وبعض الأنواع الذكية تحتاج N.', 'K>q2': 'البرتقالي في L1: هذا الطرف للتحكم من مكانين. أكمل لترى ما يحدث.' },
  judge: dimVerdict,
  fault: ({ g, w, R, ds: [d], back }, v) => broke({}, [0, -2.6, 2], 'نشغّل الديمر ونلفّه…')({ g, w, R: { ...R, lamp: k => { R.lamp(k); d.turn(1); } }, back }, v),
  /* المقبض يدور مع الإصبع، وشدة اللمبة تتبعه لحظة بلحظة. واللمسة تنقله خطوة */
  test({ g, w, R, ds: [d] }) {
    const LV = [0.25, 0.55, 1], T3 = ['مطفأ. لفّ المقبض باتجاه عقارب الساعة.', 'خافت: معظم الموجة مقطوع. لفّه أكثر.', 'متوسط: نصف الموجة تقريبًا يصل إلى اللمبة. لفّه إلى آخره.', 'كاملة. لفّه كما تشاء، ثم جرّب: ماذا لو ركّبت لمبة LED غير قابلة للتعتيم؟']; let k = 0, zone = 0, tick = 0, was = null, full = false, hub = [0, 0];
    const bad = () => { g.targets([]); g.say('ركّبنا لمبة لا يُكتب عليها Dimmable وخفضنا الشدة…'); d.turn(0.3); g.sound('turn'); if (w.still) R.lamp(0.4); else [0.5, 0.2, 0.55, 0.15, 0.45, 0.25].forEach((q, i) => w.wait(0.45 * (i + 1), () => R.lamp(q))); w.wait(3.4, () => { R.lamp(1); d.turn(1); w.xray(0); R.live([]); g.win({ title: 'الديمر جاهز', text: 'اللمبة غير المناسبة ترتعش أو تئز وقد تتلف. اختر لمبة Dimmable، وديمرًا مخصصًا لـLED، ومجموع أحماله بين الأدنى والأقصى المكتوبين عليه.' }); }); };
    const set = q => { k = Math.max(0, Math.min(1, q)); d.turn(k); R.lamp(k < 0.04 ? 0 : k); g.meter(`${Math.round(k * 100)}%`, 'شدة الإضاءة', k > 0.85); const n = Math.round(k * 12), z = k < 0.04 ? 0 : k < 0.4 ? 1 : k < 0.9 ? 2 : 3; if (n !== tick) { tick = n; g.sound('turn'); }
      if (z === zone) return; zone = z; R.live(z ? ['L', 'K', 'N'] : []); full ||= z === 3; g.say(T3[z], full && ['جرّبها', bad]); };
    w.xray(1); w.view(SA[0] / 2, 7.9, 13, 23); d.turn(0); g.say('ضع إصبعك على مقبض الديمر ولفّه في دائرة باتجاه عقارب الساعة.');
    g.targets([{ id: 'knob', label: 'مقبض الديمر', big: true, cls: 'grab', z: 1.2, at: d.knob, tap() { set(LV.find(q => q > k + 0.02) ?? 1); }, down() { was = null; hub = w.screen(d.knob()); }, drop() { was = null; },
      drag(p) { const [a1, b1] = w.screen(p), x = a1 - hub[0], y = hub[1] - b1; if (Math.hypot(x, y) < 8) { was = null; return; } const a = Math.atan2(y, x); if (was !== null) { const q = Math.atan2(Math.sin(was - a), Math.cos(was - a)); set(k + q / 4.6); } was = a; } }]); },
}); };

/* ---------- شريط LED ---------- */
const PS = [6.6, 4.5], ST = 12.6;
function psuPart() {
  const names = ['L', 'N', 'EARTH', '–V', '+V'], b = block(names, 1.02, -1, 0.35, M.dark(), true), metal = M.std(0xb7bcc2, { metalness: 0.85, roughness: 0.38 }), g = group(slab(6.4, 3.6, 0.3, 0.08, metal, [0, 0, 0]), slab(6.4, 2.1, 1.7, 0.1, metal, [0, 0.75, 0], Array.from({ length: 24 }, (_, i) => [(i % 12 - 5.5) * 0.46, 1.3 - 0.5 * Math.floor(i / 12) - 0.35, 0.22, 0.22, 0.1])), slab(3, 0.75, 0.03, 0.04, M.white(), [0, 0.15, 1.7], [], 0.01), words('INPUT 230V~  OUTPUT 12V', 2.8, [0, 0.15, 1.75], '#1d3a63'), b.g, rod(0.35, 0.03, M.dark(), [-2, -2.5, 0.03]), rod(0.35, 0.03, M.dark(), [2, -2.5, 0.03])), lid = slab(6.2, 1.5, 1.15, 0.12, M.std(0xdfe9f2, { transparent: true, opacity: 0.45, roughness: 0.1 }));
  const L = (rx, hx, i) => ({ root: [rx, -2.5, -0.2], home: [hx, -4.6 - (i % 2) * 0.35, 1.3], lead: [0, -0.4, 1], free: [0, 1, 0.1] }); return { g, b, leads: { K: L(-2.2, -3, 0), E: L(-2, -1.7, 1), N: L(-1.8, -0.4, 0), RD: L(1.9, 1.6, 1), BK: L(2.1, 2.9, 0) }, lids: [{ o: lid, text: 'أغلق غطاء الأطراف الشفاف.', from: [0.8, -4.6, 2], to: [0, -1.05, 0.3] }] };
}
const stripGame = (g, w) => { const plan = kit({ W: [PS[0] - 2, PS[1] - 2.5], earth: 1, split(way) { way('DC', 'R', [[PS[0] + 1.9, PS[1] - 2.5, Z], [PS[0] + 4.6, PS[1] - 2.5, Z], [PS[0] + 4.6, ST, Z]]); way('DN', 'B', [[PS[0] + 2.1, PS[1] - 3, Z], [PS[0] + 5.1, PS[1] - 3, Z], [PS[0] + 5.1, ST, Z]]); },
  more({ add }) { const m = lum(0xffd9a0), dots = Array.from({ length: 40 }, (_, i) => slab(0.22, 0.22, 0.06, 0.02, m, [-1.6 + i * 0.36, ST, 0.12], [], 0.01)); add(slab(14.6, 0.5, 0.1, 0.03, M.std(0xf7f3e6), [5.4, ST, 0.02]), ...dots, ...Array.from({ length: 13 }, (_, i) => slab(0.04, 0.46, 0.02, 0.01, M.copper(), [-1.6 + 0.9 + i * 1.08, ST, 0.12], [], 0.004))); const a = shine(add, 1.5, ST, 4, 130), b = shine(add, 9.5, ST, 4, 130); return k => { m.on(k); a(k); b(k); }; } });
  return circuit(g, w, {
    plan, feed: 0, show: ['L', 'K', 'N', 'DC'],
    stations: [{ make: unit, part: psuPart(), name: 'محوّل الشريط', x: PS[0], y: PS[1], view: [PS[0], PS[1] - 2, 8, 9.4], terms: [['l', 'L', 'الدخل L'], ['n', 'N', 'الدخل N'], ['e', 'EARTH', 'طرف الأرضي'], ['m', '–V', 'المخرج السالب'], ['p', '+V', 'المخرج الموجب']], cords: ['K', 'E', 'N', 'RD', 'BK'], notes: [['كهرباء البيت', -2.3, -3.2, 'src'], ['إلى الشريط', 2.4, -3.2, 'org']] }],
    intro: 'شريط LED يعمل بجهد منخفض، 12 أو 24 فولت مستمرة. فلا يُوصل بكهرباء البيت أبدًا إلا عبر محوّل: يدخله 230 فولت من جهة، ويخرج 12 من الجهة الأخرى.',
    notes: [SRC, KEY, ['المحوّل', PS[0], 1.6], ['شريط LED', 5.4, 10.9]],
    why: { 'K>l': 'البرتقالي في L: طور البيت إلى جهة الدخل.', 'N>n': 'الأزرق في N: محايد البيت، وبه تكتمل دائرة الدخل.', 'E>e': 'الأخضر والأصفر في الأرضي: صندوق المحوّل معدني. وقد يُكتب FG.', 'R>p': 'الأحمر في ‎+V: الموجب للموجب، فالشريط يعمل في اتجاه واحد.', 'D>m': 'الأسود في ‎–V: طريق رجوع التيار من الشريط.' },
    judge: at => supply(at, 'الشريط'), fault: broke(plan, [PS[0] + 1, PS[1] - 2, 2]),
    test: flick(plan, ['L', 'K', 'N', 'DC'], ['أضاء الشريط. الخطوط النحاسية عليه هي مواضع القص الوحيدة. أطفئه.', 'انطفأ. شغّله مرة أخيرة.', 'يعمل.'], { title: 'شريط LED جاهز', text: 'اضرب واط المتر في عدد الأمتار، وخذ محوّلًا أكبر بالربع تقريبًا: شريط 10 واط للمتر بطول 5 أمتار يحتاج 50 واط، فخذ 60 أو أكثر. وجهد المحوّل يساوي جهد الشريط تمامًا.' }),
  }); };

/* ---------- مقبس بمنافذ USB ومقبس الأحمال العالية ---------- */
const wallPlan = { frame: [4, 1.6, 27, 32], build({ add, run, from, stream, door }) { door(-10.6); ['L', 'N', 'E'].forEach((h, i) => { const p = from(1.15 + i * 0.45, SOCK[0] - 0.45 + i * 0.45, 12.85 - i * 0.45, Z, -4.6); run(h === 'E' ? 0.18 : 0.22, M.std(HUES[h]), p); stream('s', h === 'N' ? BLU : h === 'E' ? GRN : YEL, p.map(q => [q[0], q[1], q[2] + 0.4]), h === 'N', h === 'E'); }); } };
const wallNote = t => [['من الطبلون', -3.4, 9.6, 0, 'src'], [t, SOCK[0], -10]];
const atDevice = (view, pt) => ({ g, w, back }, v) => { w.view(...view); w.wait(1.4, () => { const P = v3(...pt); if (v.kind === 'shock') { g.sound('zap'); g.flash(); w.dimTo(0.75); w.spark(P, 'arc', P.clone().add(v3(0.4, -3, 0.4))); } else if (v.kind === 'bang' || v.kind === 'trip') { if (v.kind === 'bang') { g.sound('bang'); g.flash(); w.spark(P, 'bang'); } w.lights(0); w.wait(0.4, () => g.sound('breaker')); } else { g.sound('warn'); w.dimTo(0.35); } g.fail(v, back); }); };
const usbGame = (g, w) => circuit(g, w, {
  plan: wallPlan, feed: 1, o: SOCK, k: 1.6, show: ['s'],
  stations: [{ kind: 'outlet', usb: 1, n: 0, name: 'مقبس USB', x: 0, notes: [['ثلاثة أسلاك كالمقبس العادي\nوالصندوق الكحلي تحتها: محوّل إلى 5 فولت', 1.3, 2.6, 'src']] }],
  intro: 'مقبس فيه منفذا USB لشحن الجوال دون رأس شاحن. توصيله كالمقبس العادي تمامًا، لأن في ظهره محوّلًا صغيرًا يحوّل 230 فولت إلى 5 فولت مستمرة.',
  notes: wallNote('مقبس USB'),
  why: { 'L>TL0': 'البني في L: الطور يغذي فتحات المقبس ومحوّل USB معًا.', 'N>TN0': 'الأزرق في N: يعيد التيار إلى المصدر.', 'E>TE0': 'الأخضر والأصفر في الأرضي: يحمي من يستعمل جهازًا هيكله معدني.' },
  judge: at => earthed({ L: at.TL0, E: at.TE0, N: at.TN0 }, 'جهاز موصول بالمقبس'), fault: atDevice([0, -1.9, 6.4, 9.2], [0, -2.6, 1.6]),
  test({ g, w, ds: [d] }) {
    const X = w.S, scr = lum(0x2fbf71), phone = group(slab(1.9, 3.7, 0.25, 0.3, M.dark()), slab(1.65, 3.3, 0.03, 0.15, M.std(0x0d1a2b), [0, 0, 0.25], [], 0.01), slab(0.9, 1.1, 0.03, 0.1, scr, [0, 0, 0.28], [], 0.01)), tip = slab(0.62, 0.7, 0.55, 0.08, M.white()), wire = cord(X, { root: [2.9, -6.1, 0.4], home: [d.ports[1].x, d.ports[1].y - 0.4, 1.9], hue: 'G', lead: [0, -1, 0.4], free: [0, 0.3, -1] }); phone.position.set(2.9, -4.2, 0.3); X.add(phone, tip); phone.visible = tip.visible = false; wire.show(false);
    const v = [0.6, -1.9, 7.6, 10]; w.view(...v); g.say('افحص المقبس أولًا بفاحص المقابس.');
    g.targets([{ id: 'plug', label: 'فاحص المقابس', big: true, at: () => v3(0, -0.5, 1.5), tap() { g.targets([]); d.plug.visible = true; w.anim(0.8, k => d.plug.position.set(2 * (1 - k), -3 * (1 - k) - 0.3 * k, 1.05 + 4 * (1 - k)), () => { d.lamp(1); g.sound('beep'); g.say('المقبس سليم. الآن اشحن الجوال من منفذ USB.', ['اشحنه', () => { g.say('…'); d.plug.visible = false; phone.visible = tip.visible = true; wire.show(true); const P = d.ports[1]; w.anim(0.8, k => { tip.position.set(P.x, P.y, 1.05 + 3 * (1 - k)); wire.tip.set(P.x, P.y - 0.1, 1.6 + 3 * (1 - k)); wire.draw(1); }, () => { g.sound('snap'); scr.on(1); g.meter('5 V', 'مستمر، من منفذ USB', 1); g.say('الجوال يشحن.'); w.wait(2.4, () => { g.meter(); g.win({ title: 'مقبس USB جاهز', text: 'المنفذان يتقاسمان قدرة المحوّل، فقد يبطؤ الشحن إن استعملتهما معًا. والمحوّل يحتاج مكانًا، فتأكد من عمق العلبة قبل الشراء.' }); }); }); }]); }); } }]); },
});
function heavyPart() {
  const b = block(['L', 'EARTH', 'N'], 1.25, -0.5, 0.35, M.std(0x59636e)), blue = M.std(0x1f63c4, { roughness: 0.4 }); b.g.scale.setScalar(1.05); const g = group(slab(5, 6, 0.2, 0.2, M.std(0xdfe3e6), [0, 0, 0]), slab(5.2, 6.2, 1.3, 0.3, M.std(0xdfe3e6), [0, 0, 0], [[0, 0, 4.7, 5.7, 0.2]], 0.06), rod(0.6, 0.03, M.dark(), [0, 2.1, 0.22]), b.g);
  const lid = group(slab(5.3, 6.3, 0.5, 0.35, M.std(0xeef1f3), [0, 0, 0], [], 0.1), rod(1.9, 1.1, blue, [0, -0.3, 0.9]), rod(1.65, 0.05, M.std(0x123f80), [0, -0.3, 1.46]), rod(1.3, 0.08, blue, [0, -0.3, 1.49]), ...[[0, -0.95, 0.3], [-0.62, 0.05, 0.22], [0.62, 0.05, 0.22]].map(([x, y, r]) => rod(r, 0.04, M.dark(), [x, y, 1.54])), words('32A  230V', 1.8, [0, 2.4, 0.53], '#1d3a63'));
  const L = q => ({ root: [q * 0.3, 2.1, 0], home: [q * 1.85, 1.35 - (q ? 0 : 0.25), 1.8], lead: [q * 0.3, -0.1, 1], free: [0, -1, 0.1] }); return { g, b, fat: 0.25, leads: { L: L(-1), E: L(0), N: L(1) }, lids: [{ o: lid, text: 'ركّب وجه المقبس.', from: [0.8, -6.4, 2], to: [0, 0, 1.15] }] };
}
const heavyGame = (g, w) => circuit(g, w, {
  plan: wallPlan, feed: 4, o: SOCK, k: 1.6, show: ['s'],
  stations: [{ make: unit, part: heavyPart(), name: 'مقبس الأحمال العالية', x: 0, y: 0, view: [0, -1, 7.4, 10.4], terms: id3('h'), cords: ['L', 'E', 'N'], notes: [['أسلاك أغلظ من المعتاد\nلأن التيار أكبر', 0.6, 3.5, 'src'], ['براغٍ كبيرة:\nالشد الجيد هنا أهم', 0.3, -2.6]] }],
  intro: 'فرن أو مكيف كبير أو شاحن سيارة يسحب تيارًا كبيرًا ساعات طويلة. فله قاطع وحده في اللوحة، وسلك غليظ لا يشاركه فيه أحد، ومقبس يتحمل تياره.',
  notes: wallNote('مقبس 32 أمبير'),
  why: { 'L>hL': 'البني في L: الطور من قاطع خاص بهذا المقبس وحده.', 'N>hN': 'الأزرق في N: يحمل تيار الرجوع كاملًا، فغلظه كغلظ الطور.', 'E>hE': 'الأخضر والأصفر في الأرضي: أجهزة الأحمال العالية هياكلها معدنية غالبًا.' },
  judge: at => earthed(read(at, 'h'), 'هيكل الجهاز'), fault: atDevice([0, -1.6, 7.4, 10], [0, -1, 2]),
  test({ g, w, R }) {
    const plug = group(rod(1.75, 2, M.std(0x1f63c4), [0, 0, 1]), rod(0.5, 1.2, M.dark(), [0, 0, 2.5])); w.S.add(plug); plug.visible = false; w.view(0, -1.6, 7.6, 11); g.say('أدخل قابس الفرن.');
    g.targets([{ id: 'plug', label: 'قابس الفرن', big: true, at: () => v3(0, -0.3, 2.7), tap() { g.targets([]); plug.visible = true; w.anim(0.9, k => plug.position.set(2 * (1 - k), -0.3 - 4 * (1 - k), 2.6 + 4 * (1 - k)), () => { g.sound('snap'); w.wait(0.6, () => { g.meter('28 A', 'القاطع 32 والسلك 6 مم²', 1); R.view(); w.xray(1); R.live(['s']); g.say('الفرن يسحب 28 أمبير، والقاطع والسلك يتحملانها. ماذا لو كان على دائرة المقابس العادية؟', ['جرّب', () => {
      g.meter('28 A', 'القاطع 16 والسلك 2.5 مم²', 0); g.say('التيار أكبر من طاقة القاطع والسلك، فالسلك يسخن داخل الجدار…'); g.sound('warn'); w.wait(2.6, () => { g.sound('breaker'); R.live([]); w.dimTo(0.75); g.meter('0 A', 'فصل القاطع', 0); w.wait(1.8, () => { w.xray(0); w.lights(1); g.meter(); g.win({ title: 'لكل حمل كبير دائرته', text: 'فصل القاطع ليحمي السلك. ولا تعالج ذلك بقاطع أكبر، فحينها يحترق السلك قبل أن يفصل. مقاس السلك والقاطع يحسبه كهربائي حسب التيار والطول وطريقة التمديد.' }); }); }); }]); }); }); } }]); },
});
const at0 = build => ({ holes: [], build }), box = [0, 0, 3.5, 3.5, 0.12];
export { KEY, SRC, atDevice, broke, flick, id3, kit, lum, shine, stick, unit };
export const MORE = { spot: at0(spotGame), down: at0(downGame), round: at0(roundGame), tube: at0(tubeGame), chandelier: at0(chandGame), dimmer: { holes: [[0, 0, 2.4, 2.5, 0.12]], build: dimGame }, strip: at0(stripGame), usb: { holes: [box], build: usbGame }, heavy: at0(heavyGame) };
