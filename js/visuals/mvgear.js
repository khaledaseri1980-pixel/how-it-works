// خلية جهد متوسط: إطفاء القوس في فراغ أو غاز أو هواء، ثم ترتيب فتح القاطع والفاصل والأرضي.
import { $, choice } from '../ui.js';
import { board, flow, put, sin, text } from './kit.js';

export default function () {
  const s = { m: 'arc', k: 'vac', q: 'run' }; let t = 0;
  const el = board('إطفاء القوس في قاطع الجهد المتوسط وترتيب العزل', `
    <g class="v-arc"><g data-part="chamber"><rect class="ch" x="210" y="30" width="220" height="200" rx="26" stroke="var(--draw)" stroke-width="6"/><g class="plates">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M350 ${70 + i * 22}H410" stroke="var(--steel)" stroke-width="7"/>`).join('')}</g></g><g data-part="contacts"><path d="M320 12V84" stroke="var(--steel)" stroke-width="30"/><path class="mv" stroke="var(--steel)" stroke-width="30"/><path class="ar" stroke="#ffb020" stroke-width="8" fill="none"/></g><g data-part="wave"><path class="iw" stroke="var(--or)" stroke-width="4"/><path d="M24 130H190" stroke="var(--draw)" stroke-width="2"/></g><text class="mid md" x="540" y="136" text-anchor="middle"></text></g>
    <g class="v-seq"><path class="wire" d="M60 110H150M250 110H330M420 110H560"/><g class="fl"><path class="wire dotflow ci" d="M60 110H150M250 110H330M420 110H560"/></g><g data-part="cb"><rect x="150" y="80" width="100" height="60" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><path class="s1" stroke="var(--or)" stroke-width="7"/><text class="mid" x="200" y="68" text-anchor="middle">قاطع</text></g><g data-part="ds"><path class="s2" stroke="var(--draw)" stroke-width="7"/><circle cx="330" cy="110" r="8" fill="var(--draw)"/><circle cx="420" cy="110" r="8" fill="var(--draw)"/><text class="mid" x="376" y="68" text-anchor="middle">فاصل</text></g><g data-part="es"><path class="s3" stroke="#2f9e58" stroke-width="7"/><path d="M500 190V206M476 206H524M484 218H516M492 230H508" stroke="#2f9e58" stroke-width="5"/><text class="mid" x="540" y="190" text-anchor="start">أرضي</text></g><path class="fx" stroke="#ffb020" stroke-width="10" fill="none"/></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('الدرس', [['arc', 'إطفاء القوس'], ['seq', 'ترتيب الفصل']], s.m, v => { s.m = v; t = 0; }), ck = choice('الوسط', [['vac', 'فراغ VCB'], ['sf6', 'غاز SF6'], ['air', 'هواء ACB']], s.k, v => { s.k = v; t = 0; go('arc'); }), cq = choice('الخطوة', [['run', 'يعمل'], ['cb', 'افتح القاطع'], ['ds', 'ثم الفاصل'], ['es', 'ثم الأرضي'], ['bad', 'الفاصل أولًا!']], s.q, v => { s.q = v; t = 0; go('seq'); });
  return {
    el, controls: [cm, ck, cq],
    set(o) { Object.assign(s, o); t = 0; cm.set(s.m); ck.set(s.k); cq.set(s.q); },
    frame(dt) {
      t += dt; const a = s.m === 'arc'; $('.v-arc', el).style.display = a ? '' : 'none'; $('.v-seq', el).style.display = a ? 'none' : ''; let bad = false;
      if (a) {
        const c = t % 5, N = { vac: 1, sf6: 2, air: 3 }[s.k], gap = Math.max(0, Math.min(1, (c - 1) / 0.8)) * { vac: 22, sf6: 46, air: 58 }[s.k], th = 1 + 0.45 + N * 0.45, on = c < th; put(el, '.mv', { d: `M320 ${84 + gap}V250` });
        const x = s.k === 'air' ? 60 * Math.min(1, Math.max(0, c - 1)) : 0, j = n => 6 * sin(t * 40 + n); put(el, '.ar', { d: on && c > 1 ? `M320 84Q${320 + x + j(1)} ${84 + gap / 2 + j(2)} 320 ${84 + gap}` : 'M0 0' }); let d = ''; for (let i = 0; i <= 80; i++) { const T = c * i / 80; d += `${i ? 'L' : 'M'}${(24 + T * 33).toFixed(1)} ${(130 - (T < th ? 62 * sin((T - th) / 0.45 * Math.PI) : 0)).toFixed(1)}`; } put(el, '.iw', { d });
        $('.ch', el).style.fill = { vac: '#0d1526', sf6: 'color-mix(in srgb,#8f7be0 45%,var(--sheet))', air: 'var(--sheet)' }[s.k]; $('.plates', el).style.display = s.k === 'air' ? '' : 'none';
        text(el, { '.md': { vac: 'لا هواء', sf6: 'غاز ينفخ', air: 'صفائح تقطع' }[s.k], '.m1': c < 1 ? 'مغلق: التيار يمر' : on ? 'القوس مشتعل' : 'انطفأ عند عبور الصفر', '.m2': { vac: 'لا شيء يحترق في الفراغ، فتكفي مسافة ملليمترات', sf6: 'الغاز يلتقط الإلكترونات ويبرد القوس', air: 'يتمدد القوس ويتقطع بين الصفائح' }[s.k], '.m3': { vac: 'الأشيع اليوم في الجهد المتوسط', sf6: 'أثره على المناخ 24300 مرة قدر CO2', air: 'للجهد المنخفض والتيار الكبير' }[s.k] });
      } else {
        const Q = s.q, i = ['run', 'cb', 'ds', 'es'].indexOf(Q); bad = Q === 'bad'; put(el, '.s1', { d: bad || i < 1 ? 'M166 110H234' : 'M166 110L226 86' }); put(el, '.s2', { d: bad || i >= 2 ? 'M330 110L404 66' : 'M330 110H420' }); put(el, '.s3', { d: i === 3 ? 'M500 190V112' : 'M500 190L470 146' }); flow($('.fl', el), t * 60, i === 0 || bad); put(el, '.fx', { d: bad ? `M404 66Q${430 + 8 * sin(t * 37)} ${84 + 6 * sin(t * 51)} 420 110` : 'M0 0' });
        text(el, { '.m1': { run: 'التيار يمر إلى المحول', cb: 'القاطع قطع التيار', ds: 'الفاصل صنع فجوة تراها', es: 'الأرضي أفرغ ما بقي', bad: 'قوس لا ينطفئ' }[Q], '.m2': { run: 'الثلاثة على خط واحد، ولكل واحد عمل', cb: 'هو وحده القادر على قطع الحمل والقصر', ds: 'يفتح بلا تيار فقط', es: 'الآن يصبح العمل ممكنًا بعد اختبار الجهد', bad: 'الفاصل لا يملك ما يطفئ القوس' }[Q], '.m3': bad ? 'أقفال ميكانيكية تمنع هذا الترتيب' : Q === 'es' ? 'وعند الإعادة: الترتيب معكوس' : '' });
      }
      $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
