import { $, esc, make } from '../ui.js';
import { KINDS, convert } from '../lab/examples.js';

/** رقم كتبه الزائر بأي أرقام: عربية أو إنجليزية، وبفاصلة أو نقطة. */
export const number = s => { const t = String(s).trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g, '.').replace('−', '-'); return /^-?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? +t : NaN; };

/** محوّل الوحدات: كمية، ومن، وإلى، وسطر يبين الحساب. */
export function converter() {
  const el = make(`<form class="filters"><label>الكمية<select data-k="q">${KINDS.map((k, i) => `<option value="${i}"${i === 1 ? ' selected' : ''}>${k[0]}</option>`).join('')}</select></label><label>القيمة<input id="cv" type="text" inputmode="decimal" dir="ltr"></label><label>من<select data-k="a"></select></label><label>إلى<select data-k="b"></select></label><output dir="ltr"></output></form>`);
  const [q, a, b] = ['q', 'a', 'b'].map(k => $(`[data-k=${k}]`, el)), inp = $('input', el), out = $('output', el), num = x => String(+x.toPrecision(7));
  const fill = () => { const [, u, x, f, t] = KINDS[q.value], o = d => u.map(([n], i) => `<option value="${i}"${n === d ? ' selected' : ''}>${esc(n)}</option>`).join(''); inp.value = x; a.innerHTML = o(f); b.innerHTML = o(t); };
  const run = () => {
    const v = number(inp.value), u = KINDS[q.value][1], A = u[a.value], B = u[b.value];
    if (!isFinite(v)) { out.textContent = 'اكتب رقمًا'; return; }
    const u0 = KINDS[q.value][1][a.value][0];
    if (u0 === '°C' && v < -273.15 || u0 === '°F' && v < -459.67 || u0 === 'K' && v < 0) { out.textContent = 'قيمة مستحيلة: أقل من الصفر المطلق.'; return; }
    const name = x => x[0] === 'بلا بادئة' ? '' : x[0], k = A[1] / B[1];
    const how = A[2] != null ? { '°C°F': `${v} × 1.8 + 32`, '°F°C': `(${v} − 32) ÷ 1.8`, '°CK': `${v} + 273.15`, 'K°C': `${v} − 273.15` }[A[0] + B[0]] : k >= 1 || Math.abs(1 / k - Math.round(1 / k)) > 1e-6 ? `${v} × ${num(k)}` : `${v} ÷ ${num(1 / k)}`;
    out.innerHTML = `<b>= ${esc(num(convert(v, A, B)))} <bdi>${esc(name(B))}</bdi></b>${how ? `<div class="calc" dir="rtl">الحساب: <bdi dir="ltr">${esc(how)}</bdi></div>` : ''}`;
  };
  fill(); q.addEventListener('input', fill);
  el.addEventListener('input', run); el.addEventListener('change', run); el.addEventListener('submit', e => e.preventDefault()); run();
  return el;
}
