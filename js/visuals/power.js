// القدرة معدل، والطاقة مساحة: ‏E = P × t. عدّاد يدور قرصه بسرعة تتناسب مع القدرة.
import { choice, fmt, make, slider } from '../ui.js';
import { flow, put, text } from './kit.js';

const V = 230, PMAX = 3000, G = { x: 70, y: 400, w: 520, h: 150 };

export default function () {
  const s = { p: 1500, h: 6 };
  let t = 0, turn = 0;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="جهاز وعدّاد كهرباء ومخطط يبين الطاقة كمساحة بين القدرة والزمن">
    <g data-part="source"><path class="wire" d="M20 70H90M190 70H330M330 170H190M90 170H20"/><path class="wire dotflow ci" d="M20 70H90M190 70H330M330 170H190M90 170H20"/><text x="20" y="56">230 V</text></g>
    <g data-part="meter"><rect class="gap" x="90" y="34" width="100" height="164" rx="8"/><rect class="lcd" x="100" y="46" width="80" height="34" rx="3"/><text class="kwh" x="140" y="69" text-anchor="middle" style="fill:#10233f"></text><ellipse class="steel" cx="140" cy="126" rx="38" ry="11"/><path class="mark" stroke="var(--or)" stroke-width="5"/><text class="sm" x="140" y="176" text-anchor="middle">kWh</text></g>
    <g data-part="load"><rect class="gap" x="330" y="46" width="120" height="148" rx="8"/><path class="coilp" fill="none" stroke-width="6" d="M350 80h70q14 0 14 14t-14 14h-56q-14 0 -14 14t14 14h56q14 0 14 14"/><rect class="heat" x="330" y="46" width="120" height="148" rx="8"/></g>
    <g data-part="power"><text class="big" x="474" y="100"></text><text class="mid amps" x="474" y="134"></text></g>
    <g data-part="energy"><rect class="ar" fill="var(--or)" opacity=".35" stroke="var(--or)" stroke-width="2"/><text class="mid e" y="0" text-anchor="middle"></text></g>
    <g data-part="energy" class="graph"><path class="ax" d="M${G.x} ${G.y - G.h - 8}V${G.y}H${G.x + G.w + 8}"/><text x="${G.x - 10}" y="${G.y - G.h + 4}" text-anchor="end">P</text>${[0, 6, 12, 18, 24].map(h => `<text class="sm" x="${G.x + h / 24 * G.w}" y="${G.y + 24}" text-anchor="middle">${h} h</text>`).join('')}</g></svg>`);
  const sp = slider({ label: 'قدرة الجهاز', min: 10, max: PMAX, step: 10, value: s.p, unit: 'W' }, v => { s.p = v; dev.set(''); });
  const sh = slider({ label: 'ساعات التشغيل في اليوم', min: 0, max: 24, step: 0.5, value: s.h, format: v => v + ' h' }, v => { s.h = v; });
  const dev = choice('جهاز', [[10, 'لمبة LED'], [150, 'شاشة'], [1500, 'مكيف'], [2500, 'سخان']], s.p, v => { s.p = +v; sp.set(s.p); });
  return {
    el, controls: [dev, sp, sh],
    set(o) { Object.assign(s, o); sp.set(s.p); sh.set(s.h); dev.set(s.p); },
    frame(dt) {
      t += dt; turn += dt * s.p / 700;
      const e = s.p * s.h / 1000, w = s.h / 24 * G.w, h = s.p / PMAX * G.h, x = Math.cos(turn);
      put(el, '.ar', { x: G.x, y: G.y - h, width: w, height: h });
      put(el, '.mark', { d: Math.sin(turn) > 0 ? `M${140 + 34 * x - 4} 132h8` : '' });
      put(el, '.coilp', { stroke: `color-mix(in srgb,#f03a17 ${Math.min(100, s.p / 25).toFixed(0)}%,var(--steel))` }); el.querySelector('.heat').style.opacity = s.p / PMAX * 0.3;
      flow(el, t * (15 + s.p / 20));
      const E = put(el, '.e', { x: Math.max(G.x + 90, G.x + w / 2), y: G.y - h - 10 }); E.textContent = `E = ${+e.toFixed(2)} kWh`;
      text(el, { '.big': fmt(s.p, 'W'), '.amps': 'I = ' + fmt(s.p / V, 'A'), '.kwh': (e * 30).toFixed(0) });
    },
  };
}
