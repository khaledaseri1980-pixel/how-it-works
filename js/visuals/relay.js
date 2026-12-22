// مقطع في ريليه 12V: يلتقط عند 75% من الجهد الاسمي ويفلت تحت 20%.
import { $, fmt, make, slider } from '../ui.js';

const R = 400, VN = 12, REST = -6;

export default function () {
  const s = { v: 0 };
  let pull = false, a = REST, t = 0;
  const lamp = (x, y, c) => `<g class="lp ${c}" transform="translate(${x} ${y})"><circle class="glow" r="34"/><circle r="17"/><path d="M-12 -12L12 12M-12 12L12 -12"/></g>`;
  const turns = Array.from({ length: 9 }, (_, i) => `<path d="M168 ${206 + i * 14}q64 9 128 0"/>`).join('');
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="مقطع في ريليه يبين الملف والقلب والذراع والنابض والتماسات">
    <g data-part="yoke"><path class="steel" d="M140 172h20v166h180v22H140z"/></g>
    <g data-part="core"><rect class="steel lt" x="212" y="176" width="40" height="164"/><rect class="steel lt" x="198" y="172" width="68" height="12" rx="2"/></g>
    <g data-part="coil"><rect class="copper" x="168" y="196" width="128" height="132" rx="6"/><g class="turns">${turns}</g><path class="wire" d="M192 328V400M272 328V400"/><path class="wire dotflow ci"  d="M192 400V328"/><path class="wire dotflow ci" d="M272 328V400"/>
      <circle class="term" cx="192" cy="404" r="6"/><circle class="term" cx="272" cy="404" r="6"/><text x="192" y="430" text-anchor="middle">A1</text><text x="272" y="430" text-anchor="middle">A2</text></g>
    <path data-part="flux" class="flux" d="M232 334V164H150V349H232z"/>
    <g data-part="spring"><path class="spring"/><path class="steel" d="M84 300h30v10H84z"/></g>
    <g data-part="contacts"><path class="wire nc" d="M456 104V72H584M584 72V54"/><path class="wire no" d="M456 178V214H584M584 214V232"/>
      <path class="wire dotflow nc" d="M456 72H584"/><path class="wire dotflow no" d="M456 214H584"/>
      <rect class="gold" x="442" y="98" width="28" height="12" rx="5"/><rect class="gold" x="442" y="173" width="28" height="12" rx="5"/>
      <text x="476" y="62">NC</text><text x="476" y="236">NO</text></g>
    ${lamp(584, 72, 'l2')}${lamp(584, 214, 'l1')}
    <g data-part="contacts"><path class="wire" d="M150 159V40H60"/><path class="wire dotflow cm" d="M60 40H150V159"/><circle class="term" cx="56" cy="40" r="6"/><text x="56" y="24" text-anchor="middle">COM</text></g>
    <g data-part="armature"><g class="arm"><path class="steel lt" d="M92 152H372l76 2v10l-76 2H92z"/><rect class="gold" x="444" y="150" width="24" height="18" rx="7"/></g><circle class="term" cx="150" cy="159" r="7"/></g>
    <g><text class="big" x="392" y="330"></text><text class="mid" x="392" y="366"></text></g></svg>`);
  const arm = $('.arm', el), spring = $('.spring', el), flux = $('.flux', el), l1 = $('.l1 .glow', el), l2 = $('.l2 .glow', el);
  const sv = slider({ label: 'جهد الملف (الاسمي 12V)', min: 0, max: 14, step: 0.5, value: 0, unit: 'V' }, v => { s.v = v; });
  return {
    el, controls: [sv],
    set(o) { Object.assign(s, o); sv.set(s.v); },
    frame(dt) {
      t += dt;
      const x = s.v / VN; pull = pull ? x > 0.2 : x >= 0.75;
      const target = pull ? 0 : REST;
      a = dt ? a + Math.sign(target - a) * Math.min(Math.abs(target - a), 60 * dt) : target;
      arm.setAttribute('transform', `rotate(${a.toFixed(2)} 150 159)`);
      const top = 166 - Math.sin(a * Math.PI / 180) * 51, n = 9, h = (300 - top) / n;
      spring.setAttribute('d', `M99 ${top}` + Array.from({ length: n }, (_, i) => `L${i % 2 ? 90 : 108} ${(top + h * (i + 0.5)).toFixed(1)}`).join('') + 'L99 300');
      const no = a === 0, nc = a === REST, i = s.v / R;
      flux.style.opacity = Math.min(1, x); flux.style.strokeDashoffset = -(t * 30) % 28;
      el.style.setProperty('--ph', (-(t * 50) % 20).toFixed(1)); el.style.setProperty('--pc', (-(t * 60 * x) % 20).toFixed(1));
      el.classList.toggle('on-no', no); el.classList.toggle('on-nc', nc); el.classList.toggle('on-coil', s.v > 0);
      l1.style.opacity = no ? 0.85 : 0; l2.style.opacity = nc ? 0.85 : 0;
      $('.big', el).textContent = pull ? 'ملتقط' : 'مفلت'; $('.mid', el).textContent = 'I = ' + fmt(i, 'A');
    },
  };
}
