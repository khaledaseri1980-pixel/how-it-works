// «ابدأ من هنا»: دائرة لمبة تكبر خطوة خطوة، ثم مراحل المواضيع مرتبة من الأبسط.
import { $, $$, esc, fmt, make, rich, slider } from '../ui.js';
import { loadStart, topicMeta } from '../content.js';
import { ADDONS, MAX, clean, grow, handoff } from '../engine/grow.js';
import { expand } from '../engine/solver.js';
import { CircuitView, NAMES, ROLE } from '../engine/view.js';
import { SYMBOLS } from '../engine/symbols.js';
import { scope } from '../engine/scope.js';
import { pageHead, stages } from './parts.js';

const NAME = Object.fromEntries(ADDONS);
/** الإضافات في مجموعات، من الأبسط إلى الأعقد. */
export const GROUPS = [['الأحمال والمصدر', ['ser', 'par', 'motor', 'fan', 'led', 'buz', 'heat', 'ac']], ['التحكم', ['sw', 'sw2', 'btn', 'stop', 'relay']], ['القياس والحماية', ['amp', 'volt', 'fuse', 'brk', 'short']], ['عناصر الدائرة', ['res', 'diode', 'cap', 'ind']]];
const at = (t, x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${SYMBOLS[t].draw({}, false, 0).replace(/<circle class="glow"[^>]*>/, '')}</g>`;
const one = t => `<path d="M-34 0H${-SYMBOLS[t].h}M${SYMBOLS[t].h} 0H34"/>${at(t, 0, 0)}`;
const twin = (t, h) => `<path d="M-34 0H-24V-13H${-h}M${h} -13H24V13H${h}M${-h} 13H-24V0M24 0H34"/>${at(t, 0, -13, 0.7)}${at(t, 0, 13, 0.7)}`;
const ICON = {
  ser: `<path d="M-34 0H-27M-5 0H5M27 0H34"/>${at('lamp', -16, 0, 0.73)}${at('lamp', 16, 0, 0.73)}`, par: twin('lamp', 10.5), sw2: twin('switch', 11.2),
  relay: `<path d="M-20 -26V-14M-20 14V26"/><path stroke-dasharray="3 3" d="M-10 0H20"/>${at('coil', -20, 0, 0.7)}<path d="M13 -26V-16M13 16V26"/><g transform="translate(13 0) rotate(90)">${SYMBOLS.contact.draw({}, false, 0)}</g>`,
  btn: one('button'), brk: one('breaker'), ind: one('inductor'), led: one('led'), buz: one('buzzer'), heat: one('heater'),
  stop: `<path d="M-34 0H${-SYMBOLS.button.h}M${SYMBOLS.button.h} 0H34"/><g>${SYMBOLS.button.draw({ nc: true }, false, 0)}</g>`, fan: twin('motor', SYMBOLS.motor.h),
  sw: one('switch'), motor: one('motor'), ac: one('ac'), amp: one('ammeter'), volt: one('voltmeter'), fuse: one('fuse'), short: one('button'), res: one('resistor'), diode: one('diode'), cap: one('capacitor'),
};

/** اللوحة الحية: الدائرة ومنزلقاتها وجدول «قبل والآن». set تغيّر الإضافات. */
export function lampBoard(first = []) {
  const el = make(`<div class="board"><div class="sheet lampbox"><div class="zscroll"></div><div class="zbar" role="group" aria-label="تكبير الدائرة وتصغيرها"><button type="button" data-z="1.25" aria-label="تكبير">+</button><button type="button" data-z="0.8" aria-label="تصغير">−</button><button type="button" data-z="0">ملاءمة</button></div></div><p class="short" role="status" hidden></p><div class="ctrls"></div><div class="readout"></div>
    <table class="ba"><caption class="vh">أثر آخر تغيير</caption><thead><tr><th scope="col">أثر آخر تغيير</th><th scope="col">قبل</th><th scope="col">الآن</th></tr></thead><tbody>
    ${[['i', 'تيار المصدر'], ['u', 'جهد الحمل الأول'], ['p', 'قدرته (السطوع)']].map(([k, n]) => `<tr data-k="${k}"><th scope="row">${n}</th><td></td><td></td></tr>`).join('')}</tbody></table></div>`);
  const sheet = $('.zscroll', el), note = $('.short', el), ro = $('.readout', el);
  let zoom = 0;
  const applyZoom = () => { const s = $('svg.circuit', sheet); if (!s) return; s.classList.toggle('zoomed', !!zoom); s.style.setProperty('--z', zoom || 1); };
  $$('.zbar button', el).forEach(b => b.addEventListener('click', () => {
    const k = +b.dataset.z, s = $('svg.circuit', sheet), w = parseFloat(s.style.getPropertyValue('--w'));
    // التكبير يبدأ من الحجم المعروض الآن
    zoom = k ? Math.min(3, Math.max(0.3, (zoom || s.getBoundingClientRect().width / w) * k)) : 0; applyZoom();
  }));
  let set = clean(first), n = {}, v = 12, r = 30, view, now = null, old = null, main;
  const val = p => p.rms || { v: Math.abs(p.u), i: Math.abs(p.i), p: Math.abs(p.u * p.i) };
  const cell = (k, n, t) => { const td = $$('td', $(`[data-k=${k}]`, el))[n]; if (td.textContent !== t) td.textContent = t; };
  const row = (m, n) => { cell('i', n, m ? fmt(m.i, 'A') : '—'); cell('u', n, m ? fmt(m.u, 'V') : '—'); cell('p', n, m ? fmt(Math.abs(m.p), 'W') : '—'); };
  const show = p => { ro.innerHTML = `<b>${esc(p.id)} <span>${NAMES[p.t]}</span></b><p>${ROLE[p.t]}</p><dl dir="ltr"><div><dt>V</dt><dd></dd></div><div><dt>I</dt><dd></dd></div><div><dt>P</dt><dd></dd></div></dl>`; };
  function build() {
    const def = grow(set, { v, r, n }); main = def.main;
    const keep = view?.selected?.id;
    view = new CircuitView(def, { onSelect: show });
    let sc = null, k = 0;
    if (def.scope) { sc = scope(def.scope, view.c); view.onStep = sc.push; }
    view.onFrame = c => {
      sc?.draw(); if (k++ % 6) return;
      const a = val(c.part('V1')), b = val(c.part(main)); now = { i: a.i, u: b.v, p: b.p }; row(now, 1);
      const p = view.selected; if (p && $('dl', ro)) { const m = val(p), d = $$('dd', ro); d[0].textContent = fmt(m.v, 'V'); d[1].textContent = fmt(m.i, 'A'); d[2].textContent = fmt(Math.abs(m.p), 'W'); }
      const f = c.part('F1'), t = f?.s.blown ? 'انصهر الفيوز F1 فحمى الدائرة. اضغط عليه لاستبداله.' : c.part('Q1')?.s.tripped ? 'فصل القاطع Q1 لأن التيار زاد. خفف الأحمال ثم اضغط عليه.' : c.shorted() ? 'قصر: التيار لا يحدّه إلا المقاومة الداخلية للمصدر.' : c.parts.some(p => p.s.burnt) ? 'احترقت لمبة من زيادة الجهد. اضغط عليها لاستبدالها.' : '';
      if (note.textContent !== t) { note.textContent = t; note.hidden = !t; }
    };
    sheet.replaceChildren(view.el); if (sc) sheet.append(sc.el); applyZoom();
    if (def.speed) sheet.append(make(`<span class="tag">الزمن مبطّأ ${Math.round(1 / def.speed)} مرة</span>`));
    $('.ctrls', el).replaceChildren(slider({ label: 'جهد المصدر', min: 0, max: 16, step: 0.5, unit: 'V', value: v }, x => { v = x; view.c.part('V1').v = x; }),
      ...(set.includes('res') ? [slider({ label: 'المقاومة R1', min: 1, max: 100, step: 1, unit: 'Ω', value: r }, x => { r = x; view.c.parts.filter(q => q.t === 'resistor' && q.r !== 1000).forEach(q => { q.r = x; }); })] : []));
    const p = keep && view.c.part(keep); if (p) view.select(p); else ro.innerHTML = '<p>اضغط أي عنصر لترى وظيفته وجهده وتياره. المفاتيح تُفتح وتُغلق بالضغط.</p>';
  }
  build(); row(null, 0);
  // الدائرة كما هي الآن بصيغة المحاكي: إحداثيات موجبة تبدأ من (1,1)
  const free = () => {
    const all = expand(grow(set, { v, r, n })), x0 = 1 - Math.min(...all.flatMap(q => [q.p[0], q.p[2]]));
    return all.map(({ s, ...q }) => ({ ...q, p: [q.p[0] + x0, q.p[1] + 1, q.p[2] + x0, q.p[3] + 1] }));
  };
  return { el, free, get set() { return set; }, count: k => n[k] || 1, setCount(k, q) { old = now; n[k] = Math.min(MAX[k], Math.max(1, q)); build(); row(old, 0); }, change(list, reset) { if (reset) n = {}; old = now; set = clean(list); build(); row(old, 0); } };
}

export default async function (n) {
  const { steps } = await loadStart(); let at = Math.min(steps.length, Math.max(1, +n || 1)) - 1;
  const el = make(`<div>${pageHead({ title: 'ابدأ من هنا', desc: 'كل الأجهزة في هذا الموقع مبنية من أفكار قليلة. نبدأ بمصدر ولمبة، ونضيف قطعة واحدة في كل مرة.' })}
    <section><div class="wrap lampy"><div class="live"></div><div class="tell">
      <label class="pickstep">الخطوة<select>${steps.map((s, i) => `<option value="${i}">${i + 1}. ${esc(s.t)}</option>`).join('')}</select></label>
      <div class="say2" aria-live="polite"></div><div class="nav"><button class="btn quiet prev" type="button">السابقة</button><button class="btn hot next" type="button"></button></div></div>
      <fieldset class="addons"><legend>أضف إلى الدائرة أو احذف منها</legend>${GROUPS.map(([g, ks]) => `<div role="group" aria-label="${g}"><h3>${g}</h3>${ks.map(k => `<span class="chip"><button type="button" data-a="${k}" aria-pressed="false"><svg viewBox="-36 -28 72 56" class="circuit" aria-hidden="true"><g class="sym">${ICON[k]}</g></svg><span>${NAME[k]}</span></button>${MAX[k] ? `<span class="qty" data-q="${k}" hidden><button type="button" data-d="-1" aria-label="أنقص ${NAME[k]}">−</button><output aria-label="العدد">1</output><button type="button" data-d="1" aria-label="زد ${NAME[k]}">+</button></span>` : ''}</span>`).join('')}</div>`).join('')}<p class="hint" role="status"></p><button class="btn hot free" type="button">عدّل بحرية: انقل واحذف وأضف أي عنصر</button></fieldset></div></section>
    <section class="tint"><div class="wrap"><h2>بعد اللمبة: ثماني مراحل</h2>${stages()}</div></section></div>`);
  const board = lampBoard(steps[at].set), chips = $$('.addons [data-a]', el), qtys = $$('.addons .qty', el), sel = $('select', el), hint = $('.addons .hint', el);
  $('.live', el).append(board.el);
  const paint = () => chips.forEach(b => { const k = b.dataset.a; b.setAttribute('aria-pressed', board.set.includes(k)); b.disabled = (k === 'sw2' && !board.set.includes('par')) || (k === 'ac' && board.set.includes('motor')); });
  const counts = () => qtys.forEach(q => { const k = q.dataset.q, c = board.count(k), [less, more] = $$('button', q); q.hidden = !board.set.includes(k); $('output', q).textContent = c; less.disabled = c <= 1; more.disabled = c >= MAX[k]; });
  const tell = () => {
    const s = steps[at], t = s.topic && topicMeta(s.topic); sel.value = at;
    $('.say2', el).innerHTML = `<h2>${esc(s.t)}</h2><h3>ماذا ترى؟</h3><p>${rich(s.see)}</p><h3>لماذا؟</h3><p>${rich(s.why)}</p><h3>جرّب</h3><p>${rich(s.try)}</p>${t ? `<p><a href="#topic-${t.id}">التفصيل في موضوع: ${esc(t.title)}</a></p>` : ''}`;
    $('.prev', el).disabled = !at; $('.next', el).textContent = at + 1 < steps.length ? 'التالية: ' + steps[at + 1].t : 'إلى المرحلة الأولى';
  };
  const go = i => { at = i; board.change(steps[i].set, true); tell(); paint(); counts(); hint.textContent = ''; try { history.replaceState(history.state, '', '#start-' + (i + 1)); } catch { /* إطار مقيّد */ } };
  const top = () => { const y = $('.tell', el).getBoundingClientRect().top; if (y < 0 || y > innerHeight * 0.9) $('.lampy', el).scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  sel.addEventListener('change', () => go(+sel.value));
  $('.prev', el).addEventListener('click', () => { go(at - 1); top(); });
  $('.next', el).addEventListener('click', () => { if (at + 1 < steps.length) { go(at + 1); top(); } else location.hash = '#topic-ohms-law'; });
  chips.forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.a, on = board.set.includes(k), name = NAME[k];
    board.change(on ? board.set.filter(x => x !== k) : [...board.set, k]); paint(); counts();
    hint.textContent = `${on ? 'حذفت' : 'أضفت'}: ${name}. قارن «قبل» و«الآن» في الجدول.`;
  }));
  qtys.forEach(q => $$('button', q).forEach(b => b.addEventListener('click', () => {
    const k = q.dataset.q; board.setCount(k, board.count(k) + +b.dataset.d); counts();
    hint.textContent = `${NAME[k]}: العدد ${board.count(k)}. قارن «قبل» و«الآن» في الجدول.`;
  })));
  $('.addons .free', el).addEventListener('click', () => { handoff.parts = board.free(); location.hash = '#lab-builder'; });
  tell(); paint(); counts();
  return { el, title: 'ابدأ من هنا' };
}
