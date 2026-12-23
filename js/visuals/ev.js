// السيارة الكهربائية: مسار الطاقة عند القيادة والكبح والشحن المنزلي والسريع.
import { choice, make, slider } from '../ui.js';
import { flow, put, text } from './kit.js';

const FLOW = { drive: 'M250 262H330M410 262H470', brake: 'M470 262H410M330 262H250', ac: 'M70 128V170H120V196M120 238V262H170', dc: 'M70 128V170H200V218' };
export default function () {
  const s = { mode: 'drive', v: 90, q: 60 };
  let t = 0, a = 0;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="سيارة كهربائية من الداخل ومسار الطاقة فيها">
    <g data-part="body"><path class="wire" fill="none" d="M40 330V214q4-18 30-22l84-14 72-66q14-12 36-12h130q24 0 40 16l58 60 84 16q26 6 26 30v108"/><path class="wire" d="M40 330H92M196 330H444M548 330H600"/></g>
    <g data-part="wheels"><g class="wh"><circle class="gap" cx="144" cy="334" r="46"/><path class="wire" d="M144 296V372M106 334H182"/></g><g class="wh2"><circle class="gap" cx="496" cy="334" r="46"/><path class="wire" d="M496 296V372M458 334H534"/></g></g>
    <g data-part="port"><circle class="gap" cx="70" cy="110" r="17"/><path class="wire" d="M64 104v8M76 104v8"/><text class="sm" x="94" y="104">منفذ الشحن</text></g>
    <g data-part="obc"><rect class="gap ob" x="84" y="196" width="72" height="42" rx="5"/><text class="sm" x="120" y="222" text-anchor="middle" direction="ltr">AC→DC</text></g>
    <g data-part="battery"><rect class="gap" x="170" y="218" width="110" height="88" rx="6"/><rect class="lv" x="175" y="223" height="78" fill="var(--ok)" opacity=".55"/><text class="mid" x="225" y="258" text-anchor="middle">بطارية</text><text class="mid qq" x="225" y="284" text-anchor="middle"></text></g>
    <g data-part="inverter"><rect class="gap" x="330" y="228" width="80" height="68" rx="6"/><path class="wire" d="M342 274h18M342 268h18M376 272q6-14 12 0t12 0"/><text class="sm" x="370" y="250" text-anchor="middle">عاكس</text></g>
    <g data-part="motor"><circle class="gap" cx="496" cy="262" r="28"/><text class="big" x="496" y="270" text-anchor="middle">M</text></g>
    <path class="wire dotflow ci" d=""/>
    <text class="mid st" x="320" y="412" text-anchor="middle"></text><text class="big pw" x="320" y="66" text-anchor="middle"></text></svg>`);
  const cm = choice('الحالة', [['drive', 'قيادة'], ['brake', 'كبح'], ['ac', 'شحن منزلي'], ['dc', 'شحن سريع']], s.mode, v => { s.mode = v; }), cv = slider({ label: 'السرعة', min: 20, max: 140, step: 10, value: s.v, unit: 'km/h' }, v => { s.v = v; }), cq = slider({ label: 'نسبة الشحن', min: 5, max: 100, step: 5, value: s.q, unit: '%' }, v => { s.q = v; });
  return {
    el, controls: [cm, cv, cq],
    set(o) { Object.assign(s, o); cm.set(s.mode); cv.set(s.v); cq.set(s.q); },
    frame(dt) {
      t += dt; const move = s.mode === 'drive' || s.mode === 'brake', m = s.v / 3.6;
      if (move) a += dt * s.v * 3;
      el.querySelector('.wh').setAttribute('transform', `rotate(${-a % 360} 144 334)`); el.querySelector('.wh2').setAttribute('transform', `rotate(${-a % 360} 496 334)`);
      // مقاومة تدحرج 1800 kg، وهواء CdA = 0.62، وكفاءة 0.88، وتوابع 0.5 kW
      const P = (1800 * 9.81 * 0.009 + 0.5 * 1.2 * 0.62 * m * m) * m / 0.88 / 1000 + 0.5, per = P / s.v * 100, dc = s.q <= 50 ? 150 : Math.max(20, 150 - (s.q - 50) * 2.7);
      put(el, '.lv', { width: s.q }); put(el, '.dotflow', { d: FLOW[s.mode] }); el.querySelector('.ob').style.opacity = s.mode === 'ac' ? 1 : 0.45;
      flow(el, t * (s.mode === 'dc' ? 110 : s.mode === 'ac' ? 30 : 20 + P * 2));
      text(el, { '.qq': s.q + '%', '.pw': s.mode === 'drive' ? P.toFixed(0) + ' kW' : s.mode === 'brake' ? '−' + (0.5 * 1800 * m * m / 3.6e6 * 0.65).toFixed(2) + ' kWh' : s.mode === 'ac' ? '7.4 kW' : dc.toFixed(0) + ' kW',
        '.st': s.mode === 'drive' ? `الاستهلاك نحو ${per.toFixed(0)} kWh لكل 100 km` : s.mode === 'brake' ? 'المحرك يعمل مولدًا ويعيد هذه الطاقة عند الوقوف' : s.mode === 'ac' ? 'الشاحن الداخلي يحول المتردد إلى مستمر' : s.q > 50 ? 'المحطة تخفض القدرة كلما امتلأت البطارية' : 'المستمر يدخل البطارية مباشرة' });
    },
  };
}
