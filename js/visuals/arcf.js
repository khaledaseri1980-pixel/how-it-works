// كابل تالف وثلاثة حراس: قاطع عادي، وقاطع تسرب، وكاشف القوس. من يرى أي عطل؟
import { $, choice } from '../ui.js';
import { board, curve, lamp, put, sin, TAU, text } from './kit.js';

// [الاسم، ما يحدث، قاطع، تسرب، قوس]، والقيم: 1 يفصل، 0 لا يرى، 2 ربما
const F = { ok: ['سليم', 'التيار موجة ناعمة', 0, 0, 0], ser: ['قوس على التوالي', 'سلك واحد شبه مقطوع، والتيار ليس زائدًا', 0, 0, 1], par: ['قوس بين سلكين', 'عزل مهروس بين الطور والتعادل', 2, 0, 1], leak: ['تسرب إلى الأرض', 'تيار يهرب عبر الجسم المعدني', 0, 1, 0], over: ['حمل زائد', 'أجهزة كثيرة على الخط', 1, 0, 0] };
const W = [['قاطع عادي', 'MCB'], ['قاطع تسرب', 'RCD'], ['كاشف القوس', 'AFDD']];
export default function () {
  const s = { f: 'ok' }; let t = 0, k = 0;
  const el = board('كابل فيه عطل وثلاثة أجهزة حماية تبين أيها يفصل', `
    <g data-part="cable"><path d="M40 86H470M40 130H470" stroke="var(--steel)" stroke-width="22"/><path class="c1" d="M40 86H470" stroke="#8a4b1f" stroke-width="7"/><path d="M40 130H470" stroke="var(--blue)" stroke-width="7"/><text x="24" y="60">الطور</text><text x="24" y="172">التعادل</text><path class="brk" d="M246 72V100" stroke="var(--sheet)" stroke-width="9"/></g>
    <g data-part="arc"><path class="sp" stroke="var(--or)" stroke-width="4"/><circle class="ht" r="34" fill="var(--bad)"/></g>
    <g data-part="load"><path class="wire" d="M470 86H540V88M470 130H540"/>${lamp(540, 108, 'l1', 22)}<text class="mid" x="586" y="114">الحمل</text></g>
    <g data-part="wave"><rect x="372" y="176" width="244" height="104" rx="6" fill="var(--sheet)" stroke="var(--draw)" stroke-width="2"/><path d="M380 228H608" stroke="var(--rule)" stroke-width="2"/><path class="wv" stroke="var(--or)" stroke-width="3.5"/><text x="494" y="300" text-anchor="middle">شكل التيار</text></g>
    ${W.map(([n, e], i) => `<g data-part="${['mcb', 'rcd', 'afdd'][i]}" class="d${i}"><rect class="bd" x="${24 + i * 112}" y="196" width="100" height="120" rx="8" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="${74 + i * 112}" y="226" text-anchor="middle">${e}</text><rect x="${60 + i * 112}" y="240" width="28" height="44" rx="5" fill="var(--steel)"/><rect class="hd" x="${62 + i * 112}" width="24" height="20" rx="3" fill="var(--draw)"/><text class="vv" x="${74 + i * 112}" y="306" text-anchor="middle"></text><text x="${74 + i * 112}" y="338" text-anchor="middle">${n}</text></g>`).join('')}
    <text class="big m1" x="320" y="386" text-anchor="middle"></text><text class="mid m2" x="320" y="422" text-anchor="middle"></text>`);
  const cf = choice('العطل', Object.entries(F).map(([a, b]) => [a, b[0]]), s.f, v => { s.f = v; k = 0; });
  return {
    el, controls: [cf],
    set(o) { Object.assign(s, o); cf.set(s.f); k = 0; },
    frame(dt) {
      t += dt; k += dt; const f = F[s.f], arc = s.f === 'ser' || s.f === 'par', late = k > 1.6, any = late && f.slice(2).includes(1);
      const n = (a, b) => Math.sin(a * 91.7 + b * 37.3 + Math.floor(t * 14) * 12.9) * 0.5, x0 = 246;
      put(el, '.sp', { d: arc && !any ? (s.f === 'ser' ? `M232 86L240 ${86 + 18 * n(1, 1)}L247 ${86 + 22 * n(2, 1)}L260 86` : `M${x0} 90L${x0 + 18 * n(1, 2)} 100L${x0 + 22 * n(2, 3)} 114L${x0} 126`) : s.f === 'leak' && !any ? `M${x0} 86L${x0 + 12} 64L${x0 - 4} 54L${x0 + 8} 30` : 'M0 0' });
      put(el, '.ht', { cx: x0, cy: s.f === 'ser' ? 86 : 108 }); $('.ht', el).style.opacity = arc && !any ? 0.18 + 0.12 * sin(t * 20) : 0; $('.brk', el).style.opacity = s.f === 'ser' ? 1 : 0;
      put(el, '.wv', { d: curve(380, 228, 228, s.f === 'over' ? 44 : 26, q => { if (any) return 0; const a = q * TAU * 3 - t * 4, v = sin(a); return arc ? (Math.abs(v) < 0.35 ? 0 : v * (s.f === 'par' ? 1.5 : 0.9) + n(q * 40, 1) * 0.5) : v; }, 160) });
      W.forEach((_, i) => { const v = late ? f[i + 2] : 0; put(el, `.d${i} .hd`, { y: v === 1 ? 262 : 242 }); $(`.d${i} .bd`, el).style.fill = v === 1 ? 'color-mix(in srgb,var(--ok,#1f9d61) 30%,var(--sheet))' : 'var(--sheet)'; text($('.d' + i, el), { '.vv': s.f === 'ok' ? 'يراقب' : !late ? '…' : v === 1 ? 'فصل' : v === 2 ? 'ربما' : 'لا يراه' }); });
      $('.l1 .glow', el).style.opacity = any ? 0 : s.f === 'ser' ? 0.35 + 0.4 * Math.abs(n(3, 1)) * 2 : 0.85;
      text(el, { '.m1': f[0], '.m2': f[1] });
    },
  };
}
