// الصيانة: ثلاث طرق على محرك واحد عبر الزمن، ثم طيف الاهتزاز، ثم صورة حرارية للوحة.
import { $, choice, slider } from '../ui.js';
import { board, put, sin, text } from './kit.js';

const F = { ok: [], un: [[1, 1]], mis: [[1, 0.45], [2, 0.95]], be: [[1, 0.25], [3.07, 0.6], [6.14, 0.42], [9.2, 0.25]] };
export default function () {
  const s = { m: 'way', w: 'pred', f: 'un', d: 25 }; let t = 0;
  const el = board('طرق الصيانة واهتزاز المحرك والتصوير الحراري', `
    <g class="v-way"><g data-part="health"><path d="M60 30V230H600" stroke="var(--draw)" stroke-width="3"/><path d="M60 190H600" stroke="var(--bad)" stroke-width="2" stroke-dasharray="7 7"/><text class="mid" x="590" y="216" text-anchor="end">توقف</text><path class="hl" stroke="var(--blue)" stroke-width="5"/></g><g data-part="act" class="mk"></g><circle class="now" r="9" fill="var(--or)" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="66" y="24">صحة الآلة</text><text class="mid" x="600" y="256" text-anchor="end">الزمن</text></g>
    <g class="v-vib"><g data-part="mot" class="shk"><rect x="40" y="70" width="130" height="100" rx="14" fill="var(--steel)" stroke="var(--draw)" stroke-width="5"/><path d="M170 120H214M60 170V190H150V170" stroke="var(--draw)" stroke-width="6"/><circle cx="105" cy="58" r="12" fill="var(--or)" stroke="var(--draw)" stroke-width="3"/></g><g data-part="spec"><rect x="250" y="24" width="366" height="206" rx="10" fill="#10233f"/><path d="M270 205H606" stroke="#7f97ba" stroke-width="2"/><g class="pk"></g>${[1, 2, 3, 6, 9].map(n => `<text class="ax" x="${270 + n * 34}" y="224" text-anchor="middle" fill="#dfe8f6" style="fill:#dfe8f6">${n}×</text>`).join('')}</g></g>
    <g class="v-ir"><g data-part="ir"><rect x="150" y="26" width="340" height="206" rx="12" fill="#2a1a52"/>${[0, 1, 2].map(i => `<rect x="${184 + i * 100}" y="60" width="72" height="138" rx="8" fill="#5a2f86"/><circle class="h${i}" cx="${220 + i * 100}" cy="84" r="26"/><text class="tp${i}" x="${220 + i * 100}" y="182" text-anchor="middle" style="fill:#fff"></text>`).join('')}</g></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('الأداة', [['way', 'الخطة'], ['vib', 'الاهتزاز'], ['ir', 'الحرارة']], s.m, v => { s.m = v; }), cw = choice('الخطة', [['run', 'بعد العطل'], ['prev', 'بالموعد'], ['pred', 'بالقياس']], s.w, v => { s.w = v; go('way'); }), cf = choice('حالة المحرك', [['ok', 'سليم'], ['un', 'غير متزن'], ['mis', 'محور مائل'], ['be', 'محمل تالف']], s.f, v => { s.f = v; go('vib'); }), cd = slider('زيادة حرارة الوصلة الوسطى', '°C', 0, 60, 5, s.d, v => { s.d = +v; go('ir'); });
  const H = x => { const p = s.w === 'run' ? 1 : s.w === 'prev' ? 0.33 : 0.82, q = Math.min(x % (p === 1 ? 1.01 : p), 1); return s.w === 'run' ? (x < 0.86 ? 1 - 0.8 * (x / 0.86) ** 4 : x < 0.95 ? 0.03 : 1) : 1 - 0.8 * (q / 0.86) ** 4; };
  return {
    el, controls: [cm, cw, cf, cd],
    set(o) { Object.assign(s, o); cm.set(s.m); cw.set(s.w); cf.set(s.f); cd.set(s.d); },
    frame(dt) {
      t += dt; for (const k of ['way', 'vib', 'ir']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'way') {
        let d = ''; for (let i = 0; i <= 200; i++) d += `${i ? 'L' : 'M'}${(60 + i * 2.65).toFixed(1)} ${(230 - 180 * H(i / 200)).toFixed(1)}`; put(el, '.hl', { d }); const x = (t * 0.12) % 1; put(el, '.now', { cx: 60 + x * 530, cy: 230 - 180 * H(x) });
        const M = { run: [0.95], prev: [0.33, 0.66, 0.99], pred: [0.82] }[s.w], h = M.map(v => `<path d="M${60 + v * 530} 44V230" stroke="var(--or)" stroke-width="3" stroke-dasharray="5 5"/>`).join(''); if ($('.mk', el).dataset.w !== s.w) { $('.mk', el).innerHTML = h; $('.mk', el).dataset.w = s.w; }
        text(el, { '.m1': { run: 'أصلح حين يتعطل', prev: 'بدّل في الموعد', pred: 'قِس، وبدّل قبل السقوط' }[s.w], '.m2': { run: 'مناسب للمبة، وكارثة لمضخة وحيدة', prev: 'آمن، لكنك ترمي قطعًا ما زالت سليمة', pred: 'القياس يكشف الهبوط قبل أن يصل إلى التوقف' }[s.w], '.m3': { run: 'التوقف مفاجئ، والإصلاح أطول', prev: 'مثل تغيير زيت السيارة', pred: 'يحتاج أجهزة قياس ومن يقرؤها' }[s.w] });
      } else if (s.m === 'vib') {
        const P = F[s.f], a = P.reduce((x, [, y]) => x + y, 0), g = $('.pk', el); g.innerHTML = P.map(([n, y]) => `<rect x="${270 + n * 34 - 4}" y="${205 - y * 165 * (0.94 + 0.06 * sin(t * 9 + n))}" width="8" height="${y * 165}" fill="#ffd23d"/>`).join('') + '<path d="M270 203H606" stroke="#ffd23d" stroke-width="3"/>';
        $('.shk', el).setAttribute('transform', `translate(${(sin(t * 26) * a * 2.6).toFixed(1)} ${(sin(t * 31 * (s.f === 'be' ? 3 : 1)) * a * 2).toFixed(1)})`);
        text(el, { '.m1': { ok: 'هدوء: لا قمم', un: 'قمة عند سرعة الدوران نفسها', mis: 'قمة عند ضعف السرعة', be: 'قمم عند كسور لا أعداد صحيحة' }[s.f], '.m2': { ok: 'هذه صورة الأساس، احفظها للمقارنة', un: 'كتلة زائدة في جانب، تهز مرة كل لفة', mis: 'محور المحرك والمضخة ليسا على خط واحد', be: 'كرة تضرب خدشًا نحو ثلاث مرات في اللفة' }[s.f], '.m3': s.f === 'ok' ? '' : 'دليل يرشدك، لا حكم نهائي' });
      } else {
        const T = [38, 38 + s.d, 39]; T.forEach((v, i) => { const k = Math.min(1, (v - 35) / 45); $('.h' + i, el).style.fill = `hsl(${280 - k * 235 < 0 ? 0 : 280 - k * 235} 90% ${45 + k * 20}%)`; text(el, { ['.tp' + i]: `${v} °C` }); });
        text(el, { '.m1': s.d > 15 ? 'خلل كبير: أصلح فورًا' : s.d > 3 ? 'خلل مرجح: راقب وخطط' : s.d ? 'فرق صغير: تابع' : 'الثلاثة متشابهة', '.m2': 'نقارن وصلات متشابهة عليها حمل متشابه', '.m3': s.d > 3 ? 'السبب غالبًا وصلة مرتخية، والشد بعد العزل فقط' : 'الفرق أهم من الدرجة نفسها' }); 
      }
      $('.m1', el).style.fill = s.m === 'ir' && s.d > 15 || s.m === 'way' && s.w === 'run' ? 'var(--bad)' : '';
    },
  };
}
