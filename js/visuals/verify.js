// خمسة فحوص بترتيبها، ولكل فحص نتيجة سليمة وأخرى معيبة.
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const T = { look: ['نظر', 'كل شيء مغطى ومثبت', 'غطاء ناقص وسلك ظاهر'], cont: ['استمرارية', '0.4 Ω', 'OL', 'سلك التأريض متصل', 'سلك التأريض مقطوع'], ins: ['عزل', '250 MΩ', '0.2 MΩ', 'أكبر من 1 ميغا أوم', 'العزل تالف: لا توصل الكهرباء'], pol: ['قطبية', 'L N PE', 'N L PE', 'كل سلك في مكانه', 'الحي في مكان التعادل'], rcd: ['قاطع التسرب', '24 ms', '> 300 ms', 'فصل في الوقت المسموح', 'لم يفصل: لا حماية من الصعق'] }, K = Object.keys(T);
export default function () {
  const s = { test: 'look', bad: false };
  let t = 0;
  const el = board('لوحة قواطع ودائرة مقبس وجهاز فحص وقائمة الفحوص', `
    <g data-part="panel"><rect class="cab" x="30" y="50" width="150" height="180" rx="8"/>${[0, 1, 2, 3].map(k => `<rect class="gap" x="${46 + k * 31}" y="90" width="26" height="60" rx="3"/><rect x="${54 + k * 31}" y="${k ? 122 : 122}" width="10" height="18" fill="var(--or)"/>`).join('')}<rect class="cv" x="138" y="86" width="30" height="68" fill="var(--bad)" opacity=".6"/><rect class="gold" x="46" y="190" width="118" height="12"/></g>
    <g data-part="wires"><path d="M180 100H430" stroke="#8a4b1f" stroke-width="7"/><path d="M180 130H430" stroke="#2f74c9" stroke-width="7"/><path d="M180 196H430" stroke="#35a04c" stroke-width="7"/><path class="cutp" d="M286 182L312 210M312 182L286 210" stroke="var(--bad)" stroke-width="7"/><path class="leak" d="M340 100L352 112L340 118L352 130" stroke="var(--bad)" stroke-width="6"/></g>
    <g data-part="socket"><rect class="gap" x="430" y="76" width="150" height="150" rx="14"/><rect x="497" y="96" width="16" height="34" rx="3" fill="var(--draw)"/><rect x="456" y="162" width="16" height="30" rx="3" fill="var(--draw)"/><rect x="538" y="162" width="16" height="30" rx="3" fill="var(--draw)"/><text class="mid sl" x="546" y="154" text-anchor="middle"></text><text class="mid sn" x="464" y="154" text-anchor="middle"></text></g>
    <g data-part="tester"><path class="ld1" stroke="#d5362c" stroke-width="4"/><path class="ld2" stroke="var(--draw)" stroke-width="4"/><rect x="190" y="252" width="200" height="84" rx="12" fill="var(--or)" stroke="var(--draw)" stroke-width="3"/><rect class="lcd" x="206" y="266" width="168" height="54" rx="5"/><text class="rd" x="290" y="302" text-anchor="middle" style="fill:#10233f;font-weight:700"></text></g>
    <g data-part="list">${K.map((k, i) => `<rect class="gap i${i}" x="${24 + i * 120}" y="356" width="112" height="36" rx="8"/><text class="n${i}" x="${80 + i * 120}" y="380" text-anchor="middle" style="font-size:17px">${T[k][0]}</text>`).join('')}</g><text class="mid st" x="320" y="426" text-anchor="middle"></text>`);
  const ct = choice('الفحص', K.map((k, i) => [k, `${i + 1}. ${T[k][0]}`]), s.test, v => { s.test = v; }), cb = choice('حال التمديد', [[false, 'سليم'], [true, 'فيه عيب']], s.bad, v => { s.bad = v === 'true'; });
  const LEAD = { look: ['', ''], cont: ['M230 252V196', 'M350 252Q420 250 440 200'], ins: ['M250 252V100', 'M330 252V130'], pol: ['M340 252Q470 270 546 192', 'M300 252Q420 262 464 192'], rcd: ['M340 252Q470 270 546 192', 'M300 252Q470 180 505 130'] };
  return {
    el, controls: [ct, cb],
    set(o) { Object.assign(s, o); ct.set(s.test); cb.set(s.bad); },
    frame(dt) {
      t += dt; const x = T[s.test], b = s.bad, i = K.indexOf(s.test), v = s.test === 'look' ? '' : x[b ? 2 : 1], note = s.test === 'look' ? x[b ? 2 : 1] : x[b ? 4 : 3], op = (c, k) => { $(c, el).style.opacity = k ? 1 : 0; };
      op('.cv', s.test === 'look' && b); op('.cutp', s.test === 'cont' && b); op('.leak', s.test === 'ins' && b && t % 0.8 < 0.5); $('[data-part=tester]', el).style.opacity = s.test === 'look' ? 0.2 : 1;
      put(el, '.ld1', { d: LEAD[s.test][0] }); put(el, '.ld2', { d: LEAD[s.test][1] }); K.forEach((_, k) => { $('.i' + k, el).style.fill = k === i ? `color-mix(in srgb,var(${b ? '--bad' : '--ok'}) 35%,var(--sheet))` : ''; });
      const w = s.test === 'pol' && b; text(el, { '.rd': v, '.st': (b ? 'مرفوض: ' : 'مقبول: ') + note, '.sl': w ? 'N' : 'L', '.sn': w ? 'L' : 'N' });
    },
  };
}
