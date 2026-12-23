// ثلاث وظائف زمنية شائعة: تأخير وصل TON، تأخير فصل TOF، نبضة TP. الخرج يُحسب ويُرسم مع الزمن الحقيقي.
import { $, choice, make, slider } from '../ui.js';
import { flow, lamp, put, text } from './kit.js';

const WIN = 12, G = { x: 120, w: 490 };

export default function () {
  const s = { type: 'ton', in: false, t: 3 };
  let now = 0, el_ = 0, out = false, was = false, run = false, buf = [];
  const row = (y, n, c) => `<g data-part="${c}"><text x="${G.x - 14}" y="${y - 12}" text-anchor="end">${n}</text><path class="gl" d="M${G.x} ${y}H${G.x + G.w}"/><path class="tr ${c}" stroke-width="3.500"/></g>`;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="مؤقت بدخل وخرج ومخطط زمني لهما">
    <g data-part="input"><path class="wire" d="M30 110H96M156 110H230"/><path class="wire dotflow ci" d="M30 110H96M156 110H230"/><circle class="term" cx="96" cy="110" r="6"/><circle class="term" cx="156" cy="110" r="6"/><path class="wire sw" style="stroke:var(--ortext);stroke-width:5"/><text x="126" y="150" text-anchor="middle">S1</text></g>
    <g data-part="clock"><rect class="gap" x="230" y="34" width="180" height="152" rx="8"/><circle class="gap" cx="320" cy="104" r="50"/><path class="pie" fill="var(--or)" opacity=".75"/><path class="wire" d="M320 104V62"/><text class="nm" x="320" y="176" text-anchor="middle"></text></g>
    <g data-part="output"><path class="wire" d="M410 110H520"/><path class="wire dotflow no" d="M410 110H520"/>${lamp(540, 110, 'out', 20)}<text x="540" y="176" text-anchor="middle">H1</text></g>
    ${row(280, 'S1', 'input')}${row(356, 'T', 'clock')}${row(420, 'H1', 'output')}<text class="sm" x="${G.x}" y="222">آخر 12 ثانية</text></svg>`);
  const ct = choice('وظيفة المؤقت', [['ton', 'تأخير وصل'], ['tof', 'تأخير فصل'], ['tp', 'نبضة']], s.type, v => { s.type = v; el_ = 0; run = false; out = false; });
  const ci = choice('الإشارة S1', [[true, 'موصولة'], [false, 'مفصولة']], s.in, v => { s.in = v === 'true'; });
  const st = slider({ label: 'الزمن المضبوط', min: 1, max: 6, step: 0.5, value: s.t, format: v => v + ' s' }, v => { s.t = v; });
  const step = dt => {
    if (s.type === 'ton') { el_ = s.in ? Math.min(s.t, el_ + dt) : 0; out = s.in && el_ >= s.t; }
    else if (s.type === 'tof') { if (s.in) { out = true; el_ = 0; } else if (out) { el_ += dt; if (el_ >= s.t) { out = false; el_ = 0; } } }
    else { if (s.in && !was && !run) { run = true; el_ = 0; } if (run) { el_ += dt; if (el_ >= s.t) { run = false; el_ = 0; } } out = run; }
    was = s.in;
  };
  const tr = (c, y, h, k) => put(el, '.tr.' + c, { d: buf.map((b, i) => `${i ? 'L' : 'M'}${(G.x + G.w - (now - b[0]) / WIN * G.w).toFixed(1)} ${(y - h * b[k]).toFixed(1)}`).join('') || 'M0 0', stroke: c === 'input' ? 'var(--blue)' : c === 'output' ? 'var(--or)' : 'var(--soft)' });
  return {
    el, controls: [ct, ci, st],
    set(o) {
      if (o.type && o.type !== s.type) { el_ = 0; run = out = false; }
      const { again, lead, ...rest } = o; Object.assign(s, rest); if (again) was = run = false; if (lead) { out = true; el_ = 0; } ct.set(s.type); ci.set(s.in); st.set(s.t);
    },
    frame(dt) {
      if (dt) { now += dt; step(dt); buf.push([now, +s.in, Math.min(1, el_ / s.t), +out]); while (buf.length && now - buf[0][0] > WIN) buf.shift(); }
      const f = Math.min(0.9999, el_ / s.t), a = f * 2 * Math.PI;
      put(el, '.pie', { d: f > 0.002 ? `M320 104V58A46 46 0 ${f > 0.5 ? 1 : 0} 1 ${320 + 46 * Math.sin(a)} ${104 - 46 * Math.cos(a)}z` : '' });
      put(el, '.sw', { d: s.in ? 'M96 110H156' : 'M96 110L148 82' }); flow(el, now * 50, s.in); el.style.setProperty('--ph', (-now * 50 % 20).toFixed(1)); el.classList.toggle('on-no', out);
      $('.out .glow', el).style.opacity = out ? 0.85 : 0;
      text(el, { '.nm': `${{ ton: 'TON', tof: 'TOF', tp: 'TP' }[s.type]} ${el_.toFixed(1)} / ${s.t} s` });
      tr('input', 280, 32, 1); tr('clock', 356, 40, 2); tr('output', 420, 32, 3);
    },
  };
}
