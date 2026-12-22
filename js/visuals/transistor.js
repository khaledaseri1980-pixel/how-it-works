// ‏N-MOSFET يقود حملًا 24Ω من 12V. نقطة العمل تُحسب من معادلة الترانزستور مع خط الحمل.
import { $, fmt, make, slider } from '../ui.js';

const VT = 2, K = 0.5, VDD = 12, RL = 24;
const id = (vgs, vds) => { const o = vgs - VT; return o <= 0 ? 0 : vds >= o ? K / 2 * o * o : K * (o * vds - vds * vds / 2); };
const work = vgs => { let a = 0, b = VDD; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; id(vgs, m) > (VDD - m) / RL ? b = m : a = m; } return b; };

export default function () {
  const s = { vgs: 0 };
  let t = 0;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="مقطع في ترانزستور MOSFET يبين البوابة والأكسيد والقناة بين المصدر والمصرف">
    <g data-part="body"><rect x="60" y="150" width="400" height="140" fill="light-dark(#fde3cd,#3d2a1c)" stroke="var(--draw)" stroke-width="1.500"/><text x="260" y="270" text-anchor="middle">P</text></g>
    <g data-part="source"><path d="M80 150h100v44q0 14 -14 14H94q-14 0 -14 -14z" fill="light-dark(#b9d0f4,#2a4a7c)" stroke="var(--draw)" stroke-width="1.500"/><text x="130" y="190" text-anchor="middle">N</text><rect class="steel" x="100" y="136" width="60" height="14"/><path class="wire" d="M130 136V84H30V330H500"/><text x="118" y="106" text-anchor="end">S</text></g>
    <g data-part="drain"><path d="M340 150h100v44q0 14 -14 14h-72q-14 0 -14 -14z" fill="light-dark(#b9d0f4,#2a4a7c)" stroke="var(--draw)" stroke-width="1.500"/><text x="390" y="190" text-anchor="middle">N</text><rect class="steel" x="360" y="136" width="60" height="14"/><path class="wire" d="M390 136V60H560V96"/><text x="402" y="106">D</text></g>
    <g data-part="channel"><path class="ch" fill="var(--blue)"/><g class="el">${'<circle r="5"/>'.repeat(14)}</g></g>
    <g data-part="oxide"><rect x="176" y="140" width="168" height="10" fill="#f2c14a" stroke="var(--draw)"/></g>
    <g data-part="gate"><rect class="steel" x="176" y="118" width="168" height="22"/><path class="wire" d="M260 118V40"/><circle class="term" cx="260" cy="36" r="6"/><text x="274" y="34">G</text><g class="plus"></g></g>
    <g data-part="load"><circle class="glow2" cx="560" cy="126" r="54" fill="#ffb52e" opacity="0"/><circle cx="560" cy="126" r="30" fill="var(--sheet)" stroke="var(--draw)" stroke-width="2.500"/><path class="wire" d="M539 105l42 42M539 147l42 -42M560 156V240M536 240H584M548 252H572M560 252V330H500"/><text x="592" y="236">+</text><text class="sm" x="592" y="262">12 V</text></g>
    <path class="wire dotflow ci" d="M560 240V60H390V136M130 136V84H30V330H560V252"/>
    <text class="big" x="40" y="374"></text><text class="mid a" x="40" y="406"></text><text class="mid b" x="330" y="374"></text><text class="mid c" x="330" y="406"></text></svg>`);
  const sv = slider({ label: 'جهد البوابة VGS', min: 0, max: 10, step: 0.1, value: 0, unit: 'V' }, v => { s.vgs = v; });
  const dots = [...el.querySelectorAll('.el circle')], ch = $('.ch', el), plus = $('.plus', el);
  return {
    el, controls: [sv],
    set(o) { Object.assign(s, o); sv.set(s.vgs); },
    frame(dt) {
      t += dt;
      const vds = work(s.vgs), i = (VDD - vds) / RL, o = Math.max(0, s.vgs - VT), hS = o ? 5 + o * 2.4 : 0, hD = o ? Math.max(0, hS * (1 - vds / o)) : 0;
      ch.setAttribute('d', o ? `M180 150H340V${150 + hD}L180 ${150 + hS}z` : ''); ch.style.opacity = 0.45;
      dots.forEach((d, k) => { const u = (k / 14 + t * i * 1.2) % 1; d.setAttribute('cx', 180 + u * 160); d.setAttribute('cy', 156 + (k % 3) * Math.max(1, hS / 4) * (1 - u)); d.style.opacity = i > 0.002 ? 1 : 0; });
      const n = Math.round(s.vgs); if (el.n !== n) { el.n = n; plus.innerHTML = Array.from({ length: n }, (_, k) => `<text x="${176 + 168 * (k + 0.5) / n}" y="135" text-anchor="middle">+</text>`).join(''); }
      el.classList.toggle('on-coil', i > 0.002); el.style.setProperty('--pc', (-(t * 140 * i) % 20).toFixed(1));
      $('.glow2', el).style.opacity = i ? (i * i / 0.25) ** 0.7 * 0.8 : 0;
      $('.big', el).textContent = 'I = ' + fmt(i, 'A'); $('.a', el).textContent = o <= 0 ? 'قطع' : vds >= o ? 'منطقة التشبع (تيار ثابت)' : 'توصيل كامل (المنطقة الأومية)';
      $('.b', el).textContent = 'VDS = ' + fmt(vds, 'V'); $('.c', el).textContent = 'P = ' + fmt(vds * i, 'W');
    },
  };
}
