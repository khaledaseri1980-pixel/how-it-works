import { $, $$, esc, make, reduced, slider } from '../ui.js';
import { loadModels3d, topicMeta } from '../content.js';
import { pageHead, subnav } from '../pages/parts.js';

export default async function (id) {
  const [{ items }, { BUILD, T }] = await Promise.all([loadModels3d(), import('./models3d.js')]);
  const m = id ? items.find(x => x.id === id) : items[0];
  if (!m) throw new Error('هذا المجسم غير موجود.');
  const topic = m.topic && topicMeta(m.topic);
  const el = make(`<div>${pageHead({ path: [['#lab', 'المختبر']], title: 'استكشاف ثلاثي الأبعاد', ic: '3d', desc: m.desc, extra: subnav('المجسمات', items.map(x => ({ ...x, href: '#lab-3d-' + x.id })), m.id) })}
    <section><div class="wrap cpanel d3"><div><div class="sheet stage3" tabindex="0" role="img" aria-label="مجسم ${esc(m.title)}. استخدم الأسهم للتدوير"></div><div class="ctrls"></div><p class="hint">اسحب للتدوير، وقرّب بإصبعين أو بالعجلة مع Ctrl. الأبعاد تقريبية للتوضيح.</p></div>
    <div class="side"><h2>الأجزاء</h2><ul class="partlist">${Object.entries(m.parts).map(([k, [n, f]]) => `<li><button type="button" data-k="${k}" aria-pressed="false"><b>${esc(n)}</b><span>${esc(f)}</span></button></li>`).join('')}</ul>${topic ? `<a class="btn" href="#topic-${topic.id}">اقرأ شرح ${esc(topic.title)}</a>` : ''}</div></div></section></div>`);
  const stage = $('.stage3', el), btns = $$('.partlist button', el);
  let gl;
  try { gl = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { stage.innerHTML = '<p class="wait">متصفحك لا يدعم العرض ثلاثي الأبعاد (WebGL). شرح الأجزاء متاح في القائمة.</p>'; return { el, title: m.title }; }
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); stage.append(gl.domElement);
  const model = BUILD[m.id](), scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, 0.1, 200), root = new T.Group();
  scene.add(new T.HemisphereLight(0xffffff, 0x8899bb, 2.2)); const sun = new T.DirectionalLight(0xffffff, 2.6); sun.position.set(6, 10, 8); scene.add(sun, root);
  const c = new T.Vector3(), ball = new T.Sphere(), box = new T.Box3();
  for (const [k, [g]] of Object.entries(model.parts)) { g.userData.key = k; g.children.forEach(ch => { ch.userData.home = ch.position.clone(); }); root.add(g); }
  let [vx, vy, vz] = model.view, yaw = Math.atan2(vx, vz), pitch = Math.atan2(vy, Math.hypot(vx, vz)), zoom = 1, ex = 0, target = 0, dirty = true, idle = !reduced(), hl = null, spin = 0, turn = null;
  const explode = () => {
    for (const [, [g, d, ranges, over]] of Object.entries(model.parts)) {
      g.position.set(...(over || d)).multiplyScalar(ex);
      // أجزاء متكررة على طرفي المحور تتباعد كل منها في جهتها
      if (ranges) g.children.forEach((ch, i) => { const r = ranges.find(([a, b]) => i >= a && i <= b); ch.position.copy(ch.userData.home); if (r) ch.position.x += r[2] * ex; });
    }
  };
  // الكاميرا تؤطّر المجسم كله مهما تباعدت أجزاؤه
  const frame = () => { box.setFromObject(root).getBoundingSphere(ball); c.copy(ball.center); };
  const paintHl = () => root.children.forEach(g => g.traverse(o => { if (!o.isMesh) return; const M = o.material; if (o.userData.op == null) { o.userData.op = M.opacity; o.userData.tr = M.transparent; o.userData.dw = M.depthWrite; } const off = hl && g.userData.key !== hl; M.transparent = off || o.userData.tr; M.opacity = off ? 0.1 : o.userData.op; M.depthWrite = off ? false : o.userData.dw; M.needsUpdate = true; }));
  const pick = k => { hl = hl === k ? null : k; btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === hl)); paintHl(); dirty = true; };
  btns.forEach(b => b.addEventListener('click', () => { pick(b.dataset.k); if (hl && innerWidth < 900) stage.scrollIntoView({ block: 'center', behavior: 'smooth' }); }));
  $('.ctrls', el).append(slider({ label: 'تفكيك الأجزاء', min: 0, max: 100, step: 1, value: 0, format: v => v + ' %' }, v => { target = v / 100; dirty = true; if (idle) { idle = false; yaw %= 2 * Math.PI; if (yaw > Math.PI) yaw -= 2 * Math.PI; turn = 0.4; } }));

  const ptr = new Map(); let moved = 0, gap = 0; const cv = gl.domElement;
  cv.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; gap = 0; idle = false; turn = null; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom = clamp(zoom * gap / d, 0.45, 2); gap = d; moved = 99; }
    else { yaw -= dx * 0.008; pitch = clamp(pitch + dy * 0.008, -1.4, 1.4); moved += Math.abs(dx) + Math.abs(dy); }
    dirty = true;
  });
  const end = e => { if (ptr.size === 1 && moved < 6 && e.type === 'pointerup') hit(e); ptr.delete(e.pointerId); gap = 0; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); zoom = clamp(zoom * Math.exp(e.deltaY * 0.004), 0.45, 2); dirty = true; }, { passive: false });
  stage.addEventListener('keydown', e => { const d = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (!d) return; e.preventDefault(); idle = false; yaw += d[0]; pitch = clamp(pitch + d[1], -1.4, 1.4); dirty = true; });
  const ray = new T.Raycaster();
  function hit(e) {
    const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const hits = ray.intersectObject(root, true).map(h => { let o = h.object; while (o.parent !== root) o = o.parent; return [o.userData.key, h.object.userData.op ?? h.object.material.opacity]; });
    const k = (hits.find(h => h[1] > 0.5) || hits[0])?.[0]; if (k) { pick(k); if (hl) $(`[data-k="${k}"]`, el).scrollIntoView({ block: 'nearest' }); } else if (hl) pick(hl);
  }
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; };
  const ro = new ResizeObserver(size); ro.observe(stage);
  let last = 0;
  const tick = now => {
    if (!el.isConnected) { ro.disconnect(); root.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); gl.dispose(); gl.forceContextLoss(); return; }
    requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (Math.abs(target - ex) > 0.002) { ex = reduced() ? target : ex + (target - ex) * Math.min(1, dt * 8); explode(); frame(); dirty = true; }
    if (turn != null) { yaw += (turn - yaw) * Math.min(1, dt * 5); if (Math.abs(turn - yaw) < 0.01) turn = null; dirty = true; }
    if (idle) { yaw += dt * 0.25; dirty = true; }
    if (model.spin && !reduced() && !hl && ex < 0.02) { spin += dt * 1.6; for (const k of model.spin) model.parts[k][0].rotation.x = spin; dirty = true; }
    if (!dirty) return; dirty = false;
    const wide = Math.max(1, 1.25 / cam.aspect), d = ball.radius / Math.sin(19 * Math.PI / 180) * 0.88 * zoom * wide;
    cam.position.set(c.x + d * Math.sin(yaw) * Math.cos(pitch), c.y + d * Math.sin(pitch), c.z + d * Math.cos(yaw) * Math.cos(pitch)); cam.lookAt(c); gl.render(scene, cam);
  };
  return { el, title: m.title, after: () => { frame(); size(); requestAnimationFrame(tick); } };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
