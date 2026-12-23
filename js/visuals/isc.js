// تيار القصر يقل كلما بعدنا عن المحول. ومن يفصل: القاطع القريب من العطل وحده أم الجميع؟
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

export default function () {
  const s = { kva: 400, l: 40, at: 'far', c: 'yes' }; let t = 0, k = 0, sig = '';
  const N = [['المحول', 40], ['اللوحة الرئيسية', 190], ['لوحة الدور', 350], ['الحمل', 540]], CB = [118, 270, 430];
  const el = board('محول وثلاثة قواطع متتالية وعطل قصر', `
    <g data-part="tr"><circle cx="46" cy="130" r="26" fill="none" stroke="var(--draw)" stroke-width="5"/><circle cx="78" cy="130" r="26" fill="none" stroke="var(--draw)" stroke-width="5"/><text class="mid" x="62" y="188" text-anchor="middle">المحول</text><text class="mid kv" x="62" y="88" text-anchor="middle"></text></g>
    <path class="wire" d="M104 130H590"/><path class="wire dotflow fw"/>
    ${CB.map((x, i) => `<g data-part="${['main', 'floor', 'final'][i]}" class="b${i}"><rect class="bd" x="${x}" y="98" width="52" height="64" rx="7" stroke="var(--draw)" stroke-width="3.5"/><path class="bl" stroke="var(--draw)" stroke-width="7"/><text class="mid" x="${x + 26}" y="84" text-anchor="middle">${['رئيسي', 'الدور', 'الغرفة'][i]}</text><text class="mid dl" x="${x + 26}" y="190" text-anchor="middle"></text></g>`).join('')}
    <g data-part="cable"><path d="M322 130H430" stroke="var(--or)" stroke-width="9" opacity=".5"/><text class="mid ln" x="376" y="222" text-anchor="middle"></text></g>
    <g data-part="fault" class="ft"><path class="zz" stroke="var(--bad)" stroke-width="6"/><circle r="26" fill="var(--bad)" opacity=".25" class="hh"/></g>
    <g data-part="meter"><rect class="lcd" x="196" y="244" width="248" height="58" rx="7"/><text class="big ik" x="320" y="283" text-anchor="middle" style="fill:#10233f"></text></g>
    <text class="big m1" x="320" y="358" text-anchor="middle"></text><text class="mid m2" x="320" y="402" text-anchor="middle"></text>`);
  const ck = slider('قدرة المحول', 'kVA', 100, 1000, 100, s.kva, v => { s.kva = +v; }), cl = slider('طول الكابل 16 مم²', 'm', 5, 150, 5, s.l, v => { s.l = +v; }), ca = choice('مكان القصر', [['near', 'قرب اللوحة الرئيسية'], ['far', 'عند الحمل']], s.at, v => { s.at = v; }), cc = choice('ضبط القواطع', [['yes', 'منسقة'], ['no', 'غير منسقة']], s.c, v => { s.c = v; });
  return {
    el, controls: [ck, cl, ca, cc],
    set(o) { Object.assign(s, o); ck.set(s.kva); cl.set(s.l); ca.set(s.at); cc.set(s.c); },
    frame(dt) {
      const z = JSON.stringify(s); if (z !== sig) { sig = z; k = 0; } t += dt; k += dt; if (k > 5) k = 0;
      const far = s.at === 'far', zt = 400 * 400 / (s.kva * 1000) * 0.04, r = far ? 0.0225 * s.l / 16 : 0, ik = 400 / Math.sqrt(3) / Math.hypot(zt, r), who = far ? 2 : 0, open = i => k > 1.4 && (s.c === 'yes' ? i === who : far ? true : i === 0), x = far ? 556 : 226;
      CB.forEach((c, i) => { put(el, `.b${i} .bl`, { d: open(i) ? `M${c} 130L${c + 44} 104` : `M${c} 130H${c + 52}` }); $(`.b${i} .bd`, el).style.fill = open(i) ? 'color-mix(in srgb,var(--bad) 35%,var(--sheet))' : 'var(--sheet)'; });
      text(el, { '.b0 .dl': s.c === 'yes' ? '0.3 s' : 'فوري', '.b1 .dl': s.c === 'yes' ? '0.1 s' : 'فوري', '.b2 .dl': 'فوري', '.kv': `${s.kva} kVA`, '.ln': `${s.l} m`, '.ik': `${(ik / 1000).toFixed(1)} kA`, '.m1': k <= 1.4 ? 'قصر!' : s.c === 'yes' ? (far ? 'انفصلت الغرفة وحدها' : 'فصل الرئيسي، وهو الأقرب') : far ? 'انطفأ المبنى كله' : 'فصل الرئيسي', '.m2': k <= 1.4 ? (far ? 'مقاومة الكابل خففت التيار' : 'قرب المحول أكبر تيار ممكن') : s.c === 'yes' ? 'كل قاطع يعطي من بعده فرصة قبل أن يفصل' : 'لا أحد ينتظر أحدًا، فيصعب العثور على العطل' });
      const on = k <= 1.4; el.style.setProperty('--pc', (-t * 90 % 20).toFixed(1)); put(el, '.fw', { d: `M104 130H${x}` }); $('.fw', el).style.opacity = on ? 1 : 0; $('.ft', el).style.opacity = on ? 1 : 0.25; put(el, '.hh', { cx: x, cy: 130 }); put(el, '.zz', { d: `M${x - 6} 104L${x + 8} 124L${x - 8} 130L${x + 8} 156` });
    },
  };
}
