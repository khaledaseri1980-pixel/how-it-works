// شاشة راسم إشارة 10×8 مربعات. الإشارة جيبية 230V/60Hz مخفضة عبر مجس ×100 أو إشارة منطقية.
import { $, choice, fmt, make, slider } from '../ui.js';
import { TAU, put, sin, text } from './kit.js';

const X = 24, Y = 24, D = 44, VD = [0.5, 1, 2, 5], TD = [0.001, 0.002, 0.005, 0.01];
const SIG = { sin: { f: 60, vpp: 8, y: p => sin(TAU * p) }, sq: { f: 100, vpp: 5, y: p => ((p % 1) + 1) % 1 < 0.5 ? 1 : -1 }, rip: { f: 120, vpp: 1.2, y: p => { const q = ((p % 1) + 1) % 1; return q < 0.2 ? -1 + q * 10 : 1 - (q - 0.2) * 2.5; } } };

export default function () {
  const s = { sig: 'sin', vd: 1, td: 2, trig: true };
  let t = 0;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="شاشة راسم إشارة ومقابضه">
    <rect class="frame" x="6" y="6" width="628" height="428" rx="14"/>
    <g data-part="screen"><rect x="${X}" y="${Y}" width="${10 * D}" height="${8 * D}" rx="4" fill="#07131f"/><path stroke="#2c4a5e" stroke-width="1" d="${Array.from({ length: 11 }, (_, i) => `M${X + i * D} ${Y}v${8 * D}`).join('')}${Array.from({ length: 9 }, (_, i) => `M${X} ${Y + i * D}h${10 * D}`).join('')}"/><path stroke="#5d8199" stroke-width="2" d="M${X} ${Y + 4 * D}h${10 * D}M${X + 5 * D} ${Y}v${8 * D}"/></g>
    <g data-part="trace"><path class="tc" fill="none" stroke="#ffd24a" stroke-width="3" stroke-linejoin="round"/></g>
    <g data-part="trigger"><path class="tl" stroke="#ff7b3a" stroke-width="2" stroke-dasharray="5 6" d="M${X} ${Y + 4 * D}h${10 * D}"/><text class="onnavy tt" x="554" y="372" text-anchor="middle"></text></g>
    <g data-part="vertical"><circle fill="var(--steel)" cx="554" cy="84" r="36"/><path class="k1" stroke="var(--or)" stroke-width="6" d="M554 84V54"/><text class="onnavy a1" x="554" y="148" text-anchor="middle"></text></g>
    <g data-part="timebase"><circle fill="var(--steel)" cx="554" cy="226" r="36"/><path class="k2" stroke="var(--or)" stroke-width="6" d="M554 226V196"/><text class="onnavy a2" x="554" y="290" text-anchor="middle"></text></g>
    <g data-part="readout"><text class="onnavy r1" x="${X + 8}" y="412"></text><text class="onnavy r2" x="250" y="412"></text></g></svg>`);
  const cs = choice('الإشارة', [['sin', 'جيبية'], ['sq', 'مربعة'], ['rip', 'تموج مقوّم']], s.sig, v => { s.sig = v; });
  const sv = slider({ label: 'الرأسي', min: 0, max: 3, step: 1, value: s.vd, format: v => fmt(VD[v], 'V') + '/div' }, v => { s.vd = v; });
  const st = slider({ label: 'الأفقي', min: 0, max: 3, step: 1, value: s.td, format: v => fmt(TD[v], 's') + '/div' }, v => { s.td = v; });
  const ct = choice('القدح Trigger', [[true, 'مضبوط'], [false, 'غير مضبوط']], s.trig, v => { s.trig = v === 'true'; });
  return {
    el, controls: [cs, sv, st, ct],
    set(o) { Object.assign(s, o); cs.set(s.sig); sv.set(s.vd); st.set(s.td); ct.set(s.trig); },
    frame(dt) {
      t += dt; const g = SIG[s.sig], ph = s.trig ? 0 : t * 1.7, n = 700; let d = '', off = false;
      for (let i = 0; i <= n; i++) { const v = g.vpp / 2 * g.y(i / n * 10 * TD[s.td] * g.f + ph) / VD[s.vd]; if (Math.abs(v) > 4) off = true; d += `${i ? 'L' : 'M'}${(X + i / n * 10 * D).toFixed(1)} ${(Y + (4 - Math.max(-4, Math.min(4, v))) * D).toFixed(1)}`; }
      put(el, '.tc', { d }); put(el, '.k1', { transform: `rotate(${-105 + s.vd * 70} 554 84)` }); put(el, '.k2', { transform: `rotate(${-105 + s.td * 70} 554 226)` });
      $('.tl', el).style.display = s.trig ? '' : 'none';
      text(el, { '.a1': fmt(VD[s.vd], 'V') + '/div', '.a2': fmt(TD[s.td], 's') + '/div', '.tt': s.trig ? 'TRIG ✓' : 'AUTO', '.r1': off ? 'خارج الشاشة' : `Vpp = ${g.vpp} V`, '.r2': `T = ${fmt(1 / g.f, 's')}   f = ${g.f} Hz` });
    },
  };
}
