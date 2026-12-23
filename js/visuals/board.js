// لوحة توزيع: قاطع رئيسي، RCD، وأربع دوائر. منطق الفصل: زيادة حمل، قصر، تسرب.
import { $, choice, make } from '../ui.js';
import { flow, lamp, text } from './kit.js';

const C = [['إنارة', 10, 2], ['مآخذ', 16, 9], ['مكيف', 20, 12], ['مطبخ', 20, 14]];

export default function () {
  const s = { fault: 'none' };
  let t = 0, e = 0;
  const x = i => 170 + i * 122;
  const br = (px, py, w, k, a, b) => `<g data-part="${k}" class="br ${a}"><rect class="gap" x="${px}" y="${py}" width="${w}" height="76" rx="5"/><rect class="lv" x="${px + w / 2 - 8}" y="${py + 8}" width="16" height="24" rx="3" fill="var(--or)"/><text class="sm" x="${px + w / 2}" y="${py + 64}" text-anchor="middle">${b}</text></g>`;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="لوحة توزيع بقاطع رئيسي وقاطع تسرب وأربع دوائر فرعية">
    <rect class="gap" x="10" y="10" width="620" height="292" rx="10"/>
    <path class="wire mw" d="M66 0V40M66 116V136H130V78H150M226 78H600"/><path class="wire dotflow ci" d="M66 0V40M66 116V136H130V78H150M226 78H600"/>
    ${br(28, 40, 76, 'main', 'b-main', '63 A')}${br(150, 40, 76, 'rcd', 'b-rcd', '30 mA')}
    <g data-part="busbar"><rect class="copper" x="226" y="72" width="386" height="12"/><path class="wire" d="M${x(0)} 170V140H262V84"/>${[1, 2, 3].map(i => `<path class="wire" d="M${x(i)} 84V170"/>`).join('')}</g>
    ${C.map((c, i) => br(x(i) - 34, 170, 68, 'branch', 'b' + i, c[1] + ' A')).join('')}
    <g data-part="earth"><rect x="30" y="270" width="580" height="12" fill="var(--p1)"/><text class="sm" x="34" y="262">PE</text></g>
    <g data-part="loads">${C.map((c, i) => `<path class="wire" d="M${x(i)} 246V324"/>${lamp(x(i), 344, 'l' + i, 20)}<text class="sm" x="${x(i)}" y="396" text-anchor="middle">${c[0]}</text><text class="a${i}" x="${x(i)}" y="424" text-anchor="middle"></text>`).join('')}</g>
    <text class="mid ti" x="20" y="344"></text></svg>`);
  const cf = choice('الحالة', [['none', 'طبيعي'], ['over', 'زيادة حمل'], ['short', 'قصر'], ['leak', 'تسرب']], s.fault, v => { s.fault = v; e = 0; });
  return {
    el, controls: [cf],
    set(o) { Object.assign(s, o); e = 0; cf.set(s.fault); },
    frame(dt) {
      t += dt; e += dt;
      const over = s.fault === 'over', off3 = over && e > 3.5, off1 = s.fault === 'short' && e > 0.5, rcd = s.fault === 'leak' && e > 1, I = C.map((c, i) => rcd ? 0 : i === 1 && s.fault === 'short' ? (off1 ? 0 : 900) : i === 3 && over ? (off3 ? 0 : 29) : c[2]);
      const tot = I.reduce((a, b) => a + b, 0), st = { 'b-main': true, 'b-rcd': !rcd, b0: true, b1: !off1, b2: true, b3: !off3 };
      for (const k in st) { const g = $('.' + k, el), l = $('.lv', g); l.setAttribute('transform', st[k] ? '' : 'translate(0 10)'); l.style.fill = st[k] ? '' : 'var(--p0)'; $('.gap', g).style.fill = st[k] ? '' : 'color-mix(in srgb,var(--p0) 22%,var(--sheet))'; }
      I.forEach((a, i) => { $(`.l${i} .glow`, el).style.opacity = a ? 0.75 : 0; $('.a' + i, el).textContent = a + ' A'; });
      flow(el, t * Math.min(200, 20 + tot), tot > 0);
      text(el, { '.ti': `Σ ${tot} A` });
    },
  };
}
