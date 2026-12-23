// دورة مسح PLC مبطّأة: قراءة المداخل ← تنفيذ البرنامج ← كتابة المخارج. البرنامج: Q0.0 = I0.1 · (I0.0 + Q0.0)
import { $, $$, choice, make } from '../ui.js';
import { ar, lamp } from './kit.js';

export default function () {
  const s = { start: false, stop: false };
  let t = 0, ph = 2, I = [0, 1], q = 0, Q = 0;
  const cell = (x, y, id, c) => `<g class="bit ${c}"><rect class="gap" x="${x}" y="${y}" width="86" height="34" rx="4"/><text x="${x + 43}" y="${y + 23}" text-anchor="middle"></text></g>`;
  const ct = (x, y, n, c) => `<path class="rung ${c}" d="M${x - 24} ${y}H${x - 9}M${x + 9} ${y}H${x + 24}M${x - 9} ${y - 13}V${y + 13}M${x + 9} ${y - 13}V${y + 13}"/><text class="sm" x="${x}" y="${y - 20}" text-anchor="middle">${n}</text>`;
  const el = make(`<svg class="visual plcv" viewBox="0 0 640 440" role="img" aria-label="متحكم منطقي مبرمج يبين صور المداخل والبرنامج والمخارج ودورة المسح">
    <g data-part="devices"><text class="sm" x="52" y="66" text-anchor="middle">${ar('تشغيل S1')}</text><g class="b1"><path class="wire" d="M20 96H34M70 96H128"/><path class="wire arm1"/></g><text class="sm" x="52" y="176" text-anchor="middle">${ar('إيقاف S0')}</text><g class="b0"><path class="wire" d="M20 206H34M70 206H128"/><path class="wire arm0"/></g></g>
    <rect class="gap" x="128" y="30" width="392" height="296" rx="10"/>
    <g data-part="inputs" class="ph0"><rect class="hl0" x="136" y="38" width="102" height="280" rx="6"/><text class="sm" x="187" y="62" text-anchor="middle">المداخل</text>${cell(144, 80, 'I0.0', 'i0')}${cell(144, 190, 'I0.1', 'i1')}</g>
    <g data-part="program" class="ph1"><rect class="hl1" x="244" y="38" width="160" height="280" rx="6"/><text class="sm" x="324" y="62" text-anchor="middle">البرنامج</text><path class="wire" d="M252 84V300M396 84V300" style="stroke-width:2"/>${ct(284, 130, 'I0.0', 'r0')}${ct(284, 216, 'Q0.0', 'r2')}${ct(334, 130, 'I0.1', 'r1')}<path class="rung" d="M252 130H260M308 130H310M358 130H364M252 216H260M308 216V130"/><path class="rung r3" d="M372 116q-10 14 0 28M388 116q10 14 0 28"/><text class="sm" x="376" y="174" text-anchor="middle">Q0.0</text></g>
    <g data-part="outputs" class="ph2"><rect class="hl2" x="410" y="38" width="102" height="280" rx="6"/><text class="sm" x="461" y="62" text-anchor="middle">المخارج</text>${cell(418, 130, 'Q0.0', 'q0')}</g>
    <g data-part="load"><path class="wire" d="M520 147H552"/>${lamp(576, 147, 'out', 22)}<text x="576" y="212" text-anchor="middle">K1</text></g>
    <g data-part="scan">${['قراءة', 'تنفيذ', 'كتابة'].map((n, i) => `<g class="st${i}"><rect class="gap" x="${128 + i * 134}" y="346" width="124" height="40" rx="20"/><text x="${190 + i * 134}" y="372" text-anchor="middle">${n}</text></g>`).join('')}<text class="sm" x="324" y="420" text-anchor="middle">الدورة الحقيقية تستغرق عادة أجزاء من الألف من الثانية إلى عشراتها</text></g></svg>`);
  const c1 = choice('ضاغط التشغيل S1', [[false, 'متروك'], [true, 'مضغوط']], false, v => { s.start = v === 'true'; });
  const c0 = choice('ضاغط الإيقاف S0', [[false, 'متروك'], [true, 'مضغوط']], false, v => { s.stop = v === 'true'; });
  const act = () => { if (ph === 0) I = [+s.start, +!s.stop]; else if (ph === 1) q = I[1] && (I[0] || q) ? 1 : 0; else Q = q; };
  const bit = (c, id, v) => { $(`.${c} text`, el).textContent = `${id} = ${v}`; $(`.${c} rect`, el).style.fill = v ? 'color-mix(in srgb,var(--or) 45%,var(--sheet))' : ''; };
  return {
    el, controls: [c1, c0],
    set(o) { for (const x of [o].flat()) { Object.assign(s, x); if (x.settle) for (let i = 0; i < 6; i++) { ph = i % 3; act(); } } c1.set(s.start); c0.set(s.stop); },
    frame(dt) {
      t += dt; if (t > 0.7) { t = 0; ph = (ph + 1) % 3; act(); }
      bit('i0', 'I0.0', I[0]); bit('i1', 'I0.1', I[1]); bit('q0', 'Q0.0', Q);
      const on = c => $$('.' + c, el), col = (c, v) => on(c).forEach(e => { e.style.stroke = v ? 'var(--or)' : 'var(--draw)'; });
      $$('.rung', el).forEach(e => { e.style.strokeWidth = 3; if (!e.style.stroke) e.style.stroke = 'var(--draw)'; }); col('r0', I[0]); col('r1', I[1]); col('r2', q); col('r3', q);
      for (let i = 0; i < 3; i++) { $('.hl' + i, el).style.fill = i === ph ? 'color-mix(in srgb,var(--blue) 14%,transparent)' : 'transparent'; $(`.st${i} rect`, el).style.fill = i === ph ? 'color-mix(in srgb,var(--blue) 30%,var(--sheet))' : ''; }
      $('.arm1', el).setAttribute('d', s.start ? 'M34 96H70' : 'M34 96L66 80'); $('.arm0', el).setAttribute('d', s.stop ? 'M34 206L66 190' : 'M34 206H70');
      $('.out .glow', el).style.opacity = Q ? 0.85 : 0;
    },
  };
}
