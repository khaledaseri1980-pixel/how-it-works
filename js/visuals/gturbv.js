// توربين غاز وتوربين بخار: من دورة بسيطة إلى دورة مركبة، وأثر حر الصيف.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const M = { gas: [1, 0, 'من 100 وقود: 38 كهرباء', 'الباقي يخرج عادمًا حارًا من المدخنة'], cc: [1, 1, 'من 100 وقود: 57 كهرباء', 'العادم نفسه غلى ماءً وأدار توربينًا ثانيًا'], hot: [0.8, 1, 'يوم حار 38°C: القدرة نحو 80%', 'الهواء الحار أخف، فيدخل منه وزن أقل'], cool: [0.95, 1, 'برّدنا الهواء الداخل: نحو 95%', 'رذاذ أو تبريد قبل الضاغط يعيد أكثر ما ضاع'] };
export default function () {
  const s = { m: 'gas' }; let t = 0, a = 0, b = 0;
  const L = (c, d, k) => `<path class="${c}" d="${d}" fill="none" stroke="${k}" stroke-width="6" stroke-dasharray="12 12"/>`, gen = (x, y, c) => `<circle cx="${x}" cy="${y}" r="28" fill="#f3c14b" stroke="var(--draw)" stroke-width="5"/><path class="${c}" d="M${x} ${y - 18}v36M${x - 18} ${y}h36" stroke="var(--draw)" stroke-width="5"/>`;
  const el = board('توربين غاز ثم توربين بخار', `<path d="M90 96H560" stroke="var(--draw)" stroke-width="8"/>${L('air', 'M626 96H552', '#2f7de0')}
    <g data-part="comp"><path d="M550 38V154L446 126V66z" fill="#9fc4e8" stroke="var(--draw)" stroke-width="5"/>${[528, 502, 476].map(x => `<path d="M${x} ${50 + (550 - x) * 0.27}V${142 - (550 - x) * 0.27}" stroke="var(--draw)" stroke-width="4"/>`).join('')}</g>
    <g data-part="burn"><rect x="370" y="58" width="76" height="76" rx="10" fill="#dfe6ee" stroke="var(--draw)" stroke-width="5"/><path class="fi" d="M436 96q-20-30-40-14-10 6-18 14 8 8 18 14 20 16 40-14z" fill="#ff5a1f"/></g>
    <g data-part="turb"><path d="M370 66V126L250 156V36z" fill="#f4a77c" stroke="var(--draw)" stroke-width="5"/>${[342, 310, 278].map(x => `<path d="M${x} ${62 - (370 - x) * 0.2}V${130 + (370 - x) * 0.2}" stroke="var(--draw)" stroke-width="4"/>`).join('')}</g>${gen(110, 96, 's1')}
    <g class="stk">${L('ex0', 'M250 120H196V20', '#e4572e')}</g>
    <g class="cc"><g data-part="hrsg">${L('ex', 'M270 152V190H330', '#e4572e')}<rect x="330" y="176" width="116" height="84" rx="8" fill="#dfe6ee" stroke="var(--draw)" stroke-width="5"/><path d="M432 192H352v16h80v16H352v18h80" fill="none" stroke="#2f7de0" stroke-width="6"/></g>${L('st', 'M446 192H484', '#2f7de0')}<g data-part="steam"><path d="M484 196V232L548 254V174z" fill="#9fc4e8" stroke="var(--draw)" stroke-width="5"/><path d="M548 214H566" stroke="var(--draw)" stroke-width="8"/>${gen(592, 214, 's2')}</g></g>
    <text class="big m1" x="320" y="326" text-anchor="middle"></text><text class="mid m2" x="320" y="376" text-anchor="middle"></text>`);
  const c = choice('المحطة', [['gas', 'غاز وحده'], ['cc', 'غاز وبخار'], ['hot', 'يوم حار'], ['cool', 'تبريد الهواء']], s.m, v => { s.m = v; });
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); },
    frame(dt) {
      const [p, q, m1, m2] = M[s.m]; t += dt; a += dt * 420 * p; b += dt * 300 * q * p;
      for (const k of ['.air', '.ex0', '.ex', '.st']) $(k, el).style.strokeDashoffset = (-t * 60 * p).toFixed(1); $('.air', el).style.stroke = s.m === 'hot' ? '#e4572e' : ''; $('.fi', el).style.opacity = (p * (0.8 + 0.2 * Math.sin(t * 15))).toFixed(2);
      $('.s1', el).setAttribute('transform', `rotate(${(a % 360).toFixed(0)} 110 96)`); $('.s2', el).setAttribute('transform', `rotate(${(b % 360).toFixed(0)} 592 214)`); $('.cc', el).style.opacity = q ? 1 : 0.18; $('.stk', el).style.opacity = q ? 0 : 1;
      text(el, { '.m1': m1, '.m2': m2 });
    },
  };
}
