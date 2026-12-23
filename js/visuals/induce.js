// مغناطيس يدخل ملفًا ويخرج منه. الفيض عبر اللفة يهبط مع البعد، والجهد e = −N·dΦ/dt. الحركة على الشاشة مبطّأة 5 مرات.
import { $, choice, fmt, make } from '../ui.js';
import { curve, lamp, text } from './kit.js';

const PEAK = 5e-4, A = 2.5, SLOW = 5, PX = 24, CX = 400, G = { x: 34, w: 270, y: 366, h: 52 };
const flux = x => PEAK * (1 + (x / A) ** 2) ** -1.5, HZ = { stop: 0, slow: 1, fast: 3 };

export default function () {
  const s = { move: 'fast', n: 300, on: true };
  let a = 0, ph = 0, buf = [];
  const back = [], front = [];
  for (let k = 0; k < 6; k++) { const x = 340 + k * 20; back.push(`<path d="M${x} 74Q${x + 10} 60 ${x + 10} 132T${x + 20} 190"/>`); front.push(`<path d="M${x} 74Q${x - 14} 132 ${x} 190"/>`); }
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="مغناطيس يتحرك داخل ملف موصول بلمبة وفولتميتر، ومنحنى الفيض والجهد">
    <g data-part="coil"><g fill="none" stroke="var(--copper)" stroke-width="8" opacity=".5">${back.join('')}</g></g>
    <g class="mv"><g data-part="flux" fill="none" stroke="var(--blue)" stroke-width="3" stroke-dasharray="9 8">${[34, 58].map(r => `<path d="M60 -8C${60 + r} ${-r * 1.4} ${-60 - r} ${-r * 1.4} -60 -8M60 8C${60 + r} ${r * 1.4} ${-60 - r} ${r * 1.4} -60 8"/>`).join('')}</g>
      <g data-part="magnet"><rect x="-60" y="-22" width="60" height="44" fill="#3b6fd0" stroke="var(--draw)"/><rect y="-22" width="60" height="44" fill="#d9483b" stroke="var(--draw)"/><text x="-30" y="8" text-anchor="middle" style="fill:#fff;font-weight:700">S</text><text x="30" y="8" text-anchor="middle" style="fill:#fff;font-weight:700">N</text></g></g>
    <g data-part="coil"><g fill="none" stroke="var(--copper)" stroke-width="8">${front.join('')}</g></g>
    <g data-part="lenz"><g class="lz"><path class="ar" fill="var(--or)"/><text class="big pole" x="318" y="56" text-anchor="middle"></text></g></g>
    <path class="wire" d="M340 190V316H470M460 190V240H510M550 240H600V316H526"/><path class="wire" d="M340 240H372M428 240H460"/><path class="wire sw"/><circle class="term" cx="510" cy="240" r="5"/><circle class="term" cx="550" cy="240" r="5"/>
    <path class="wire dotflow ci" d="M340 190V316H600V240H460V190"/>
    <g data-part="meter"><circle class="frame" cx="400" cy="240" r="28"/><text class="onnavy" x="400" y="262" text-anchor="middle">V</text><path class="ndl" stroke="#ffb52e" stroke-width="3" d="M400 246V217"/></g>
    <g data-part="lamp">${lamp(498, 316, '', 20)}</g>
    <g data-part="curve" class="graph"><path class="ax" d="M${G.x} 300V432M${G.x} ${G.y}H${G.x + G.w + 8}"/><path class="cf" fill="none" stroke="var(--blue)" stroke-width="3"/><path class="ce" fill="none" stroke="var(--or)" stroke-width="4"/><text x="${G.x + 8}" y="306" style="fill:var(--blue)">Φ</text><text x="${G.x + 34}" y="306" style="fill:var(--ortext)">e</text></g>
    <text class="mid ps" x="20" y="34"></text><text class="big ev" x="340" y="376"></text><text class="mid fv" x="340" y="406"></text><text class="mid iv" x="340" y="432"></text></svg>`);
  const cm = choice('حركة المغناطيس', [['stop', 'ساكن'], ['slow', 'بطيئة'], ['fast', 'سريعة']], s.move, v => { s.move = v; });
  const cn = choice('عدد اللفات', [[100, '100'], [300, '300'], [500, '500']], s.n, v => { s.n = +v; });
  const cs = choice('الدائرة', [[true, 'مغلقة'], [false, 'مفتوحة']], s.on, v => { s.on = v === 'true'; });
  const pos = q => -5 + 5 * Math.sin(q);
  return {
    el, controls: [cm, cn, cs],
    set(o) { Object.assign(s, o); if (o.at != null) a = o.at; cm.set(s.move); cn.set(s.n); cs.set(s.on); },
    frame(dt) {
      const w = 2 * Math.PI * HZ[s.move]; a += w / SLOW * dt;
      const x = pos(a), v = 5 * Math.cos(a) * w, slope = (flux(x + 0.01) - flux(x - 0.01)) / 0.02, e = -s.n * slope * v, F = flux(x);
      const R = 20 + s.n * 0.02, i = s.on ? e / R : 0;
      if (dt) { buf.push([F / PEAK, e / 6]); if (buf.length > 240) buf.shift(); }
      const line = (k, h) => buf.length > 1 ? curve(G.x, G.y, (buf.length - 1) / 239 * G.w, h, u => Math.max(-1.1, Math.min(1.1, buf[Math.round(u * (buf.length - 1))][k])), buf.length - 1) : 'M0 0';
      $('.cf', el).setAttribute('d', line(0, G.h)); $('.ce', el).setAttribute('d', line(1, G.h));
      $('.mv', el).setAttribute('transform', `translate(${(CX + x * PX).toFixed(1)} 132)`);
      $('.sw', el).setAttribute('d', s.on ? 'M510 240H550' : 'M510 240L544 218');
      $('.ndl', el).setAttribute('transform', `rotate(${Math.max(-55, Math.min(55, e / 6 * 55)).toFixed(1)} 400 252)`);
      $('.lp .glow', el).style.opacity = Math.min(1, Math.abs(i) / 0.2).toFixed(2);
      ph += i * 260 * dt; el.style.setProperty('--pc', (-ph % 20).toFixed(1)); el.classList.toggle('on-coil', Math.abs(i) > 0.004);
      // لنز: وجه الملف يصد المغناطيس الداخل ويجذب الخارج
      const f = Math.min(1, Math.abs(i) / 0.15), d = v > 0 ? -1 : 1, X = 270, L = 26 + 50 * f;
      $('.lz', el).style.opacity = f > 0.06 ? 1 : 0; $('.ar', el).setAttribute('d', `M${X} 44h${d * L}v-9l${d * 20} 14l${-d * 20} 14v-9h${-d * L}z`);
      text(el, { '.pole': v > 0 ? 'N' : 'S', '.ev': 'e = ' + fmt(Math.abs(e) < 0.005 ? 0 : e, 'V'), '.fv': 'Φ = ' + fmt(F, 'Wb'), '.iv': 'I = ' + fmt(Math.abs(i) < 5e-4 ? 0 : i, 'A'), '.ps': s.move === 'stop' ? 'ساكن: لا جهد' : v > 0 ? 'يدخل: الفيض يزيد' : 'يخرج: الفيض ينقص' });
    },
  };
}
