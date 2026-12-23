// توربين الرياح: سرعة الريح وزاوية الشفرة ومنحنى القدرة.
import { $, slider, choice } from '../ui.js';
import { board, put, sin, cos, text, TAU } from './kit.js';

// آلة تعليمية: قطر 100 م وقدرة 3 ميغاواط، تبدأ عند 3 وتبلغ القدرة الكاملة قرب 12.5 وتتوقف عند 25 م/ث
const power = v => v < 3 || v > 25 ? 0 : Math.min(3000, 0.5 * 1.225 * Math.PI * 2500 * v ** 3 * 0.32 / 1000);
export default function () {
  const s = { v: 8, y: 'on' }; let t = 0, a = 0;
  const X = v => 350 + v * 8.6, Y = p => 220 - p / 3000 * 160; let d = ''; for (let v = 0; v <= 30; v += 0.25) d += `${d ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(power(v)).toFixed(1)}`;
  const el = board('توربين رياح ومنحنى قدرته', `
    <g data-part="wind" stroke="var(--blue)" stroke-width="4" class="wl">${[50, 100, 150, 200].map(() => '<path/>').join('')}</g>
    <g data-part="tower"><path d="M196 250L204 112H212L220 250z" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/></g>
    <g class="nac"><g data-part="nacelle"><rect x="196" y="92" width="62" height="28" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/></g><g data-part="blade" class="bl">${[0, 1, 2].map(() => '<path fill="var(--sheet)" stroke="var(--draw)" stroke-width="3.500"/>').join('')}</g><circle cx="196" cy="106" r="10" fill="var(--or)" stroke="var(--draw)" stroke-width="3"/></g>
    <g data-part="curve"><path d="M350 36V220H612" stroke="var(--draw)" stroke-width="3"/><path d="${d}" stroke="var(--or)" stroke-width="5"/><circle class="pt" r="9" fill="var(--blue)" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="358" y="32">MW</text><text class="mid" x="612" y="272" text-anchor="end">m/s</text>${[3, 12.5, 25].map(v => `<text class="mid" x="${X(v)}" y="248" text-anchor="middle">${v}</text>`).join('')}</g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const cv = slider('سرعة الريح', 'm/s', 0, 30, 0.5, s.v, v => { s.v = +v; }), cy = choice('الرأس', [['on', 'يواجه الريح'], ['off', 'منحرف 60°']], s.y, v => { s.y = v; });
  return {
    el, controls: [cv, cy],
    set(o) { Object.assign(s, o); cv.set(s.v); cy.set(s.y); },
    frame(dt) {
      t += dt; const off = s.y === 'off', v = off ? s.v * 0.5 : s.v, p = power(v), stop = s.v > 25; a += dt * (p > 0 ? Math.min(1.6, 0.5 + v / 11) : v < 3 ? v * 0.05 : 0.02);
      [...el.querySelectorAll('.wl path')].forEach((n, i) => { const x = (t * s.v * 14 + i * 47) % 150; n.setAttribute('d', s.v ? `M${x - 10} ${50 + i * 50}H${x + 24 + s.v}` : 'M0 0'); });
      const w = off ? 0.5 : 1, pitch = stop ? 2 : p >= 3000 ? 5 : 9; [...el.querySelectorAll('.bl path')].forEach((n, i) => { const q = a + i * TAU / 3, c = cos(q), k = sin(q), P = (r, o) => `${(196 + w * (r * k + o * c)).toFixed(1)} ${(106 - r * c + o * k).toFixed(1)}`; n.setAttribute('d', `M${P(8, -4)}L${P(30, -pitch)}L${P(88, 0)}L${P(30, 3)}L${P(8, 4)}z`); });
      put(el, '.pt', { cx: X(v), cy: Y(p) }); $('.m1', el).style.fill = stop ? 'var(--bad)' : '';
      text(el, { '.m1': stop ? 'عاصفة: توقف لحماية نفسه' : p === 0 ? 'الريح أضعف من أن تدير الحمل' : p >= 3000 ? 'القدرة كاملة: 3.00 MW' : `القدرة ${(p / 1000).toFixed(2)} MW`, '.m2': stop ? 'تدور الشفرات على محورها فلا تدفعها الريح' : p >= 3000 ? 'الريح أقوى، والشفرات تميل لتترك الزائد يمر' : off ? 'الرأس منحرف، فلا يصله إلا جزء من الريح' : p ? 'ضاعف سرعة الريح تجد القدرة ثمانية أضعاف' : 'يبدأ التوليد من نحو 3 m/s', '.m3': 'آلة تعليمية: قطر الدوّار 100 m' });
    },
  };
}
