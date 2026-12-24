// جدول ألوان المقاومات، ومعه قارئ: اختر الألوان فتظهر القيمة خطوة خطوة.
import { $, $$, choice, esc, fmt, make } from '../ui.js';

// الاسم، اللون، الرقم، أس الضارب، السماحية %
export const BANDS = [['أسود', '#1a1a1a', 0, 0], ['بني', '#7a4420', 1, 1, 1], ['أحمر', '#cf2a20', 2, 2, 2], ['برتقالي', '#f07c12', 3, 3, 0.05], ['أصفر', '#f2cf1d', 4, 4, 0.02], ['أخضر', '#2c9145', 5, 5, 0.5], ['أزرق', '#2460c4', 6, 6, 0.25], ['بنفسجي', '#8143a8', 7, 7, 0.1], ['رمادي', '#8b8f96', 8, 8, 0.01], ['أبيض', '#ffffff', 9, 9], ['ذهبي', '#c9a227', null, -1, 5], ['فضي', '#b9bec6', null, -2, 10]];
export const read = ids => { const d = ids.slice(0, -2).reduce((q, i) => q * 10 + BANDS[i][2], 0), m = BANDS[ids.at(-2)][3], tol = BANDS[ids.at(-1)][4]; return { digits: d, mult: 10 ** m, value: d * 10 ** m, tol }; };
const MULT = { '-2': '÷100', '-1': '÷10', 0: '×1', 1: '×10', 2: '×100', 3: '×1k', 4: '×10k', 5: '×100k', 6: '×1M', 7: '×10M', 8: '×100M', 9: '×1G' };
const sw = i => `<i class="sw" style="background:${BANDS[i][1]}"></i>`;
const ohm = x => x < 1 ? `${+x.toPrecision(3)} Ω` : x >= 1e9 ? `${+(x / 1e9).toPrecision(4)} GΩ` : fmt(x, 'Ω');

export function colorTable(no = '') {
  let ids = [4, 7, 2, 10];
  const el = make(`<section data-sec="colors" class="colors"><h2>${no}جدول ألوان المقاومات</h2>
    <p>ابدأ من الطرف الذي حلقاته متقاربة، واترك الذهبي أو الفضي إلى الآخر.</p><div class="reader"><div class="cnt"></div><svg viewBox="0 0 360 96" aria-hidden="true"></svg><div class="picks"></div><p class="res" role="status" dir="ltr"></p></div>
    <table class="ctab"><thead><tr><th>اللون</th><th>الرقم</th><th>الضارب</th><th>السماحية</th></tr></thead><tbody>${BANDS.map((b, i) => `<tr><th scope="row">${sw(i)}${b[0]}</th><td>${b[2] ?? '—'}</td><td>${MULT[b[3]]}</td><td>${b[4] ? `±${b[4]}%` : '—'}</td></tr>`).join('')}</tbody></table>
    <ul class="sum"><li>أربع حلقات: رقم، رقم، ضارب، سماحية.</li><li>خمس حلقات: رقم، رقم، رقم، ضارب، سماحية.</li><li>ست حلقات: مثل الخمس، والسادسة تغير القيمة مع الحرارة.</li><li>لا حلقة سماحية: ±20%.</li></ul></section>`);
  const roles = () => ids.length === 4 ? ['الرقم الأول', 'الرقم الثاني', 'الضارب', 'السماحية'] : ['الرقم الأول', 'الرقم الثاني', 'الرقم الثالث', 'الضارب', 'السماحية'];
  const ok = (k, i) => k === ids.length - 1 ? BANDS[i][4] : k === ids.length - 2 ? true : BANDS[i][2] != null && (k || i);
  const paint = () => {
    const r = read(ids), x = ids.length === 4 ? [92, 132, 172, 252] : [86, 120, 154, 188, 260];
    $('svg', el).innerHTML = `<path d="M10 48H350" stroke="var(--steel)" stroke-width="6"/><path d="M84 14Q60 14 60 34V62Q60 82 84 82Q100 82 110 76H250Q260 82 276 82Q300 82 300 62V34Q300 14 276 14Q260 14 250 20H110Q100 14 84 14z" fill="#e3c79a" stroke="var(--draw)" stroke-width="1.500"/>${ids.map((b, k) => `<rect x="${x[k] - 9}" y="${x[k] < 105 || x[k] > 254 ? 16 : 21}" width="18" height="${x[k] < 105 || x[k] > 254 ? 64 : 54}" fill="${BANDS[b][1]}" stroke="#0003"/>`).join('')}`;
    $('.res', el).innerHTML = `<span>${r.digits} ${MULT[BANDS[ids.at(-2)][3]].replace(/(\D)(\d)/, '$1 $2')} =</span> <b>${ohm(r.value)}</b> <span>±${r.tol}%</span><small>${ohm(r.value * (1 - r.tol / 100))} – ${ohm(r.value * (1 + r.tol / 100))}</small>`;
  };
  const build = () => {
    $('.picks', el).replaceChildren(...roles().map((name, k) => {
      const l = make(`<label>${name}<select>${BANDS.map((b, i) => ok(k, i) ? `<option value="${i}"${i === ids[k] ? ' selected' : ''}>${esc(b[0])}</option>` : '').join('')}</select></label>`);
      $('select', l).addEventListener('change', e => { ids[k] = +e.target.value; paint(); });
      return l;
    }));
    paint();
  };
  $('.cnt', el).append(choice('عدد الحلقات', [['4', '4 حلقات'], ['5', '5 حلقات']], '4', v => { ids = v === '4' ? [4, 7, 2, 10] : [4, 7, 0, 1, 1]; build(); }));
  build();
  return el;
}
