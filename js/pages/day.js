// «كهربائي الحي»: لعبة بمنظور الشخص الأول. المرحلة الأولى: شقة تمشي فيها، ولوحة كهرباء تعمل. المشهد في js/day.
import { $, esc, icon, make, onLeave, reduced } from '../ui.js';
import { isOff, isOwner } from '../live.js';
import { BOARD, BREAKERS, DOORS, EYE, LAMP, POINTS, START, zoneAt } from '../day/flat.js';
import { TOUR, fresh, on, pace } from '../day/state.js';
import { path, step, walls, aside, through } from '../day/walk.js';
import { ear, sfx, volume } from '../day/audio.js';

const KEY = 'hiw.day', saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const TIER = [2, 1.5, 1.2, 0.9], CLOSE = 1.9, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), turnTo = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));
export default async function () {
  if (!isOwner() || isOff('day')) return { el: make('<div class="wrap wait"><h1>قسم قيد التطوير</h1><p>هذا القسم غير متاح حاليًا.</p><a class="btn" href="#home">العودة إلى الرئيسية</a></div>'), title: 'قيد التطوير' };
  const set = { sens: 1, vol: 0.8, left: false, big: false, still: reduced(), tier: -1, ...saved() }, keep = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch { /* التخزين ممنوع */ } };
  const el = make(`<div class="day"><h1 class="sr">كهربائي الحي</h1><canvas tabindex="0" aria-label="الشقة. الأسهم أو WASD للمشي، وQ وR للالتفات، وE للتنفيذ."></canvas>
    <div class="dyspots"></div><i class="dyaim" aria-hidden="true"></i><button type="button" class="dyway" aria-hidden="true" tabindex="-1"><b></b><svg viewBox="0 0 24 24"><path d="M12 21 3 11h5.5V3h7v8H21z"/></svg></button><div class="dystick" aria-hidden="true"><i></i></div>
    <div class="dytop"><a class="gpb" href="#games" aria-label="رجوع">${icon('x')}</a><p class="dygoal" role="status"></p><button type="button" class="gpb dyset" aria-expanded="false" aria-label="الإعدادات"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6"/></svg></button></div>
    <p class="dyfps" dir="ltr"></p><p class="dysay" role="status" hidden></p><div class="dykeys"><button type="button" class="dyback" hidden>رجوع</button><button type="button" class="dydo" hidden></button></div>
    <div class="dymenu" hidden></div><div class="dyload"><b>كهربائي الحي</b><span>نجهّز الشقة…</span><i><em></em></i></div></div>`);
  const cv = $('canvas', el), doBtn = $('.dydo', el), back = $('.dyback', el), menu = $('.dymenu', el), say = $('.dysay', el), way = $('.dyway', el), stick = $('.dystick', el), spots = $('.dyspots', el), bar = $('.dyload em', el);
  const load = k => { bar.style.width = k + '%'; }, bad = t => { $('.dyload', el).innerHTML = `<b>تعذّر فتح اللعبة</b><span>${esc(t)}</span><a class="btn" href="#games">رجوع</a>`; };
  let gone = false, kill = () => {}; onLeave(() => { gone = true; document.documentElement.classList.remove('playing'); kill(); }); document.documentElement.classList.add('playing');
  boot().catch(e => { if (!gone) { bad('تأكد من الاتصال بالإنترنت ثم أعد المحاولة.'); throw e; } });
  return { el, title: 'كهربائي الحي' };

  async function boot() {
    load(8); const { T, flat } = await import('../day/look.js'); load(35); if (gone) return;
    let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch { bad('متصفحك لا يعرض الرسوم ثلاثية الأبعاد.'); return; }
    R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 0.86; kill = () => R.dispose();
    const W = await flat(R); if (gone) { R.dispose(); return; } load(80); const env = W.mirror(); load(95);
    kill = () => { env.dispose(); W.dispose(); R.dispose(); };
    const cam = new T.PerspectiveCamera(62, 1, 0.04, 40); cam.rotation.order = 'YXZ';
    const s = fresh(), me = { ...START, vx: 0, vz: 0, gone: 0 }, anim = {}, keys = new Set(), move = { x: 0, y: 0 }, times = []; let tier = set.tier < 0 ? 0 : set.tier, auto = set.tier < 0, w = 0, h = 0, focus = null, route = null, goal = 0, target = null, lamp = [1, 0, 0, 0, 0], gate = [1, 0, 0, 0, 0], moving = null, tvK = 0, eye = 1, played = 0, checked = 0, finished = false, sayT = 0, endT = 0, shown = null, shownT = 0;
    const size = () => { const a = cv.clientWidth, b = cv.clientHeight; if (!a || (a === w && b === h)) return; w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b; cam.fov = a < b ? 70 : 60; cam.updateProjectionMatrix(); }, quality = () => { R.setPixelRatio(Math.min(devicePixelRatio, TIER[tier])); w = 0; size(); };
    const tell = (t, sec = 3.2) => { say.textContent = t; say.hidden = false; sayT = sec; };
    const dynAt = { swRoom: ['z', 0.12], swBath: ['z', 0.12], swBed: ['z', -0.12], swHall: ['x', -0.12], swKitchen: ['x', -0.12] };
    const tween = (k, to, sec, f, end) => { anim[k] = { from: anim[k]?.now ?? (typeof to === 'number' ? 1 - to : 0), to, sec: set.still ? 0.01 : sec, t: 0, f, end }; };

    /* ما يمكن لمسه: الاسم يتغير مع حالته */
    const THINGS = {
      ...Object.fromEntries(DOORS.map((d, i) => { const P = POINTS[d.id], [a, b] = d.span, out = Math.sign(d.room - d.hall), u = d.end ? b - 0.07 : a + 0.07, half = d.room + out * (b - a) / 2, wide = d.ax === 0 ? [half, 1.02, u] : [u, 1.02, half]; return [d.id, { z: d.z, both: true, at: () => s.doors[d.id] ? wide : P, big: 0.45, text: () => (s.doors[d.id] ? 'أغلق ' : 'افتح ') + d.name, go() { if (moving) return; moving = d.id; const o = s.doors[d.id] = !s.doors[d.id]; sfx(o ? 'handle' : 'swing', P); if (o) sfx('swing', P); const to = aside(me.x, me.z, d, s.doors); if (to) { const x0 = me.x, z0 = me.z; route = null; me.vx = me.vz = 0; tween('aside', 1, 0.35, k => { me.x = x0 + (to[0] - x0) * k; me.z = z0 + (to[1] - z0) * k; }); anim.aside.from = 0; } tween('door' + i, o ? 1 : 0, 0.75, k => { gate[d.z] = 0.015 + 0.985 * Math.sin(k * Math.PI / 2); W.dyn[d.id].rotation.y = k * d.open; }, () => { moving = null; if (!o) sfx('shut', P); [me.x, me.z] = step(me.x, me.z, 0, 0, walls(s.doors)); }); } }]; })),
      ...Object.fromEntries([['swRoom', 'room', 1, 'الصالة'], ['swHall', 'hall', 0, 'المدخل'], ['swKitchen', 'kitchen', 2, 'المطبخ'], ['swBed', 'bed', 3, 'غرفة النوم'], ['swBath', 'bath', 0, 'الحمام']].map(([id, k, z, n]) => [id, { z, at: () => POINTS[id], text: () => `${s.sw[k] ? 'أطفئ' : 'أشعل'} لمبة ${n}`, go: () => flip(k, id) }])),
      board: { z: 0, at: () => POINTS.board, text: () => 'افتح لوحة الكهرباء', go: openBoard },
      tv: { z: 1, at: () => POINTS.tv, big: 0.5, text: () => on(s).tv ? 'أطفئ التلفزيون' : 'شغّل التلفزيون', go() { s.tv = !on(s).tv; sfx('lid', POINTS.tv); if (s.tv && !on(s).tv) tell('لا كهرباء في المقابس. انظر إلى لوحة الكهرباء.'); } },
      exit: { z: 0, at: () => POINTS.exit, big: 0.4, text: () => 'باب الشقة', go() { sfx('locked', POINTS.exit); tell('لم تنتهِ جولتك بعد. ابقَ في الشقة.'); } },
    };
    function flip(k, d) { s.sw[k] = !s.sw[k]; sfx('rocker', POINTS[d]); rock(d, s.sw[k]); if (s.sw[k] && !on(s)[k]) tell('المفتاح يعمل، لكن الكهرباء لا تصل إليه. انظر إلى قاطع الإنارة.'); check(); }
    const rock = (d, v) => { const [ax, a] = dynAt[d]; W.dyn[d].rotation[ax] = (v ? 1 : -1) * a; };
    function openBoard() { s.lid = true; sfx('lid', POINTS.board); route = null; tween('lid', 1, 0.5, k => { W.dyn.lid.rotation.y = -k * 2.1; }); const wide = clamp(0.33 / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect), 0.3, 0.62); focus = { x: BOARD.x + 0.09 + wide, y: BOARD.y - 0.03, z: BOARD.z, yaw: Math.PI / 2, pitch: 0, was: { x: me.x, z: me.z, yaw: me.yaw, pitch: me.pitch }, k: 0 }; setSpots(true); check(); }
    function closeBoard() { if (!focus) return; s.lid = false; sfx('lid', POINTS.board); tween('lid', 0, 0.4, k => { W.dyn.lid.rotation.y = -k * 2.1; }); focus.out = true; setSpots(false); cv.focus({ preventScroll: true }); }
    function setSpots(v) { spots.replaceChildren(); back.hidden = !v; if (!v) return; for (const b of BREAKERS) { const q = make(`<button type="button" aria-pressed="${s.br[b.id]}" aria-label="${esc(b.name)}"><b aria-hidden="true">${esc(b.name)}</b></button>`); q.at = [BOARD.x + 0.08, BOARD.y, b.z]; q.id2 = b.id; q.addEventListener('click', () => { if (!focus || focus.out || focus.k < 1) return; s.br[b.id] = !s.br[b.id]; q.setAttribute('aria-pressed', s.br[b.id]); sfx('breaker', POINTS.board); lever(b.id); tell(`${b.name}: ${s.br[b.id] ? 'موصول' : 'مفصول'}`, 1.8); check(); }); spots.append(q); } }
    const lever = id => { const g = W.dyn['br-' + id], y = BOARD.y + (s.br[id] ? 0 : -0.013), a = g.position.y; tween('br' + id, 1, 0.07, k => { g.position.y = a + (y - a) * k; }); anim['br' + id].from = 0; };

    /* المهمة الحالية، والسهم الذي يدل عليها */
    /* الدليل: اسم الهدف فوقه إن رأيته، أو على حافة الشاشة من جهته، وأسهم على الأرض تأخذك إليه من الباب لا عبر الجدار */
    const NAME = { ...Object.fromEntries(DOORS.map(d => [d.id, d.name])), swRoom: 'مفتاح اللمبة', board: 'لوحة الكهرباء', light: 'لوحة الكهرباء' }, label = $('b', way), trail = { m: new T.InstancedMesh(new T.ShapeGeometry(new T.Shape([[0, 0.11], [0.12, -0.03], [0.12, -0.11], [0, 0.02], [-0.12, -0.11], [-0.12, -0.03]].map(q => new T.Vector2(...q)))).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xff8a1e, transparent: true, opacity: 0.92, depthWrite: false, toneMapped: false, side: T.DoubleSide }), 24), p: null, key: '', x: 9, z: 9, on: 0, o: new T.Object3D() };
    trail.m.frustumCulled = false; trail.m.count = 0; W.S.add(trail.m);
    function point(dt) {
      const id = goal < TOUR.length && !focus && menu.hidden ? TOUR[goal][1] : null, thing = id === 'light' ? 'board' : id, T0 = id && THINGS[thing], a = id && T0.at(), mz = zoneAt(me.x, me.z), same = !id || (T0.z === mz || (T0.both && !mz)), via = same ? null : DOORS.find(d => d.z === (mz || T0.z));
      if (!id) { way.hidden = true; trail.m.count = 0; return; }
      const key = id + goal + mz + DOORS.map(d => +s.doors[d.id]).join(''); if (key !== trail.key || Math.hypot(me.x - trail.x, me.z - trail.z) > 0.4) { trail.key = key; trail.x = me.x; trail.z = me.z; const go = t => path([me.x, me.z], front(t), walls(s.doors)), q = go(thing) || (via && go(via.id)); trail.p = q && [[me.x, me.z], ...q]; }
      /* أسهم الأرض: كل نصف متر، وتلمع بالتتابع نحو الهدف */
      let n = 0; trail.on += dt; if (trail.p) { let left = 0.75; for (let i = 1; i < trail.p.length; i++) { const [x0, z0] = trail.p[i - 1], [x1, z1] = trail.p[i], l = Math.hypot(x1 - x0, z1 - z0); let d = left; for (; d < l && n < 24; d += 0.5) { const k = set.still ? 1 : 0.85 + 0.3 * Math.max(0, Math.sin(trail.on * 5 - n * 0.9)); trail.o.position.set(x0 + (x1 - x0) * d / l, 0.02, z0 + (z1 - z0) * d / l); trail.o.rotation.y = Math.atan2(x0 - x1, z0 - z1); trail.o.scale.setScalar(k); trail.o.updateMatrix(); trail.m.setMatrixAt(n++, trail.o.matrix); } left = d - l; } } trail.m.count = n; trail.m.instanceMatrix.needsUpdate = true;
      /* العلامة: الهدف نفسه إن كان في غرفتك، وإلا فتحة الباب التي توصلك إليه */
      const D = via || DOORS.find(d => d.id === thing), c = D && [(D.hall + D.room) / 2, (D.span[0] + D.span[1]) / 2], to = !D ? a : D.ax === 0 ? [c[0], 1.35, c[1]] : [c[1], 1.35, c[0]], near = target === thing; way.hidden = near; if (near) return;
      const [x, y, ok] = screen(to), m = 74, top = 132, low = h - 190, turn = Math.atan2(Math.sin(Math.atan2(me.x - to[0], me.z - to[2]) - me.yaw), Math.cos(Math.atan2(me.x - to[0], me.z - to[2]) - me.yaw)), seenIt = ok && x > m && x < w - m, text = NAME[id] + (same ? '' : ': من هذا الباب'), side = turn > 0 ? 'left' : 'right';
      if (label.textContent !== text) label.textContent = text; way.dataset.at = seenIt ? 'over' : side;
      if (seenIt) way.style.cssText = `left:${x}px;top:${clamp(y - 26, top, low)}px`; else way.style.cssText = `${side}:12px;top:${h * 0.42}px`;
    }
    const show = () => { $('.dygoal', el).innerHTML = goal < TOUR.length ? `<small>${goal + 1} من ${TOUR.length}</small>${esc(TOUR[goal][0])}` : 'تجوّل كما تحب.'; };
    function check() { while (goal < TOUR.length && TOUR[goal][2](s)) { goal++; show(); if (goal === TOUR.length) endT = setTimeout(end, 1500); else if (goal > 0) sfx('lid'); break; } }
    function end() { if (gone || finished) return; finished = true; closeBoard(); sfx('done'); const p = pace(times), good = p.avg >= 50, mid = p.avg >= 30;
      open(`<h2>انتهت الجولة</h2><p>هكذا سارت اللعبة على جهازك:</p><dl><div><dt>متوسط الإطارات</dt><dd>${p.avg} في الثانية</dd></div><div><dt>أبطأ اللحظات</dt><dd>${p.low} في الثانية</dd></div><div><dt>جودة الصورة</dt><dd>${tier + 1} من ${TIER.length}${tier ? '' : ' (الأعلى)'}</dd></div><div><dt>الشاشة</dt><dd dir="ltr">${w}×${h} @${devicePixelRatio.toFixed(1)}</dd></div></dl><p>${good ? 'أداء ممتاز.' : mid ? 'أداء مقبول، ونقدر أن نحسّنه.' : 'أبطأ من هدفنا، وسنخفّف المشهد.'} صوّر هذه الشاشة وأرسلها لنا.</p>`, [['أكمل التجوّل', shut], ['العب من جديد', () => { shut(); restart(); }]]); }
    function restart() { clearTimeout(endT); Object.assign(s, fresh()); Object.assign(me, START, { vx: 0, vz: 0 }); goal = 0; finished = false; route = null; focus = null; setSpots(false); times.length = 0; for (const k in anim) delete anim[k]; moving = null; for (const d of DOORS) { gate[d.z] = 0.015; W.dyn[d.id].rotation.y = 0; } W.dyn.lid.rotation.y = 0; BREAKERS.forEach(b => { W.dyn['br-' + b.id].position.y = BOARD.y; }); rock('swRoom', s.sw.room); for (const [d, k] of [['swHall', 'hall'], ['swKitchen', 'kitchen'], ['swBed', 'bed'], ['swBath', 'bath']]) rock(d, s.sw[k]); show(); }

    /* النوافذ: النتيجة والإعدادات */
    function open(html, acts) { menu.innerHTML = `<div role="dialog" aria-modal="true">${html}<div class="dyacts"></div></div>`; $('.dyacts', menu).append(...acts.map(([t, f], i) => { const b = make(`<button type="button" class="btn ${i ? 'quiet' : 'hot'}">${esc(t)}</button>`); b.addEventListener('click', f); return b; })); menu.hidden = false; keys.clear(); move.x = move.y = 0; $('.btn', menu).focus({ preventScroll: true }); $('.dyset', el).setAttribute('aria-expanded', 'true'); }
    function shut() { menu.hidden = true; $('.dyset', el).setAttribute('aria-expanded', 'false'); cv.focus({ preventScroll: true }); }
    $('.dyset', el).addEventListener('click', () => {
      open(`<h2>الإعدادات</h2><label>سرعة النظر<input type="range" min="40" max="220" step="10" value="${set.sens * 100}" data-k="sens"></label><label>الصوت<input type="range" min="0" max="100" step="5" value="${set.vol * 100}" data-k="vol"></label><label>جودة الصورة<select data-k="tier">${[['-1', 'تلقائية'], ['0', 'الأعلى'], ['1', 'عالية'], ['2', 'متوسطة'], ['3', 'خفيفة']].map(([v, t]) => `<option value="${v}"${+v === set.tier ? ' selected' : ''}>${t}</option>`).join('')}</select></label>${[['left', 'عصا المشي على اليمين'], ['big', 'أزرار أكبر'], ['still', 'تقليل الحركة']].map(([k, t]) => `<label class="dyck"><input type="checkbox" data-k="${k}"${set[k] ? ' checked' : ''}>${t}</label>`).join('')}`, [['تم', shut], ['ابدأ من جديد', () => { shut(); restart(); }]]);
      const fill = i => i.type === 'range' && i.style.setProperty('--f', `${(i.value - i.min) / (i.max - i.min) * 100}%`); menu.querySelectorAll('[data-k]').forEach(i => { fill(i); i.addEventListener('input', () => { fill(i); const k = i.dataset.k; set[k] = i.type === 'checkbox' ? i.checked : k === 'tier' ? +i.value : i.value / 100; keep(); apply(); }); });
    });
    const apply = () => { volume(set.vol); el.classList.toggle('swap', !!set.left); el.classList.toggle('big', !!set.big); if (set.tier >= 0) { tier = set.tier; auto = false; } else if (!auto) { auto = true; tier = 0; checked = played; } quality(); };

    /* اللمس: نصف للمشي ونصف للنظر معًا، والضغطة القصيرة تلمس الشيء أو تمشي إليه */
    const pts = new Map(), P = new T.Vector3(), screen = a => { P.set(...a).project(cam); return [(P.x + 1) / 2 * w, (1 - P.y) / 2 * h, P.z < 1]; };
    const spin = (dx, dy) => { const k = (cam.aspect < 1 ? 0.0056 : 0.0042) * set.sens; me.yaw -= dx * k; me.pitch = clamp(me.pitch - dy * k, -1.25, 1.2); };
    cv.addEventListener('pointerdown', e => { if (!menu.hidden) return; cv.focus({ preventScroll: true }); cv.setPointerCapture(e.pointerId); const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, side = set.left ? x > w * 0.55 : x < w * 0.45, walk = e.pointerType !== 'mouse' && side && y > h * 0.35 && !focus && ![...pts.values()].some(q => q.walk); pts.set(e.pointerId, { x, y, x0: x, y0: y, t: performance.now(), walk, far: 0 }); });
    cv.addEventListener('pointermove', e => { const q = pts.get(e.pointerId); if (!q) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; q.far = Math.max(q.far, Math.hypot(x - q.x0, y - q.y0)); if (q.walk) { if (q.far > 8) { route = null; const L = 52, dx = x - q.x0, dy = y - q.y0, l = Math.hypot(dx, dy) || 1, m = Math.min(1, l / L); move.x = dx / l * m; move.y = dy / l * m; stick.style.cssText = `left:${q.x0}px;top:${q.y0}px;opacity:1;display:block`; stick.firstElementChild.style.transform = `translate(${dx / l * m * L}px,${dy / l * m * L}px)`; } } else if (!focus && q.far > 6) spin(x - q.x, y - q.y); q.x = x; q.y = y; });
    const lift = e => { const q = pts.get(e.pointerId); if (!q) return; pts.delete(e.pointerId); if (q.walk) { move.x = move.y = 0; stick.style.cssText = stick.firstElementChild.style.cssText = ''; } if (e.type === 'pointerup' && q.far < 9 && performance.now() - q.t < 380) tap(q.x, q.y); };
    cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
    function tap(x, y) {
      if (focus) return; let best = null, bd = 46; for (const [id, o] of Object.entries(THINGS)) { if (s.doors[id]) continue; const a = o.at(), [sx, sy, ok] = screen(a), d = Math.hypot(sx - x, sy - y), l = Math.hypot(a[0] - me.x, a[2] - me.z), reach = Math.max(34, (o.big || 0.1) / l * h * 0.8); if (ok && d < reach && d - reach < bd - 46 && seen(o)) { bd = d - reach + 46; best = id; } }
      if (best) { const a = THINGS[best].at(); if (Math.hypot(a[0] - me.x, a[2] - me.z) < CLOSE) { THINGS[best].go(); check(); return; } walkTo(a[0], a[2], best); return; }
      const v = new T.Vector3(x / w * 2 - 1, 1 - y / h * 2, 0.5).unproject(cam).sub(cam.position).normalize(); if (v.y > -0.05) return; const k = -cam.position.y / v.y; walkTo(cam.position.x + v.x * k, cam.position.z + v.z * k);
    }
    /** ترى الشيء إن كان في غرفتك، أو مرّ نظرك إليه من فتحة باب مفتوح لا عبر جدار. */
    const seen = o => { const m = zoneAt(me.x, me.z), a = o.at(), id = o.both && DOORS[o.z - 1].id; if (o.z === m || (o.both && !m && !s.doors[id])) return true; const need = [m, o.both && !s.doors[id] ? 0 : o.z].filter(Boolean); return need.every(z => { const d = DOORS[z - 1]; return s.doors[d.id] && through(d, [me.x, me.z], [a[0], a[2]]); }); };
    /** مكان الوقوف أمام الشيء: على بعد ذراع، وفي جهتك منه. */
    const front = id => { const [x, , z] = THINGS[id].at(), D = DOORS.find(d => d.id === id), F = D ? (o => D.ax === 0 ? [o, 0] : [0, o])(Math.sign(D.room - D.hall) * (zoneAt(me.x, me.z) === D.z ? 1 : -1)) : { swRoom: [1, 0], swBath: [1, 0], swBed: [-1, 0], tv: [1, 0], board: [1, 0], swHall: [0, -1], swKitchen: [0, -1], exit: [0, -1] }[id]; return [x + F[0] * 0.9, z + F[1] * 0.9]; };
    function walkTo(x, z, then) { if (then) [x, z] = front(then); const p = path([me.x, me.z], [x, z], walls(s.doors)); if (!p) { tell(path([me.x, me.z], [x, z], walls(true)) ? 'الطريق مسدود. افتح الباب أولًا.' : 'لا يمكنك الوصول إلى هناك.', 2); return; } route = { p, then }; }
    /** ينفّذ ما كتبه الزر لحظة ضغطه، ولو تغيّر النظر أثناء المشي. */
    const act = () => { const id = target || (performance.now() - shownT < 700 ? shown : null); if (focus || !id) return; shown = null; THINGS[id].go(); check(); }; doBtn.addEventListener('click', act); back.addEventListener('click', closeBoard);
    const CODE = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', KeyQ: 'ql', ArrowLeft: 'ql', KeyR: 'qr', ArrowRight: 'qr' };
    const down = e => { if (!menu.hidden) { if (e.key === 'Escape') shut(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; if (CODE[e.code]) { keys.add(CODE[e.code]); route = null; e.preventDefault(); } else if (e.code === 'KeyE' && !e.repeat) act(); else if (e.key === 'Escape') closeBoard(); }, up = e => keys.delete(CODE[e.code]), blur = () => { keys.clear(); move.x = move.y = 0; };
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur); el.addEventListener('touchmove', e => e.cancelable && !menu.contains(e.target) && e.preventDefault(), { passive: false });
    kill = () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); trail.m.geometry.dispose(); trail.m.material.dispose(); trail.m.dispose(); env.dispose(); W.dispose(); R.dispose(); };

    /** حركة اللاعب: من العصا أو المفاتيح أو الطريق، بتسارع ناعم وبلا اهتزاز. */
    function walk(dt) {
      if (keys.has('ql')) me.yaw += dt * 2.1 * set.sens; if (keys.has('qr')) me.yaw -= dt * 2.1 * set.sens;
      let fx = move.x + (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), fz = move.y + (keys.has('b') ? 1 : 0) - (keys.has('f') ? 1 : 0), l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; } let wx = fx * Math.cos(me.yaw) + fz * Math.sin(me.yaw), wz = -fx * Math.sin(me.yaw) + fz * Math.cos(me.yaw);
      if (route) { const [tx, tz] = route.p[0], dx = tx - me.x, dz = tz - me.z, d = Math.hypot(dx, dz); if (d < 0.09) { route.p.shift(); if (!route.p.length) { const t = route.then; route = null; if (t) { const a = THINGS[t].at(); aim(a); } } } else { wx = dx / d; wz = dz / d; const slow = route.p.length === 1 ? Math.min(1, d * 2 + 0.25) : 1; wx *= slow; wz *= slow; if (![...pts.values()].some(q => !q.walk)) { const y = turnTo(me.yaw, Math.atan2(-dx, -dz)); me.yaw += (y - me.yaw) * (1 - Math.exp(-dt * 4)); me.pitch += (-0.06 - me.pitch) * (1 - Math.exp(-dt * 2)); } route.t = (route.t || 0) + dt; if (route.t > 9) route = null; } }
      const V = 1.75, a = 1 - Math.exp(-dt * 11); me.vx += (wx * V - me.vx) * a; me.vz += (wz * V - me.vz) * a; if (anim.aside) return; if (Math.hypot(me.vx, me.vz) < 0.01) { me.vx = me.vz = 0; return; }
      const [x, z] = step(me.x, me.z, me.vx * dt, me.vz * dt, walls(s.doors).filter((_, i, a) => !moving || i !== a.length - DOORS.length + DOORS.findIndex(d => d.id === moving))); me.gone += Math.hypot(x - me.x, z - me.z); me.x = x; me.z = z; if (me.gone > 0.68) { me.gone = 0; sfx([0, 2, 4].includes(zoneAt(x, z)) ? 'tile' : x > 1.45 && x < 3.85 && z > 1.35 && z < 3.05 ? 'rug' : 'wood'); }
    }
    const aim = a => { me.vx = me.vz = 0; const d = Math.hypot(a[0] - me.x, a[2] - me.z), y = turnTo(me.yaw, Math.atan2(me.x - a[0], me.z - a[2])), p = Math.max(-0.6, Math.atan2(a[1] - EYE, d)), y0 = me.yaw, p0 = me.pitch; tween('aim', 1, 0.35, k => { me.yaw = y0 + (y - y0) * k; me.pitch = p0 + (p - p0) * k; }); anim.aim.from = 0; };
    /** أقرب شيء إلى وسط النظر في متناول اليد. */
    function find() { const to = route?.then; if (to) { const a = THINGS[to].at(); if (Math.hypot(a[0] - me.x, a[2] - me.z) <= CLOSE && seen(THINGS[to])) return to; } let best = null, bd = 1e9; const cx = -Math.sin(me.yaw) * Math.cos(me.pitch), cy = Math.sin(me.pitch), cz = -Math.cos(me.yaw) * Math.cos(me.pitch); for (const [id, o] of Object.entries(THINGS)) { const a = o.at(), dx = a[0] - me.x, dy = a[1] - EYE, dz = a[2] - me.z, l = Math.hypot(dx, dy, dz); if (Math.hypot(dx, dz) > CLOSE || !seen(o)) continue; const ang = Math.acos(clamp((dx * cx + dy * cy + dz * cz) / l, -1, 1)) - Math.atan((o.big || 0.12) / l); if (ang < 0.3 && ang < bd) { bd = ang; best = id; } } return best; }

    restart(); apply(); size(); R.compile(W.S, cam); load(100); $('.dyload', el).remove(); cv.focus({ preventScroll: true }); if (!saved().seen) { open('<h2>كيف تلعب؟</h2><ul><li>إبهامك الأيسر في أسفل الشاشة: تمشي.</li><li>إبهامك الأيمن: تنظر حولك.</li><li>أو المس الأرض، فتمشي إليها وحدك.</li><li>اقترب من شيء فيظهر زره.</li></ul><p>على الحاسوب: WASD للمشي، واسحب بالفأرة للنظر، وE للتنفيذ.</p><p>اللعبة للتعلّم فقط. لوحة الكهرباء الحقيقية لا يفتحها إلا فني مرخص.</p>', [['ابدأ', () => { set.seen = true; keep(); shut(); }]]); }
    el.dataset.ready = '1'; if (isOwner()) el.game = { me, s, cam, R, info: () => ({ ...R.info.render, prog: R.info.programs.length }), door: (id = 'door') => THINGS[id].go(), board: openBoard, to: id => walkTo(THINGS[id].at()[0], THINGS[id].at()[2], id), get goal() { return goal; }, get moving() { return moving; }, get tier() { return tier; }, times };
    let last = performance.now(), fpsN = 0, fpsT = 0, raf = 0;
    const frame = now => {
      raf = requestAnimationFrame(frame); if (!el.isConnected) return; const real = Math.min(0.5, (now - last) / 1000); last = now; const dt = Math.min(0.05, real); size(); if (!w) return;
      for (const [k, a] of Object.entries(anim)) { a.t += dt; const q = Math.min(1, a.t / a.sec), e = q * q * (3 - 2 * q); a.now = a.from + (a.to - a.from) * e; a.f(a.now); if (q === 1) { delete anim[k]; a.end?.(); } }
      if (menu.hidden && !focus) walk(dt);
      const o = on(s), f = 1 - Math.exp(-dt * 26); LAMP.forEach((k, i) => { lamp[i] += ((o[k] ? 1 : 0) - lamp[i]) * f; }); tvK += ((o.tv ? 1 : 0) - tvK) * f * 0.6; W.lights(lamp, gate, tvK, o.ac ? 1 : 0);
      const mz = zoneAt(me.x, me.z), L = lamp[mz], bright = [0.22 + 0.78 * L + 0.1 * (gate[1] + gate[2] + gate[3]), 0.72 + 0.28 * L, 0.6 + 0.4 * L, 0.6 + 0.4 * L, 0.2 + 0.8 * L + 0.15 * gate[4] * lamp[0]][mz]; W.look(focus ? 0 : mz, gate.map(g => g > 0.02)); eye += (bright - eye) * (1 - Math.exp(-dt * (bright < eye ? 1.3 : 5))); R.toneMappingExposure = 0.86 / Math.min(1, eye);   // تتأقلم العين مع العتمة ببطء، ومع الضوء بسرعة
      let c = { x: me.x, y: EYE, z: me.z, yaw: me.yaw, pitch: me.pitch }; if (focus) { focus.k = clamp(focus.k + dt * (focus.out ? -1 : 1) / (set.still ? 0.01 : 0.55), 0, 1); const e = focus.k * focus.k * (3 - 2 * focus.k), q = focus, y = turnTo(c.yaw, q.yaw); c = { x: c.x + (q.x - c.x) * e, y: c.y + (q.y - c.y) * e, z: c.z + (q.z - c.z) * e, yaw: c.yaw + (y - c.yaw) * e, pitch: c.pitch + (q.pitch - c.pitch) * e }; if (q.out && focus.k === 0) focus = null; }
      cam.position.set(c.x, c.y, c.z); cam.rotation.set(c.pitch, c.yaw, 0); cam.updateMatrixWorld(); ear(c.x, c.y, c.z, c.yaw);
      R.render(W.S, cam);
      /* الأزرار فوق المشهد */
      const t = focus || !menu.hidden ? null : find(); target = t; doBtn.hidden = !t; if (t) { shown = t; shownT = performance.now(); const n = THINGS[t].text(); if (doBtn.textContent !== n) doBtn.textContent = n; } el.classList.toggle('near', !!focus);
      for (const b of spots.children) { const [x, y] = screen(b.at), z = Math.abs(screen([b.at[0], b.at[1], b.at[2] - 0.018])[0] - x) * 2; b.style.cssText = `left:${x}px;top:${y}px;width:${Math.max(30, z * (b.id2 === 'main' || b.id2 === 'rcd' ? 2 : 1) - 2)}px;height:${Math.max(56, z * 2.4)}px`; b.classList.toggle('hot', TOUR[goal]?.[1] === b.id2); }
      point(dt);
      if (sayT > 0 && (sayT -= dt) <= 0) say.hidden = true;
      /* قياس السلاسة، وخفض الجودة وحدها إن بطؤت */
      if (menu.hidden) { played += real; if (played > 1.5 && real < 0.5) { times.push(real); if (times.length > 20000) times.shift(); } fpsN++; fpsT += real; if (fpsT > 0.5) { $('.dyfps', el).textContent = `${Math.round(fpsN / fpsT)} fps`; fpsN = fpsT = 0; } if (auto && played - checked > 2 && played > 3) { checked = played; const n = pace(times.slice(-70)).avg; if (n < 45 && tier < TIER.length - 1) { tier++; quality(); } } }
    };
    raf = requestAnimationFrame(frame); const stop = kill; kill = () => { cancelAnimationFrame(raf); stop(); };
  }
}
