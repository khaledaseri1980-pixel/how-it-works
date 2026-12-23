// منبع 12V وR1 على التوالي وR2 على التوازي، ثم مكافئه. وفي التراكب منبعان على حمل واحد.
import { $, choice, slider } from '../ui.js';
import { board, flow, text } from './kit.js';

const V1 = 12, R1 = 6, R2 = 3, V2 = 6, par = (a, b) => a * b / (a + b), f = (x, d = 2) => x.toFixed(d);
export default function () {
  const s = { m: 'thev', rl: 4, src: 'both' };
  let t = 0;
  const res = (x, y, v, n, c = '') => v ? `<rect class="gap ${c}" x="${x - 12}" y="${y - 26}" width="24" height="52"/><text class="mid" x="${x + 20}" y="${y + 6}">${n}</text>` : `<rect class="gap ${c}" x="${x - 26}" y="${y - 12}" width="52" height="24"/><text class="mid" x="${x}" y="${y - 22}" text-anchor="middle">${n}</text>`, bat = (x, y, n, c = '') => `<g class="${c}"><rect x="${x - 14}" y="${y - 7}" width="28" height="14" fill="var(--sheet)"/><path class="wire" d="M${x - 18} ${y - 7}H${x + 18}M${x - 9} ${y + 7}H${x + 9}"/></g><text class="mid" x="${x + 24}" y="${y + 6}">${n}</text>`;
  const el = board('دائرة أصلية ومكافئها البسيط على الحمل نفسه', `
    <g data-part="original"><text class="mid" x="150" y="34" text-anchor="middle">الدائرة الأصلية</text><path class="wire" d="M40 90H280V250H40zM170 90V250"/><g class="lp l1"><path class="wire dotflow ci" d="M40 250V90H280V250H40"/></g>${bat(40, 170, '12V', 'b1')}${res(105, 90, 0, 'R1 6Ω')}<g class="r2">${res(170, 170, 1, 'R2 3Ω')}</g><g class="v2">${bat(170, 200, '6V', 'b2')}${res(170, 134, 1, 'R2 3Ω')}</g></g>
    <g data-part="load">${res(280, 170, 1, 'RL')}</g>
    <g data-part="equiv" class="eq"><text class="mid eqt" x="480" y="34" text-anchor="middle"></text><path class="wire" d="M390 90H570V250H390z"/><path class="wire dotflow ci" d="M390 250V90H570V250H390"/><g class="th">${bat(390, 170, '4V')}${res(480, 90, 0, 'Rth 2Ω')}</g><g class="no"><circle class="gap" cx="390" cy="170" r="24"/><path class="wire" d="M390 184V156M383 164L390 154L397 164"/><text class="mid" x="376" y="224" text-anchor="end">2A</text><path class="wire" d="M480 90V250"/>${res(480, 170, 1, '2Ω')}</g>${res(570, 170, 1, 'RL')}</g>
    <g data-part="sum" class="su"><text class="mid" x="480" y="60" text-anchor="middle">نصيب كل منبع من التيار</text>${['12V', '6V', 'المجموع'].map((n, i) => `<text class="sm" x="360" y="${112 + i * 56}">${n}</text><rect class="q${i}" x="430" y="${92 + i * 56}" height="28" fill="var(${['--or', '--blue', '--ok'][i]})"/><text class="mid z${i}" x="590" y="${113 + i * 56}" text-anchor="end"></text>`).join('')}</g>
    <g data-part="result"><text class="big r1" x="320" y="320" text-anchor="middle"></text><text class="mid r2t" x="320" y="358" text-anchor="middle"></text><text class="mid r3t" x="320" y="394" text-anchor="middle"></text></g>`);
  const cm = choice('الطريقة', [['thev', 'ثيفنن'], ['nort', 'نورتون'], ['super', 'التراكب']], s.m, v => { s.m = v; show(); }), cr = slider({ label: 'الحمل RL', min: 1, max: 20, step: 1, value: s.rl, unit: 'Ω', format: v => v + ' Ω' }, v => { s.rl = v; }), cs = choice('المنابع', [['one', '12V وحده'], ['two', '6V وحده'], ['both', 'معًا']], s.src, v => { s.src = v; }), show = () => { cs.hidden = s.m !== 'super'; };
  show();
  return {
    el, controls: [cm, cr, cs],
    set(o) { Object.assign(s, o); cm.set(s.m); cr.set(s.rl); cs.set(s.src); show(); },
    frame(dt) {
      t += dt; const sup = s.m === 'super', on = (c, k) => { $(c, el).style.display = k ? '' : 'none'; }, rth = par(R1, R2), Vt = V1 * R2 / (R1 + R2), i = Vt / (rth + s.rl), a = V1 * par(R2, s.rl) / (R1 + par(R2, s.rl)) / s.rl, b = V2 * par(R1, s.rl) / (R2 + par(R1, s.rl)) / s.rl, A = s.src === 'two' ? 0 : a, B = s.src === 'one' ? 0 : b, I = sup ? A + B : i;
      on('.r2', !sup); on('.v2', sup); on('.eq', !sup); on('.su', sup); on('.th', s.m === 'thev'); on('.no', s.m === 'nort'); $('.b1', el).style.opacity = sup && s.src === 'two' ? 0.15 : 1; $('.b2', el).style.opacity = s.src === 'one' ? 0.15 : 1; flow(el, t * (14 + I * 40), true);
      [A, B, A + B].forEach((v, k) => $('.q' + k, el).setAttribute('width', Math.max(1, Math.min(110, v * 38))));
      text(el, { '.eqt': s.m === 'thev' ? 'مكافئ ثيفنن' : 'مكافئ نورتون', '.z0': f(A), '.z1': f(B), '.z2': f(A + B), '.r1': `تيار الحمل ${f(I)} A وجهده ${f(I * s.rl)} V`, '.r2t': sup ? 'المنبع المطفأ يحل محله سلك' : 'القيمة نفسها في الدائرتين', '.r3t': sup ? '' : s.rl === 2 ? 'RL = Rth: أكبر قدرة تصل إلى الحمل' : `قدرة الحمل ${f(I * I * s.rl)} W` });
    },
  };
}
