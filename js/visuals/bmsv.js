// حزمة بطاريات ونظام إدارتها: موازنة الخلايا، ثم سرعة السحب، ثم الهروب الحراري.
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

export default function () {
  const s = { m: 'bal', b: 'on', c: 1, h: '0' }; let t = 0, q = 0; const A = [0, 1, 2, 3, 4, 5], S0 = [62, 66, 60, 48, 64, 61];
  const el = board('حزمة خلايا ونظام إدارة البطارية', `
    <g data-part="cells">${A.map(i => `<rect x="${60 + i * 80}" y="46" width="60" height="130" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><rect x="${78 + i * 80}" y="36" width="24" height="10" fill="var(--draw)"/><rect class="fl" x="${66 + i * 80}" width="48"/><text class="mid cv" style="fill:var(--draw);stroke:var(--sheet);stroke-width:5;paint-order:stroke" x="${90 + i * 80}" y="116" text-anchor="middle"></text>`).join('')}</g><path d="M90 26H490" stroke="var(--draw)" stroke-width="5"/>
    <g data-part="bms"><rect x="60" y="200" width="460" height="46" rx="8" fill="#123a2c" stroke="var(--draw)" stroke-width="4"/>${A.map(i => `<path class="bw" d="M${90 + i * 80} 178V204" stroke="var(--steel)" stroke-width="4"/><circle class="bl" cx="${90 + i * 80}" cy="223" r="9"/>`).join('')}</g><g data-part="sw"><path d="M520 223H560" stroke="var(--draw)" stroke-width="5"/><path class="ct" stroke="var(--or)" stroke-width="7"/><path d="M610 223V60H540" stroke="var(--draw)" stroke-width="5" fill="none"/></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); t = 0; };
  const cm = choice('الدرس', [['bal', 'الموازنة'], ['rate', 'سرعة السحب'], ['run', 'الهروب الحراري']], s.m, v => { s.m = v; t = 0; }), cb = choice('الموازنة', [['off', 'معطلة'], ['on', 'تعمل']], s.b, v => { s.b = v; go('bal'); }), cc = slider('سرعة السحب', 'C', 0.2, 3, 0.1, s.c, v => { s.c = +v; go('rate'); }), ch = choice('خلية 3', [['0', 'سليمة'], ['1', 'تلفت من الداخل']], s.h, v => { s.h = v; go('run'); });
  return {
    el, controls: [cm, cb, cc, ch],
    set(o) { Object.assign(s, o); t = 0; cm.set(s.m); cb.set(s.b); cc.set(s.c); ch.set(s.h); },
    frame(dt) {
      t += dt; let bad = false, lv = S0, hot = A.map(() => 0), bal = A.map(() => false), shut = true;
      if (s.m === 'bal') {
        const k = t % 14 / 8; if (s.b === 'on') { lv = S0.map(v => Math.min(100, v + Math.min(k, 1) * (100 - v))); bal = S0.map(v => v > 50 && k > 0.35 && k < 1); shut = k < 1; } else { const g = Math.min(k * 36, 34); lv = S0.map(v => v + g); shut = g < 34; }
        text(el, { '.m1': s.b === 'on' ? (shut ? 'تنتظر الممتلئةُ الضعيفة' : 'امتلأت كلها معًا') : shut ? 'تشحن والخلايا غير متساوية' : 'توقف الشحن: خلية واحدة امتلأت', '.m2': s.b === 'on' ? 'تصرف الدائرة القليل من الممتلئة حتى تلحق بها الضعيفة' : 'بقيت الخلية 4 ناقصة، والحزمة بقوة أضعفها', '.m3': 'الخلايا على التوالي، فيمر فيها التيار نفسه' });
      } else if (s.m === 'rate') {
        const h = 1 / s.c, v = Math.max(0, 1 - t % 9 / 7); lv = A.map(() => v * 100); hot = A.map(() => Math.min(0.6, s.c * s.c / 12)); shut = v > 0; bad = s.c > 2; text(el, { '.m1': `تفرغ في ${h >= 1 ? h.toFixed(1) + ' h' : Math.round(h * 60) + ' min'}`, '.m2': `معدل ${s.c.toFixed(1)}C: بطارية 100 Ah تعطي ${Math.round(s.c * 100)} A`, '.m3': bad ? 'سحب سريع: حرارة أكثر وعمر أقصر' : 'الحرارة تزيد مع مربع التيار' });
      } else {
        const f = s.h === '1', k = f ? t % 12 : 0; lv = A.map(() => 80); hot = A.map(i => f ? Math.max(0, Math.min(1, (k - Math.abs(i - 2) * 2.2) / 2.2)) : 0); shut = !f || k < 0.8; bad = f; text(el, { '.m1': f ? (k > 5 ? 'انتقلت الحرارة إلى الجيران' : 'خلية تسخن نفسها بنفسها') : 'كل الخلايا باردة ومراقبة', '.m2': f ? 'كل درجة تسرّع التفاعل، والتفاعل يزيد الحرارة' : 'حساس حرارة قرب الخلايا يفصل قبل الخطر', '.m3': f ? 'فصل القاطع لا يوقفه بعد أن يبدأ: ابتعد واتصل بالدفاع المدني' : 'لذلك لا تستعمل بطارية منتفخة أو مثقوبة' });
      }
      el.querySelectorAll('.fl').forEach((n, i) => { const h = lv[i] * 1.18; n.setAttribute('height', h); n.setAttribute('y', 170 - h); n.style.fill = hot[i] > 0.02 ? `color-mix(in srgb,#e03a2f ${Math.round(hot[i] * 100)}%,#35c46a)` : '#35c46a'; }); el.querySelectorAll('.cv').forEach((n, i) => { n.textContent = Math.round(lv[i]) + '%'; }); el.querySelectorAll('.bl').forEach((n, i) => { n.style.fill = bal[i] ? '#ffb020' : '#2c5a49'; }); put(el, '.ct', { d: shut ? 'M560 223H610' : 'M560 223L602 200' }); $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
