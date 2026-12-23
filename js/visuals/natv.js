// كهرباء الطبيعة: البرق داخل السحابة، والشفق القطبي، والعاصفة الشمسية والشبكة.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'storm', d: 5, k: 2 }; let t = 0, ch = 0, fl = 0;
  const el = board('كهرباء تصنعها الطبيعة', `
    <g class="v-storm"><rect class="sky" x="0" y="0" width="640" height="236" fill="#24344f"/><rect x="0" y="236" width="640" height="30" fill="#5d8f3c"/><g data-part="cloud"><path d="M90 120Q60 70 120 62Q140 14 210 30Q270 6 310 42Q370 40 360 90Q380 124 330 124H120Q98 126 90 120z" fill="#aeb8c6" stroke="#0e1a2e" stroke-width="4"/></g><g data-part="charge">${[...Array(7)].map((_, i) => `<text class="ps" x="${134 + i * 32}" y="66" text-anchor="middle" style="fill:#c0271b;font-size:26px;font-weight:800">+</text><text class="ns" x="${134 + i * 32}" y="112" text-anchor="middle" style="fill:#1b55b8;font-size:26px;font-weight:800">−</text>`).join('')}</g><g class="gs" fill="#ffb39a">${[...Array(7)].map((_, i) => `<text x="${134 + i * 32}" y="256" text-anchor="middle" style="fill:#ffd0c0;font-size:24px;font-weight:800">+</text>`).join('')}</g><path data-part="bolt" class="bo" d="M226 124L204 160L232 164L208 200L226 236" fill="none" stroke="#fff6c0" stroke-width="7" stroke-linejoin="round"/><g data-part="you" class="me"><circle cy="198" r="9" fill="#c98a5a"/><rect x="-8" y="208" width="16" height="30" rx="6" fill="#5aa0f0"/></g><path class="sd" fill="none" stroke="#ffd24a" stroke-width="5"/></g>
    <g class="v-aur"><rect width="640" height="266" fill="#0b1430"/><g class="cur" data-part="aurora"></g><circle data-part="sun" cx="-10" cy="130" r="54" fill="#ffc83a"/><g data-part="earth"><circle cx="470" cy="150" r="58" fill="#2f7fe0" stroke="#0e1a2e" stroke-width="4"/><path d="M440 120Q470 104 490 126Q480 150 456 146zM470 170Q500 160 506 182Q484 200 468 188z" fill="#4faa5a"/><ellipse class="a1" cx="470" cy="99" rx="28" ry="8" fill="none" stroke-width="7"/><ellipse class="a2" cx="470" cy="201" rx="28" ry="8" fill="none" stroke-width="7"/></g><g data-part="field" fill="none" stroke="#8fb8ff" stroke-width="2.5" opacity=".8">${[1, 1.7, 2.5].map(k => `<path d="M470 92C${470 - 90 * k} ${100 - 34 * k} ${470 - 90 * k} ${200 + 34 * k} 470 208"/><path d="M470 92C${470 + 110 * k} ${100 - 34 * k} ${470 + 110 * k} ${200 + 34 * k} 470 208"/>`).join('')}</g><g class="pt2" fill="#ffd24a">${[...Array(26)].map(() => '<circle r="4"/>').join('')}</g></g>
    <text class="big m1" x="320" y="310" text-anchor="middle"></text><text class="mid m2" x="320" y="350" text-anchor="middle"></text><text class="mid m3" x="320" y="386" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['storm', 'العاصفة'], ['aur', 'الشفق']], s.m, v => { s.m = v; }), cd = slider('ثوانٍ بين البرق والرعد', 's', 1, 30, 1, s.d, v => { s.d = +v; go('storm'); }), ck = slider('شدة الرياح الشمسية', '', 1, 9, 1, s.k, v => { s.k = +v; go('aur'); });
  return {
    el, controls: [cm, cd, ck],
    set(o) { Object.assign(s, o); cm.set(s.m); cd.set(s.d); ck.set(s.k); },
    frame(dt) {
      t += dt; $('.v-storm', el).style.display = s.m === 'storm' ? '' : 'none'; $('.v-aur', el).style.display = s.m === 'aur' ? '' : 'none';
      if (s.m === 'storm') {
        ch += dt * 0.32; if (ch > 1) { ch = 0; fl = 1; } fl = Math.max(0, fl - dt * 0.45); for (const q of ['.ps', '.ns', '.gs text']) el.querySelectorAll(q).forEach((n, i) => { n.style.opacity = i < ch * 8 ? 1 : 0.08; }); $('.bo', el).style.opacity = fl > 0.72 ? 1 : 0; $('.sky', el).style.fill = fl > 0.9 ? '#8fa6cc' : '#24344f'; const x = 330 + Math.min(260, s.d * 9); $('.me', el).setAttribute('transform', `translate(${x} 0)`); const r = 226 + (1 - fl) * (x - 226) * 1.05; $('.sd', el).setAttribute('d', fl > 0 && fl < 0.95 && r < x ? `M${r} 170Q${r + 14} 200 ${r} 230` : '');
        const km = s.d * 0.343; text(el, { '.m1': `البرق على بعد ${km.toFixed(1)} km`, '.m2': 'الضوء يصل فورًا، والصوت يقطع كيلومترًا في 3 ثوانٍ', '.m3': 'إن سمعت الرعد فأنت في مدى البرق: ادخل' });
      } else {
        const P = el.querySelectorAll('.pt2 circle'), a = Math.min(1, 0.2 + s.k * 0.09); P.forEach((n, i) => { const q = (t * (0.12 + s.k * 0.02) + i * 0.618) % 1, y0 = 40 + (i * 53) % 190, x = 50 + q * 590, k = Math.exp(-(((x - 420) / 110) ** 2)), up = y0 < 140 ? -1 : 1; n.setAttribute('cx', x); n.setAttribute('cy', y0 + up * k * 70 * (1 - Math.abs(y0 - 135) / 130)); n.style.opacity = i < 5 + s.k * 2.4 ? 0.9 : 0; }); for (const q of ['.a1', '.a2']) { $(q, el).style.stroke = s.k > 6 && Math.sin(t * 2) > 0.3 ? '#e85a8a' : '#4be38a'; $(q, el).style.opacity = a * (0.7 + 0.3 * Math.sin(t * 4)); $(q, el).setAttribute('rx', 20 + s.k * 2.4); }
        text(el, { '.m1': s.k > 6 ? 'عاصفة قوية: يرى الشفق أبعد عن القطب' : 'حلقة ضوء حول كل قطب', '.m2': 'المجال المغناطيسي يحرف الجسيمات ويقودها نحو القطبين', '.m3': s.k > 6 ? 'والتيارات المحثوثة في الخطوط الطويلة قد تربك الشبكة' : 'تصدم الأكسجين فيضيء أخضر، كمصباح النيون' });
      }
    },
  };
}
