// يرسم الدائرة SVG، ويحرّك نقاط التيار بالقيم التي حسبها المحرّك، ويمرّر ضغطات المستخدم.
import { Circuit } from './solver.js';
import { SYMBOLS } from './symbols.js';
import { scope } from './scope.js';
import { $, $$, esc, fmt, loop, make, reduced, rich, slider } from '../ui.js';

const U = 40, PAD = 46;
const ACTIVE = { switch: 'تبديل', button: 'ضغط مستمر', overload: 'فصل أو إعادة ضبط', fuse: 'استبدال', breaker: 'تبديل' };
export const NAMES = {
  battery: 'مصدر جهد مستمر', ac: 'مصدر جهد متردد', resistor: 'مقاومة', lamp: 'لمبة', capacitor: 'مكثف', inductor: 'ملف',
  diode: 'دايود', led: 'دايود ضوئي LED', switch: 'مفتاح', nmos: 'ترانزستور MOSFET', button: 'ضاغط', contact: 'تماس ريليه', overload: 'تماس حماية حرارية',
  coil: 'ملف ريليه', fuse: 'فيوز', breaker: 'قاطع', motor: 'محرك تيار مستمر', buzzer: 'جرس', heater: 'سخان', ammeter: 'أميتر', voltmeter: 'فولتميتر',
};
export const ROLE = {
  battery: 'يوفّر فرق الجهد الذي يدفع التيار في الدائرة.', ac: 'جهد يعكس قطبيته دوريًا.', resistor: 'تحدّ من التيار وتحوّل القدرة إلى حرارة.',
  lamp: 'حمل يحوّل القدرة إلى ضوء وحرارة. في النموذج مقاومتها ثابتة.', capacitor: 'يخزّن الشحنة ويقاوم تغيّر الجهد.', inductor: 'يخزّن الطاقة في مجال مغناطيسي ويقاوم تغيّر التيار.',
  diode: 'يمرّر التيار من الأنود إلى الكاثود فقط.', led: 'دايود يضيء عند مرور التيار الأمامي.', switch: 'يصل المسار أو يقطعه ويثبت على وضعه.',
  nmos: 'جهد البوابة يفتح قناة بين المصرف والمصدر، فيتحكم في تيار الحمل دون أن يسحب تيارًا.',
  button: 'يغيّر حالته ما دام مضغوطًا، ثم يعود بنابض.', contact: 'يحرّكه ملف الريليه الذي يحمل الاسم نفسه.', overload: 'يفتح عندما ترصد الحماية زيادة حمل المحرك.',
  coil: 'عند تغذيته يجذب القلب فتتغير حالة كل تماساته.', fuse: 'ينصهر إذا زاد التيار عن قيمته، وكلما زاد التيار أسرع أكثر.', breaker: 'يفصل عند زيادة التيار ويمكن إعادة وصله.',
  buzzer: 'يحوّل التيار إلى صوت. النموذج هنا يحسب تياره فقط.', heater: 'مقاومة تحوّل القدرة إلى حرارة.',
  motor: 'يحوّل القدرة الكهربائية إلى دوران ويولّد جهدًا عكسيًا.', ammeter: 'يوصل على التوالي، ومقاومته شبه صفرية.', voltmeter: 'يوصل على التوازي، ومقاومته عالية جدًا.',
};
const VALUE = {
  battery: p => fmt(p.v, 'V'), ac: p => fmt(p.v, 'V~'), resistor: p => fmt(p.r, 'Ω'), capacitor: p => fmt(p.c, 'F'), inductor: p => fmt(p.l, 'H'),
  fuse: p => fmt(p.in, 'A'), breaker: p => fmt(p.in, 'A'), ammeter: p => fmt(p.rms ? p.rms.i : p.i, 'A'), voltmeter: p => fmt(p.rms ? p.rms.v : p.u, 'V'),
  coil: p => p.delay ? fmt(p.delay, 's') : '',
};

export class CircuitView {
  constructor(def, { onSelect, external, box } = {}) {
    this.def = def;
    this.c = new Circuit(def);
    this.onSelect = onSelect;
    const xs = this.c.parts.flatMap(p => [p.p[0], p.p[2]]), ys = this.c.parts.flatMap(p => [p.p[1], p.p[3]]);
    // external: من أنشأ الدائرة يستدعي frame بنفسه. box: مساحة رسم ثابتة للمختبر.
    const x = box ? box[0] : Math.min(...xs) * U - PAD, y = box ? box[1] : Math.min(...ys) * U - PAD;
    const w = box ? box[2] : Math.max(...xs) * U + PAD + 34 - x, h = box ? box[3] : Math.max(...ys) * U + PAD - y;
    this.el = make(`<svg class="circuit" viewBox="${x} ${y} ${w} ${h}" role="group" aria-label="${esc(def.title)}" style="--ar:${w / h};--w:${w}px"></svg>`);
    this.still = reduced();
    this.draw();
    this.bind();
    this.c.run(Math.min(0.05, this.c.dt * 40));
    this.paint(0);
    if (!external) loop(this.el, dt => this.frame(dt));
  }

  draw() {
    const deg = {};
    let wires = '', flows = '', parts = '';
    for (const p of this.c.parts) {
      if (p.t === 'wire') {
        for (const e of p.els) {
          for (const q of [e.from, e.to]) deg[q] = (deg[q] || 0) + 1;
          wires += `<path d="M${e.from[0] * U} ${e.from[1] * U}L${e.to[0] * U} ${e.to[1] * U}"/>`;
          flows += `<path data-e="${this.c.els.indexOf(e)}" d="M${e.from[0] * U} ${e.from[1] * U}L${e.to[0] * U} ${e.to[1] * U}"/>`;
        }
        continue;
      }
      const [x1, y1, x2, y2] = p.p.map(n => n * U);
      deg[[p.p[0], p.p[1]]] = (deg[[p.p[0], p.p[1]]] || 0) + 1; deg[[p.p[2], p.p[3]]] = (deg[[p.p[2], p.p[3]]] || 0) + 1;
      const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      p.L = L; p.a = a;
      const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, vert = Math.abs(a) > 60, diag = Math.abs(a) > 20 && Math.abs(a) < 70;
      const act = ACTIVE[p.t];
      // الأفقي: الاسم فوق والقيمة تحت. الرأسي: كلاهما يمين الرمز.
      const dx = { coil: 25, motor: 25, lamp: 34, button: 34, overload: 28 }[p.t] || 20;
      const lab = vert ? `<text x="${cx + dx}" y="${cy - 2}">${esc(p.id)}</text><text class="val" x="${cx + dx}" y="${cy + 14}"></text>`
        : diag ? `<text x="${cx + (cx < 160 ? -14 : 14)}" y="${cy + (a > 0 === cx > 160 ? -10 : 20)}" text-anchor="middle">${esc(p.id)}</text><text class="val"></text>`
        : `<text x="${cx}" y="${cy - (act === ACTIVE.button ? 32 : 23)}" text-anchor="middle">${esc(p.id)}</text><text class="val" x="${cx}" y="${cy + 30}" text-anchor="middle"></text>`;
      parts += `<g class="part t-${p.t}${act ? ' act' : ''}" data-id="${esc(p.id)}" tabindex="0" role="button" aria-label="${esc(`${NAMES[p.t]} ${p.id}${act ? '، ' + act : ''}`)}">
        <rect class="hit" x="${-L / 2 + 4}" y="-20" width="${L - 8}" height="40" rx="8" transform="translate(${cx} ${cy}) rotate(${a})"/>
        <g transform="translate(${cx} ${cy}) rotate(${a})"><path class="lead"/><g class="sym"></g></g>${lab}</g>`;
      flows += `<path data-e="${this.c.els.indexOf(p.els[0])}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
    }
    const dots = Object.entries(deg).filter(([, n]) => n > 2).map(([k]) => { const [x, y] = k.split(','); return `<circle cx="${x * U}" cy="${y * U}" r="4"/>`; }).join('');
    this.el.innerHTML = `<g class="wires">${wires}</g><g class="dots">${dots}</g><g class="flows">${flows}</g>${parts}`;
    this.flows = $$('.flows path', this.el).map(el => ({ el, e: this.c.els[el.dataset.e], off: 0 }));
    for (const g of $$('.part', this.el)) {
      const p = this.c.part(g.dataset.id);
      p.g = g; p.sym = $('.sym', g); p.val = $('.val', g);
      const h = SYMBOLS[p.t].h;
      $('.lead', g).setAttribute('d', `M${-p.L / 2} 0H${-h}M${h} 0H${p.L / 2}`);
    }
  }

  bind() {
    const part = e => { const g = e.target.closest?.('.part'); return g && this.c.part(g.dataset.id); };
    let held = null;
    const release = () => { if (held) { held.s.pressed = false; held = null; } };
    const down = p => { this.select(p); if (p.t === 'button') { p.s.pressed = true; held = p; } };
    const click = p => {
      if (p.t === 'switch') p.on = !p.on;
      else if (p.t === 'overload') p.trip = !p.trip;
      else if (p.t === 'fuse') { p.s.blown = false; p.s.heat = 0; }
      else if (p.t === 'breaker') { p.on = !p.on; p.s.heat = 0; }
      else if (p.t === 'lamp' || p.t === 'led') p.s.burnt = false;
    };
    this.el.addEventListener('pointerdown', e => { const p = part(e); if (p) down(p); });
    this.el.addEventListener('click', e => { const p = part(e); if (p) click(p); });
    for (const t of ['pointerup', 'pointercancel']) this.el.addEventListener(t, release);
    this.el.addEventListener('pointerleave', release);
    this.el.addEventListener('keydown', e => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      const p = part(e); if (!p) return;
      e.preventDefault(); if (e.repeat) return;
      down(p); click(p);
    });
    this.el.addEventListener('keyup', release);
    this.el.addEventListener('focusout', release);
    this.el.addEventListener('contextmenu', e => { if (held) e.preventDefault(); });
  }

  select(p) {
    this.selected = p;
    for (const q of this.c.parts) q.g?.classList.toggle('sel', q === p);
    this.onSelect?.(p);
  }

  frame(dt) {
    const n = Math.min(400, Math.max(1, Math.round(dt * this.c.speed / this.c.dt)));
    for (let i = 0; i < n; i++) { this.c.step(); this.onStep?.(this.c); }
    this.paint(dt);
    this.onFrame?.(this.c);
  }

  paint(dt) {
    const ref = this.def.iref || 0.1;
    for (const f of this.flows) {
      const r = Math.abs(f.e.i) / ref, on = r > 0.004;
      if (f.on !== on) { f.el.classList.toggle('on', on); f.on = on; }
      if (on && !this.still) {
        f.off = (f.off - Math.sign(f.e.i) * Math.min(150, 45 * r) * dt) % 20;
        f.el.style.strokeDashoffset = f.off.toFixed(1);
      }
    }
    for (const p of this.c.parts) {
      if (!p.sym) continue;
      const on = this.c.closed(p), sig = `${on}${p.s.blown}${p.delay || ''}`;
      if (p.sig !== sig) { p.sig = sig; p.sym.innerHTML = SYMBOLS[p.t].draw(p, on, p.a); p.glow = $('.glow', p.sym); p.g.classList.toggle('dead', !!(p.s.blown || p.s.burnt)); }
      if (p.t === 'coil') p.g.classList.toggle('live', !!p.s.pull);
      const v = VALUE[p.t]?.(p) || '';
      if (p.shown !== v) p.val.textContent = p.shown = v;
      if (p.glow) p.glow.style.opacity = Math.min(1, p.t === 'led' ? Math.max(0, p.i) / 0.02 : (p.rms ? p.rms.p : p.u * p.i) / p.pw) ** 0.7 * 0.85;
    }
  }
}

/** لوحة كاملة: الدائرة + منزلقات + قراءة العنصر المحدد + راسم إشارة عند الحاجة. */
export function circuitPanel(def) {
  const el = make(`<div class="cpanel"><div class="sheet"></div><div class="cside"><h3>${esc(def.title)}</h3>${def.desc ? `<p>${rich(def.desc)}</p>` : ''}
    <div class="ctrls"></div><div class="readout" aria-live="off"></div><p class="short" role="status" hidden>قصر في الدائرة: التيار لا يحدّه إلا المقاومة الداخلية للمصدر.</p>
    <button class="btn quiet reset" type="button">إعادة ضبط الدائرة</button></div></div>`);
  const sheet = $('.sheet', el), ro = $('.readout', el), short = $('.short', el);
  let view;
  const show = p => {
    ro.innerHTML = `<b>${esc(p.id)} <span>${NAMES[p.t]}</span></b><p>${ROLE[p.t]}</p><dl dir="ltr"><div><dt>V</dt><dd></dd></div><div><dt>I</dt><dd></dd></div><div><dt>P</dt><dd></dd></div></dl>${view.c.f ? '<small>قيم فعّالة (RMS) وقدرة متوسطة</small>' : ''}`;
    update();
  };
  const update = () => {
    const p = view?.selected; if (!p) return;
    const m = p.rms || { v: Math.abs(p.u), i: Math.abs(p.i), p: Math.abs(p.u * p.i) };
    const [a, b, c] = $$('dd', ro);
    a.textContent = fmt(m.v, 'V'); b.textContent = fmt(m.i, 'A'); c.textContent = fmt(Math.abs(m.p), 'W');
  };
  const start = () => {
    view = new CircuitView(def, { onSelect: show });
    let k = 0;
    view.onFrame = c => { if (k++ % 6) return; update(); const s = c.shorted(); if (short.hidden === s) short.hidden = !s; };
    if (def.scope) { const sc = scope(def.scope, view.c); view.onStep = sc.push; const old = view.onFrame; view.onFrame = c => { old(c); sc.draw(); }; sheet.replaceChildren(view.el, sc.el); }
    else
    sheet.replaceChildren(view.el);
    if (def.speed) sheet.append(make(`<span class="tag">الزمن مبطّأ ${Math.round(1 / def.speed)} مرة</span>`));
    $('.ctrls', el).replaceChildren(...(def.controls || []).map(k => slider({ ...k, value: view.c.part(k.part)[k.key] }, v => { view.c.part(k.part)[k.key] = v; })));
    ro.innerHTML = '<p>اضغط أي عنصر في الدائرة لترى وظيفته وجهده وتياره.</p>';
  };
  $('.reset', el).addEventListener('click', start);
  start();
  return el;
}
