// الكهرباء في الجسم: نبضة العصب، وتخطيط القلب، وخلايا الأنقليس الكهربائي.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const G = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
export default function () {
  const s = { m: 'nerve', b: 70, n: 2000 }; let t = 0, ph = 0;
  const ecg = u => 0.13 * G(u, 0.16, 0.03) - 0.12 * G(u, 0.27, 0.01) + G(u, 0.3, 0.014) - 0.24 * G(u, 0.33, 0.012) + 0.28 * G(u, 0.56, 0.05);
  const el = board('إشارات كهربائية في الأحياء', `
    <g class="v-nerve"><g data-part="axon"><rect x="30" y="36" width="580" height="54" rx="27" fill="color-mix(in srgb,var(--or) 14%,var(--sheet))" stroke="var(--draw)" stroke-width="4"/>${[...Array(19)].map((_, i) => `<text class="q" x="${50 + i * 30}" y="70" text-anchor="middle" style="font-size:24px;font-weight:800"></text>`).join('')}</g><g data-part="volt"><path d="M30 118V252H610" fill="none" stroke="var(--draw)" stroke-width="3"/><path class="ap" fill="none" stroke="var(--or)" stroke-width="5"/><text class="mid" x="600" y="142" text-anchor="end">+30 mV</text><text class="mid" x="600" y="222" text-anchor="end">−70 mV</text></g></g>
    <g class="v-heart"><g data-part="heart"><path class="hr" d="M110 214C40 160 30 110 62 88C88 70 106 90 110 106C114 90 132 70 158 88C190 110 180 160 110 214z" fill="#d9434e" stroke="var(--draw)" stroke-width="4"/><circle class="sa" cx="84" cy="106" r="9" fill="#ffd24a" stroke="var(--draw)" stroke-width="3"/><path class="cd" d="M86 112L108 138V160M108 160L84 172M108 160L134 172" fill="none" stroke="#ffd24a" stroke-width="5"/></g><g data-part="ecg"><rect x="230" y="40" width="390" height="200" rx="8" fill="#0d1b16" stroke="var(--draw)" stroke-width="4"/><path class="ec" fill="none" stroke="#4be38a" stroke-width="4"/></g></g>
    <g class="v-fish"><g data-part="eel"><path d="M40 90C120 40 420 46 560 78L612 60V110L560 100C420 150 120 140 40 90z" fill="#5f6b52" stroke="var(--draw)" stroke-width="4"/><circle cx="78" cy="84" r="6" fill="#fff" stroke="var(--draw)" stroke-width="3"/>${[...Array(26)].map((_, i) => `<rect class="ce" x="${150 + i * 15}" y="72" width="9" height="40" rx="3"/>`).join('')}</g><path class="zz" d="M40 90C90 230 560 230 612 86" fill="none" stroke="#ffd24a" stroke-width="5" stroke-dasharray="12 12"/><text class="big vv" x="326" y="236" text-anchor="middle"></text></g>
    <text class="big m1" x="320" y="308" text-anchor="middle"></text><text class="mid m2" x="320" y="348" text-anchor="middle"></text><text class="mid m3" x="320" y="384" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['nerve', 'العصب'], ['heart', 'القلب'], ['fish', 'الأنقليس']], s.m, v => { s.m = v; }), cb = slider('نبض القلب في الدقيقة', '', 50, 150, 5, s.b, v => { s.b = +v; go('heart'); }), cn = slider('خلايا الأنقليس على التوالي', '', 100, 8000, 100, s.n, v => { s.n = +v; go('fish'); });
  return {
    el, controls: [cm, cb, cn],
    set(o) { Object.assign(s, o); cm.set(s.m); cb.set(s.b); cn.set(s.n); },
    frame(dt) {
      t += dt; ph += dt * s.b / 60; for (const k of ['nerve', 'heart', 'fish']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'nerve') {
        const X = (t * 150) % 760 - 60, V = x => G(x, X, 24) - 0.13 * G(x, X - 62, 26); let d = ''; for (let x = 32; x <= 500; x += 4) d += `${x > 32 ? 'L' : 'M'}${x} ${(228 - V(x) * 88).toFixed(1)}`; $('.ap', el).setAttribute('d', d);
        el.querySelectorAll('.q').forEach((n, i) => { const on = Math.abs(50 + i * 30 - X) < 30; if (n.textContent !== (on ? '+' : '−')) n.textContent = on ? '+' : '−'; n.style.fill = on ? '#e03a2f' : 'var(--blue)'; });
        text(el, { '.m1': 'نبضة تركض على العصب', '.m2': 'يدخل الصوديوم الموجب فينقلب الداخل من سالب إلى موجب', '.m3': 'ثم يخرج البوتاسيوم فيعود. الحركة هنا مبطأة كثيرًا' });
      } else if (s.m === 'heart') {
        const u = ph % 1, k = 1 + 0.07 * G(u, 0.42, 0.09); $('.hr', el).setAttribute('transform', `translate(${110 * (1 - k)} ${150 * (1 - k)}) scale(${k})`); $('.sa', el).style.fill = G(u, 0.14, 0.05) > 0.3 ? '#fff' : '#ffd24a'; $('.cd', el).style.opacity = 0.35 + 0.65 * G(u, 0.28, 0.07); let d = ''; for (let x = 238; x <= 612; x += 0.6) { const w = ph - (612 - x) / 374 * 3 * s.b / 60; d += `${x > 238 ? 'L' : 'M'}${x} ${(170 - 100 * ecg(((w % 1) + 1) % 1)).toFixed(1)}`; } $('.ec', el).setAttribute('d', d);
        text(el, { '.m1': `${s.b} نبضة في الدقيقة`, '.m2': 'عقدة في القلب تطلق النبضة بنفسها، بلا أمر من الدماغ', '.m3': 'الجهاز يلتقط نحو 1 mV من سطح الجلد. رسم تعليمي' });
      } else {
        const V = s.n * 0.1, f = (t % 1.6) < 0.5; el.querySelectorAll('.ce').forEach((n, i) => { n.style.fill = i < 26 * s.n / 8000 + 1 ? (f ? '#ffd24a' : '#b98f2a') : 'var(--steel)'; }); $('.zz', el).style.opacity = f ? 0.4 + 0.6 * V / 800 : 0.08; $('.zz', el).style.strokeDashoffset = -t * 90;
        text(el, { '.vv': `${Math.round(V)} V`, '.m1': 'خلايا صغيرة على التوالي', '.m2': `${s.n} خلية، كل واحدة نحو عُشر فولت`, '.m3': 'مثل بطاريات في صف. سُجل حتى 860 V لأحد أنواعه' });
      }
    },
  };
}
