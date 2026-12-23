// رموز الأعطال: الشركة ثم الرمز، أو اكتب الرمز فتظهر معانيه عند كل الشركات. الجداول من أدلة المصنّعين.
import { $, esc, make, rich } from '../ui.js';
import { loadCodes } from '../content.js';
import { glyph } from '../pages/glyph.js';
import { pageHead } from '../pages/parts.js';

/** ‏«E:36 -10» و«e36-10» و«E3610» رمز واحد. الحرف O والصفر يتشابهان على الشاشة، وكذلك S و5، فنوحدهما. */
export const norm = s => String(s).toUpperCase().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').replace(/S/g, '5');
/** المطابق تمامًا أولًا، ثم ما يبدأ به المكتوب. */
export function find(brands, q) {
  const k = norm(q); if (!k) return [];
  const all = brands.flatMap((b, i) => b.codes.map(c => ({ b, i, c, all: c[0].split(' / ').map(norm) }))), exact = all.filter(x => x.all.includes(k)).map(x => ({ ...x, at: x.all.indexOf(k) }));
  return exact.length ? exact : all.filter(x => x.all.some(a => a.startsWith(k)));
}
const T = 'رموز الأعطال', KIND = { مكيف: ['المكيفات', 14], غسالة: ['الغسالات', 8] };
const row = (D, c, who, at = 0) => { const names = c[0].split(' / '), [main] = names.splice(at, 1); return `<details><summary><bdi class="code" dir="ltr">${esc(main)}</bdi><span><b>${esc(c[1])}</b>${who ? `<small>${esc(who)}</small>` : ''}</span></summary>${names.length ? `<p class="hint">يظهر أيضًا هكذا: <bdi dir="ltr">${esc(names.join('  ,  '))}</bdi></p>` : ''}<p>${rich(D.acts[c[2]])}</p></details>`; };

export default async function (at) {
  const D = await loadCodes(), path = [['#tools', 'الأدوات']], b = at != null && D.brands[at];
  if (at != null && !b) throw new Error('هذه الشركة غير موجودة في الدليل.');
  const name = b && `${b.t} ${b.n}`;
  const el = make(`<div>${pageHead({ path: b ? [...path, ['#codes', T]] : path, title: b ? name : T, desc: b ? 'اضغط الرمز لترى ما تفعله.' : 'اكتب الرمز الظاهر على الشاشة، أو اختر الشركة.' })}<section><div class="wrap codx">
    <label class="fq">الرمز<input type="search" dir="ltr" placeholder="E1" autocomplete="off" autocapitalize="characters"></label><div class="qa found" role="status" hidden></div>
    <div class="base">${b ? `<div class="qa">${b.codes.map(c => row(D, c)).join('')}</div>` : Object.entries(KIND).map(([k, [t, g]]) => `<h2>${t}</h2><div class="ggrid brands">${D.brands.map((x, i) => x.t === k ? `<a href="#codes-${i}"><span class="gic">${glyph('devices', g)}</span><b dir="ltr">${esc(x.n)}</b></a>` : '').join('')}</div>`).join('')}</div>
    <p class="hint">الرمز نفسه قد يختلف بين موديل وآخر من الشركة نفسها، فدليل جهازك هو الحكم.${b ? ` المصدر: ${b.src.flatMap((s, i) => i % 2 ? [] : `<a href="${esc(b.src[i + 1])}" target="_blank" rel="noopener">${esc(s)}</a>`).join('، ')}.` : ''}</p>
    <p class="lk"><a href="#fix">الجهاز بلا رمز؟ افحصه بالأعراض</a></p></div></section></div>`);
  $('input', el).addEventListener('input', e => {
    const q = e.target.value, out = $('.found', el), r = find(b ? [b] : D.brands, q);
    out.hidden = !norm(q); $('.base', el).hidden = !out.hidden;
    out.innerHTML = r.slice(0, 20).map(x => row(D, x.c, b ? '' : `${x.b.t} ${x.b.n}`, x.at)).join('') || '<p class="none">ليس في الجداول. ابحث عنه في دليل الجهاز، أو افصل الكهرباء خمس دقائق وجرّب.</p>';
  });
  return { el, title: b ? `${T}: ${name}` : T };
}
