// مفتاح نهاية شوط (بالتلامس) بجانب حساس تقاربي حثّي مداه 8 mm (دون تلامس)، أمام الهدف نفسه.
import { $, choice, make, slider } from '../ui.js';

const SN = 8, HYS = 1.15, U = 7;   // ‏7 وحدات رسم لكل ملّيمتر

export default function () {
  const s = { d: 20, mat: 'steel' };
  let prox = false, t = 0;
  const lamp = (x, c) => `<g class="lp ${c}" transform="translate(${x} 338)"><circle class="glow" r="30"/><circle r="15"/><path d="M-10.600 -10.600L10.600 10.600M-10.600 10.600L10.600 -10.600"/></g>`;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="هدف يقترب من حساس تقاربي حثّي ومن مفتاح نهاية شوط">
    <g data-part="target"><g class="tg"><rect class="bk" x="90" y="-26" width="460" height="36" rx="4" stroke="var(--draw)" stroke-width="1.500"/><text class="nm" x="320" y="-2" text-anchor="middle"></text></g></g>
    <g data-part="field" class="fd" stroke="var(--blue)" stroke-width="2.500"><path d="M150 170C120 110 220 110 190 170"/><path d="M144 170C94 84 246 84 196 170"/><path d="M138 170C66 58 274 58 202 170"/></g>
    <g data-part="prox"><path class="steel" d="M122 170H218V300H122z"/><rect x="130" y="178" width="80" height="34" fill="var(--sheet)"/></g>
    <g data-part="field"><path class="steel" d="M136 206V180H146V198H164V180H176V198H194V180H204V206z"/><path class="copper" d="M148 182h14v14h-14zM178 182h14v14h-14z"/></g>
    <g data-part="osc"><rect class="gap" x="130" y="222" width="80" height="40" rx="3"/><path class="osc" stroke="var(--or)" stroke-width="2.500"/></g>
    <g data-part="prox"><rect class="chip" x="130" y="268" width="80" height="24" rx="3"/><text class="chipt" x="170" y="286" text-anchor="middle">PNP</text><path class="wire" d="M170 300V322M170 353V372"/></g>
    <g data-part="limit"><path d="M370 226H530V300H370z" fill="light-dark(#eef2f8,#16233a)" stroke="var(--draw)" stroke-width="2"/><g class="plg"><circle class="steel lt" cx="450" cy="152" r="17"/><circle class="term" cx="450" cy="152" r="4"/><path class="steel" d="M444 168h12v78h-12z"/><path class="copper" d="M412 246H488V253H412z"/></g><path class="spring"/></g>
    <g data-part="contacts"><path class="gold" d="M400 268h24v8h-24zM476 268h24v8h-24z"/><path class="wire" d="M412 276V312H450V322M488 276V312H566M450 353V372"/><circle class="term" cx="570" cy="312" r="5"/><text x="582" y="318">+</text></g>
    ${lamp(170, 'l1')}${lamp(450, 'l2')}
    <text class="mid" x="170" y="402" text-anchor="middle">حساس تقاربي</text><text class="mid" x="450" y="402" text-anchor="middle">مفتاح نهاية شوط</text>
    <g data-part="target"><path class="gl" d="M250 170H340"/><path class="wire dim" style="stroke-width:2"/><text class="gapt" x="350"></text></g></svg>`);
  const sd = slider({ label: 'بُعد الهدف عن وجه الحساس', min: 2, max: 20, step: 0.5, value: s.d, format: v => `${(+v).toFixed(1)} mm` }, v => { s.d = v; });
  const cm = choice('مادة الهدف', [['steel', 'فولاذ'], ['plastic', 'بلاستيك']], s.mat, v => { s.mat = v; });
  const sense = () => { prox = s.mat === 'steel' && s.d <= (prox ? SN * HYS : SN); };
  return {
    el, controls: [sd, cm],
    set(o) { for (const x of [o].flat()) { Object.assign(s, x); sense(); } sd.set(s.d); cm.set(s.mat); },
    frame(dt) {
      t += dt;
      const y = 170 - s.d * U, steel = s.mat === 'steel';
      sense();
      $('.tg', el).setAttribute('transform', `translate(0 ${y - 10})`); $('.bk', el).setAttribute('fill', steel ? 'var(--steel)' : 'light-dark(#f4e3a6,#5a4d1f)'); $('.nm', el).textContent = steel ? 'فولاذ' : 'بلاستيك';
      // البكرة ترتفع 5 mm فوق وجه الحساس، والتماس يصل بعد 2 mm من الانضغاط
      const press = Math.max(0, 5 - s.d) * U, hit = press >= 14;
      $('.plg', el).setAttribute('transform', `translate(0 ${press})`);
      const top = 253 + press; $('.spring', el).setAttribute('d', `M450 ${top}` + [0, 1, 2, 3, 4].map(k => `L${450 + (k % 2 ? -8 : 8)} ${(top + (298 - top) * (k + 0.5) / 5).toFixed(1)}`).join('') + 'L450 298');
      const damp = steel ? Math.max(0.12, Math.min(1, (s.d - 2) / 10)) : 1;
      $('.fd', el).style.opacity = 0.25 + 0.75 * damp;
      $('.osc', el).setAttribute('d', Array.from({ length: 73 }, (_, x) => `${x ? 'L' : 'M'}${134 + x} ${(242 + 16 * damp * Math.sin(x * 0.6 + t * 8)).toFixed(1)}`).join(''));
      $('.l1 .glow', el).style.opacity = prox ? 0.85 : 0; $('.l2 .glow', el).style.opacity = hit ? 0.85 : 0;
      $('.dim', el).setAttribute('d', `M300 ${y}V170M294 ${y}h12`); const g = $('.gapt', el); g.setAttribute('y', (y + 170) / 2 + 6); g.textContent = `${s.d} mm`;
    },
  };
}
