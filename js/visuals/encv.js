// الترميز الدوراني التزايدي والمطلق، ثم خلية الحمل وجسر المقاومات.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const P = (r, a) => `${(150 + r * Math.cos(a)).toFixed(1)} ${(135 + r * Math.sin(a)).toFixed(1)}`, sec = (r1, r2, a, b) => `M${P(r1, a)}L${P(r2, a)}A${r2} ${r2} 0 ${b - a > Math.PI ? 1 : 0} 1 ${P(r2, b)}L${P(r1, b)}A${r1} ${r1} 0 ${b - a > Math.PI ? 1 : 0} 0 ${P(r1, a)}z`, TAU = Math.PI * 2;
const gray = n => n ^ (n >> 1), abs = [0, 1, 2, 3].map(k => [...Array(16)].map((_, i) => gray(i) >> (3 - k) & 1 ? sec(30 + k * 18, 47 + k * 18, i * TAU / 16, (i + 1) * TAU / 16) : '').join('')).join('');
export default function () {
  const s = { m: 'inc', w: 0.4, dir: '1', kg: 50 }; let t = 0, a = 0, cnt = 0;
  const el = board('قرص الترميز وخلية الحمل', `
    <g class="v-enc"><g data-part="disc"><circle cx="150" cy="135" r="104" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><g class="rot"><path class="pi" d="${[...Array(12)].map((_, i) => sec(66, 98, i * TAU / 12, (i + 0.5) * TAU / 12)).join('')}" fill="var(--draw)"/><path class="pa" d="${abs}" fill="var(--draw)"/></g><circle cx="150" cy="135" r="14" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/></g>
    <g data-part="eye" class="ey"></g><g data-part="wave" class="wv"><text class="mid" x="318" y="92">A</text><text class="mid" x="318" y="172">B</text><path class="wa" stroke="var(--or)" stroke-width="5" fill="none"/><path class="wb" stroke="var(--blue)" stroke-width="5" fill="none"/></g><g class="bits" data-part="code">${[0, 1, 2, 3].map(i => `<rect x="${360 + i * 62}" y="100" width="52" height="66" rx="8" stroke="var(--draw)" stroke-width="4"/><text class="big" x="${386 + i * 62}" y="144" text-anchor="middle"></text>`).join('')}</g></g>
    <g class="v-cell"><g data-part="beam"><path class="bm" stroke="var(--draw)" stroke-width="3" fill="var(--steel)"/><path d="M40 60V220" stroke="var(--draw)" stroke-width="14"/><path class="g1" stroke="#e8762d" stroke-width="7"/><path class="g2" stroke="#2f7fe0" stroke-width="7"/><g class="ld"><rect x="-26" y="-52" width="52" height="50" rx="6" fill="#8a5a2a" stroke="var(--draw)" stroke-width="3"/><text class="mid kgx" x="0" y="-20" text-anchor="middle" style="fill:#fff"></text></g></g>
    <g data-part="bridge"><path d="M480 50L570 140L480 230L390 140z" fill="none" stroke="var(--draw)" stroke-width="4"/>${[[525, 95, 45], [525, 185, -45], [435, 185, 45], [435, 95, -45]].map(([x, y, r], i) => `<rect x="${x - 22}" y="${y - 10}" width="44" height="20" fill="${i % 2 ? '#2f7fe0' : '#e8762d'}" stroke="var(--draw)" stroke-width="3" transform="rotate(${r} ${x} ${y})"/>`).join('')}<path d="M390 140H440M520 140H570" stroke="var(--draw)" stroke-width="4"/><circle cx="480" cy="140" r="40" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><text class="mid mv" x="480" y="147" text-anchor="middle" direction="ltr"></text></g></g>
    <text class="big m1" x="320" y="310" text-anchor="middle"></text><text class="mid m2" x="320" y="350" text-anchor="middle"></text><text class="mid m3" x="320" y="386" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('الجهاز', [['inc', 'ترميز تزايدي'], ['abs', 'ترميز مطلق'], ['cell', 'خلية حمل']], s.m, v => { s.m = v; }), cr = choice('اتجاه الدوران', [['1', 'مع الساعة'], ['-1', 'عكسها']], s.dir, v => { s.dir = v; if (s.m === 'cell') go('inc'); }), cw = slider('سرعة القرص', 'rpm', 0, 12, 1, s.w * 10, v => { s.w = v / 10; if (s.m === 'cell') go('inc'); }), ck = slider('الحمل', 'kg', 0, 100, 5, s.kg, v => { s.kg = +v; go('cell'); });
  return {
    el, controls: [cm, cr, cw, ck],
    set(o) { Object.assign(s, o); cm.set(s.m); cr.set(s.dir); cw.set(s.w * 10); ck.set(s.kg); },
    frame(dt) {
      t += dt; const cell = s.m === 'cell'; $('.v-enc', el).style.display = cell ? 'none' : ''; $('.v-cell', el).style.display = cell ? '' : 'none';
      if (cell) {
        const d = s.kg * 0.28; $('.bm', el).setAttribute('d', `M47 112Q200 112 330 ${112 + d}V${148 + d}Q200 148 47 148z`); $('.g1', el).setAttribute('d', `M80 109Q110 109 140 ${110 + d * 0.12}`); $('.g2', el).setAttribute('d', `M80 151Q110 151 140 ${152 + d * 0.12}`); $('.ld', el).setAttribute('transform', `translate(296 ${108 + d * 0.86})`);
        text(el, { '.kgx': s.kg, '.mv': `${(s.kg / 100 * 20).toFixed(1)} mV`, '.m1': `الخرج ${(s.kg / 100 * 20).toFixed(1)} mV`, '.m2': 'السطح العلوي يشتد فتزيد مقاومته، والسفلي ينضغط فتقل', '.m3': 'خلية 100 kg بحساسية 2 mV/V وتغذية 10 V' });
        return;
      }
      const dr = +s.dir, w = s.w / 10 * TAU, i = s.m === 'inc'; a += dr * w * dt; cnt += dr * w * dt / TAU * 48; $('.rot', el).setAttribute('transform', `rotate(${a * 180 / Math.PI} 150 135)`); $('.pi', el).style.display = i ? '' : 'none'; $('.pa', el).style.display = i ? 'none' : ''; $('.wv', el).style.display = i ? '' : 'none'; $('.bits', el).style.display = i ? 'none' : '';
      const md = (x, n) => (x % n + n) % n, A = q => md(-q * 12 / TAU, 1) < 0.5, Bq = q => md(-q * 12 / TAU + 0.25, 1) < 0.5;
      if (i) {
        const pt = f => { let d = '', p = null; for (let x = 350; x <= 610; x += 3) { const q = a - dr * w * (610 - x) / 55, v = f(q) ? 0 : 1; d += (p === null ? 'M' : 'L') + x + ' ' + (p === null || p === v ? '' : '') + v; p = v; } return d; }, dr1 = (f, y) => pt(f).replace(/([ML])(\d+) ([01])/g, (_, c, x, v) => `${c}${x} ${y + v * 44}`);
        $('.wa', el).setAttribute('d', dr1(A, 62)); $('.wb', el).setAttribute('d', dr1(Bq, 142)); $('.ey', el).innerHTML = [[0, A], [0.25, Bq]].map(([k, f], j) => { const [x, y] = P(82, k * TAU / 12).split(' '); return `<circle cx="${x}" cy="${y}" r="8" fill="${f(a) ? '#44505f' : '#ff5a3c'}" stroke="${j ? 'var(--blue)' : 'var(--or)'}" stroke-width="4"/>`; }).join('');
        text(el, { '.m1': `العداد ${Math.round(cnt)}`, '.m2': s.w ? (dr > 0 ? 'A يسبق B: مع عقارب الساعة' : 'B يسبق A: عكس عقارب الساعة') : 'القرص واقف فلا نبضات', '.m3': 'نبضة لكل خط، وأربع حواف تعد: 12 خطًا تعطي 48 عدة' });
      } else {
        const n = Math.floor(md(-a / TAU, 1) * 16), g = gray(n), bits = [0, 1, 2, 3].map(k => g >> (3 - k) & 1); el.querySelectorAll('.bits rect').forEach((x, k) => { x.style.fill = bits[k] ? '#ffd24a' : 'var(--sheet)'; }); el.querySelectorAll('.bits text').forEach((x, k) => { x.textContent = bits[k]; x.style.fill = bits[k] ? '#0b1524' : ''; });
        $('.ey', el).innerHTML = bits.map((b, k) => `<circle cx="${188.5 + k * 18}" cy="135" r="6" fill="${b ? '#44505f' : '#ff5a3c'}" stroke="var(--or)" stroke-width="3"/>`).join('');
        text(el, { '.m1': `الموضع ${n} من 16`, '.m2': 'لكل موضع شفرة، فيعرف مكانه فور عودة الكهرباء', '.m3': 'شفرة غراي: يتغير رقم واحد فقط بين كل موضعين' });
      }
    },
  };
}
