// الاعتمادية: منحنى الأعطال مع العمر، والإتاحة، والاحتياطي على التوالي والتوازي.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const rate = y => 0.75 * Math.exp(-y / 0.8) + 0.12 + 0.8 * Math.exp((y - 20) / 2.2);
export default function () {
  const s = { m: 'bath', y: 8, f: 1000, r: 10, p: '1' }; let t = 0;
  const box = (k, x, y) => `<g data-part="unit"><rect class="${k}" x="${x}" y="${y}" width="100" height="60" rx="8" stroke="var(--draw)" stroke-width="5"/><text x="${x + 50}" y="${y + 38}" text-anchor="middle" style="fill:#0e1a2e;font-size:22px;font-weight:800">⁦99%⁩</text></g>`;
  const el = board('كم مرة يعطل، وكم يبقى عاطلًا؟', `
    <g class="v-bath" data-part="curve"><path d="M60 250H600M60 250V30" stroke="var(--draw)" stroke-width="4"/><path d="${[...Array(81)].map((_, i) => `${i ? 'L' : 'M'}${60 + i * 6.6} ${(250 - Math.min(1, rate(i / 4)) * 200).toFixed(1)}`).join('')}" fill="none" stroke="var(--blue)" stroke-width="6"/><circle class="agept" r="11" fill="#e03a2f" stroke="#fff" stroke-width="3"/><text class="mid" x="150" y="60" text-anchor="middle">البداية</text><text class="mid" x="330" y="190" text-anchor="middle">العمر المفيد</text><text class="mid" x="500" y="60" text-anchor="middle">الاهتراء</text></g>
    <g class="v-av" data-part="avail"><rect x="50" y="90" width="540" height="70" rx="8" fill="#35c46a" stroke="var(--draw)" stroke-width="4"/><g class="dn"></g><text class="mid" x="320" y="70" text-anchor="middle">خط زمن الآلة: الأخضر تعمل، والأحمر عطل</text><text class="big av" x="320" y="225" text-anchor="middle"></text></g>
    <g class="v-red"><g class="ser"><path d="M40 130H600" stroke="var(--draw)" stroke-width="6"/>${box('u0', 150, 100)}${box('u1', 370, 100)}</g><g class="par"><path d="M40 130H180M460 130H600M180 70V190M460 70V190M180 70H460M180 190H460" fill="none" stroke="var(--draw)" stroke-width="6"/>${box('u2', 270, 40)}${box('u3', 270, 160)}</g><g data-part="load"><circle cx="604" cy="130" r="22" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/></g></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['bath', 'العمر والأعطال'], ['av', 'الإتاحة'], ['red', 'الاحتياطي']], s.m, v => { s.m = v; }), cy = slider('عمر الجهاز', 'سنة', 0, 20, 1, s.y, v => { s.y = v; go('bath'); }), cf = slider('بين عطل وعطل', 'ساعة', 200, 4000, 200, s.f, v => { s.f = v; go('av'); }), cr = slider('زمن الإصلاح', 'ساعة', 1, 48, 1, s.r, v => { s.r = v; go('av'); }), cp = choice('جهازان', [['0', 'على التوالي'], ['1', 'على التوازي']], s.p, v => { s.p = v; go('red'); });
  return {
    el, controls: [cm, cy, cf, cr, cp],
    set(o) { Object.assign(s, o); cm.set(s.m); cy.set(s.y); cf.set(s.f); cr.set(s.r); cp.set(s.p); },
    frame(dt) {
      t += dt; for (const k of ['bath', 'av', 'red']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'bath') {
        const r = Math.min(1, rate(s.y)), n = $('.agept', el); n.setAttribute('cx', 60 + s.y * 26.4); n.setAttribute('cy', 250 - r * 200);
        const z = s.y < 3 ? 0 : s.y > 15 ? 2 : 1; text(el, { '.m1': ['أعطال البداية: عيب مصنع أو تركيب', 'أقل فترة أعطالًا، وعطلها مفاجئ', 'اهترأ: خطط لتبديله قبل أن يقف'][z], '.m2': ['لذلك نختبر الجهاز ونراقبه في أول أيامه', 'التبديل المبكر هنا لا يفيد، والمراقبة تفيد', 'كراس محملية ومكثفات وعزل تصل إلى نهايتها معًا'][z], '.m3': 'شكل عام. السنوات تختلف من جهاز إلى آخر' });
      } else if (s.m === 'av') {
        const a = s.f / (s.f + s.r), T = 4400, w = 540 / T; let h = ''; for (let x = s.f; x < T; x += s.f + s.r) h += `<rect x="${(50 + x * w).toFixed(1)}" y="92" width="${Math.max(2, Math.min(s.r, T - x) * w).toFixed(1)}" height="66" fill="#e03a2f"/>`; const g = $('.dn', el); if (g.dataset.k !== h) { g.dataset.k = h; g.innerHTML = h; }
        text(el, { '.av': `⁦${(a * 100).toFixed(2)}%⁩`, '.m1': `عاطل نحو ${Math.round((1 - a) * 8760)} ساعة في السنة`, '.m2': 'إما أن تقلل الأعطال، أو تسرع الإصلاح: قطعة في المخزن', '.m3': 'الإتاحة = زمن العمل ÷ زمن العمل والإصلاح معًا' });
      } else {
        const p = s.p === '1', d = t % 4 > 2; $('.ser', el).style.display = p ? 'none' : ''; $('.par', el).style.display = p ? '' : 'none'; ['u0', 'u1', 'u2', 'u3'].forEach((k, i) => { $('.' + k, el).style.fill = d && i % 2 ? '#ff8a80' : '#7fd99a'; }); $('.v-red circle', el).style.fill = d && !p ? '#8b93a0' : '#ffd24a'; $('.m1', el).style.fill = '';
        text(el, { '.m1': p ? 'معًا ⁦99.99%⁩: يكفي واحد' : 'معًا ⁦98.01%⁩: يلزم الاثنان', '.m2': p ? 'لا يقف الحمل إلا إن تعطل الاثنان في وقت واحد' : 'كل قطعة تضيفها في الطريق سبب جديد للتوقف', '.m3': p ? 'بشرط ألا يشتركا في شيء يوقفهما معًا' : 'أضعف حلقة توقف السلسلة كلها' });
      }
    },
  };
}
