// بيت من أعلى ولوحته: خط واحد لكل شيء، أم خطوط منفصلة؟ العطل يبين الفرق.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const RO = [['b', 'غرفة نوم', 24, 24, 150, 130], ['l', 'الصالة', 174, 24, 190, 130], ['k', 'المطبخ', 24, 154, 150, 130], ['w', 'الحمام', 174, 154, 190, 130]];
// الخطوط: الاسم، القاطع، اللون، الغرف
const CI = [['الإنارة', '10A', '#e0a020', 'blkw'], ['المقابس', '16A', '#2f7fd6', 'bl'], ['المطبخ', '16A', '#1f9d61', 'k'], ['المكيف', '20A', '#8a5ad0', 'b'], ['السخان', '20A', '#d9483b', 'w']];
const EV = { ok: ['كل شيء يعمل', 'والأحمال موزعة على القواطع'], short: ['قصر في إبريق المطبخ', 'من ينطفئ معه؟'], heavy: ['المكيف والسخان والفرن معًا', 'من يتحمل؟'] };
export default function () {
  const s = { d: 'good', e: 'ok' }; let t = 0;
  const el = board('مخطط بيت من أربع غرف ولوحة قواطع', `
    ${RO.map(([k, n, x, y, w, h]) => `<rect class="rm r-${k}" x="${x}" y="${y}" width="${w}" height="${h}" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="${x + w / 2}" y="${y + h - 12}" text-anchor="middle">${n}</text>`).join('')}
    <g data-part="light">${RO.map(([k, , x, y, w]) => `<circle class="gl2 g-${k}" cx="${x + w / 2}" cy="${y + 40}" r="28" fill="#ffc94d"/><circle cx="${x + w / 2}" cy="${y + 40}" r="13" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><path d="M${x + w / 2 - 9} ${y + 31}l18 18M${x + w / 2 + 9} ${y + 31}l-18 18" stroke="var(--draw)" stroke-width="2.5"/>`).join('')}</g>
    <g data-part="socket">${[[38, 116], [330, 116], [38, 196]].map(([x, y]) => `<rect x="${x}" y="${y}" width="20" height="20" rx="4" fill="#2f7fd6" stroke="var(--draw)" stroke-width="2"/><circle cx="${x + 6}" cy="${y + 10}" r="2" fill="#fff"/><circle cx="${x + 14}" cy="${y + 10}" r="2" fill="#fff"/>`).join('')}</g>
    <g data-part="heavy"><rect x="34" y="34" width="44" height="18" rx="4" fill="#8a5ad0" stroke="var(--draw)" stroke-width="2"/><rect x="320" y="166" width="30" height="50" rx="9" fill="#d9483b" stroke="var(--draw)" stroke-width="2"/><rect x="126" y="166" width="38" height="38" rx="3" fill="#1f9d61" stroke="var(--draw)" stroke-width="2"/></g>
    <g data-part="wet"><path d="M196 228q12 -18 24 0a12 12 0 1 1 -24 0z" fill="var(--blue)" stroke="var(--draw)" stroke-width="2"/></g>
    <path class="fire" d="M80 246l12 -20l-4 -2l14 -18l-3 16l7 1l-14 25z" fill="var(--bad)"/>
    <g data-part="board"><rect x="398" y="24" width="222" height="262" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><rect x="414" y="38" width="190" height="30" rx="4" fill="var(--steel)"/><text x="509" y="59" text-anchor="middle">رئيسي مع حماية تسرب</text>${CI.map((c, i) => `<g class="ci c${i}"><rect x="414" y="${78 + i * 40}" width="190" height="32" rx="4" fill="none" stroke="${c[2]}" stroke-width="3"/><rect class="hd" x="420" y="${84 + i * 40}" width="26" height="20" rx="3"/><text class="cn" x="${526}" y="${100 + i * 40}" text-anchor="middle"></text></g>`).join('')}</g>
    <text class="big m1" x="320" y="344" text-anchor="middle"></text><text class="mid m2" x="320" y="388" text-anchor="middle"></text>`);
  const cd = choice('التقسيم', [['good', 'خطوط منفصلة'], ['one', 'خط واحد']], s.d, v => { s.d = v; t = 0; }), ce = choice('ماذا حدث؟', [['ok', 'لا شيء'], ['short', 'قصر في المطبخ'], ['heavy', 'أحمال كبيرة معًا']], s.e, v => { s.e = v; t = 0; });
  return {
    el, controls: [cd, ce],
    set(o) { Object.assign(s, o); cd.set(s.d); ce.set(s.e); t = 0; },
    frame(dt) {
      t += dt; const one = s.d === 'one', late = t > (s.e === 'heavy' ? 1.6 : 0.5), trip = i => late && (one ? i === 0 && s.e !== 'ok' : s.e === 'short' && i === 2), dark = one && trip(0);
      CI.forEach((c, i) => { const g = $('.c' + i, el); g.style.opacity = one && i ? 0.12 : 1; $('.hd', g).style.fill = trip(i) ? 'var(--bad)' : 'var(--ok,#1f9d61)'; text(g, { '.cn': one ? (i ? '' : 'كل البيت 20A') : `${c[0]} ${c[1]}` }); });
      for (const [k] of RO) { $('.g-' + k, el).style.opacity = dark ? 0 : 0.75; $('.r-' + k, el).style.fill = dark ? 'color-mix(in srgb,var(--draw) 30%,var(--sheet))' : 'var(--sheet)'; }
      $('.fire', el).style.opacity = s.e === 'short' && t < 0.7 && t % 0.2 < 0.13 ? 1 : 0;
      text(el, { '.m1': dark ? 'البيت كله مظلم' : trip(2) ? 'المطبخ وحده انفصل' : EV[s.e][0], '.m2': dark ? 'خط واحد: أي عطل يطفئ كل شيء' : s.e === 'short' ? 'الإنارة باقية فترى طريقك إلى اللوحة' : s.e === 'heavy' && !one ? 'لكل حمل كبير خطه، فلا يفصل شيء' : one ? 'يعمل الآن، حتى يأتي أول عطل' : EV.ok[1] });
    },
  };
}
