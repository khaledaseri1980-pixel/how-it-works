// الموجة الكهرومغناطيسية وخط النقل: مجالان متعامدان، وارتداد من نهاية الكابل.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const B = [['موجات الراديو', 'مذياع وتلفاز', 3], ['الميكروويف', 'واي فاي ورادار وفرن', 5], ['تحت الأحمر', 'جهاز التحكم وحرارة الجسم', 8], ['الضوء المرئي', 'ما تراه عينك', 12], ['فوق البنفسجي', 'حرق الشمس', 17], ['السينية', 'صور العظام', 24]];
export default function () {
  const s = { m: 'wave', f: 3, z: 150, b: 1 }; let t = 0, p = 0;
  const el = board('كيف تصل الإشارة بلا سلك؟', `
    <g class="v-wave"><path data-part="dir" d="M30 130H610M594 118L612 130L594 142" fill="none" stroke="var(--draw)" stroke-width="4"/><g data-part="bf"><path class="bv" fill="none" stroke="#2f7fe0" stroke-width="3"/><path class="bw" fill="none" stroke="#2f7fe0" stroke-width="5"/></g><g data-part="ef"><path class="ev" fill="none" stroke="#e03a2f" stroke-width="3"/><path class="ew" fill="none" stroke="#e03a2f" stroke-width="5"/></g><text class="mid" x="84" y="44" text-anchor="middle" style="fill:#e03a2f">كهربائي</text><text class="mid" x="110" y="236" text-anchor="middle" style="fill:#2f7fe0">مغناطيسي</text></g>
    <g class="v-line"><rect data-part="src" x="20" y="100" width="70" height="80" rx="8" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/><path data-part="line" d="M90 180H530" stroke="var(--draw)" stroke-width="5"/><path class="pl" fill="none" stroke="#e03a2f" stroke-width="6" stroke-linejoin="round"/><g data-part="load"><rect x="530" y="100" width="80" height="80" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><text class="mid zz" x="570" y="147" text-anchor="middle"></text></g></g>
    <g class="v-spec" data-part="spec">${B.map(([n], i) => `<rect class="s${i}" x="${20 + i * 100}" y="180" width="96" height="50" rx="6" fill="${['#c98a5a', '#ffb020', '#e03a2f', '#8fe0ae', '#b98cff', '#9cc9ff'][i]}" stroke="var(--draw)" stroke-width="3"/><text x="${68 + i * 100}" y="211" text-anchor="middle" style="fill:#0e1a2e;font-size:14px;font-weight:800">${n}</text>`).join('')}<path class="sw" fill="none" stroke="var(--or)" stroke-width="5"/></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['wave', 'الموجة'], ['line', 'ارتداد في الكابل'], ['spec', 'عائلة الموجات']], s.m, v => { s.m = v; p = 0; }), cf = slider('التردد', 'GHz', 1, 6, 1, s.f, v => { s.f = +v; go('wave'); }), cz = choice('نهاية الكابل', [['50', '50 Ω'], ['150', '150 Ω'], ['0', 'قصر'], ['9', 'مفتوح']], String(s.z), v => { s.z = +v; p = 0; go('line'); }), cb = slider('النوع', '', 1, 6, 1, s.b + 1, v => { s.b = v - 1; go('spec'); });
  const G = () => s.z === 0 ? -1 : s.z === 9 ? 1 : (s.z - 50) / (s.z + 50);
  return {
    el, controls: [cm, cf, cz, cb],
    set(o) { Object.assign(s, o); p = 0; cm.set(s.m); cf.set(s.f); cz.set(String(s.z)); cb.set(s.b + 1); },
    frame(dt) {
      t += dt; for (const k of ['wave', 'line', 'spec']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'wave') {
        let e = '', b = '', ev = '', bv = ''; const k = s.f * 0.0115; for (let x = 60; x <= 580; x += 5) { const v = Math.sin((x - t * 90) * k * 1), y = 130 - 80 * v, bx = x - 34 * v, by = 130 + 40 * v; e += `${e ? 'L' : 'M'}${x} ${y.toFixed(1)}`; b += `${b ? 'L' : 'M'}${bx.toFixed(1)} ${by.toFixed(1)}`; if (x % 20 === 0) { ev += `M${x} 130V${y.toFixed(1)}`; bv += `M${x} 130L${bx.toFixed(1)} ${by.toFixed(1)}`; } }
        $('.ew', el).setAttribute('d', e); $('.bw', el).setAttribute('d', b); $('.ev', el).setAttribute('d', ev); $('.bv', el).setAttribute('d', bv);
        text(el, { '.m1': `\u2066${s.f} GHz\u2069: طول الموجة ${(30 / s.f).toFixed(1).replace('.0', '')} سم`, '.m2': 'كل مجال يتغير فيصنع الآخر، فيسيران معًا', '.m3': 'بسرعة الضوء: 300 ألف كيلومتر كل ثانية' });
      } else if (s.m === 'line') {
        p = (p + dt * 0.45) % 2.6; const g = G(), at = (x, c, a) => a * Math.exp(-(((x - c) / 24) ** 2)); let d = ''; for (let x = 90; x <= 530; x += 4) { const v = at(x, 90 + p * 440, 1) + at(x, 530 + (1 - p) * 440, g); d += `${d ? 'L' : 'M'}${x} ${(180 - 72 * v).toFixed(1)}`; } $('.pl', el).setAttribute('d', d);
        text(el, { '.zz': s.z === 0 ? 'قصر' : s.z === 9 ? 'مفتوح' : `${s.z} Ω`, '.m1': !g ? 'امتصت النهاية كل النبضة' : g === 1 ? 'ارتدت كلها كما هي' : g === -1 ? 'ارتدت كلها مقلوبة' : `ارتد ${Math.round(g * 100)}% من جهدها`, '.m2': 'كابل ممانعته 50 أوم: النهاية المساوية له لا تعكس شيئًا', '.m3': 'والارتداد يختلط بالإشارة التالية فيفسدها' });
      } else {
        B.forEach((_, i) => { $('.s' + i, el).style.strokeWidth = i === s.b ? 8 : 3; }); let d = ''; for (let x = 20; x <= 616; x += 1.5) d += `${d ? 'L' : 'M'}${x} ${(100 - 52 * Math.sin((x - t * 60) * B[s.b][2] * 0.0105)).toFixed(1)}`; $('.sw', el).setAttribute('d', d);
        text(el, { '.m1': `${B[s.b][0]}: ${B[s.b][1]}`, '.m2': 'كلها موجة واحدة، يختلف ترددها فقط', '.m3': s.b >= 4 ? 'من هنا تبدأ الموجات القادرة على إيذاء الخلايا' : 'ترددها أقل من أن يكسر الذرات، وقد تسخن فقط' });
      }
    },
  };
}
