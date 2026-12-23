// المواد المغناطيسية: حلقة التخلف، والتيارات الدوامية في القلب، والتأثير السطحي في السلك.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'loop', k: 'soft', n: 1, f: 60 }; let t = 0, key = '';
  const D = [...Array(24)].map((_, i) => [40 + (i % 6) * 38, 76 + Math.floor(i / 6) * 38, (i * 137) % 360, ((i * 7) % 24 + 0.5) / 24]);
  const el = board('سلوك المواد المغناطيسية', `
    <g class="v-loop"><g data-part="dom">${D.map(d => `<g class="ar"><path d="M${d[0] - 13} ${d[1]}H${d[0] + 12}M${d[0] + 4} ${d[1] - 7}L${d[0] + 13} ${d[1]}L${d[0] + 4} ${d[1] + 7}" stroke="var(--blue)" stroke-width="4" fill="none"/></g>`).join('')}</g><rect x="16" y="50" width="240" height="164" rx="8" fill="none" stroke="var(--draw)" stroke-width="4"/>
    <g data-part="loop"><path d="M310 132H600M455 24V240" stroke="var(--draw)" stroke-width="2"/><path class="lp" stroke="var(--or)" stroke-width="5" fill="color-mix(in srgb,var(--or) 22%,transparent)"/><circle class="dot" r="9" fill="#ffd24a" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="600" y="122" text-anchor="end">التيار</text><text class="mid" x="466" y="34">المغناطيسية</text></g></g>
    <g class="v-eddy"><g data-part="core" class="cr"></g><g data-part="eddy" class="ed" fill="none" stroke="#e03a2f"></g><rect class="ht" x="470" width="60" rx="4"/><rect x="470" y="50" width="60" height="180" rx="6" fill="none" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="500" y="38" text-anchor="middle">الحرارة</text></g>
    <g class="v-skin" data-part="skin"><circle cx="320" cy="134" r="104" fill="#5a4632"/><circle class="rg" cx="320" cy="134" fill="none" stroke="#ff9a3c"/><circle cx="320" cy="134" r="104" fill="none" stroke="var(--draw)" stroke-width="5"/><text class="mid" x="560" y="80" text-anchor="middle">سلك قطره 40 mm</text></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['loop', 'التمغنط'], ['eddy', 'تيارات دوامية'], ['skin', 'التأثير السطحي']], s.m, v => { s.m = v; }), ck = choice('المادة', [['soft', 'لينة (قلب محول)'], ['hard', 'صلبة (مغناطيس دائم)']], s.k, v => { s.k = v; go('loop'); }), cn = slider('عدد شرائح القلب', '', 1, 10, 1, s.n, v => { s.n = +v; go('eddy'); }), cf = slider('التردد', 'Hz', 10, 1000, 10, s.f, v => { s.f = +v; go('skin'); });
  return {
    el, controls: [cm, ck, cn, cf],
    set(o) { Object.assign(s, o); cm.set(s.m); ck.set(s.k); cn.set(s.n); cf.set(s.f); },
    frame(dt) {
      t += dt; for (const k of ['loop', 'eddy', 'skin']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'loop') {
        const c = s.k === 'soft' ? 0.1 : 0.55, B = (h, up) => Math.tanh((h + (up ? -c : c)) * (s.k === 'soft' ? 3.2 : 5)), X = h => 455 + h * 130, Y = b => 132 - b * 92, w = t * 0.9, h = Math.sin(w), up = Math.cos(w) > 0, b = B(h, up); if (key !== s.k) { key = s.k; let d = ''; for (let i = -40; i <= 40; i++) d += `${i > -40 ? 'L' : 'M'}${X(i / 40).toFixed(1)} ${Y(B(i / 40, true)).toFixed(1)}`; for (let i = 40; i >= -40; i--) d += `L${X(i / 40).toFixed(1)} ${Y(B(i / 40, false)).toFixed(1)}`; $('.lp', el).setAttribute('d', d + 'z'); }
        $('.dot', el).setAttribute('cx', X(h)); $('.dot', el).setAttribute('cy', Y(b)); el.querySelectorAll('.ar').forEach((g, i) => { const d = D[i], fl = (b + 1) / 2 > d[3], k = Math.abs(b) ** 0.7, a = (fl ? 0 : 180) + (d[2] - 180) * (1 - k) * 0.6; g.setAttribute('transform', `rotate(${a.toFixed(0)} ${d[0]} ${d[1]})`); });
        text(el, { '.m1': s.k === 'soft' ? 'تتمغنط بسهولة وتنسى بسهولة' : 'صعبة التمغنط، وتحتفظ به', '.m2': s.k === 'soft' ? 'حلقة ضيقة: طاقة ضائعة قليلة في كل دورة' : 'حلقة واسعة: لا يمحو مغناطيسيتها إلا مجال قوي', '.m3': 'مساحة الحلقة طاقة تصير حرارة كل دورة' });
      } else if (s.m === 'eddy') {
        const w = 300 / s.n, P = 1 / (s.n * s.n), kk = 'e' + s.n; if (key !== kk) { key = kk; $('.cr', el).innerHTML = [...Array(s.n)].map((_, i) => `<rect x="${90 + i * w + (s.n > 1 ? 1.5 : 0)}" y="50" width="${w - (s.n > 1 ? 3 : 0)}" height="180" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/>`).join(''); $('.ed', el).innerHTML = [...Array(s.n)].map((_, i) => [0.36, 0.2].map(r => `<rect x="${90 + (i + 0.5) * w - w * r}" y="${140 - 200 * r}" width="${2 * w * r}" height="${400 * r}" rx="${Math.min(w * r, 40)}" stroke-dasharray="14 9" stroke-width="${Math.max(1.5, 6 / Math.sqrt(s.n))}"/>`).join('')).join(''); }
        $('.ed', el).style.strokeDashoffset = -t * 60; const H = Math.max(3, 176 * P); $('.ht', el).setAttribute('y', 228 - H); $('.ht', el).setAttribute('height', H); $('.ht', el).style.fill = P > 0.3 ? '#e03a2f' : P > 0.05 ? '#ffb020' : '#35c46a';
        text(el, { '.m1': s.n === 1 ? 'قطعة واحدة: يسخن القلب' : `الفقد ${(P * 100).toFixed(P < 0.1 ? 1 : 0)}% مما كان`, '.m2': 'المجال المتغير يولد تيارات تدور في الحديد نفسه', '.m3': 'الشرائح المعزولة تقطع طريقها، والفقد مع مربع السماكة' });
      } else {
        const d = 66 / Math.sqrt(s.f), w = Math.min(20, d) * 5.2; $('.rg', el).setAttribute('r', 104 - w / 2); $('.rg', el).setAttribute('stroke-width', w); $('.rg', el).style.opacity = 0.85 + 0.15 * Math.sin(t * 5);
        text(el, { '.m1': `عمق التيار نحو ${d.toFixed(1)} mm`, '.m2': d >= 20 ? 'التيار يملأ السلك كله' : 'الوسط شبه فارغ من التيار', '.m3': 'للنحاس عند 60 Hz نحو 8.5 mm، ولذلك تجوف القضبان الكبيرة' });
      }
    },
  };
}
