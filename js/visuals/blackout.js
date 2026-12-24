// الانقطاع الكبير: خطوط تتساقط، وتردد يهبط، وإعادة تشغيل من الظلام.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const C = { ok: '#35c46a', mid: '#ffb020', bad: '#e03a2f' }, Y = [70, 114, 158, 202];
export default function () {
  const s = { m: 'cas', l: 70, n: 0, g: 80, sh: '1', k: 0 }; let t = 0, up = [1, 1, 1, 1], w = 0, f = 60, load = 100, sel = '';
  const el = board('كيف يظلم بلد كامل؟', `
    <g class="v-cas"><g data-part="gen"><rect x="24" y="50" width="96" height="172" rx="10" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/><text x="72" y="144" text-anchor="middle" style="fill:#0e1a2e;font-size:20px;font-weight:800">المحطات</text></g><g data-part="lines">${Y.map((y, i) => `<path class="l${i}" d="M120 ${y}H500" fill="none" stroke-width="7"/><text class="mid pct${i}" x="310" y="${y - 9}" text-anchor="middle"></text>`).join('')}</g><g data-part="city"><rect class="ct" x="500" y="50" width="110" height="172" rx="10" stroke="var(--draw)" stroke-width="4"/><text class="cn" x="555" y="144" text-anchor="middle" style="font-size:20px;font-weight:800">المدينة</text></g></g>
    <g class="v-fr"><g data-part="bal"><g class="bm"><path d="M190 120H450" stroke="var(--draw)" stroke-width="10" stroke-linecap="round"/><rect x="150" y="60" width="86" height="56" rx="6" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/><text x="193" y="95" text-anchor="middle" style="fill:#0e1a2e;font-size:18px;font-weight:800">التوليد</text><rect x="404" y="60" width="86" height="56" rx="6" fill="#9cc9ff" stroke="var(--draw)" stroke-width="4"/><text x="447" y="95" text-anchor="middle" style="fill:#0e1a2e;font-size:18px;font-weight:800">الأحمال</text></g><path d="M320 126L286 226H354Z" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/></g><text class="big fq" x="100" y="210" text-anchor="middle"></text><text class="big ld" x="530" y="210" text-anchor="middle"></text></g>
    <g class="v-blk" data-part="black">${[['ديزل صغير', 20], ['محطة مائية', 178], ['محطة كبيرة', 336], ['المدينة', 494]].map(([a, x], i) => `<rect class="b${i}" x="${x}" y="100" width="126" height="76" rx="10" stroke="var(--draw)" stroke-width="4"/><text class="q${i}" x="${x + 63}" y="145" text-anchor="middle" style="font-size:20px;font-weight:800">${a}</text>`).join('')}${[146, 304, 462].map((x, i) => `<path class="k${i}" d="M${x} 138H${x + 32}" stroke-width="8"/>`).join('')}</g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); }, reset = () => { up = [1, 1, 1, 1]; for (let i = 0; i < s.n; i++) up[i] = 0; w = 0; f = 60; load = 100; };
  const cm = choice('اعرض', [['cas', 'تساقط الخطوط'], ['fr', 'هبوط التردد'], ['blk', 'العودة من الظلام']], s.m, v => { s.m = v; reset(); }), cl = slider('الحمل', '%', 40, 95, 5, s.l, v => { s.l = +v; go('cas'); reset(); }), cn = slider('خطوط تعطلت', '', 0, 2, 1, s.n, v => { s.n = +v; go('cas'); reset(); }), cg = slider('التوليد الباقي', '%', 60, 100, 5, s.g, v => { s.g = +v; go('fr'); reset(); }), cs = choice('فصل الأحمال الآلي', [['1', 'يعمل'], ['0', 'معطل']], s.sh, v => { s.sh = v; go('fr'); reset(); }), ck = slider('خطوة الإعادة', '', 0, 4, 1, s.k, v => { s.k = +v; go('blk'); });
  return {
    el, controls: [cm, cl, cn, cg, cs, ck],
    set(o) { Object.assign(s, o); cm.set(s.m); cl.set(s.l); cn.set(s.n); cg.set(s.g); cs.set(s.sh); ck.set(s.k); reset(); },
    frame(dt) {
      t += dt; for (const k of ['cas', 'fr', 'blk']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; const T = $('.m1', el); T.style.fill = '';
      if (s.m === 'cas') {
        const n = up.reduce((a, b) => a + b, 0), p = n ? s.l * 4 / n : 0; if (n && p > 100) { w += dt; if (w > 1.6) { w = 0; up[up.indexOf(1)] = 0; } } const dark = !up.some(Boolean);
        Y.forEach((_, i) => { const e = $('.l' + i, el); e.style.stroke = !up[i] ? 'var(--steel)' : p > 100 ? C.bad : p > 85 ? C.mid : C.ok; e.style.strokeDasharray = up[i] ? '' : '12 14'; $('.pct' + i, el).textContent = up[i] ? `${Math.round(p)}%` : 'مفصول'; });
        $('.ct', el).style.fill = dark ? '#1a2333' : '#ffe9a8'; $('.cn', el).style.fill = dark ? '#8fa0b8' : '#0e1a2e'; if (dark || p > 100) T.style.fill = 'var(--bad)';
        text(el, { '.m1': dark ? 'أظلمت المدينة' : p > 100 ? 'الباقي فوق طاقته، وسيفصل التالي' : s.n ? 'تعطل خط وصمدت الشبكة' : 'كل خط يحمل نصيبه', '.m2': 'حين يفصل خط ينتقل حمله إلى إخوته فورًا', '.m3': 'لذلك تشغل الشبكة بحيث تتحمل ضياع أي خط' });
      } else if (s.m === 'fr') {
        const dn = f <= 57.5; if (!dn) { if (s.sh === '1' && f < 59.3 && load > s.g) load = Math.max(s.g - 1, load - dt * 14); f += dt * ((s.g - load) * 0.035); if (f > 60) f = 60; } else f = Math.max(0, f - dt * 25);
        const off = f < 57.5; $('.bm', el).setAttribute('transform', `rotate(${Math.max(-14, Math.min(14, (load - s.g) * 0.5)).toFixed(2)} 320 120)`); if (f < 59.3) T.style.fill = 'var(--bad)'; $('.fq', el).style.fill = f < 59.3 ? 'var(--bad)' : '';
        text(el, { '.fq': `${f.toFixed(1)} Hz`, '.ld': `${off ? 0 : Math.round(load)}%`, '.m1': off ? 'فصلت المولدات نفسها: ظلام' : load < 99 && f > 59.2 ? 'ضحت الشبكة بأحياء وأنقذت الباقي' : f < 59.9 ? 'التوليد أقل من الحمل، فالتردد يهبط' : 'توليد وحمل متساويان', '.m2': 'المولدات تبطؤ حين تطلب منها أكثر مما تعطي', '.m3': 'وتحت نحو 57.5 هرتز تفصل لتحمي نفسها' });
      } else {
        for (let i = 0; i < 4; i++) { $('.b' + i, el).style.fill = i < s.k ? ['#ffc27a', '#9cc9ff', '#ffd24a', '#ffe9a8'][i] : '#1a2333'; $('.q' + i, el).style.fill = i < s.k ? '#0e1a2e' : '#8fa0b8'; if (i < 3) $('.k' + i, el).style.stroke = i < s.k - 1 ? C.ok : 'var(--steel)'; }
        text(el, { '.m1': ['ظلام تام', 'ديزل ببطارية: يكفي لفتح البوابات', 'الماء يدور دون كهرباء كثيرة', 'صار عند المحطة الكبيرة ما يشغل مضخاتها', 'تعود الأحياء واحدًا بعد آخر'][s.k], '.m2': 'المحطة الكبيرة نفسها تحتاج كهرباء لتبدأ', '.m3': 'لو أعيد كل شيء دفعة واحدة لسقطت الشبكة ثانية' });
      }
    },
  };
}
