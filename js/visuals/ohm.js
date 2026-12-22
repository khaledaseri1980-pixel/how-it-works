// I = V / R : سرعة انجراف الإلكترونات ونقطة العمل على المنحنى تتبعان القيمة المحسوبة.
import { $, $$, fmt, make, slider } from '../ui.js';

export default function () {
  const s = { v: 12, r: 100 };
  const ions = [];
  for (let c = 0; c < 9; c++) for (let r = 0; r < 3; r++) ions.push([88 + c * 58, 76 + r * 38 + (c % 2 ? 10 : -6)]);
  const el_ = Array.from({ length: 34 }, (_, i) => ({ x: 50 + (i * 97) % 540, y: 58 + (i * 41) % 124, p: i * 1.7 }));
  const G = { x: 74, y: 408, w: 290, h: 136, v: 24, i: 0.6 };
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="موصل تنجرف فيه الإلكترونات نحو الطرف الموجب، وتحته منحنى التيار والجهد">
    <g data-part="conductor"><rect x="36" y="42" width="568" height="152" rx="26" class="metal"/><rect class="heat" x="36" y="42" width="568" height="152" rx="26"/></g>
    <g data-part="voltage"><circle cx="36" cy="118" r="21" class="or"/><path class="wh" d="M27 118h18M36 109v18"/><circle cx="604" cy="118" r="21" class="nv"/><path class="wh" d="M595 118h18"/></g>
    <g data-part="ions" class="ions">${ions.map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="9"/><path d="M-4 0h8M0 -4v8"/></g>`).join('')}</g>
    <g data-part="electrons" class="el">${el_.map(() => '<circle r="5"/>').join('')}</g>
    <g data-part="current"><path class="cur" d="M250 22H390m-11 -8l11 8l-11 8"/><text x="240" y="28" text-anchor="end">I</text>
      <path class="eld" d="M390 214H250m11 -8l-11 8l11 8"/><text x="400" y="220">e⁻</text></g>
    <g data-part="graph" class="graph"><path class="ax" d="M${G.x} ${G.y - G.h - 14}V${G.y}H${G.x + G.w + 14}"/><path class="gl"/><path class="crv"/><circle class="pt" r="7"/>
      <text x="${G.x + G.w + 18}" y="${G.y + 5}">V</text><text x="${G.x - 8}" y="${G.y - G.h - 20}" text-anchor="middle">I</text>
      <text class="sm" x="${G.x + G.w}" y="${G.y + 20}" text-anchor="middle">24 V</text><text class="sm" x="${G.x - 8}" y="${G.y - G.h + 4}" text-anchor="end">0.6 A</text></g>
    <g data-part="current"><text class="big" x="430" y="322"></text><text class="mid" x="430" y="358"></text><text class="mid pw" x="430" y="386"></text></g></svg>`);
  const es = $$('.el circle', el), is = $$('.ions g', el), big = $('.big', el), mid = $('.mid', el), pw = $('.pw', el);
  const px = v => G.x + v / G.v * G.w, py = i => G.y - i / G.i * G.h;
  let t = 0;
  const sv = slider({ label: 'الجهد V', min: 0, max: 24, step: 0.5, value: s.v, unit: 'V' }, v => { s.v = v; });
  const sr = slider({ label: 'المقاومة R', min: 40, max: 500, step: 10, value: s.r, unit: 'Ω' }, v => { s.r = v; });
  return {
    el, controls: [sv, sr],
    set(o) { Object.assign(s, o); sv.set(s.v); sr.set(s.r); },
    frame(dt) {
      t += dt;
      const i = s.v / s.r, p = s.v * i;
      el_.forEach((e, k) => {
        e.x -= dt * i * 420; if (e.x < 48) e.x += 544;
        es[k].setAttribute('cx', (e.x + 5 * Math.sin(t * 7 + e.p)).toFixed(1)); es[k].setAttribute('cy', (e.y + 5 * Math.cos(t * 8.3 + e.p * 2)).toFixed(1));
      });
      const size = 0.8 + s.r / 500 * 0.9;
      is.forEach((g, k) => g.setAttribute('transform', `translate(${ions[k][0]} ${ions[k][1]}) scale(${size})`));
      $('.heat', el).style.opacity = Math.min(0.65, p / 12);
      $('.crv', el).setAttribute('d', `M${G.x} ${G.y}L${px(24)} ${py(24 / s.r)}`);
      $('.gl', el).setAttribute('d', `M${px(s.v)} ${G.y}V${py(i)}H${G.x}`);
      $('.pt', el).setAttribute('cx', px(s.v)); $('.pt', el).setAttribute('cy', py(i));
      big.textContent = 'I = ' + fmt(i, 'A'); mid.textContent = `= ${s.v} V ÷ ${s.r} Ω`; pw.textContent = 'P = ' + fmt(p, 'W');
    },
  };
}
