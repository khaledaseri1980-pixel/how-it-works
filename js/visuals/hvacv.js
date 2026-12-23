// التكييف المركزي: مسار الحرارة، وتوفير السرعة المتغيرة، والكفاءة مع حرارة الجو.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'plant', n: 100, o: 35 }; let t = 0;
  const box = (k, x, y, w, h, a) => `<g data-part="${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="${x + w / 2}" y="${y + h / 2 + 6}" text-anchor="middle">${a}</text></g>`;
  const pipe = (d, c, k) => `<g class="on-coil" data-part="${k}"><path d="${d}" fill="none" stroke="${c}" stroke-width="7" opacity=".35"/><path class="fl" d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round"/></g>`;
  const el = board('من غرفتك إلى سطح المبنى', `
    <g class="v-plant">${pipe('M140 200H250', '#2f8fe0', 'chw')}${pipe('M250 90H140', '#5cb8ff', 'chw')}${pipe('M390 90H500', '#ff8a3c', 'cw')}${pipe('M500 200H390', '#ffb878', 'cw')}${box('ahu', 20, 60, 120, 170, 'مناولة الهواء')}${box('chiller', 250, 60, 140, 170, 'المبرد')}${box('tower', 500, 60, 120, 170, 'برج التبريد')}<g class="st">${[530, 560, 590].map(x => `<circle cx="${x}" r="11" fill="var(--steel)"/>`).join('')}</g></g>
    <g class="v-fan"><g data-part="fan"><circle cx="150" cy="140" r="92" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><g class="bl">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a} 150 140)" d="M150 140C120 110 130 70 154 58C176 76 172 112 150 140z" fill="var(--blue)"/>`).join('')}</g><circle cx="150" cy="140" r="13" fill="var(--draw)"/></g><g data-part="vfd">${[['السرعة', 330], ['الهواء', 430], ['الكهرباء', 530]].map(([a, x], i) => `<rect class="b${i}" x="${x}" width="64" rx="4"/><text class="mid" x="${x + 32}" y="256" text-anchor="middle">${a}</text>`).join('')}<path d="M310 232H620" stroke="var(--draw)" stroke-width="4"/></g></g>
    <g class="v-cop"><g data-part="cop"><path d="M90 230H400" stroke="var(--draw)" stroke-width="4"/><rect class="ei" x="130" width="80" rx="4" fill="var(--or)"/><rect class="ho" x="270" width="80" rx="4" fill="#5cb8ff"/><text class="mid" x="170" y="256" text-anchor="middle">كهرباء</text><text class="mid" x="310" y="256" text-anchor="middle">حرارة منقولة</text></g><g><rect x="520" y="30" width="24" height="170" rx="12" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><circle cx="532" cy="214" r="24" fill="#e03a2f" stroke="var(--draw)" stroke-width="4"/><rect class="th" x="527" width="10" fill="#e03a2f"/></g></g>
    <text class="big m1" x="320" y="308" text-anchor="middle"></text><text class="mid m2" x="320" y="348" text-anchor="middle"></text><text class="mid m3" x="320" y="384" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['plant', 'مسار الحرارة'], ['fan', 'سرعة المروحة'], ['cop', 'الكفاءة']], s.m, v => { s.m = v; }), cn = slider('سرعة المروحة', '%', 30, 100, 5, s.n, v => { s.n = +v; go('fan'); }), co = slider('حرارة الجو', '°C', 25, 50, 1, s.o, v => { s.o = +v; go('cop'); });
  return {
    el, controls: [cm, cn, co],
    set(o) { Object.assign(s, o); cm.set(s.m); cn.set(s.n); co.set(s.o); },
    frame(dt) {
      t += dt; for (const k of ['plant', 'fan', 'cop']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'plant') {
        el.querySelectorAll('.fl').forEach(n => { n.style.strokeDashoffset = -t * 40; }); el.querySelectorAll('.st circle').forEach((n, i) => { const q = (t * 0.4 + i / 3) % 1; n.setAttribute('cy', 56 - q * 44); n.style.opacity = 0.8 * (1 - q); });
        text(el, { '.m1': 'الحرارة تنتقل، ولا تصنع البرودة', '.m2': 'هواء الغرفة ← ماء بارد ← المبرد ← البرج ← الجو', '.m3': 'الماء البارد نحو 7 °C، ويعود نحو 12 °C' });
      } else if (s.m === 'fan') {
        const n = s.n / 100, V = [n, n, n ** 3]; $('.bl', el).setAttribute('transform', `rotate(${(t * 300 * n % 360).toFixed(1)} 150 140)`); V.forEach((v, i) => { const b = $('.b' + i, el), h = v * 190; b.setAttribute('y', 230 - h); b.setAttribute('height', h); b.style.fill = ['var(--blue)', '#5cb8ff', 'var(--or)'][i]; });
        text(el, { '.m1': `الكهرباء ${Math.round(n ** 3 * 100)}% فقط`, '.m2': `هواء ${s.n}%، والقدرة مع مكعب السرعة`, '.m3': 'قاعدة مثالية، والواقع أقل توفيرًا بقليل' });
      } else {
        const c = Math.max(2, 5.6 - (s.o - 25) * 0.11), h = 190 * c / 5.6; $('.ho', el).setAttribute('y', 228 - h); $('.ho', el).setAttribute('height', h); const e = 190 / 5.6; $('.ei', el).setAttribute('y', 228 - e); $('.ei', el).setAttribute('height', e); const q = 20 + (s.o - 25) * 5.4; $('.th', el).setAttribute('y', 200 - q); $('.th', el).setAttribute('height', q + 6);
        text(el, { '.m1': `كل 1 kW كهرباء ينقل ${c.toFixed(1)} kW حرارة`, '.m2': s.o > 42 ? 'الجو حار: يتعب أكثر وينقل أقل' : 'كلما قرب الجو من حرارة الغرفة سهل النقل', '.m3': 'أرقام تعليمية لمبرد هوائي، تختلف بين الأجهزة' });
      }
    },
  };
}
