// مغيّر تردد: جسر تقويم، ناقل مستمر 565V، ثم تعديل عرض النبضة PWM. نسبة V/f ثابتة حتى 50Hz.
import { make, slider } from '../ui.js';
import { TAU, ar, curve, put, sin, text } from './kit.js';

const G = { x: 20, w: 400, y1: 236, y2: 372 }, WIN = 0.05, N = 40;

export default function () {
  const s = { f: 25, load: 50 };
  let t = 0, rot = 0;
  const blk = (x, k, n) => `<g data-part="${k}"><rect class="gap" x="${x}" y="24" width="120" height="66" rx="8"/><text x="${x + 60}" y="64" text-anchor="middle">${n}</text></g>`;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="مراحل مغيّر التردد وجهد PWM والتيار الناتج">
    <path class="wire" d="M0 57H20M140 57H170M290 57H320M440 57H486"/>${blk(20, 'rectifier', 'مقوّم')}${blk(170, 'bus', ar('ناقل DC'))}${blk(320, 'inverter', 'عاكس')}
    <text class="sm" x="230" y="114" text-anchor="middle">${ar('نحو 565 V')}</text>
    <g data-part="motor"><circle class="frame" cx="556" cy="86" r="66"/><g class="rt"><circle class="rcore" cx="556" cy="86" r="45"/><path stroke="var(--draw)" stroke-width="6" d="M556 46V126M516 86H596"/></g><text class="big rp" x="556" y="190" text-anchor="middle"></text></g>
    <g data-part="pwm" class="graph"><text class="sm" x="${G.x}" y="156">${ar('جهد PWM بين طورين')}</text><path class="ax" d="M${G.x} ${G.y1}H${G.x + G.w}"/><path class="pw" fill="none" stroke="var(--blue)" stroke-width="1.500"/></g>
    <g data-part="current" class="graph"><text class="sm" x="${G.x}" y="316">تيار المحرك</text><path class="ax" d="M${G.x} ${G.y2}H${G.x + G.w}"/><path class="crv"/></g>
    <g data-part="ratio"><text class="mid ff" x="456" y="262"></text><text class="mid vv" x="456" y="296"></text><text class="mid rr" x="456" y="330"></text><text class="mid tt" x="456" y="364"></text></g></svg>`);
  const sf = slider({ label: 'التردد', min: 5, max: 80, step: 1, value: s.f, unit: 'Hz' }, v => { s.f = v; });
  const sl = slider({ label: 'الحمل', min: 0, max: 100, step: 5, value: s.load, format: v => v + ' %' }, v => { s.load = v; });
  return {
    el, controls: [sf, sl],
    set(o) { Object.assign(s, o); sf.set(s.f); sl.set(s.load); },
    frame(dt) {
      t += dt * 0.012; const V = Math.min(400, 400 * s.f / 50), m = V / 400, w = TAU * s.f, sync = 60 * s.f / 2, slip = 60 * 50 / 2 * 0.03 * s.load / 100, n = Math.max(0, sync - slip), T = s.f > 50 ? 100 * (50 / s.f) ** 2 : 100;
      rot = (rot + n * dt * 0.5) % 360; put(el, '.rt', { transform: `rotate(${rot.toFixed(1)} 556 86)` });
      let d = `M${G.x} ${G.y1}`; const cell = G.w / N;
      for (let i = 0; i < N; i++) { const v = m * sin(w * (t + (i + 0.5) / N * WIN)), h = 52 * Math.sign(v), b = cell * Math.abs(v), x = G.x + i * cell + (cell - b) / 2; if (b > 0.4) d += `H${x.toFixed(1)}V${G.y1 - h}H${(x + b).toFixed(1)}V${G.y1}`; }
      put(el, '.pw', { d: d + `H${G.x + G.w}` });
      const A = 0.35 + 0.6 * s.load / 100; put(el, '.crv', { d: curve(G.x, G.y2, G.w, 48 * A, u => sin(w * (t + u * WIN) - 0.6) + 0.05 * sin(TAU * u * N), 260) });
      text(el, { '.rp': Math.round(n) + ' rpm', '.ff': `f = ${s.f} Hz`, '.vv': `V = ${Math.round(V)} V`, '.rr': `V/f = ${(V / s.f).toFixed(1)}`, '.tt': `أقصى عزم: ${Math.round(T)} %` });
    },
  };
}
