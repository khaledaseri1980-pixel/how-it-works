// شبكات المصنع: طبقات التحكم، وحلقة 4-20 mA، وناقل المجال مقابل الأسلاك المفردة.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'loop', p: 50, w: '0', n: 8, r: '0' }; let t = 0;
  const bx = (x, y, w, a, k, h = 44) => `<g data-part="${k}"><rect class="bx-${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="${x + w / 2}" y="${y + h / 2 + 7}" text-anchor="middle">${a}</text></g>`;
  const el = board('كيف يتكلم المصنع', `
    <g class="v-loop"><g data-part="tank"><rect x="40" y="50" width="110" height="180" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><rect class="lv" x="44" width="102" fill="#5cb8ff"/></g><g data-part="tx"><rect x="180" y="180" width="80" height="50" rx="8" fill="#ffb020" stroke="var(--draw)" stroke-width="4"/><path d="M150 206H180" stroke="var(--draw)" stroke-width="6"/></g><path class="wire" d="M220 180V90H470M260 214H470V190"/><g class="on-coil lc"><path class="wire dotflow ci" d="M220 180V90H470"/></g><path class="ct" d="M330 74L354 106M354 74L330 106" stroke="#e03a2f" stroke-width="8"/><g data-part="card"><rect x="470" y="60" width="140" height="150" rx="10" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><text class="big ma" x="540" y="128" text-anchor="middle"></text><text class="mid pc" x="540" y="172" text-anchor="middle"></text></g></g>
    <g class="v-bus"><g class="wr"></g>${bx(20, 110, 120, 'المتحكم', 'ctl', 60)}<g data-part="dev" class="dv"></g></g>
    <g class="v-lev">${bx(230, 16, 180, 'غرفة التحكم', 'room')}${bx(110, 106, 180, 'متحكم 1', 'c1')}${bx(350, 106, 180, 'متحكم 2', 'c2')}${bx(60, 206, 150, 'حساسات', 'dev')}${bx(430, 206, 150, 'محركات وصمامات', 'act')}<g data-part="bus"><path class="n1" d="M200 106V84H440V106M300 60V84" fill="none" stroke="var(--or)" stroke-width="5"/><path class="n2" d="M220 106V76H420V106M340 60V76" fill="none" stroke="var(--blue)" stroke-width="5"/><path d="M200 150V178H135V206M440 150V178H505V206M200 178H440" fill="none" stroke="var(--draw)" stroke-width="4"/></g></g>
    <text class="big m1" x="320" y="310" text-anchor="middle"></text><text class="mid m2" x="320" y="350" text-anchor="middle"></text><text class="mid m3" x="320" y="386" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['loop', 'حلقة 4-20'], ['bus', 'ناقل المجال'], ['lev', 'طبقات التحكم']], s.m, v => { s.m = v; }), cp = slider('مستوى الخزان', '%', 0, 100, 5, s.p, v => { s.p = +v; go('loop'); }), cw = choice('السلك', [['0', 'سليم'], ['1', 'مقطوع']], s.w, v => { s.w = v; go('loop'); }), cn = slider('عدد الأجهزة', '', 2, 12, 1, s.n, v => { s.n = +v; go('bus'); }), cr = choice('المتحكم 1', [['0', 'يعمل'], ['1', 'تعطل']], s.r, v => { s.r = v; go('lev'); });
  let key = '';
  return {
    el, controls: [cm, cp, cw, cn, cr],
    set(o) { Object.assign(s, o); cm.set(s.m); cp.set(s.p); cw.set(s.w); cn.set(s.n); cr.set(s.r); },
    frame(dt) {
      t += dt; for (const k of ['loop', 'bus', 'lev']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; $('.m1', el).style.fill = '';
      if (s.m === 'loop') {
        const cut = s.w === '1', I = cut ? 0 : 4 + 0.16 * s.p, h = 172 * s.p / 100; $('.lv', el).setAttribute('y', 226 - h); $('.lv', el).setAttribute('height', h); $('.lc', el).style.display = cut ? 'none' : ''; $('.ct', el).style.display = cut ? '' : 'none'; if (cut) $('.m1', el).style.fill = 'var(--bad)';
        text(el, { '.ma': `${I.toFixed(1)} mA`, '.pc': cut ? 'إنذار' : `${s.p}%`, '.m1': cut ? 'صفر يعني سلكًا مقطوعًا، لا خزانًا فارغًا' : s.p === 0 ? 'الخزان فارغ: 4 mA لا صفر' : `المستوى ${s.p}% يساوي ${I.toFixed(1)} mA`, '.m2': 'التيار واحد في كل السلك، فلا يفسده طوله', '.m3': 'ويغذى الحساس من السلكين نفسيهما' });
      } else if (s.m === 'bus') {
        const k = 'b' + s.n; if (key !== k) { key = k; const g = 460 / s.n, X = i => 170 + g * (i + 0.5); $('.dv', el).innerHTML = [...Array(s.n)].map((_, i) => `<circle cx="${X(i)}" cy="60" r="${Math.min(16, g * 0.38)}" fill="var(--blue)" stroke="var(--draw)" stroke-width="3"/><circle cx="${X(i)}" cy="232" r="${Math.min(16, g * 0.38)}" fill="#35c46a" stroke="var(--draw)" stroke-width="3"/>`).join(''); $('.wr', el).innerHTML = [...Array(s.n)].map((_, i) => `<path d="M140 ${112 + i * 1.8}H${X(i)}V74" fill="none" stroke="var(--blue)" stroke-width="2"/>`).join('') + `<path d="M140 160H${X(s.n - 1)}" stroke="#35a45a" stroke-width="6"/>` + [...Array(s.n)].map((_, i) => `<path d="M${X(i)} 160V218" stroke="#35a45a" stroke-width="4"/>`).join('') + '<circle class="pk" r="9" fill="#ffd24a" stroke="var(--draw)" stroke-width="3" cy="160"/>'; }
        $('.pk', el).setAttribute('cx', 140 + ((t * 0.4) % 1) * 470); text(el, { '.m1': `فوق: ${s.n} كابلات. تحت: كابل واحد`, '.m2': 'على الناقل لكل جهاز عنوان، ويرسل أكثر من رقم', '.m3': 'لكن قطع الكابل الواحد قد يسكت الجميع' });
      } else {
        const f = s.r === '1'; $('.bx-c1', el).style.fill = f ? '#e03a2f' : '#8fe0ae'; $('.bx-c2', el).style.fill = f ? '#8fe0ae' : 'var(--sheet)'; el.querySelectorAll('[data-part=c1] text').forEach(n => { n.style.fill = '#0e1a2e'; }); el.querySelectorAll('[data-part=c2] text').forEach(n => { n.style.fill = f ? '#0e1a2e' : ''; });
        text(el, { '.m1': f ? 'تسلم المتحكم الثاني دون أن يتوقف المصنع' : 'المتحكم 1 يعمل، والثاني جاهز', '.m2': 'البرتقالي والأزرق شبكتان: لكل شيء بديل', '.m3': 'لو انطفأت الشاشات بقي التحكم يعمل تحتها' });
      }
    },
  };
}
