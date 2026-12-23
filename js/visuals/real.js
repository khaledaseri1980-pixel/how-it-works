// «شاهدها في الواقع»: صورة خفيفة، ولا يُحمَّل المجسم إلا حين يطلبه الزائر.
import { $, choice, icon, make, reduced } from '../ui.js';

export function realBox(id, title, link) {
  const el = make(`<section class="real" aria-label="الشكل في الواقع"><h2>${title}</h2><div class="rstage sheet"><button type="button" class="ropen"><img src="img/real/${id}.webp" alt="" width="640" height="440" loading="lazy"><span class="btn hot">${icon('3d')}افتحه ثري دي</span></button></div><div class="rctl"></div>${link ? `<p class="lk"><a href="#lab-3d-${link[0]}">${link[1]}</a></p>` : ''}</section>`);
  $('.ropen', el).addEventListener('click', async e => {
    const b = e.currentTarget; b.disabled = true;
    try { const { SCENES } = await import('./real-scenes.js'), { T } = await import('../lab/models3d/kit.js'); if (el.isConnected) open(el, SCENES[id](), T); }
    catch { b.disabled = false; $('.btn', b).textContent = 'تعذر الفتح. تحقق من الاتصال ثم أعد المحاولة'; }
  });
  return el;
}
function open(el, m, T) {
  const box = $('.rstage', el), gl = new T.WebGLRenderer({ antialias: true, alpha: true }), cv = gl.domElement, tags = make('<div class="rtags" aria-hidden="true"></div>'), say = make('<p class="zsay" role="status"></p>'), s = { ...m.init };
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); box.replaceChildren(cv, tags); box.tabIndex = 0; box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'مجسم. اسحب أو استخدم الأسهم للتدوير');
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.1, 200), sun = new T.DirectionalLight(0xffffff, 2.6), c = new T.Vector3(...m.c), v = new T.Vector3(), q = new T.Vector3();
  sun.position.set(5, 9, 9); scene.add(new T.HemisphereLight(0xffffff, 0x8899bb, 2.2), sun, m.g); m.g.updateMatrixWorld(true);
  let [yaw, pitch] = m.view, zoom = 1, turn = null, sway = !reduced(), t = 0, dirty = true, seen = true, names = [];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const set = first => { m.set(s); names = m.labels(s); tags.innerHTML = names.map(([n]) => `<span>${n}</span>`).join(''); say.textContent = m.say(s); if (m.views && !first) turn = m.views(s); dirty = true; };
  const ctl = $('.rctl', el); for (const [k, label, opts] of m.ctl) ctl.append(make(`<p class="zlab">${label}</p>`), choice(label, opts, s[k], x => { s[k] = x; if (k !== 'in') { set(true); } else { sway = false; set(); } }));
  ctl.append(say, make('<p class="hint">اسحب للتدوير، وقرّب بإصبعين. الأبعاد تقريبية للتوضيح.</p>'));
  const ptr = new Map(); let gap = 0;
  cv.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; sway = false; turn = null; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom = clamp(zoom * gap / d, 0.35, 1.6); gap = d; } else { yaw -= dx * 0.008; pitch = clamp(pitch + dy * 0.008, -0.6, 1.4); } dirty = true; });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { ptr.delete(e.pointerId); gap = 0; });
  box.addEventListener('keydown', e => { const d = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (!d) return; e.preventDefault(); sway = false; turn = null; yaw += d[0]; pitch = clamp(pitch + d[1], -0.6, 1.4); dirty = true; });
  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; };
  const ro = new ResizeObserver(size), io = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }); ro.observe(box); io.observe(box);
  let last = performance.now();
  const frame = now => {
    if (!el.isConnected) { ro.disconnect(); io.disconnect(); scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); gl.dispose(); gl.forceContextLoss(); return; }
    requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!seen) return; t += dt;
    if (m.tick(reduced() ? (dirty ? 1 : 0) : dt)) dirty ||= !reduced();
    if (turn) { const f = reduced() ? 1 : Math.min(1, dt * 5); yaw += (turn[0] - yaw) * f; pitch += (turn[1] - pitch) * f; if (Math.abs(turn[0] - yaw) < 0.004) turn = null; dirty = true; }
    if (sway) dirty = true; if (!dirty) return; dirty = false;
    const y = yaw + (sway ? Math.sin(t * 0.7) * 0.16 : 0), d = m.R / Math.sin(17 * Math.PI / 180) * 0.86 * zoom * Math.max(1, 1.3 / cam.aspect);
    cam.position.set(c.x + d * Math.sin(y) * Math.cos(pitch), c.y + d * Math.sin(pitch), c.z + d * Math.cos(y) * Math.cos(pitch)); cam.lookAt(c); gl.render(scene, cam);
    const w = box.clientWidth, h = box.clientHeight; names.forEach(([, p], i) => { q.copy(v.set(...p)).project(cam); const o = tags.children[i], hw = o.offsetWidth / 2 + 4; o.style.transform = `translate(${clamp((q.x + 1) / 2 * w, hw, w - hw)}px,${clamp((1 - q.y) / 2 * h, 14, h - 14)}px) translate(-50%,-50%)`; });
  };
  set(true); size(); requestAnimationFrame(frame);
}
