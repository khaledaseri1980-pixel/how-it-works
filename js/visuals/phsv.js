// رياضيات التيار المتردد: السهم الدوار، وجمع الموجات عند فورييه، والاستجابة العابرة.
import { $, choice, slider } from '../ui.js';
import { board, curve, text } from './kit.js';

const TAU = Math.PI * 2;
export default function () {
  const s = { m: 'arrow', r: 40, x: 30, n: 1, q: '0' }; let t = 0;
  const el = board('سهم يدور يغني عن موجة كاملة', `
    <g class="v-arrow"><g data-part="arrow"><circle cx="130" cy="140" r="100" fill="none" stroke="var(--steel)" stroke-width="3"/><path class="av" stroke="#e03a2f" stroke-width="7"/><path class="ai" stroke="#2f7de0" stroke-width="7"/></g><g data-part="wave"><path d="M280 140H620" stroke="var(--draw)" stroke-width="3"/><path class="wv" fill="none" stroke="#e03a2f" stroke-width="5"/><path class="wi" fill="none" stroke="#2f7de0" stroke-width="5"/></g><path class="ln" stroke="var(--steel)" stroke-width="2" stroke-dasharray="6 5"/></g>
    <g class="v-z" data-part="z"><path d="M120 240H560M120 250V30" stroke="var(--draw)" stroke-width="3"/><path class="zr" stroke="#ffb020" stroke-width="10"/><path class="zx" stroke="#8a5cf0" stroke-width="10"/><path class="zz" stroke="#e03a2f" stroke-width="6"/><text class="mid" x="590" y="246" text-anchor="middle">R</text><text class="mid" x="96" y="46" text-anchor="middle">jX</text></g>
    <g class="v-four" data-part="four"><path d="M40 140H600" stroke="var(--draw)" stroke-width="3"/><path d="M40 60H180V220H320V60H460V220H600" fill="none" stroke="var(--steel)" stroke-width="4" stroke-dasharray="9 6"/><path class="fs" fill="none" stroke="#e03a2f" stroke-width="6"/></g>
    <g class="v-step" data-part="step"><path d="M60 250V30M60 250H610" stroke="var(--draw)" stroke-width="4"/><path d="M60 130H610" stroke="var(--steel)" stroke-width="3" stroke-dasharray="9 6"/><path class="st" fill="none" stroke="#35a05a" stroke-width="6"/></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['arrow', 'السهم والموجة'], ['z', 'مثلث الممانعة'], ['four', 'فورييه'], ['step', 'لحظة التشغيل']], s.m, v => { s.m = v; }), cr = slider({ label: 'المقاومة R', unit: 'Ω', min: 10, max: 60, step: 5, value: s.r }, v => { s.r = v; if (s.m !== 'arrow') go('z'); }), cx = slider({ label: 'المفاعلة X', unit: 'Ω', min: 0, max: 60, step: 5, value: s.x }, v => { s.x = v; if (s.m !== 'arrow') go('z'); }), cn = slider({ label: 'عدد الموجات المجموعة', unit: '', min: 1, max: 9, step: 1, value: s.n }, v => { s.n = v; go('four'); }), cq = choice('الدائرة', [['0', 'بطيئة'], ['1', 'تهتز ثم تهدأ']], s.q, v => { s.q = v; go('step'); });
  return {
    el, controls: [cm, cr, cx, cn, cq],
    set(o) { Object.assign(s, o); cm.set(s.m); cr.set(s.r); cx.set(s.x); cn.set(s.n); cq.set(s.q); },
    frame(dt) {
      t += dt; for (const k of ['arrow', 'z', 'four', 'step']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      const Z = Math.hypot(s.r, s.x), a = Math.atan2(s.x, s.r), dg = Math.round(a * 180 / Math.PI), at = `⁦${Math.round(Z)} Ω⁩ بزاوية ⁦${dg}°⁩`;
      if (s.m === 'arrow') {
        const w = t * 1.6, A = (k, r, p) => $(k, el).setAttribute('d', `M130 140L${130 + r * Math.cos(w - p)} ${140 - r * Math.sin(w - p)}`); A('.av', 98, 0); A('.ai', 62, a); $('.wv', el).setAttribute('d', curve(280, 140, 340, 98, p => Math.sin(w - p * TAU * 1.5))); $('.wi', el).setAttribute('d', curve(280, 140, 340, 62, p => Math.sin(w - a - p * TAU * 1.5))); $('.ln', el).setAttribute('d', `M${130 + 98 * Math.cos(w)} ${140 - 98 * Math.sin(w)}H280`);
        text(el, { '.m1': dg ? `الأزرق متأخر عن الأحمر ⁦${dg}°⁩` : 'السهمان فوق بعضهما: مقاومة فقط', '.m2': 'ارتفاع رأس السهم هو قيمة الموجة الآن', '.m3': 'الأحمر جهد والأزرق تيار. غيّر X لترى الزاوية تتسع' });
      } else if (s.m === 'z') {
        const k = 3.3, X = 120 + s.r * k * 1.6, Y = 240 - s.x * k; $('.zr', el).setAttribute('d', `M120 240H${X}`); $('.zx', el).setAttribute('d', `M${X} 240V${Y}`); $('.zz', el).setAttribute('d', `M120 240L${X} ${Y}`);
        text(el, { '.m1': `الممانعة ${at}`, '.m2': `⁦√(${s.r}² + ${s.x}²) = ${Z.toFixed(1)}⁩ وليس ${s.r + s.x}`, '.m3': 'المقاومة أفقيًا والمفاعلة رأسيًا، وحرف j يعني: لف ربع دورة' });
      } else if (s.m === 'four') {
        $('.fs', el).setAttribute('d', curve(40, 140, 560, 80, p => { let v = 0; for (let i = 0; i < s.n; i++) v += Math.sin((2 * i + 1) * p * TAU * 2) / (2 * i + 1); return v * 4 / Math.PI; }, 260));
        text(el, { '.m1': s.n === 1 ? 'موجة واحدة ناعمة' : `${s.n} موجات تصنع شبه مربع`, '.m2': 'أضف التوافقيات الفردية ⁦3 ,5 ,7⁩، كل واحدة أصغر من سابقتها', '.m3': 'والعكس: أي شكل متكرر نفككه إلى موجات ناعمة' });
      } else {
        const q = s.q === '1', p0 = Math.min(1, t % 5 / 3.5); $('.st', el).setAttribute('d', curve(60, 250, 550 * p0, 120, p => { const x = p * p0 * 6; return q ? 1 - Math.exp(-x * 0.7) * Math.cos(x * 4) : 1 - Math.exp(-x); }));
        text(el, { '.m1': q ? 'تجاوز ثم اهتزاز ثم هدوء' : 'صعود ناعم بلا تجاوز', '.m2': q ? 'ملف ومكثف يتبادلان الطاقة، والمقاومة تهدئهما' : 'مكثف يشحن عبر مقاومة: خمسة ثوابت زمنية', '.m3': 'لابلاس يحول معادلة التفاضل إلى جبر، فنعرف الشكل قبل التجربة' });
      }
    },
  };
}
