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
function open(el, id, { SCENES, about, act, actOf, apart, partsOf, T }, items) {
  let m = SCENES[id](), s = { ...m.init, ...el.state }; const home = m, homeS = s, kit = partsOf(id, m.g).map(k => items.find(x => x.id === k)).filter(Boolean);
  el.classList.remove('rcard'); $('h2', el).hidden = false;
  const box = $('.rstage', el), gl = new T.WebGLRenderer({ antialias: true, alpha: true }), cv = gl.domElement, tags = make('<div class="rtags"></div>'), lines = make('<svg class="rlines" aria-hidden="true"></svg>'), say = make('<p class="zsay" role="status"></p>');
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); box.replaceChildren(cv, lines, tags); box.tabIndex = 0; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'مجسم. اسحب أو استخدم الأسهم للتدوير');
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.1, 200), sun = new T.DirectionalLight(0xffffff, 2.6), c = new T.Vector3(...m.c), v = new T.Vector3(), q = new T.Vector3();
  sun.position.set(5, 9, 9); scene.add(new T.HemisphereLight(0xffffff, 0x8899bb, 2.2), sun, m.g); m.g.updateMatrixWorld(true);
  let [yaw, pitch] = m.view, zoom = 1, turn = null, sway = !reduced(), t = 0, dirty = true, seen = true, names = [], R = m.R, on = '', side = true;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const tell = () => { const f = tags.contains(document.activeElement) && document.activeElement.dataset.i; names = m.labels(s); tags.innerHTML = names.map(([n, , k], i) => `<button type="button" data-i="${i}" class="${k ? 'num' : m === home && actOf(id, n) ? 'act' : ''}${(k ? s.k === k : on === n && (names.findIndex(a => a[0] === n) === i) === side) ? ' sel' : ''}">${units(n)}</button>`).join(''); if (f) tags.children[f]?.focus({ preventScroll: true }); const h = m.live ? m.head() : on, d = m.live ? '' : on && about(id, on); say.innerHTML = (h ? `<b class="rh">${units(h)}</b>` : '') + (d ? `${units(d)}${actOf(id, on) ? `<br>${units(m.say(s))}` : ''}` : units(m.say(s))); dirty = true; if (m === home) el.onState?.(s, on); };
  const set = first => { m.set(s); tell(); if (m.views && !first) turn = m.views(s); };
  const free = g => g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [o.material].flat().forEach(x => x.dispose()); } });
  const ctl = $('.rctl', el), own = make('<div class="rown"></div>');
  const controls = () => { own.replaceChildren(...m.ctl.flatMap(([k, label, opts]) => [make(`<p class="zlab">${label}</p>`), grid(label, opts, s[k], x => { s[k] = x; on = ''; if (m.pair && k !== 'in' && s.in) { s.in = ''; controls(); } if (k === 'k') s.tag = ''; if (k === 'in') sway = false; set(k !== 'in'); })])); };
  // رسم الدرس فوق المجسم يحركه معه
  const find = n => { const get = () => m.labels(homeS).find(l => l[0].startsWith(n))?.[0]; let r = n && get(); if (n && !r && 'in' in homeS) { homeS.in = '1'; m.set(homeS); r = get(); } return r || ''; };
  el.sync = (st, name) => {
    const diff = Object.keys(st).some(k => homeS[k] !== st[k]); if (!diff && (name === undefined || (name ? on.startsWith(name) : !on))) return;
    const eye = homeS.in; Object.assign(homeS, st); if (m !== home) return; m.set(homeS); on = find(name); controls(); set(homeS.in === eye);
  };
  const show = k => {
    if (m !== home) free(m.g); scene.remove(m.g); if (k) { m = apart(items.find(x => x.id === k)); s = { ...m.init }; } else { m = home; s = homeS; } on = '';
    scene.add(m.g); [yaw, pitch] = m.view; zoom = 1; turn = null; sway = false; controls(); set(!k); c.set(...m.c); R = m.R; if (m.views) [yaw, pitch] = turn = m.views(s); m.g.updateMatrixWorld(true);
  };
  ctl.append(say); if (kit.length) ctl.append(make('<p class="zlab">فكّك قطعة وشاهد ما في داخلها</p>'), grid('فكّك قطعة', [['', 'المشهد كله'], ...kit.map(x => [x.id, x.title])], '', show));
  controls(); ctl.append(own, make('<p class="hint">المس أي قطعة لترى بياناتها أو لتشغّلها. اسحب للتدوير، وقرّب بإصبعين. الأبعاد تقريبية للتوضيح.</p>'));
  // لمس الرقم أو الاسم أو القطعة نفسها يعرض بياناتها، ويشغّل ما يُشغَّل منها
  const near = () => { const r = say.getBoundingClientRect(); if (r.bottom > innerHeight || r.top > innerHeight) scrollBy({ top: r.bottom - innerHeight + 12, behavior: reduced() ? 'auto' : 'smooth' }); };
  const choose = k => { s.k = s.k === k ? '' : k; s.tag = s.k && '1'; turn = null; controls(); set(true); near(); };
  const touch = (n, left) => { if (m.hit?.(n)) { on = ''; sway = false; return tell(); } side = names.filter(a => a[0] === n).length < 2 || left; const did = act(id, n, m, s, left); on = !did && on === n ? '' : n; sway = false; if (did) { controls(); set(true); } else tell(); near(); };
  tags.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const [n, , k] = names[b.dataset.i], r = b.getBoundingClientRect(), x = r.left + r.width / 2, w = box.getBoundingClientRect(); if (k) choose(k); else touch(n, names.filter(a => a[0] === n).length > 1 ? x < w.left + w.width / 2 : e.clientX < x); });
  const ray = new T.Raycaster(), seenBy = o => { if (o.material.opacity < 0.3) return false; for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const tap = e => {
    const w = box.getBoundingClientRect(), x = e.clientX - w.left, y = e.clientY - w.top; ray.setFromCamera(new T.Vector2(x / w.width * 2 - 1, 1 - y / w.height * 2), cam);
    let o = ray.intersectObject(m.g, true).find(h => h.object.isMesh && seenBy(h.object))?.object; if (!o) return; let tag = '', mid = 0;
    for (; o; o = o.parent) { if (m.live && o.userData.k) return choose(o.userData.k); if (o.userData.tag) { tag = o.userData.tag; mid = o.getWorldPosition(new T.Vector3()).project(cam).x; break; } }
    if (tag) return touch(tag, tag === 'طرف سلم' ? mid < 0 : (x / w.width * 2 - 1) < mid);
    let best = id.startsWith('w-') ? 40 : 100; for (const b of tags.children) { const r = b.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (d < best) { best = d; tag = names[b.dataset.i][0]; } }
    if (tag && !m.live) touch(tag, false);
  };
  const ptr = new Map(); let gap = 0, from = null, press = null;
  box.addEventListener('pointerdown', e => { from = e.target === cv ? null : [e.clientX, e.clientY]; press = e.target === cv && !ptr.size ? [e.clientX, e.clientY, e.timeStamp] : null; ptr.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; if (!from) box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; if (from) { if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 6) return; from = null; box.setPointerCapture(e.pointerId); } sway = false; turn = null; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom = clamp(zoom * gap / d, 0.35, 1.6); gap = d; } else { yaw -= dx * 0.008; pitch = clamp(pitch + dy * 0.008, -0.6, 1.4); } dirty = true; });
  for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, e => { ptr.delete(e.pointerId); gap = 0; if (n === 'pointerup' && press && e.timeStamp - press[2] < 500 && Math.hypot(e.clientX - press[0], e.clientY - press[1]) < 8) tap(e); press = null; });
  box.addEventListener('keydown', e => { const d = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (!d) return; e.preventDefault(); sway = false; turn = null; yaw += d[0]; pitch = clamp(pitch + d[1], -0.6, 1.4); dirty = true; });
  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; };
  const ro = new ResizeObserver(size), io = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }); ro.observe(box); io.observe(box);
  let last = performance.now();
  const frame = now => {
    if (!el.isConnected) { ro.disconnect(); io.disconnect(); free(home.g); if (m !== home) free(m.g); gl.dispose(); gl.forceContextLoss(); return; }
    requestAnimationFrame(frame); const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; if (!seen) return; t += dt;
    if (m.tick(reduced() ? (dirty ? 1 : 0) : dt)) dirty ||= !reduced();
    if (m.again) { m.again = false; set(true); } if (m.re) { m.re = false; tell(); }
    if (R !== m.R || c.distanceTo(v.set(...m.c)) > 0) { const f = reduced() ? 1 : Math.min(1, dt * 6); R += (m.R - R) * f; c.lerp(v, f); if (Math.abs(m.R - R) < 0.003 && c.distanceTo(v) < 0.003) { R = m.R; c.copy(v); } dirty = true; }
    if (turn) { const f = reduced() ? 1 : Math.min(1, dt * 5); yaw += (turn[0] - yaw) * f; pitch += (turn[1] - pitch) * f; if (Math.abs(turn[0] - yaw) < 0.004) turn = null; dirty = true; }
    if (sway) dirty = true; if (!dirty) return; dirty = false;
    const y = yaw + (sway ? Math.sin(t * 0.7) * 0.16 : 0), d = R / Math.sin(17 * Math.PI / 180) * 0.86 * zoom * Math.max(1, 1.3 / cam.aspect);
    cam.position.set(c.x + d * Math.sin(y) * Math.cos(pitch), c.y + d * Math.sin(pitch), c.z + d * Math.cos(y) * Math.cos(pitch)); cam.lookAt(c); gl.render(scene, cam);
    const w = box.clientWidth, h = box.clientHeight; const at = names.map(([, p], i) => { q.copy(v.set(...(typeof p === 'function' ? p() : p))).project(cam); const o = tags.children[i], hw = o.offsetWidth / 2 + 4; return [clamp((q.x + 1) / 2 * w, hw, w - hw), clamp((1 - q.y) / 2 * h, 14, h - 14), o, hw, o.className.startsWith('num')]; });
    // الأرقام تصطف على الجانبين ويصل خط رفيع كل رقم بقطعته، فلا تغطي المجسم
    const nums = at.filter(a => a[4]); let path = '', dots = '';
    if (nums.length) {
      const by = [...nums].sort((a, b) => a[0] - b[0]), half = Math.ceil(nums.length / 2);
      if (!nums[0][2].dataset.s) by.forEach((a, k) => { a[2].dataset.s = k < half ? 'l' : 'r'; });
      // عند التدوير لا ينتقل رقم إلى الجانب الآخر إلا إذا ابتعدت قطعته عنه بوضوح، فلا تتقافز الأرقام
      for (let r = 0; r < 3; r++) { const l = by.filter(a => a[2].dataset.s === 'l').at(-1), rr = by.find(a => a[2].dataset.s === 'r'); if (l && rr && l[0] - rr[0] > 46) { l[2].dataset.s = 'r'; rr[2].dataset.s = 'l'; } }
      for (const sd of ['l', 'r']) {
        const col = nums.filter(a => a[2].dataset.s === sd).sort((a, b) => a[1] - b[1]), g = Math.min(30, (h - 30) / Math.max(1, col.length - 1)), x = sd === 'l' ? 17 : w - 17; let y = 15; const ys = col.map(a => (y = Math.max(y, a[1]), y += g, y - g));
        for (let k = ys.length - 1, top = h - 15; k >= 0; k--, top -= g) ys[k] = Math.min(ys[k], top);
        col.forEach((a, k) => { const [px, py] = a, me = a[2].className.includes('sel'); path += `<path${me ? ' class="me"' : ''} d="M${x + (sd === 'l' ? 12 : -12)} ${ys[k].toFixed(1)}L${px.toFixed(1)} ${py.toFixed(1)}"/>`; dots += `<circle${me ? ' class="me"' : ''} cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${me ? 4 : 2.5}"/>`; a[0] = x; a[1] = ys[k]; });
      }
    }
    lines.innerHTML = path + dots;
    for (const [x, y2, o] of at) o.style.transform = `translate(${x}px,${y2}px) translate(-50%,-50%)`;
  };
  if (el.name) { on = find(el.name); controls(); }
  set(true); size(); requestAnimationFrame(frame);
}
