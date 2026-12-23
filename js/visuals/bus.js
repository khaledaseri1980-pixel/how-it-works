// ناقل RS-485 بسيد وثلاثة توابع: سؤال بعنوان ثم جواب. العنوان المجهول ينتهي بانتهاء المهلة.
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const D = [[1, 'عدّاد طاقة', '12.4 kW'], [2, 'مغيّر تردد', '45 Hz'], [3, 'حرارة الفرن', '182 °C']], X = [300, 420, 540];
export default function () {
  const s = { to: 1, slow: true };
  let t = 0, seen = ['—', '—', '—'], cur = 1;
  const el = board('متحكم رئيسي وثلاثة أجهزة على زوج أسلاك واحد وشاشة مراقبة', `
    <g data-part="screen"><rect x="30" y="20" width="190" height="124" rx="8" fill="#10233f" stroke="var(--draw)" stroke-width="2"/>${D.map((d, i) => `<text class="onnavy" x="204" y="${54 + i * 34}" text-anchor="end" style="fill:#cfe0ff;font-size:17px">${d[1]}</text><text class="v${i}" x="44" y="${54 + i * 34}" style="fill:#ffd23a;font-weight:700;font-size:17px"></text>`).join('')}</g>
    <g data-part="master"><path class="wire" d="M125 144V186"/><rect class="cab" x="50" y="186" width="150" height="70" rx="8"/><text x="125" y="228" text-anchor="middle" style="fill:#fff;font-weight:700">PLC</text></g>
    <g data-part="bus"><path d="M200 214H606M200 230H606" stroke="var(--draw)" stroke-width="4"/>${X.map(x => `<path class="wire" d="M${x - 8} 214V160M${x + 8} 230V160"/>`).join('')}<rect class="gap" x="598" y="206" width="16" height="32"/><text class="sm" x="606" y="262" text-anchor="middle">120 Ω</text></g>
    <g data-part="slave">${D.map(([a, n], i) => `<rect class="gap s${i}" x="${X[i] - 50}" y="76" width="100" height="84" rx="8"/><text class="big" x="${X[i]}" y="112" text-anchor="middle">${a}</text><text class="sm" x="${X[i]}" y="144" text-anchor="middle" style="font-size:15px">${n}</text>`).join('')}</g>
    <g data-part="frame"><g class="pk"><rect x="-28" y="-14" width="56" height="28" rx="6" fill="var(--or)" stroke="var(--draw)" stroke-width="2"/><text class="pt2" y="7" text-anchor="middle" style="fill:#10233f;font-weight:700"></text></g>
    ${['العنوان', 'الأمر', 'البيانات', 'الفحص'].map((n, i) => `<rect class="gap" x="${60 + i * 132}" y="296" width="124" height="44" rx="6"/><text class="f${i}" x="${122 + i * 132}" y="325" text-anchor="middle" style="font-weight:700"></text><text class="sm" x="${122 + i * 132}" y="364" text-anchor="middle">${n}</text>`).join('')}</g><text class="mid st" x="60" y="410"></text>`);
  const ct = choice('اسأل', [['all', 'الكل بالدور'], [1, 'العنوان 1'], [2, 'العنوان 2'], [9, 'العنوان 9']], 'all', v => { s.to = v === 'all' ? v : +v; t = 0; }), cs = choice('السرعة', [[true, 'بطيئة للشرح'], [false, 'أسرع']], s.slow, v => { s.slow = v === 'true'; });
  s.to = 'all';
  return {
    el, controls: [ct, cs],
    set(o) { Object.assign(s, o); t = 0; ct.set(s.to); cs.set(s.slow); },
    frame(dt) {
      if (s.to !== 'all') cur = s.to; t += dt * (s.slow ? 0.35 : 1.6); if (t >= 1) { t = 0; if (s.to === 'all') cur = cur % 3 + 1; }
      const i = cur - 1, ok = i < 3, x1 = ok ? X[i] : 590, back = t > 0.5, k = back ? 1 - (t - 0.5) * 2 : t * 2, x = 200 + (x1 - 200) * k; if (ok && t > 0.95) seen[i] = D[i][2];
      put(el, '.pk', { transform: `translate(${x.toFixed(1)} 222)` }); $('.pk', el).style.opacity = !ok && back ? 0 : 1; D.forEach((_, j) => { $('.s' + j, el).style.fill = j === i && (t > 0.42 && t < 0.6) ? 'color-mix(in srgb,var(--or) 45%,var(--sheet))' : ''; });
      const h = n => n.toString(16).toUpperCase().padStart(2, '0'); text(el, { '.pt2': back ? 'جواب' : 'سؤال', '.f0': h(cur), '.f1': '03', '.f2': back ? (ok ? D[i][2] : '—') : 'كم قيمتك؟', '.f3': 'CRC', '.st': !ok ? (back ? 'لا أحد بهذا العنوان: انتهت المهلة' : 'سؤال إلى العنوان 9') : back ? `الجهاز ${cur} يجيب وحده` : `الكل يسمع، والجهاز ${cur} وحده يرد`, '.v0': seen[0], '.v1': seen[1], '.v2': seen[2] });
    },
  };
}
