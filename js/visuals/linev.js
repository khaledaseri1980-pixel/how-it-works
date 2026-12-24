// خطوط النقل: نبضة تسير في كابل ثم ترتد من نهايته حسب مقاومة الحمل.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { l: 50, m: 'pulse' }; let t = 0;
  const X0 = 90, X1 = 540, g = x => Math.exp(-(x * x) / 320);
  const el = board('الإشارة موجة، ونهاية الكابل قد تردها', `
    <g data-part="src"><circle cx="50" cy="205" r="30" fill="#ffd24a" stroke="var(--draw)" stroke-width="5"/><path d="M34 205h10v-14h12v14h10" fill="none" stroke="#0e1a2e" stroke-width="4"/></g>
    <g data-part="line"><path d="M80 193H560M80 217H560" stroke="#c56a2d" stroke-width="7"/><text class="mid" x="315" y="252" text-anchor="middle">كابل ⁦Z0 = 50 Ω⁩</text></g>
    <g data-part="load"><rect class="ld" x="560" y="175" width="50" height="60" rx="6" stroke="var(--draw)" stroke-width="5"/></g>
    <g data-part="wave"><path d="M80 110H560" stroke="var(--steel)" stroke-width="2" stroke-dasharray="6 5"/><path class="wv" fill="none" stroke="var(--blue)" stroke-width="6"/><path class="ev" fill="none" stroke="#e03a2f" stroke-width="3" stroke-dasharray="7 5"/><text class="mid ar" x="315" y="34" text-anchor="middle"></text></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const cm = choice('اعرض', [['pulse', 'نبضة واحدة'], ['wave', 'موجة مستمرة']], s.m, v => { s.m = v; t = 0; }), cl = slider({ label: 'حمل النهاية', unit: 'Ω', min: 0, max: 200, step: 10, value: s.l }, v => { s.l = v; }), cq = choice('جرّب', [['50', 'مواءمة'], ['0', 'قصر'], ['1e9', 'طرف مفتوح']], '50', v => { s.l = +v; if (+v < 1e6) cl.set(+v); });
  return {
    el, controls: [cm, cq, cl],
    set(o) { Object.assign(s, o); s.l = +s.l; cm.set(s.m); cq.set(String(s.l)); if (s.l < 1e6) cl.set(s.l); t = 0; },
    frame(dt) {
      t += dt; const G = (s.l - 50) / (s.l + 50), L = X1 - X0, c = 190, d = (t * c) % (2 * L + 160), back = s.m === 'pulse' && d > L; let w = '', e = '', f = '';
      const k = 2 * Math.PI / 220; for (let i = 0; i <= 150; i++) { const x = i / 150 * L, v = s.m === 'pulse' ? g(x - d) + G * g(2 * L - x - d) : (Math.sin(t * 4 - k * (x - L)) + G * Math.sin(t * 4 + k * (x - L))) * 0.55; w += `${i ? 'L' : 'M'}${(X0 + x).toFixed(1)} ${(110 - v * 44).toFixed(1)}`; if (s.m === 'wave') { const q = 0.55 * Math.sqrt(1 + G * G + 2 * G * Math.cos(2 * k * (L - x))); e += `${i ? 'L' : 'M'}${(X0 + x).toFixed(1)} ${(110 - q * 44).toFixed(1)}`; f += `${i ? 'L' : 'M'}${(X0 + x).toFixed(1)} ${(110 + q * 44).toFixed(1)}`; } }
      $('.wv', el).setAttribute('d', w); $('.ev', el).setAttribute('d', e + f || 'M0 0'); $('.ld', el).style.fill = s.l > 1e6 ? 'none' : s.l ? '#ffb020' : '#8b93a0';
      const ok = Math.abs(G) < 0.01, r = Math.abs(G), sw = r > 0.99 ? '∞' : ((1 + r) / (1 - r)).toFixed(1); $('.m1', el).style.fill = r > 0.5 ? 'var(--bad)' : '';
      text(el, { '.ar': s.m === 'wave' ? 'الأحمر: أعلى ما يصله الجهد عند كل نقطة' : back && !ok ? 'الصدى يعود ←' : 'النبضة ذاهبة →', '.m1': ok ? 'لا صدى: الحمل أخذها كلها' : `يرتد ⁦${Math.round(r * 100)}%⁩${G < 0 ? ' مقلوبًا' : ' بالاتجاه نفسه'}`, '.m2': `⁦Γ = ${G.toFixed(2)}⁩  و  ⁦VSWR = ${sw}⁩`, '.m3': s.l > 1e6 ? 'طرف مفتوح: الجهد عنده يتضاعف لحظة' : s.l === 0 ? 'قصر: يعود الصدى بإشارة معكوسة' : ok ? 'لذلك ينتهي الكابل بمقاومة تساوي ممانعته' : 'كلما ابتعد الحمل عن ممانعة الكابل كبر الصدى' });
    },
  };
}
