// مولد متزامن بقطبين: ‏f = P·n/120 والجهد يتناسب مع السرعة والإثارة. الزمن مبطّأ 100 مرة.
import { $, make, slider } from '../ui.js';
import { TAU, cos, curve, flow, lamp, put, text } from './kit.js';

const G = { x: 330, y: 330, w: 280, h: 80 }, WIN = 0.06, SLOW = 100;

export default function () {
  const s = { n: 3600, ex: 60, load: 30 };
  let a = 0, t = 0;
  const slot = (x, y, m) => `<rect class="copper" x="${x - 17}" y="${y - 13}" width="34" height="26" rx="4"/><text class="${m}" x="${x}" y="${y + 6}" text-anchor="middle" style="font-weight:700;fill:#10233f"></text>`;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="مولد بمغناطيس دوار داخل ملف ثابت وموجة الجهد الناتجة">
    <g data-part="stator"><circle class="frame" cx="156" cy="176" r="142"/><circle class="core" cx="156" cy="176" r="130"/><circle class="gap" cx="156" cy="176" r="92"/></g>
    <g data-part="coil">${slot(156, 64, 'c1')}${slot(156, 288, 'c2')}</g>
    <g data-part="rotor" class="rt"><path fill="var(--p0)" d="M156 146h64q14 30 0 60h-64z"/><path fill="var(--p2)" d="M156 146h-64q-14 30 0 60h64z"/><path fill="none" stroke="var(--copper)" stroke-width="5" d="M126 142v68M138 142v68M174 142v68M186 142v68"/><circle class="shaft" cx="156" cy="176" r="15"/><text x="208" y="183" text-anchor="middle" style="fill:#fff;font-weight:700">N</text><text x="104" y="183" text-anchor="middle" style="fill:#fff;font-weight:700">S</text></g>
    <g data-part="prime"><text class="mid rp" x="20" y="358"></text><text class="mid tq" x="20" y="392"></text></g>
    <g data-part="load"><path class="wire" d="M156 51V24H430M156 301V330H296V200H430V146"/><path class="wire" d="M430 24V60"/><path class="wire dotflow ci" d="M156 51V24H430V60M430 146V200H296V330H156V301"/>${lamp(430, 103, 'out', 30)}<path class="wire" d="M430 60V73M430 133V146"/></g>
    <g data-part="output" class="graph"><text class="big vv" x="506" y="84"></text><text class="mid ff" x="506" y="120"></text><path class="ax" d="M${G.x} ${G.y - G.h - 12}V${G.y + G.h + 12}M${G.x} ${G.y}H${G.x + G.w + 8}"/><path class="crv"/><circle class="pt" r="7"/></g></svg>`);
  const sn = slider({ label: 'سرعة الدوران', min: 1500, max: 4200, step: 50, value: s.n, unit: 'rpm' }, v => { s.n = v; });
  const se = slider({ label: 'تيار الإثارة', min: 0, max: 100, step: 5, value: s.ex, format: v => v + ' %' }, v => { s.ex = v; });
  const sl = slider({ label: 'الحمل', min: 0, max: 100, step: 5, value: s.load, format: v => v + ' %' }, v => { s.load = v; });
  return {
    el, controls: [sn, se, sl],
    set(o) { Object.assign(s, o); sn.set(s.n); se.set(s.ex); sl.set(s.load); },
    frame(dt) {
      const f = s.n / 60, E = 440 * (s.n / 3600) * Math.tanh(s.ex / 100 * 1.0), V = E * (1 - 0.002 * s.load), w = TAU * f;
      t += dt / SLOW; a = (a + w * dt / SLOW) % TAU;
      put(el, '.rt', { transform: `rotate(${(-a * 360 / TAU).toFixed(1)} 156 176)` });
      const v = cos(a - Math.PI / 2) * V;                    // أكبر جهد حين يواجه القطب الملف
      const m = Math.abs(v) < 12 ? '' : v > 0 ? '•' : '×'; text(el, { '.c1': m, '.c2': m && (m === '•' ? '×' : '•') });
      put(el, '.crv', { d: curve(G.x, G.y, G.w, G.h, u => V / 400 * Math.sin(w * u * WIN), 160) });
      const u = ((t * f) % (f * WIN)) / (f * WIN); put(el, '.pt', { cx: G.x + u * G.w, cy: G.y - G.h * V / 400 * Math.sin(w * u * WIN) });
      flow(el, Math.sin(a) * 40, s.load > 0 && V > 5); $('.out .glow', el).style.opacity = Math.min(1, (V / 230) ** 2 * (s.load ? 0.35 + s.load / 200 : 0));
      text(el, { '.vv': `${Math.round(V)} V`, '.ff': `f = ${f.toFixed(1)} Hz`, '.rp': `n = ${s.n} rpm`, '.tq': `عزم المحرّك: ${Math.round(5 + s.load * 0.95 * (V / 230) ** 2 * 3600 / s.n)} %` });
    },
  };
}
