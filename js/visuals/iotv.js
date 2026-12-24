// إنترنت الأشياء: حساس ينشر رسالة، ووسيط يوزعها على من اشترك، ونوم طويل يحفظ البطارية.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const M = { send: ['الحساس ينشر: مستوى الماء 72%', 'الوسيط يرسلها إلى كل من اشترك في العنوان'], cmd: ['الهاتف يأمر: شغّل المضخة', 'الطريق نفسه لكن بالعكس'], sleep: ['نائم: 0.01 mA', 'يستيقظ لحظة كل ساعة، فتعيش البطارية سنوات'], off: ['انقطع الإنترنت', 'البوابة تحفظ القراءات وتوقف المضخة محليًا'], hack: ['كلمة المرور admin: دخل غريب', 'غيّرها أول يوم، فهي أول ما يُجرَّب'] };
export default function () {
  const s = { m: 'send' }; let t = 0;
  const el = board('طريق رسالة من حساس إلى هاتف', `<path d="M530 176H430M330 176H270M170 150L120 120M170 190L120 226" stroke="var(--rule)" stroke-width="5" stroke-dasharray="4 9"/>
    <g data-part="node"><path d="M556 146V104" stroke="var(--draw)" stroke-width="5"/><circle class="wv" cx="556" cy="104" fill="none" stroke="#f57c14" stroke-width="4"/><rect x="520" y="146" width="84" height="96" rx="12" fill="#2f9b57" stroke="var(--draw)" stroke-width="5"/><rect x="534" y="160" width="56" height="30" rx="4" fill="#dfeee0" stroke="var(--draw)" stroke-width="2"/><text class="mid rd" x="562" y="182" text-anchor="middle" style="fill:#0e1a2e"></text><circle class="ld" cx="562" cy="206" r="6"/></g>
    <g data-part="batt"><rect x="536" y="220" width="52" height="14" rx="3" fill="#fff" stroke="var(--draw)" stroke-width="2"/><rect x="539" y="223" width="40" height="8" fill="#f3c14b"/></g>
    <g data-part="gate"><rect x="336" y="150" width="90" height="56" rx="10" fill="#f3c14b" stroke="var(--draw)" stroke-width="5"/><path d="M352 150V112M410 150V112" stroke="var(--draw)" stroke-width="6"/><circle cx="360" cy="180" r="6" fill="#2f9b57"/><circle class="gl" cx="381" cy="180" r="6"/><circle cx="402" cy="180" r="6" fill="#2f9b57"/></g>
    <g data-part="broker"><path d="M186 214a30 30 0 0 1 2-60a38 38 0 0 1 68-12a28 28 0 0 1 14 72z" fill="#8fc7f5" stroke="var(--draw)" stroke-width="5"/></g>
    <g data-part="app"><rect x="58" y="60" width="58" height="96" rx="10" fill="#23272e" stroke="var(--draw)" stroke-width="4"/><rect x="65" y="72" width="44" height="68" fill="#dfeee0"/><text class="mid ph" x="87" y="112" text-anchor="middle" style="fill:#0e1a2e"></text></g>
    <g data-part="pump"><circle cx="87" cy="232" r="34" fill="#2f7de0" stroke="var(--draw)" stroke-width="5"/><g class="im"><path d="M87 208v48M63 232h48" stroke="#fff" stroke-width="7"/></g></g>
    <path class="cut" d="M286 158l28 36m0-36l-28 36" stroke="#d9483b" stroke-width="9"/><g class="bad"><path d="M196 58q34-34 68 0l10 44h-88z" fill="#23272e" stroke="var(--draw)" stroke-width="3"/><path d="M208 76h44" stroke="#ff6a5d" stroke-width="8"/><path d="M230 104V138" stroke="#d9483b" stroke-width="6" stroke-dasharray="6 6"/></g>
    <g class="ms">${[0, 1, 2].map(() => '<rect x="-13" y="-9" width="26" height="18" rx="3" fill="#f57c14" stroke="var(--draw)" stroke-width="3"/>').join('')}</g>
    <text class="mid" x="562" y="278" text-anchor="middle">الحساس</text><text class="mid" x="381" y="240" text-anchor="middle">البوابة</text><text class="mid" x="228" y="250" text-anchor="middle">الوسيط</text><text class="mid" x="87" y="290" text-anchor="middle">المضخة</text>
    <text class="big m1" x="320" y="336" text-anchor="middle"></text><text class="mid m2" x="320" y="384" text-anchor="middle"></text>`);
  const c = choice('الحالة', [['send', 'إرسال'], ['cmd', 'أمر'], ['sleep', 'نوم'], ['off', 'بلا إنترنت'], ['hack', 'اختراق']], s.m, v => { s.m = v; t = 0; }), P = [...el.querySelectorAll('.ms rect')];
  const A = { send: [[520, 176], [381, 176], [228, 180], [134, 128]], cmd: [[134, 128], [228, 180], [100, 226]], off: [[520, 176], [392, 176]], hack: [[230, 110], [228, 180], [100, 226]] };
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); t = 0; },
    frame(dt) {
      t += dt; const R = A[s.m], run = s.m === 'cmd' || s.m === 'hack', tx = s.m === 'send' || s.m === 'off', k = (t * 1.2) % 1;
      P.forEach((p, i) => { const on = R && (s.m === 'send' || i === 0), q = ((t * 0.32 + i / 3) % 1) * ((R || []).length - 1), n = Math.floor(q), f = q - n; p.style.opacity = on ? 1 : 0; if (on) p.setAttribute('transform', `translate(${(R[n][0] + (R[n + 1][0] - R[n][0]) * f).toFixed(1)} ${(R[n][1] + (R[n + 1][1] - R[n][1]) * f).toFixed(1)})`); });
      const w = $('.wv', el); w.setAttribute('r', (8 + 24 * k).toFixed(1)); w.style.opacity = tx ? (1 - k).toFixed(2) : 0; $('.ld', el).style.fill = s.m === 'sleep' ? '#23272e' : '#ffd24a'; $('.gl', el).style.fill = s.m === 'off' ? '#d9483b' : '#2f9b57'; $('.cut', el).style.opacity = s.m === 'off' ? 1 : 0; $('.bad', el).style.opacity = s.m === 'hack' ? 1 : 0;
      if (run) $('.im', el).setAttribute('transform', `rotate(${(t * 300 % 360).toFixed(0)} 87 232)`);
      text(el, { '.rd': s.m === 'sleep' ? 'zzz' : '72%', '.ph': s.m === 'off' ? '؟' : s.m === 'cmd' ? 'ON' : '72%', '.m1': M[s.m][0], '.m2': M[s.m][1] });
    },
  };
}
