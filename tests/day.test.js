// لعبة «كهربائي الحي»: المشي والتصادم، وكهرباء الشقة، ومطابقة الضوء المحسوب للمشهد، والحجم.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { BOARD, BREAKERS, DOOR, DOORS, EYE, POINTS, SOLID, START, WINS, build, zoneAt } from '../js/day/home.js';
import { R, path, step, walls } from '../js/day/walk.js';
import { TOUR, fed, fresh, on, pace } from '../js/day/state.js';
const root = new URL('../', import.meta.url), inside = (x, z, W) => W.some(([a, b, c, d]) => Math.hypot(x - Math.max(a, Math.min(c, x)), z - Math.max(b, Math.min(d, z))) < R - 1e-3);

test('المشي: لا يخترق اللاعب جدارًا ولا أثاثًا', () => {
  let q = 5; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647;
  for (const open of [true, false]) { const W = walls(open); let { x, z } = START, a = 0; const been = new Set(); for (let i = 0; i < 120000; i++) { if (i % 25 === 0) a = rnd() * 7; [x, z] = step(x, z, Math.cos(a) * 0.06, Math.sin(a) * 0.06, W); assert.ok(x > -7 && x < 5.2 && z > -3 && z < 5.4); assert.ok(!inside(x, z, W), `${x},${z}`); been.add(zoneAt(x, z)); } assert.equal(been.size, open ? 5 : 1, 'لا تُدخل غرفة إلا من باب مفتوح'); }
  assert.ok(step(START.x, START.z, 9, 0, walls(false))[0] < -0.3, 'خطوة كبيرة لا تقفز الجدار');
});
test('المشي: طريق إلى كل شيء يُلمس، ولا طريق عبر باب مغلق', () => {
  for (const [id, [x, , z]] of Object.entries(POINTS)) { const p = path([START.x, START.z], [x, z], walls(true)); assert.ok(p, id); const e = p.at(-1); assert.ok(Math.hypot(e[0] - x, e[1] - z) < 1.2, id); let a = [START.x, START.z]; for (const b of p) { for (let i = 0; i <= 20; i++) assert.ok(!inside(a[0] + (b[0] - a[0]) * i / 20, a[1] + (b[1] - a[1]) * i / 20, walls(true)), id); a = b; } }
  for (const [d, to] of [['door', [2.4, 1]], ['kitchen', [-0.4, -1.4]], ['bed', [-3.9, 3.7]], ['bath', [-3.6, 0.6]]]) { assert.equal(path([START.x, START.z], to, walls(false)), null, d); const p = path([START.x, START.z], to, walls({ [d]: true })); assert.ok(p, d); assert.equal(zoneAt(...p.at(-1)), DOORS.find(q => q.id === d).z); }
});
test('الممر: واسع يمر فيه شخصان، وأبوابه كلها فيه', () => {
  for (const z of [0.6, 1.4, 3.6]) { const W = walls({}), a = step(-1.5, z, -9, 0, W)[0], b = step(-1.5, z, 9, 0, W)[0]; assert.ok(b - a > 2, `${z}: ${b - a}`); }
});
test('الكهرباء: كل قاطع يقطع ما بعده وحده', () => {
  const s = fresh(); for (const k in s.sw) s.sw[k] = true; s.tv = true; const all = v => ({ room: v, hall: v, kitchen: v, bed: v, bath: v }); assert.deepEqual(on(s), { ...all(true), tv: true, ac: true });
  const cut = id => { const q = structuredClone(s); q.br[id] = false; return on(q); };
  assert.deepEqual(cut('light'), { ...all(false), tv: true, ac: true }); assert.deepEqual(cut('socket'), { ...all(true), tv: false, ac: true }); assert.deepEqual(cut('ac'), { ...all(true), tv: true, ac: false }); assert.deepEqual(cut('stove'), on(s));
  for (const id of ['main', 'rcd']) assert.ok(Object.values(cut(id)).every(v => !v)); const q = structuredClone(s); q.br.rcd = false; assert.ok(fed(q, 'main') && !fed(q, 'light')); s.sw.room = false; assert.equal(on(s).room, false);
});
test('الجولة: كل خطوة تتم بعد التي قبلها، ولا تتم وحدها', () => {
  const s = fresh(), act = [() => { s.doors.door = true; }, () => { s.sw.room = true; }, () => { s.lid = true; }, () => { s.br.light = false; }, () => { s.br.light = true; }]; TOUR.forEach(([t, id, ok], i) => { assert.ok(t && (POINTS[id] || BREAKERS.some(b => b.id === id))); assert.ok(!ok(s), t); act[i](); assert.ok(ok(s), t); });
  assert.deepEqual(pace(Array(95).fill(1 / 60).concat(Array(5).fill(1 / 20))), { avg: 55, low: 20 }); assert.equal(pace([]).avg, 0);
});
test('المشهد: شكل سليم، وضوؤه مطابق له، وحجمه ضمن الهدف', () => {
  const parts = build(1); let n = 0; for (const p of parts) { if (!p.bare) n += p.p.length / 3; assert.equal(p.p.length, p.n.length); assert.equal(p.t.length / 2, p.p.length / 3); assert.ok(p.p.every(Number.isFinite) && p.n.every(Number.isFinite) && p.i.every(i => i < p.p.length / 3), p.mat); }
  const b = readFileSync(new URL('img/day/flat.bin', root)); assert.equal(b.readUInt32LE(0), n, 'شغّل node tools/bake-day.js'); const n0 = parts.reduce((a, p) => a + (p.zs ? p.zs.filter(z => !z).length : p.z ? 0 : p.p.length / 3), 0); assert.equal(b.length, 32 + n * 8 + n0 * 6); assert.ok(DOORS.length === 4 && WINS.length === 5);
  const size = d => readdirSync(new URL(d, root)).reduce((a, f) => a + statSync(new URL(d + f, root)).size, 0); assert.ok(size('img/day/') + size('js/day/') < 12e6);
  assert.ok(EYE > 1.5 && EYE < 1.75 && SOLID.length > 8 && DOOR[1] - DOOR[0] >= 0.8); const w = BREAKERS.reduce((a, x) => a + x.w, 0); assert.ok(w < 0.36 && Math.abs(BOARD.y - 1.5) < 0.2); BREAKERS.slice(1).forEach((x, i) => assert.ok(Math.abs(BREAKERS[i].z - x.z - (BREAKERS[i].w + x.w) / 2) < 1e-9, 'القواطع متلاصقة'));
});

test('مهمة أم ليلى: الطريق سالك من بيت سعد إلى بابها، وكل شيء في بيتها يُوصل إليه', async () => {
  const [S, Q, { walker }] = await Promise.all([import('../js/day/street.js'), import('../js/day/salon.js'), import('../js/day/walk.js')]);
  const K = walker(S), W = K.walls({}), go = (a, b) => K.path(a, b, W), L = S.POINTS.layla, H = S.POINTS.home;
  assert.ok(go([S.START.x, S.START.z], [L[0], L[2] + 0.9])); assert.ok(go([122, -9.9], [H[0], H[2] + 0.9])); for (const p of ['shop', 'grocery']) assert.ok(go([0, -7], [S.POINTS[p][0], S.POINTS[p][2] - 0.9]), p);
  const I = walker({ ...Q, AREA: [-2.4, -0.1, 86, 53, 0.1] }), w = I.walls({}), F = { host: [-1, 0], swSalon: [1, 0], socket: [1, 0], lamp: [0, 1], board: [1, 0], swHall: [0, -1], tv: [1, 0], exit: [0, -1] }; for (const [id, f] of Object.entries(F)) { const p = Q.POINTS[id]; assert.ok(I.path([Q.START.x, Q.START.z], [p[0] + f[0] * 0.9, p[2] + f[1] * 0.9], w), id); }
});
test('النوافذ: القفز يصل إلى الحديقة الخلفية، ومنها طريق إلى الباب، ومكان الرجوع خالٍ', async () => {
  const [S, F, Q, { walker }] = await Promise.all([import('../js/day/street.js'), import('../js/day/home.js'), import('../js/day/salon.js'), import('../js/day/walk.js')]), K = walker(S), W = K.walls({});
  for (const [yard, door] of [[[4.19, -19.2], [0, -7.2]], [[126.35, -23], [122, -12]]]) { const p = K.path(yard, door, W); assert.ok(p, 'لا طريق من ' + yard); assert.deepEqual(K.push(...yard, W), yard); }
  for (const [G, K2] of [[F, walker(F)], [Q, walker({ ...Q, AREA: [-2.4, -0.1, 86, 53, 0.1] })]]) for (const o of Object.values(G.SASH)) if (o.jump) { const to = [(o.x[0] + o.x[1]) / 2, o.wz + 0.52]; assert.deepEqual(K2.push(...to, K2.walls({})), to); assert.ok(o.y[0] < 1 && o.x[1] - o.x[0] > 0.8); }
});
test('مهمة أم ليلى: كل مقطع مذكور في الحوار موجود', () => {
  const t = readFileSync(new URL('../js/day/story.js', import.meta.url), 'utf8') + readFileSync(new URL('../js/day/layla.js', import.meta.url), 'utf8'); const n = new Set(t.match(/\b(saad|layla)_\w+/g)); assert.ok(n.size > 25); for (const x of n) assert.ok(existsSync(new URL(`../audio/day/${x}.mp3`, import.meta.url)), x);
});
test('الواجهة: لا تأخذ شاشة اللعبة صنفًا عامًا من أصناف الموقع', () => {
  const t = ['js/day/story.js', 'js/day/talk.js', 'js/day/visit.js', 'js/pages/day.js'].map(f => readFileSync(new URL(f, root), 'utf8')).join('\n'), n = [...t.matchAll(/(?:G\.el|\bel)\.classList\.(?:toggle|add)\('([\w-]+)'/g)].map(m => m[1]), css = readFileSync(new URL('css/app.css', root), 'utf8');
  assert.ok(n.includes('dysub')); for (const c of n) assert.ok(!new RegExp(`(^|[},])\\s*\\.${c}\\s*[,{]`, 'm').test(css), c);
});
test('كلام سعد: لا تتكرر جملة قبل أن تنتهي البقية، ولكل جملة صوت', async () => {
  const { SAY, fresh } = await import('../js/day/mutter.js'), fs = await import('node:fs');
  for (const [kind, L] of Object.entries(SAY)) { const ids = Object.keys(L), heard = {}; for (const k of ids) assert.ok(fs.existsSync(new URL(`../audio/day/${k}.mp3`, import.meta.url)), k); const a = ids.map(() => fresh(heard, kind)); assert.equal(new Set(a).size, ids.length); assert.ok(!a.slice(-3).includes(fresh(heard, kind))); }
  assert.ok(Object.keys(SAY.walk).length >= 30);
});

test('المباني: كل مثلث يشير إلى نقاط موجودة، وكل محل له مجسم ومكان يُوصل إليه', async () => {
  const S = await import('../js/day/street.js'), { THEMES } = await import('../js/day/deco.js'), parts = S.build();
  for (const q of parts) { const n = q.p.length / 3; assert.ok(q.i.every(i => i >= 0 && i < n) && q.p.every(Number.isFinite) && q.c.length === q.p.length, q.mat); }
  for (const h of S.HOUSES) if (h.k === 'shop') assert.ok(THEMES[h.theme], h.sign);
  assert.ok(parts.reduce((a, q) => a + q.i.length / 3, 0) < 620000);
});

test('محل الأدوات: يُدخل من بابه، ويُوصل فيه إلى كل أداة وإلى المحاسب', async () => {
  const S = await import('../js/day/street.js'), T = await import('../js/day/store.js'), { walker } = await import('../js/day/walk.js'), K = walker(S), W = K.walls({});
  for (const k of ['meter', 'crimp', 'till']) { const [x, z] = T.world(T.SPOT[k]), near = [x, z - 1.3]; const q = K.path([-24, 4.5], near, W); assert.ok(q && Math.hypot(q.at(-1)[0] - near[0], q.at(-1)[1] - near[1]) < 0.6, k); }
  S.build();
});

test('مناطق الحي: يُمشى إلى الحديقة والمنطقة الصناعية من باب سعد', async () => {
  const S = await import('../js/day/street.js'), { walker } = await import('../js/day/walk.js'), K = walker(S), W = K.walls({});
  for (const to of [[-60, -18], [-96, 24], [190, 12], [225, 0], [65, -40]]) { let at = [0, -7]; for (let i = 0; i < 14 && Math.hypot(at[0] - to[0], at[1] - to[1]) > 1; i++) { const q = K.path(at, to, W); assert.ok(q?.length, String(to)); at = q.at(-1); } assert.ok(Math.hypot(at[0] - to[0], at[1] - to[1]) <= 1, String(to)); }
  S.build();
});

test('أم سالم: لا يُرفع القاطع والمفتاح مفكوك', async () => {
  const { Mission } = await import('../js/day/flicker.js'), m = new Mission('dimmer'); m.open = true;
  assert.equal(m.breaker('light', true), false); m.open = false; assert.notEqual(m.breaker('light', true), false);
});
test('المقاعد وسلال المهملات وشجيرات أم ليلى لا يُمشى عبرها', async () => {
  const S = await import('../js/day/street.js'), hit = (x, z) => S.SOLID.some(([a, b, c, d]) => x > a && x < c && z > b && z < d);
  for (const [x, z] of [[-3.5, -4.6], [30, 4.7], [8.8, -4.4], [131, 4.5], [116.8, -7.9]]) assert.ok(hit(x, z), `${x},${z}`);
});
