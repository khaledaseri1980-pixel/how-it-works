// بلورة تحول الضغطة إلى جهد والجهد إلى اهتزاز، ومكثف فائق يمتلئ في ثوانٍ.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const M = { press: ['ضغطة تصنع آلاف الفولتات', 'الطاقة صغيرة، لكنها تكفي شرارة ولاعة'], drive: ['العكس: جهد متردد يهز البلورة', 'هكذا يصفر الجرس ويعمل السونار الطبي'], quartz: ['الكوارتز: 32768 اهتزازة في الثانية', 'نقسمها على 2 خمس عشرة مرة فتخرج ثانية'], cap: ['المكثف الفائق: امتلأ في ثوانٍ', 'الشحنات تصطف على سطح كربون مسامي'], race: ['البطارية تخزن أكثر بنحو 20 مرة أو أكثر', 'والمكثف أسرع، ويعيش مئات آلاف الدورات'] };
export default function () {
  const s = { m: 'press' }; let t = 0;
  const el = board('البيزو والمكثف الفائق', `<g class="a"><g data-part="ham" class="hm"><rect x="376" y="18" width="88" height="50" rx="6" fill="#8d949c" stroke="var(--draw)" stroke-width="5"/><path d="M420 18V0" stroke="var(--draw)" stroke-width="16"/></g>
    <g data-part="xtal" class="xt"><rect class="xb" x="360" width="120" fill="#c9a7ea" stroke="var(--draw)" stroke-width="5"/><path class="e1" stroke="#c9a64a" stroke-width="10"/><path class="e2" stroke="#c9a64a" stroke-width="10"/><text class="big p1" x="420" text-anchor="middle" style="fill:#0e1a2e"></text><text class="big p2" x="420" text-anchor="middle" style="fill:#0e1a2e"></text></g><path d="M340 250H500" stroke="var(--draw)" stroke-width="12"/>
    <path d="M360 100H240V140M360 234H240V196" fill="none" stroke="var(--draw)" stroke-width="5"/><g data-part="spark"><circle cx="240" cy="144" r="7" fill="var(--draw)"/><circle cx="240" cy="192" r="7" fill="var(--draw)"/><path class="sk" d="M240 150l-10 14 18 6-12 18" fill="none" stroke="#ff9a1f" stroke-width="6"/></g>
    <g class="sc"><rect x="44" y="104" width="150" height="104" rx="8" fill="#10233f" stroke="var(--draw)" stroke-width="4"/><path class="wv" fill="none" stroke="#7ee08a" stroke-width="4"/></g></g>
    <g class="b"><g data-part="scap"><rect x="380" y="52" width="150" height="190" rx="14" fill="#2f7de0" stroke="var(--draw)" stroke-width="5"/><path d="M455 66V228" stroke="#fff" stroke-width="4" stroke-dasharray="8 7"/><g class="io">${Array.from({ length: 28 }, (_, i) => `<circle r="6" cx="${i < 14 ? 396 + (i % 2) * 13 : 501 + (i % 2) * 13}" cy="${76 + Math.floor((i % 14) / 2) * 24}" fill="${i < 14 ? '#ffd24a' : '#ff8a7d'}"/>`).join('')}</g><path d="M416 52V30M494 52V30" stroke="var(--draw)" stroke-width="9"/></g>
    <g data-part="batt"><rect x="110" y="52" width="150" height="190" rx="14" fill="#fff" stroke="var(--draw)" stroke-width="5"/><rect x="150" y="34" width="70" height="18" rx="4" fill="#8d949c" stroke="var(--draw)" stroke-width="4"/><rect class="bf" x="120" width="130" fill="#2f9b57"/></g><text class="mid" x="455" y="276" text-anchor="middle">مكثف فائق</text><text class="mid" x="185" y="276" text-anchor="middle">بطارية ليثيوم</text></g>
    <text class="big m1" x="320" y="332" text-anchor="middle"></text><text class="mid m2" x="320" y="382" text-anchor="middle"></text>`);
  const c = choice('المشهد', [['press', 'ضغط'], ['drive', 'اهتزاز'], ['quartz', 'كوارتز'], ['cap', 'مكثف فائق'], ['race', 'مقارنة']], s.m, v => { s.m = v; t = 0; }), I = [...el.querySelectorAll('.io circle')];
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); t = 0; },
    frame(dt) {
      t += dt; const g = s.m === 'cap' || s.m === 'race'; $('.a', el).style.display = g ? 'none' : ''; $('.b', el).style.display = g ? '' : 'none';
      if (!g) {
        const p = s.m === 'press', k = p ? Math.max(0, Math.sin(t * 2.6)) ** 6 : 0, w = s.m === 'quartz' ? 22 : 9, v = p ? k : Math.sin(t * w), top = 104 + (p ? 14 * k : 7 * v), pos = v > 0.12, neg = v < -0.12;
        $('.hm', el).style.display = p ? '' : 'none'; $('.hm', el).setAttribute('transform', `translate(0 ${(-14 + 46 * k).toFixed(1)})`); const x = $('.xb', el); x.setAttribute('y', top.toFixed(1)); x.setAttribute('height', (240 - top).toFixed(1)); $('.e1', el).setAttribute('d', `M360 ${top.toFixed(1)}H480`); $('.e2', el).setAttribute('d', 'M360 238H480'); $('.p1', el).setAttribute('y', (top + 38).toFixed(1)); $('.p2', el).setAttribute('y', 226);
        $('.sk', el).style.opacity = p && k > 0.75 ? 1 : 0; let d = ''; for (let i = 0; i <= 70; i++) { const q = i / 70, u = p ? Math.max(0, Math.sin((t - (1 - q) * 3) * 2.6)) ** 6 : Math.sin((t - (1 - q) * (s.m === 'quartz' ? 1.2 : 1.6)) * w); d += `${i ? 'L' : 'M'}${(52 + q * 134).toFixed(1)} ${(p ? 194 - 76 * u : 156 - 38 * u).toFixed(1)}`; } $('.wv', el).setAttribute('d', d);
        text(el, { '.p1': pos ? '+' : neg ? '−' : '', '.p2': pos ? '−' : neg ? '+' : '' });
      } else {
        const q = t % 9, r = s.m === 'race', cap = r ? (q < 1.2 ? 1 : Math.max(0, 1 - (q - 1.2) / 1.2)) : Math.min(1, q / 2), bat = r ? 1 - q * 0.02 : 0.05 + q * 0.008; I.forEach((o, i) => { o.style.opacity = (i % 14) / 14 < cap ? 1 : 0.08; }); const h = 176 * bat, b = $('.bf', el); b.setAttribute('y', (235 - h).toFixed(1)); b.setAttribute('height', h.toFixed(1));
      }
      text(el, { '.m1': M[s.m][0], '.m2': M[s.m][1] });
    },
  };
}
