// محرك حثّي ثلاثي الطور بقطبين. ثلاثة تيارات بفارق 120° تعطي مجالًا محصلته ثابتة المقدار تدور بسرعة ωt.
import { $, $$, choice, make, slider } from '../ui.js';

const CX = 212, CY = 220, SLOW = 200, RAD = Math.PI / 180;
const at = (r, deg) => [CX + r * Math.cos(deg * RAD), CY - r * Math.sin(deg * RAD)]; // الزوايا عكس عقارب الساعة
const PH = [['U', 0], ['V', 120], ['W', 240]];

export default function () {
  const s = { f: 60, load: 60, dir: 1 };
  let wt = 40 * RAD, rot = 0;
  const slots = PH.flatMap(([, ax], k) => [1, -1].flatMap(side => [-15, 15].map(o => ({ k, side, a: ax + side * 90 + o }))));
  const fins = Array.from({ length: 36 }, (_, i) => { const [x, y] = at(182, i * 10), [u, v] = at(197, i * 10); return i > 24 && i < 30 ? '' : `M${x} ${y}L${u} ${v}`; }).join('') /* القاعدة تغطي الأسفل */;
  const bars = Array.from({ length: 16 }, (_, i) => i * 22.5);
  const W = { x: 446, y: 128, w: 170, h: 74 };
  const el = make(`<svg class="visual motor" viewBox="0 0 640 440" role="img" aria-label="مقطع في محرك حثي ثلاثي الطور يبين ملفات العضو الثابت والمجال الدوار والعضو الدوار">
    <g data-part="frame"><path class="fins" d="${fins}"/><circle class="frame" cx="${CX}" cy="${CY}" r="184"/><path class="frame" d="M96 370h232l22 44H74z"/></g>
    <g data-part="stator"><circle class="core" cx="${CX}" cy="${CY}" r="170"/><circle class="gap" cx="${CX}" cy="${CY}" r="108"/></g>
    <g data-part="windings">${slots.map(q => { const [x, y] = at(138, q.a); return `<g class="slot p${q.k}" transform="translate(${x} ${y})"><circle r="17"/><circle class="lit" r="17"/><circle class="dot" r="4"/><path class="crs" d="M-6 -6L6 6M-6 6L6 -6"/></g>`; }).join('')}</g>
    <g data-part="rotor" class="rotor"><circle class="rcore" cx="${CX}" cy="${CY}" r="98"/>${bars.map(b => { const [x, y] = at(84, b); return `<circle class="bar" cx="${x}" cy="${y}" r="8"/><circle class="ind" cx="${x}" cy="${y}" r="8"/>`; }).join('')}
      <circle class="shaft" cx="${CX}" cy="${CY}" r="24"/><rect class="key" x="${CX + 14}" y="${CY - 5}" width="14" height="10"/></g>
    <g data-part="field" class="field"><path class="band" d="M${CX - 66} ${CY}H${CX + 50}"/><path class="head" d="M${CX + 46} ${CY - 17}L${CX + 74} ${CY}L${CX + 46} ${CY + 17}z"/>
      <path class="pole n" d="M${at(103, 145)}A103 103 0 0 0 ${at(103, 215)}"/><path class="pole s" d="M${at(103, 35)}A103 103 0 0 1 ${at(103, -35)}"/></g>
    <g data-part="supply" class="waves"><path class="ax" d="M${W.x} ${W.y - W.h - 8}V${W.y + W.h + 8}M${W.x} ${W.y}H${W.x + W.w}"/>${PH.map((p, k) => `<path class="w p${k}"/>`).join('')}<path class="now"/>${PH.map((p, k) => `<circle class="d p${k}" r="6"/><text class="p${k}" x="${W.x + 8 + k * 58}" y="${W.y - W.h - 20}">${p[0]}</text>`).join('')}</g>
    <g data-part="slip"><text class="sm" x="446" y="262">سرعة المجال n<tspan dy="4" font-size="11">s</tspan></text><text class="big ns" x="446" y="296"></text><text class="sm" x="446" y="336">سرعة العضو الدوار n</text><text class="big nr" x="446" y="370"></text><text class="mid sl" x="446" y="402"></text></g></svg>`);
  const sg = $$('.slot', el), rotor = $('.rotor', el), field = $('.field', el), ind = $$('.ind', el), ws = $$('.w', el), ds = $$('.d', el);
  const cur = (k, th) => Math.cos(th - s.dir * PH[k][1] * RAD);
  const X = th => W.x + th / (2 * Math.PI) * W.w;
  const curves = () => ws.forEach((w, k) => {
    let d = ''; for (let i = 0; i <= 60; i++) { const th = i / 60 * 2 * Math.PI; d += `${i ? 'L' : 'M'}${X(th).toFixed(1)} ${(W.y - W.h * cur(k, th)).toFixed(1)}`; }
    w.setAttribute('d', d);
  });
  curves();
  const slip = () => (0.5 + s.load / 100 * 4.5) / 100;
  const sf = slider({ label: 'تردد المصدر', min: 10, max: 60, step: 1, value: s.f, unit: 'Hz' }, v => { s.f = v; });
  const sl = slider({ label: 'الحمل الميكانيكي', min: 0, max: 100, step: 5, value: s.load, format: v => v + ' %' }, v => { s.load = v; });
  const dir = choice('ترتيب الأطوار', [[1, 'U V W'], [-1, 'تبديل طورين']], 1, v => { s.dir = +v; curves(); });
  return {
    el, controls: [sf, sl, dir], state: s,
    set(o) { Object.assign(s, o); sf.set(s.f); sl.set(s.load); dir.set(s.dir); curves(); },
    frame(dt) {
      const w = 2 * Math.PI * s.f / SLOW, sp = slip();
      wt = (wt + w * dt) % (2 * Math.PI); rot += s.dir * w * (1 - sp) * dt;
      const fa = s.dir * wt;
      slots.forEach((q, i) => {
        const c = cur(q.k, wt) * q.side, g = sg[i];           // موجب: التيار خارج من الشاشة
        g.children[1].style.opacity = Math.abs(c).toFixed(2);
        g.children[2].style.opacity = c > 0.08 ? 1 : 0; g.children[3].style.opacity = c < -0.08 ? 1 : 0;
      });
      rotor.setAttribute('transform', `rotate(${(-rot / RAD).toFixed(2)} ${CX} ${CY})`);
      field.setAttribute('transform', `rotate(${(-fa / RAD).toFixed(2)} ${CX} ${CY})`);
      ind.forEach((b, i) => { b.style.opacity = (Math.abs(Math.cos(bars[i] * RAD + rot - fa)) * (0.15 + sp * 17)).toFixed(2); });
      const x = X(wt).toFixed(1);
      $('.now', el).setAttribute('d', `M${x} ${W.y - W.h - 8}V${W.y + W.h + 8}`);
      ds.forEach((d, k) => { d.setAttribute('cx', x); d.setAttribute('cy', (W.y - W.h * cur(k, wt)).toFixed(1)); });
      const ns = 60 * s.f;
      $('.ns', el).textContent = ns + ' rpm'; $('.nr', el).textContent = Math.round(ns * (1 - sp)) + ' rpm'; $('.sl', el).textContent = `s = ${(sp * 100).toFixed(1)} %`;
    },
  };
}
