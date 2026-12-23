// خط كواشف تقليدي 24V: المقاومة في آخره تمرر تيار مراقبة. أكثر منه إنذار، وصفر يعني سلكًا مقطوعًا.
import { $, choice } from '../ui.js';
import { board, flow, put, text } from './kit.js';

const ST = { ok: [5, 'الوضع سليم', 'اللوحة ترى المقاومة في آخر الخط'], smoke: [45, 'إنذار حريق', 'الكاشف مرر تيارًا أكبر فعملت الصفارة'], cut: [0, 'عطل: سلك مقطوع', 'اختفى تيار المراقبة، واللوحة تنبهك قبل أن تحتاجها'] }, X = [240, 360, 480];
export default function () {
  const s = { st: 'ok', at: 1 };
  let t = 0;
  const el = board('لوحة إنذار وثلاثة كواشف دخان على خط واحد تنتهي بمقاومة', `
    <g data-part="panel"><rect x="24" y="80" width="130" height="190" rx="10" fill="#c9342b" stroke="var(--draw)" stroke-width="3"/><rect class="lcd" x="38" y="98" width="102" height="50" rx="4"/><text class="ma" x="89" y="131" text-anchor="middle" style="fill:#10233f;font-weight:700"></text>${[['g', 176], ['r', 206], ['y', 236]].map(([c, y]) => `<circle class="${c}l" cx="56" cy="${y}" r="10" stroke="#fff" stroke-width="2"/>`).join('')}<text x="76" y="183" style="fill:#fff">سليم</text><text x="76" y="213" style="fill:#fff">حريق</text><text x="76" y="243" style="fill:#fff">عطل</text></g>
    <g data-part="line"><path class="wire" d="M154 120H570V210M570 246V270M154 250H570"/><path class="wire dotflow ci" d="M154 120H570V250H154"/><path class="ct" d="M408 106L434 134M434 106L408 134" stroke="var(--bad)" stroke-width="7"/></g>
    <g data-part="detector">${X.map((x, i) => `<path class="wire" d="M${x} 120V166M${x} 206V250"/><path d="M${x - 34} 166H${x + 34}L${x + 22} 206H${x - 22}z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><circle class="d${i}" cx="${x}" cy="186" r="8"/>`).join('')}</g>
    <g data-part="resistor"><rect class="gap" x="556" y="164" width="28" height="60"/><text class="mid" x="566" y="104" text-anchor="middle">4.7 kΩ</text></g>
    <g data-part="siren"><path d="M40 330H70L104 306V374L70 350H40z" fill="#c9342b" stroke="var(--draw)" stroke-width="2"/><path class="snd" d="M116 324q16 16 0 32M132 312q28 28 0 56M148 300q40 40 0 80" stroke="var(--or)" stroke-width="5"/></g>
    <g data-part="smoke" class="sk" fill="var(--soft)">${[0, 1, 2, 3, 4].map(k => `<circle class="k${k}" r="${11 + k * 2}"/>`).join('')}</g>
    <text class="big m1" x="200" y="336"></text><text class="mid m2" x="200" y="372"></text>`);
  const cs = choice('الحالة', [['ok', 'سليم'], ['smoke', 'دخان'], ['cut', 'سلك مقطوع']], s.st, v => { s.st = v; }), ca = choice('مكان الدخان', [[0, 'كاشف 1'], [1, 'كاشف 2'], [2, 'كاشف 3']], s.at, v => { s.at = +v; });
  return {
    el, controls: [cs, ca],
    set(o) { Object.assign(s, o); cs.set(s.st); ca.set(s.at); },
    frame(dt) {
      t += dt; const [I, a, b] = ST[s.st], sm = s.st === 'smoke', bl = t % 0.6 < 0.3;
      flow(el, t * (20 + I * 1.4), I > 0); $('.ct', el).style.opacity = s.st === 'cut' ? 1 : 0; $('.snd', el).style.opacity = sm ? (bl ? 1 : 0.35) : 0;
      $('.gl', el).style.fill = s.st === 'ok' ? '#35e07a' : '#4a1a17'; $('.rl', el).style.fill = sm && bl ? '#ffef5a' : '#4a1a17'; $('.yl', el).style.fill = s.st === 'cut' && bl ? '#ffb52e' : '#4a1a17';
      X.forEach((_, i) => { $('.d' + i, el).style.fill = sm && s.at === i ? 'var(--bad)' : t % 3 < 0.12 ? 'var(--bad)' : 'var(--steel)'; }); $('.sk', el).style.opacity = sm ? 0.55 : 0;
      for (let k = 0; k < 5; k++) { const q = (t * 0.35 + k / 5) % 1; put(el, '.k' + k, { cx: (X[s.at] + Math.sin(q * 6 + k) * 22).toFixed(1), cy: (292 - q * 78).toFixed(1) }); }
      text(el, { '.ma': `${I} mA`, '.m1': a, '.m2': b });
    },
  };
}
