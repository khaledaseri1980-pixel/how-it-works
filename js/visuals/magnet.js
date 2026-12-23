// تيار واحد يمر في سلك مستقيم ثم في ملف 200 لفة (طوله 10 cm ومساحته 4 cm²). البوصلات على بعد 1 cm، ومجال الأرض الأفقي 30 µT.
// قضيب الحديد المفتوح يضاعف المجال نحو 15 مرة فقط، كما في موضوع الملفات.
import { $, choice, fmt, make, slider } from '../ui.js';
import { text } from './kit.js';

const MU = 4e-7 * Math.PI, N = 200, LEN = 0.1, AREA = 4e-4, EARTH = 30e-6, C = [122, 132], R = 68;
const DIAL = [0, 90, 180, 270].map(a => [a, C[0] + R * Math.cos(a * Math.PI / 180), C[1] - R * Math.sin(a * Math.PI / 180)]);

export default function () {
  const s = { i: 2, dir: 1, core: 'iron' };
  let t = 0, ph = 0, fl = 0;
  const back = [], front = [];
  for (let k = 0; k < 9; k++) { const x = 344 + k * 24; back.push(`<path d="M${x} 82Q${x + 12} 70 ${x + 12} 132T${x + 24} 184"/>`); front.push(`<path d="M${x} 82Q${x - 14} 132 ${x} 184"/>`); }
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="سلك تحيط به بوصلات، وملف يصنع مجالًا مغناطيسيًا بالتيار نفسه">
    <g data-part="field" fill="none"><g class="rings" stroke="var(--blue)" stroke-width="3" stroke-dasharray="12 9">${[36, 100].map(r => `<circle cx="${C[0]}" cy="${C[1]}" r="${r}"/>`).join('')}</g></g>
    <g data-part="wire"><circle class="copper" cx="${C[0]}" cy="${C[1]}" r="17"/><g class="out"><circle cx="${C[0]}" cy="${C[1]}" r="5" fill="var(--draw)"/></g><path class="in wire" d="M${C[0] - 9} ${C[1] - 9}l18 18m0 -18l-18 18"/></g>
    <g data-part="compass">${DIAL.map(([, x, y]) => `<circle class="frame" cx="${x}" cy="${y}" r="19"/><g class="nd" transform="translate(${x} ${y})"><path d="M0 -16L5 0H-5z" fill="var(--bad)"/><path d="M0 16L5 0H-5z" fill="var(--steel)"/></g>`).join('')}</g>
    <g fill="none" stroke="var(--copper)" stroke-width="8" opacity=".5">${back.join('')}</g>
    <g data-part="core"><rect class="steel lt cr" x="312" y="106" width="276" height="52" rx="4"/></g>
    <g data-part="flux">${[-14, 0, 14].map((y, k) => `<path class="flux" fill="none" d="M330 ${132 + y}H574${y ? `C${620 + k * 4} ${132 + y} 630 ${132 + y * 7.4} 452 ${132 + y * 7.4}S${284 - k * 4} ${132 + y} 330 ${132 + y}` : 'H628M276 132H330'}"/>`).join('')}<ellipse cx="452" cy="132" rx="13" ry="26" fill="var(--or)" opacity=".75" stroke="var(--draw)"/></g>
    <g data-part="coil"><g fill="none" stroke="var(--copper)" stroke-width="8">${front.join('')}</g></g>
    <text class="big pl" x="296" y="142" text-anchor="middle"></text><text class="big pr" x="606" y="142" text-anchor="middle"></text>
    <g data-part="source"><path class="wire" d="M344 184V282H426M536 184V282H444M426 262V302M444 270V294"/><text class="pa" x="404" y="268"></text><text class="pb" x="456" y="268"></text><path class="wire dotflow ci" d="M426 282H344V184M536 184V282H444"/></g>
    <text class="mid" x="${C[0]}" y="286" text-anchor="middle">سلك من طرفه</text>
    <text class="big" x="30" y="346"></text><text class="mid a" x="30" y="378"></text><text class="mid b" x="30" y="404"></text><text class="mid c" x="30" y="430"></text></svg>`);
  const si = slider({ label: 'التيار', min: 0, max: 3, step: 0.25, value: s.i, unit: 'A' }, v => { s.i = v; });
  const cd = choice('اتجاه التيار', [[1, 'خارج نحوك'], [-1, 'داخل بعيدًا عنك']], s.dir, v => { s.dir = +v; });
  const cc = choice('قلب الملف', [['iron', 'حديد'], ['air', 'هواء']], s.core, v => { s.core = v; });
  return {
    el, controls: [si, cd, cc],
    set(o) { Object.assign(s, o); si.set(s.i); cd.set(s.dir); cc.set(s.core); },
    frame(dt) {
      t += dt; const I = s.i, k = I / 3, iron = s.core === 'iron';
      const bw = MU * I / (2 * Math.PI * 0.01), b = MU * N * I / LEN * (iron ? 15 : 1);
      el.querySelectorAll('.nd').forEach((n, j) => {
        const a = DIAL[j][0] * Math.PI / 180, x = -Math.sin(a) * bw * s.dir, y = Math.cos(a) * bw * s.dir + EARTH;
        n.setAttribute('transform', `translate(${DIAL[j][1]} ${DIAL[j][2]}) rotate(${(Math.atan2(x, y) * 180 / Math.PI).toFixed(1)})`);
      });
      fl -= dt * 30 * s.dir * (I ? 1 : 0); ph += dt * 22 * k * s.dir;
      $('.rings', el).style.opacity = I ? 0.25 + 0.75 * k : 0; $('.rings', el).style.strokeDashoffset = (-fl % 21).toFixed(1);
      $('.out', el).style.display = I && s.dir > 0 ? '' : 'none'; $('.in', el).style.display = I && s.dir < 0 ? '' : 'none';
      $('.cr', el).style.display = iron ? '' : 'none';
      for (const f of el.querySelectorAll('.flux')) { f.style.opacity = I ? (iron ? 0.3 + 0.7 * k : 0.12 + 0.25 * k) : 0; f.style.strokeDashoffset = (-fl % 28).toFixed(1); }
      el.style.setProperty('--pc', (-ph % 20).toFixed(1)); el.classList.toggle('on-coil', I > 0);
      text(el, { '.pl': I ? (s.dir > 0 ? 'N' : 'S') : '', '.pr': I ? (s.dir > 0 ? 'S' : 'N') : '', '.pa': s.dir > 0 ? '+' : '−', '.pb': s.dir > 0 ? '−' : '+' });
      $('text.big:not(.pl):not(.pr)', el).textContent = 'I = ' + fmt(I, 'A');
      text(el, { '.a': `مجال السلك: ${fmt(bw, 'T')}`, '.b': `مجال الملف: ${fmt(b, 'T')}`, '.c': `الفيض: ${fmt(b * AREA, 'Wb')}` });
    },
  };
}
