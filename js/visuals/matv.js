// مواد الكهرباء: سباق الموصلات، ونحاس أم ألمنيوم، وفجوة أشباه الموصلات.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const M = [['فضة', 1.59, '#e8edf3'], ['نحاس', 1.72, '#e08a4a'], ['ذهب', 2.44, '#ffcf3a'], ['ألمنيوم', 2.65, '#c3ccd6'], ['حديد', 9.71, '#8b93a0'], ['نيكروم', 100, '#b98cff']];
const G = { si: ['سيليكون', 1.1, 150], sic: ['كربيد السيليكون', 3.3, 200], gan: ['نتريد الغاليوم', 3.4, 200], ins: ['عازل', 9, 0] };
export default function () {
  const s = { m: 'race', a: 50, g: 'si', h: 25 }; let t = 0;
  const el = board('لماذا نحاس هنا وذهب هناك؟', `
    <g class="v-race" data-part="metal">${M.map(([n, , c], i) => `<rect x="150" y="${36 + i * 35}" width="440" height="25" rx="12" fill="${c}" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="136" y="${56 + i * 35}" text-anchor="end" direction="ltr">${n}</text>${[...Array(6)].map(() => `<circle class="e${i}" r="7" cy="${48.5 + i * 35}" fill="#1f5fd0" stroke="#fff" stroke-width="2"/>`).join('')}`).join('')}</g>
    <g class="v-al"><g data-part="cu"><circle class="cu" cx="200" cy="130" fill="#e08a4a" stroke="var(--draw)" stroke-width="5"/><text x="200" y="137" text-anchor="middle" style="fill:#0e1a2e;font-size:20px;font-weight:800">نحاس</text></g><g data-part="al"><circle class="al" cx="440" cy="130" fill="#c3ccd6" stroke="var(--draw)" stroke-width="5"/><text x="440" y="137" text-anchor="middle" style="fill:#0e1a2e;font-size:20px;font-weight:800">ألمنيوم</text></g><text class="mid ca" x="200" y="246" text-anchor="middle"></text><text class="mid aa" x="440" y="246" text-anchor="middle"></text></g>
    <g class="v-gap" data-part="gap"><rect x="110" y="200" width="420" height="44" rx="6" fill="#9cc9ff" stroke="var(--draw)" stroke-width="4"/><text x="320" y="229" text-anchor="middle" style="fill:#0e1a2e;font-size:19px;font-weight:800">إلكترونات مقيدة</text><g class="up"><rect x="110" y="0" width="420" height="40" rx="6" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/><text x="320" y="27" text-anchor="middle" style="fill:#0e1a2e;font-size:19px;font-weight:800">إلكترونات حرة</text></g><path class="ga" fill="none" stroke="var(--or)" stroke-width="5"/><text class="big gt" x="604" text-anchor="middle"></text><g class="ge">${[...Array(8)].map(() => '<circle r="7" fill="#1f5fd0" stroke="#fff" stroke-width="2"/>').join('')}</g></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['race', 'سباق المعادن'], ['al', 'نحاس أم ألمنيوم'], ['gap', 'أشباه الموصلات']], s.m, v => { s.m = v; }), ca = slider('مقطع النحاس', 'mm²', 16, 240, 8, s.a, v => { s.a = +v; go('al'); }), cg = choice('المادة', [['si', 'Si'], ['sic', 'SiC'], ['gan', 'GaN'], ['ins', 'عازل']], s.g, v => { s.g = v; go('gap'); }), ch = slider('الحرارة', '°C', 25, 250, 5, s.h, v => { s.h = +v; go('gap'); });
  return {
    el, controls: [cm, ca, cg, ch],
    set(o) { Object.assign(s, o); cm.set(s.m); ca.set(s.a); cg.set(s.g); ch.set(s.h); },
    frame(dt) {
      t += dt; for (const k of ['race', 'al', 'gap']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; $('.m1', el).style.fill = '';
      if (s.m === 'race') { M.forEach(([, r], i) => el.querySelectorAll('.e' + i).forEach((n, j) => n.setAttribute('cx', 162 + ((t * 0.55 / r + j / 6) % 1) * 416))); text(el, { '.m1': 'الأسرع هنا أقل مقاومة', '.m2': 'الفضة أولًا، والنحاس يكاد يلحقها بسعر أقل بكثير', '.m3': 'والنيكروم أبطأ 58 مرة من النحاس، فيصلح سخانًا' }); }
      else if (s.m === 'al') { const A = s.a * 1.6, k = 72 / Math.sqrt(384); $('.cu', el).setAttribute('r', Math.max(30, Math.sqrt(s.a) * k)); $('.al', el).setAttribute('r', Math.max(38, Math.sqrt(A) * k)); text(el, { '.ca': `\u2066${s.a} mm²\u2069 · \u2066${Math.round(s.a * 8.96)} kg/km\u2069`, '.aa': `\u2066${Math.round(A)} mm²\u2069 · \u2066${Math.round(A * 2.7)} kg/km\u2069`, '.m1': 'المقاومة نفسها: أغلظ لكنه نصف الوزن', '.m2': 'لذلك خطوط الأبراج ألمنيوم، وأسلاك البيت نحاس', '.m3': 'وأطراف الألمنيوم تحتاج وصلات خاصة، وإلا سخنت' }); }
      else {
        const [n, e, lim] = G[s.g], y = 156 - Math.min(9, e) * 14 - 8, q = s.g === 'ins' ? 0 : Math.min(8, Math.round((s.h - 25) / 225 * (e < 2 ? 14 : 2.5) + (e < 2 ? 1 : 0))); $('.up', el).setAttribute('transform', `translate(0 ${y})`); $('.ga', el).setAttribute('d', `M556 ${y + 44}V196M546 ${y + 54}L556 ${y + 42}L566 ${y + 54}M546 186L556 198L566 186`); $('.gt', el).setAttribute('y', (y + 240) / 2 + 6);
        el.querySelectorAll('.ge circle').forEach((c, i) => { const p = (t * 0.3 + i / 8) % 1; c.style.opacity = i < q ? 1 : 0; c.setAttribute('cx', 140 + i * 52); c.setAttribute('cy', p < 0.4 ? 200 - (p / 0.4) * (200 - y - 32) : y + 32); }); const hot = lim && s.h > lim; if (hot) $('.m1', el).style.fill = 'var(--bad)';
        text(el, { '.gt': String(e), '.m1': !lim ? 'فجوة واسعة: لا يقفز شيء' : hot ? `${n}: الحرارة تفقده السيطرة` : `${n}: فجوة ${e} إلكترون فولت`, '.m2': 'على الإلكترون أن يقفز الفجوة ليصير حرًا', '.m3': lim === 200 ? 'فجوة أوسع: يتحمل جهدًا وحرارة أكثر، ويفتح أسرع' : lim ? 'الحرارة تعطي بعضها قوة القفز، فتزيد التسرب' : 'لذلك يغلف به السلك' });
      }
    },
  };
}
