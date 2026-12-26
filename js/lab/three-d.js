import { $, $$, esc, icon, make, reduced, rich, slider } from '../ui.js';
import { storyHtml } from '../gloss.js';
import { loadModel, loadModelList, topicMeta } from '../content.js';
import { pageHead } from '../pages/parts.js';
import { chips } from '../pages/glyph.js';

const count = n => n === 1 ? '' : n === 2 ? 'قطعتان' : n <= 10 ? `${n} قطع` : `${n} قطعة`;
const nParts = n => n <= 10 ? `${n} أجزاء` : `${n} جزءًا`;
/** فهرس المجسمات بصور مجهزة مسبقًا، وتبويب لكل مجموعة. */
function gallery({ groups, items }) {
  const el = make(`<div>${pageHead({ path: [['#lab', 'المختبر']], title: 'النماذج ثلاثية الأبعاد', desc: `${items.length} مجسمًا. كل واحد يُفكك على مرحلتين: الأجزاء أولًا، ثم كل قطعة وحدها حتى البراغي.` })}<section><div class="wrap gal3"></div></section></div>`);
  $('.gal3', el).append(chips('فئات المجسمات', groups.map(g => [g, items.filter(x => x.group === g)]), 'gal', x => `<a href="#lab-3d-${x.id}"><span class="sheet"><img src="img/3d/${x.id}.webp" alt="" width="320" height="240" loading="lazy"></span><b>${esc(x.title)}</b><small>${nParts(x.n)}</small></a>`, 'lab-3d'));
  return { title: 'النماذج ثلاثية الأبعاد', el };
}

export default async function (id) {
  const data = await loadModelList(), { items } = data;
  if (!id) return gallery(data);
  const at = items.findIndex(x => x.id === id);
  if (at < 0) throw new Error('هذا المجسم غير موجود.');
  const [{ BUILD, T, layout }, { m, say, guide, dev }] = await Promise.all([import('./models3d/index.js'), loadModel(id)]), lines = x => x ? `<p>${rich(x)}</p>` : '';
  const model = BUILD[m.id](), axis = model.axis || 'x', parts = layout(model.parts), pcs = parts.reduce((n, p) => n + p.pieces.length, 0);
  const near = (x, l) => x ? `<a href="#lab-3d-${x.id}"><small>${l}</small><b>${esc(x.title)}</b></a>` : `<a href="#lab-3d"><small>${l}</small><b>كل المجسمات</b></a>`;
  const el = make(`<div>${pageHead({ path: [['#lab', 'المختبر'], ['#lab-3d', 'النماذج ثلاثية الأبعاد']], title: m.title, desc: '' })}
    <section class="tell"><div class="wrap"><h2>ما هو؟</h2><p class="what">${esc(say.s)}</p><dl class="duty"><div><dt>الوظيفة</dt><dd>${esc(m.job)}</dd></div><div><dt>الاستخدام</dt><dd>${esc(m.use)}</dd></div></dl>
      <details open><summary>كيف يعمل، خطوة بخطوة</summary>${storyHtml(say)}</details>${dev ? `<details><summary>أرقام وأعطال</summary><div class="nums">${lines(dev.x)}${dev.bad ? `<h3>أعطال شائعة</h3>${lines(dev.bad)}` : ''}<p><a href="#library-devices-${guide}">الشرح الأعمق في المكتبة</a></p></div></details>` : ''}<p class="hint">الكلمة التي تحتها خط منقّط مصطلح: اضغطها ليظهر معناها.</p></div></section>
    <section><div class="wrap cpanel d3"><div class="d3v"><div class="sheet stage3" tabindex="0" role="img" aria-label="مجسم ${esc(m.title)}. استخدم الأسهم للتدوير"></div>
      <div class="d3bar"><div class="choice" role="group" aria-label="مرحلة التفكيك">${['مجمّع', 'الأجزاء', 'كل القطع'].map((t, i) => `<button type="button" data-x="${i * 50}" aria-pressed="${!i}">${t}</button>`).join('')}</div><button class="btn quiet xray" type="button" aria-pressed="false">إخفاء الباقي</button></div>
      <div class="ctrls"></div><div class="now3" aria-live="polite"></div></div>
    <div class="side slim"><h2>الأجزاء <small>${nParts(parts.length)}، ${pcs} قطعة</small></h2><p class="hint">اضغط جزءًا ليقترب منه العرض. اسحب للتدوير، وقرّب بإصبعين أو بالعجلة مع Ctrl. الأبعاد تقريبية للتوضيح.</p><ul class="partlist">${parts.map(({ key: k, pieces }) => `<li><button type="button" data-k="${k}" aria-pressed="false"><b>${esc(m.parts[k][0])} <span>${count(pieces.length)}</span></b><span>${esc(m.parts[k][1])}</span></button></li>`).join('')}</ul>
      ${m.topics.map(topicMeta).filter(Boolean).map(t => `<a class="btn quiet" href="#topic-${t.id}">موضوع: ${esc(t.title)}</a>`).join(' ')}</div>
    <nav class="pn" aria-label="مجسمات متجاورة">${near(items[at - 1], 'السابق')}${near(items[at + 1], 'التالي')}</nav></div></section></div>`);
  const stage = $('.stage3', el), btns = $$('.partlist button', el), modes = $$('[data-x]', el), now3 = $('.now3', el), xray = $('.xray', el);
  let gl;
  try { gl = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { stage.innerHTML = '<p class="wait">متصفحك لا يدعم العرض ثلاثي الأبعاد (WebGL). شرح الأجزاء متاح في القائمة.</p>'; return { el, title: m.title }; }
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); stage.append(gl.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, 0.1, 400), root = new T.Group();
  scene.add(new T.HemisphereLight(0xffffff, 0x8899bb, 2.2)); const sun = new T.DirectionalLight(0xffffff, 2.6); sun.position.set(6, 10, 8); scene.add(sun, root);
  // لكل جزء مجموعة تدور حول محور الآلة عند التشغيل، وداخلها قطعه
  const groups = new Map(parts.map(p => { const g = new T.Group(); g.userData.key = p.key; g.add(...p.pieces); root.add(g); return [p.key, g]; }));
  const c = new T.Vector3(), aim = new T.Vector3(), ball = new T.Sphere(), bx = new T.Box3(); let R = 1, aimR = 1, first = true;
  let [vx, vy, vz] = model.view, yaw = Math.atan2(vx, vz), pitch = Math.atan2(vy, Math.hypot(vx, vz)), zoom = 1, ex = 0, target = 0, dirty = true, idle = !reduced(), hl = null, spin = 0, turn = null, facing = model.view, hide = false;
  const clampBox = () => { bx.makeEmpty(); const b = new T.Box3(); for (const p of parts) if (!hl || p.key === hl) for (const o of p.pieces) bx.union(b.copy(o.userData.box).translate(o.position).translate(o.userData.home.clone().negate())); bx.getBoundingSphere(ball); aim.copy(ball.center); aimR = Math.max(ball.radius * (hl ? 1.5 : 1), 0.7); if (first) { c.copy(aim); R = aimR; first = false; } };
  const explode = () => { const a = Math.min(1, ex * 2), b = Math.max(0, ex * 2 - 1); for (const p of parts) for (const o of p.pieces) { const { home, s1, s2 } = o.userData; o.position.copy(home).addScaledVector(s1, a * (1 - b)).addScaledVector(s2, b); } };
  const paintHl = () => root.children.forEach(g => { const off = hl && g.userData.key !== hl; g.visible = !(off && hide); g.traverse(o => { if (!o.isMesh) return; const M = o.material; if (o.userData.op == null) { o.userData.op = M.opacity; o.userData.tr = M.transparent; o.userData.dw = M.depthWrite; } M.transparent = off || o.userData.tr; M.opacity = off ? 0.08 : o.userData.op; M.depthWrite = off ? false : o.userData.dw; M.needsUpdate = true; }); });
  const pick = k => { hl = hl === k ? null : k; zoom = 1; btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === hl)); now3.innerHTML = hl ? `<b>${esc(m.parts[hl][0])}</b><p>${esc(m.parts[hl][1])}</p>` : ''; if (hl) stopSpin(); paintHl(); clampBox(); dirty = true; };
  const stopSpin = () => { spin = 0; groups.forEach(g => { g.rotation[axis] = 0; }); idle = false; };
  btns.forEach(b => b.addEventListener('click', () => { pick(b.dataset.k); if (hl && innerWidth < 1000) $('.d3v', el).scrollIntoView({ block: 'start', behavior: 'smooth' }); }));
  xray.addEventListener('click', () => { hide = !hide; xray.setAttribute('aria-pressed', hide); paintHl(); dirty = true; if (hide && !hl) now3.innerHTML = '<p>اختر جزءًا من القائمة أو من المجسم ليظهر وحده.</p>'; });
  const sl = slider({ label: 'تفكيك تدريجي', min: 0, max: 100, step: 1, value: 0, format: v => v + ' %' }, v => {
    target = v / 100; dirty = true; modes.forEach(b => b.setAttribute('aria-pressed', +b.dataset.x === v)); if (v) stopSpin();
    const o = model.open && v > 25 ? model.open : model.view; if (o !== facing && model.open) { facing = o; turn = [Math.atan2(o[0], o[2]), Math.atan2(o[1], Math.hypot(o[0], o[2]))]; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); }
  });
  $('.ctrls', el).append(sl);
  modes.forEach(b => b.addEventListener('click', () => { const i = $('input', sl); i.value = b.dataset.x; i.dispatchEvent(new Event('input', { bubbles: true })); }));

  const ptr = new Map(); let moved = 0, gap = 0; const cv = gl.domElement;
  cv.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; gap = 0; idle = false; turn = null; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom = clamp(zoom * gap / d, 0.2, 2); gap = d; moved = 99; }
    else { yaw -= dx * 0.008; pitch = clamp(pitch + dy * 0.008, -1.4, 1.4); moved += Math.abs(dx) + Math.abs(dy); }
    dirty = true;
  });
  const end = e => { if (ptr.size === 1 && moved < 6 && e.type === 'pointerup') hit(e); ptr.delete(e.pointerId); gap = 0; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); zoom = clamp(zoom * Math.exp(e.deltaY * 0.004), 0.2, 2); dirty = true; }, { passive: false });
  stage.addEventListener('keydown', e => { const d = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (!d) return; e.preventDefault(); idle = false; turn = null; yaw += d[0]; pitch = clamp(pitch + d[1], -1.4, 1.4); dirty = true; });
  const ray = new T.Raycaster();
  function hit(e) {
    const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const hits = ray.intersectObject(root, true).filter(h => { let o = h.object; while (o.parent !== root) o = o.parent; return o.visible; }).map(h => { let o = h.object; while (o.parent !== root) o = o.parent; return [o.userData.key, h.object.userData.op ?? h.object.material.opacity]; });
    const k = (hits.find(h => h[1] > 0.65) || hits[0])?.[0]; if (k) pick(k); else if (hl) pick(hl);
  }
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; };
  const ro = new ResizeObserver(size); ro.observe(stage);
  let last = 0;
  const tick = now => {
    if (!el.isConnected) { ro.disconnect(); root.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [o.material].flat().forEach(x => x.dispose()); } }); gl.dispose(); gl.forceContextLoss(); return; }
    requestAnimationFrame(tick); const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    if (ex !== target) { ex = reduced() || Math.abs(target - ex) < 0.002 ? target : ex + (target - ex) * Math.min(1, dt * 7); explode(); clampBox(); dirty = true; }
    if (Math.abs(aimR - R) > 0.004 * R || c.distanceTo(aim) > 0.004 * R) { const f = reduced() ? 1 : Math.min(1, dt * 7); R += (aimR - R) * f; c.lerp(aim, f); dirty = true; }
    if (turn) { const f = reduced() ? 1 : Math.min(1, dt * 5); yaw += (turn[0] - yaw) * f; pitch += (turn[1] - pitch) * f; if (Math.abs(turn[0] - yaw) < 0.003) turn = null; dirty = true; }
    if (idle) { yaw += dt * 0.25; dirty = true; }
    if (model.spin && !reduced() && !hl && !target && ex < 0.01) { spin += dt * 1.6; for (const k of model.spin) groups.get(k).rotation[axis] = spin; dirty = true; }
    if (!dirty) return; dirty = false;
    const wide = Math.max(1, 1.25 / cam.aspect), d = R / Math.sin(19 * Math.PI / 180) * 0.88 * zoom * wide;
    cam.position.set(c.x + d * Math.sin(yaw) * Math.cos(pitch), c.y + d * Math.sin(pitch), c.z + d * Math.cos(yaw) * Math.cos(pitch)); cam.lookAt(c); gl.render(scene, cam);
  };
  return { el, title: m.title, after: () => { clampBox(); size(); requestAnimationFrame(tick); } };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
