// فحوص المحول: نسبة اللفات، مقاومة العزل عبر عشر دقائق، والغازات في الزيت.
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const GAS = ['H₂', 'CH₄', 'C₂H₄', 'C₂H₂', 'CO'], G = { ok: [8, 6, 5, 0, 20], pd: [86, 10, 2, 0, 4], hot: [8, 20, 66, 1, 8], arc: [60, 5, 4, 30, 4], paper: [6, 5, 5, 0, 92] };
const PI = { dry: [1, 2.6], mid: [0.8, 1.4], wet: [0.35, 0.35] };
export default function () {
  const s = { m: 'ttr', r: 'ok', i: 'dry', g: 'ok' }; let t = 0;
  const el = board('فحوص المحول الثلاثة: النسبة والعزل وغازات الزيت', `
    <g class="v-ttr"><g data-part="wind"><rect x="150" y="40" width="200" height="180" rx="6" fill="none" stroke="var(--steel)" stroke-width="26"/><path d="M130 66h36M130 86h36M130 106h36M130 126h36M130 146h36M130 166h36M130 186h36" stroke="var(--or)" stroke-width="9"/><path class="sh" d="M130 126V146" stroke="var(--bad)" stroke-width="9"/><path d="M334 100h36M334 126h36M334 152h36" stroke="var(--blue)" stroke-width="9"/></g><g data-part="tester"><rect x="440" y="50" width="164" height="150" rx="12" fill="var(--or)" stroke="var(--draw)" stroke-width="5"/><rect x="458" y="70" width="128" height="58" rx="6" fill="#10233f"/><text class="big rv" x="522" y="108" text-anchor="middle" style="fill:#5ff0a0"></text><path d="M440 160H400V126H370M440 180H390V240H100V126H130" stroke="var(--draw)" stroke-width="4"/></g></g>
    <g class="v-pi"><g data-part="ins"><path d="M70 30V226H600" stroke="var(--draw)" stroke-width="3"/><path class="pc" stroke="var(--or)" stroke-width="5"/><path d="M121 40V226M580 40V226" stroke="var(--draw)" stroke-width="2" stroke-dasharray="5 6"/><text class="mid" x="121" y="252" text-anchor="middle">1 min</text><text class="mid" x="572" y="252" text-anchor="middle">10 min</text><text class="mid" x="80" y="26">MΩ</text><circle class="pd" r="9" fill="var(--blue)"/></g></g>
    <g class="v-dga"><g data-part="oil"><rect x="30" y="60" width="140" height="160" rx="10" fill="var(--steel)" stroke="var(--draw)" stroke-width="5"/><rect x="36" y="86" width="128" height="128" rx="6" fill="#d99a2b" opacity=".75"/><g class="bub"></g></g><g data-part="bars">${GAS.map((n, i) => `<rect class="gb${i}" x="${230 + i * 76}" width="46" fill="var(--or)" stroke="var(--draw)" stroke-width="2"/><text class="mid" x="${253 + i * 76}" y="250" text-anchor="middle">${n}</text>`).join('')}<path d="M216 224H606" stroke="var(--draw)" stroke-width="3"/></g></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('الفحص', [['ttr', 'نسبة اللفات'], ['pi', 'العزل'], ['dga', 'غازات الزيت']], s.m, v => { s.m = v; }), cr = choice('الملفات', [['ok', 'سليمة'], ['sh', 'لفات متلامسة']], s.r, v => { s.r = v; go('ttr'); }), ci = choice('العزل', [['dry', 'جاف'], ['mid', 'مشكوك فيه'], ['wet', 'رطب']], s.i, v => { s.i = v; go('pi'); }), cg = choice('ما في الزيت', [['ok', 'عادي'], ['pd', 'تفريغ'], ['hot', 'زيت ساخن'], ['arc', 'قوس'], ['paper', 'ورق ساخن']], s.g, v => { s.g = v; go('dga'); });
  const y = [0, 0, 0, 0, 0];
  return {
    el, controls: [cm, cr, ci, cg],
    set(o) { Object.assign(s, o); cm.set(s.m); cr.set(s.r); ci.set(s.i); cg.set(s.g); },
    frame(dt) {
      t += dt; for (const k of ['ttr', 'pi', 'dga']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; let bad = false;
      if (s.m === 'ttr') { const x = s.r === 'sh'; bad = x; $('.sh', el).style.display = x ? '' : 'none'; $('.rv', el).style.fill = x ? '#ff8f80' : '#5ff0a0'; text(el, { '.rv': x ? '33.72' : '34.51', '.m1': x ? 'الفرق 2.3%: لفات متلامسة' : 'الفرق أقل من 0.5%: سليم', '.m2': 'المكتوب على اللوحة 13800 إلى 400، أي 34.5', '.m3': x ? 'لا يعاد إلى الخدمة، بل يفتح عند مختص' : 'يكرر القياس على كل وضع من أوضاع مغير الجهد' }); } else if (s.m === 'pi') {
        const [a, b] = PI[s.i], f = m => a * Math.min(1, m) ** 0.5 + (m > 1 ? (b - a) * Math.log10(m) : 0); let d = ''; for (let i = 0; i <= 100; i++) d += `${i ? 'L' : 'M'}${70 + i * 5.1} ${(226 - 70 * f(i / 10)).toFixed(1)}`; put(el, '.pc', { d }); const m = (t * 1.4) % 10; put(el, '.pd', { cx: 70 + m * 51, cy: 226 - 70 * f(m) }); const p = b / a; bad = p < 1.1;
        text(el, { '.m1': `PI = ${p.toFixed(1)}`, '.m2': { dry: 'المقاومة ظلت ترتفع: عزل جاف ونظيف', mid: 'ارتفعت قليلًا: راقبه وقارن بالسنة الماضية', wet: 'خط مستوٍ: ماء أو أوساخ توصل التيار' }[s.i], '.m3': 'قسمة قراءة الدقيقة العاشرة على قراءة الأولى' });
      } else {
        const A = G[s.g]; bad = s.g !== 'ok'; A.forEach((v, i) => { y[i] += (v - y[i]) * Math.min(1, dt * 4); put(el, '.gb' + i, { y: 224 - y[i] * 1.9, height: Math.max(0, y[i] * 1.9) }); }); $('.bub', el).innerHTML = s.g === 'ok' ? '' : Array.from({ length: 9 }, (_, i) => { const q = (t * 0.5 + i / 9) % 1; return `<circle cx="${52 + (i * 37) % 100}" cy="${206 - q * 112}" r="${3 + i % 3}" fill="#fff" opacity=".85"/>`; }).join('');
        text(el, { '.m1': { ok: 'غازات قليلة من التقادم العادي', pd: 'هيدروجين: تفريغ جزئي', hot: 'إيثيلين: زيت ساخن جدًا', arc: 'أسيتيلين: قوس كهربائي', paper: 'أول أكسيد الكربون: ورق العزل' }[s.g], '.m2': { ok: 'تؤخذ عينة دورية ويقارن الاتجاه', pd: 'شرر خفي داخل العزل', hot: 'وصلة أو قلب حديدي ساخن داخل الخزان', arc: 'أخطرها: يحتاج قرارًا سريعًا', paper: 'الورق يشيخ من الحرارة ولا يعود' }[s.g], '.m3': 'المحول يعمل والفحص على قارورة زيت' });
      }
      $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
