// بيت فيه خط بيانات واحد يصل الأزرار بالإنارة والستائر والتكييف. ضغطة واحدة ومشهد كامل.
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const SC = { home: ['عودة', 1, 1, 1], out: ['خروج', 0, 0, 0], film: ['فيلم', 0.25, 0, 1] };
export default function () {
  const s = { m: 'home', f: 'ok' }; let t = 0, k = 9; const a = [1, 1, 1];
  const el = board('أجهزة على خط بيانات واحد في مبنى ذكي', `
    <g data-part="bus"><path d="M40 176H600" stroke="var(--ok,#1f9d61)" stroke-width="9"/><circle class="msg" r="10" fill="var(--or)" stroke="var(--draw)" stroke-width="2"/><text class="mid" x="66" y="158" text-anchor="middle">خط KNX</text></g>
    ${[110, 240, 370, 510].map((x, i) => `<path d="M${x} 176V${i % 2 ? 128 : 224}" stroke="var(--ok,#1f9d61)" stroke-width="5"/>`).join('')}
    <g data-part="panel"><rect x="66" y="224" width="88" height="76" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><rect class="p0" x="76" y="234" width="68" height="16" rx="3"/><rect class="p1" x="76" y="254" width="68" height="16" rx="3"/><rect class="p2" x="76" y="274" width="68" height="16" rx="3"/><text class="mid" x="110" y="324" text-anchor="middle">لوحة الأزرار</text></g>
    <g data-part="light"><rect x="196" y="36" width="88" height="92" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><circle class="lg" cx="240" cy="82" r="38" fill="#ffc94d"/><circle cx="240" cy="82" r="20" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><path d="M226 68l28 28M254 68l-28 28" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="240" y="24" text-anchor="middle">الإنارة</text></g>
    <g data-part="blind"><rect x="322" y="224" width="96" height="76" fill="#9fd0ee" stroke="var(--draw)" stroke-width="4"/><g class="bl"></g><text class="mid" x="370" y="324" text-anchor="middle">الستارة</text></g>
    <g data-part="ac"><rect x="454" y="74" width="112" height="46" rx="9" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><path d="M468 106H552" stroke="var(--draw)" stroke-width="3"/><path class="air" stroke="var(--blue)" stroke-width="4" d="M480 128q8 10 0 20M510 128q8 10 0 20M540 128q8 10 0 20"/><text class="mid" x="510" y="58" text-anchor="middle">التكييف</text></g>
    <g data-part="gate"><rect x="516" y="224" width="96" height="76" rx="8" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><path d="M564 224V176" stroke="var(--ok,#1f9d61)" stroke-width="5"/><text class="mid" x="564" y="270" text-anchor="middle">BMS</text><text class="mid" x="564" y="324" text-anchor="middle">المراقبة</text></g>
    <path class="cut" stroke="var(--bad)" stroke-width="7" d="M290 158L320 194M320 158L290 194"/><path class="cx" stroke="var(--bad)" stroke-width="7" d="M520 230L608 294M608 230L520 294"/>
    <text class="big m1" x="320" y="374" text-anchor="middle"></text><text class="mid m2" x="320" y="412" text-anchor="middle"></text>`);
  const cm = choice('اضغط زر', Object.entries(SC).map(([a, b]) => [a, b[0]]), s.m, v => { s.m = v; k = 0; }), cf = choice('العطل', [['ok', 'لا شيء'], ['pc', 'حاسوب المراقبة'], ['bus', 'قطع في الخط']], s.f, v => { s.f = v; k = 0; });
  return {
    el, controls: [cm, cf],
    set(o) { Object.assign(s, o); cm.set(s.m); cf.set(s.f); k = 0; },
    frame(dt) {
      t += dt; k += dt; const [n, ...v] = SC[s.m], cut = s.f === 'bus', x = 110 + Math.min(1, k / 1.1) * 490, lim = cut ? 300 : 999, R = [240, 370, 510];
      R.forEach((r, i) => { if (x >= r && r < lim) a[i] += (v[i] - a[i]) * Math.min(1, dt * 3); });
      put(el, '.msg', { cx: Math.min(x, lim).toFixed(0), cy: 176 }); $('.msg', el).style.opacity = k < 1.15 ? 1 : 0; $('.lg', el).style.opacity = a[0] * 0.85; $('.air', el).style.opacity = a[2]; put(el, '.air', { transform: `translate(0 ${(a[2] * Math.sin(t * 5) * 3).toFixed(1)})` });
      const h = 68 * (1 - a[1]); $('.bl', el).innerHTML = `<rect x="326" y="228" width="88" height="${h.toFixed(1)}" fill="var(--or)"/>`; ['home', 'out', 'film'].forEach((m, i) => { $('.p' + i, el).style.fill = m === s.m ? 'var(--or)' : 'var(--steel)'; });
      $('.cut', el).style.opacity = cut ? 1 : 0; $('.cx', el).style.opacity = s.f === 'pc' ? 1 : 0;
      text(el, { '.m1': s.f === 'pc' ? 'الحاسوب تعطل، والبيت يعمل' : cut ? 'ما بعد القطع لا يسمع' : `مشهد «${n}»`, '.m2': s.f === 'pc' ? 'لكل جهاز عقله، ولا سيد في الخط' : cut ? 'الإنارة استجابت، والستارة والتكييف لا' : s.m === 'out' ? 'رسالة واحدة أطفأت كل شيء وأنزلت الستارة' : s.m === 'film' ? 'ضوء خافت وستارة مغلقة وتكييف يعمل' : 'ضوء وستارة مفتوحة وتكييف' });
    },
  };
}
