// معامل القدرة: حمل حثي 2kW على 230V مع مكثف تعويض. ‏S² = P² + Q².
import { $, fmt, make, slider } from '../ui.js';
import { RAD, TAU, area, curve, put, sin, text } from './kit.js';

const P = 2000, V = 230, G = { x: 40, w: 300, y: 130, h: 82 };

export default function () {
  const s = { phi: 45, qc: 0 };
  let t = 0;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="منحنيات الجهد والتيار والقدرة ومثلث القدرة">
    <g data-part="waves" class="waves"><path class="ax" d="M${G.x} 34V226M${G.x} ${G.y}H${G.x + G.w + 8}"/><path class="w p2 vv"/><path class="w p0 ii"/><text class="p2" x="${G.x + 8}" y="26">V</text><text class="p0" x="${G.x + 44}" y="26">I</text><path class="now"/></g>
    <g data-part="power" class="waves"><path class="ax" d="M${G.x} 256V424M${G.x} 372H${G.x + G.w + 8}"/><path class="pp" fill="var(--or)" opacity=".5"/><path class="pn" fill="var(--blue)" opacity=".6"/><path class="crv" /><text class="sm" x="${G.x + 8}" y="260">p = v·i</text></g>
    <g data-part="active"><path class="ta" stroke="var(--or)" stroke-width="7"/><text class="sm la" text-anchor="middle"></text></g>
    <g data-part="reactive"><path class="tr" stroke="var(--blue)" stroke-width="7"/><text class="sm lr"></text></g>
    <g data-part="capacitor"><path class="tc" stroke="var(--soft)" stroke-width="4" stroke-dasharray="6 6"/></g>
    <g data-part="apparent"><path class="ts" stroke="var(--draw)" stroke-width="5"/></g>
    <g data-part="factor"><text class="big" x="380" y="330"></text><text class="mid ss" x="380" y="362"></text><text class="mid ia" x="380" y="392"></text><text class="mid qc" x="380" y="422"></text></g></svg>`);
  const sp = slider({ label: 'زاوية الحمل φ', min: 0, max: 60, step: 1, value: s.phi, format: v => v + '°' }, v => { s.phi = v; });
  const sq = slider({ label: 'مكثف التعويض', min: 0, max: 2500, step: 100, value: s.qc, unit: 'var' }, v => { s.qc = v; });
  return {
    el, controls: [sp, sq],
    set(o) { Object.assign(s, o); sp.set(s.phi); sq.set(s.qc); },
    frame(dt) {
      t = (t + dt * 0.25) % 1;
      const ql = P * Math.tan(s.phi * RAD), q = ql - s.qc, S = Math.hypot(P, q), I = S / V, a = Math.atan2(q, P);
      put(el, '.now', { d: `M${G.x + t * G.w} 40V420` });
      const sig = s.phi + '|' + s.qc; if (el.sig === sig) return; el.sig = sig;
      const v = u => sin(2 * TAU * u), i = u => sin(2 * TAU * u - a) * Math.min(1, I / 18), p = u => v(u) * i(u);
      put(el, '.vv', { d: curve(G.x, G.y, G.w, G.h, v) }); put(el, '.ii', { d: curve(G.x, G.y, G.w, G.h, i) });
      put(el, '.pp', { d: area(G.x, 372, G.w, 104, u => Math.max(0, p(u))) }); put(el, '.pn', { d: area(G.x, 372, G.w, 104, u => Math.min(0, p(u))) }); put(el, '.crv', { d: curve(G.x, 372, G.w, 104, p) });
      const x = 400, y = 186, k = 150 / 2000, k2 = 140 / 3470, X = x + P * k, Y = y - q * k2, YL = y - ql * k2;
      put(el, '.ta', { d: `M${x} ${y}H${X}` }); put(el, '.tr', { d: `M${X} ${y}V${Y}` }); put(el, '.ts', { d: `M${x} ${y}L${X} ${Y}` }); put(el, '.tc', { d: s.qc ? `M${X + 10} ${YL}V${Y}` : '' });
      put(el, '.la', { x: (x + X) / 2, y: q < 0 ? y - 12 : y + 24 }).textContent = 'P = 2 kW'; put(el, '.lr', { x: X + 18, y: Math.min(y - 4, (y + Y) / 2 + 5) }).textContent = 'Q';
      text(el, { '.big': `cosφ = ${Math.cos(a).toFixed(2)}`, '.ss': 'S = ' + fmt(S, 'VA'), '.ia': 'I = ' + fmt(I, 'A'), '.qc': `Q = ${fmt(Math.abs(q), 'var')}${q < -20 ? ' (سعوي)' : ''}` });
    },
  };
}
