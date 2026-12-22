// كونتاكتور ثلاثي الأقطاب بملف 230V متردد: يلتقط عند نحو 80% ويفلت تحت 50%.
import { $, $$, make, slider } from '../ui.js';

const VN = 230, GAP = 26;

export default function () {
  const s = { v: 0 };
  let pull = false, y = -GAP, t = 0, arc = 0;
  const pole = k => { const x = 150 + k * 130, c = 'p' + k; return `<g class="pole3" transform="translate(${x} 0)">
    <path class="wire w ${c}" d="M-46 20V104H-22M22 104H46V20"/><rect class="gold" x="-32" y="94" width="18" height="8" rx="3"/><rect class="gold" x="14" y="94" width="18" height="8" rx="3"/><path class="wire dotflow no" d="M-46 20V104H-22"/><path class="wire dotflow no" d="M22 104H46V20"/>
    <text class="${c}" x="-46" y="10" text-anchor="middle">L${k + 1}</text><text class="${c}" x="46" y="10" text-anchor="middle">T${k + 1}</text></g>`; };
  const bridge = x => `<rect class="copper" x="${x - 32}" y="80" width="64" height="8" rx="3"/><rect class="gold" x="${x - 32}" y="87" width="18" height="7" rx="3"/><rect class="gold" x="${x + 14}" y="87" width="18" height="7" rx="3"/>`;
  const el = make(`<svg class="visual" viewBox="0 -14 640 454" role="img" aria-label="مقطع في كونتاكتور يبين التماسات الرئيسية الثلاثة والحامل والقلب المتحرك والملف">
    <g data-part="chutes">${[0, 1, 2].map(k => [-25, 25].map(d => `<path stroke="var(--steel)" stroke-width="3" d="${[0, 1, 2, 3].map(j => `M${150 + k * 130 + d - 10} ${46 + j * 9}h20`).join('')}"/>`).join('')).join('')}</g>
    <g data-part="main">${[0, 1, 2].map(pole).join('')}</g>
    <g data-part="aux"><path class="wire" d="M509 20V104H533M577 104H601V20"/><rect class="gold" x="523" y="94" width="18" height="8" rx="3"/><rect class="gold" x="569" y="94" width="18" height="8" rx="3"/><text x="509" y="10" text-anchor="middle">13</text><text x="601" y="10" text-anchor="middle">14</text></g>
    <g class="mv"><g data-part="main">${[0, 1, 2].map(k => bridge(150 + k * 130)).join('')}</g><g data-part="aux">${bridge(555)}</g>
      <g data-part="carrier"><path d="M150 112H555V124H330V204H310V124H150z" fill="light-dark(#10294f,#3b63a5)" stroke="var(--draw)" stroke-width="1.500"/><path stroke="light-dark(#10294f,#3b63a5)" stroke-width="7" stroke-linecap="butt" d="M150 114V88M280 114V88M410 114V88M555 114V88"/></g>
      <g data-part="armature"><path class="steel lt" d="M200 204H440V262H404V232H338V262H302V232H236V262H200z"/></g></g>
    <g data-part="springs"><path class="spring s1"/><path class="spring s2"/></g>
    <g data-part="core"><path class="steel" d="M200 262H236V330H302V262H338V330H404V262H440V366H200z"/></g>
    <g data-part="ring"><path stroke="var(--copper)" stroke-width="6" d="M202 266h14M424 266h14"/></g>
    <g data-part="coil"><rect class="copper" x="242" y="276" width="54" height="50" rx="4"/><rect class="copper" x="344" y="276" width="54" height="50" rx="4"/><path class="turns" d="M242 288h54M242 300h54M242 312h54M344 288h54M344 300h54M344 312h54"/><path class="wire" d="M250 326V400M390 326V400"/><path class="wire dotflow ci" d="M250 400V330"/><path class="wire dotflow ci" d="M390 330V400"/><circle class="term" cx="250" cy="404" r="6"/><circle class="term" cx="390" cy="404" r="6"/><text x="250" y="432" text-anchor="middle">A1</text><text x="390" y="432" text-anchor="middle">A2</text></g>
    <path data-part="flux" class="flux" d="M320 350V218H218V350zM320 350V218H422V350z"/>
    <g class="arcs" fill="#ffb52e">${[150, 280, 410].flatMap(x => [x - 25, x + 25]).map(x => `<path d="M${x - 4} 94l-5 -14 6 4 3 -12 4 12 6 -5 -4 15z"/>`).join('')}</g>
    <text class="big" x="466" y="346"></text><text class="mid" x="466" y="380"></text></svg>`);
  const sv = slider({ label: 'جهد الملف (الاسمي 230V)', min: 0, max: 253, step: 1, value: 0, format: v => `${v} V` }, v => { s.v = v; });
  const mv = $('.mv', el), flux = $('.flux', el), arcs = $('.arcs', el), springs = $$('.spring', el);
  return {
    el, controls: [sv],
    set(o) { Object.assign(s, o); sv.set(s.v); },
    frame(dt) {
      t += dt;
      const x = s.v / VN; pull = pull ? x > 0.5 : x >= 0.8;
      const target = pull ? 0 : -GAP, was = y > -9;
      y = dt ? y + Math.sign(target - y) * Math.min(Math.abs(target - y), 220 * dt) : target;
      const no = y > -9; if (was && !no && dt) arc = 0.35; arc = Math.max(0, arc - dt);
      mv.setAttribute('transform', `translate(0 ${y.toFixed(1)})`);
      springs.forEach((p, k) => { const cx = k ? 480 : 170, top = 124 + y, h = (300 - top) / 9; p.setAttribute('d', `M${cx} ${top}` + Array.from({ length: 9 }, (_, i) => `L${cx + (i % 2 ? -10 : 10)} ${(top + h * (i + 0.5)).toFixed(1)}`).join('') + `L${cx} 300`); });
      arcs.style.opacity = arc ? 0.95 : 0;
      flux.style.opacity = s.v ? Math.min(1, x) * (0.75 + 0.25 * Math.sin(t * 12)) : 0; flux.style.strokeDashoffset = -(t * 30) % 28;
      // تيار متردد: النقاط تتأرجح ولا تسير في اتجاه واحد
      const osc = 9 * Math.sin(t * 6); el.style.setProperty('--ph', osc.toFixed(1)); el.style.setProperty('--pc', (osc * Math.min(1, x)).toFixed(1));
      el.classList.toggle('on-no', no); el.classList.toggle('on-coil', s.v > 0);
      $('.big', el).textContent = pull ? 'ملتقط' : 'مفلت'; $('.mid', el).textContent = pull && x < 0.85 ? 'جهد منخفض' : no ? 'الحمل موصول' : 'الحمل مفصول';
    },
  };
}
