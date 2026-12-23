// القوس الكهربائي: حدود الاقتراب بالمسافة، ثم خطوات العزل وتصريح العمل بالترتيب.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const STEP = [['حدد', 'اعرف كل مصادر التغذية من المخطط'], ['افصل', 'افصلها كلها وتأكد من الفاصل'], ['اقفل', 'قفل شخصي وبطاقة باسمك'], ['اختبر', 'جهاز مجرَّب: على حي، ثم هنا، ثم على حي'], ['أرّض', 'في الجهد العالي يؤرض الخط قبل اللمس'], ['صرّح', 'الآن فقط يوقع تصريح العمل']];

export default function () {
  const s = { m: 'zone', d: 3, e: 8, k: '1' }; let t = 0;
  const el = board('حدود القوس الكهربائي وخطوات العمل الآمن', `
    <g class="v-zone"><g data-part="arcb"><path class="za" fill="#e03a2f" opacity=".2"/></g><g data-part="lim"><path class="zl" fill="#ffb020" opacity=".25"/></g>
    <g data-part="panel"><rect x="40" y="60" width="70" height="170" fill="var(--steel)" stroke="var(--draw)" stroke-width="5"/><rect x="54" y="78" width="42" height="134" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><path d="M66 90V200M76 90V200M86 90V200" stroke="#c98a4a" stroke-width="5"/><circle class="fl" cx="100" cy="140" fill="#ffd24a"/></g>
    <g class="man" data-part="ppe"><circle cx="0" cy="92" r="15" fill="#c98a5a"/><path class="ht" d="M-17 90A17 17 0 0 1 17 90z" fill="var(--blue)"/><path class="bd" d="M-15 112H15L18 172H-18z"/><path d="M-9 172L-12 230M9 172L12 230" stroke="var(--draw)" stroke-width="9"/></g><path d="M30 232H620" stroke="var(--draw)" stroke-width="5"/>
    <text class="mid dl" x="600" y="50" text-anchor="end" direction="ltr"></text></g>
    <g class="v-steps" data-part="permit">${STEP.map((r, i) => `<g class="st"><rect x="${530 - i * 100}" y="80" width="86" height="100" rx="12" stroke="var(--draw)" stroke-width="4"/><text class="big" x="${573 - i * 100}" y="122" text-anchor="middle">${i + 1}</text><text class="mid" x="${573 - i * 100}" y="160" text-anchor="middle">${r[0]}</text></g>`).join('')}</g>
    <text class="big m1" x="320" y="310" text-anchor="middle"></text><text class="mid m2" x="320" y="350" text-anchor="middle"></text><text class="mid m3" x="320" y="386" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['zone', 'الحدود'], ['steps', 'خطوات التصريح']], s.m, v => { s.m = v; }), cd = slider('بعد الشخص', 'm', 0.5, 5, 0.1, s.d, v => { s.d = +v; go('zone'); }), ce = slider('طاقة القوس عند نصف متر', 'cal/cm²', 1, 40, 1, s.e, v => { s.e = +v; go('zone'); }), ck = choice('الخطوة', STEP.map((r, i) => [String(i + 1), String(i + 1)]), s.k, v => { s.k = v; go('steps'); });
  return {
    el, controls: [cm, cd, ce, ck],
    set(o) { Object.assign(s, o); cm.set(s.m); cd.set(s.d); ce.set(s.e); ck.set(s.k); },
    frame(dt) {
      t += dt; let bad = false; for (const k of ['zone', 'steps']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'zone') {
        const X = m => 110 + m * 98, E = d => s.e * (0.5 / d) ** 2, B = 0.5 * Math.sqrt(s.e / 1.2), e = E(s.d), zone = (m, y) => { const x = Math.min(620, X(m)); return `M110 ${y}H${x}V230H110z`; };
        $('.za', el).setAttribute('d', zone(B, 60)); $('.zl', el).setAttribute('d', zone(1.07, 84)); $('.man', el).setAttribute('transform', `translate(${X(s.d)} 0)`);
        const f = t % 3 < 0.25; $('.fl', el).setAttribute('r', f ? 26 : 0); bad = e >= 1.2; $('.bd', el).style.fill = bad ? '#e07a2f' : 'var(--blue)';
        text(el, { '.dl': `${s.d.toFixed(1)} m`, '.m1': bad ? 'داخل حد القوس: حرق ممكن' : s.d < 1.07 ? 'خارج حد القوس، وداخل حد الصعق' : 'خارج الحدين', '.m2': `الطاقة هنا نحو ${e.toFixed(1)} cal/cm²، وحد القوس عند ${B.toFixed(1)} m`, '.m3': 'رسم تعليمي مبسط. الحد الحقيقي من ملصق اللوحة ودراستها' });
      } else {
        const k = +s.k - 1; el.querySelectorAll('.st rect').forEach((n, i) => { n.style.fill = i === k ? '#ffd24a' : i < k ? 'color-mix(in srgb,#35c46a 35%,var(--sheet))' : 'var(--sheet)'; }); el.querySelectorAll('.st').forEach((n, i) => n.querySelectorAll('text').forEach(x => { x.style.fill = i === k ? '#0b1524' : ''; }));
        text(el, { '.m1': STEP[k][0], '.m2': STEP[k][1], '.m3': k === 5 ? 'التصريح يثبت أن المعدة ميتة، ولا يصدر لعمل على حي' : 'لا تقفز خطوة، ولا تبدل الترتيب' });
      }
      $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
