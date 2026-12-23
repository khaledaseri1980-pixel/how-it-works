// تنسيق الحماية: منحنيات الزمن والتيار، ومناطق مرحل المسافة، وإعادة الإغلاق.
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

const X = a => 70 + 150 * Math.log10(a / 10), Y = s => 40 + 45 * (3 - Math.log10(s) - 1), D = { good: [[16, 5], [100, 5], [400, 6]], bad: [[16, 5], [100, 5], [100, 5]] };
const trip = ([n, k], a, d) => a < 1.1 * n ? Infinity : a > n * k * 2 ? 0.02 + d * 0.12 : 60 * 2 / ((a / n) ** 2 - 1) + 0.02;
export default function () {
  const s = { m: 'tcc', a: 400, k: 'good', z: 50, r: 'temp' }; let t = 0;
  const el = board('منحنيات القواطع ومناطق مرحل المسافة وإعادة الإغلاق', `
    <g class="v-tcc"><g data-part="axes"><path d="M70 24V230H606" stroke="var(--draw)" stroke-width="3"/>${[10, 100, 1000].map(a => `<path d="M${X(a)} 24V230" stroke="var(--steel)"/><text class="ax" x="${X(a)}" y="250" text-anchor="middle">${a} A</text>`).join('')}${[100, 1, 0.01].map(v => `<text class="ax" x="64" y="${Y(v) + 5}" text-anchor="end">${v} s</text>`).join('')}</g><g data-part="curves"><path class="c0" stroke="var(--or)" stroke-width="5"/><path class="c1" stroke="var(--blue)" stroke-width="5"/><path class="c2" stroke="var(--draw)" stroke-width="5"/></g><g data-part="fault"><path class="fa" stroke="var(--bad)" stroke-width="3" stroke-dasharray="7 5"/><circle class="fd" r="9" fill="var(--bad)"/></g></g>
    <g class="v-z"><g data-part="line"><path d="M50 110H600" stroke="var(--draw)" stroke-width="6"/>${[50, 330, 600].map((x, i) => `<path d="M${x} 74V146" stroke="var(--draw)" stroke-width="9"/><text class="mid" x="${x + (i === 2 ? -4 : 4)}" y="62" text-anchor="${i === 1 ? 'middle' : i ? 'end' : 'start'}">${['أ', 'ب', 'ج'][i]}</text>`).join('')}<rect x="66" y="94" width="30" height="32" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/></g><g data-part="zones"><path d="M66 172H274" stroke="var(--or)" stroke-width="12"/><path d="M66 196H396" stroke="var(--blue)" stroke-width="12"/><path d="M66 220H580" stroke="var(--steel)" stroke-width="12"/><text class="ax" x="284" y="177">1</text><text class="ax" x="406" y="201">2</text><text class="ax" x="588" y="225">3</text></g><path class="zf" stroke="var(--bad)" stroke-width="6" fill="none"/></g>
    <g class="v-re"><g data-part="time"><path d="M60 190H600" stroke="var(--draw)" stroke-width="3"/><path class="rc" stroke="var(--or)" stroke-width="6" fill="none"/><circle class="rd" r="9" fill="var(--draw)"/><text class="mid" x="66" y="56">التيار</text><text class="mid" x="600" y="222" text-anchor="end">الزمن</text></g></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('الدرس', [['tcc', 'المنحنيات'], ['z', 'المسافة 21'], ['re', 'إعادة الإغلاق 79']], s.m, v => { s.m = v; }), ca = slider('تيار العطل بعد القاطع الصغير', 'A', 20, 1500, 20, s.a, v => { s.a = +v; go('tcc'); }), ck = choice('القواطع', [['good', '16 ← 100 ← 400'], ['bad', '16 ← 100 ← 100']], s.k, v => { s.k = v; go('tcc'); }), cz = slider('مكان العطل من أ', 'km', 5, 95, 5, s.z, v => { s.z = +v; go('z'); }), cr = choice('العطل', [['temp', 'غصن لمس السلك'], ['perm', 'سلك ساقط']], s.r, v => { s.r = v; t = 0; go('re'); });
  return {
    el, controls: [cm, ca, ck, cz, cr],
    set(o) { Object.assign(s, o); t = 0; cm.set(s.m); ca.set(s.a); ck.set(s.k); cz.set(s.z); cr.set(s.r); },
    frame(dt) {
      t += dt; for (const k of ['tcc', 'z', 're']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; let bad = false;
      if (s.m === 'tcc') {
        const R = D[s.k], T = R.map((r, i) => trip(r, s.a, i)); R.forEach((r, i) => { let d = '', on = false; for (let g = 1; g <= 4.45; g += 0.02) { const a = 10 ** g, v = trip(r, a, i); if (v > 900 || X(a) > 604) continue; d += `${on ? 'L' : 'M'}${X(a).toFixed(1)} ${Math.min(228, Y(v)).toFixed(1)}`; on = true; } put(el, '.c' + i, { d }); }); put(el, '.fa', { d: `M${X(s.a)} 24V230` }); put(el, '.fd', { cx: X(s.a), cy: Math.min(228, Y(Math.min(900, T[0]))) });
        const both = s.k === 'bad' && Number.isFinite(T[1]), f = v => v > 900 ? 'لا يفصل' : v < 0.1 ? 'لحظي' : `${v.toFixed(v < 10 ? 1 : 0)} s`; bad = both; text(el, { '.m1': both ? 'قاطعان بالمقاس نفسه: لا تعرف من يسبق' : 'القاطع الصغير يسبق دائمًا', '.m2': `الصغير ${f(T[0])}، والأوسط ${f(T[1])}، والكبير ${f(T[2])}`, '.m3': both ? 'قد ينطفئ الطابق كله بدل دائرة واحدة' : 'المنحنيات لا تتقاطع، فينطفئ أقل عدد' });
      } else if (s.m === 'z') {
        const x = 50 + s.z * 5.5, z = s.z <= 40.7 ? 1 : s.z <= 62.9 ? 2 : 3; put(el, '.zf', { d: `M${x} 92L${x + 12} 108H${x - 8}L${x + 6} 130` }); text(el, { '.m1': `المنطقة ${z}`, '.m2': ['', 'يفصل فورًا: العطل داخل خطه يقينًا', 'ينتظر نحو 0.3 إلى 0.5 ثانية', 'ينتظر نحو ثانية: احتياط لجاره'][z], '.m3': 'المرحل عند «أ» يقسم الجهد على التيار فيعرف البعد' });
      } else {
        const p = s.r === 'perm', q = (t % 7) / 7, g = p ? 'M60 150H150V60H165V190H270V60H285V190H440V60H455V190H600' : 'M60 150H150V60H165V190H270V150H600', x = 60 + q * 540, seg = p ? [[150, 150], [165, 60], [270, 190], [285, 60], [440, 190], [455, 60], [600, 190]] : [[150, 150], [165, 60], [270, 190], [600, 150]]; put(el, '.rc', { d: g }); put(el, '.rd', { cx: x, cy: seg.find(([e]) => x <= e)[1] }); bad = p;
        text(el, { '.m1': p ? 'فشلت المحاولات: قفل نهائي 86' : 'زال العطل وعادت الكهرباء وحدها', '.m2': p ? 'السلك على الأرض، ويحتاج فريقًا' : 'لحظة انقطاع تكفي لينطفئ القوس', '.m3': p ? 'لا تقترب: قد يعاد توصيله قبل القفل' : 'لذلك ترمش أنوار الحي أحيانًا ثم تعود' });
      }
      $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
