// ثلاثة محركات دقيقة: السيرفو بزاوية من عرض النبضة، والخطوي بخطوات، وBLDC بتبديل ستة أوضاع.
import { $, choice, slider } from '../ui.js';
import { TAU, board, cos, put, sin, text } from './kit.js';

const P = (r, a) => [(180 + r * cos(a)).toFixed(1), (190 - r * sin(a)).toFixed(1)], RAD = Math.PI / 180;
export default function () {
  const s = { m: 'servo', w: 1.5, sp: 2 };
  let t = 0, ang = 90, steps = 0, acc = 0, e = 0;
  const coil = (k, n) => { const a = k * TAU / n, [x, y] = P(104, a); return `<g transform="translate(${x} ${y}) rotate(${-a / RAD})"><rect class="c${k}" x="-20" y="-17" width="40" height="34" rx="5" stroke="var(--draw)" stroke-width="2"/></g>`; };
  const el = board('المحرك على اليسار وإشارة التحكم على اليمين', `
    <g data-part="stator"><circle class="gap" cx="180" cy="190" r="136"/><g class="g4">${[0, 1, 2, 3].map(k => coil(k, 4)).join('')}</g><g class="g6">${[0, 1, 2, 3, 4, 5].map(k => coil(k, 6)).join('')}</g><g class="gs">${[0, 45, 90, 135, 180].map(a => { const [x, y] = P(116, a * RAD); return `<text class="sm" x="${x}" y="${+y + 6}" text-anchor="middle">${a}°</text>`; }).join('')}</g></g>
    <g data-part="rotor"><g class="ro"><circle cx="180" cy="190" r="64" fill="var(--steel2)" stroke="var(--draw)" stroke-width="2"/><path class="nn" d="M180 126A64 64 0 0 1 180 254z" fill="#d5362c"/><path class="ss" d="M180 126A64 64 0 0 0 180 254z" fill="#2f74c9"/><path class="arm" d="M180 190H274" style="stroke:var(--or);stroke-width:16;stroke-linecap:round"/><circle cx="180" cy="190" r="10" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/></g></g>
    <g data-part="signal"><rect class="gap" x="350" y="50" width="266" height="190" rx="8"/><path class="w sg" stroke="var(--or)"/><text class="mid s1" x="483" y="270" text-anchor="middle"></text></g>
    <g data-part="driver"><rect class="cab" x="380" y="292" width="206" height="46" rx="6"/><text class="dr" x="483" y="322" text-anchor="middle" style="fill:#fff;font-weight:700"></text></g>
    <text class="big m1" x="320" y="376" text-anchor="middle"></text><text class="mid m2" x="320" y="414" text-anchor="middle"></text>`);
  const cm = choice('المحرك', [['servo', 'سيرفو'], ['step', 'خطوي'], ['bldc', 'BLDC']], s.m, v => { s.m = v; show(); }), cw = slider({ label: 'عرض النبضة', min: 1, max: 2, step: 0.05, value: s.w, format: v => (+v).toFixed(2) + ' ms' }, v => { s.w = v; }), cs = slider({ label: 'السرعة', min: 0, max: 10, step: 1, value: s.sp }, v => { s.sp = v; }), show = () => { cw.hidden = s.m !== 'servo'; cs.hidden = s.m === 'servo'; };
  show();
  return {
    el, controls: [cm, cw, cs],
    set(o) { Object.assign(s, o); cm.set(s.m); cw.set(s.w); cs.set(s.sp); show(); },
    frame(dt) {
      t += dt; const v = s.m; for (const [c, k] of [['.g4', 'step'], ['.g6', 'bldc'], ['.gs', 'servo'], ['.arm', 'servo']]) $(c, el).style.display = v === k ? '' : 'none'; for (const c of ['.nn', '.ss']) $(c, el).style.display = v === 'servo' ? 'none' : ''; let d = '', a;
      if (v === 'servo') { const to = (s.w - 1) * 180; ang += Math.sign(to - ang) * Math.min(Math.abs(to - ang), dt * 180); a = ang; const w = s.w * 5.5; d = [0, 1].map(k => `M${358 + k * 125} 200h8v-110h${w * 2}v110H${483 + k * 125}`).join('');
        text(el, { '.s1': 'نبضة كل 20 ms', '.dr': 'قلب السيرفو يصحح', '.m1': `الزاوية ${Math.round(ang)}°`, '.m2': Math.abs(to - ang) < 1 ? 'وصل، ويقاوم إذا دفعته' : 'يدور نحو الزاوية المطلوبة' }); } else if (v === 'step') { acc += dt * s.sp * 0.8; if (acc > 1) { acc = 0; steps++; } const k = steps % 4; ang += (steps * 90 - ang) * Math.min(1, dt * 14); a = ang; for (let i = 0; i < 4; i++) $('.g4 .c' + i, el).style.fill = i === k ? 'var(--or)' : 'var(--sheet)'; d = [0, 1, 2, 3].map(j => `M360 ${96 + j * 42}` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const on = (i + k) % 4 === j; return `V${96 + j * 42 - (on ? 28 : 0)}h31`; }).join('')).join('');
        text(el, { '.s1': 'ملف بعد ملف', '.dr': 'دارة الخطوات', '.m1': `الخطوات ${steps}`, '.m2': 'هنا 4 خطوات في الدورة، والحقيقي 200 غالبًا' }); } else { e = (e + dt * s.sp * 0.12) % 1; a = e * 360; const k = Math.floor(e * 6), lead = (k + 2) % 6; for (let i = 0; i < 6; i++) $('.g6 .c' + i, el).style.fill = i === lead ? '#2f74c9' : i === (lead + 3) % 6 ? '#d5362c' : 'var(--sheet)'; d = [0, 1, 2].map(j => `M360 ${106 + j * 54}` + [...Array(12)].map((_, i) => { const on = ((i + k - j * 2 + 12) % 6) < 3; return `V${106 + j * 54 - (on ? 34 : 0)}h20.5`; }).join('')).join('');
        text(el, { '.s1': 'ثلاثة حساسات مجال', '.dr': 'متحكم السرعة ESC', '.m1': s.sp ? 'الملفات تسبق المغناطيس دائمًا' : 'واقف', '.m2': `الوضع ${k + 1} من 6` }); }
      put(el, '.sg', { d, 'stroke-width': 4 }); put(el, '.ro', { transform: `rotate(${(-a).toFixed(1)} 180 190)` });
    },
  };
}
