// بدء ستار دلتا لمحرك 400V: عزم كلوس مع حمل مروحة، والتيار والعزم في الستار ثلث قيمتهما في الدلتا.
import { $, choice, make } from '../ui.js';
import { curve, put, text } from './kit.js';

const SM = 0.18, TMAX = 2.6, IST = 6.5, G = { x: 330, y: 400, w: 280, h: 190 };
const torque = sl => TMAX * 2 / (sl / SM + SM / Math.max(sl, 1e-3)), amps = sl => IST * 1.03 / Math.sqrt(1 + (0.2 / Math.max(sl, 1e-3)) ** 2) + 0.2;

export default function () {
  const s = { mode: 'off' };
  let n = 0, rot = 0, t = 0;
  const C = [[60, 110], [200, 110], [130, 230]], M = [130, 150];   // ‏U V W ونقطة النجمة
  const coil = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; return `<g transform="translate(${a}) rotate(${g})"><path d="M0 0H${L / 2 - 30}a7.500 7.500 0 0 1 15 0a7.500 7.500 0 0 1 15 0a7.500 7.500 0 0 1 15 0a7.500 7.500 0 0 1 15 0H${L}"/></g>`; };
  const k = (x, id, name) => `<g class="kk ${id}"><rect class="gap" x="${x}" y="286" width="82" height="54" rx="5"/><text x="${x + 41}" y="309" text-anchor="middle">${id}</text><text class="sm" x="${x + 41}" y="331" text-anchor="middle">${name}</text></g>`;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="ملفات محرك توصل ستار ثم دلتا ومنحنى التيار مع السرعة">
    <g data-part="windings">${C.map(([x, y], i) => `<path class="w p${i}" d="${i < 2 ? `M${x} 36V${y}` : 'M130 270V230'}"/><text class="p${i}" x="${i < 2 ? x : 146}" y="${i < 2 ? 26 : 268}" ${i < 2 ? 'text-anchor="middle"' : ''}>L${i + 1}</text>`).join('')}
      <g class="star" stroke="var(--copper)" stroke-width="5">${C.map(c => coil(c, M)).join('')}<circle class="term" cx="130" cy="150" r="6"/></g><g class="delta" stroke="var(--copper)" stroke-width="5">${coil(C[0], C[1])}${coil(C[1], C[2])}${coil(C[2], C[0])}</g></g>
    <g data-part="motor"><circle class="frame" cx="420" cy="100" r="62"/><g class="rt"><circle class="rcore" cx="420" cy="100" r="42"/><path stroke="var(--draw)" stroke-width="6" d="M420 62V138M382 100H458"/></g><text class="big sp" x="500" y="92"></text><text class="mid uw" x="500" y="126"></text></g>
    <g data-part="K1">${k(20, 'K1', 'رئيسي')}</g><g data-part="K3">${k(112, 'K3', 'ستار')}</g><g data-part="K2">${k(204, 'K2', 'دلتا')}</g><text class="mid md" x="20" y="384"></text>
    <g data-part="curve" class="graph"><path class="ax" d="M${G.x} ${G.y - G.h - 8}V${G.y}H${G.x + G.w + 8}"/><path class="crv dl"/><path class="crv st" style="stroke:var(--blue)"/><circle class="pt" r="7"/><text x="${G.x + 8}" y="${G.y - G.h - 2}">I / In</text><text class="sm" x="${G.x + G.w}" y="${G.y + 26}" text-anchor="end">السرعة</text><text class="sm" x="${G.x + 46}" y="${G.y - 166}">دلتا</text><text class="sm" x="${G.x + 46}" y="${G.y - 74}">ستار</text></g>
    <text class="big ia" x="20" y="424"></text></svg>`);
  put(el, '.dl', { d: curve(G.x, G.y, G.w, G.h / 7, u => amps(1 - u * 0.99)) }); put(el, '.st', { d: curve(G.x, G.y, G.w, G.h / 7, u => amps(1 - u * 0.99) / 3) });
  const cm = choice('التشغيل', [['off', 'متوقف'], ['star', 'ستار'], ['delta', 'دلتا']], s.mode, v => { s.mode = v; });
  return {
    el, controls: [cm],
    set(o) { Object.assign(s, o); if (o.n0 != null) n = o.n0; cm.set(s.mode); },
    frame(dt) {
      t += dt; const f = s.mode === 'star' ? 1 / 3 : 1, on = s.mode !== 'off', sl = 1 - n;
      for (let i = 0; i < 4; i++) n = Math.max(0, Math.min(0.985, n + dt / 4 * ((on ? torque(1 - n) * f : 0) - 0.65 * n * n - 0.05) * 0.42));
      const I = on ? amps(sl) * f : 0;
      rot = (rot + dt * n * 500) % 360; put(el, '.rt', { transform: `rotate(${rot.toFixed(1)} 420 100)` });
      $('.star', el).style.display = s.mode === 'delta' ? 'none' : ''; $('.delta', el).style.display = s.mode === 'delta' ? '' : 'none';
      for (const [id, a] of [['K1', on], ['K3', s.mode === 'star'], ['K2', s.mode === 'delta']]) $(`.${id} rect`, el).style.fill = a ? 'color-mix(in srgb,var(--or) 45%,var(--sheet))' : '';
      put(el, '.pt', { cx: G.x + n / 0.99 * G.w, cy: G.y - I * G.h / 7 });
      text(el, { '.sp': `${Math.round(n * 100)} %`, '.uw': on ? `ملف: ${s.mode === 'star' ? 230 : 400} V` : 'ملف: 0 V', '.ia': `I = ${I.toFixed(1)} × In`, '.md': { off: 'متوقف', star: 'بدء في الستار', delta: 'تشغيل في الدلتا' }[s.mode] });
    },
  };
}
