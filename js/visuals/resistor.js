// مقاومة فيلمية ربع واط: حلقات الألوان والتيار والحرارة تتبع القيمة المختارة.
import { $, $$, fmt, make, slider } from '../ui.js';

const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
const VALUES = [...[10, 100, 1000].flatMap(k => E12.map(x => x * k)), 100000];   // ‏100Ω إلى 100kΩ
const COL = [['أسود', '#1a1a1a'], ['بني', '#7a4420'], ['أحمر', '#cf2a20'], ['برتقالي', '#f07c12'], ['أصفر', '#f2cf1d'], ['أخضر', '#2c9145'], ['أزرق', '#2460c4'], ['بنفسجي', '#8143a8'], ['رمادي', '#8b8f96'], ['أبيض', '#fafafa']];
const PMAX = 0.25;

export default function () {
  const s = { v: 5, r: 470 };
  let t = 0;
  const turns = Array.from({ length: 7 }, (_, i) => `<path d="M${330 + i * 17} 90l14 100"/>`).join('');
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="مقاومة كربونية نصفها مغلّف بحلقات الألوان ونصفها مكشوف يظهر الفيلم الحلزوني">
    <g data-part="leads"><path class="wire" d="M20 140H130M510 140H620" style="stroke-width:7"/><path class="wire dotflow ci" d="M20 140H130M510 140H620"/></g>
    <g data-part="ceramic"><rect x="128" y="104" width="384" height="72" rx="6" fill="#f3efe4" stroke="var(--draw)" stroke-width="1.500"/></g>
    <g data-part="film"><rect x="318" y="90" width="124" height="100" rx="4" fill="#5b4636" stroke="var(--draw)" stroke-width="1.500"/><g stroke="#f3efe4" stroke-width="4">${turns}</g></g>
    <g data-part="caps"><path class="steel lt" d="M490 82h28q8 0 8 8v100q0 8 -8 8h-28z"/></g>
    <g data-part="coating"><path d="M150 72Q112 72 112 100V180Q112 208 150 208Q176 208 190 198H318V82H190Q176 72 150 72z" fill="#e3c79a" stroke="var(--draw)" stroke-width="1.500"/></g>
    <rect class="heat" x="112" y="72" width="414" height="136" rx="28"/>
    <g data-part="bands" class="bands"><rect x="140" y="72" width="20" height="136"/><rect x="194" y="82" width="20" height="116"/><rect x="236" y="82" width="20" height="116"/><rect x="286" y="82" width="20" height="116" fill="#c9a227"/></g>
    <g data-part="bands" class="names" text-anchor="middle"><text x="150" y="58"></text><text x="204" y="236"></text><text x="246" y="58"></text><text x="300" y="236">ذهبي</text></g>
    <text class="big" x="40" y="300"></text><text class="mid" x="40" y="334"></text>
    <g data-part="power"><text class="mid pw" x="40" y="376"></text><rect class="gap" x="40" y="392" width="560" height="18" rx="4"/><rect class="or lvl" x="40" y="392" height="18" rx="4"/><path class="wire" d="M320 384V418"/><text class="sm" x="330" y="434" >0.25 W</text></g></svg>`);
  const near = r => VALUES.reduce((a, b) => Math.abs(b - r) < Math.abs(a - r) ? b : a);
  const sr = slider({ label: 'قيمة المقاومة (سلسلة E12)', min: 0, max: VALUES.length - 1, step: 1, value: VALUES.indexOf(470), format: i => fmt(VALUES[i], 'Ω') }, i => { s.r = VALUES[i]; });
  const sv = slider({ label: 'الجهد عليها', min: 0, max: 24, step: 0.5, value: s.v, unit: 'V' }, v => { s.v = v; });
  const rects = $$('.bands rect', el), names = $$('.names text', el);
  return {
    el, controls: [sr, sv],
    set(o) { Object.assign(s, o); s.r = near(s.r); sr.set(VALUES.indexOf(s.r)); sv.set(s.v); },
    frame(dt) {
      t += dt;
      const e = Math.floor(Math.log10(s.r) + 1e-9) - 1, n = Math.round(s.r / 10 ** e), d = [Math.floor(n / 10), n % 10, e], i = s.v / s.r, p = s.v * i;
      d.forEach((k, j) => { rects[j].setAttribute('fill', COL[k][1]); names[j].textContent = COL[k][0]; });
      $('.heat', el).style.opacity = Math.min(0.7, p / PMAX * 0.35);
      el.classList.toggle('on-coil', i > 0); el.style.setProperty('--pc', (-(t * Math.min(120, 20 + i * 2000)) % 20).toFixed(1));
      $('.big', el).textContent = `${d[0]}${d[1]} × ${10 ** e} = ${fmt(s.r, 'Ω')} ±5%`;
      $('.mid', el).textContent = 'I = ' + fmt(i, 'A');
      $('.pw', el).textContent = `P = ${fmt(p, 'W')}${p > PMAX ? '، فوق القدرة المقننة' : ''}`;
      $('.lvl', el).setAttribute('width', Math.min(560, p / PMAX * 280)); $('.lvl', el).style.fill = p > PMAX ? 'var(--bad)' : '';
    },
  };
}
