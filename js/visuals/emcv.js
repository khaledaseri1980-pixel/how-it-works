// مغير تردد يشوش على حساس. ثلاثة أماكن للعلاج: المصدر والطريق والضحية.
import { $, choice } from '../ui.js';
import { board, curve, put, TAU, text } from './kit.js';

const F = { no: ['لا علاج', 1, 'السلكان متجاوران والقراءة تقفز'], far: ['إبعاد', 0.35, 'مسافة ومجرى منفصل: أرخص علاج'], twist: ['جدل', 0.3, 'السلكان يلتقطان الشيء نفسه فيلغيه الطرح'], shield: ['درع مؤرض', 0.15, 'الدرع يأخذ التشويش إلى الأرض'], filter: ['مرشح عند المصدر', 0.25, 'أمسكنا التشويش قبل أن يخرج'], all: ['الجميع معًا', 0.03, 'قراءة نظيفة'] };
export default function () {
  const s = { f: 'no' }; let t = 0, n = 1, gap = 0;
  const el = board('مغير تردد يشوش على سلك حساس', `
    <g data-part="src"><rect x="30" y="40" width="112" height="106" rx="9" fill="var(--or)" stroke="var(--draw)" stroke-width="4"/><path class="pw" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="86" y="172" text-anchor="middle">المصدر</text></g>
    <g data-part="cable"><path d="M142 92H470" stroke="var(--draw)" stroke-width="9"/><circle cx="502" cy="92" r="32" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="502" y="99" text-anchor="middle">M</text><g class="fl"><rect x="156" y="68" width="60" height="48" rx="6" fill="var(--ok,#1f9d61)" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="186" y="99" text-anchor="middle" style="fill:#fff">LC</text></g></g>
    <g data-part="path" class="wv" stroke="var(--bad)" stroke-width="4">${[0, 1, 2, 3].map(i => `<path class="w${i}"/>`).join('')}</g>
    <g class="mv"><g data-part="victim"><path class="sh" stroke="var(--steel)" stroke-width="30" stroke-linecap="round" d="M120 212H440"/><path class="s1" stroke="var(--blue)" stroke-width="5"/><path class="s2" stroke="var(--draw)" stroke-width="5"/><path class="gn" d="M440 212H456V240M442 240H470M448 248H464" stroke="var(--ok,#1f9d61)" stroke-width="4"/><rect x="36" y="186" width="76" height="52" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><circle cx="74" cy="212" r="12" fill="var(--blue)"/><text class="mid" x="74" y="264" text-anchor="middle">الحساس</text></g></g>
    <g data-part="read"><rect x="482" y="186" width="136" height="104" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><path class="rd" stroke="var(--blue)" stroke-width="3.5"/><text class="mid vv" x="550" y="280" text-anchor="middle"></text></g>
    <text class="big m1" x="320" y="356" text-anchor="middle"></text><text class="mid m2" x="320" y="402" text-anchor="middle"></text>`);
  const cf = choice('العلاج', Object.entries(F).map(([a, b]) => [a, b[0]]), s.f, v => { s.f = v; });
  return {
    el, controls: [cf],
    set(o) { Object.assign(s, o); cf.set(s.f); },
    frame(dt) {
      t += dt; const f = F[s.f], is = k => s.f === k || s.f === 'all'; n += (f[1] - n) * Math.min(1, dt * 4); gap += ((is('far') ? 26 : 0) - gap) * Math.min(1, dt * 5);
      let d = 'M44 92'; for (let i = 0; i < 6; i++) d += `V${i % 2 ? 72 : 112}h${i % 3 ? 10 : 18}`; put(el, '.pw', { d }); put(el, '.mv', { transform: `translate(0 ${gap.toFixed(1)})` });
      for (let i = 0; i < 4; i++) { const q = (t * 1.1 + i / 4) % 1, y = 108 + q * (74 + gap), w = 26 + q * 46; put(el, '.w' + i, { d: `M${300 - w} ${y}q${w} ${16} ${2 * w} 0` }); $('.w' + i, el).style.opacity = (1 - q) * (is('filter') ? 0.15 : 0.8); }
      const tw = is('twist'), P = g => { let r = ''; for (let i = 0; i <= 82; i++) r += `${i ? 'L' : 'M'}${112 + i * 4.51} ${(212 + g * (tw ? 7 * Math.cos(i * 0.55) : 7)).toFixed(1)}`; return r; }; put(el, '.s1', { d: P(1) }); put(el, '.s2', { d: P(-1) });
      $('.sh', el).style.opacity = is('shield') ? 1 : 0; $('.gn', el).style.opacity = is('shield') ? 1 : 0; $('.fl', el).style.opacity = is('filter') ? 1 : 0;
      const z = q => (Math.sin(q * 310 + t * 43) + Math.sin(q * 173 - t * 61) + Math.sin(q * 97 + t * 29)) / 3 * n; put(el, '.rd', { d: curve(490, 224, 120, 26, q => 0.35 * Math.sin(q * TAU - t) * 0.4 + z(q), 120) });
      text(el, { '.vv': `${(25 + z(Math.floor(t * 5) / 7) * 14).toFixed(1)}°C`, '.m1': f[0], '.m2': f[2] });
    },
  };
}
