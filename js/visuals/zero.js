// رسوم دروس «من الصفر»: دائرة واحدة (مصدر ومفتاح وحِمل) يتغير منها شيء واحد في كل درس.
import { $, $$, choice, esc, make, slider } from '../ui.js';
import { SYMBOLS } from '../engine/symbols.js';
import { lampHomeFigure } from './lamp-home.js';
import { outletFigure } from './outlet-home.js';

const LOOP = 'M50 72V40H300V84M300 156V200H50V168', SHORT = 'M50 72V40H220V200H50V168';
const sym = (t, x, y, r, on) => `<g class="zsym" transform="translate(${x} ${y}) rotate(${r})">${SYMBOLS[t].draw({}, on, 0).replace(/<circle class="glow"[^>]*>/, '')}</g>`;
const BATT = '<rect class="zbat" x="28" y="80" width="44" height="88" rx="5"/><rect class="zcap" x="40" y="72" width="20" height="8"/><path class="ztop" d="M28 85a5 5 0 0 1 5-5h34a5 5 0 0 1 5 5v21H28z"/><text x="50" y="99">+</text><text class="inv" style="fill:light-dark(#10233f,#fff)" x="50" y="158">−</text>';
const WALL = '<rect class="zbox" x="22" y="80" width="56" height="88" rx="8"/><path class="zhole" d="M46 94h8v18h-8zM32 128h14v7H32zM54 128h14v7H54z"/>';
const BULB = '<circle class="zglow" cx="300" cy="112" r="46"/><circle class="zbulb" cx="300" cy="112" r="27"/><path class="zfil" d="M290 136V114l5 -9l5 9l5 -9l5 9V136"/><path class="zcap" d="M288 137h24v19h-24z"/>';
const FAN = '<circle class="zbulb" cx="300" cy="120" r="35"/><g class="zfan"><path d="M300 120C286 104 292 90 300 90S314 104 300 120ZM300 120C321 116 330 128 326 135S307 138 300 120ZM300 120C293 140 278 141 274 135S279 116 300 120Z"/></g>';
const HEAT = '<path class="zbox" d="M276 86h48v68h-48z"/><path class="zcoil" d="M300 86v7h-14v11h28v11h-28v11h28v11h-14v17"/><path class="zwave" d="M262 80q-7 -9 0 -18t0 -18M338 80q-7 -9 0 -18t0 -18"/>';
const lever = (on, name) => `<path class="zgap" d="M152 40H204"/><path class="zlev" d="M152 40L${on ? '204 40' : '196 12'}"/><circle class="zdot" cx="152" cy="40" r="5"/><circle class="zdot" cx="204" cy="40" r="5"/><text class="lab" x="178" y="66">${name}</text>`;

/** جزء يُلمس في الرسم: يعرض بياناته، أو يعمل. */
const hot = (k, sel, body, hit) => `<g class="ztap${sel === k ? ' sel' : ''}" data-t="${k}" role="button" tabindex="0" aria-label="${WHAT[k][0]}">${body}${hit}</g>`;
const area = (x, y, w, h) => `<rect class="zhit" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>`;
const WHAT = {
  src: ['المصدر', 'يدفع الكهرباء في الطريق. من دونه يبقى كل شيء ساكنًا.'], sw: ['المفتاح', 'يصل الطريق أو يقطعه.'], load: ['الحِمل', 'يأخذ الطاقة ويحولها إلى ضوء أو حركة أو حرارة.'],
  wire: ['السلك', 'نحاس يمرر الكهرباء، حوله بلاستيك يمنعها. يصل القطع بعضها ببعض.'], gap: ['الفجوة', 'مكان مقطوع. لا يكتمل الطريق إلا بمادة تمرر الكهرباء.'], short: ['مكان التلامس', 'هنا قد يلتقي السلكان قبل الحِمل، فيجد التيار طريقًا مختصرًا.'],
};
/** اسم الجزء وبياناته كما تظهر في حالة الرسم x. */
const what = (k, x) => k === 'src' && x.src === 'wall' ? ['المقبس', 'يدفع بقوة كبيرة: 230V.'] : k === 'src' && x.src === 'none' ? ['مكان المصدر', 'فارغ الآن، فلا شيء يدفع.'] : k === 'src' ? ['البطارية', 'المصدر: تدفع الكهرباء من طرفها + وتعود إلى طرفها −.']
  : k === 'load' ? ({ fan: ['المروحة', 'حِمل يحوّل الطاقة إلى حركة.'], heat: ['السخان', 'حِمل يحوّل الطاقة إلى حرارة.'] })[x.load] || ['اللمبة', 'حِمل يحوّل الطاقة إلى ضوء.'] : k === 'sw' && x.sw === 'القاطع' ? ['القاطع', 'يفصل وحده إذا زاد التيار كثيرًا، فيحمي السلك من الحريق.'] : WHAT[k];
/** حالة الدائرة → رسمها. i: سرعة التيار النسبية (0 تعني لا تيار). */
export function scene({ on = true, src = 'batt', load = 'bulb', i = 1, gap = '', sw = '', short = false, draw = false, sel = '', id = '' }) {
  const cut = gap === 'open', live = i > 0 && src !== 'none' && (short ? on : on && !cut && gap !== 'block');
  const S = draw ? sym('battery', 50, 120, 90) : (src === 'wall' ? WALL : src === 'batt' ? BATT : '<rect class="zgap" x="22" y="66" width="56" height="108"/><text class="lab" x="50" y="124">؟</text>'), D = draw ? sym('lamp', 300, 120, 90) : ({ bulb: BULB, fan: FAN, heat: HEAT })[load], body = hot('src', sel, S, area(18, 62, 64, 116)) + hot('load', sel, D, area(254, 66, 92, 98));
  const wire = draw ? 'M50 116V40H162M194 40H300V105M300 135V200H50V124' : LOOP;
  return `<svg class="zero${live ? ' on' : ''}${short ? ' shorted' : ''}" viewBox="0 0 360 220" role="img" aria-label="${live ? 'الدائرة كاملة والكهرباء تمر' : 'الكهرباء متوقفة'}" style="--t:${(0.9 / Math.max(0.2, i)).toFixed(2)}s;--k:${short || !live ? 0 : Math.min(1, i).toFixed(2)}">
    ${hot('wire', sel, `<path class="zw" d="${wire}"/>`, `<path class="zhit" d="${wire}"/>`)}${short ? '<path class="zw bad" d="M220 40V200"/>' : ''}
    ${gap ? hot('gap', sel, `<path class="zgap" d="M150 200H210"/>${gap === 'open' ? '' : `<rect class="${gap === 'block' ? 'zblk' : 'zmet'}" x="146" y="190" width="68" height="20" rx="4"/>`}`, area(136, 172, 88, 46)) : ''}${id === 'short' && !short ? hot('short', sel, '<path class="zgap" d="M220 50V190"/>', area(196, 74, 48, 118)) : id === 'short' ? hot('short', sel, '', area(196, 52, 48, 140)) : ''}
    ${live ? `<path class="zflow" d="${short ? SHORT : draw ? wire : LOOP}"/>` : ''}${draw ? hot('sw', sel, sym('switch', 178, 40, 0, on), area(140, 4, 78, 62)) : sw ? hot('sw', sel, lever(on, sw), area(138, 2, 82, 72)) : ''}${body}</svg>`;
}
const HOLES = { e: ['الأرضي (E)', 'لا تمر فيه الكهرباء عادة. يحميك إذا حدث عطل في الجهاز.', 'M166 48h28v44h-28z'], n: ['النيوترال (N)', 'ويسمى التعادل. تعود منه الكهرباء. لا تلمسه، فقد يكون فيه جهد عند العطل.', 'M100 138h48v22h-48z'], l: ['الطور (L)', 'تأتي منه الكهرباء، وفيه 230V. هذا أخطرها.', 'M212 138h48v22h-48z'] };

/** لكل درس: حالته الأولى، وأزراره، والجملة التي تصف ما يحدث. */
const DEMO = {
  power: { s: { on: false }, c: [['on', 'حرّك الحبيبات', [['', 'ساكنة'], ['1', 'تتحرك']]]], f: s => [{ on: !!s.on }, s.on ? 'النقط تمثل حركة الكهرباء في السلك. كلها تتحرك معًا، فتضيء اللمبة.' : 'الحبيبات موجودة لكنها ساكنة، فاللمبة مطفأة.'] },
  circuit: { s: { on: '' }, c: [['on', 'المفتاح', [['', 'أطفئ'], ['1', 'شغّل']]]], f: s => [{ on: !!s.on, sw: 'المفتاح' }, s.on ? 'المفتاح وصل الطريق فاكتمل: الكهرباء تخرج من + وتعود إلى −.' : 'المفتاح قطع الطريق: لا شيء يتحرك.'] },
  source: { s: { src: 'none' }, c: [['src', 'المصدر', [['none', 'بلا مصدر'], ['batt', 'بطارية'], ['wall', 'مقبس']]]], f: s => [{ src: s.src, i: s.src === 'batt' ? 0.5 : 1 }, { none: 'الطريق كامل، لكن لا شيء يدفع.', batt: 'البطارية تدفع دفعًا صغيرًا يناسب لمبة صغيرة.', wall: 'المقبس يدفع بقوة كبيرة: 230V. لمبته غير لمبة البطارية. في الواقع نرى القابس فقط، ولا نلمس السلك.' }[s.src]] },
  wire: { s: { m: 'copper' }, c: [['m', 'ضع في الفجوة', [['open', 'لا شيء'], ['copper', 'نحاس'], ['spoon', 'ملعقة معدن'], ['wood', 'خشب جاف'], ['plastic', 'بلاستيك']]]], f: s => { const ok = s.m === 'copper' || s.m === 'spoon'; return [{ gap: s.m === 'open' ? 'open' : ok ? 'metal' : 'block' }, s.m === 'open' ? 'الهواء عازل: لا تمر الكهرباء.' : ok ? 'معدن، إذن موصل: مرت الكهرباء.' : 'عازل: لم تمر الكهرباء.']; } },
  switch: { s: { on: '' }, c: [['on', 'المفتاح', [['', 'أطفئ'], ['1', 'شغّل']]]], f: s => [{ on: !!s.on, sw: 'المفتاح' }, s.on ? 'نزل الجسر فاكتمل الطريق.' : 'ارتفع الجسر فانقطع الطريق.'] },
  load: { s: { load: 'bulb' }, c: [['load', 'الحِمل', [['bulb', 'لمبة'], ['fan', 'مروحة'], ['heat', 'سخان']]]], f: s => [{ load: s.load }, { bulb: 'اللمبة تحوّل الطاقة إلى ضوء، وشيء من الحرارة.', fan: 'المروحة تحوّل الطاقة إلى حركة.', heat: 'السخان يحوّل الطاقة إلى حرارة.' }[s.load]] },
  three: { s: { v: 6, r: '6' }, sl: ['v', { label: 'الجهد (الدفع)', min: 0, max: 12, step: 1, unit: 'V' }], c: [['r', 'المقاومة (العائق)', [['12', 'كبيرة 12Ω'], ['6', 'متوسطة 6Ω'], ['3', 'صغيرة 3Ω']]]], f: s => { const a = s.v / s.r; return [{ i: a / 2 }, a ? `التيار = ${s.v} ÷ ${s.r} = ${+a.toFixed(2)} أمبير.` : 'لا دفع، فلا تيار.']; } },
  short: { s: { x: '' }, c: [['x', 'السلكان', [['', 'متباعدان'], ['1', 'متلامسان']]]], f: s => [{ sw: 'القاطع', short: !!s.x, on: !s.trip, i: s.x ? 5 : 1 }, s.trip ? 'فصل القاطع وحده فتوقف كل شيء. أبعد السلكين ليعود.' : s.x ? 'قصر! كل التيار اندفع من الطريق المختصر.' : 'كل شيء طبيعي: التيار يمر في اللمبة.'] },
  draw: { s: { d: '', on: '1' }, c: [['d', 'اعرض', [['', 'الصورة'], ['1', 'المخطط']]], ['on', 'المفتاح', [['1', 'شغّل'], ['', 'أطفئ']]]], f: s => [{ draw: !!s.d, on: !!s.on, sw: 'المفتاح' }, s.d ? 'الدائرة نفسها بالرموز: البطارية يسارًا، والمفتاح فوق، واللمبة يمينًا.' : 'بطارية ومفتاح ولمبة. اضغط «المخطط» لترى رموزها.'] },
};

function socket() {
  const el = make(`<div class="zfig"><div class="sheet"><svg class="zero" viewBox="0 0 360 220" role="group" aria-label="مقبس ثلاثي">
    <rect class="zbox" x="70" y="14" width="220" height="192" rx="14"/>${Object.entries(HOLES).map(([k, [n, , d]]) => `<path class="zhole" data-h="${k}" d="${d}"><title>${n}</title></path>`).join('')}
    <text class="lab" x="216" y="76">E</text><text class="lab" x="124" y="184">N</text><text class="lab" x="236" y="184">L</text></svg></div></div>`);
  let now; el.state = () => ({ sel: now }); el.apply = st => { if (st.sel && st.sel !== now) show(st.sel); };
  const say = make('<p class="zsay" role="status"></p>'), show = k => { $$('.zhole', el).forEach(h => h.classList.toggle('sel', h.dataset.h === k)); say.innerHTML = `<b>${HOLES[k][0]}:</b> ${HOLES[k][1]}`; pick.set(k); now = k; el.onState?.(); };
  const pick = choice('الفتحة', Object.entries(HOLES).map(([k, [n]]) => [k, n]), 'l', k => show(k));
  $('svg', el).addEventListener('click', e => { const h = e.target.closest('[data-h]'); if (h) show(h.dataset.h); });
  el.append(pick, say); show('l'); return el;
}
export function zeroFigure(id) {
  if (id === 'socket') return socket();
  if (id === 'lamp') return lampHomeFigure();
  if (id === 'outlet') return outletFigure();
  const d = DEMO[id], s = { ...d.s }, el = make('<div class="zfig"><div class="sheet"></div><p class="zlab ztip">المس أي جزء في الرسم</p></div>'), say = make('<p class="zsay" role="status"></p>'); let timer, sl; const cs = {};
  const paint = () => {
    const [x, t] = d.f(s), f = document.activeElement?.closest?.('.ztap')?.dataset.t; $('.sheet', el).innerHTML = scene({ ...x, sel: s.sel, id });
    if (f && !el.contains(document.activeElement)) $(`[data-t="${f}"]`, el)?.focus({ preventScroll: true });
    const w = s.sel && what(s.sel, x); say.innerHTML = w ? `<b>${w[0]}</b>: ${w[1]}<br>${esc(t)}` : esc(t); el.onState?.(s);
  };
  // لمس الجزء: يعرض بياناته، وإن كان هو موضوع الدرس انتقل إلى حالته التالية
  const next = k => { const o = d.c.find(c => c[0] === k)[2].map(c => c[0]); return o[(o.indexOf(s[k]) + 1) % o.length]; };
  const pick = k => {
    const c = { source: { src: 'src' }, wire: { gap: 'm' }, load: { load: 'load' }, three: { load: 'r' }, short: { short: 'x' }, power: { wire: 'on' } }[id]?.[k] || (k === 'sw' && 'on' in d.s ? 'on' : '');
    if (id === 'three' && k === 'src') { s.v = s.v >= 12 ? 0 : Math.min(12, s.v + 3); sl.set(s.v); s.sel = k; paint(); } else if (c) { hold = k; $(`[data-v="${next(c)}"]`, cs[c]).click(); hold = ''; } else { s.sel = s.sel === k ? '' : k; paint(); }
  }; let hold = '';
  $('.sheet', el).addEventListener('click', e => { const g = e.target.closest('.ztap'); if (g) pick(g.dataset.t); });
  $('.sheet', el).addEventListener('keydown', e => { const g = e.target.closest('.ztap'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g.dataset.t); } });
  if (d.sl) el.append(sl = slider({ ...d.sl[1], value: s.v }, v => { s.v = v; s.sel = ''; paint(); }));
  for (const [k, label, opts] of d.c) el.append(make(`<p class="zlab">${label}</p>`), cs[k] = choice(label, opts, s[k], v => {
    s[k] = v; s.sel = hold; clearTimeout(timer);
    if (id === 'short') { s.trip = false; if (v) timer = setTimeout(() => { s.trip = true; paint(); }, 1600); }
    paint();
  }));
  el.state = () => ({ ...s });
  el.apply = st => { for (const k in st) { if (k === 'sel') continue; if (String(s[k]) === String(st[k])) continue; if (cs[k]) $(`[data-v="${st[k]}"]`, cs[k]).click(); else { s[k] = +st[k]; sl.set(s[k]); paint(); } } if (st.sel && st.sel !== s.sel) { s.sel = st.sel; paint(); } };
  el.append(say); paint(); return el;
}
