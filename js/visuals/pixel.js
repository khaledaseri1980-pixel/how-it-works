// بكسل مكبر بثلاثة ألوان. في LCD إضاءة خلفية وبلورات تحجب، وفي OLED كل نقطة تضيء وحدها.
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

const SEG = ['M86 60H164', 'M170 66V134', 'M170 146V214', 'M86 220H164', 'M80 146V214', 'M80 66V134', 'M86 140H164'], DIG = ['012345', '12', '01643', '01623', '5612', '05623', '056432', '012', '0123456', '012356'].map(x => [...x].map(Number));
export default function () {
  const s = { m: 'lcd', r: 255, g: 140, b: 0 };
  let t = 0;
  const el = board('بكسل واحد مكبر وطبقات الشاشة واللون الناتج', `
    <g data-part="pixel" class="px">${['r', 'g', 'b'].map((c, i) => `<rect x="${40 + i * 58}" y="50" width="52" height="180" rx="6" fill="#05080f" stroke="var(--draw)" stroke-width="2"/><rect class="p${c}" x="${44 + i * 58}" y="54" width="44" height="172" rx="4" fill="${['#ff2a1a', '#25e04a', '#2a6bff'][i]}"/><text class="mid v${c}" x="${66 + i * 58}" y="258" text-anchor="middle"></text>`).join('')}</g>
    <g data-part="digit" class="dg"><rect x="50" y="30" width="150" height="220" rx="10" fill="#0a1220" stroke="var(--draw)" stroke-width="3"/>${SEG.map((d, i) => `<path class="z${i}" d="${d}" stroke-width="16" stroke-linecap="round"/>`).join('')}</g>
    <g data-part="layers"><g class="ly">${[0, 1, 2, 3].map(i => `<path class="y${i}" d="M${262 + i * 44} 92L${300 + i * 44} 64V206L${262 + i * 44} 234z" stroke="var(--draw)" stroke-width="2"/>`).join('')}</g><text class="mid ln" x="352" y="270" text-anchor="middle"></text></g>
    <g data-part="eye"><rect class="mix" x="486" y="70" width="130" height="130" rx="14" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="551" y="234" text-anchor="middle">ما تراه عينك</text></g>
    <g data-part="power"><text class="sm" x="60" y="318">استهلاك الشاشة</text><rect x="230" y="302" width="380" height="20" rx="4" fill="var(--steel2)"/><rect class="pw" x="230" y="302" height="20" rx="4" fill="var(--or)"/></g>
    <text class="mid r1" x="320" y="368" text-anchor="middle"></text><text class="mid r2" x="320" y="404" text-anchor="middle"></text>`);
  const cm = choice('الشاشة', [['lcd', 'LCD'], ['oled', 'OLED'], ['seg', 'سبع قطع']], s.m, v => { s.m = v; }), mk = (k, n) => slider({ label: n, min: 0, max: 255, step: 5, value: s[k] }, v => { s[k] = v; }), cr = mk('r', 'أحمر'), cg = mk('g', 'أخضر'), cb = mk('b', 'أزرق');
  return {
    el, controls: [cm, cr, cg, cb],
    set(o) { Object.assign(s, o); cm.set(s.m); cr.set(s.r); cg.set(s.g); cb.set(s.b); },
    frame(dt) {
      t += dt; const seg = s.m === 'seg', lcd = s.m === 'lcd', on = (c, k) => { $(c, el).style.display = k ? '' : 'none'; }, n = Math.floor(t) % 10, floor = lcd ? 0.05 : 0; on('.px', !seg); on('.dg', seg); on('.ly', !seg); on('.ln', !seg);
      for (const k of 'rgb') { $('.p' + k, el).style.opacity = Math.max(floor, s[k] / 255); } SEG.forEach((_, i) => $('.z' + i, el).setAttribute('stroke', DIG[n].includes(i) ? '#ff3b2a' : '#2a1a22'));
      const c = k => Math.round(Math.max(floor * 255, s[k])); put(el, '.mix', { fill: seg ? '#ff3b2a' : `rgb(${c('r')},${c('g')},${c('b')})` }); const sum = (s.r + s.g + s.b) / 765;
      if (!seg) { const col = lcd ? ['#ffffff', '#b8c4d8', '#7a8aa5', `rgb(${c('r')},${c('g')},${c('b')})`] : ['#2a313c', '#2a313c', `rgb(${c('r')},${c('g')},${c('b')})`, '#cfe0ff55']; col.forEach((v, i) => put(el, '.y' + i, { fill: v })); }
      put(el, '.pw', { width: (380 * (seg ? DIG[n].length / 7 * 0.2 : lcd ? 0.75 : 0.05 + sum * 0.9)).toFixed(0) });
      text(el, { '.vr': `${s.r}`, '.vg': `${s.g}`, '.vb': `${s.b}`, '.ln': lcd ? 'ضوء خلفي ثم بلورات' : 'كل نقطة تضيء وحدها', '.r1': seg ? `الرقم ${n}: ${DIG[n].length} قطع مضيئة من 7` : sum === 0 ? (lcd ? 'أسود باهت: الضوء الخلفي يتسرب' : 'أسود تام: النقاط مطفأة') : lcd ? 'البلورة تحجب بعض الضوء عن كل لون' : 'تيار أكبر يعني نقطة أسطع', '.r2': seg ? 'سبع لمبات LED تكفي لكل الأرقام' : lcd ? 'الضوء الخلفي يعمل حتى في المشهد المظلم' : 'المشهد المظلم يوفر البطارية' });
    },
  };
}
