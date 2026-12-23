// كهرباء المستشفى: الشبكة المعزولة في غرفة العمليات، ثم ترتيب عودة الأحمال بعد الانقطاع.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const LOAD = [['عمليات وعناية', 0], ['إنارة الخروج', 10], ['تكييف ومصاعد', 25], ['مكاتب ومغسلة', 999]];
export default function () {
  const s = { m: 'it', f: '0', x: 'it', t: 0 }; let t = 0;
  const el = board('الشبكة الطبية المعزولة وترتيب الطوارئ', `
    <g class="v-it"><g data-part="iso"><path d="M60 70H130M60 210H130" stroke="var(--draw)" stroke-width="4"/><path d="M130 70q22 14 0 28q22 14 0 28q22 14 0 28q22 14 0 28q22 14 0 28" fill="none" stroke="var(--or)" stroke-width="5"/><path class="s2" d="M186 70q-22 14 0 28q-22 14 0 28q-22 14 0 28q-22 14 0 28q-22 14 0 28" fill="none" stroke="var(--blue)" stroke-width="5"/><path d="M158 62V218" stroke="var(--draw)" stroke-width="4"/></g>
    <path class="wire" d="M186 70H520V105M186 210H520V175"/><g class="run"><path class="wire dotflow ci" d="M186 70H520V105M520 175V210H186"/></g><g data-part="load"><rect class="ld" x="480" y="105" width="80" height="70" rx="8" stroke="var(--draw)" stroke-width="5"/><path d="M490 140h16l8-20l12 40l8-20h16" fill="none" stroke="#35c46a" stroke-width="4" class="hb"/></g>
    <g data-part="gnd" class="gn"><path d="M230 210V244M212 244H248M219 252H241M226 260H234" stroke="#2f9e5a" stroke-width="5" fill="none"/></g>
    <g data-part="imd" class="im"><path d="M340 210V186M340 112V70" stroke="var(--draw)" stroke-width="3"/><rect x="290" y="112" width="100" height="74" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><circle class="al" cx="340" cy="136" r="11"/><text class="mid" x="340" y="174" text-anchor="middle">مراقب</text></g>
    <g data-part="fault" class="ft"><path d="M430 70V100L418 122H442L430 150V244M412 244H448M419 252H441M426 260H434" stroke="var(--bad)" stroke-width="5" fill="none"/></g></g>
    <g class="v-em" data-part="order">${LOAD.map((l, i) => `<g class="lo"><rect x="${480 - i * 150}" y="96" width="136" height="80" rx="12" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="${548 - i * 150}" y="143" text-anchor="middle" style="font-size:16px">${l[0]}</text></g>`).join('')}<rect x="30" y="206" width="586" height="16" rx="8" fill="var(--steel)"/><rect class="tm" y="206" height="16" rx="8" fill="#ffb020"/><text class="mid ts" x="320" y="58" text-anchor="middle"></text></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['it', 'غرفة العمليات'], ['em', 'لحظة الانقطاع']], s.m, v => { s.m = v; }), cx = choice('نوع الشبكة', [['it', 'معزولة طبية'], ['tn', 'عادية مؤرضة']], s.x, v => { s.x = v; go('it'); }), cf = choice('تسرب إلى الأرض', [['0', 'لا يوجد'], ['1', 'حدث']], s.f, v => { s.f = v; go('it'); }), ct = slider('الثواني بعد الانقطاع', 's', 0, 40, 1, s.t, v => { s.t = +v; go('em'); });
  return {
    el, controls: [cm, cx, cf, ct],
    set(o) { Object.assign(s, o); cm.set(s.m); cx.set(s.x); cf.set(s.f); ct.set(s.t); },
    frame(dt) {
      t += dt; let bad = false; for (const k of ['it', 'em']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'it') {
        const it = s.x === 'it', f = s.f === '1'; bad = f && !it; $('.gn', el).style.display = it ? 'none' : ''; $('.im', el).style.display = it ? '' : 'none'; $('.ft', el).style.display = f ? '' : 'none'; $('.run', el).style.display = bad ? 'none' : ''; $('.run', el).classList.add('on-coil'); $('.hb', el).style.opacity = bad ? 0.15 : 1; $('.ld', el).style.fill = bad ? '#3a414b' : '#0f2438'; $('.al', el).style.fill = f ? (t * 3 % 1 < 0.5 ? '#ffb020' : '#6a4a10') : '#35c46a';
        text(el, { '.m1': !f ? 'الجهاز يعمل' : it ? 'تنبيه، والجهاز ما زال يعمل' : 'فصل القاطع وتوقف الجهاز', '.m2': !f ? (it ? 'لا سلك من الثانوي موصول بالأرض' : 'أحد السلكين موصول بالأرض عمدًا') : it ? 'لا طريق عودة للتيار، فلا يفصل شيء' : 'وجد التيار طريقًا إلى الأرض فكبر', '.m3': it ? 'التسرب الأول ينبه، ويصلح قبل أن يأتي الثاني' : 'هذا صحيح في البيت، وخطر أثناء عملية' });
      } else {
        let n = 0; el.querySelectorAll('.lo').forEach((g, i) => { const on = s.t === 0 || s.t >= LOAD[i][1]; n += on; g.querySelector('rect').style.fill = on ? '#ffd24a' : '#3a414b'; g.querySelector('text').style.fill = on ? '#0b1524' : '#cdd6e0'; }); const w = s.t / 40 * 586; $('.tm', el).setAttribute('width', w); $('.tm', el).setAttribute('x', 616 - w);
        text(el, { '.ts': `الثانية ${s.t}`, '.m1': s.t === 0 ? 'الشبكة موجودة' : s.t < 10 ? 'بطارية UPS تحمل العمليات' : s.t < 25 ? 'المولد أخذ الأحمال الحرجة' : 'دخل التكييف والمصاعد بالتدريج', '.m2': s.t && s.t < 10 ? 'المولد يدور ويصل إلى سرعته' : 'المطلوب من المولد في كود أمريكي: خلال 10 s', '.m3': 'المكاتب تنتظر عودة الشبكة. الأزمنة بعد العاشرة مثال' });
      }
      $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
