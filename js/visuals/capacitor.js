// مكثف لوحين مساحته 100 cm²: ‏C = ε₀·εr·A/d. موصول: V ثابت وتتغير Q. مفصول: Q ثابتة ويتغير V.
import { $, choice, fmt, make, slider } from '../ui.js';

const E0 = 8.854e-12, A = 0.01;

export default function () {
  const s = { v: 9, d: 0.4, er: 1, mode: 'on' };
  let q = 0, t = 0, flow = 0;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="لوحا مكثف بينهما عازل، وشحنات موجبة وسالبة ومجال كهربائي">
    <g data-part="source"><path class="wire" d="M60 128V50H205M60 172V250H205"/><path class="wire" d="M36 128H84" /><path class="wire" d="M48 142H72M36 158H84M48 172H72"/><text x="90" y="134">+</text>
      <path class="wire sw"/><circle class="term" cx="205" cy="50" r="5"/><circle class="term" cx="265" cy="50" r="5"/></g>
    <g data-part="leads"><path class="wire" d="M265 50H440V70M205 250H440V230"/><path class="wire load" d="M320 50V115M320 185V250"/><rect class="load gap" x="308" y="115" width="24" height="70"/><path class="wire dotflow ci top" d="M265 50H440V70"/><path class="wire dotflow ci bot" d="M440 230V250H205"/></g>
    <g data-part="dielectric"><rect class="die" x="360" width="240"/><g class="dip"></g></g>
    <g data-part="field" class="fld"></g>
    <g data-part="plates"><rect class="copper p1" x="350" width="260" height="16" rx="3"/><rect class="copper p2" x="350" width="260" height="16" rx="3"/><path class="wire l1"/><path class="wire l2"/></g>
    <g data-part="charge" class="chg"></g>
    <text class="big" x="30" y="312"></text><text class="mid a" x="30" y="350"></text><text class="mid b" x="30" y="382"></text><text class="mid c" x="30" y="414"></text></svg>`);
  const sv = slider({ label: 'جهد المصدر', min: 0, max: 12, step: 0.5, value: s.v, unit: 'V' }, v => { s.v = v; });
  const sd = slider({ label: 'المسافة بين اللوحين', min: 0.1, max: 1, step: 0.05, value: s.d, format: v => `${(+v).toFixed(2)} mm` }, v => { s.d = v; });
  const ce = choice('المادة العازلة', [[1, 'هواء'], [4, 'ورق']], s.er, v => { s.er = +v; });
  const cm = choice('التوصيل', [['on', 'موصول بالمصدر'], ['off', 'مفصول'], ['load', 'تفريغ في مقاومة']], s.mode, v => { s.mode = v; });
  const cap = () => E0 * s.er * A / (s.d / 1000);
  return {
    el, controls: [sv, sd, ce, cm],
    set(o) { Object.assign(s, o); if (o.q0) q = o.q0; sv.set(s.v); sd.set(s.d); ce.set(s.er); cm.set(s.mode); },
    frame(dt) {
      t += dt;
      const c = cap(), target = s.mode === 'on' ? c * s.v : s.mode === 'off' ? q : 0, old = q;
      q = dt ? target + (q - target) * Math.exp(-dt / 0.7) : target;
      const rate = dt ? (q - old) / dt : 0; flow = (flow + Math.max(-90, Math.min(90, rate * 3e9)) * dt) % 20;
      const v = q / c, half = 14 + s.d * 46, y1 = 150 - half, y2 = 150 + half;
      $('.p1', el).setAttribute('y', y1 - 16); $('.p2', el).setAttribute('y', y2);
      $('.l1', el).setAttribute('d', `M440 60V${y1 - 16}`); $('.l2', el).setAttribute('d', `M440 240V${y2 + 16}`);
      const die = $('.die', el); die.setAttribute('y', y1); die.setAttribute('height', half * 2); die.style.fill = s.er > 1 ? '#e2b87a' : 'transparent'; die.style.opacity = 0.55;
      $('.sw', el).setAttribute('d', s.mode === 'on' ? 'M205 50H265' : 'M205 50L255 22');
      for (const x of el.querySelectorAll('.load')) x.style.display = s.mode === 'load' ? '' : 'none';
      const n = Math.min(16, Math.round(q / 1e-9 + (q > 2e-10 ? 0.5 : 0))), f = Math.min(12, Math.round(v / s.d / 4 + (v > 0.1 ? 0.5 : 0)));
      const sig = `${n}|${f}|${s.d}|${s.er}`;
      if (el.sig !== sig) {
        el.sig = sig;
        const at = (k, m) => 360 + 240 * (k + 0.5) / m;
        $('.chg', el).innerHTML = Array.from({ length: n }, (_, k) => `<g transform="translate(${at(k, n)} ${y1 - 8})"><circle r="7" class="or"/><path stroke="#fff" stroke-width="2" d="M-4 0h8M0 -4v8"/></g><g transform="translate(${at(k, n)} ${y2 + 8})"><circle r="7" fill="var(--blue)"/><path stroke="#fff" stroke-width="2" d="M-4 0h8"/></g>`).join('');
        $('.fld', el).innerHTML = Array.from({ length: f }, (_, k) => `<path stroke="var(--or)" stroke-width="2.500" d="M${at(k, f)} ${y1 + 5}V${y2 - 5}m-5 -8l5 8l5 -8"/>`).join('');
        $('.dip', el).innerHTML = s.er > 1 && f && half > 20 ? Array.from({ length: 7 }, (_, k) => `<g transform="translate(${377 + k * 34} 150)"><ellipse rx="8" ry="14" fill="var(--sheet)" stroke="var(--draw)" stroke-width="1.500"/><path stroke="var(--draw)" stroke-width="1.500" d="M-3 -7h6M-3 7h6M0 4v6"/></g>`).join('') : '';
      }
      el.classList.toggle('on-coil', Math.abs(rate) > 2e-10); el.style.setProperty('--pc', (-flow).toFixed(1));
      $('.big', el).textContent = 'V = ' + fmt(v, 'V'); $('.a', el).textContent = 'C = ' + fmt(c, 'F'); $('.b', el).textContent = 'Q = ' + fmt(q, 'C'); $('.c', el).textContent = 'E = ' + fmt(c * v * v / 2, 'J');
    },
  };
}
