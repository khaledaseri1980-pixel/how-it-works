// الآلة التزامنية: لحظة الربط بالشبكة، ثم تيار الإثارة بين نقص وزيادة، ثم ما يحدث عند فقدانها.
import { $, choice, slider } from '../ui.js';
import { board, cos, curve, lamp, put, sin, TAU, text } from './kit.js';

export default function () {
  const s = { m: 'join', df: 0.2, v: 100, c: 0, i: 100, x: 'ok' }; let t = 0, ph = 0.4, msg = '', ok = false;
  const el = board('ربط مولد تزامني بالشبكة وتغيير إثارته', `
    <g class="v-join"><g data-part="waves"><rect x="24" y="24" width="360" height="206" rx="12" fill="#10233f"/><path class="wa" stroke="#6db5ff" stroke-width="4"/><path class="wb" stroke="#ffd23d" stroke-width="4"/></g><g data-part="scope"><circle cx="480" cy="104" r="70" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><path d="M480 34V50" stroke="var(--good,#2f9e58)" stroke-width="7"/><path d="M454 39A70 70 0 0 1 506 39" fill="none" stroke="var(--good,#2f9e58)" stroke-width="5"/><path class="nd" stroke="var(--or)" stroke-width="6"/><circle cx="480" cy="104" r="7" fill="var(--draw)"/></g><g data-part="brk">${lamp(590, 84, 'jl', 20)}<path class="sw" stroke="var(--draw)" stroke-width="6"/><path d="M430 212H462M524 212H600" stroke="var(--draw)" stroke-width="5"/></g></g>
    <g class="v-exc"><g data-part="rotor"><circle cx="150" cy="130" r="92" fill="none" stroke="var(--steel)" stroke-width="22"/><g class="ro"><rect x="124" y="58" width="52" height="144" rx="14" fill="var(--blue)"/><rect x="124" y="58" width="52" height="72" rx="14" fill="var(--bad)"/><text class="mid" x="150" y="92" text-anchor="middle" style="fill:#fff">N</text><text class="mid" x="150" y="186" text-anchor="middle" style="fill:#fff">S</text></g></g><g data-part="pq"><path d="M300 130H610M330 30V226" stroke="var(--draw)" stroke-width="3"/><path class="pp" stroke="var(--or)" stroke-width="7"/><path class="qq" stroke="var(--blue)" stroke-width="9"/><text class="mid" x="604" y="120" text-anchor="end">kW</text><text class="mid" x="344" y="40">kVAr</text></g></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('الدرس', [['join', 'الربط بالشبكة'], ['exc', 'الإثارة']], s.m, v => { s.m = v; }), cs = slider('فرق التردد', 'Hz', -1, 1, 0.1, s.df, v => { s.df = +v; s.c = 0; cb.set('0'); go('join'); }), cv = slider('جهد المولد', '%', 80, 120, 2, s.v, v => { s.v = +v; s.c = 0; cb.set('0'); go('join'); }), cb = choice('القاطع', [['0', 'مفتوح'], ['1', 'أغلقه الآن']], '0', v => { s.c = +v; if (s.c) shut(); go('join'); }), ci = slider('تيار الإثارة', '%', 0, 160, 5, s.i, v => { s.i = +v; go('exc'); });
  const deg = () => { let a = (ph % TAU) * 57.3; if (a > 180) a -= 360; if (a < -180) a += 360; return a; };
  function shut() { const a = Math.abs(deg()); ok = a < 10 && Math.abs(s.df) <= 0.2 && Math.abs(s.v - 100) <= 5; msg = a >= 10 ? `الزاوية ${a.toFixed(0)} درجة: ضربة على المحور` : Math.abs(s.v - 100) > 5 ? 'الجهدان مختلفان: تيار كبير يدور بينهما' : Math.abs(s.df) > 0.2 ? 'التردد بعيد: يرتج المولد حتى يستقر' : 'الموجتان متطابقتان: دخول هادئ'; }
  return {
    el, controls: [cm, cs, cv, cb, ci],
    set(o) { Object.assign(s, o); if (o.ph !== undefined) ph = o.ph / 57.3; cm.set(s.m); cs.set(s.df); cv.set(s.v); cb.set(String(s.c)); ci.set(s.i); if (s.m === 'join' && s.c) shut(); },
    frame(dt) {
      t += dt; const j = s.m === 'join'; $('.v-join', el).style.display = j ? '' : 'none'; $('.v-exc', el).style.display = j ? 'none' : '';
      if (j) {
        if (s.c) ph = ph - Math.sin(ph) * Math.min(1, dt * 3); else ph = (ph + TAU * s.df * dt * 0.5 + TAU) % TAU; const a = deg(), V = s.c ? 100 : s.v;
        put(el, '.wa', { d: curve(34, 127, 340, 80, x => sin(TAU * (2 * x - t * 0.35))) }); put(el, '.wb', { d: curve(34, 127, 340, 0.8 * V, x => sin(TAU * (2 * x - t * 0.35) + ph)) }); put(el, '.nd', { d: `M480 104L${480 + 58 * sin(ph)} ${104 - 58 * cos(ph)}` });
        put(el, '.sw', { d: s.c ? 'M462 212H524' : 'M462 212L518 184' }); const d = Math.hypot(1 - V / 100 * cos(ph), V / 100 * sin(ph)) / 2, g = $('.jl .glow', el); if (g) g.style.opacity = s.c ? 0 : Math.min(1, d);
        text(el, { '.m1': s.c ? (ok ? 'دخل المولد بهدوء' : 'إغلاق خاطئ') : Math.abs(a) < 10 ? 'الآن: أغلق القاطع' : 'انتظر حتى يقف المؤشر أعلى', '.m2': s.c ? msg : `فرق الزاوية ${a.toFixed(0)}°، وفرق التردد ${s.df.toFixed(1)} Hz`, '.m3': s.c ? '' : 'الأزرق الشبكة والأصفر المولد، واللمبة تنطفئ عند التطابق' }); $('.m1', el).style.fill = s.c && !ok ? 'var(--bad)' : '';
      } else {
        const q = s.i - 100, lost = s.i < 20; $('.ro', el).setAttribute('transform', `rotate(${(t * (lost ? 150 : 120)) % 360} 150 130)`); $('.ro', el).style.opacity = 0.35 + 0.65 * Math.min(1, s.i / 100);
        put(el, '.pp', { d: `M330 130H${lost ? 460 + 40 * sin(t * 6) : 560}` }); put(el, '.qq', { d: `M330 130V${130 - q * 1.4}` });
        text(el, { '.m1': lost ? 'فقد الإثارة' : q > 10 ? 'إثارة زائدة: يعطي قدرة ردية' : q < -10 ? 'إثارة ناقصة: يسحب قدرة ردية' : 'معامل قدرة قريب من واحد', '.m2': lost ? 'يفلت العضو الدوار من التزامن ويسخن' : q > 10 ? 'يعمل مثل مكثف كبير ويرفع جهد الشبكة' : q < -10 ? 'يعمل مثل ملف، وثباته أضعف' : 'كل التيار يعمل عملًا مفيدًا', '.m3': lost ? 'مرحل رقم 40 يفصله' : 'الكيلوواط من البخار، والكيلوفار من الإثارة' }); $('.m1', el).style.fill = lost ? 'var(--bad)' : '';
      }
    },
  };
}
