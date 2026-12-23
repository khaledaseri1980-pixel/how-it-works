// اندفاع صاعقة يدخل البيت، وثلاثة حراس ينقصونه درجة درجة.
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const X = [70, 230, 380, 548];
export default function () {
  const s = { g: '123', h: 'far', e: 'ok' }; let t = 0, k = 0;
  const el = board('اندفاع كهربائي يمر على ثلاثة أنواع من واقيات الاندفاع', `
    <path d="M14 236H626" stroke="var(--draw)" stroke-width="3"/><path d="M150 236V74L385 22L620 74V236" stroke="var(--draw)" stroke-width="3" opacity=".45"/>
    <g data-part="rod"><path d="M385 22V-2" stroke="var(--steel)" stroke-width="7"/><path class="dn" d="M385 22L620 74V280" stroke="var(--steel)" stroke-width="4"/></g><path class="bolt" stroke="#ffb020" stroke-width="7"/>
    <g data-part="line"><path d="M40 236V60M20 76H60" stroke="var(--draw)" stroke-width="6"/><path d="M40 76C90 96 120 120 170 128H620" stroke="var(--draw)" stroke-width="4"/></g>
    ${[['t1', 230, '1', 'اللوحة الرئيسية'], ['t2', 380, '2', 'اللوحة الفرعية'], ['t3', 500, '3', '']].map(([p, x, n, l]) => `<g data-part="${p}" class="g${n}"><path d="M${x} 128V150M${x} 200V270M${x - 12} 270H${x + 12}M${x - 7} 278H${x + 7}" stroke="#3a9b4b" stroke-width="4"/><rect class="r${n}" x="${x - 20}" y="150" width="40" height="50" rx="5" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="${x}" y="181" text-anchor="middle">${n}</text></g>${l ? `<text x="${x}" y="116" text-anchor="middle">${l}</text>` : ''}`).join('')}
    <g data-part="tv"><rect class="tv" x="540" y="142" width="72" height="48" rx="5" stroke="var(--draw)" stroke-width="4"/><path d="M576 128V142M560 200H592M576 190V200" stroke="var(--draw)" stroke-width="4"/></g>
    <circle class="pk" r="9" fill="#ffb020"/><path class="sg" stroke="var(--bad)" stroke-width="4"/>
    <text class="big m1" x="320" y="324" text-anchor="middle"></text><text class="mid m2" x="320" y="362" text-anchor="middle"></text><text class="mid m3" x="320" y="398" text-anchor="middle"></text>`);
  const cg = choice('الواقيات', [['0', 'لا شيء'], ['3', 'النوع 3 وحده'], ['2', 'النوع 2'], ['123', '1 و2 و3']], s.g, v => { s.g = v; k = 0; }), ch = choice('الصاعقة', [['far', 'بعيدة'], ['rod', 'على المانعة']], s.h, v => { s.h = v; k = 0; }), ce = choice('الأرضي', [['ok', 'جيد'], ['no', 'مقطوع']], s.e, v => { s.e = v; k = 0; });
  return {
    el, controls: [cg, ch, ce],
    set(o) { Object.assign(s, o); s.g = String(s.g); cg.set(s.g); ch.set(s.h); ce.set(s.e); k = 0; },
    frame(dt) {
      t += dt; k += dt; const q = Math.min(1, k / 2.4), rod = s.h === 'rod', on = n => s.g.includes(n), g = s.e === 'ok';
      let v = rod ? 20 : 6; const at = []; for (const [n, lim] of [['1', 4], ['2', 1.5], ['3', 1]]) { const kill = rod && n !== '1' && v > 6; if (on(n)) { if (g && !kill) v = Math.min(v, lim); else if (kill) at.push(n); } $('.g' + n, el).style.opacity = on(n) ? 1 : 0.15; $('.r' + n, el).style.fill = on(n) && at.includes(n) && q > 0.7 ? 'var(--bad)' : on(n) && g && q > 0.4 ? 'color-mix(in srgb,var(--ok,#1f9d61) 45%,var(--sheet))' : ''; }
      const small = s.g === '3' && !rod && g, burn = small, dead = v > 2.5 && q >= 1, x = 40 + q * 536, a = q < 0.35 ? (rod ? 34 : 26) : q < 0.62 && on('1') && g ? 20 : q < 0.82 && (on('2') || on('1')) && g ? 13 : Math.min(30, 6 + v * 4);
      put(el, '.bolt', { d: rod ? 'M372 -40L392 -22L380 -16L385 -2' : 'M22 0L46 34L34 38L40 74' }); $('.bolt', el).style.opacity = q < 0.3 ? 1 : 0; $('.dn', el).style.stroke = rod && q < 0.5 ? '#ffb020' : '';
      const yy = x < 170 ? 76 + (x - 40) / 130 * 52 : 128; put(el, '.pk', { cx: x, cy: yy, opacity: q < 1 ? 1 : 0 }); put(el, '.sg', { d: `M${x - 26} ${yy}L${x - 5} ${yy - a}L${x + 24} ${yy}`, opacity: q < 1 ? 1 : 0 }); $('.tv', el).style.fill = dead ? 'var(--bad)' : q >= 1 ? 'color-mix(in srgb,var(--ok,#1f9d61) 45%,var(--sheet))' : 'var(--sheet)';
      text(el, { '.m1': q < 1 ? (rod ? 'المانعة أنزلت أغلب التيار إلى الأرض' : 'موجة عالية تدخل مع السلك') : dead ? 'احترق التلفاز' : 'نجا التلفاز', '.m2': q < 1 ? 'تصل خلال أجزاء من مليون من الثانية' : `وصل إليه نحو ${v < 10 ? v : 'أكثر من 10'} kV، وهو يحتمل 2.5 kV`, '.m3': q < 1 ? '' : !g ? 'بلا أرضي لا طريق للاندفاع، فلا تعمل الواقيات' : s.g === '0' ? 'لم يقف في طريقها أحد' : at.length ? 'واقٍ صغير أمام تيار صاعقة: احترق معه' : burn ? 'نجا هذه المرة، لكن النوع 3 وحده يتلف سريعًا' : on('1') ? 'كل نوع أنقص ما تركه الذي قبله' : 'يكفي للصواعق البعيدة، لا للمباشرة' }); $('.m1', el).style.fill = dead ? 'var(--bad)' : '';
      if (k > 7) k = 0;
    },
  };
}
