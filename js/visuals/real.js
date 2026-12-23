// «شاهدها في الواقع»: صورة خفيفة، ولا يُحمَّل المجسم إلا حين يطلبه الزائر.
import { $, choice, esc, icon, make, reduced } from '../ui.js';
import { loadModels3d } from '../content.js';

const load = async (el, id, b) => {
  b.disabled = true;
  try { const [all, d] = await Promise.all([import('./real-all.js'), loadModels3d()]); if (el.isConnected) open(el, id, all, d.items); }
  catch { b.disabled = false; $('.btn', b).textContent = 'تعذر الفتح. تحقق من الاتصال ثم أعد المحاولة'; }
};
export function realBox(id, title, link) {
  const el = make(`<section class="real" aria-label="الشكل في الواقع"><h2>${title}</h2><div class="rstage sheet"><button type="button" class="ropen"><img src="img/real/${id}.webp" alt="" width="640" height="440" loading="lazy"><span class="btn hot">${icon('3d')}افتحه ثري دي</span></button></div><div class="rctl"></div>${link ? `<p class="lk"><a href="#lab-3d-${link[0]}">${link[1]}</a></p>` : ''}</section>`);
  $('.ropen', el).addEventListener('click', e => load(el, id, e.currentTarget));
  return el;
}
/** بطاقة صغيرة في صفحات المسار: لا تطيل الصفحة، وتتوسع في مكانها حين تُضغط. */
export function realCard(id, title) {
  const el = make(`<section class="real rcard" aria-label="الشكل في الواقع"><div class="wrap"><div class="rstage sheet"><button type="button" class="ropen"><img src="img/real/${id}.webp" alt="" width="320" height="220" loading="lazy"><span><b>${title}</b><small>شاهده وفكّكه</small></span><span class="btn hot">${icon('3d')}ثري دي</span></button></div><h2 hidden>${title}</h2><div class="rctl"></div></div></section>`);
  $('.ropen', el).addEventListener('click', e => load(el, id, e.currentTarget));
  return el;
}
/** يبقي الرقم ووحدته بترتيبهما داخل النص العربي. */
const units = t => esc(t).replace(/[\d.,]+(?:[–\/][\d.]+)*\s?(?:kWh|MΩ|Ω|Hz|kV|mm²|[VAW](?![a-z]))/g, x => `<bdi dir="ltr">${x}</bdi>`);
/** أزرار كثيرة تصطف في شبكة متساوية بدل صف ضيق. */
const grid = (l, o, v, f) => { const c = choice(l, o, v, f); if (o.length > 3) c.classList.add('rgrid'); return c; };
function open(el, id, { SCENES, apart, partsOf, T }, items) {
  let m = SCENES[id](), s = { ...m.init }; const home = m, homeS = s, kit = partsOf(id, m.g).map(k => items.find(x => x.id === k)).filter(Boolean);
  el.classList.remove('rcard'); $('h2', el).hidden = false;
  const box = $('.rstage', el), gl = new T.WebGLRenderer({ antialias: true, alpha: true }), cv = gl.domElement, tags = make('<div class="rtags" aria-hidden="true"></div>'), say = make('<p class="zsay" role="status"></p>');
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); box.replaceChildren(cv, tags); box.tabIndex = 0; box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'مجسم. اسحب أو استخدم الأسهم للتدوير');
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.1, 200), sun = new T.DirectionalLight(0xffffff, 2.6), c = new T.Vector3(...m.c), v = new T.Vector3(), q = new T.Vector3();
  sun.position.set(5, 9, 9); scene.add(new T.HemisphereLight(0xffffff, 0x8899bb, 2.2), sun, m.g); m.g.updateMatrixWorld(true);
  let [yaw, pitch] = m.view, zoom = 1, turn = null, sway = !reduced(), t = 0, dirty = true, seen = true, names = [], R = m.R;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const tell = () => { names = m.labels(s); tags.innerHTML = names.map(([n]) => `<span>${units(n)}</span>`).join(''); say.innerHTML = units(m.say(s)); dirty = true; };
  const set = first => { m.set(s); tell(); if (m.views && !first) turn = m.views(s); };
  const free = g => g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  const ctl = $('.rctl', el), own = make('<div class="rown"></div>');
  const controls = () => own.replaceChildren(...(m.live ? [say] : []), ...m.ctl.flatMap(([k, label, opts]) => [make(`<p class="zlab">${label}</p>`), grid(label, opts, s[k], x => { s[k] = x; if (k === 'in') sway = false; set(k !== 'in'); })]), ...(m.live ? [] : [say]));
  const show = k => {
    if (m !== home) free(m.g); scene.remove(m.g); if (k) { m = apart(items.find(x => x.id === k)); s = { ...m.init }; } else { m = home; s = homeS; }
    scene.add(m.g); [yaw, pitch] = m.view; zoom = 1; turn = null; sway = false; controls(); set(!k); c.set(...m.c); R = m.R; if (m.views) [yaw, pitch] = turn = m.views(s); m.g.updateMatrixWorld(true);
  };
  if (kit.length) ctl.append(make('<p class="zlab">فكّك قطعة وشاهد ما في داخلها</p>'), grid('فكّك قطعة', [['', 'المشهد كله'], ...kit.map(x => [x.id, x.title])], '', show));
  controls(); ctl.append(own, make('<p class="hint">اسحب للتدوير، وقرّب بإصبعين. الأبعاد تقريبية للتوضيح.</p>'));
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
    if (!el.isConnected) { ro.disconnect(); io.disconnect(); free(home.g); if (m !== home) free(m.g); gl.dispose(); gl.forceContextLoss(); return; }
    requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!seen) return; t += dt;
    if (m.tick(reduced() ? (dirty ? 1 : 0) : dt)) dirty ||= !reduced();
    if (m.again) { m.again = false; set(true); } if (m.re) { m.re = false; tell(); }
    if (R !== m.R || c.distanceTo(v.set(...m.c)) > 0) { const f = reduced() ? 1 : Math.min(1, dt * 6); R += (m.R - R) * f; c.lerp(v, f); if (Math.abs(m.R - R) < 0.003 && c.distanceTo(v) < 0.003) { R = m.R; c.copy(v); } dirty = true; }
    if (turn) { const f = reduced() ? 1 : Math.min(1, dt * 5); yaw += (turn[0] - yaw) * f; pitch += (turn[1] - pitch) * f; if (Math.abs(turn[0] - yaw) < 0.004) turn = null; dirty = true; }
    if (sway) dirty = true; if (!dirty) return; dirty = false;
    const y = yaw + (sway ? Math.sin(t * 0.7) * 0.16 : 0), d = R / Math.sin(17 * Math.PI / 180) * 0.86 * zoom * Math.max(1, 1.3 / cam.aspect);
    cam.position.set(c.x + d * Math.sin(y) * Math.cos(pitch), c.y + d * Math.sin(pitch), c.z + d * Math.cos(y) * Math.cos(pitch)); cam.lookAt(c); gl.render(scene, cam);
    const w = box.clientWidth, h = box.clientHeight; names.forEach(([, p], i) => { q.copy(v.set(...(typeof p === 'function' ? p() : p))).project(cam); const o = tags.children[i], hw = o.offsetWidth / 2 + 4; o.style.transform = `translate(${clamp((q.x + 1) / 2 * w, hw, w - hw)}px,${clamp((1 - q.y) / 2 * h, 14, h - 14)}px) translate(-50%,-50%)`; });
  };
  set(true); size(); requestAnimationFrame(frame);
}
