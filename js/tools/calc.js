// الحاسبة: قانون يُحل لأي متغير فيه، ووحدة مع وحدة، ومحوّل الوحدات.
import { $, $$, choice, eq, esc, make, rich } from '../ui.js';
import { pageHead } from '../pages/parts.js';
import { html, parse } from '../lab/expr.js';
import { n } from '../lab/examples.js';
import { FORMULAS, Q, U, best, defaults, factor, impossible, solve } from '../lab/formulas.js';
import { OPS, UNITS, combine, others } from '../lab/units.js';
import { converter, number } from './convert.js';
import { awg, pressure } from './gauges.js';
import { cardButton } from '../card.js';

export const num = x => {
  const a = Math.abs(x); if (!isFinite(x)) return '—'; if (a && a < 1e-3) return n(x);
  if (a < 1e7) return String(+x.toPrecision(5));
  const e = Math.floor(Math.log10(a)); return `${+(x / 10 ** e).toPrecision(4)}×10${[...String(e)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}`;
};
export const symbol = s => eq(s).replace('class="eq"', 'class="sy"');
const groups = [...new Set(Object.values(Q).map(q => q[2]))], keep = { q: 'V' };
/** كل طرق حساب كمية: معادلة ومتغير فيها. */
const ways = q => FORMULAS.flatMap(f => Object.entries(f.vars).filter(([k, x]) => x.q === q && f.eq[k]).map(([k]) => [f, k]));
const formula = (f, k) => `<span class="eq" dir="ltr">${symbol(f.vars[k].sym)} = ${html(parse(f.eq[k]), i => symbol(f.vars[i].sym))}</span>`;

function lawTab(start) {
  const el = make(`<div class="calc2"><div class="cq"><label>ماذا تريد أن تحسب؟<select>${groups.map(g => `<optgroup label="${g}">${Object.entries(Q).filter(([, q]) => q[2] === g).map(([k, q]) => `<option value="${k}">${esc(q[0])}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <p class="hint">من أي معطيات؟</p><div class="cways" role="group" aria-label="المعادلات"></div></div><div class="cbox"></div></div>`);
  const sel = $('select', el), list = $('.cways', el), box = $('.cbox', el);
  const open = (f, k) => {
    const v = defaults(f), unit = Object.fromEntries(Object.entries(f.vars).map(([i, x]) => [i, x.unit])), text = Object.fromEntries(Object.entries(f.vars).map(([i, x]) => [i, x.def === undefined ? '' : num(x.def)]));
    const draw = () => {
      const keys = Object.keys(f.vars).filter(i => i !== k), opts = i => U[f.vars[i].type].map(u => `<option${u[0] === unit[i] ? ' selected' : ''}>${esc(u[0])}</option>`).join('');
      box.innerHTML = `<h2>${esc(f.name)}</h2>${k ? formula(f, k) : ''}<form>${keys.map(i => { const x = f.vars[i]; return `<div class="cin"><label for="c-${i}">${esc(x.name)} ${symbol(x.sym)}${x.opt ? ' <small>اختياري</small>' : ''}</label><div><input id="c-${i}" data-k="${i}" type="text" inputmode="decimal" dir="ltr" autocomplete="off" value="${text[i]}">${U[x.type].length > 1 ? `<select data-u="${i}" aria-label="وحدة ${esc(x.name)}">${opts(i)}</select>` : `<span class="un">${esc(x.unit)}</span>`}${k && f.eq[i] ? `<button type="button" class="swap" data-s="${i}" aria-label="احسب ${esc(x.name)} بدل إدخاله">احسبه</button>` : ''}</div></div>`; }).join('')}</form>
        <div class="cres" aria-live="polite"></div>${f.note ? `<p class="hint">${rich(f.note)}</p>` : ''}${f.laws.length ? `<p class="lk"><a href="#library-laws-${f.laws[0]}">شرح القانون</a></p>` : ''}`;
      $('form', box).addEventListener('submit', e => e.preventDefault());
      $('form', box).addEventListener('input', read);
      $$('.swap', box).forEach(b => b.addEventListener('click', () => { const i = b.dataset.s, r = v[k]; if (isFinite(r)) { const u = best(f.vars[k].type, r); unit[k] = u[0]; text[k] = num(r / u[1]); } k = i; draw(); }));
      read();
    };
    const read = () => {
      let bad = '';
      $$('input', box).forEach(i => { const c = i.dataset.k; text[c] = i.value; const s = $(`[data-u="${c}"]`, box); if (s) unit[c] = s.value; const x = number(i.value); if (!i.value.trim() && f.vars[c].opt) v[c] = undefined; else if (!isFinite(x)) bad ||= f.vars[c].name; else v[c] = x * factor(f.vars[c].type, unit[c]); });
      const out = $('.cres', box);
      if (bad) { out.innerHTML = `<p>اكتب رقمًا في «${esc(bad)}».</p>`; if (k) v[k] = NaN; return; }
      const no = Object.keys(f.vars).filter(i => i !== k).map(i => impossible(f.vars[i], v[i])).find(Boolean);
      if (no) { out.innerHTML = `<p class="bad"><b>قيمة مستحيلة.</b> ${esc(no)}</p>`; if (k) v[k] = NaN; return; }
      if (f.test) { const [ok, t] = f.test(v); out.innerHTML = `<p class="${ok ? 'good' : 'bad'}"><b>${ok ? 'مناسب' : 'غير مناسب'}</b> ${esc(t)}</p>`; return; }
      const r = v[k] = solve(f, k, { ...v, [k]: undefined }), x = f.vars[k];
      if (!isFinite(r) || (r <= 0 && !['I', 'V', 'temp', 'x', 'dB'].includes(x.q))) { v[k] = NaN; out.innerHTML = '<p>لا نتيجة ممكنة بهذه القيم. راجعها: قد يكون الجزء أكبر من الكل، أو قيمة صفرًا.</p>'; return; }
      const why = impossible(x, r);
      if (why) { v[k] = NaN; out.innerHTML = `<p class="bad"><b>لا يمكن بهذه القيم.</b> ${esc(why)} راجع المدخلات.</p>`; return; }
      const u = best(x.type, r), alt = U[x.type].filter(a => a !== u && a[1] !== u[1] && r / a[1] >= 0.1 && r / a[1] < 1e5).slice(-3);
      const conv = Object.keys(f.vars).filter(i => i !== k && v[i] !== undefined && factor(f.vars[i].type, unit[i]) !== 1);
      const baseOf = t => U[t].find(a => a[1] === 1)[0], show = i => num(v[i]);
      out.innerHTML = `<p class="big"><span>${esc(x.name)}</span> <b dir="ltr">${num(r / u[1])} ${esc(u[0])}</b></p>${alt.length ? `<p class="alt">أو ${alt.map(a => `<bdi dir="ltr">${num(r / a[1])} ${esc(a[0])}</bdi>`).join('، ')}</p>` : ''}
        <details class="cwork" open><summary>طريقة الحساب</summary>${conv.length ? `<p dir="ltr">${conv.map(i => `${symbol(f.vars[i].sym)} = ${num(v[i] / factor(f.vars[i].type, unit[i]))} ${esc(unit[i])} = ${num(v[i])} ${esc(baseOf(f.vars[i].type) === 'من 1' ? '' : baseOf(f.vars[i].type))}`).join('<br>')}</p>` : ''}<span class="eq" dir="ltr">${symbol(x.sym)} = ${html(parse(f.eq[k]), show, v, '×')}</span><span class="eq" dir="ltr">= ${num(r)} ${esc(baseOf(x.type) === 'من 1' ? '' : baseOf(x.type))}</span></details>`;
      out.append(cardButton(() => ({ title: f.name, big: [[x.name, `${num(r / u[1])} ${u[0]}`]], rows: Object.keys(f.vars).filter(i => i !== k && v[i] !== undefined).map(i => [f.vars[i].name, `${num(v[i] / factor(f.vars[i].type, unit[i]))} ${unit[i]}`]) })));
    };
    draw();
  };
  const pick = (f, k) => { $$('button', list).forEach(b => b.setAttribute('aria-pressed', b.f === f && b.k === k)); open(f, k); };
  const fill = (q, want) => {
    keep.q = q; sel.value = q; const w = ways(q); if (q === 'I') w.push([FORMULAS.find(f => f.test), null]);
    list.replaceChildren(...w.map(([f, k]) => { const b = make(`<button type="button">${k ? formula(f, k) : ''}<small>${esc(f.name)}</small></button>`); b.f = f; b.k = k; b.addEventListener('click', () => { pick(f, k); if (innerWidth < 1000) box.scrollIntoView({ block: 'start', behavior: 'smooth' }); }); return b; }));
    const s = want || w[0]; pick(...s); requestAnimationFrame(() => { const b = $('[aria-pressed=true]', list); if (b) list.scrollTop = b.offsetTop - list.offsetTop - 8; });
  };
  sel.addEventListener('change', () => fill(sel.value));
  const f = /^\d+$/.test(start || '') && FORMULAS.find(x => x.laws.includes(+start));
  if (f) { const k = Object.keys(f.eq)[0] || null; fill(k ? f.vars[k].q || 'V' : 'I', [f, k]); } else fill(Object.hasOwn(Q, start ?? '') ? start : keep.q);
  return el;
}

function unitTab() {
  const cats = [...new Set(UNITS.map(u => u.cat))], opts = s => cats.map(c => `<optgroup label="${c}">${UNITS.map((u, i) => u.cat === c ? `<option value="${i}"${u.sym === s ? ' selected' : ''}>${u.sym ? `${esc(u.sym)} ${esc(u.name)}` : esc(u.name)}</option>` : '').join('')}</optgroup>`).join('');
  const side = (k, v, s, t) => `<div class="cin"><label for="u-${k}">${t}</label><div><input id="u-${k}" type="text" inputmode="decimal" dir="ltr" value="${v}"><select id="s-${k}" aria-label="وحدة ${t}">${opts(s)}</select></div></div>`;
  const el = make(`<div class="uu"><form>${side('a', 230, 'V', 'الأول')}<div class="opx"></div>${side('b', 10, 'A', 'الثاني')}</form><div class="cres" aria-live="polite"></div>
    <p class="hint">جرّب:</p><div class="row ex"></div></div>`), g = id => $('#' + id, el);
  let op = '×', last = null;
  const run = () => {
    const a = number(g('u-a').value), b = number(g('u-b').value), A = UNITS[g('s-a').value], B = UNITS[g('s-b').value], out = $('.cres', el); last = null;
    if (!isFinite(a) || !isFinite(b)) { out.innerHTML = '<p>اكتب رقمًا في الخانتين.</p>'; return; }
    const r = combine(a, A, op, b, B);
    if (r.error) { out.innerHTML = `<p class="bad">${r.zero ? 'لا تُقسم على صفر.' : `لا يُجمع ${esc(A.name)} مع ${esc(B.name)} ولا يُطرحان، لأنهما كميتان مختلفتان. اضربهما أو اقسمهما.`}</p>`; return; }
    last = r;
    const alt = others(r.d).filter(u => u.k !== 1 && Math.abs(r.value / u.k) >= 0.01 && Math.abs(r.value / u.k) < 1e5).slice(0, 4), base = x => combine(1, x, '×', 1, UNITS[UNITS.length - 1]);
    const step = [[a, A], [b, B]].filter(([, x]) => x.k !== 1).map(([v, x]) => `${num(v)} ${esc(x.sym)} = ${num(v * x.k)} ${esc(base(x).sym)}`);
    out.innerHTML = `<p class="big"><span>${esc(r.what || 'الناتج')}</span> <b dir="ltr">${num(r.value)} ${esc(r.sym)}</b></p>${alt.length ? `<p class="alt">أو ${alt.map(u => `<bdi dir="ltr">${num(r.value / u.k)} ${esc(u.sym)}</bdi>`).join('، ')}</p>` : ''}
      <p>${op === '×' || op === '÷' ? `${esc(base(A).unit)} ${op} ${esc(base(B).unit)} = <b>${esc(r.unit || r.sym)}</b>${r.unit ? '' : '. ليس لهذا الناتج اسم خاص.'}` : 'جُمعا بعد توحيد الوحدة.'.replace('جُمعا', op === '+' ? 'جُمعا' : 'طُرحا')}</p>${step.length ? `<p class="hint">بعد التحويل: ${step.map(s => `<bdi dir="ltr">${s}</bdi>`).join('، ')}</p>` : ''}${others(r.d).length ? '<button type="button" class="btn quiet nx">أكمل الحساب بالناتج</button>' : ''}`;
    out.append(cardButton(() => ({ title: r.what || 'حساب بالوحدات', big: [['الناتج', `${num(r.value)} ${r.sym}`]], rows: [['الأول', `${num(a)} ${A.sym}`], ['العملية', op], ['الثاني', `${num(b)} ${B.sym}`]] })));
    $('.nx', out)?.addEventListener('click', () => { g('u-a').value = +last.value.toPrecision(6); g('s-a').value = UNITS.indexOf(others(last.d).find(u => u.k === 1)); run(); g('u-b').focus(); g('u-b').select(); });
  };
  const ch = choice('العملية', OPS.map(o => [o, o]), op, v => { op = v; run(); }); $('.opx', el).append(ch);
  const ex = [[12, 'V', '÷', 2, 'A'], [2, 'kW', '×', 3, 'h'], [5, 'Ah', '×', 12, 'V'], [10, 'kΩ', '×', 100, 'µF'], [1500, 'W', '÷', 230, 'V'], [800, 'lm', '÷', 9, 'W']];
  $('.ex', el).append(...ex.map(([a, A, o, b, B]) => { const x = make(`<button type="button" class="btn quiet" dir="ltr">${a} ${A} ${o} ${b} ${B}</button>`); x.addEventListener('click', () => { g('u-a').value = a; g('u-b').value = b; g('s-a').value = UNITS.findIndex(u => u.sym === A); g('s-b').value = UNITS.findIndex(u => u.sym === B); op = o; ch.set(o); run(); }); return x; }));
  $('form', el).addEventListener('input', run); $('form', el).addEventListener('submit', e => e.preventDefault()); run();
  return el;
}

const TABS = [['', 'احسب بقانون'], ['units', 'وحدة مع وحدة'], ['convert', 'حوّل وحدة'], ['awg', 'سلك AWG'], ['bar', 'ضغط bar وpsi']];
export default async function (arg = '') {
  const tab = TABS.some(t => t[0] === arg) ? arg : '';
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: 'الحاسبة', desc: 'اختر المجهول، أو اضرب وحدة في وحدة واقسمها عليها، وشاهد طريقة الحساب.' })}
    <section><div class="wrap"><nav class="tabs3" aria-label="نوع الحساب">${TABS.map(([k, t]) => `<a href="#calc${k && '-' + k}"${k === tab ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav><div class="host"></div></div></section></div>`);
  $('.host', el).append(tab === 'units' ? unitTab() : tab === 'convert' ? converter() : tab === 'awg' ? awg() : tab === 'bar' ? pressure() : lawTab(arg));
  return { el, title: 'الحاسبة' };
}
