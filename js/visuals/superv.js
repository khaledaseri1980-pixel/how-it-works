// برّد المادة وراقب مقاومتها تسقط إلى الصفر دفعة واحدة، والمغناطيس يرتفع.
import { choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

const M = { hg: ['زئبق', 4.2], nb: ['NbTi', 9.5], mg: ['MgB2', 39], yb: ['YBCO', 92], cu: ['نحاس', 0] };
export default function () {
  const s = { m: 'yb', T: 120 }; let t = 0, y = 0;
  const el = board('مقاومة المادة مع الحرارة ومغناطيس فوقها', `
    <g data-part="curve"><path d="M70 30V250H380" stroke="var(--draw)" stroke-width="3"/><text x="70" y="22" text-anchor="middle">المقاومة</text><path class="n2" stroke="var(--blue)" stroke-width="2" stroke-dasharray="6 6"/><text x="0" y="272" class="nt" text-anchor="middle" style="fill:var(--blue)">77 K</text><path class="rc" stroke="var(--or)" stroke-width="5"/><circle class="pt" r="9" fill="var(--draw)"/></g>
    <g data-part="mag" class="mg"><rect x="-44" y="-14" width="44" height="28" fill="var(--bad)" stroke="var(--draw)" stroke-width="3"/><rect x="0" y="-14" width="44" height="28" fill="var(--blue)" stroke="var(--draw)" stroke-width="3"/></g>
    <g data-part="field"><path class="fl" stroke="var(--blue)" stroke-width="2.5"/></g>
    <g data-part="disc"><rect class="dk" x="440" y="196" width="140" height="26" rx="4" stroke="var(--draw)" stroke-width="3"/><path d="M420 180V252H600V180" stroke="var(--draw)" stroke-width="4"/><path class="ln" fill="var(--blue)" opacity=".35"/></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const cm = choice('المادة', Object.entries(M).map(([a, b]) => [a, b[0]]), s.m, v => { s.m = v; }), cT = slider('الحرارة', 'K', 1, 140, 1, s.T, v => { s.T = +v; }), X = T => 70 + T / 140 * 300;
  const R = (T, tc) => T < tc ? 0 : 0.12 + 0.8 * T / 140;
  return {
    el, controls: [cm, cT],
    set(o) { Object.assign(s, o); cm.set(s.m); cT.set(s.T); },
    frame(dt) {
      t += dt; const [n, tc] = M[s.m], on = s.T < tc, Y = r => 250 - r * 210; y += ((on ? 1 : 0) - y) * Math.min(1, dt * 3); let d = `M${X(1)} ${Y(R(1, tc))}`; if (tc) d += `H${X(tc)}V${Y(R(tc, tc))}`; d += `L${X(140)} ${Y(R(140, tc))}`;
      put(el, '.rc', { d }); put(el, '.pt', { cx: X(s.T), cy: Y(R(s.T, tc)) }); put(el, '.n2', { d: `M${X(77)} 250V40` }); put(el, '.nt', { x: X(77) }); put(el, '.dk', { fill: on ? '#23324a' : 'var(--steel)' }); put(el, '.ln', { d: s.T <= 80 ? 'M422 206H598V250H422z' : 'M0 0' });
      const my = 178 - y * (62 + 4 * Math.sin(t * 2)); put(el, '.mg', { transform: `translate(510 ${my.toFixed(1)}) rotate(${(y * 6 * Math.sin(t * 1.3)).toFixed(1)})` });
      put(el, '.fl', { d: y > 0.5 ? [30, 48, 66].map(a => `M${510 - a} ${my}Q${510 - a - 26} ${192 - a * 0.1} ${510} ${190 - a * 0.05}Q${510 + a + 26} ${192 - a * 0.1} ${510 + a} ${my}`).join('') : [-44, -22, 0, 22, 44].map(a => `M${510 + a} ${my + 16}V262`).join('') });
      text(el, { '.m1': on ? 'المقاومة: صفر تمامًا' : tc ? 'موصل عادي أو رديء' : 'نحاس: تقل ولا تصير صفرًا', '.m2': `${s.T} K = ${s.T - 273} °C${tc ? `، والحد الحرج ${tc} K` : ''}`, '.m3': on ? 'تيار يدور بلا بطارية، ومجال مطرود يرفع المغناطيس' : tc > 77 ? 'النيتروجين السائل الرخيص (77 K) يكفيها' : tc ? 'تحتاج هيليومًا سائلًا أو مبردًا قويًا' : 'أفضل موصل يومي، لكنه يسخن' });
    },
  };
}
