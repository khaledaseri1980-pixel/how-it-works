// ست خطوات قبل أن تمد يدك إلى آلة. في أي خطوة يستطيع زميل أن يشغلها عليك؟
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const ST = [['أبلغ واستعد', 'اعرف كل مصادر الطاقة وأخبر الناس'], ['أوقف', 'بزر الإيقاف المعتاد'], ['اعزل', 'افتح القاطع الرئيسي للآلة'], ['اقفل', 'قفلك وبطاقتك باسمك'], ['فرّغ', 'مكثفات وهواء مضغوط وأثقال ونوابض'], ['تحقق', 'اضغط التشغيل ثم قس الجهد']];
export default function () {
  const s = { n: 1, p: '' }; let t = 0, a = 0, k = 9, q = 1;
  const el = board('قاطع رئيسي وقفل وآلة، وزميل يحاول التشغيل', `
    <g data-part="isolator"><rect x="36" y="40" width="150" height="220" rx="10" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><circle cx="111" cy="130" r="50" fill="#f0c000" stroke="var(--draw)" stroke-width="3"/><g class="lev"><rect x="-13" y="-46" width="26" height="92" rx="8" fill="#d9362b" stroke="var(--draw)" stroke-width="3"/></g><text x="111" y="70" text-anchor="middle">وصل</text><text x="174" y="136" text-anchor="middle">0</text><text class="mid" x="111" y="286" text-anchor="middle">العازل</text></g>
    <g data-part="lock" class="lk"><path d="M88 206v-14a18 18 0 0 1 36 0v14" stroke="var(--draw)" stroke-width="7"/><rect x="78" y="204" width="56" height="42" rx="6" fill="var(--bad)" stroke="var(--draw)" stroke-width="3"/><circle cx="106" cy="222" r="5" fill="#fff"/><path d="M134 220l22 -8v52h-34v-30z" fill="#fff" stroke="var(--draw)" stroke-width="2"/><path d="M130 242h18M130 252h18" stroke="var(--bad)" stroke-width="3"/></g>
    <g data-part="energy"><path class="wire" d="M186 130H286"/><path class="wire dotflow fw" d="M186 130H286"/><rect x="286" y="66" width="60" height="96" rx="6" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><rect class="ch" x="294" width="44" fill="var(--or)"/><text x="316" y="190" text-anchor="middle">طاقة مخزنة</text><path class="wire" d="M346 130H424"/></g>
    <g data-part="machine"><circle cx="500" cy="136" r="76" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><g class="bl">${[0, 60, 120, 180, 240, 300].map(d => `<path d="M0 0L-10 -62L12 -56z" fill="var(--steel)" stroke="var(--draw)" stroke-width="2" transform="rotate(${d})"/>`).join('')}<circle r="14" fill="var(--or)" stroke="var(--draw)" stroke-width="3"/></g><text class="mid" x="500" y="242" text-anchor="middle">الآلة</text></g>
    <g data-part="hand"><path class="hn" d="M0 0h54q12 0 12 -10v-26q0 -8 -8 -8h-38l-20 8z" fill="#e2ab84" stroke="var(--draw)" stroke-width="3"/></g>
    <g data-part="tester"><rect class="lcd" x="226" y="222" width="150" height="54" rx="6"/><text class="vv mid" x="301" y="257" text-anchor="middle" style="fill:#10233f"></text></g>
    <text class="big m1" x="320" y="342" text-anchor="middle"></text><text class="mid m2" x="320" y="384" text-anchor="middle"></text><text class="mid m3" x="320" y="418" text-anchor="middle"></text>`);
  const cn = choice('الخطوة', ST.map((x, i) => [i + 1, `${i + 1}. ${x[0]}`]), s.n, v => { s.n = +v; }), cp = choice('زميل لا يعلم', [['', 'بعيد'], ['1', 'يحاول التشغيل']], s.p, v => { s.p = v; k = 0; });
  return {
    el, controls: [cn, cp],
    set(o) { Object.assign(s, o); cn.set(s.n); cp.set(s.p); k = 0; },
    frame(dt) {
      t += dt; k += dt; const n = s.n, tryy = s.p === '1', lock = n >= 4, iso = n >= 3 && !(tryy && !lock), live = !iso, run = n === 1 || (tryy && !lock && n > 1);
      q += ((n >= 5 ? 0 : live ? 1 : 0.8) - q) * Math.min(1, dt * 2); a = (a + (run ? dt * 420 : 0)) % 360; const wob = tryy && lock ? Math.sin(t * 16) * (t % 1.4 < 0.5 ? 5 : 0) : 0;
      put(el, '.lev', { transform: `translate(111 130) rotate(${((live ? 0 : 90) + wob).toFixed(1)})` }); $('.lk', el).style.opacity = lock ? 1 : 0; put(el, '.bl', { transform: `translate(500 136) rotate(${a.toFixed(0)})` });
      const h = Math.max(0.5, 84 * q); put(el, '.ch', { y: (156 - h).toFixed(1), height: h.toFixed(1) }); el.style.setProperty('--pc', (-t * 40 % 20).toFixed(1)); $('.fw', el).style.opacity = live ? 1 : 0;
      put(el, '.hn', { transform: n === 6 ? 'translate(560 210)' : 'translate(574 292)' });
      const bad = tryy && !lock && n > 1;
      text(el, { '.vv': live ? '400 V' : q > 0.1 ? 'ما زال مشحونًا' : '0 V', '.m1': bad ? 'دارت الآلة عليك' : ST[n - 1][0], '.m2': bad ? (n === 2 ? 'زر الإيقاف وحده لا يحميك' : 'أعاد زميلك القاطع لأنه غير مقفول') : ST[n - 1][1], '.m3': tryy && lock ? 'القفل منعه، والبطاقة أخبرته بالسبب' : n === 6 ? 'الآن فقط ابدأ العمل' : '' });
      $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
