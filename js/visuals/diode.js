// وصلة PN سيليكون: ‏I = Is·(e^(V/nVT) − 1)، وعرض منطقة النضوب يتناسب مع √(Vbi − V).
import { $, $$, fmt, make, slider } from '../ui.js';

const IS = 1e-9, NVT = 1.8 * 0.02585, VBI = 0.85;

export default function () {
  const s = { v: 0 };
  let t = 0;
  const G = { x: 330, y: 380, sx: 200, h: 110 };
  const pts = Array.from({ length: 30 }, (_, k) => ({ x: (k * 0.6180) % 1, y: 62 + (k * 47) % 116, p: k * 1.9 }));
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="وصلة دايود بين مادتين P وN ومنطقة نضوب، وتحتها منحنى التيار والجهد">
    <g data-part="p"><rect x="110" y="44" width="210" height="150" fill="light-dark(#fde3cd,#3d2a1c)" stroke="var(--draw)" stroke-width="1.500"/><text x="122" y="36">P</text></g>
    <g data-part="n"><rect x="320" y="44" width="210" height="150" fill="light-dark(#d9e6fa,#1b2c48)" stroke="var(--draw)" stroke-width="1.500"/><text x="516" y="36" text-anchor="end">N</text></g>
    <g data-part="depletion"><rect class="dep" y="44" height="150" fill="var(--sheet)" stroke="var(--draw)" stroke-dasharray="5 5" stroke-width="1.500"/><g class="ions"></g></g>
    <g data-part="p" class="hol">${pts.map(() => '<circle r="6" fill="var(--sheet)" stroke="var(--or)" stroke-width="2.500"/>').join('')}</g><g data-part="n" class="ele">${pts.map(() => '<circle r="5" fill="var(--blue)"/>').join('')}</g>
    <g data-part="terminals"><path class="steel" d="M98 44h12v150H98zM530 44h12v150h-12z"/><path class="wire" d="M20 119H98M542 119H620"/><path class="wire dotflow ci" d="M20 119H98M542 119H620"/><text x="20" y="104">A</text><text x="620" y="104" text-anchor="end">K</text></g>
    <g data-part="curve" class="graph"><path class="ax" d="M60 ${G.y}H600M${G.x} ${G.y + 36}V${G.y - G.h - 20}"/><path class="crv"/><circle class="pt" r="7"/><text x="${G.x + 12}" y="${G.y - G.h - 8}">I</text><text x="604" y="${G.y + 6}">V</text><text class="sm" x="${G.x + 0.7 * G.sx}" y="${G.y + 24}" text-anchor="middle">0.7 V</text><text class="sm" x="100" y="${G.y + 24}">عكسي</text></g>
    <text class="big" x="30" y="248"></text><text class="mid" x="30" y="282"></text></svg>`);
  // المقياس الأفقي مضغوط في الجهة العكسية ليظهر المدى كله
  const px = v => G.x + (v >= 0 ? v * G.sx : v / 12 * 230), cur = v => IS * (Math.exp(v / NVT) - 1), py = i => G.y - Math.min(1.1, i / 0.03) * G.h;
  $('.crv', el).setAttribute('d', 'M100 ' + G.y + 'H' + G.x + Array.from({ length: 81 }, (_, k) => `L${px(k / 100).toFixed(1)} ${py(cur(k / 100)).toFixed(1)}`).join(''));
  // المنزلق: النصف الأيسر من −12V إلى صفر، والأيمن من صفر إلى 0.8V
  const toV = x => x < 0 ? x * 12 : x * 0.8, toX = v => v < 0 ? v / 12 : v / 0.8;
  const sv = slider({ label: 'الجهد على الدايود', min: -1, max: 1, step: 0.0125, value: 0, format: x => `${toV(+x).toFixed(2)} V` }, x => { s.v = toV(x); });
  const hol = $$('.hol circle', el), ele = $$('.ele circle', el), ions = $('.ions', el);
  return {
    el, controls: [sv],
    set(o) { Object.assign(s, o); sv.set(toX(s.v)); },
    frame(dt) {
      const i = cur(s.v), w = Math.min(120, 26 * Math.sqrt((VBI - s.v) / VBI)), go = i > 1e-4; t += dt;
      $('.dep', el).setAttribute('x', 320 - w); $('.dep', el).setAttribute('width', 2 * w);
      const cols = Math.max(1, Math.round(w / 34)), sig = cols + '|' + w.toFixed(0);
      if (el.sig !== sig) { el.sig = sig; ions.innerHTML = Array.from({ length: cols * 4 }, (_, k) => { const x = w * ((k / 4 | 0) + 0.5) / cols, y = 66 + (k % 4) * 36; return `<text x="${320 - x}" y="${y + 5}" text-anchor="middle">−</text><text x="${320 + x}" y="${y + 5}" text-anchor="middle">+</text>`; }).join(''); }
      const speed = go ? Math.min(1, 0.15 + Math.sqrt(i) * 4) : 0;
      pts.forEach((p, k) => {
        p.x = (p.x + dt * speed * 0.7) % 1;
        const span = (go ? 218 : 200 - w), j = 4 * Math.sin(t * 5 + p.p), y = p.y + 4 * Math.cos(t * 6 + p.p);
        hol[k].setAttribute('cx', (118 + p.x * span + j).toFixed(1)); hol[k].setAttribute('cy', y.toFixed(1));
        ele[k].setAttribute('cx', (522 - p.x * span + j).toFixed(1)); ele[k].setAttribute('cy', (240 - y).toFixed(1));
      });
      el.classList.toggle('on-coil', go); el.style.setProperty('--pc', (-(t * 60 * speed) % 20).toFixed(1));
      $('.pt', el).setAttribute('cx', px(s.v)); $('.pt', el).setAttribute('cy', py(i));
      $('.big', el).textContent = s.v < 0 ? 'I ≈ 0' : 'I = ' + fmt(i, 'A'); $('.mid', el).textContent = s.v < 0 ? 'انحياز عكسي' : go ? 'انحياز أمامي، يوصل' : 'أقل من جهد التوصيل';
    },
  };
}
