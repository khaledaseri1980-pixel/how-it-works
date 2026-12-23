// كيف تقرأ لوحة بيانات الجهاز: دليل ملصقات، وكل خانة في الملصق تُضغط فتشرح نفسها.
import { $, $$, esc, make, rich } from '../ui.js';
import { chips, glyph, symbol } from '../pages/glyph.js';
import { pageHead } from '../pages/parts.js';
import { PLATES } from './plates.js';

const S = {
  volt: '<path d="M12 3L2 21h20zM13 9l-3 5h4l-3 4"/>', warn: '<path d="M12 3L2 21h20zM12 10v5M12 18v.010"/>',
  earth: '<path d="M12 3v8M4 11h16M7 15h10M10 19h4"/>', class2: '<path d="M3 3h18v18H3zM8 8h8v8H8z"/>', home: '<path d="M3 12L12 4l9 8M6 10v10h12V10"/>', bin: '<path d="M6 7h12l-1 13H7zM4 7h16M9 4h6M3 3l18 18"/>', dc: '<path d="M3 9h18M3 15h4M10 15h4M17 15h4"/>',
};
const sym = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${S[k]}</svg>`;
const face = g => typeof g === 'number' ? glyph('devices', g) : symbol(g);
const CATS = ['المطبخ', 'المنزل', 'الإضاءة والشحن', 'الطاقة والبطاريات', 'المحركات والتمديدات'];
const T = 'اقرأ لوحة البيانات';

export default async function (at) {
  const p = PLATES[at - 1], groups = CATS.map(c => [c, PLATES.flatMap((x, k) => x[2] === c ? [[x, k + 1]] : [])]);
  if (at != null && !p) throw new Error('هذا الملصق غير موجود.');
  if (!p) {
    const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: T, desc: 'الملصق خلف الجهاز يخبرك بكل ما تحتاجه قبل توصيله. اختر جهازًا يشبه جهازك.' })}<section><div class="wrap plates"></div></section></div>`);
    $('.plates', el).append(chips('فئات الأجهزة', groups, 'ggrid', ([x, k]) => `<a href="#plate-${k}"><span class="gic">${face(x[1])}</span><b>${esc(x[0])}</b></a>`, 'plate'));
    return { el, title: T };
  }
  const [name, g, , cells] = p;
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات'], ['#plate', T]], title: name, desc: 'اضغط أي خانة في الملصق.' })}<section><div class="wrap">
    <div class="platex"><div class="nplate" role="group" aria-label="ملصق ${esc(name)}">${cells.map(([v, n, , s], k) => `<button type="button" data-i="${k}" aria-pressed="false" aria-label="${esc(v || n)}">${v ? `<span dir="ltr">${esc(v)}</span>` : ''}${s ? sym(s) : ''}</button>`).join('')}</div><div class="psay" aria-live="polite"></div></div>
    <label class="psel">جهاز آخر<select>${groups.map(([c, l]) => `<optgroup label="${c}">${l.map(([x, k]) => `<option value="${k}"${k === +at ? ' selected' : ''}>${esc(x[0])}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <p class="hint">القيم مثال نموذجي. اقرأ ملصق جهازك أنت قبل أي توصيل، وتأكد أنه يذكر تردد بلدك: السعودية 60Hz.</p></div></section></div>`);
  $('.psel select', el).addEventListener('change', e => { location.hash = 'plate-' + e.target.value; });
  const bs = $$('.nplate button', el), show = k => { bs.forEach((b, j) => b.setAttribute('aria-pressed', j === k)); const [v, n, d, s, to] = cells[k]; $('.psay', el).innerHTML = `<h2>${esc(n)}</h2>${v ? `<p class="pv2" dir="ltr">${esc(v)}</p>` : ''}<p>${rich(d)}</p>${to ? `<p class="lk"><a href="${to[0]}">${to[1]}</a></p>` : ''}<button type="button" class="btn quiet">الخانة التالية</button>`; $('.psay button', el).onclick = () => { show((k + 1) % cells.length); $('.psay button', el).focus({ preventScroll: true }); }; };
  bs.forEach((b, k) => b.addEventListener('click', () => show(k))); show(0);
  return { el, title: `${T}: ${name}` };
}
