// تقطيع الطور: القدرة على لمبة فتيل = 1 − α/π + sin2α/2π من كامل القدرة. الثايرستور يمرر النصف الموجب وحده.
import { $, choice, slider } from '../ui.js';
import { TAU, area, board, curve, flow, lamp, put, sin, text } from './kit.js';

const G = { x: 40, y: 330, w: 560, h: 78 };
export default function () {
  const s = { a: 90, kind: 'triac' };
  let t = 0;
  const el = board('مصدر متردد وترياك ولمبة، وموجة مقطوعة أول كل نصف دورة', `
    <path class="wire" d="M70 60H250M330 60H520V80M520 160V196H70V60"/><path class="wire dotflow ci" d="M70 160V60H250M330 60H520V80M520 160V196H70"/>
    <g data-part="source"><circle class="gap" cx="70" cy="128" r="32"/><path class="wire" d="M52 128q9 -20 18 0t18 0"/><text x="90" y="98">230 V</text></g>
    <g data-part="device"><circle class="gap" cx="290" cy="60" r="42"/><g class="tr"><path d="M262 36L262 60L304 48zM318 60L318 84L276 72z" fill="var(--or)"/></g><g class="sc"><path d="M268 38V82L308 60z" fill="var(--or)"/><path class="wire" d="M310 38V82"/></g></g>
    <g data-part="gate"><path d="M300 100V150H256" stroke="var(--blue)" stroke-width="4"/><circle class="pu" cx="300" cy="104" r="9" fill="var(--blue)"/></g>
    <g data-part="control"><rect class="gap" x="150" y="128" width="106" height="46" rx="8"/><g class="kn"><circle cx="203" cy="151" r="16" fill="var(--steel)" stroke="var(--draw)" stroke-width="2"/><path d="M203 151V138" stroke="var(--draw)" stroke-width="4"/></g></g>
    <g data-part="lamp">${lamp(520, 120, '', 40)}</g>
    <g data-part="wave" class="graph"><path class="ax" d="M${G.x} 240V420M${G.x} ${G.y}H${G.x + G.w}"/><path class="gl full"/><path class="ar" fill="var(--or)" opacity=".35"/><path class="crv"/></g>
    <text class="mid m1" x="380" y="226"></text><text class="mid m2" x="40" y="226"></text>`);
  const ca = slider({ label: 'تأخير الإشعال', min: 0, max: 180, step: 5, value: s.a, format: v => v + '°' }, v => { s.a = v; }), ck = choice('القطعة', [['triac', 'ترياك'], ['scr', 'ثايرستور']], s.kind, v => { s.kind = v; });
  return {
    el, controls: [ca, ck],
    set(o) { Object.assign(s, o); ca.set(s.a); ck.set(s.kind); },
    frame(dt) {
      t += dt; const al = s.a / 360 * TAU, scr = s.kind === 'scr', p = Math.max(0, 1 - al / Math.PI + sin(2 * al) / TAU) * (scr ? 0.5 : 1);
      const f = u => { const x = u * 3 * TAU % TAU, h = x % Math.PI; return h >= al && !(scr && x >= Math.PI) ? sin(x) : 0; };
      put(el, '.full', { d: curve(G.x, G.y, G.w, G.h, u => sin(u * 3 * TAU), 160) }); put(el, '.crv', { d: curve(G.x, G.y, G.w, G.h, f, 360) }); put(el, '.ar', { d: area(G.x, G.y, G.w, G.h, f, 360) });
      put(el, '.kn', { transform: `rotate(${135 - s.a * 1.5} 203 151)` }); $('.tr', el).style.display = scr ? 'none' : ''; $('.sc', el).style.display = scr ? '' : 'none'; $('.pu', el).style.opacity = t % 0.5 < 0.12 && s.a < 175 ? 1 : 0.15;
      $('.lp .glow', el).style.opacity = p ** 1.4; flow(el, t * 45, p > 0.02);
      text(el, { '.m1': `القدرة: ${Math.round(p * 100)} %`, '.m2': `الجهد الفعّال: ${Math.round(230 * Math.sqrt(p))} V` });
    },
  };
}
