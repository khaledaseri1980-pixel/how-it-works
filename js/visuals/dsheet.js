// صفحة من ورقة بيانات منظم جهد وهمي. اضغط سؤالًا تعمله كل يوم فيدلك على الجدول الصحيح.
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

const Q = { max: ['ما الذي يحرقه؟', 'السقف المطلق: 35 V. لا تعمل عنده أبدًا', 70], rec: ['بمَ أشغّله؟', 'المجال الموصى به: 7 إلى 25 V', 120], el: ['ماذا يضمن؟', 'اقرأ Min وMax. أما Typ فليس وعدًا', 170], th: ['هل يسخن؟', 'المقاومة الحرارية: 65 درجة لكل واط', 220], pin: ['أي رِجل أي رِجل؟', 'رسم الأرجل، والنظر من الأمام', 0] };
export default function () {
  const s = { q: 'max', v: 12, i: 0.3 }; let t = 0;
  const row = (y, k, a, b) => `<g data-part="${k}"><rect class="b-${k}" x="34" y="${y - 24}" width="330" height="40" rx="5"/><text class="mid" x="128" y="${y + 2}" text-anchor="middle">${a}</text><text class="mid" x="290" y="${y + 2}" text-anchor="middle">${b}</text></g>`;
  const el = board('ورقة بيانات منظم جهد ورسم أرجله وحاسبة حرارته', `
    <rect x="20" y="16" width="358" height="240" rx="6" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/>
    ${row(54, 'max', 'Absolute max', 'Vin 35 V')}${row(100, 'rec', 'Recommended', '7 – 25 V')}${row(160, 'el', 'Vout', '4.8 | 5.0 | 5.2')}${row(204, 'th', 'RθJA', '65 °C/W')}<text x="290" y="132" text-anchor="middle">Min | Typ | Max</text><text x="199" y="248" text-anchor="middle">TJ max 125 °C</text>
    <g data-part="pin"><rect class="b-pin" x="396" y="16" width="226" height="240" rx="6"/><rect x="466" y="34" width="86" height="34" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/><circle cx="509" cy="50" r="9" fill="var(--sheet)" stroke="var(--draw)" stroke-width="2"/><rect class="chp" x="458" y="66" width="102" height="80" rx="5" stroke="var(--draw)" stroke-width="3"/><text class="mid tj" x="509" y="112" text-anchor="middle" style="fill:#fff"></text>${[['1 IN', 474], ['2 GND', 509], ['3 OUT', 544]].map(([n, x], i) => `<path d="M${x} 146V196" stroke="var(--steel)" stroke-width="9"/><text x="${[434, 509, 584][i]}" y="${i === 1 ? 236 : 222}" text-anchor="middle">${n}</text>`).join('')}</g>
    <text class="big m1" x="320" y="312" text-anchor="middle"></text><text class="mid m2" x="320" y="352" text-anchor="middle"></text><text class="mid m3" x="320" y="396" text-anchor="middle"></text>`);
  const cq = choice('سؤالك', Object.entries(Q).map(([a, b]) => [a, b[0]]), s.q, x => { s.q = x; }), cv = slider('جهد الدخل', 'V', 5, 40, 1, s.v, x => { s.v = +x; }), ci = slider('تيار الحمل', 'A', 0, 1, 0.05, s.i, x => { s.i = +x; });
  return {
    el, controls: [cq, cv, ci],
    set(o) { Object.assign(s, o); cq.set(s.q); cv.set(s.v); ci.set(s.i); },
    frame(dt) {
      t += dt; for (const k of Object.keys(Q)) $('.b-' + k, el).style.fill = k === s.q ? 'color-mix(in srgb,var(--or) 38%,var(--sheet))' : 'color-mix(in srgb,var(--draw) 6%,var(--sheet))'; put(el, '.b-pin', { stroke: 'var(--draw)', 'stroke-width': 4 });
      const p = Math.max(0, s.v - 5) * s.i, T = 25 + 65 * p, h = Math.min(1, (T - 25) / 125); $('.chp', el).style.fill = `color-mix(in srgb,var(--bad) ${(h * 100).toFixed(0)}%,#2a3340)`;
      text(el, { '.tj': T > 150 ? 'فوق 150' : `${T.toFixed(0)}°C`, '.m1': Q[s.q][0], '.m2': Q[s.q][1], '.m3': s.v > 35 ? 'تجاوزت السقف: يحترق فورًا' : s.v > 25 ? 'فوق الموصى به: لا ضمان' : s.v < 7 ? 'دخل قليل: الخرج أقل من 5' : T > 125 ? `(${s.v}−5)×${s.i} = ${p.toFixed(1)} W: يحتاج مشتتًا` : `(${s.v}−5)×${s.i} = ${p.toFixed(1)} W: مقبول` }); $('.m3', el).style.fill = s.v > 25 || T > 125 ? 'var(--bad)' : '';
    },
  };
}
