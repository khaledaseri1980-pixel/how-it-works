// العزل في الجهد العالي: فجوة هواء بين كرتين، ثم فقاعة داخل عازل، ثم نهاية كابل.
import { $, choice, slider } from '../ui.js';
import { board, put, sin, text } from './kit.js';

export default function () {
  const s = { m: 'gap', u: 40, d: 3, a: 'dry', v: '1', c: 'cone' }; let t = 0;
  const lines = Array.from({ length: 7 }, (_, i) => i);
  const el = board('انهيار الهواء والتفريغ الجزئي ونهاية كابل الجهد العالي', `
    <g class="v-gap"><g data-part="hv"><path d="M40 130H150" stroke="var(--draw)" stroke-width="8"/><circle class="b1" cx="196" cy="130" r="48" fill="#c98a4b" stroke="var(--draw)" stroke-width="4"/></g><g data-part="gnd"><circle class="b2" cy="130" r="48" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><path class="gw" stroke="#2f9e58" stroke-width="8"/></g><g data-part="air"><circle class="co" cx="196" cy="130" r="58" fill="#8f7be0" opacity="0"/><path class="sp" stroke="#8f7be0" stroke-width="6" fill="none"/><text class="mid gd" y="222" text-anchor="middle"></text></g></g>
    <g class="v-pd"><path d="M150 40H490" stroke="#c98a4b" stroke-width="22"/><rect data-part="solid" x="150" y="52" width="340" height="140" fill="color-mix(in srgb,var(--or) 22%,var(--sheet))" stroke="var(--draw)" stroke-width="3"/><path d="M150 204H490" stroke="var(--steel)" stroke-width="22"/><g data-part="void"><ellipse class="vd" cx="320" cy="122" rx="46" ry="20" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><path class="ps" stroke="#8f7be0" stroke-width="4" fill="none"/></g><path class="tree" stroke="var(--bad)" stroke-width="4" fill="none"/></g>
    <g class="v-end"><g data-part="core"><path d="M30 130H610" stroke="#c98a4b" stroke-width="22"/><path d="M30 104H520M30 156H520" stroke="color-mix(in srgb,var(--or) 40%,var(--sheet))" stroke-width="28"/></g><g data-part="screen"><path d="M30 84H250M30 176H250" stroke="var(--draw)" stroke-width="9"/><path class="cn" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/></g><g class="fl" fill="none" stroke="var(--blue)" stroke-width="2.500">${lines.map(() => '<path/>').join('')}</g><circle class="hot" cx="252" cy="82" r="13" fill="var(--bad)"/></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('الدرس', [['gap', 'فجوة هواء'], ['pd', 'فقاعة'], ['end', 'نهاية كابل']], s.m, v => { s.m = v; }), cu = slider('الجهد', 'kV', 5, 150, 5, s.u, v => { s.u = +v; go('gap'); }), cd = slider('المسافة', 'cm', 1, 8, 0.5, s.d, v => { s.d = +v; go('gap'); }), cv = choice('العازل', [['0', 'مصمت'], ['1', 'فيه فقاعة']], s.v, v => { s.v = v; t = 0; go('pd'); }), cc = choice('النهاية', [['cut', 'مقصوصة'], ['cone', 'بمخروط إجهاد']], s.c, v => { s.c = v; go('end'); });
  return {
    el, controls: [cm, cu, cd, cv, cc],
    set(o) { Object.assign(s, o); t = 0; cm.set(s.m); cu.set(s.u); cd.set(s.d); cv.set(s.v); cc.set(s.c); },
    frame(dt) {
      t += dt; let bad = false; for (const k of ['gap', 'pd', 'end']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'gap') {
        const g = s.d * 24, x2 = 244 + g + 48, E = s.u / s.d, r = E / 30; bad = r >= 1; put(el, '.b2', { cx: x2 }); put(el, '.gw', { d: `M${x2 + 46} 130H${Math.max(x2 + 60, 590)}V190M${Math.max(x2 + 60, 590) - 20} 190H${Math.max(x2 + 60, 590) + 20}` });
        const j = n => 14 * sin(t * 43 + n * 2.3); let d = 'M0 0'; if (bad && t * 3 % 1 < 0.6) d = `M244 130L${244 + g * 0.3} ${130 + j(1)}L${244 + g * 0.6} ${130 + j(2)}L${244 + g} 130`; put(el, '.sp', { d }); put(el, '.co', { opacity: r > 0.7 && !bad ? 0.35 + 0.2 * sin(t * 30) : 0 }); put(el, '.gd', { x: 244 + g / 2 });
        text(el, { '.gd': `${s.d} cm`, '.m1': bad ? 'انهار الهواء: قوس' : r > 0.7 ? 'قريب من الانهيار' : 'الهواء عازل', '.m2': `شدة المجال ${E.toFixed(1)} kV/cm، وحد الهواء الجاف نحو 30`, '.m3': bad ? 'أبعد الكرتين أو اخفض الجهد' : 'السن المدبب ينهار عند جهد أقل من الكرة' });
      } else if (s.m === 'pd') {
        const v = s.v === '1', g = v ? Math.min(1, t / 9) : 0; bad = g >= 1; $('.vd', el).style.display = v ? '' : 'none'; put(el, '.ps', { d: v && t * 5 % 1 < 0.5 ? `M${300 + 20 * sin(t * 17)} 104L${316 + 9 * sin(t * 31)} 122L${304 + 22 * sin(t * 23)} 140` : 'M0 0' });
        put(el, '.tree', { d: v ? `M320 142L${320 + 14 * Math.min(1, g * 2)} ${142 + 26 * Math.min(1, g * 2)}${g > 0.5 ? `L${334 - 22 * (g - 0.5) * 2} ${168 + 26 * (g - 0.5) * 2}M334 168L${334 + 30 * (g - 0.5) * 2} ${168 + 16 * (g - 0.5) * 2}` : ''}` : 'M0 0' });
        text(el, { '.m1': !v ? 'عازل مصمت: لا شيء يحدث' : bad ? 'وصل الشق إلى الطرف الآخر' : 'تفريغ جزئي داخل الفقاعة', '.m2': v ? 'الهواء في الفقاعة أضعف من العازل حوله، فينهار وحده' : 'الجهد موزع بالتساوي على السماكة كلها', '.m3': v ? 'نبضات صغيرة تحفر شقًا على مدى شهور أو سنين' : 'لذلك تصنع العوازل تحت ضغط لطرد الهواء' });
      } else {
        const c = s.c === 'cone'; bad = !c; put(el, '.cn', { d: c ? 'M250 80L340 40V50L262 90z M250 180L340 220V210L262 170z' : 'M0 0' }); put(el, '.hot', { opacity: c ? 0 : 0.5 + 0.35 * sin(t * 9) });
        [...el.querySelectorAll('.fl path')].forEach((p, i) => { const k = i / 6; p.setAttribute('d', c ? `M${270 + k * 230} 118Q${290 + k * 210} ${70 - 18 * k} ${345 + k * 170} ${46 + 14 * k}` : `M${256 + k * k * 220} 118Q${258 + k * 60} ${92 - 40 * k} 252 ${84 - k * 12}`); });
        text(el, { '.m1': c ? 'المخروط يفرد خطوط المجال' : 'كل الخطوط تزدحم عند الحافة', '.m2': c ? 'الشبك المعدني ينتهي بانحناء واسع، فيتوزع الإجهاد' : 'حيث ينتهي الشبك يتركز الإجهاد ويحترق العازل', '.m3': 'لذلك لا ينهي كابل الجهد المتوسط إلا فني مدرب' });
      }
      $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
