// متى يصير التيار المستمر أرخص؟ محطتان غاليتان في الطرفين، ثم خط أرخص لكل كيلومتر.
import { $, choice, slider } from '../ui.js';
import { board, curve, put, sin, TAU, text } from './kit.js';

export default function () {
  const s = { m: 'land', d: 400, k: 'dc' }; let t = 0;
  const el = board('خط نقل طويل ومنحنى كلفته', `
    <g data-part="sta"><rect x="24" y="40" width="92" height="66" rx="6" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><rect x="524" y="40" width="92" height="66" rx="6" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><g class="dc"><path d="M24 106L116 40M524 106L616 40" stroke="var(--draw)" stroke-width="3"/><text x="46" y="62" text-anchor="middle">AC</text><text x="92" y="98" text-anchor="middle">DC</text><text x="546" y="62" text-anchor="middle">DC</text><text x="592" y="98" text-anchor="middle">AC</text></g><g class="ac"><circle cx="60" cy="73" r="17" stroke="var(--draw)" stroke-width="3.5"/><circle cx="80" cy="73" r="17" stroke="var(--draw)" stroke-width="3.5"/><circle cx="560" cy="73" r="17" stroke="var(--draw)" stroke-width="3.5"/><circle cx="580" cy="73" r="17" stroke="var(--draw)" stroke-width="3.5"/></g></g>
    <g data-part="line"><path class="sea" fill="var(--blue)" opacity=".3"/><g class="wr"></g><path class="wv" stroke="var(--or)" stroke-width="4"/></g>
    <g data-part="cost"><path d="M90 160V330H590" stroke="var(--draw)" stroke-width="3"/><text x="58" y="176" text-anchor="middle">الكلفة</text><path class="ca" stroke="var(--blue)" stroke-width="5"/><path class="cd" stroke="var(--or)" stroke-width="5"/><path class="be" stroke="var(--soft)" stroke-width="2.5" stroke-dasharray="7 6"/><path class="cu" stroke="var(--draw)" stroke-width="3"/><text class="la mid" text-anchor="middle" style="fill:var(--blue)">AC</text><text class="ld mid" text-anchor="middle" style="fill:var(--or)">DC</text><text class="bt" y="352" text-anchor="middle"></text></g>
    <text class="mid m1" x="320" y="388" text-anchor="middle"></text><text class="mid m2" x="320" y="420" text-anchor="middle"></text>`);
  const ck = choice('التيار', [['dc', 'مستمر HVDC'], ['ac', 'متردد']], s.k, v => { s.k = v; }), cm = choice('الطريق', [['land', 'خط هوائي'], ['sea', 'كابل بحري']], s.m, v => { s.m = v; }), cd = slider('المسافة', 'كم', 20, 1500, 10, s.d, v => { s.d = +v; });
  return {
    el, controls: [ck, cm, cd],
    set(o) { Object.assign(s, o); ck.set(s.k); cm.set(s.m); cd.set(s.d); },
    frame(dt) {
      t += dt; const B = s.m === 'land' ? 700 : 60, M = s.m === 'land' ? 1500 : 200, D = Math.min(s.d, M), X = d => 90 + d / M * 500, A = d => 0.12 + d / B * 0.42, C = d => 0.4 + d / B * 0.14, sc = 158 / A(M), Y = v => 330 - v * sc, dc = s.k === 'dc';
      $('.dc', el).style.display = dc ? '' : 'none'; $('.ac', el).style.display = dc ? 'none' : ''; put(el, '.sea', { d: s.m === 'sea' ? 'M116 66H524V120H116z' : 'M0 0' });
      const n = dc ? 2 : 3; $('.wr', el).innerHTML = Array.from({ length: n }, (_, i) => { const y = dc ? 62 + i * 24 : 54 + i * 19; return `<path d="M116 ${y}H524" stroke="var(--draw)" stroke-width="3"/>`; }).join('') + (s.m === 'land' ? [218, 320, 422].map(x => `<path d="M${x - 16} 124L${x} 40L${x + 16} 124" stroke="var(--draw)" stroke-width="2.5"/>`).join('') : ''); put(el, '.wv', { d: dc ? 'M130 62H510' : curve(130, 73, 380, 15, q => sin(q * TAU * 4 - t * 5), 90) });
      put(el, '.ca', { d: `M${X(0)} ${Y(A(0))}L${X(M)} ${Y(A(M))}` }); put(el, '.cd', { d: `M${X(0)} ${Y(C(0))}L${X(M)} ${Y(C(M))}` }); put(el, '.be', { d: `M${X(B)} 330V${Y(A(B))}` }); put(el, '.cu', { d: `M${X(D)} 336V164` }); put(el, '.bt', { x: X(B) }); put(el, '.la', { x: X(M * 0.8), y: Y(A(M * 0.8)) - 14 }); put(el, '.ld', { x: X(M * 0.9), y: Y(C(M * 0.9)) + 26 });
      text(el, { '.bt': `نحو ${B} كم`, '.m1': `${s.d > M ? `أكثر من ${M}` : D} كم: ${D > B ? 'المستمر أرخص' : 'المتردد أرخص'}`, '.m2': s.m === 'sea' ? (dc ? 'الكابل يحمل المستمر بلا تيار شحن ضائع' : 'الكابل مكثف طويل يشحن ويفرغ 120 مرة/ث') : dc ? 'موصلان بدل ثلاثة، ومحول إلكتروني في كل طرف' : 'ثلاثة موصلات، ومحولات عادية رخيصة' });
    },
  };
}
