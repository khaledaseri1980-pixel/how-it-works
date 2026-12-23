// محول تيار ومرحل حماية وقاطع: كلما كبر التيار قصر زمن الفصل. وخطر فتح طرفي محول التيار.
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

const IS = 120; const tOf = (i, m) => { const r = i / IS; return r <= 1.02 ? Infinity : m * 0.14 / (r ** 0.02 - 1); };
export default function () {
  const s = { i: 80, m: 0.1, o: '' }; let t = 0, k = 0, trip = false, sig = '';
  const X = r => 378 + Math.log10(r) * 190, Y = q => 262 - Math.max(0, Math.min(1, (Math.log10(q) + 1) / 2.3)) * 170;
  const el = board('محول تيار يغذي مرحل حماية يفتح قاطعًا، ومنحنى زمن الفصل', `
    <g data-part="line"><path d="M30 90H122M186 90H330" stroke="var(--draw)" stroke-width="12"/><path class="dotflow fl" d="M30 90H122M186 90H330" stroke="var(--or)" stroke-width="5"/><text class="mid ip" x="70" y="60" text-anchor="middle"></text></g>
    <g data-part="cb"><rect x="122" y="54" width="64" height="72" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><path class="bl" stroke="var(--or)" stroke-width="8"/><text class="mid" x="154" y="40" text-anchor="middle">القاطع</text></g>
    <g data-part="ct"><circle cx="256" cy="90" r="34" stroke="var(--blue)" stroke-width="12"/><text class="mid" x="256" y="40" text-anchor="middle">محول 100/5</text><path class="wire" d="M240 122V200M272 122V200"/><path class="gap" d="M264 160h16" stroke="var(--sheet)" stroke-width="14"/><path class="zz" stroke="var(--bad)" stroke-width="4"/></g>
    <g data-part="relay"><rect x="190" y="200" width="132" height="92" rx="8" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><rect class="lcd" x="202" y="212" width="108" height="40" rx="4"/><text class="mid is" x="256" y="239" text-anchor="middle" style="fill:#10233f"></text><circle class="ld" cx="216" cy="272" r="8" stroke="var(--draw)" stroke-width="2"/><text x="272" y="278" text-anchor="middle">51 / 50</text></g>
    <g data-part="trip"><path class="wire" d="M190 246H154V126"/><path class="wire dotflow ft" d="M190 246H154V126"/><text class="mid" x="96" y="220" text-anchor="middle">أمر الفصل</text></g>
    <g data-part="curve"><path d="M372 80V270H612" stroke="var(--draw)" stroke-width="3"/><path class="cv" stroke="var(--blue)" stroke-width="4"/><path class="ln" stroke="var(--rule)" stroke-width="2" stroke-dasharray="5 5"/><circle class="pt" r="8" fill="var(--or)" stroke="var(--draw)" stroke-width="2"/><text x="492" y="294" text-anchor="middle">التيار ÷ حد الضبط</text><text x="480" y="72" text-anchor="middle">زمن الفصل</text></g>
    <text class="big m1" x="320" y="358" text-anchor="middle"></text><text class="mid m2" x="320" y="402" text-anchor="middle"></text>`);
  const ci = slider('تيار الخط', 'A', 40, 1500, 20, s.i, v => { s.i = +v; }), cm = slider('مضاعف الزمن TMS', '', 0.05, 0.5, 0.05, s.m, v => { s.m = +v; }), co = choice('طرفا محول التيار', [['', 'موصولان بالمرحل'], ['1', 'مفتوحان!']], s.o, v => { s.o = v; });
  return {
    el, controls: [ci, cm, co],
    set(o) { Object.assign(s, o); ci.set(s.i); cm.set(s.m); co.set(s.o); },
    frame(dt) {
      const z = [s.i, s.m, s.o].join(); if (z !== sig) { sig = z; k = 0; trip = false; }
      t += dt; const op = s.o === '1', T = op ? Infinity : tOf(s.i, s.m); if (!trip) { k += dt; if (k >= T) trip = true; } const hold = trip && (k += dt) > T + 3; if (hold) { trip = false; k = 0; }
      el.style.setProperty('--pc', (-t * 40 % 20).toFixed(1)); $('.fl', el).style.opacity = trip ? 0 : 1; $('.ft', el).style.opacity = trip ? 1 : 0; put(el, '.bl', { d: trip ? 'M122 90L172 60' : 'M122 90H186' });
      let d = ''; for (let r = 1.08; r <= 12.6; r *= 1.06) d += `${d ? 'L' : 'M'}${X(r).toFixed(1)} ${Y(tOf(r * IS, s.m)).toFixed(1)}`; put(el, '.cv', { d }); const r = Math.max(1, s.i / IS), y = T === Infinity ? 92 : Y(T); put(el, '.pt', { cx: X(r).toFixed(1), cy: y.toFixed(1) }); put(el, '.ln', { d: `M${X(r).toFixed(1)} 270V${y.toFixed(1)}H372` });
      $('.gap', el).style.opacity = op ? 1 : 0; put(el, '.zz', { d: op && t % 0.4 < 0.28 ? 'M272 152l8 6l-14 6l10 8' : 'M0 0' }); $('.ld', el).style.fill = trip ? 'var(--bad)' : T < Infinity ? 'var(--or)' : 'var(--ok,#1f9d61)';
      text(el, { '.ip': `${s.i} A`, '.is': op ? '0 A' : `${(s.i / 20).toFixed(1)} A`, '.m1': op ? 'جهد خطر على الطرفين' : trip ? 'فصل القاطع' : T === Infinity ? 'التيار طبيعي' : `يفصل بعد ${T.toFixed(1)} ثانية`, '.m2': op ? 'لا تفتح ثانوي محول التيار والخط يعمل أبدًا' : T === Infinity ? 'أقل من حد الضبط 120 أمبير' : trip ? 'أبعد المرحل العطل عن بقية الشبكة' : `تيار أكبر ${(s.i / IS).toFixed(1)} مرة من الحد` }); $('.m1', el).style.fill = op ? 'var(--bad)' : '';
    },
  };
}
