// كهرباء المطار: مدرج على التوالي، وأربعة أضواء تقول للطيار إنه عالٍ أو منخفض، وكهرباء 400 هرتز.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const A = [2.8, 3.4, 4.1, 5.2, 6.6];
export default function () {
  const s = { m: 'ser', b: 5, x: '0', a: 3, f: '400' }; let t = 0;
  const el = board('أضواء لا يجوز أن تنطفئ', `
    <g class="v-ser"><rect x="0" y="20" width="640" height="150" fill="#2b3442"/><path d="M150 95H640" stroke="#fff" stroke-width="5" stroke-dasharray="34 26"/><g data-part="ccr"><rect x="20" y="176" width="120" height="70" rx="8" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/><text class="ca" x="80" y="220" text-anchor="middle" style="fill:#0e1a2e;font-size:22px;font-weight:800"></text></g><path data-part="loop" class="lp" d="M140 194H620V236H140" fill="none" stroke="#e8862e" stroke-width="5" stroke-dasharray="12 8"/>${[210, 300, 390, 480, 570].map((x, i) => `<g data-part="agl"><rect x="${x - 16}" y="182" width="32" height="24" rx="4" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><path d="M${x} 182V156" stroke="var(--draw)" stroke-width="3"/></g><circle class="gl g${i}" cx="${x}" cy="146" r="26" fill="#fff3b0"/><circle data-part="lamp" class="lb l${i}" cx="${x}" cy="146" r="10" stroke="#fff" stroke-width="2"/>`).join('')}</g>
    <g class="v-papi"><path d="M0 226H640V260H0Z" fill="#7b9a5b"/><path d="M400 226H640" stroke="#2b3442" stroke-width="12"/><path class="ray" stroke="var(--draw)" stroke-width="3" stroke-dasharray="8 6"/><path class="ok" d="M430 222L30 170" stroke="#35c46a" stroke-width="3"/><g class="pl"><path d="M-44 0Q-10 -14 40 -6Q54 0 40 6Q-10 10 -44 0ZM-40 -2L-56 -24H-44L-26 -6M-6 2L-26 22H-12L16 4" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4" stroke-linejoin="round"/></g><g data-part="papi">${[0, 1, 2, 3].map(i => `<circle class="pp${i}" cx="${450 + i * 48}" cy="70" r="18" stroke="var(--draw)" stroke-width="4"/>`).join('')}</g></g>
    <g class="v-gpu"><path d="M0 226H640V260H0Z" fill="#8b93a0"/><path d="M250 130Q270 96 330 96H560Q620 100 626 140Q600 164 540 164H300Q256 160 250 130ZM560 98L600 40H628L616 110" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5" stroke-linejoin="round"/>${[340, 380, 420, 460, 500].map(x => `<rect class="wn" x="${x}" y="116" width="18" height="20" rx="6"/>`).join('')}<path d="M320 164V206M480 164V206" stroke="var(--draw)" stroke-width="7"/><circle cx="320" cy="214" r="13" fill="var(--draw)"/><circle cx="480" cy="214" r="13" fill="var(--draw)"/><g data-part="gpu"><rect x="30" y="150" width="120" height="76" rx="8" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/><text class="gh" x="90" y="196" text-anchor="middle" style="fill:#0e1a2e;font-size:22px;font-weight:800"></text><path d="M150 200C200 250 230 200 280 156" fill="none" stroke="var(--draw)" stroke-width="7"/></g><g data-part="core"><rect class="cb" x="30" stroke="var(--draw)" stroke-width="5" fill="none"/></g><text class="mid" x="190" y="78" text-anchor="middle">حجم المحول</text></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['ser', 'أضواء المدرج'], ['papi', 'أضواء الهبوط'], ['gpu', 'كهرباء الطائرة']], s.m, v => { s.m = v; }), cb = slider('درجة السطوع', '', 1, 5, 1, s.b, v => { s.b = +v; go('ser'); }), cx = choice('المصباح الثالث', [['0', 'سليم'], ['1', 'محترق']], s.x, v => { s.x = v; go('ser'); }), ca = slider('زاوية النزول', '°', 2, 4, 0.1, s.a, v => { s.a = +v; go('papi'); }), cf = choice('التردد', [['60', '60 Hz'], ['400', '400 Hz']], s.f, v => { s.f = v; go('gpu'); });
  return {
    el, controls: [cm, cb, cx, ca, cf],
    set(o) { Object.assign(s, o); cm.set(s.m); cb.set(s.b); cx.set(s.x); ca.set(s.a); cf.set(s.f); },
    frame(dt) {
      t += dt; for (const k of ['ser', 'papi', 'gpu']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; $('.m1', el).style.fill = '';
      if (s.m === 'ser') {
        const b = [0.05, 0.12, 0.25, 0.5, 1][s.b - 1]; for (let i = 0; i < 5; i++) { const off = i === 2 && s.x === '1'; $('.g' + i, el).style.opacity = off ? 0 : 0.15 + b * 0.75; $('.l' + i, el).style.fill = off ? '#39424f' : '#fff3b0'; } $('.lp', el).setAttribute('stroke-dashoffset', -t * 40);
        text(el, { '.ca': `${A[s.b - 1]} A`, '.m1': s.x === '1' ? 'احترق واحد، وبقيت الأضواء كلها' : `التيار ${A[s.b - 1]} A في كل مصباح`, '.m2': 'حلقة طولها كيلومترات، والأول والأخير بسطوع واحد', '.m3': 'لكل مصباح محول صغير يبقي الحلقة موصولة إن احترق' });
      } else if (s.m === 'papi') {
        const L = [3.5, 3.17, 2.83, 2.5], w = L.filter(q => s.a > q).length; for (let i = 0; i < 4; i++) $('.pp' + i, el).style.fill = i < 4 - w ? '#e03a2f' : '#fff'; const y = 170 - (s.a - 3) * 90; $('.pl', el).setAttribute('transform', `translate(100 ${y - 4 + Math.sin(t * 2) * 2}) rotate(8)`); $('.ray', el).setAttribute('d', `M150 ${y + 6}L430 222`); if (w !== 2) $('.m1', el).style.fill = 'var(--bad)';
        text(el, { '.m1': ['منخفض جدًا: ارتفع', 'منخفض قليلًا', 'على المسار الصحيح', 'مرتفع قليلًا', 'مرتفع جدًا'][w], '.m2': 'أبيضان وأحمران: أنت على 3 درجات تقريبًا', '.m3': 'كل صندوق ضوؤه أبيض من فوق وأحمر من تحت، بزاوية مختلفة' });
      } else {
        const h = s.f === '400', z = h ? 46 : 100, r = $('.cb', el); r.setAttribute('width', z); r.setAttribute('height', z); r.setAttribute('y', 130 - z); r.style.strokeWidth = z / 5; r.style.stroke = 'var(--steel)'; el.querySelectorAll('.wn').forEach(n => { n.style.fill = h ? '#ffd24a' : '#39424f'; }); if (!h) $('.m1', el).style.fill = 'var(--bad)';
        text(el, { '.gh': `${s.f} Hz`, '.m1': h ? 'الطائرة تقبلها: 115 فولت و400 هرتز' : 'أجهزة الطائرة لا تقبل 60 هرتز', '.m2': 'تردد أعلى يعني محولات ومحركات أصغر وأخف', '.m3': 'وكهرباء البوابة تغني عن محرك صغير في ذيل الطائرة' });
      }
    },
  };
}
