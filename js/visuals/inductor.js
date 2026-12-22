// ملف 200 لفة، طوله 10 cm ومساحته 4 cm². قضيب الحديد المفتوح يرفع المحاثة نحو 15 مرة فقط لأن الفيض يعود عبر الهواء.
import { $, choice, fmt, make } from '../ui.js';

const L0 = 4e-7 * Math.PI * 200 ** 2 * 4e-4 / 0.1, V = 12, R = 10, VD = 0.7, SLOW = 3000;

export default function () {
  const s = { on: false, core: 'iron' };
  let i = 0, t = 0, ph = 0, buf = [];
  const G = { x: 330, y: 410, w: 280, h: 100 };
  const back = [], front = [];
  for (let k = 0; k < 11; k++) { const x = 180 + k * 28; back.push(`<path d="M${x} 90Q${x + 14} 78 ${x + 14} 140T${x + 28} 192"/>`); front.push(`<path d="M${x} 90Q${x - 16} 140 ${x} 192"/>`); }
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="ملف حول قلب حديدي وخطوط المجال حوله ومنحنى صعود التيار">
    <g data-part="field" class="fx">${[0, 1, 2].map(k => `<path class="flux" d="M${160 - k * 26} 141H${480 + k * 26}C${600 + k * 14} 141 ${600 + k * 10} ${62 - k * 20} 320 ${62 - k * 20}S${40 - k * 10} 141 ${160 - k * 26} 141"/>`).join('')}</g>
    <g data-part="core"><rect class="steel lt cr" x="150" y="112" width="340" height="58" rx="4"/></g>
    <g data-part="coil"><g fill="none" stroke="var(--copper)" stroke-width="8">${front.join('')}</g></g>
    <g data-part="source"><path class="wire" d="M176 192V250H120M456 192V250H600V300H112M100 300H40V250H58M100 284V316M112 292V308"/><path class="wire sw"/><circle class="term" cx="62" cy="250" r="5"/><circle class="term" cx="112" cy="250" r="5"/><text x="122" y="290">12 V</text><text x="78" y="292">+</text></g>
    <g data-part="diode"><path class="wire" d="M176 250H300M336 250H456"/><path d="M336 236V264L306 250z" fill="var(--draw)"/><path class="wire" d="M303 234V266"/></g>
    <g data-part="source"><path class="wire dotflow ci" d="M62 250H176V200M456 200V250H600V300H40V250"/></g><g data-part="diode"><path class="wire dotflow no" d="M456 200V250H176V200"/></g>
    <g data-part="curve" class="graph"><path class="ax" d="M${G.x} ${G.y - G.h - 6}V${G.y}H${G.x + G.w + 10}"/><path class="crv"/><text x="${G.x - 10}" y="${G.y - G.h + 8}" text-anchor="end">I</text><text class="sm" x="${G.x + G.w}" y="${G.y + 24}" text-anchor="end">الزمن مبطّأ 3000 مرة</text></g>
    <text class="big" x="30" y="344"></text><text class="mid a" x="30" y="374"></text><text class="mid b" x="30" y="402"></text><text class="mid c" x="30" y="430"></text></svg>`);
  const cs = choice('المفتاح', [[true, 'مغلق'], [false, 'مفتوح']], s.on, v => { s.on = v === 'true'; });
  const cc = choice('القلب', [['iron', 'قلب حديدي'], ['air', 'دون قلب']], s.core, v => { s.core = v; });
  return {
    el, controls: [cs, cc],
    set(o) { Object.assign(s, o); if (o.i0 != null) i = o.i0; cs.set(s.on); cc.set(s.core); },
    frame(dt) {
      t += dt;
      const L = L0 * (s.core === 'iron' ? 15 : 1), tau = L / R, end = s.on ? V / R : -VD / R;
      i = Math.max(0, end + (i - end) * Math.exp(-dt / SLOW / tau));
      const vl = s.on ? V - R * i : i > 0 ? -VD - R * i : 0;
      if (dt) { buf.push(i); if (buf.length > 280) buf.shift(); }
      $('.crv', el).setAttribute('d', buf.map((y, k) => `${k ? 'L' : 'M'}${G.x + k} ${(G.y - y / 1.2 * G.h).toFixed(1)}`).join('') || 'M0 0');
      $('.sw', el).setAttribute('d', s.on ? 'M62 250H112' : 'M62 250L104 224');
      $('.cr', el).style.display = s.core === 'iron' ? '' : 'none';
      const b = i / 1.2; for (const f of el.querySelectorAll('.flux')) { f.style.opacity = b < 0.01 ? 0 : (s.core === 'iron' ? 0.25 + 0.75 * b : 0.3 * b); f.style.strokeDashoffset = -(t * 30) % 28; }
      ph -= 70 * b * dt; el.style.setProperty('--pc', (ph % 20).toFixed(1)); el.style.setProperty('--ph', (ph % 20).toFixed(1));
      el.classList.toggle('on-coil', s.on && b > 0.01); el.classList.toggle('on-no', !s.on && b > 0.01);
      $('.big', el).textContent = 'I = ' + fmt(i, 'A'); $('.a', el).textContent = 'VL = ' + fmt(vl, 'V'); $('.b', el).textContent = 'L = ' + fmt(L, 'H'); $('.c', el).textContent = 'E = ' + fmt(L * i * i / 2, 'J');
    },
  };
}
