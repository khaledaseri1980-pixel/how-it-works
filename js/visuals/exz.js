// خزان وقود تحيط به أبخرة، وجهاز نضعه في منطقة. هل تصير الشرارة انفجارًا؟
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const E = { std: ['جهاز عادي', 9], n: ['فئة 3G', 2], d: ['Ex d علبة متينة', 1], i: ['Ex ia طاقة ضئيلة', 0] }, POS = { 0: [150, 150], 1: [272, 96], 2: [392, 170], 9: [540, 170] };
export default function () {
  const s = { e: 'std', z: '1' }; let t = 0, k = 0;
  const el = board('خزان وقود ومناطق الأبخرة حوله وجهاز كهربائي', `
    <g data-part="z2"><path d="M50 290V60a24 24 0 0 1 24 -24H430a24 24 0 0 1 24 24V290z" fill="#f0c000" opacity=".16"/><text class="mid" x="410" y="66" text-anchor="middle">2</text></g>
    <g data-part="z1"><path d="M66 290V74H330V290z" fill="var(--or)" opacity=".22"/><text class="mid" x="310" y="66" text-anchor="middle">1</text></g>
    <g data-part="z0"><rect x="84" y="110" width="140" height="176" rx="10" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><rect x="88" y="206" width="132" height="76" fill="var(--blue)" opacity=".55"/><rect x="88" y="114" width="132" height="92" fill="var(--bad)" opacity=".28"/><path d="M140 110V84h28v26" stroke="var(--draw)" stroke-width="5"/><text class="mid" x="108" y="136" text-anchor="middle">0</text><text class="mid" x="154" y="252" text-anchor="middle">وقود</text></g>
    <g class="vp" fill="var(--or)">${[0, 1, 2, 3, 4, 5].map(i => `<circle r="${5 + i % 3 * 2}"/>`).join('')}</g>
    <g data-part="safe"><path d="M36 290H606" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="540" y="66" text-anchor="middle">منطقة آمنة</text></g>
    <g data-part="dev" class="dv"><rect class="bx" x="-28" y="-28" width="56" height="56" rx="7" stroke="var(--draw)"/><path class="sp" stroke="#ffd23d" stroke-width="5" d="M-8 -14L6 -3L-6 3L9 15"/></g>
    <g data-part="label"><path d="M512 236h56l14 22l-14 22h-56l-14 -22z" fill="#f0c000" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="540" y="265" text-anchor="middle" style="fill:#10233f">Ex</text></g>
    <circle class="bm" fill="var(--bad)"/><circle class="bm2" fill="#ffd23d"/>
    <text class="big m1" x="320" y="350" text-anchor="middle"></text><text class="mid m2" x="320" y="396" text-anchor="middle"></text>`);
  const ce = choice('الجهاز', Object.entries(E).map(([a, b]) => [a, b[0]]), s.e, v => { s.e = v; k = 0; }), cz = choice('مكانه', [['0', 'المنطقة 0'], ['1', 'المنطقة 1'], ['2', 'المنطقة 2'], ['9', 'آمنة']], s.z, v => { s.z = v; k = 0; });
  return {
    el, controls: [ce, cz],
    set(o) { Object.assign(s, o); s.z = String(s.z); ce.set(s.e); cz.set(s.z); k = 0; },
    frame(dt) {
      t += dt; k += dt; const z = +s.z, ok = z === 9 || E[s.e][1] <= z, b = ok ? 0 : Math.max(0, Math.min(1, (k - 0.7) * 2.5)) * (k < 2.6 ? 1 : 0.35), [x, y] = POS[z];
      put(el, '.dv', { transform: `translate(${x} ${y})` }); put(el, '.dv .bx', { 'stroke-width': s.e === 'd' ? 11 : 3 }); $('.dv .bx', el).style.fill = ok ? 'color-mix(in srgb,var(--ok,#1f9d61) 40%,var(--sheet))' : 'color-mix(in srgb,var(--bad) 40%,var(--sheet))';
      $('.sp', el).style.opacity = t % 1 < 0.35 ? (s.e === 'i' ? 0.25 : 1) : 0; put(el, '.bm', { cx: x, cy: y, r: (b * 130).toFixed(0) }); put(el, '.bm2', { cx: x, cy: y, r: (b * 74).toFixed(0) }); $('.bm', el).style.opacity = b * 0.45; $('.bm2', el).style.opacity = b * 0.7;
      el.querySelectorAll('.vp circle').forEach((c, i) => { const q = (t * 0.25 + i / 6) % 1; c.setAttribute('cx', (154 + Math.sin(i * 2.1) * 20 + q * (i % 2 ? 180 : 70)).toFixed(0)); c.setAttribute('cy', (84 - Math.sin(q * 3) * 30 + q * q * 170).toFixed(0)); c.style.opacity = 0.6 * (1 - q); });
      text(el, { '.m1': ok ? (z === 9 ? 'لا أبخرة هنا' : 'مسموح') : 'انفجار!', '.m2': ok ? (z === 9 ? 'أي جهاز سليم يصلح' : s.e === 'i' ? 'شرارته أضعف من أن تشعل' : s.e === 'd' ? 'الانفجار يبقى داخل العلبة' : 'الأبخرة نادرة وهو لا يشرر عادة') : s.e === 'std' ? 'شرارة عادية وجدت بخارًا وهواء' : 'مستوى حمايته أقل من المطلوب هنا' }); $('.m1', el).style.fill = ok ? '' : 'var(--bad)';
    },
  };
}
