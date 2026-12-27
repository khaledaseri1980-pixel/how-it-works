// مختبر بناء الدوائر. المصدر الوحيد للحقيقة قائمة parts؛ كل تعديل يعيد بناء العرض ويحافظ على حالة العناصر (شحنة، سرعة…).
import { $, $$, esc, fmt, make } from '../ui.js';
import { loadCircuits } from '../content.js';
import { store } from '../store.js';
import { SYMBOLS } from '../engine/symbols.js';
import { DEFAULTS, expand } from '../engine/solver.js';
import { CircuitView, NAMES } from '../engine/view.js';
import { scope } from '../engine/scope.js';
import { handoff } from '../engine/grow.js';
import { pageHead } from '../pages/parts.js';

const U = 40, COLS = 15, ROWS = 10, BOX = [-30, -50, COLS * U + 60, ROWS * U + 90];
const PALETTE = [['مصادر', ['battery', 'ac']], ['أحمال', ['resistor', 'lamp', 'led', 'motor', 'buzzer', 'heater']], ['تخزين وتقويم', ['capacitor', 'inductor', 'diode']], ['تحكم', ['switch', 'button', 'coil', 'contact']], ['حماية وقياس', ['fuse', 'breaker', 'overload', 'ammeter', 'voltmeter']]];
const PREFIX = { battery: 'V', ac: 'V', resistor: 'R', lamp: 'H', led: 'D', diode: 'D', motor: 'M', capacitor: 'C', inductor: 'L', switch: 'S', button: 'S', coil: 'K', contact: 'X', fuse: 'F', breaker: 'Q', ammeter: 'P', voltmeter: 'P', buzzer: 'B', heater: 'E', overload: 'F', wire: 'w' };
// [المفتاح، الاسم، الوحدة، أدنى، أعلى، معامل العرض]
const FIELDS = {
  battery: [['v', 'الجهد', 'V', 0, 48, 1]], ac: [['v', 'الجهد الفعّال', 'V', 0, 48, 1], ['f', 'التردد', 'Hz', 1, 400, 1]], resistor: [['r', 'المقاومة', 'Ω', 0.1, 1e7, 1]],
  lamp: [['v', 'الجهد الاسمي', 'V', 1, 48, 1], ['pw', 'القدرة الاسمية', 'W', 0.1, 100, 1]], capacitor: [['c', 'السعة', 'µF', 0.1, 1e5, 1e-6]], inductor: [['l', 'الحث', 'mH', 0.1, 1e5, 1e-3]],
  buzzer: [['r', 'المقاومة', 'Ω', 10, 1e4, 1]], heater: [['v', 'الجهد الاسمي', 'V', 1, 48, 1], ['pw', 'القدرة الاسمية', 'W', 1, 200, 1]],
  coil: [['r', 'مقاومة الملف', 'Ω', 10, 1e5, 1], ['v', 'الجهد الاسمي', 'V', 3, 48, 1], ['delay', 'تأخير التشغيل', 's', 0, 60, 1]], fuse: [['in', 'التيار الاسمي', 'A', 0.05, 32, 1]], breaker: [['in', 'التيار الاسمي', 'A', 0.05, 32, 1]],
};
const thumb = t => `<svg viewBox="-34 -26 68 52" class="circuit" aria-hidden="true"><g class="sym"><path d="M-34 0H${-SYMBOLS[t].h}M${SYMBOLS[t].h} 0H34"/>${SYMBOLS[t].draw({}, false, 0)}</g></svg>`;

export default async function () {
  const lib = await loadCircuits();
  const el = make(`<div class="builder">${pageHead({ path: [['#lab', 'المختبر']], title: 'محاكاة الدوائر' })}
    <section><div class="wrap bgrid"><div class="palette" role="toolbar" aria-label="المكونات">
      <div class="modes"><button type="button" data-t="select">تحديد وتشغيل</button><button type="button" data-t="wire">سلك</button></div>
      ${PALETTE.map(([g, ts]) => `<div><h3>${g}</h3><div class="chips">${ts.map(t => `<button type="button" data-t="${t}" title="${NAMES[t]}">${thumb(t)}<span>${NAMES[t]}</span></button>`).join('')}</div></div>`).join('')}</div>
    <div class="work"><div class="bar2"><button class="btn quiet" type="button" data-a="undo">تراجع</button><button class="btn quiet" type="button" data-a="redo">إعادة</button><button class="btn quiet" type="button" data-a="clear">مسح الكل</button><button class="btn quiet zoom" type="button" aria-pressed="false">تكبير اللوحة</button>
      <label>افتح مثالًا<select><option value="">اختر دائرة</option>${Object.entries(lib).map(([k, c]) => `<option value="${k}">${esc(c.title)}</option>`).join('')}</select></label></div>
      <p class="tip" role="status"></p><div class="sheet canvas"></div><div class="scopebox"></div></div>
    <aside class="props"><div class="p1"></div></aside></div></section></div>`);
  const canvas = $('.canvas', el), tip = $('.tip', el), props = $('.p1', el), sbox = $('.scopebox', el);
  $('.zoom', el).addEventListener('click', e => { const on = canvas.classList.toggle('big'); e.target.setAttribute('aria-pressed', on); e.target.textContent = on ? 'اللوحة كاملة' : 'تكبير اللوحة'; });
  let parts = [], view, tool = 'select', sel = null, past = [], future = [], sc = null, box = BOX;

  const plain = () => parts.map(({ s, els, g, sym, val, glow, m, rms, sig, shown, u, i, L, a, ...p }) => ({ ...p, p: [...p.p] }));
  const sync = () => { if (view) for (const p of parts) { const q = view.c.part(p.id); if (q) for (const k of ['on', 'trip']) if (k in q) p[k] = q[k]; } };
  const save = () => { sync(); store.saveLab(plain()); };
  const snap = () => { sync(); past.push(JSON.stringify(plain())); if (past.length > 60) past.shift(); future = []; };
  const say = (t, warn) => { tip.textContent = t; tip.classList.toggle('warn', !!warn); };
  const HELP = { select: 'اضغط عنصرًا لتحديده أو تشغيله، واسحبه لنقله مع أسلاكه.', wire: 'اسحب من نقطة إلى أخرى لرسم سلك. الأسلاك تتصل عند الأطراف، وتقاطعها وحده ليس توصيلًا.' };

  function rebuild(keep = true) {
    const old = keep && view ? new Map(view.c.parts.map(p => [p.id, p.s])) : new Map();
    const xs = parts.flatMap(p => [p.p[0], p.p[2]]), ys = parts.flatMap(p => [p.p[1], p.p[3]]);
    const mx = Math.max(COLS, ...xs), my = Math.max(ROWS, ...ys); box = [BOX[0], BOX[1], mx * U + 60, my * U + 90];
    const ac = parts.some(p => p.t === 'ac');
    const def = { title: 'دائرتك', parts: plain(), wires: [], dt: ac ? 5e-5 : 1 / 600, speed: ac ? 0.012 : 1, iref: 0.15 };
    view = new CircuitView(def, { box, onSelect: p => { if (tool === 'select') pick(p.id); } });
    for (const p of view.c.parts) { const s = old.get(p.id); if (s) { p.s = s; s.pressed = false; } }
    view.el.classList.add('lab');
    // نقاط الشبكة لتوضيح أماكن التوصيل
    const dots = document.createElementNS('http://www.w3.org/2000/svg', 'path'); dots.setAttribute('class', 'pts');
    let d = ''; for (let x = 0; x <= mx; x++) for (let y = 0; y <= my; y++) d += `M${x * U} ${y * U}h0`; dots.setAttribute('d', d); view.el.prepend(dots);
    const over = document.createElementNS('http://www.w3.org/2000/svg', 'path'); over.setAttribute('class', 'ghost'); view.el.append(over); view.ghost = over;
    canvas.replaceChildren(view.el);
    canvas.classList.toggle('placing', tool !== 'select');
    let k = 0;
    view.onFrame = () => { sc?.draw(); if (k++ % 8) return; live(); };
    if (sel && !parts.some(p => p.id === sel)) sel = null;
    mark(); panel();
  }
  const commit = () => { rebuild(); save(); buttons(); };
  const buttons = () => { $('[data-a=undo]', el).disabled = !past.length; $('[data-a=redo]', el).disabled = !future.length; $('[data-a=clear]', el).disabled = !parts.length; };
  const wirePath = p => `M${p.p[0] * U} ${p.p[1] * U}L${p.p[2] * U} ${p.p[3] * U}`;
  function mark() {
    const p = parts.find(q => q.id === sel);
    for (const q of view.c.parts) q.g?.classList.toggle('sel', q.id === sel);
    view.ghost.setAttribute('d', p?.t === 'wire' ? wirePath(p) : ''); view.ghost.classList.toggle('selw', p?.t === 'wire');
  }
  function pick(id) { if (id === sel) return; sel = id; mark(); panel(); }
  function setTool(t) { tool = t; $$('[data-t]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); canvas.classList.toggle('placing', t !== 'select'); say(HELP[t] || `اضغط على الشبكة لوضع ${NAMES[t]}، أو اسحب لتحديد الاتجاه.`); }

  const newId = t => { let n = 1; while (parts.some(p => p.id === PREFIX[t] + n)) n++; return PREFIX[t] + n; };
  const same = (a, b) => (a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3]) || (a[0] === b[2] && a[1] === b[3] && a[2] === b[0] && a[3] === b[1]);
  const free = (pos, except) => !parts.some(p => p.id !== except && same(p.p, pos) && p.t !== 'wire');
  const inside = p => p[0] >= 0 && p[2] >= 0 && p[1] >= 0 && p[3] >= 0 && Math.max(p[0], p[2]) * U <= box[2] - 60 && Math.max(p[1], p[3]) * U <= box[3] - 90;
  function add(t, pos) {
    if (!inside(pos)) return say('لا مساحة هنا. اختر نقطة أبعد عن الحافة.', true);
    if (!free(pos)) return say('يوجد عنصر في هذا المكان. اختر مكانًا آخر.', true);
    snap();
    const p = { ...DEFAULTS[t], id: newId(t), t, p: pos };
    if (t === 'contact') p.coil = parts.find(q => q.t === 'coil')?.id || 'K1';
    parts.push(p); sel = p.id; commit(); return p;
  }
  function addWire(a, b) {
    const legs = a[0] !== b[0] && a[1] !== b[1] ? [[a[0], a[1], b[0], a[1]], [b[0], a[1], b[0], b[1]]] : [[...a, ...b]];
    snap(); for (const l of legs) if (!parts.some(p => p.t === 'wire' && same(p.p, l))) parts.push({ id: newId('wire'), t: 'wire', p: l });
    sel = null; commit();
  }
  /** ينقل العنصر، وتتبعه أطراف الأسلاك المتصلة به وحده. */
  function place(id, pos) {
    const p = parts.find(q => q.id === id);
    if (!inside(pos) || (p.t !== 'wire' && !free(pos, id))) return say('لا يمكن نقله إلى هنا.', true);
    snap();
    const shared = (x, y) => parts.some(q => q.id !== id && q.t !== 'wire' && ((q.p[0] === x && q.p[1] === y) || (q.p[2] === x && q.p[3] === y)));
    if (p.t !== 'wire') for (const k of [0, 2]) {
      const [x, y] = [p.p[k], p.p[k + 1]]; if (shared(x, y)) continue;
      for (const w of parts) if (w.t === 'wire') for (const j of [0, 2]) if (!w.mv?.[j] && w.p[j] === x && w.p[j + 1] === y) { w.p[j] = pos[k]; w.p[j + 1] = pos[k + 1]; (w.mv ||= {})[j] = 1; }
    }
    for (const w of parts) delete w.mv;
    parts = parts.filter(w => w.t !== 'wire' || w.p[0] !== w.p[2] || w.p[1] !== w.p[3]);
    p.p = pos; commit();
  }
  function remove() { if (!sel) return; snap(); parts = parts.filter(p => p.id !== sel); sel = null; commit(); canvas.focus?.(); }
  function rotate() {
    const p = parts.find(q => q.id === sel); if (!p) return; const [x, y, a, b] = p.p, dx = a - x, dy = b - y;
    for (const [nx, ny] of [[-dy, dx], [dy, -dx]]) if (inside([x, y, x + nx, y + ny])) return place(p.id, [x, y, x + nx, y + ny]);
  }

  // المؤشر
  const grid = e => { const m = view.el.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [q.x / U, q.y / U]; };
  const round = ([x, y]) => [Math.round(x), Math.round(y)];
  const axis = (a, [x, y], min) => { const dx = x - a[0], dy = y - a[1]; return Math.abs(dx) >= Math.abs(dy) ? [a[0] + (dx < 0 ? -1 : 1) * Math.max(min, Math.abs(Math.round(dx))), a[1]] : [a[0], a[1] + (dy < 0 ? -1 : 1) * Math.max(min, Math.abs(Math.round(dy)))]; };
  let drag = null;
  canvas.addEventListener('pointerdown', e => {
    if (e.button) return; const q = grid(e);
    if (tool === 'select') {
      const g = e.target.closest?.('.part');
      if (g) { drag = { id: g.dataset.id, from: q }; return; }
      let best = null, bd = 0.3;
      for (const p of parts) if (p.t === 'wire') { const D = dist(q, p.p); if (D < bd) { bd = D; best = p; } }
      sel = best?.id || null; mark(); panel(); return;
    }
    e.preventDefault(); drag = { at: round(q), end: null }; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return; const q = grid(e);
    if (drag.id) {
      const dx = Math.round(q[0] - drag.from[0]), dy = Math.round(q[1] - drag.from[1]);
      if (!drag.on && Math.hypot(q[0] - drag.from[0], q[1] - drag.from[1]) < 0.45) return;
      drag.on = true; drag.d = [dx, dy]; const p = parts.find(x => x.id === drag.id);
      view.ghost.classList.remove('selw'); view.ghost.setAttribute('d', wirePath({ p: [p.p[0] + dx, p.p[1] + dy, p.p[2] + dx, p.p[3] + dy] })); return;
    }
    const a = drag.at, moved = Math.hypot(q[0] - a[0], q[1] - a[1]) > 0.6;
    drag.end = !moved ? null : tool === 'wire' ? round(q) : axis(a, q, 2);
    const b = drag.end; view.ghost.classList.remove('selw');
    view.ghost.setAttribute('d', !b ? '' : `M${a[0] * U} ${a[1] * U}${tool === 'wire' ? `H${b[0] * U}V${b[1] * U}` : `L${b[0] * U} ${b[1] * U}`}`);
  });
  const up = e => {
    const d = drag; drag = null; if (!d || e.type === 'pointercancel') { if (d) mark(); return; }
    if (d.id) { if (d.on) { const p = parts.find(x => x.id === d.id), [dx, dy] = d.d; dx || dy ? place(d.id, [p.p[0] + dx, p.p[1] + dy, p.p[2] + dx, p.p[3] + dy]) : mark(); mark(); } else requestAnimationFrame(save); return; }
    if (tool === 'wire') { if (d.end && (d.end[0] !== d.at[0] || d.end[1] !== d.at[1])) addWire(d.at, d.end); return; }
    if (add(tool, [...d.at, ...(d.end || [d.at[0] + 2, d.at[1]])])) setTool('select');
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  el.addEventListener('keydown', e => {
    if (/INPUT|SELECT/.test(e.target.tagName)) return;
    const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], z = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && z === 'z') { e.preventDefault(); act[e.shiftKey ? 'redo' : 'undo'](); }
    else if (e.key === 'Escape') setTool('select');
    else if (sel && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); remove(); }
    else if (sel && mv) { e.preventDefault(); const p = parts.find(q => q.id === sel).p, id = sel; place(id, [p[0] + mv[0], p[1] + mv[1], p[2] + mv[0], p[3] + mv[1]]); $(`.part[data-id="${id}"]`, canvas)?.focus(); }
    else if (sel && z === 'r') rotate();
  });

  // الأوامر
  const restore = (from, to) => { if (!from.length) return; sync(); to.push(JSON.stringify(plain())); parts = JSON.parse(from.pop()); rebuild(); store.saveLab(plain()); buttons(); };
  const act = { undo: () => restore(past, future), redo: () => restore(future, past), clear: () => { snap(); parts = []; sel = null; commit(); say('اللوحة فارغة. ابدأ بوضع بطارية.'); } };
  $('.bar2', el).addEventListener('click', e => act[e.target.dataset?.a]?.());
  const strip = def => { let n = 0; return expand(def).map(({ s, ...p }) => p.t === 'wire' ? { id: 'w' + ++n, t: 'wire', p: p.p } : p); };
  $('.bar2 select', el).addEventListener('change', e => { if (!e.target.value) return; const c = lib[e.target.value]; snap(); parts = strip(c); sel = null; rebuild(false); save(); buttons(); setTool('select'); say(c.desc); e.target.value = ''; });
  $('.palette', el).addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t;
    if (e.detail === 0 && SYMBOLS[t]) { // من لوحة المفاتيح: ضع العنصر في أول مكان خالٍ ثم حرّكه بالأسهم
      for (let y = 1; y < ROWS; y += 2) for (let x = 1; x < COLS - 2; x += 3) if (!parts.some(p => Math.abs((p.p[0] + p.p[2]) / 2 - x - 1) < 2 && Math.abs((p.p[1] + p.p[3]) / 2 - y) < 1)) { const p = add(t, [x, y, x + 2, y]); setTool('select'); if (p) $(`.part[data-id="${p.id}"]`, canvas).focus(); return; }
    }
    setTool(t);
  });

  // لوحة الخصائص
  function panel() {
    const p = parts.find(q => q.id === sel); sc = null; sbox.replaceChildren(); view.onStep = null;
    if (!p) { props.innerHTML = parts.length ? '<h2>الخصائص</h2><p class="hint">حدّد عنصرًا لتغيير قيمته وقراءة جهده وتياره.</p>' : '<h2>ابدأ هنا</h2><ol class="how"><li>اختر بطارية واضغط على الشبكة.</li><li>أضف مفتاحًا ولمبة.</li><li>صِل الأطراف بأداة السلك حتى تغلق المسار.</li></ol>'; return; }
    if (p.t === 'wire') { props.innerHTML = '<h2>سلك</h2><div class="row"><button class="btn quiet" type="button" data-x="del">حذف</button></div>'; }
    else {
      props.innerHTML = `<h2>${NAMES[p.t]} <span dir="ltr">${esc(p.id)}</span></h2><div class="fields">${(FIELDS[p.t] || []).map(([k, n, u, lo, hi, m]) => `<label>${n}<span class="inp"><input type="number" id="f-${k}" data-f="${k}" step="any" min="${lo}" max="${hi}" value="${+(p[k] / m).toPrecision(6)}" dir="ltr"><i dir="ltr">${u}</i></span></label>`).join('')}
        ${p.t === 'button' || p.t === 'contact' ? `<label>النوع<select data-f="nc"><option value="">مفتوح طبيعيًا NO</option><option value="1"${p.nc ? ' selected' : ''}>مغلق طبيعيًا NC</option></select></label>` : ''}
        ${p.t === 'contact' ? `<label>يحرّكه الملف<select data-f="coil">${[...new Set([p.coil, ...parts.filter(q => q.t === 'coil').map(q => q.id)])].map(c => `<option${c === p.coil ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>` : ''}</div>
        <dl class="meas" dir="ltr"><div><dt>V</dt><dd></dd></div><div><dt>I</dt><dd></dd></div><div><dt>P</dt><dd></dd></div></dl><p class="state"></p>
        <div class="row"><button class="btn quiet" type="button" data-x="rot">تدوير</button><button class="btn quiet" type="button" data-x="del">حذف</button></div>`;
      const q = p.t === 'motor' || p.t === 'ammeter' ? 'i' : 'u', ac = view.c.f;
      sc = scope({ win: ac ? 0.05 : 5, traces: [{ part: p.id, q, label: `${q === 'i' ? 'تيار' : 'جهد'} ${p.id}`, unit: q === 'i' ? 'A' : 'V' }] }, view.c); view.onStep = sc.push; sbox.replaceChildren(sc.el);
    }
    live();
  }
  props.addEventListener('click', e => { const x = e.target.dataset?.x; if (x === 'del') remove(); if (x === 'rot') rotate(); });
  props.addEventListener('change', e => {
    const k = e.target.dataset?.f, p = parts.find(q => q.id === sel); if (!k || !p) return;
    const f = FIELDS[p.t]?.find(x => x[0] === k); let v = e.target.value;
    if (f) { v = parseFloat(v); if (!isFinite(v)) { e.target.value = +(p[k] / f[5]).toPrecision(6); return; } const c = Math.min(f[4], Math.max(f[3], v)); if (c !== v) say(`المدى المسموح من ${f[3]} إلى ${f[4]} ${f[2]}.`, true); v = c * f[5]; } else if (k === 'nc') v = !!v;
    snap(); p[k] = v; commit();
  });
  let warned = '';
  function live() {
    const c = view.c, p = sel && c.part(sel);
    if (p && p.t !== 'wire' && $('.meas', props)) {
      const m = p.rms || { v: p.u, i: p.i, p: p.u * p.i }, dd = $$('.meas dd', props);
      dd[0].textContent = fmt(m.v, 'V'); dd[1].textContent = fmt(m.i, 'A'); dd[2].textContent = fmt(Math.abs(m.p), 'W');
      $('.state', props).textContent = p.s.burnt ? 'تلف بسبب تيار زائد. اضغطه في اللوحة لاستبداله.' : p.s.blown ? 'انصهر الفيوز. اضغطه في اللوحة لاستبداله.' : p.t === 'motor' ? `السرعة ${Math.round((p.s.w || 0) * 30 / Math.PI)} rpm` : p.t === 'coil' ? (p.s.on ? 'ملتقط' : 'غير ملتقط') : c.f ? 'قيم فعّالة (RMS)' : '';
    }
    const w = c.shorted() ? 'short' : c.parts.some(q => q.s.burnt || q.s.blown) ? 'dead' : '';
    if (w !== warned) { warned = w; if (w === 'short') say('قصر: التيار لا يحدّه إلا المقاومة الداخلية للمصدر. افصل المسار المباشر بين طرفيه.', true); else if (w === 'dead') say('عنصر تالف أو فيوز منصهر. حدّد العنصر الأحمر لمعرفة السبب.', true); else say(HELP[tool] || ''); }
  }

  const saved = store.lab();
  parts = Array.isArray(saved) && saved.length && saved.every(p => Object.hasOwn(DEFAULTS, p.t) && Array.isArray(p.p) && p.p.every(Number.isFinite)) ? saved : strip(lib.ohm);
  // دائرة قادمة من «ابدأ من هنا»: «تراجع» يعيد ما كان على اللوحة قبلها
  if (handoff.parts) { past.push(JSON.stringify(parts)); parts = handoff.parts; delete handoff.parts; store.saveLab(parts); if (innerWidth < 700) $('.zoom', el).click(); }
  rebuild(false); setTool('select'); buttons();
  return { el, title: 'محاكاة الدوائر' };
}
function dist([x, y], [a, b, c, d]) { const l = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)); return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); }
