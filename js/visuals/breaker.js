// قاطع مصغّر 16A منحنى C: فصل حراري (نموذج I²t مبسّط) وفصل مغناطيسي لحظي عند نحو 7.5×In.
import { $, choice, fmt, make, slider } from '../ui.js';

const IN = 16, TAU = 200, KTH = 1.2 ** 2, MAG = 7.5, FAST = 20;

export default function () {
  const s = { i: 10, on: true };
  let heat = 0, t = 0, arc = 0, a = 0, why = '';
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="مقطع في قاطع مصغّر يبين الشريحة ثنائية المعدن والملف المغناطيسي والتماس وحجرة إطفاء القوس">
    <path data-part="case" d="M50 60H230V20H390V60H590V330H50z" fill="light-dark(#eef2f8,#16233a)" stroke="var(--draw)" stroke-width="2"/>
    <g data-part="terminals"><rect class="gold" x="58" y="180" width="40" height="34" rx="3"/><rect class="gold" x="542" y="180" width="40" height="34" rx="3"/><path class="wire" d="M10 197H58M582 197H630"/></g>
    <g data-part="magnet"><path stroke="var(--copper)" stroke-width="7" d="M98 197H120M120 197${Array.from({ length: 6 }, (_, k) => `C${120 + k * 16} 160 ${138 + k * 16} 160 ${136 + k * 16} 197`).join('')}H236"/><rect class="steel pl" x="126" y="190" width="84" height="14" rx="3"/></g>
    <g data-part="contacts"><rect class="gold" x="236" y="186" width="14" height="24" rx="4"/><g class="blade"><path class="copper" d="M250 191H350V203H250z"/><rect class="gold" x="246" y="185" width="14" height="24" rx="4"/></g><circle class="term" cx="350" cy="197" r="7"/></g>
    <g data-part="chute"><path stroke="var(--steel)" stroke-width="5" d="M190 236V310M204 236V310M218 236V310M232 236V310M246 236V310M260 236V310"/></g><path class="arc" fill="#ffb52e" d="M236 206l-8 26 9 -6 0 22 10 -22 8 6 -4 -26z"/>
    <g data-part="bimetal"><path class="wire" d="M350 197Q380 230 400 290"/><path class="bi1" style="stroke:var(--steel);stroke-width:6"/><path class="bi2"/><path class="wire" d="M480 300Q520 300 542 206" /><circle class="term" cx="480" cy="300" r="5"/></g>
    <g data-part="latch"><g class="lat"><path class="steel lt" d="M340 120H470V134H340z"/></g><circle class="term" cx="470" cy="127" r="6"/><path class="spring" d="M350 134l8 6 -14 8 14 8 -14 8 8 8V188"/></g>
    <g data-part="handle"><g class="hd"><path d="M296 60V14h28V60z" fill="var(--or)" stroke="var(--draw)" stroke-width="2"/></g><circle class="term" cx="310" cy="66" r="9"/><path class="wire" d="M312 76L346 120"/></g>
    <path class="wire dotflow ci" d="M10 197H98M236 197H350Q380 230 400 290L480 300Q520 300 542 206V197H630"/>
    <text class="big" x="50" y="370"></text><text class="mid" x="50" y="402"></text><rect class="gap" x="330" y="354" width="260" height="16" rx="4"/><rect class="or lvl" x="330" y="354" height="16" rx="4"/><text class="sm" x="590" y="394" text-anchor="end">حرارة الشريحة، الزمن مسرّع 20 مرة</text></svg>`);
  const si = slider({ label: 'تيار الحمل (الاسمي 16A)', min: 0, max: 160, step: 1, value: s.i, format: v => `${v} A` }, v => { s.i = v; });
  const ch = choice('المقبض', [[true, 'ON'], [false, 'OFF']], true, v => { s.on = v === 'true'; why = ''; });
  const trip = w => { s.on = false; why = w; arc = 0.4; ch.set(false); };
  return {
    el, controls: [si, ch],
    set(o) { Object.assign(s, o); if (o.heat != null) heat = o.heat; why = ''; si.set(s.i); ch.set(s.on); },
    frame(dt) {
      t += dt;
      const r = s.on ? s.i / IN : 0, end = r * r / KTH;
      heat = end + (heat - end) * Math.exp(-dt * FAST / TAU);
      if (s.on && r >= MAG) trip('فصل لحظي'); else if (s.on && heat >= 1) trip('فصل حراري');
      arc = Math.max(0, arc - dt);
      const goal = s.on ? 0 : 1; a = dt ? a + Math.sign(goal - a) * Math.min(Math.abs(goal - a), 9 * dt) : goal;
      $('.blade', el).setAttribute('transform', `rotate(${-28 * a} 350 197)`); $('.lat', el).setAttribute('transform', `rotate(${8 * a} 470 127)`); $('.hd', el).setAttribute('transform', `rotate(${-20 + 40 * a} 310 66)`);
      const b = Math.min(1, heat) * 34;
      const curve = o => `M480 ${300 + o}Q440 ${297 + o} 400 ${290 + o - b}`;
      $('.bi1', el).setAttribute('d', curve(0)); $('.bi2', el).setAttribute('d', curve(6));
      $('.bi2', el).setAttribute('style', `stroke:color-mix(in srgb,#f03a17 ${Math.min(100, heat * 100).toFixed(0)}%,var(--copper));stroke-width:6`);
      $('.pl', el).setAttribute('x', 126 + (why === 'فصل لحظي' ? 24 : Math.min(1, r / MAG) * 6));
      $('.arc', el).style.opacity = arc ? 0.95 : 0;
      const flow = s.on && s.i > 0; el.classList.toggle('on-coil', flow); el.style.setProperty('--pc', (8 * Math.sin(t * 6)).toFixed(1));
      $('.lvl', el).setAttribute('width', Math.min(1, heat) * 260);
      const sec = end > 1 ? TAU * Math.log(end / (end - 1)) : Infinity;
      $('.big', el).textContent = s.on ? 'I = ' + fmt(s.i, 'A') : why || 'مفتوح يدويًا';
      $('.mid', el).textContent = s.on ? (sec === Infinity ? 'لا يفصل عند هذا التيار' : `يفصل خلال ${sec < 60 ? Math.round(sec) + ' ثانية' : (sec / 60).toFixed(1) + ' دقيقة'} تقريبًا`) : `كان التيار ${s.i} A`;
    },
  };
}
