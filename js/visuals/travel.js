// جهاز من بلد في مقبس بلد آخر. لحمل مقاومته ثابتة: القدرة = القدرة المقررة × (V/Vn)².
import { $, choice } from '../ui.js';
import { board, flow, put, text } from './kit.js';

const LAND = { us: [120, 60, 'أمريكا'], sa: [230, 60, 'السعودية'], uk: [230, 50, 'بريطانيا'], jp: [100, 50, 'اليابان'] }, DEV = { d120: ['مجفف شعر 120V', 100, 127], d230: ['مجفف شعر 230V', 200, 240], multi: ['شاحن هاتف', 100, 240] };
export default function () {
  const s = { land: 'sa', dev: 'd120', via: 'plug' };
  let t = 0, burn = 0;
  const el = board('مقبس الجدار ثم وصلة السفر ثم الجهاز وبطاقته', `
    <g data-part="outlet"><rect class="gap" x="24" y="70" width="120" height="120" rx="12"/><path d="M62 104V134M106 104V134M84 146V166" stroke="var(--draw)" stroke-width="9"/><text class="mid o1" x="84" y="54" text-anchor="middle"></text><text class="mid o2" x="84" y="222" text-anchor="middle"></text></g>
    <path class="wire" d="M144 130H244M348 130H446"/><path class="wire dotflow ci" d="M144 130H244M348 130H446"/>
    <g data-part="adapter"><rect class="gap" x="244" y="84" width="104" height="92" rx="10"/><g class="pl"><path d="M270 118H322M310 106L322 118L310 130M322 146H270" stroke="var(--draw)" stroke-width="4"/></g><g class="tr"><path d="M280 104q16 9 0 18t0 18t0 18" stroke="var(--copper)" stroke-width="5"/><path d="M312 104q-16 9 0 18t0 18t0 18" stroke="var(--or)" stroke-width="5"/><path d="M294 102V160M299 102V160" stroke="var(--draw)" stroke-width="3"/></g><text class="mid a1" x="296" y="66" text-anchor="middle"></text><text class="mid a2" x="396" y="116" text-anchor="middle"></text></g>
    <g data-part="device"><rect class="gap" x="446" y="70" width="170" height="120" rx="14"/><circle class="ht" cx="531" cy="130" r="36" fill="#f03a17"/><path d="M500 108q12 -10 24 0t24 0M500 130q12 -10 24 0t24 0M500 152q12 -10 24 0t24 0" stroke="var(--draw)" stroke-width="4"/><g class="sm0"><circle cx="500" cy="50" r="12"/><circle cx="526" cy="36" r="16"/><circle cx="556" cy="44" r="13"/></g><text class="mid d1" x="531" y="222" text-anchor="middle"></text></g>
    <g data-part="label"><rect class="lcd" x="150" y="248" width="340" height="56" rx="4"/><text class="lb" x="320" y="284" text-anchor="middle" style="fill:#10233f;font-weight:700"></text></g>
    <text class="big r1" x="320" y="350" text-anchor="middle"></text><text class="mid r2" x="320" y="388" text-anchor="middle"></text><text class="mid r3" x="320" y="420" text-anchor="middle"></text>`);
  const cl = choice('البلد', Object.entries(LAND).map(([k, v]) => [k, v[2]]), s.land, v => { s.land = v; burn = 0; }), cd = choice('الجهاز', Object.entries(DEV).map(([k, v]) => [k, v[0]]), s.dev, v => { s.dev = v; burn = 0; }), cv = choice('الوسيط', [['plug', 'محول شكل القابس'], ['trafo', 'محول جهد']], s.via, v => { s.via = v; burn = 0; });
  return {
    el, controls: [cl, cd, cv],
    set(o) { Object.assign(s, o); burn = 0; cl.set(s.land); cd.set(s.dev); cv.set(s.via); },
    frame(dt) {
      t += dt; const [V, f] = LAND[s.land], [n, lo, hi] = DEV[s.dev], tr = s.via === 'trafo', out = tr ? (V > 180 ? V / 2 : V * 2) : V, nom = hi > 200 && lo > 150 ? 230 : 120, multi = s.dev === 'multi', p = multi ? 1 : (out / nom) ** 2, high = out > hi * 1.06, low = out < lo * 0.92;
      burn = high ? Math.min(1, burn + dt * 0.6) : 0; flow(el, t * 45, burn < 1);
      $('.pl', el).style.display = tr ? 'none' : ''; $('.tr', el).style.display = tr ? '' : 'none'; $('.ht', el).style.opacity = multi ? 0.15 : burn >= 1 ? 0.1 : Math.min(1, p * 0.35); $('.sm0', el).style.cssText = `fill:var(--soft);opacity:${burn * 0.8};transform:translateY(${(-Math.abs(Math.sin(t * 1.5)) * 8).toFixed(1)}px)`;
      text(el, { '.o1': `${V} V`, '.o2': `${f} Hz`, '.a1': tr ? 'محول جهد' : 'شكل فقط', '.a2': `${Math.round(out)} V`, '.d1': n, '.lb': multi ? 'INPUT 100–240V 50/60Hz' : lo > 150 ? 'INPUT 220–240V 50/60Hz' : 'INPUT 120V 60Hz',
        '.r1': high ? 'لا تصله: سيحترق' : low ? 'يعمل ضعيفًا أو لا يعمل' : 'يعمل', '.r2': multi && !tr ? 'يقبل كل الجهود، ويكفيه تغيير شكل القابس' : multi && !high ? 'لا حاجة إلى محول الجهد هنا' : `القدرة: ${Math.round(p * 100)} % من المقررة`, '.r3': tr && !high && !low && !multi ? 'محول يحتمل واطات الجهاز كلها ثقيل وكبير' : '' });
    },
  };
}
