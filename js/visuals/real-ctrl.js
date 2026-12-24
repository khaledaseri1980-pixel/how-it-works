// آلات مشاريع التحكم ثري دي. لا تحسب شيئًا بنفسها: تقرأ حالة المخطط المفتوح وتتحرك معه.
import { ball, box, cyl, dots, glow, ground, make3, many, mat, one, pilot, prop, run, T, wallAt } from './real-kit.js';
import { glass } from '../lab/models3d/kit.js';
import { CONTROL } from '../lab/control-data.js';
import { Sim, live } from '../lab/relay.js';

const COL = { g: 0x2fbf6b, r: 0xff3b20, a: 0xffb020 }, BLUE = 0x3a9be8;
const cap = (c, p) => { const o = cyl(0.2, 0.2, c, [0, 0, 0.12], 'z'), g = one(cyl(0.27, 0.08, 'steel', [0, 0, 0.03], 'z'), o); g.position.set(...p); g.press = k => { o.position.z = k ? 0.05 : 0.12; glow(o.material, k ? 0.8 : 0, c === 'red' ? 0xff2010 : 0x20ff70); }; return g; };
const tagged = (o, tag) => { o.userData.tag = tag; return o; };
/** مفتاح نهاية بذراع وبكرة، يضيء حين يُضغط. */
const limit = (p, s = 1) => { const arm = one(box(0.07, 0.42, 0.07, 'steel', [0, 0.2, 0]), cyl(0.11, 0.1, 'black', [0, 0.42, 0], 'z')), eye = pilot(0xffb020, [0, 0.02, 0.2], 0.07), g = one(box(0.36, 0.5, 0.3, 'orange', [0, -0.1, 0]), arm, eye); arm.position.y = 0.12; g.position.set(...p); g.hit = k => { arm.rotation.z = k ? s * 0.55 : 0; eye.on(k); }; return g; };
const water = (r, p, h, c = BLUE) => { const w = cyl(r, 1, mat(c, { transparent: true, opacity: 0.72 }), [0, 0, 0]); w.to = v => { w.scale.y = Math.max(0.01, v * h); w.position.set(p[0], p[1] + v * h / 2, p[2]); }; w.to(0.01); return w; };
const float3 = (p) => { const b = ball(0.17, mat(0xff8a1f), p); b.on = k => glow(b.material, k ? 0.6 : 0, 0xff8a1f); return b; };
const belt = (w, p) => one(box(w, 0.14, 1, 'black', p), ...[-1, 1].map(s => cyl(0.16, 1.1, 'steel', [p[0] + s * w / 2, p[1] - 0.05, p[2]], 'z')), ...[-1, 1].map(s => box(0.12, p[1], 0.9, 'navy', [p[0] + s * (w / 2 - 0.4), p[1] / 2, p[2]])));
const crate = () => box(0.55, 0.45, 0.6, mat(0xb98a55), [0, 0, 0]);

// كل آلة ترجع: القطع، وما يحدث كل لحظة، والأسماء، ومركز النظر
const M = {
  motors(s) {
    const L = s.def.loads, ms = L.map((l, i) => tagged(prop('motor', 2.5, [0.7 + i * 3.1, 0, 0]), l[2])), pl = L.map((l, i) => pilot(COL.g, [0.7 + i * 3.1, ms[0].h + 0.5, 0], 0.15)), v = L.map(() => 0);
    return { items: [...ms, ...pl], tick(dt) { L.forEach((l, i) => { const on = s().out[l[0]]; v[i] += ((on ? 11 : 0) - v[i]) * Math.min(1, dt * 1.8); ms[i].turn(v[i] * dt); pl[i].on(on); }); }, labels: () => L.map((l, i) => [l[2], [0.7 + i * 3.1, -0.35, 1]]), c: [0.5, 1.4, 0], R: 4.6 };
  },
  belts(s) {
    const B = [[-0.7, 2.5], [1.7, 1.75], [4.1, 1]], bs = B.map(([x, y]) => belt(2.3, [x, y, 0])), pl = B.map(([x, y]) => pilot(COL.g, [x, y - 0.35, 0.62], 0.13)), cr = many(16, crate), K = ['K3', 'K2', 'K1'];
    return { items: [...bs, ...pl, ...cr], tick() { cr.forEach((c, i) => { const u = s().w.u[i]; c.visible = u != null; if (u == null) return; const k = Math.min(2, Math.floor(u)); c.position.set(B[k][0] - 1.15 + (u - k) * 2.4, B[k][1] + 0.3, 0); }); pl.forEach((p, i) => p.on(s().out[K[i]])); }, labels: () => [['سير التغذية', [-0.7, 3.4, 0]], ['السير الأوسط', [1.8, 2.75, 0]], ['السير الأخير', [4.1, 2, 0]]], c: [0.6, 1.5, 0], R: 4.7 };
  },
  heater(s) {
    const f = tagged(prop('fan', 2.4, [0.6, 0.2, 0]), 'المروحة'), rods = many(5, i => box(0.12, 1.7, 0.12, mat(0x7a3b2a), [2.6 + i * 0.32, 1.35, 0])), air = dots([[1.1, 1.4, 0.2], [2.4, 1.4, 0.2], [4.8, 1.5, 0.2]], 16, 0.07, 0xffb27a), th = pilot(0xff3b20, [4.6, 2.75, 0.3], 0.14); let v = 0;
    return { items: [box(2.4, 0.15, 1.3, 'steel', [3.2, 0.42, 0]), box(2.4, 0.1, 1.3, 'steel', [3.2, 2.3, 0]), ...rods, f, air, th], tick(dt) { const o = s().out; v += ((o.K2 ? 14 : 0) - v) * Math.min(1, dt * 2); f.turn(v * dt); air.go(o.K2 ? 2 : 0); air.run(dt); rods.forEach(r => glow(r.material, s().w.h * 1.6, 0xff4010)); th.on(s().dev.B1); }, labels: () => [['المروحة', [0.6, 3, 0]], ['السخان', [3.2, 0.1, 0.8]], ['منظم الحرارة', [4.5, 3.1, 0.3]]], c: [0.8, 1.5, 0], R: 4.3 };
  },
  gate(s) {
    const g = one(...many(9, i => box(0.09, 1.9, 0.09, 'navy', [-1.3 + i * 0.325, 1.15, 0])), box(2.75, 0.12, 0.14, 'navy', [0, 2.1, 0]), box(2.75, 0.12, 0.14, 'navy', [0, 0.25, 0]), box(0.2, 0.25, 0.4, 'gold', [0, 0.3, 0.2])), a = limit([-0.85, 0.35, 0.55], 1), b = limit([4.75, 0.35, 0.55], -1), mo = tagged(prop('motor', 0.95, [2.1, 0, 1]), 'المحرك');
    return { items: [box(0.35, 2.6, 0.35, 'cream', [-1.05, 1.3, -0.35]), box(0.35, 2.6, 0.35, 'cream', [1.95, 1.3, -0.35]), box(6.4, 0.06, 0.2, 'steel', [2, 0.05, 0]), g, tagged(a, 'مفتاح نهاية الإغلاق'), tagged(b, 'مفتاح نهاية الفتح'), mo], tick(dt) { const q = s(); g.position.x = 0.45 + q.w.p * 2.95; a.hit(q.dev.Q2); b.hit(q.dev.Q1); if (q.out.K1 || q.out.K2) mo.turn(dt * (q.out.K1 ? 9 : -9)); }, labels: () => [['مفتاح نهاية الإغلاق', [-0.7, -0.3, 0.8]], ['مفتاح نهاية الفتح', [4.5, -0.3, 0.8]], ['البوابة', [g.position.x, 2.6, 0]]], c: [0.8, 1.2, 0], R: 4.8 };
  },
  table(s) {
    const g = one(box(1.7, 0.3, 1.3, 'blue', [0, 1.25, 0]), box(0.9, 0.55, 0.8, mat(0xb98a55), [0, 1.68, 0]), ...[-0.6, 0.6].flatMap(x => [0.5, -0.5].map(z => cyl(0.16, 0.12, 'black', [x, 1.02, z], 'z')))), a = limit([-1.45, 1.15, 0.2], -1), b = limit([4.95, 1.15, 0.2], 1), mo = tagged(prop('motor', 1.1, [1.75, 0, 0.9]), 'المحرك');
    return { items: [box(6.6, 0.16, 1.3, 'steel', [1.75, 0.82, 0]), ...[-1.2, 4.7].map(x => box(0.2, 0.8, 1.2, 'navy', [x, 0.4, 0])), g, tagged(a, 'مفتاح نهاية اليسار'), tagged(b, 'مفتاح نهاية اليمين'), mo], tick(dt) { const q = s(); g.position.x = -0.35 + q.w.p * 4.2; a.hit(q.dev.Q1); b.hit(q.dev.Q2); if (q.out.K1 || q.out.K2) mo.turn(dt * (q.out.K1 ? 9 : -9)); }, labels: () => [['مفتاح نهاية اليسار', [-1.1, 2.5, 0]], ['مفتاح نهاية اليمين', [4.6, 2.5, 0]], ['الطاولة', [g.position.x, 2.3, 0]]], c: [0.8, 1.2, 0], R: 4.8 };
  },
  tank(s) {
    const pu = tagged(prop('pump', 1.7, [0.1, 0, 0.6]), 'المضخة'), w = water(1.02, [3, 0.65, 0], 2.7), up = dots([[0.4, 1.1, 0.5], [0.4, 3.9, 0.2], [3, 3.9, 0], [3, 3.2, 0]], 16, 0.08, BLUE), out = dots([[4, 0.8, 0], [4.7, 0.8, 0], [4.7, 0.2, 0]], 8, 0.08, BLUE), a = float3([3.55, 1.33, 0.5]), b = float3([2.5, 3.1, 0.5]);
    return { items: [cyl(1.1, 3, glass(0xbcd8f5, 0.25), [3, 2.05, 0]), box(2.4, 0.5, 2, 'grey', [3, 0.25, 0]), w, run([[0.4, 1, 0.5], [0.4, 3.9, 0.2], [3, 3.9, 0], [3, 3.5, 0]], 0.09, 'steel'), pu, up, out, tagged(a, 'العوامة السفلى'), tagged(b, 'العوامة العليا')], tick(dt) { const q = s(); w.to(q.w.v); a.on(q.dev.L1); b.on(q.dev.L2); a.position.y = Math.min(1.33, 0.75 + q.w.v * 2.7); up.go(q.out.K1 ? 2 : 0); up.run(dt); out.go(q.w.use && q.w.v > 0.01 ? 1 : 0); out.run(dt); if (q.out.K1) pu.turn(dt * 10); }, labels: () => [['المضخة', [0, 2, 0.6]], ['العوامة السفلى', [4.3, 1.3, 0.6]], ['العوامة العليا', [1.7, 3.2, 0.6]]], c: [0.6, 1.8, 0], R: 4.7 };
  },
  sump(s) {
    const pu = [0, 1].map(i => tagged(prop('pump', 1.3, [1 + i * 2.2, 2.6, 0]), i ? 'المضخة المساعدة' : 'المضخة الأولى')), w = box(5, 1, 1.9, mat(BLUE, { transparent: true, opacity: 0.7 }), [2.1, 0, 0]), f = [0.12, 0.5, 0.8].map((v, i) => float3([-0.15 + i * 0.35, 0.1 + v * 2.2, 0.75])), up = pu.map((_, i) => dots([[1 + i * 2.2, 0.4, 0], [1 + i * 2.2, 2.7, 0], [1.4 + i * 2.2, 3.9, 0], [4.9, 4.1, 0]], 14, 0.08, BLUE)), rn = dots([[-0.7, 3.4, 0], [-0.3, 2.6, 0], [-0.2, 0.6, 0]], 12, 0.08, BLUE);
    return { items: [box(5.2, 2.5, 2, glass(0xbcd8f5, 0.2), [2.1, 1.25, 0]), box(5.2, 0.08, 2, 'grey', [2.1, 0.02, 0]), box(3.6, 0.12, 1.4, 'steel', [2.3, 2.56, 0]), w, ...pu, ...f.map((o, i) => tagged(o, ['مستوى الإيقاف', 'مستوى الأولى', 'مستوى الثانية'][i])), ...up, rn], tick(dt) { const q = s(), h = Math.max(0.02, q.w.v * 2.2); w.scale.y = h; w.position.y = 0.08 + h / 2; f.forEach((o, i) => o.on(q.dev['L' + (i + 1)])); up.forEach((d, i) => { d.go(q.out['K' + (i + 1)] ? 2 : 0); d.run(dt); if (q.out['K' + (i + 1)]) pu[i].turn(dt * 10); }); rn.go(q.w.rain ? 3 : 0.8); rn.run(dt); }, labels: () => [['المضخة الأولى', [1, 4.3, 0]], ['المضخة المساعدة', [3.5, 4.6, 0]], ['مستوى الإيقاف', [-0.9, 0.35, 0.8]], ['مستوى الثانية', [0.9, 1.95, 0.9]]], c: [0.5, 2, 0], R: 5 };
  },
  bottle(s) {
    const bt = many(5, () => { const l = cyl(0.2, 1, mat(0xffa63d), [0, 0, 0]), g = one(cyl(0.25, 0.8, glass(0xbcd8f5, 0.35), [0, 0.4, 0]), cyl(0.1, 0.25, glass(0xbcd8f5, 0.4), [0, 0.92, 0]), l); g.fill = v => { l.scale.y = Math.max(0.01, v * 0.7); l.position.y = 0.04 + v * 0.35; l.visible = v > 0.01; }; return g; }), eye = pilot(0xff3b20, [2, 1.75, 0.62], 0.11), jet = cyl(0.05, 0.75, mat(0xffa63d), [2, 2.65, 0]);
    return { items: [belt(6.2, [1.9, 1.3, 0]), ...bt, tagged(one(cyl(0.75, 1.2, 'steel', [2, 4.1, 0]), cyl(0.12, 0.6, 'steel', [2, 3.25, 0]), box(0.45, 0.3, 0.45, 'orange', [2, 3.3, 0])), 'الصمام'), jet, tagged(eye, 'حساس القارورة'), box(0.16, 0.6, 0.16, 'dark', [2, 1.45, 0.72])], tick() { const q = s().w; bt.forEach((b, i) => { const x = q.x - 1 + (i - 2); b.position.set(2 + x * 1.35, 1.38, 0); b.fill(i > 2 ? 1 : i === 2 ? q.f : 0); }); jet.visible = !!s().out.Y1; eye.on(s().dev.B1); }, labels: () => [['الصمام', [3, 3.4, 0]], ['حساس القارورة', [2, 0.75, 0.8]], ['السير', [4.4, 0.7, 0.6]]], c: [0.4, 2, 0], R: 4.8 };
  },
  jam(s) {
    const cs = many(4, crate), eye = pilot(0xff3b20, [2, 1.75, 0.68], 0.12), beam = cyl(0.025, 1.3, new T.MeshBasicMaterial({ color: 0xff3b20 }), [2, 1.72, 0], 'z'), al = pilot(0xff3b20, [4.6, 2.6, 0], 0.26);
    return { items: [belt(6.2, [1.9, 1.3, 0]), ...cs, box(0.14, 0.8, 0.14, 'dark', [2, 1.5, 0.76]), box(0.14, 0.8, 0.14, 'dark', [2, 1.5, -0.76]), tagged(eye, 'الحساس'), beam, tagged(al, 'لمبة الإنذار'), box(0.1, 1.2, 0.1, 'steel', [4.6, 1.95, 0])], tick() { const q = s(); cs.forEach((c, i) => { const x = (q.w.x - 0.53) * 1.75 + (i - 1.5 + 0.5) * 1.75; c.position.set(2 + x, 1.6, 0); c.rotation.y = q.w.jam && Math.abs(x) < 0.12 ? 0.5 : 0; c.visible = c.position.x > -1.2 && c.position.x < 5; }); eye.on(q.dev.B1); al.on(q.out.K2); }, labels: () => [['الحساس', [2, 0.7, 0.8]], ['لمبة الإنذار', [4.5, 3.15, 0]], ['السير', [0, 0.7, 0.6]]], c: [0.4, 1.4, 0], R: 4.6 };
  },
  dryer(s) {
    const f = tagged(prop('fan', 3, [2, 0, 0]), 'المروحة'), air = dots([[2, 2, 0.6], [2.4, 1.9, 2], [2.9, 1.7, 3.6]], 14, 0.07, 0x9fd0ff); let v = 0;
    return { items: [f, air], tick(dt) { const on = s().out.K1; v += ((on ? 15 : 0) - v) * Math.min(1, dt * 1.6); f.turn(v * dt); air.go(on ? 2 : 0); air.run(dt); }, labels: () => [['المروحة', [2, 3.5, 0]]], c: [-0.4, 1.6, 0], R: 4 };
  },
  signal(s) {
    const l = [['H1', 0xff3b20, 4.1], ['H3', 0xffb020, 3.2], ['H2', 0x2fbf6b, 2.3]].map(([k, c, y]) => [k, pilot(c, [1.6, y, 0.42], 0.36)]), car = one(box(1.7, 0.45, 0.9, 'blue', [0, 0.5, 0]), box(0.95, 0.4, 0.8, glass(0x9fc4ea, 0.7), [0, 0.9, 0]), ...[-0.55, 0.55].flatMap(x => [0.45, -0.45].map(z => cyl(0.22, 0.14, 'black', [x, 0.24, z], 'z')))); let x = -4, v = 0;
    return { items: [box(1.1, 3, 0.7, 'black', [1.6, 3.2, 0]), cyl(0.12, 1.8, 'steel', [1.6, 0.9, 0]), ...l.map(a => a[1]), box(11, 0.02, 1.8, 'dark', [1, 0.02, 1.9]), box(0.12, 0.03, 1.8, 'white', [1.4, 0.03, 1.9]), car], tick(dt) { const o = s().out; l.forEach(([k, p]) => p.on(o[k])); const stop = !o.H2 && x < 0.35 && x > -1.2; v += ((stop ? 0 : 3) - v) * Math.min(1, dt * 4); x += v * dt; if (stop && x > 0.3) { x = 0.3; v = 0; } if (x > 5.5) x = -4.5; car.position.set(x, 0, 1.9); }, labels: () => [['أحمر', [2.7, 4.1, 0.4]], ['أصفر', [2.7, 3.2, 0.4]], ['أخضر', [2.7, 2.3, 0.4]]], c: [0.3, 2.1, 0.5], R: 4.7 };
  },
  garage(s) {
    const d = one(...many(5, i => box(3, 0.5, 0.08, i % 2 ? 'cream' : 'white', [0, 0.26 + i * 0.52, 0]))), a = limit([4.05, 2.9, 0.3], -1), b = limit([4.05, 0.3, 0.3], -1), car = one(box(1.3, 0.5, 2.3, 'red', [0, 0.55, 0]), box(1.1, 0.45, 1.2, glass(0x9fc4ea, 0.7), [0, 1, -0.1]), ...[-0.6, 0.6].flatMap(x => [0.7, -0.7].map(z => cyl(0.25, 0.16, 'black', [x, 0.26, z], 'x')))), beam = cyl(0.03, 3.2, new T.MeshBasicMaterial({ color: 0xff3b20 }), [2.1, 0.45, 0.35], 'x'), mo = tagged(prop('motor', 1, [2.1, 3.35, -0.5]), 'المحرك'); let z = 5;
    return { items: [box(0.5, 3.3, 0.3, 'cream', [0.35, 1.65, 0]), box(0.5, 3.3, 0.3, 'cream', [3.85, 1.65, 0]), box(4, 0.7, 0.3, 'cream', [2.1, 3.25, 0]), box(3, 2.7, 0.05, 'dark', [2.1, 1.35, -2]), d, tagged(a, 'نهاية الأعلى'), tagged(b, 'نهاية الأسفل'), car, tagged(beam, 'حساس تحت الباب'), mo], tick(dt) { const q = s(); d.position.set(2.1, q.w.p * 2.55, -0.05); d.children.forEach((o, i) => { o.visible = o.position.y + d.position.y < 3.1; }); a.hit(q.dev.Q1); b.hit(q.dev.Q2); z += ((q.dev.B1 ? 0.6 : 5) - z) * Math.min(1, dt * 4); car.position.set(2.1, 0, z); car.visible = z < 4.8; beam.visible = !q.dev.B1; if (q.out.K1 || q.out.K2) mo.turn(dt * (q.out.K1 ? 9 : -9)); }, labels: () => [['نهاية الأعلى', [4.9, 3, 0.3]], ['نهاية الأسفل', [4.9, 0.4, 0.3]], ['حساس تحت الباب', [2.1, 0.1, 0.8]]], c: [0.6, 1.7, 0], R: 4.6 };
  },
  mixer(s) {
    const w = water(1.1, [2.3, 1.25, 0], 2.3, 0xffa63d), sh = one(cyl(0.07, 2.6, 'steel', [0, 0, 0]), box(1.5, 0.22, 0.06, 'steel', [0, -1, 0]), box(0.06, 0.22, 1.5, 'steel', [0, -0.5, 0])), inn = dots([[-0.2, 4.2, 0], [1.6, 4.2, 0], [1.7, 3.4, 0]], 10, 0.09, 0xffa63d), out = dots([[2.3, 1.1, 0], [2.3, 0.4, 0], [4.4, 0.35, 0]], 10, 0.09, 0xffa63d), y1 = box(0.4, 0.45, 0.4, mat(0xf57c14), [0.5, 4.3, 0]), y2 = box(0.4, 0.4, 0.4, mat(0xf57c14), [3.4, 0.5, 0]), mo = tagged(prop('motor', 1.2, [2.3, 4.05, 0]), 'محرك الخلاط'); let v = 0; sh.position.set(2.3, 2.7, 0);
    return { items: [cyl(1.18, 2.6, glass(0xbcd8f5, 0.25), [2.3, 2.5, 0]), ...[-0.9, 0.9].map(x => box(0.14, 1.2, 0.8, 'navy', [2.3 + x, 0.6, 0])), w, sh, run([[-0.2, 4.2, 0], [1.5, 4.2, 0], [1.7, 3.9, 0]], 0.08, 'steel'), run([[2.3, 1.2, 0], [2.4, 0.4, 0], [4.4, 0.35, 0]], 0.09, 'steel'), tagged(y1, 'صمام الملء'), tagged(y2, 'صمام التفريغ'), mo, inn, out], tick(dt) { const q = s(); w.to(q.w.v); v += ((q.out.K3 ? 7 : 0) - v) * Math.min(1, dt * 2); sh.rotation.y += v * dt; mo.turn(v * dt); inn.go(q.out.Y1 ? 2 : 0); inn.run(dt); out.go(q.out.Y2 && q.w.v > 0.01 ? 2 : 0); out.run(dt); glow(y1.material, q.out.Y1 ? 0.7 : 0, 0xff8a1f); glow(y2.material, q.out.Y2 ? 0.7 : 0, 0xff8a1f); }, labels: () => [['صمام الملء', [0.2, 4.8, 0]], ['محرك الخلاط', [3.2, 5, 0]], ['صمام التفريغ', [3.9, 0.95, 0]]], c: [0.4, 2.4, 0], R: 5 };
  },
  press(s) {
    const ram = one(box(1.7, 0.5, 1.2, 'orange', [0, 0, 0]), cyl(0.25, 1.4, 'steel', [0, 0.9, 0]), box(1.1, 0.25, 0.8, 'iron', [0, -0.35, 0])), door = box(2.6, 2.4, 0.06, glass(0x9fc4ea, 0.35), [2.2, 2.3, 0.85]), a = limit([0.85, 3.2, 0.2], 1), b = limit([0.85, 1.9, 0.2], 1), pc = box(0.9, 0.14, 0.7, 'steel', [2.2, 1.27, 0]);
    return { items: [box(3.2, 1.1, 1.8, 'navy', [2.2, 0.6, 0]), ...[-1.4, 1.4].map(x => box(0.3, 3.4, 0.6, 'navy', [2.2 + x, 2.8, -0.2])), box(3.2, 0.6, 1.4, 'navy', [2.2, 4.6, -0.1]), pc, ram, tagged(door, 'باب الحماية'), tagged(a, 'نهاية الأعلى'), tagged(b, 'نهاية الأسفل')], tick(dt) { const q = s(); ram.position.set(2.2, 3.2 - q.w.p * 1.38, 0); const x = q.dev.Q3 ? 2.2 : 4.6; door.position.x += (x - door.position.x) * Math.min(1, dt * 5); a.hit(q.dev.Q1); b.hit(q.dev.Q2); }, labels: () => [['باب الحماية', [2.2, 0.7, 1]], ['نهاية الأعلى', [0.1, 3.5, 0.3]], ['نهاية الأسفل', [0.1, 1.9, 0.3]]], c: [0.4, 2.3, 0], R: 5 };
  },
};

/** لوحة اسم صغيرة مطبوعة على الصندوق تحت الزر، فلا تغطيه بطاقة طافية. */
const plate = (t, p) => {
  if (typeof document === 'undefined' || !document.createElement('canvas').getContext) return null;
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 128; c.height = 64; g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#10264a'; g.font = '700 50px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 64, 34);
  const o = new T.Mesh(new T.PlaneGeometry(0.6, 0.3), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) })); o.position.set(...p); return o;
};
/** لوحة أزرار ولمبات تقابل أسماء المخطط، وتُضغط باللمس. */
function station(def, s0) {
  const fld = [...new Set([...s0.main, ...s0.rungs.flatMap(r => r.path)].flat(2).map(k => k.n))].filter(n => /^[SP]/.test(n)).sort((a, b) => a.localeCompare(b)), H = s0.outs.filter(n => n[0] === 'H'), red = n => /^S0|^SE|^S[34]$/.test(n), rows = Math.ceil(fld.length / 2), h = 1.15 + rows * 0.86 + (H.length ? 0.5 : 0), x = -3.1, top = 1 + h;
  const lm = H.map((n, i) => [n, pilot(COL[def.lamps?.[n] || 'g'], [x + (i - (H.length - 1) / 2) * 0.42, top - 0.35, 0.26], 0.13)]), bt = fld.map((n, i) => { const o = cap(red(n) ? 'red' : 'green', [x + (fld.length === 1 ? 0 : i % 2 ? 0.42 : -0.42), top - (H.length ? 0.95 : 0.5) - Math.floor(i / 2) * 0.86, 0.2]); return [n, tagged(o, n), o.position]; });
  return { items: [box(2, h, 0.4, 'grey', [x, 1 + h / 2, 0]), box(0.4, 1, 0.4, 'dark', [x, 0.5, 0]), ...lm.map(a => a[1]), ...bt.map(a => a[1]), ...bt.map(([n, , p]) => plate(n, [p.x, p.y - 0.43, 0.21]))].filter(Boolean), tick(s) { lm.forEach(([n, o]) => o.on(s.out[n])); bt.forEach(([n, o]) => o.press(s.dev[n])); } };
}
const WHAT = { S: 'ضاغط بنابض: يغير تماسه ما دمت ضاغطًا، ثم يعود.', P: 'مفتاح يثبت على وضعه: تشغيل أو إيقاف.', E: 'زر طوارئ يثبت عند الضغط ويقطع الأمر عن الجميع.' };
const TXT = [[/^مفتاح نهاية|^نهاية/, 'تضغط الآلة ذراعه في آخر المشوار، فيغير تماسه في المخطط ويوقف الحركة.'], [/عوامة|^مستوى/, 'تطفو مع الماء. إذا بلغها تغير تماسها، وهي تضيء هنا حين يغمرها.'], [/حساس|الحساس/, 'يرى الجسم دون أن يلمسه، ويتصرف في المخطط مثل مفتاح.'], [/منظم/, 'ينفتح تماسه عند الحرارة العليا ويعود عند الأدنى، فلا يفصل ويصل كل لحظة.'], [/صمام|الصمام/, 'ملف يفتح مجرى السائل ما دام فيه تيار، ثم يغلقه نابض.'], [/سير/, 'محركه يتبع الكونتاكتور الذي يحمل اسمه في المخطط.'], [/لمبة/, 'تضيء مع ملف الإنذار وتبقى حتى تعيد الضبط.'], [/^(أحمر|أخضر|أصفر)$/, 'لمبة تتحكم فيها تماسات المؤقتات.'], [/باب الحماية/, 'له مفتاح يمنع المكبس من النزول ما دام مفتوحًا.'], [/السخان/, 'أسلاك مقاومة تحمر حين يغلق الكونتاكتور K1.'], [/البوابة|الطاولة/, 'يحركها محرك واحد في اتجاهين بكونتاكتورين.'], [/./, 'حمل يعمل حين يُغلق الكونتاكتور الخاص به.']];

const make = def => () => {
  const own = new Sim(def); Object.assign(own.dev, Object.fromEntries(Object.entries(def.start || {}).map(([k, v]) => [k, !!v]))); own.step(0.02);
  const s = () => live.sim?.id === def.id ? live.sim : own; s.def = def;
  const m = M[def.m](s), st = station(def, own), labels = () => m.labels(); let sig = '';
  const say = () => { const q = s(), on = def.loads.filter(l => l[0].split('/').some(k => q.out[k])).map(l => l[2]), lit = def.lampsMain ? own.rungs.filter(r => r.outs[0][0] === 'H' && q.out[r.outs[0]]).map(r => r.cap) : []; return [...on, ...lit].length ? `يعمل الآن: ${[...on, ...lit].join('، ')}. المشهد يتبع المخطط لحظة بلحظة.` : 'لا شيء يعمل. المس زرًا على اللوحة لتبدأ، وراقب المخطط.'; };
  const o = make3([ground(12, 5.5, 0xc9d2de), ...m.items, ...st.items], { c: m.c, R: m.R, view: [0.28, 0.2], ctl: [], init: {}, set() {}, labels, say, tick(dt) { const q = s(); if (q === own && def.phys) own.step(Math.min(dt, 0.05)); m.tick(dt); st.tick(q); const k = q.key(); if (k !== sig) { sig = k; o.re = true; } return true; }, hit(n) { if (!/^[SP]/.test(n) || !live.touch || live.sim?.id !== def.id) return false; live.touch(n); return true; } });
  return o;
};
const each = f => Object.fromEntries(CONTROL.map(d => ['k-' + d.id, f(d)]));
export const CTRL_SCENES = each(make);
export const CTRL_KIT = each(d => [...new Set(['contactor', 'button', ...(d.timers ? ['relay'] : []), ...(d.rungs.some(r => /B1/.test(r[0])) ? ['prox'] : [])])]);
export const ctrlAbout = (id, n) => { const d = CONTROL.find(x => 'k-' + x.id === id); if (!d) return ''; if (/^[SP]/.test(n) && d.names[n]) return `${d.names[n]}. ${WHAT[n === 'SE' ? 'E' : n[0]]}`; return TXT.find(([r]) => r.test(n))[1]; };
