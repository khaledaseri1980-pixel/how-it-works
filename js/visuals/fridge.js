// دورة التبريد الانضغاطية. درجتا التبخر والتكثف تتبعان الداخل والخارج، وCOP نسبة ثابتة من حد كارنو.
import { $$, choice, fmt, make, slider } from '../ui.js';
import { text } from './kit.js';

const LOOP = 'M150 120V320Q150 340 170 340H470Q490 340 490 320V120Q490 100 470 100H170Q150 100 150 120z';

export default function () {
  const s = { to: 35, ti: 24, run: 'on' };
  let t = 0, g = 1;
  const fins = x => Array.from({ length: 7 }, (_, i) => `M${x - 32} ${146 + i * 25}h64`).join('');
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="دورة تبريد من ضاغط ومكثف وصمام تمدد ومبخر">
    <rect class="hot" x="0" y="0" width="0" height="0"/><path class="pipe" fill="none" stroke="var(--steel)" stroke-width="16" d="${LOOP}"/><path class="wall" stroke="var(--soft)" stroke-width="3" stroke-dasharray="8 8" d="M320 14V54M320 182V208M320 252V280M320 372V396"/>
    <g data-part="refrigerant" class="dots">${'<circle r="6"/>'.repeat(36)}</g>
    <g data-part="condenser"><path stroke="var(--p0)" stroke-width="4" d="${fins(490)}"/><path class="air" fill="none" stroke="var(--p0)" stroke-width="3" d="M540 170h46M540 220h46M540 270h46M578 162l9 8l-9 8M578 212l9 8l-9 8M578 262l9 8l-9 8"/><text x="566" y="140" text-anchor="middle">المكثف</text></g>
    <g data-part="evaporator"><path stroke="var(--p2)" stroke-width="4" d="${fins(150)}"/><path class="air" fill="none" stroke="var(--p2)" stroke-width="3" d="M54 170h46M54 220h46M54 270h46M92 162l9 8l-9 8M92 212l9 8l-9 8M92 262l9 8l-9 8"/><text x="70" y="140" text-anchor="middle">المبخر</text></g>
    <g data-part="compressor"><circle class="frame" cx="320" cy="100" r="42"/><g class="cr"><path stroke="#fff" stroke-width="6" d="M320 74V126M294 100H346"/></g><text x="320" y="170" text-anchor="middle">الضاغط</text></g>
    <g data-part="valve"><path class="metal" d="M284 316L356 364V316L284 364z"/><text x="320" y="300" text-anchor="middle">صمام التمدد</text></g>
    <text class="mid" x="70" y="46" text-anchor="middle">الداخل</text><text class="mid ti" x="70" y="76" text-anchor="middle"></text><text class="mid" x="570" y="46" text-anchor="middle">الخارج</text><text class="mid to" x="570" y="76" text-anchor="middle"></text>
    <text class="sm te" x="150" y="372" text-anchor="middle"></text><text class="sm tc" x="490" y="372" text-anchor="middle"></text><text class="big cop" x="320" y="238" text-anchor="middle"></text><text class="mid pw" x="320" y="420" text-anchor="middle"></text></svg>`);
  const so = slider({ label: 'حرارة الخارج', min: 25, max: 50, step: 1, value: s.to, unit: '°C' }, v => { s.to = v; });
  const si = slider({ label: 'حرارة الداخل', min: 4, max: 30, step: 1, value: s.ti, unit: '°C' }, v => { s.ti = v; });
  const cr = choice('الضاغط', [['on', 'يعمل'], ['off', 'متوقف']], s.run, v => { s.run = v; });
  const path = el.querySelector('.pipe'), dots = $$('.dots circle', el);
  let L = 0;
  // المسار يبدأ من المبخر نازلًا؛ المائع يسير عكسه: مبخر ← ضاغط ← مكثف ← صمام
  const colour = (x, y) => (x > 320 || (x === 320)) ? (y < 215 ? 'var(--p0)' : 'var(--or)') : (y > 215 ? 'var(--p2)' : '#5fb8d6');
  return {
    el, controls: [so, si, cr],
    set(o) { Object.assign(s, o); so.set(s.to); si.set(s.ti); cr.set(s.run); },
    frame(dt) {
      const on = s.run === 'on'; g += ((on ? 1 : 0) - g) * Math.min(1, dt * 3); t += dt * g;
      L ||= path.getTotalLength(); const te = s.ti - 15, tc = s.to + 13, cop = 0.5 * (te + 273) / (tc - te);
      if (L) dots.forEach((d, i) => { const p = path.getPointAtLength(((i / 36 * L - t * 70) % L + L) % L); d.setAttribute('cx', p.x.toFixed(1)); d.setAttribute('cy', p.y.toFixed(1)); d.style.fill = colour(p.x, p.y); });
      el.querySelector('.cr').setAttribute('transform', `rotate(${(t * 400 % 360).toFixed(0)} 320 100)`);
      $$('.air', el).forEach(a => { a.style.opacity = on ? 1 : 0.15; });
      text(el, { '.ti': s.ti + '°C', '.to': s.to + '°C', '.te': on ? `تبخّر ${te}°C` : '', '.tc': on ? `تكثّف ${tc}°C` : '', '.cop': on ? `COP ${cop.toFixed(1)}` : 'متوقف', '.pw': on ? `3.5 kW تبريد تحتاج ${fmt(3500 / cop, 'W')}` : 'لا تنتقل الحرارة' });
    },
  };
}
