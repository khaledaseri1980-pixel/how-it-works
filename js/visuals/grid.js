// رحلة 100 ميغاواط على خط طوله 100 كم مقاومته 3Ω للطور. الفقد = 3·I²·R، وI = P/(√3·V·cosφ) مع cosφ = 1.
import { $, choice } from '../ui.js';
import { board, flow, put, text } from './kit.js';

const P = 100e6, R = 3;
const tower = x => `<path d="M${x - 24} 190L${x} 60L${x + 24} 190M${x - 34} 92H${x + 34}M${x - 28} 118H${x + 28}M${x - 14} 136L${x + 19} 163M${x + 14} 136L${x - 19} 163" stroke="var(--draw)" stroke-width="3"/>`;
const tr = (x, y, r = 17) => `<circle cx="${x - r * 0.6}" cy="${y}" r="${r}" stroke="var(--draw)" stroke-width="4"/><circle cx="${x + r * 0.6}" cy="${y}" r="${r}" stroke="var(--or)" stroke-width="4"/>`;

export default function () {
  const s = { kv: 380 };
  let t = 0;
  const el = board('الطريق من محطة التوليد إلى البيت مرورًا بمحولات وأبراج', `
    <g data-part="plant"><path class="cab" d="M20 190V130H92V190zM30 130L36 74H52L56 130M64 130L70 86H84L88 130"/><text class="sm" x="56" y="214" text-anchor="middle">توليد</text></g>
    <g data-part="stepup">${tr(134, 150)}<text class="sm" x="134" y="214" text-anchor="middle">رفع</text></g>
    <g data-part="tower">${tower(236)}${tower(372)}<path class="wire" d="M160 150Q180 110 206 92Q304 122 404 92Q440 112 466 150"/><path class="ln wire dotflow ci" d="M160 150Q180 110 206 92Q304 122 404 92Q440 112 466 150"/><text class="mid kv" x="304" y="36" text-anchor="middle"></text></g>
    <g data-part="substation">${tr(496, 150)}<text class="sm" x="496" y="214" text-anchor="middle">خفض</text></g>
    <path class="wire" d="M524 150H584V262H480M92 150H106"/><path class="wire dotflow ci" d="M524 150H584V262H480"/><text class="sm" x="574" y="250" text-anchor="end">13.8 kV</text>
    <g data-part="street">${tr(450, 262)}<text class="sm" x="450" y="300" text-anchor="middle">محول الحي</text></g>
    <path class="wire" d="M422 262H330"/><path class="wire dotflow ci" d="M422 262H330"/><text class="sm" x="376" y="250" text-anchor="middle">400 V</text>
    <g data-part="home"><path class="cab" d="M236 300V250L282 216L328 250V300z"/><rect x="270" y="266" width="24" height="34" class="gold"/><text class="sm" x="224" y="284" text-anchor="end">230 V للمقبس</text></g>
    <g data-part="loss"><text x="20" y="338">من كل 100 ميغاواط:</text><rect x="20" y="350" width="600" height="30" rx="4" fill="var(--steel2)" stroke="var(--draw)"/><rect class="ls" x="20" y="350" height="30" rx="4" fill="var(--bad)"/><text class="mid pi" x="20" y="410"></text><text class="mid pl" x="20" y="434"></text></g>`);
  const c = choice('جهد خط النقل', [[33, '33 kV'], [132, '132 kV'], [380, '380 kV']], s.kv, v => { s.kv = +v; });
  return {
    el, controls: [c],
    set(o) { Object.assign(s, o); c.set(s.kv); },
    frame(dt) {
      t += dt; const I = P / (Math.sqrt(3) * s.kv * 1e3), L = 3 * I * I * R, k = L / P;
      flow(el, t * 40); put(el, '.ls', { width: Math.max(2, 600 * k).toFixed(1) }); $('.ln', el).style.strokeWidth = 5 + Math.min(9, I / 170);
      text(el, { '.kv': `${s.kv} kV`, '.pi': `التيار في كل سلك: ${Math.round(I)} A`, '.pl': `يضيع حرارة: ${(k * 100).toFixed(1)} %` });
    },
  };
}
