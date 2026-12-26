// مقابس الإشارة: التلفزيون والإنترنت. لا قاطع لها ولا 230 فولت، فمراحلها تبدأ بتجهيز الكيبل.
import { M, T, backbox, cord, group, orb, rod, screw, slab, v3, words } from './scene.js';
import { lanVerdict, phoneVerdict, tvVerdict } from './rules.js';
import { CY, SOCK, YEL, aim, circuit, cover, spot, tuck } from './levels.js';

const K = 1.6, VIEW = [0, -1.9, 6.4, 9.2], LOW = [0, -4.05, 0.8];
/** إطار المقبس من الأمام، وظهره (back) يواجه اللاعب وهو معلّق. */
function shell(inner) {
  const back = group(slab(3.2, 3.5, 0.45, 0.14, M.white(), [0, 0, 0.1]), ...inner); back.rotation.y = Math.PI;
  const slot = [-1.98, 1.98].flatMap(x => [-0.95, 0.95].map(y => [x, y, 0.24, 0.5, 0.11]));
  return { back, mod: group(slab(4.7, 4.5, 0.12, 0.16, M.steel(), [0, 0, 0], slot, 0.03), slab(3.3, 3.3, 0.35, 0.1, M.white(), [0, 0, 0.1]), back), lid: extra => group(slab(5.6, 5.6, 0.85, 0.42, M.white(), [0, 0, 0], [], 0.14), slab(3.9, 3.9, 0.05, 0.25, M.white(), [0, 0, 0.83], [], 0.02), ...extra) };
}
/** مقبس إشارة: كيبل واحد يخرج من العلبة، ومن طرفه تتفرع أسلاكه (cords). */
function plate(S, { name, notes, terms, part: p, wires }) {
  const { mod, back, lid, b } = p, d = { name, notes, x: 0, y: 0, part: p, screws: b.screws, view: VIEW, set() {}, fix: p.fix }, world = q => { back.updateWorldMatrix(true, false); return back.localToWorld(v3(...q)); }, neck = () => world(p.neck);
  const main = cord(S, { root: [0, 0.6, -1.6], home: [0, 0, 0], hue: p.skin, r: 0.32, lead: [0, 0.2, 1], free: [0, -1, 0] }); main.end.scale.setScalar(0.001); S.add(backbox(3.5, 3.5, 1.7), mod, lid);
  d.cords = wires.map(({ id, label, home, free, make }) => { const c = Object.assign(make(S, { root: [0, 0, 0], home, lead: [Math.sign(home[0]) * 0.5, -1, 0.5], free }), { id, k: id, name: label }), draw = c.draw; c.draw = f => { const n = neck(), moved = n.distanceToSquared(c.root) > 1e-7; c.root.copy(n); draw(f || moved); }; return c; });
  d.holes = terms.map(([id, tag, label], i) => ({ id, tag, label, at: () => spot(b, i), dir: () => aim(b, i) })); d.main = main;
  d.reset = () => { mod.position.set(...LOW); mod.rotation.set(0, Math.PI, 0); mod.visible = true; lid.visible = false; b.screws.forEach(q => q.turn(0)); p.undo?.(); main.show(true); main.tip.copy(neck()); main.dir.set(0, -1, 0); main.draw(1); d.cords.forEach(c => { c.show(true); c.at = ''; c.tip.copy(c.home).add(v3(0, 0.01, 0)); c.dir.copy(c.free); c.draw(1); }); };
  d.lid = (g, w, done) => ({ enter() { g.targets([]); g.say(`${name}: ندخله في علبته، والكيبل خلفه دون ثنية حادة…`); w.view(...VIEW);
    w.wait(0.6, () => tuck(w, mod, v3(0, 0, 0.09), [[main, neck], ...d.cords.map(c => { const h = d.holes.find(h => h.id === c.at); return [c, h.at, h.dir]; })], k => { mod.rotation.y = Math.PI * (1 - k); }, () => { g.sound('snap'); cover(g, w, '', `اسحب غطاء ${name}.`, lid, [0.3, -5.2, 1.2], [0, 0, 0.2], () => VIEW, done).enter(); })); } });
  return d;
}
/** شاشة تتبدل صورتها. */
function display(w, h) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; const k = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })), text = (s, y, size = 24) => { k.fillStyle = '#fff'; k.font = `700 ${size}px system-ui,sans-serif`; k.textAlign = 'center'; k.direction = 'rtl'; k.fillText(s, 160, y); };
  m.show = (kind, line = '') => { k.fillStyle = '#10151d'; k.fillRect(0, 0, 320, 180);
    if (kind === 'pic') { const q = k.createLinearGradient(0, 0, 0, 180); q.addColorStop(0, '#2e7fd0'); q.addColorStop(0.62, '#f6c98a'); q.addColorStop(0.63, '#2f7d4f'); q.addColorStop(1, '#1c5536'); k.fillStyle = q; k.fillRect(0, 0, 320, 180); k.fillStyle = '#fff2b0'; k.beginPath(); k.arc(235, 62, 20, 0, 7); k.fill(); k.fillStyle = '#5a6f86'; k.beginPath(); k.moveTo(20, 113); k.lineTo(95, 45); k.lineTo(170, 113); k.fill(); }
    if (kind === 'net') { k.fillStyle = '#1d3a63'; k.fillRect(0, 0, 320, 180); text('متصل', 74, 34); text(line, 120, 30); } if (kind === 'none') text(line, 98, 28); t.needsUpdate = true; }; m.show('off'); return m;
}
/** تجهيز الكيبل: خطوات بلمسة، كل واحدة تكشف طبقة. */
const prep = (part, steps) => ({ g, w, ds: [d] }) => ({ name: 'تجهيز الكيبل', enter() {
  g.reset(); d.part.mod.visible = false; d.cords.forEach(c => c.show(false)); w.view(...VIEW); part.start(); let n = 0;
  const next = () => { if (n === steps.length) { part.stop(); g.next(); return; } const [text, label, at, run] = steps[n++]; g.say(text); g.targets([{ id: 'strip', label, big: true, at: () => v3(...at), tap() { g.targets([]); g.sound('turn'); w.anim(0.8, run, () => { g.sound('connect'); w.wait(0.5, next); }); } }]); }; next();
} });
const roomOf = (way, more, frame = [4, 1.6, 27, 32]) => ({ frame, build(k) { k.door(-10.6); k.run(0.24, M.std(0xeeeeea), way); k.stream('s', YEL, way.map(q => [q[0], q[1], q[2] + 0.45])); more(k); } });
const toRoom = (x, y, z = 0) => v3((x - SOCK[0]) * K, (y - SOCK[1]) * K, z * K);
const wrong = (off) => ({ g, w, R, back }, v) => { R.view(); w.wait(1.5, () => { off(v); g.sound('dead'); w.wait(1, () => g.fail(v, back)); }); };

/* ---------- التلفزيون ---------- */
function tvPart(S) {
  const clamp = group(slab(1.7, 0.62, 0.22, 0.12, M.steel(), [0, 0, 0]), slab(0.7, 0.62, 0.2, 0.1, M.steel(), [0, 0, 0.2])), can = M.std(0xaeb4ba, { metalness: 0.85, roughness: 0.4 }), s = [screw([-0.62, 0.55, 0.98], 0.17), screw([0.62, 0.55, 0.98], 0.17), screw([0, -0.95, 1.18], 0.2)]; clamp.position.set(0, 0.55, 0.68);
  const { back, mod, lid } = shell([slab(2.7, 2.9, 0.2, 0.12, can, [0, 0, 0.5]), clamp, slab(0.95, 0.95, 0.5, 0.08, M.std(0xf2efe6), [0, -0.85, 0.66]), slab(0.52, 0.62, 0.4, 0.06, M.brass(), [0, -0.85, 0.76]), ...s]);
  const g = group(); back.add(g); const b = { g, holes: [v3(0, 0.62, 0.76), v3(0, -0.5, 1.1)], dirs: [v3(0, -1, -0.1), v3(0, -1, -0.1)], screws: s };
  // الكيبل المحوري بطبقاته، من الخارج إلى القلب
  const white = M.std(0xf0efe9), mesh = M.std(0x9ba1a8, { metalness: 0.8, roughness: 0.55 }), sheath = rod(0.42, 2.6, white, [0, -1.3, 0], 'y'), braid = rod(0.36, 2.6, mesh, [0, -1.3, 0], 'y'), fold = rod(0.5, 0.8, mesh, [0, 0.45, 0], 'y'), foam = rod(0.26, 2, M.std(0xffffff), [0, -1.6, 0], 'y'), stub = rod(0.26, 0.6, M.std(0xffffff), [0, -0.3, 0], 'y'), core = rod(0.08, 2.6, M.copper(), [0, -1.3, 0], 'y'), demo = group(rod(0.42, 1, white, [0, 0.5, 0], 'y'), sheath, braid, fold, foam, stub, core); demo.position.set(0, -2.5, 1.6); S.add(demo); demo.visible = false;
  const slide = (o, y) => k => { o.position.y = y - 2.6 * k; o.visible = k < 1; };
  return { back, mod, lid: lid([rod(0.62, 0.35, M.steel(), [0, 0, 1]), rod(0.48, 0.03, M.dark(), [0, 0, 1.18]), rod(0.13, 0.1, M.brass(), [0, 0, 1.2]), words('TV', 0.8, [0, 1.25, 0.9])]), b, neck: [0, 1.62, 0.85], skin: 0xf0efe9, start() { demo.visible = sheath.visible = braid.visible = foam.visible = true; fold.visible = false; braid.scale.y = 1; sheath.position.y = braid.position.y = -1.3; foam.position.y = -1.6; }, stop() { demo.visible = false; }, undo() { demo.visible = false; },
    steps: [['هذا كيبل محوري. المس غلافه الخارجي لتنزعه، دون أن تجرح ما تحته.', 'الغلاف الخارجي', [0, -4, 2.1], slide(sheath, -1.3)], ['هذه الشبكة (Braid): درع معدني يحمي الإشارة من التشويش. المسها لتطويها إلى الخلف.', 'الشبكة', [0, -4, 2.1], k => { braid.scale.y = Math.max(0.01, 1 - k); braid.position.y = -1.3 * (1 - k); fold.visible = k > 0.5; braid.visible = k < 1; }], ['وهذا عازل يفصل الشبكة عن القلب. المسه لتنزع طرفه وتكشف القلب النحاسي.', 'العازل', [0, -4.4, 2], slide(foam, -1.6)]] };
}
const tvGame = (g, w) => { const scr = display(12.2, 6.9), part = tvPart(w.S), lead = cord(w.S, { root: [0, 0, 1.3], home: [0, 9.6, 0.9], hue: 'B', lead: [0, -0.4, 1], free: [0, 1, 0] }); lead.show(false);
  const plan = roomOf([[9, CY + 1.2, -0.8], [9, -4.6, -0.8]], ({ add }) => { scr.position.set(9, 4, 0.72); add(slab(12.8, 7.5, 0.55, 0.15, M.dark(), [9, 4, 0.1]), scr); });
  return circuit(g, w, { signal: 1, fixName: 'التثبيت', plan, o: SOCK, k: K, show: ['s'],
    prep: prep(part, part.steps),
    stations: [{ make: plate, part, name: 'مقبس التلفزيون', terms: [['s', 'شبكة', 'مشبك الشبكة'], ['c', 'قلب', 'برغي القلب']], wires: [{ id: 'CO', label: 'القلب النحاسي', home: [-1.75, -2.9, 2.3], free: [-0.5, -1, 0.2], make: (S, o) => cord(S, { ...o, hue: 0xd97b45, r: 0.09 }) }, { id: 'BR', label: 'الشبكة', home: [1.75, -2.9, 2.3], free: [0.5, -1, 0.2], make: (S, o) => cord(S, { ...o, hue: 'G', r: 0.17 }) }], notes: [['كيبل واحد فيه موصلان:\nقلب في الوسط وشبكة حوله', 1.2, 2.6, 'src']] }],
    intro: 'ينزل كيبل الهوائي من السطح داخل الجدار إلى مقبس خلف التلفزيون. يحمل إشارة ضعيفة لا كهرباء البيت، فلا قاطع له، لكنه يتأثر بأي توصيل سيئ.',
    notes: [['من الهوائي\nفوق السطح', 7.6, 13.4, 0, 'src'], ['مقبس التلفزيون', 9, -9.6]],
    why: { 'CO>c': 'القلب في البرغي الأوسط: هو الذي يحمل الإشارة إلى التلفزيون.', 'BR>s': 'الشبكة تحت المشبك: هي طريق الرجوع والدرع الذي يبعد التشويش. ولا يجوز أن تلمس القلب.' },
    judge: tvVerdict, fault: wrong(() => scr.show('none', 'لا توجد إشارة')),
    test({ w, R }) { R.view(); w.xray(1); R.live(['s']); g.say('وصّل سلك التلفزيون بالمقبس.');
      const done = () => { w.xray(0); R.live([]); g.win({ title: 'مقبس التلفزيون جاهز', text: 'أبعده عن أسلاك الكهرباء، وضعه في علبة مستقلة عنها. وكل مقسّم تضيفه يضعف الإشارة. أما كيبل الدش فيحمل جهدًا صغيرًا من الرسيفر إلى اللاقط، فافصل الرسيفر قبل لمسه.' }); };
      const stray = () => { scr.show('none', 'لا توجد إشارة'); R.live([]); g.sound('dead'); g.say('لمست شعرة من الشبكة القلب، فرجعت الإشارة من أقصر طريق ولم تصل إلى التلفزيون. هذا أشهر عطل في هذا المقبس.', ['أبعد الشعرة', () => { g.say('…'); g.sound('tight'); scr.show('pic'); R.live(['s']); w.wait(1.5, done); }]); };
      g.targets([{ id: 'plug', label: 'مقبس التلفزيون', big: true, at: () => v3(0, 0, 1.5), tap() { g.targets([]); lead.show(true); lead.draw(1); g.sound('snap'); w.wait(0.6, () => { scr.show('pic'); g.sound('ok'); g.say('وصلت الإشارة. ماذا لو بقيت شعرة من الشبكة تلمس القلب؟', ['جرّب', stray]); }); } }]); },
  }); };

/* ---------- الإنترنت ---------- */
const PAIR = { PB: [0x1f5fd6, 'الزوج الأزرق', '4 5'], PO: [0xf0801c, 'الزوج البرتقالي', '1 2'], PG: [0x1f9a45, 'الزوج الأخضر', '3 6'], PW: [0x7a4326, 'الزوج البني', '7 8'] };
/** زوج مجدول: سلك ملون وسلك أبيض بخط من لونه، يلتفان ثم يفترقان عند الطرف. */
function pairCord(S, o) {
  const c = cord(S, { ...o, r: 0.05 }), skins = [M.std(o.hue), M.std(0xffffff, { map: (() => { const q = document.createElement('canvas'); q.width = 32; q.height = 8; const k = q.getContext('2d'); k.fillStyle = '#f7f7f2'; k.fillRect(0, 0, 8, 32); k.fillStyle = `#${o.hue.toString(16).padStart(6, '0')}`; k.fillRect(0, 0, 8, 9); const t = new T.CanvasTexture(q); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 1); return t; })() })], two = skins.map(m => { const q = new T.Mesh(new T.BufferGeometry(), m); q.frustumCulled = false; q.castShadow = true; S.add(q); return q; }), draw = c.draw, show = c.show, N = 70; let last;
  c.draw = f => { draw(f); if (c.curve === last) return; last = c.curve; const pts = [[], []], a = v3(), n = v3(), e = v3(), z = v3(0, 0, 1);
    for (let i = 0; i <= N; i++) { const t = i / N, p = last.getPoint(t); last.getTangent(t, a); n.crossVectors(a, z); if (n.lengthSq() < 1e-4) n.set(1, 0, 0); n.normalize(); e.crossVectors(a, n).normalize(); const u = t * 34, m = Math.max(0, (t - 0.84) / 0.16), r = 0.11; [1, -1].forEach((s, j) => { const h = n.clone().multiplyScalar(Math.cos(u) * r * s).addScaledVector(e, Math.sin(u) * r * s), flat = v3(0, 0.21 * s, 0); pts[j].push(p.clone().add(h.lerp(flat, m))); }); }
    two.forEach((q, j) => { q.geometry.dispose(); q.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts[j]), 110, 0.1, 8); }); };
  c.show = k => { show(k); c.body.visible = c.end.visible = false; two.forEach(q => { q.visible = k; }); }; return c;
}
const JACK = [['jo', 'PO', -1, 0.72], ['jb', 'PB', -1, -0.62], ['jg', 'PG', 1, 0.72], ['jw', 'PW', 1, -0.62]];
function lanPart(S) {
  const tower = (s, y) => [0.21, -0.21].flatMap(q => [slab(0.62, 0.1, 0.62, 0.03, M.std(0xd8dde2), [s * 1, y + q + 0.17, 0.6], [], 0.015), slab(0.5, 0.05, 0.1, 0.01, M.brass(), [s * 1, y + q, 0.78], [], 0.01)]), chips = JACK.flatMap(([, id, s, y]) => { const c = M.std(PAIR[id][0]); return [slab(0.3, 0.3, 0.05, 0.03, c, [s * 1.62, y + 0.21, 0.66], [], 0.01), slab(0.3, 0.3, 0.05, 0.03, M.std(0xffffff), [s * 1.62, y - 0.21, 0.66], [], 0.01), slab(0.3, 0.11, 0.05, 0.02, c, [s * 1.62, y - 0.21, 0.68], [], 0.01)]; });
  const { back, mod, lid } = shell([slab(3.6, 3, 0.2, 0.1, M.std(0x27303c), [0, 0, 0.5]), slab(1.1, 3, 0.35, 0.08, M.std(0x3a4552), [0, 0, 0.6]), words('T568B', 1, [0, -1.25, 0.98], '#ffffff'), ...JACK.flatMap(([, , s, y]) => tower(s, y)), ...chips]), g = group(); back.add(g);
  const b = { g, holes: JACK.map(([, , s, y]) => v3(s * 1.12, y, 1.12)), dirs: JACK.map(([, , s]) => v3(s, 0, -0.12).normalize()), screws: [] }, jacket = rod(0.42, 2.8, M.std(0x5f7fa8), [0, -3.9, 1.6], 'y'); S.add(jacket); jacket.visible = false;
  const tool = group(rod(0.12, 0.7, M.steel(), [0, 0, 0.35]), rod(0.34, 2.6, M.orange(), [0, 0, 1.9], 'z', 0.28), rod(0.36, 0.4, M.navy(), [0, 0, 3])); tool.rotation.set(0.3, 0.35, 0); tool.visible = false; S.add(tool);
  return { back, mod, b, tool, lid: lid([slab(1.5, 1.35, 0.06, 0.08, M.std(0xd9d5ca), [0, 0, 0.88], [], 0.02), slab(1.1, 0.8, 0.03, 0.03, M.dark(), [0, 0.05, 0.94], [], 0.005), slab(0.5, 0.25, 0.03, 0.02, M.dark(), [0, -0.42, 0.94], [], 0.005), ...Array.from({ length: 8 }, (_, i) => slab(0.05, 0.3, 0.02, 0.005, M.brass(), [(i - 3.5) * 0.115, 0.25, 0.97], [], 0.003)), words('LAN', 0.9, [0, 1.25, 0.9])]), neck: [0, 1.6, 0.95], skin: 0x5f7fa8,
    start() { jacket.visible = true; jacket.position.y = -3.9; }, stop() { jacket.visible = false; }, undo() { jacket.visible = tool.visible = false; },
    fix(g, w, done) { let n = 0; const left = new Set([0, 1, 2, 3]); w.view(...VIEW); const list = () => { g.say(`اكبس كل زوج بأداة الكبس حتى تسمع الطقّة. الشفرة تشق العازل وتلمس النحاس، فلا حاجة لتعريته. (${n} من 4)`); g.targets([...left].map(i => ({ id: `s${i}`, label: `اكبس ${PAIR[JACK[i][1]][1]}`, cls: 'scr', at: () => spot(b, i), tap() { g.targets([]); const p = spot(b, i); tool.visible = true; w.anim(0.45, k => tool.position.copy(p).add(v3(0, 0, 1.6 * Math.abs(1 - 2 * k) ** 1.5 - 0.1)), () => { tool.visible = false; g.sound('snap'); left.delete(i); n++; if (left.size) list(); else w.wait(0.3, done); }); } }))); }; list(); },
    steps: [['هذا كيبل شبكة Cat6. المس غلافه لتنزع نحو 3 سنتيمترات منه.', 'غلاف الكيبل', [0, -4, 2.1], k => { jacket.position.y = -3.9 - 3 * k; jacket.visible = k < 1; }]] };
}
const lanGame = (g, w) => { const scr = display(5, 2.9), part = lanPart(w.S), lamp = M.std(0x1a2b20), test = group(slab(2.6, 3.6, 0.7, 0.25, M.orange(), [0, 0, 0]), words('1 2 3 4 5 6 7 8', 2.2, [0, 1.15, 0.72], '#ffffff', 320)), leds = Array.from({ length: 8 }, (_, i) => M.std(0x26332a)); leds.forEach((m, i) => test.add(orb(0.11, m, [(i - 3.5) * 0.27, 0.6, 0.74]))); test.position.set(0, -4.6, 0.6); test.visible = false; const lead = cord(w.S, { root: [0, 0, 1.3], home: [0, -2.9, 1], hue: 'G', lead: [0, -0.3, 1], free: [0, -1, 0] }); lead.show(false); w.S.add(test);
  const plan = roomOf([[1.5, 7.6, -0.8], [1.5, 4, -0.8], [9, 4, -0.8], [9, -4.6, -0.8]], ({ add }) => { add(slab(4.6, 0.3, 2.2, 0.05, M.std(0x9a7350), [1.5, 7.2, 0]), slab(3.6, 0.9, 1.6, 0.15, M.dark(), [1.5, 7.85, 0.3]), ...[-1.4, 1.4].map(q => rod(0.12, 2.6, M.dark(), [1.5 + q, 9.4, 0.8], 'y')), ...[-0.8, -0.4, 0].map(q => orb(0.11, lamp, [1.5 + q, 7.85, 1.92])));
    scr.position.set(14.4, -5.1, 3.9); add(slab(6.4, 0.35, 5, 0.05, M.std(0x9a7350), [14.4, -7.9, 0.1]), ...[-2.8, 2.8].map(q => slab(0.35, 6, 0.35, 0.05, M.std(0x7d5b3d), [14.4 + q, -10.9, 4.2])), slab(5.4, 3.3, 0.16, 0.12, M.dark(), [14.4, -5.1, 3.7]), slab(5.4, 0.18, 1.2, 0.05, M.std(0x9aa1a8), [14.4, -6.9, 3.8])); }, [6.8, 1.6, 27, 32]);
  return circuit(g, w, { signal: 1, fixName: 'الكبس', plan, o: SOCK, k: K, show: ['s'],
    prep: prep(part, part.steps),
    stations: [{ make: plate, part, name: 'مقبس الإنترنت', terms: JACK.map(([id, p]) => [id, PAIR[p][2], `فتحتا ${PAIR[p][1]}`]), wires: [['PG', -1.95, -3], ['PW', -1.35, -1.7], ['PB', 1.35, -1.7], ['PO', 1.95, -3]].map(([id, x, y]) => ({ id, label: PAIR[id][1], home: [x, y, 2.4], free: [Math.sign(x), -0.35, 0.2], make: (S, o) => pairCord(S, { ...o, hue: PAIR[id][0] }) })), notes: [['أربعة أزواج: طابق لون كل زوج\nمع الملصق بجانب فتحته', 1.6, 2.6, 'src']] }],
    intro: 'كيبل الشبكة يخرج من الراوتر داخل الجدار إلى مقبس قرب المكتب. فيه ثمانية أسلاك رفيعة في أربعة أزواج مجدولة، والجدل يلغي التشويش بينها.',
    notes: [['الراوتر', 1.5, 12], ['مقبس الإنترنت', 7.6, -9.6], ['الحاسوب', 14.6, -1.6]],
    why: { 'PO>jo': 'البرتقالي في 1 و2: كما في الملصق B. أبقِ الجدل قريبًا من الفتحة، فلا تفكّ أكثر من نحو 13 مليمترًا.', 'PG>jg': 'الأخضر في 3 و6: سلكا الزوج متجاوران في المقبس وإن تباعد رقماهما في الفيش.', 'PB>jb': 'الأزرق في 4 و5: زوج يعمل في سرعة الجيجابت وما فوقها.', 'PW>jw': 'البني في 7 و8: وبه تكتمل الأزواج الأربعة التي تحتاجها سرعة الجيجابت.' },
    judge: lanVerdict, fault: wrong(v => scr.show('none', v.half ? 'اتصال غير مضمون' : 'لا يوجد اتصال')),
    test({ w, R }) { w.view(0, -1.9, 7, 10); g.say('افحص الأسلاك الثمانية بفاحص الشبكة.'); const glow = (m, k) => { m.emissive.set(k ? 0x35ff70 : 0); m.emissiveIntensity = 2.2; };
      const done = () => { w.xray(0); R.live([]); g.win({ title: 'مقبس الإنترنت جاهز', text: 'استعمل الترتيب نفسه (A أو B) في طرفي الكيبل، ولا تتجاوز 90 مترًا داخل الجدار، وأبعده عن أسلاك الكهرباء حتى لا تشوش عليه. وترتيب الفتحات يختلف بين المصانع، فاتبع الألوان لا المواضع.' }); };
      const slow = () => { scr.show('net', '100 Mbps'); g.sound('warn'); g.say('سلك بني واحد لم يلمس الشفرة، فبقي زوجان سليمان يكفيان 100 ميجابت فقط. البطء المفاجئ قد يكون من المقبس لا من الشركة.', ['اكبسه من جديد', () => { g.say('…'); g.sound('snap'); scr.show('net', '1000 Mbps'); w.wait(1.5, done); }]); };
      const online = () => { test.visible = false; lead.show(false); leds.forEach(m => glow(m, 0)); g.meter(); R.view(); w.xray(1); R.live(['s']); glow(lamp, 1); scr.show('net', '1000 Mbps'); g.sound('ok'); lead.home.copy(toRoom(12, -7, 4)); lead.show(true); lead.tip.copy(lead.home); lead.dir.set(1, 0.2, 0); lead.draw(1); g.say('الحاسوب متصل بسرعة 1000 ميجابت. ماذا لو لم يُكبس سلك واحد جيدًا؟', ['جرّب', slow]); };
      g.targets([{ id: 'plug', label: 'فاحص الشبكة', big: true, at: () => v3(0, 0, 1.5), tap() { g.targets([]); test.visible = true; lead.show(true); lead.tip.set(0, -2.9, 1); lead.dir.set(0, -1, 0); lead.draw(1); g.sound('snap'); leds.forEach((m, i) => w.wait(0.5 + i * 0.3, () => { glow(m, 1); g.sound('beep'); g.meter(`${i + 1} / 8`, 'سلك سليم', 1); })); w.wait(3.4, () => g.say('الثمانية بالترتيب. الآن وصّل الحاسوب.', ['وصّله', online])); } }]); },
  }); };
/* ---------- الهاتف ---------- */
/** أربعة أطراف: الأحمر والأخضر للخط الأول (وسط المقبس)، والأسود والأصفر لخط ثانٍ. */
const LINE = [['rr', 'أحمر', 0xc62f2b, -1, 0.75, 'الطرف الأحمر'], ['gg', 'أخضر', 0x1f9a45, 1, 0.75, 'الطرف الأخضر'], ['kk', 'أسود', 0x23262c, -1, -0.75, 'الطرف الأسود'], ['yy', 'أصفر', 0xe5bd1f, 1, -0.75, 'الطرف الأصفر']];
const striped = c => M.std(0xffffff, { map: (() => { const q = document.createElement('canvas'); q.width = 32; q.height = 8; const k = q.getContext('2d'); k.fillStyle = '#f7f7f2'; k.fillRect(0, 0, 32, 8); k.fillStyle = c; k.fillRect(0, 0, 12, 8); const t = new T.CanvasTexture(q); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(14, 1); return t; })() });
const thinCord = (S, o, stripe) => { const c = cord(S, { ...o, r: 0.11 }); if (stripe) c.body.material = striped(stripe); return c; };
function phonePart(S) {
  const s = LINE.map(([, , , x, y]) => screw([x * 0.98, y, 0.98], 0.24)), leads = LINE.map(([, , h, x, y]) => { const c = new T.QuadraticBezierCurve3(v3(x * 0.7, y, 0.92), v3(x * 0.45, y * 0.9, 1.25), v3(x * 0.2, y * 0.25, 0.95)), m = new T.Mesh(new T.TubeGeometry(c, 20, 0.06, 8), M.std(h)); m.castShadow = true; return m; });
  const { back, mod, lid } = shell([slab(3, 2.9, 0.2, 0.1, M.std(0xe4e0d5), [0, 0, 0.5]), slab(0.95, 1.05, 0.4, 0.08, M.std(0x3a4552), [0, 0, 0.6]), ...LINE.flatMap(([, , h, x, y]) => [slab(0.8, 0.95, 0.24, 0.06, M.brass(), [x * 0.98, y, 0.66], [], 0.02), slab(0.34, 0.34, 0.05, 0.03, M.std(h), [x * 0.98, y + Math.sign(y) * 0.6, 0.7], [], 0.01)]), ...leads, ...s]);
  const g = group(); back.add(g); const b = { g, holes: LINE.map(([, , , x, y]) => v3(x * 1.3, y, 1)), dirs: LINE.map(([, , , x]) => v3(-x, 0, -0.1).normalize()), screws: s };
  // علبة دخول الخط من الشارع، ثم غلاف الكيبل
  const plug = group(slab(0.9, 0.7, 0.5, 0.06, M.std(0xcfe3f5, { transparent: true, opacity: 0.75 })), rod(0.13, 1.6, M.std(0x9aa1a8), [0, -1, 0.25], 'y')), nid = group(slab(4, 3.2, 0.7, 0.2, M.std(0xb9bec4), [0, 0, 0]), slab(3.4, 2.6, 0.1, 0.12, M.std(0x8f969d), [0, 0, 0.7]), words('خط الهاتف من الشارع', 3.2, [0, 0.95, 0.83], '#ffffff', 420), slab(1.1, 0.8, 0.1, 0.05, M.dark(), [0, 0, 0.78]), plug), jacket = rod(0.36, 2.8, M.std(0xd8d8d4), [0, -3.9, 1.6], 'y'); nid.position.set(0, -4, 0.6); S.add(nid, jacket); nid.visible = jacket.visible = false; plug.position.set(0, 0, 0.8);
  return { back, mod, b, neck: [0, 1.6, 0.95], skin: 0xd8d8d4, lid: lid([slab(1.25, 1.15, 0.06, 0.08, M.std(0xd9d5ca), [0, 0, 0.88], [], 0.02), slab(0.8, 0.62, 0.03, 0.03, M.dark(), [0, 0.05, 0.94], [], 0.005), slab(0.36, 0.2, 0.03, 0.02, M.dark(), [0, -0.33, 0.94], [], 0.005), ...Array.from({ length: 4 }, (_, i) => slab(0.05, 0.24, 0.02, 0.005, M.brass(), [(i - 1.5) * 0.13, 0.2, 0.97], [], 0.003)), words('TEL', 0.9, [0, 1.25, 0.9])]),
    start() { nid.visible = true; plug.position.set(0, 0, 0.8); jacket.visible = false; jacket.position.y = -3.9; }, stop() { nid.visible = jacket.visible = false; }, undo() { nid.visible = jacket.visible = false; },
    steps: [['افصل خط البيت أولًا من علبة دخول الخط. جهده نحو 48 فولت، لكنه يرتفع عند الرنين إلى نحو 90 فولت، وهذا يلسع.', 'قابس علبة الخط', [0, -4, 2], k => { plug.position.set(0, -1.6 * k, 0.8 + 1.6 * k); if (k === 1) { nid.visible = false; jacket.visible = true; } }], ['انفصل الخط. الآن المس غلاف الكيبل لتنزعه وتكشف أسلاكه الأربعة.', 'غلاف الكيبل', [0, -4, 2.1], k => { jacket.position.y = -3.9 - 3 * k; jacket.visible = k < 1; }]] };
}
const phoneGame = (g, w) => { const part = phonePart(w.S), hand = group(slab(5, 1, 0.9, 0.4, M.navy(), [0, 0, 0], [], 0.15), ...[-1.9, 1.9].map(x => rod(0.75, 0.8, M.navy(), [x, -0.45, 0.45], 'y'))), lead = cord(w.S, { root: [0, 0, 1.3], home: [0, 0, 0], hue: 'G', r: 0.12, lead: [0, -0.4, 1], free: [1, 0.1, 0] }), rest = v3(14.6, -5.35, 4.3); lead.show(false);
  const plan = roomOf([[9, CY + 1.2, -0.8], [9, -4.6, -0.8]], ({ add }) => { hand.position.copy(rest); add(slab(6.6, 0.35, 5, 0.05, M.std(0x9a7350), [14.6, -7.9, 0.1]), ...[-2.9, 2.9].map(q => slab(0.35, 6, 0.35, 0.05, M.std(0x7d5b3d), [14.6 + q, -10.9, 4.2])), slab(4.6, 1.7, 2.6, 0.35, M.std(0x24344e), [14.6, -6.85, 1.6], [], 0.15), ...Array.from({ length: 12 }, (_, i) => slab(0.5, 0.28, 0.08, 0.05, M.white(), [14 + (i % 3) * 0.62, -6.3 - Math.floor(i / 3) * 0.37, 4.2], [], 0.01)), ...[-1.3, 1.3].map(q => slab(0.5, 0.5, 1.4, 0.1, M.std(0x24344e), [14.6 + q, -5.95, 2.6])), hand); }, [6.8, 1.6, 27, 32]);
  const W = [['BU', 'الأزرق', -1.95, -2.7, 0x1f5fd6], ['WB', 'الأبيض المخطط بالأزرق', 1.95, -2.7, 0xffffff, '#1f5fd6'], ['OR', 'البرتقالي', -1.3, -3.7, 0xf0801c], ['WO', 'الأبيض المخطط بالبرتقالي', 1.3, -3.7, 0xffffff, '#f0801c']];
  return circuit(g, w, { signal: 1, plan, o: SOCK, k: K, show: ['s'],
    prep: prep(part, part.steps),
    stations: [{ make: plate, part, name: 'مقبس الهاتف', terms: LINE.map(([id, , , , , label], i) => [id, ['R', 'G', 'B', 'Y'][i], label]), wires: W.map(([id, label, x, y, hue, stripe]) => ({ id, label, home: [x, y, 2.3], free: [Math.sign(x) * 0.4, -1, 0.2], make: (S, o) => thinCord(S, { ...o, hue }, stripe) })), notes: [['الأحمر والأخضر: خط الهاتف\nالأسود والأصفر: لخط ثانٍ', 1.6, 2.6, 'src']] }],
    intro: 'خط الهاتف يأتي من الشارع لا من الطبلون: سلكان فقط يحملان نحو 48 فولت مستمرًا من شركة الهاتف، ولهذا يعمل الهاتف الأرضي العادي حتى لو انقطعت كهرباء البيت.',
    notes: [['من خط الشارع', 7.4, 13.4, 0, 'src'], ['مقبس الهاتف', 8, -9.6], ['الهاتف', 14.6, -2.8]],
    why: { 'BU>rr': 'الأزرق في الأحمر: الزوج الأزرق هو الخط الأول، والأحمر يصل إلى أحد التلامسين الأوسطين اللذين يقرؤهما الهاتف.', 'WB>gg': 'الأبيض المخطط بالأزرق في الأخضر: هو رفيق الأزرق في الزوج نفسه، ويصل إلى التلامس الأوسط الآخر.', 'OR>yy': 'البرتقالي في الأصفر: زوج احتياطي لخط ثانٍ. نثبته كي لا يلمس غيره.', 'WO>kk': 'الأبيض المخطط بالبرتقالي في الأسود: رفيق البرتقالي، ويبقى معه في الخط الثاني.' },
    judge: phoneVerdict, fault: (api, v) => { const { g, w, R, back } = api; R.view(); w.wait(1.2, () => { hand.position.y = rest.y + 2; g.say(v.half ? 'توجد نغمة، لكن…' : 'نرفع السماعة… لا نغمة.'); g.sound(v.half ? 'dial' : 'dead'); w.wait(1.8, () => { hand.position.copy(rest); g.fail(v, back); }); }); },
    test({ g, w, R }) { w.view(0, -1.9, 7, 10); g.say('أعدنا الخط من علبته. قِس الجهد في المقبس قبل توصيل الهاتف.'); const once = (id, label, at, tap, big = true) => g.targets([{ id, label, big, at, tap() { g.targets([]); tap(); } }]), H = () => toRoom(14.6, hand.position.y + 0.3, 5);
      const lift = up => w.anim(0.5, k => { hand.position.y = rest.y + 2.2 * (up ? k : 1 - k); });
      const end = () => { w.xray(0); R.live([]); g.meter(); g.win({ title: 'مقبس الهاتف جاهز', text: 'سلكان يكفيان الخط كله: الجهد والنغمة والصوت والرنين. وإن كان لديك إنترنت DSL على الخط نفسه، فضع مرشّحًا (Filter) قبل كل هاتف. أما خطوط الألياف الحديثة فيخرج الهاتف فيها من جهاز الشركة.' }); };
      const ring = () => { g.sound('ring'); g.meter('≈ 90 V', 'تيار متردد عند الرنين', 0); let n = 0; const shake = () => w.anim(0.9, k => { hand.rotation.z = Math.sin(k * 60) * 0.05 * (1 - k); }, () => { if (++n < 2) { g.sound('ring'); shake(); } else g.say('هذا الرنين: الشركة ترسل نحو 90 فولت مترددًا على السلكين نفسيهما. لهذا فصلنا الخط قبل لمس الأسلاك.', ['فهمت', end]); }); shake(); };
      const talk = () => { lift(1); g.sound('dial'); g.meter('≈ 8 V', 'السماعة مرفوعة', 1); w.wait(1.4, () => g.say('نغمة! رفع السماعة أغلق الدائرة فسرى التيار وانخفض الجهد من 48 إلى نحو 8 فولت. هكذا تعرف الشركة أنك تريد الاتصال.', ['أغلق السماعة، ودع أحدًا يتصل', () => { g.targets([]); lift(0); g.say('…'); g.meter('48 V', 'السماعة مغلقة', 1); w.wait(1, ring); }])); };
      once('plug', 'المقبس', () => v3(0, 0, 1.5), () => { g.sound('beep'); g.meter('48 V', 'تيار مستمر', 1); g.say('48 فولت مستمرًا: الخط واصل. الآن وصّل الهاتف.', ['وصّل الهاتف', () => { R.view(); w.xray(1); R.live(['s']); lead.home.copy(toRoom(12.2, -7, 3)); lead.show(true); lead.tip.copy(lead.home); lead.dir.set(1, 0.1, 0); lead.draw(1); g.sound('snap'); g.say('ارفع السماعة.'); once('hand', 'السماعة', H, talk); }]); }); },
  }); };
const hole = [[0, 0, 3.5, 3.5, 0.12]];
export const SIGNAL = { tv: { holes: hole, build: tvGame }, lan: { holes: hole, build: lanGame }, phone: { holes: hole, build: phoneGame } };
