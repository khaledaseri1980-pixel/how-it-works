// مخروط سماعة يدفع الهواء. الشدة تهبط 6 dB كلما تضاعفت المسافة في مكان مفتوح.
import { $, slider } from '../ui.js';
import { TAU, board, curve, put, sin, text } from './kit.js';

const C = 343, HOURS = db => 8 * 2 ** ((85 - db) / 3), say = h => h >= 24 ? 'لا حد عملي' : h >= 1 ? `نحو ${h.toFixed(h < 10 ? 1 : 0)} ساعة` : h * 60 >= 1 ? `نحو ${Math.round(h * 60)} دقيقة` : 'أقل من دقيقة';
export default function () {
  const s = { f: 440, db: 80, d: 1 };
  let t = 0;
  const NX = 34, NY = 7;
  const el = board('سماعة تهز ذرات الهواء حتى الأذن، وتحتها موجة الضغط', `
    <g data-part="speaker"><rect class="cab" x="20" y="50" width="70" height="170" rx="6"/><g class="cn"><path d="M58 88L92 70V200L58 182z" fill="var(--steel)" stroke="var(--draw)" stroke-width="2"/></g><rect x="30" y="112" width="28" height="46" fill="#d5362c"/></g>
    <g data-part="air">${[...Array(NX * NY)].map(() => `<circle class="pt0" r="3" fill="var(--blue)"/>`).join('')}</g>
    <g data-part="ear"><path d="M566 100q44 -14 46 34q0 26 -20 38q-6 22 -20 18q-14 -6 -4 -28M580 122q16 -2 14 18q-2 12 -14 14" stroke="var(--draw)" stroke-width="5"/></g>
    <g data-part="wave"><path class="ax" d="M100 290H560"/><path class="w wv" stroke="var(--or)"/></g>
    <g data-part="level"><rect x="100" y="352" width="460" height="18" rx="4" fill="var(--steel2)"/><rect class="lv" x="100" y="352" height="18" rx="4"/><path d="M${100 + 460 * 85 / 130} 346V376" stroke="var(--draw)" stroke-width="4"/><text class="sm" x="${100 + 460 * 85 / 130}" y="394" text-anchor="middle">85</text></g>
    <text class="mid a1" x="100" y="422"></text><text class="mid a2" x="560" y="422" text-anchor="end"></text>`), pts = [...el.querySelectorAll('.pt0')];
  const cf = slider({ label: 'التردد (الحدة)', min: 50, max: 4000, step: 10, value: s.f, format: v => v + ' Hz' }, v => { s.f = v; }), cd = slider({ label: 'الشدة عند متر', min: 40, max: 110, step: 1, value: s.db, format: v => v + ' dB' }, v => { s.db = v; }), cx = slider({ label: 'بعدك', min: 1, max: 16, step: 1, value: s.d, format: v => v + ' m' }, v => { s.d = v; });
  return {
    el, controls: [cf, cd, cx],
    set(o) { Object.assign(s, o); cf.set(s.f); cd.set(s.db); cx.set(s.d); },
    frame(dt) {
      t += dt; const n = 1.2 + 2.6 * Math.log10(s.f / 50), A = 3 + (s.db - 40) / 70 * 9, L = s.db - 20 * Math.log10(s.d), ph = u => u * n * TAU - t * 5, fade = u => 1 / (1 + (s.d - 1) * u * 0.6);
      pts.forEach((p, i) => { const u = (i % NX) / (NX - 1), y = Math.floor(i / NX); p.setAttribute('cx', (108 + u * 440 + A * fade(u) * sin(ph(u))).toFixed(1)); p.setAttribute('cy', 66 + y * 23 + (i % 2) * 5); });
      $('.cn', el).style.transform = `translateX(${(A * 0.5 * sin(-t * 5)).toFixed(1)}px)`; put(el, '.wv', { d: curve(100, 290, 460, A * 3.6, u => -fade(u) * Math.cos(ph(u)), 140) }); put(el, '.lv', { width: Math.max(4, 460 * L / 130).toFixed(0), fill: L >= 85 ? 'var(--bad)' : 'var(--ok)' });
      text(el, { '.a1': `عند أذنك ${Math.round(L)} dB، المدة الآمنة: ${say(HOURS(L))}`, '.a2': '' }); $('.a2', el).textContent = ''; el.dataset.wave = (C / s.f).toFixed(2);
    },
  };
}
