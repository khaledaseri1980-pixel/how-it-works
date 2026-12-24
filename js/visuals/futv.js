// تقنيات قادمة: محول إلكتروني، وتوأم رقمي، وتوقع الحمل بالذكاء الاصطناعي.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const day = h => 48 + 14 * Math.sin((h - 9) / 24 * 6.283) + 20 * Math.exp(-(((h - 19) / 2.6) ** 2)) + 10 * Math.exp(-(((h - 14) / 3) ** 2));
export default function () {
  const s = { m: 'sst', k: 1, w: '0', a: '1' }; let t = 0;
  const sq = (x, y, f, h, n) => { let d = `M${x} ${y}`; for (let i = 0; i < n; i++) d += `v${-h}h${f}v${2 * h}h${f}v${-h}`; return d; };
  const pt = (f) => [...Array(49)].map((_, i) => `${i ? 'L' : 'M'}${60 + i * 11} ${(250 - f(i / 2) * 2.2).toFixed(1)}`).join('');
  const el = board('ما الذي يأتي بعد هذا؟', `
    <g class="v-sst">${[['ac', 20, '#9cc9ff', 'مقوم'], ['mf', 230, '#ffd24a', 'محول صغير'], ['out', 440, '#b7e0a8', 'مخرج']].map(([k, x, c, n]) => `<g data-part="${k}"><rect x="${x}" y="120" width="180" height="90" rx="10" fill="${c}" stroke="var(--draw)" stroke-width="4"/><text x="${x + 90}" y="198" text-anchor="middle" style="fill:#0e1a2e;font-size:19px;font-weight:800">${n}</text></g>`).join('')}<path d="M34 146q18 -30 36 0t36 0t36 0t36 0" fill="none" stroke="#0e1a2e" stroke-width="4"/><path class="hf" d="${sq(250, 146, 9, 12, 8)}" fill="none" stroke="#0e1a2e" stroke-width="3"/><path d="M460 146H600" stroke="#0e1a2e" stroke-width="4"/><path d="M200 164H230M410 164H440" stroke="var(--draw)" stroke-width="7"/><g><rect class="cz" stroke="var(--steel)" fill="none"/><text class="mid cw" x="320" y="250" text-anchor="middle"></text></g></g>
    <g class="v-twin"><g data-part="real"><rect x="60" y="60" width="160" height="150" rx="10" fill="var(--steel)" stroke="var(--draw)" stroke-width="5"/>${[90, 122, 154, 186].map(x => `<path d="M${x} 90V190" stroke="var(--draw)" stroke-width="5"/>`).join('')}<path d="M100 60V30M140 60V30M180 60V30" stroke="#8a4a24" stroke-width="9"/><circle class="ht" cx="140" cy="140" r="34" fill="#ff5a2a"/></g><g data-part="twin"><rect x="400" y="20" width="210" height="200" rx="14" fill="#0e1a2e" stroke="var(--draw)" stroke-width="5"/><path d="M450 70H560V170H450ZM476 90V160M505 90V160M534 90V160M474 70V46M505 70V46M536 70V46" fill="none" stroke="#5cb8ff" stroke-width="4"/><circle class="h2" cx="505" cy="122" r="24" fill="#ff5a2a"/><text class="tt" x="505" y="206" text-anchor="middle" style="fill:#fff;font-size:20px;font-weight:800"></text></g><g class="lk">${[0, 1, 2, 3, 4].map(() => '<circle r="5" fill="#5cb8ff"/>').join('')}</g></g>
    <g class="v-ai" data-part="ai"><path d="M60 250V40M60 250H600" stroke="var(--draw)" stroke-width="4"/><path d="${pt(day)}" fill="none" stroke="var(--steel)" stroke-width="5"/><path class="pr" fill="none" stroke="var(--blue)" stroke-width="5" stroke-dasharray="10 6"/><path class="nw" d="M0 40V250" stroke="#e03a2f" stroke-width="3"/><text class="mid" x="150" y="60" text-anchor="middle">الحمل الفعلي والمتوقع</text></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['sst', 'محول إلكتروني'], ['twin', 'توأم رقمي'], ['ai', 'توقع الحمل']], s.m, v => { s.m = v; }), ck = slider('تردد القلب', '', 1, 4, 1, s.k + 1, v => { s.k = v - 1; go('sst'); }), cw = choice('المحول الحقيقي', [['0', 'سليم'], ['1', 'تبريده ضعف']], s.w, v => { s.w = v; go('twin'); }), ca = choice('المتوقع', [['0', 'معدل ثابت'], ['1', 'نموذج يتعلم'], ['2', 'يوم لم يره']], s.a, v => { s.a = v; go('ai'); });
  return {
    el, controls: [cm, ck, cw, ca],
    set(o) { Object.assign(s, o); cm.set(s.m); ck.set(s.k + 1); cw.set(s.w); ca.set(s.a); },
    frame(dt) {
      t += dt; for (const k of ['sst', 'twin', 'ai']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; $('.m1', el).style.fill = '';
      if (s.m === 'sst') {
        const z = [92, 60, 34, 20][s.k], n = $('.cz', el); n.setAttribute('x', 320 - z / 2 * 1.2); n.setAttribute('y', 110 - z); n.setAttribute('width', z * 1.2); n.setAttribute('height', z - 6); n.style.strokeWidth = z / 5;
        text(el, { '.cw': '', '.m1': `قلب عند ${['60 Hz', '1 kHz', '10 kHz', '50 kHz'][s.k]}: ${['كبير وثقيل', 'أصغر', 'صغير', 'بحجم الكف'][s.k]}`, '.m2': 'نقطع التيار سريعًا فيصغر القلب، ونتحكم بالجهد معه', '.m3': 'ثمنه أعلى وعمر إلكترونياته أقصر. الأحجام للتوضيح' });
      } else if (s.m === 'twin') {
        const b = s.w === '1'; $('.ht', el).style.opacity = b ? 0.75 + 0.2 * Math.sin(t * 5) : 0.15; $('.h2', el).style.opacity = b ? 0.9 : 0.15; el.querySelectorAll('.lk circle').forEach((n, i) => { const p = (t * 0.5 + i / 5) % 1; n.setAttribute('cx', 226 + p * 168); n.setAttribute('cy', 130 - Math.sin(p * 3.14) * 30); }); if (b) $('.m1', el).style.fill = 'var(--bad)';
        text(el, { '.tt': b ? '+14° عن المتوقع' : 'مطابق', '.m1': b ? 'الحقيقي أسخن من توأمه: مروحة تالفة؟' : 'النسخة والأصل يقولان الشيء نفسه', '.m2': 'نموذج على الحاسوب يتغذى من حساسات الجهاز لحظة بلحظة', '.m3': 'الفرق بينهما هو الإنذار، قبل أن يصل الخطر إلى حده' });
      } else {
        const f = s.a === '0' ? () => 55 : s.a === '1' ? h => day(h) + 2.2 * Math.sin(h * 1.7) : h => day(h) * (h > 11 ? 0.62 : 1), e = [...Array(49)].reduce((q, _, i) => q + Math.abs(f(i / 2) - day(i / 2)) / day(i / 2), 0) / 49 * 100; $('.pr', el).setAttribute('d', pt(f)); $('.nw', el).setAttribute('transform', `translate(${60 + (t * 45) % 540} 0)`); if (s.a !== '1') $('.m1', el).style.fill = 'var(--bad)';
        text(el, { '.m1': `متوسط الخطأ ${Math.round(e)}%`, '.m2': ['رقم واحد لكل اليوم: محطات تعمل بلا حاجة', 'تعلم من أيام كثيرة: الحر والعمل والمساء', 'موجة حر لم يتدرب عليها: فاته نصف القصة'][+s.a], '.m3': 'الآلة تقترح، والمشغل يقرر. منحنى للتوضيح' });
      }
    },
  };
}
