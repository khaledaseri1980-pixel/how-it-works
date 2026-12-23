// محرك بفرش: R=1Ω وk=0.0382 (‏12V تعطي 3000 rpm بلا حمل). I = T/k وE = V − I·R وn = E/k.
import { choice, fmt, slider } from '../ui.js';
import { TAU, board, cos, flow, put, sin, text } from './kit.js';

const K = 12 / (3000 * TAU / 60), C = [230, 160];
export default function () {
  const s = { v: 12, load: 0.06, dir: 1 };
  let a = 0.6, om = 0, ph = 0;
  const el = board('مقطع محرك تيار مستمر: قطبان وعضو دوار وموحّد وفرشتان وبطارية', `
    <g data-part="magnet"><path d="M70 60H130Q92 160 130 260H70z" fill="#d9483b" stroke="var(--draw)" stroke-width="2"/><path d="M390 60H330Q368 160 330 260H390z" fill="#3b6fd0" stroke="var(--draw)" stroke-width="2"/><text x="86" y="168" style="fill:#fff;font-weight:700">N</text><text x="362" y="168" style="fill:#fff;font-weight:700">S</text></g>
    <g data-part="field" stroke="var(--blue)" stroke-width="2.5" stroke-dasharray="10 8" opacity=".7"><path d="M112 110H350M106 160H354M112 210H350"/></g>
    <g data-part="rotor"><circle class="core" cx="${C[0]}" cy="${C[1]}" r="84"/><g class="rt"><path stroke="var(--copper)" stroke-width="10" d="M${C[0]} ${C[1] - 70}V${C[1] + 70}"/><circle class="copper" cx="${C[0]}" cy="${C[1] - 68}" r="15"/><circle class="copper" cx="${C[0]}" cy="${C[1] + 68}" r="15"/></g><text class="big s1" text-anchor="middle"></text><text class="big s2" text-anchor="middle"></text></g>
    <g data-part="commutator"><g class="rt"><path d="M${C[0] - 26} ${C[1] - 5}A27 27 0 0 1 ${C[0] + 26} ${C[1] - 5}z" fill="#f0c050" stroke="var(--draw)"/><path d="M${C[0] - 26} ${C[1] + 5}A27 27 0 0 0 ${C[0] + 26} ${C[1] + 5}z" fill="#f0c050" stroke="var(--draw)"/></g></g>
    <g data-part="brushes"><rect x="184" y="150" width="18" height="20" fill="#333c4a" stroke="var(--draw)"/><rect x="258" y="150" width="18" height="20" fill="#333c4a" stroke="var(--draw)"/></g>
    <g data-part="source"><path class="wire" d="M184 160H150V300H216M276 160H310V300H232M216 282V318M232 290V310"/><path class="wire dotflow ci" d="M216 300H150V160H184M276 160H310V300H232"/><text class="pl" x="196" y="290" text-anchor="end"></text><text class="mi" x="246" y="290"></text></g>
    <path class="ar" stroke="var(--or)" stroke-width="6"/>
    <g data-part="speed"><text class="big nn" x="420" y="100"></text><text class="mid ii" x="420" y="140"></text><text class="mid ee" x="420" y="172"></text><text class="mid pp" x="420" y="204"></text></g>
    <text class="mid st" x="30" y="370"></text>`);
  const cv = slider({ label: 'الجهد', min: 0, max: 12, step: 1, value: s.v, unit: 'V' }, v => { s.v = v; }), cl = slider({ label: 'الحمل على العمود', min: 0, max: 0.3, step: 0.02, value: s.load, format: v => v.toFixed(2) + ' N·m' }, v => { s.load = v; }), cd = choice('طرفا البطارية', [[1, 'عادي'], [-1, 'معكوس']], s.dir, v => { s.dir = +v; });
  return {
    el, controls: [cv, cl, cd],
    set(o) { Object.assign(s, o); cv.set(s.v); cl.set(s.load); cd.set(s.dir); },
    frame(dt) {
      const stall = K * s.v < s.load, end = stall ? 0 : (s.v - s.load / K) / K * s.dir; om += (end - om) * Math.min(1, dt * 2.5);
      const E = K * Math.abs(om), I = Math.max(0, s.v - E); a = (a + om * dt / 60) % TAU; ph += dt * I * 14 * s.dir;
      for (const n of el.querySelectorAll('.rt')) n.setAttribute('transform', `rotate(${(a * 360 / TAU).toFixed(1)} ${C})`);
      const up = sin(a) >= 0, p = 68;   // الجانب الأيمن تياره × دائمًا، والتبديل حين يعبر الملف خط التعادل
      [['.s1', 1], ['.s2', -1]].forEach(([q, k]) => put(el, q, { x: (C[0] + k * p * sin(a)).toFixed(1), y: (C[1] - k * p * cos(a) + 9).toFixed(1) }));
      const m = I > 0.02, top = (s.dir > 0) === up; text(el, { '.s1': m ? (top ? '×' : '•') : '', '.s2': m ? (top ? '•' : '×') : '', '.pl': s.dir > 0 ? '+' : '−', '.mi': s.dir > 0 ? '−' : '+', '.nn': `${Math.round(Math.abs(om) * 60 / TAU)} rpm`, '.ii': `I = ${fmt(I, 'A')}`, '.ee': `E = ${E.toFixed(1)} V`, '.pp': `P = ${fmt(Math.abs(om) * Math.min(s.load, K * I), 'W')}`,
        '.st': !s.v ? 'بلا جهد لا يدور' : stall ? 'الحمل أكبر من عزمه: توقف وتياره في أقصاه' : s.load > 0.15 ? 'حمل كبير: يبطؤ ويسحب تيارًا أكبر' : 'يدور، وجهده العكسي يحد التيار' });
      put(el, '.ar', { d: Math.abs(om) < 1 ? '' : s.dir > 0 ? 'M180 44Q230 22 280 44m-14 -14l14 14l-18 6' : 'M280 44Q230 22 180 44m14 -14l-14 14l18 6' }); flow(el, ph, m);
    },
  };
}
