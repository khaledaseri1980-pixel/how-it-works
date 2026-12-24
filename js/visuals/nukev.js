// محطة نووية بالماء المضغوط: ثلاث حلقات ماء لا تختلط، وقضبان تخفض التفاعل، وحرارة تبقى بعد الإيقاف.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const M = { run: [1, 1, 'قدرة كاملة: 1000 MW كهرباء', 'من نحو 3000 MW حرارة، والباقي يذهب للبحر'], low: [0.5, 0.5, 'نصف القدرة: 500 MW', 'نزلت القضبان قليلًا فقل الانشطار'], trip: [0, 0.07, 'إيقاف: الكهرباء صفر', 'لكن الوقود ما زال ساخنًا: نحو 7% في أول لحظة'], back: [0, 0.03, 'انقطعت الشبكة أيضًا', 'مولد الديزل يشغل مضخة التبريد'] };
export default function () {
  const s = { m: 'run' }; let t = 0, y = 0, a = 0, h = 1;
  const L = (c, d, k) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="11" stroke-linejoin="round" opacity=".35"/><path class="${c}" d="${d}" fill="none" stroke="${k}" stroke-width="6" stroke-dasharray="12 12" stroke-linejoin="round"/>`;
  const el = board('محطة نووية بالماء المضغوط', `<path d="M20 270H620" stroke="var(--draw)" stroke-width="5"/>
    <path d="M378 268V120a112 96 0 0 1 224 0V268z" fill="#8d949c" fill-opacity=".16" stroke="var(--draw)" stroke-width="5"/>
    ${L('w1', 'M530 130H436V226H530', '#e4572e')}${L('w2', 'M412 150H290M260 214V244H412V206', '#2f7de0')}${L('w3', 'M196 250V230H300M300 216H176V250', '#2aa9a0')}
    <g data-part="core"><rect x="500" y="106" width="76" height="142" rx="24" fill="#dfe6ee" stroke="var(--draw)" stroke-width="5"/><g class="fu">${[516, 534, 552].map(x => `<rect x="${x - 4}" y="156" width="9" height="74" rx="3" fill="#ff7a1f"/>`).join('')}</g></g>
    <g class="rod" data-part="rods">${[525, 543].map(x => `<rect x="${x - 3}" y="52" width="7" height="100" fill="#23272e"/>`).join('')}<rect x="514" y="44" width="42" height="12" rx="4" fill="#5b6673" stroke="var(--draw)" stroke-width="3"/></g>
    <g data-part="sg"><rect x="394" y="128" width="62" height="110" rx="26" fill="#dfe6ee" fill-opacity=".8" stroke="var(--draw)" stroke-width="5"/><path d="M448 146h-26v76h26" fill="none" stroke="#e4572e" stroke-width="6"/></g>
    <g data-part="turb"><path d="M294 122V178L238 200V100z" fill="#dfe6ee" stroke="var(--draw)" stroke-width="5"/><path d="M238 150H180" stroke="var(--draw)" stroke-width="8"/><circle cx="146" cy="150" r="36" fill="#f3c14b" stroke="var(--draw)" stroke-width="5"/><path class="sp" d="M146 126v48M122 150h48" stroke="var(--draw)" stroke-width="5"/></g>
    <g data-part="cool"><rect x="236" y="204" width="54" height="36" rx="6" fill="#bfe3ef" stroke="var(--draw)" stroke-width="4"/></g>
    <g class="dg" data-part="diesel"><rect x="40" y="206" width="78" height="60" rx="6" fill="#f57c14" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="79" y="243" text-anchor="middle" style="fill:#0e1a2e">ديزل</text></g>
    <text class="mid" x="146" y="98" text-anchor="middle">المولد</text><text class="mid" x="266" y="82" text-anchor="middle">التوربين</text><text class="big m1" x="320" y="334" text-anchor="middle"></text><text class="mid m2" x="320" y="382" text-anchor="middle"></text>`);
  const c = choice('المحطة', [['run', 'قدرة كاملة'], ['low', 'نصف القدرة'], ['trip', 'إيقاف'], ['back', 'انقطاع الشبكة']], s.m, v => { s.m = v; });
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); },
    frame(dt) {
      t += dt; const [p, q, m1, m2] = M[s.m]; y += ({ run: 0, low: 36, trip: 74, back: 74 }[s.m] - y) * Math.min(1, dt * 5); h += (q - h) * Math.min(1, dt * 4); a += dt * 260 * p;
      $('.rod', el).setAttribute('transform', `translate(0 ${y.toFixed(1)})`); $('.fu', el).style.opacity = (0.25 + 0.75 * h).toFixed(2); $('.sp', el).setAttribute('transform', `rotate(${(a % 360).toFixed(0)} 146 150)`);
      $('.w1', el).style.strokeDashoffset = (-t * 40).toFixed(1); $('.w2', el).style.strokeDashoffset = (-t * 40 * Math.max(p, 0.2)).toFixed(1); $('.w3', el).style.strokeDashoffset = (-t * 40).toFixed(1); $('.dg', el).style.opacity = s.m === 'back' ? 1 : 0.25;
      text(el, { '.m1': m1, '.m2': m2 });
    },
  };
}
