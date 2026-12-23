// رحلة لوحة من المخطط إلى المصنع في ست خطوات. وعرض المسار يغير حرارته.
import { $, choice, slider } from '../ui.js';
import { board, lamp, put, text } from './kit.js';

const ST = [['المخطط', 'رموز وتوصيلات بلا أماكن'], ['البصمات', 'لكل رمز شكل نحاسي يناسب قطعته الحقيقية'], ['التوزيع', 'المتصل قرب المتصل، والموصلات على الحافة'], ['المسارات', 'نحاس يصل النقاط، والعريض للتيار الكبير'], ['مستوى الأرضي', 'بقية اللوحة نحاس موصول بالأرضي'], ['الفحص والملفات', 'فحص القواعد DRC ثم ملفات Gerber']];
export default function () {
  const s = { n: 1, w: 0.5, i: 1 }; let t = 0;
  const pad = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#d8a53a" stroke="var(--draw)" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3.5" fill="#10233f"/>`;
  const el = board('لوحة إلكترونية تُصمم خطوة خطوة', `
    <g data-part="sch" class="g1"><path class="wire" d="M150 90V70H270M340 70H470V110M470 170V230H150V130"/><path d="M130 100H170M138 120H162" stroke="var(--draw)" stroke-width="5"/><path d="M270 58H340V82H270z" stroke="var(--draw)" stroke-width="4"/><path d="M448 118H492L470 158zM446 160H494" stroke="var(--draw)" stroke-width="4"/><path d="M500 128l16 -14M506 144l16 -14" stroke="var(--or)" stroke-width="4"/><text class="mid" x="100" y="118" text-anchor="middle">5V</text><text class="mid" x="305" y="46" text-anchor="middle">R1</text><text class="mid" x="430" y="146" text-anchor="middle">D1</text></g>
    <g class="g2"><rect class="bd" x="90" y="30" width="460" height="236" rx="10" stroke="var(--draw)" stroke-width="4"/><path class="gnd" data-part="gnd" d="M100 40H540V256H100z" fill="#c88a2a" opacity=".5"/>
      <g data-part="track"><path class="hot" stroke-linejoin="round"/><path class="tk" stroke="#d8a53a" stroke-linejoin="round"/></g>
      <g data-part="foot" class="ft"><g class="p1">${pad(0, -20)}${pad(0, 20)}<rect class="cs" x="-30" y="-36" width="60" height="72" rx="4" stroke="#fff" stroke-width="2.5"/></g><g class="p2">${pad(-46, 0)}${pad(46, 0)}<rect class="cs" x="-30" y="-13" width="60" height="26" rx="5" stroke="#fff" stroke-width="2.5"/></g><g class="p3">${pad(0, -18)}${pad(0, 18)}<circle class="cs" r="32" stroke="#fff" stroke-width="2.5"/></g></g></g>
    <g data-part="drc" class="g6"><path d="M560 210l14 16l26 -34" stroke="var(--ok,#1f9d61)" stroke-width="8"/></g>
    <text class="big m1" x="320" y="316" text-anchor="middle"></text><text class="mid m2" x="320" y="354" text-anchor="middle"></text><text class="mid m3" x="320" y="398" text-anchor="middle"></text>`);
  const cn = choice('الخطوة', ST.map((x, i) => [i + 1, `${i + 1}. ${x[0]}`]), s.n, v => { s.n = +v; }), cw = slider('عرض المسار', 'mm', 0.2, 4, 0.1, s.w, v => { s.w = +v; }), ci = slider('التيار', 'A', 0.1, 5, 0.1, s.i, v => { s.i = +v; });
  const cur = [[180, 90], [420, 90], [320, 210]], to = [[150, 148], [305, 90], [470, 148]], old = cur.map(a => [...a]);
  return {
    el, controls: [cn, cw, ci],
    set(o) { Object.assign(s, o); cn.set(s.n); cw.set(s.w); ci.set(s.i); },
    frame(dt) {
      t += dt; const n = s.n; $('.g1', el).style.opacity = n === 1 ? 1 : 0; $('.g2', el).style.opacity = n > 1 ? 1 : 0; $('.gnd', el).style.display = n >= 5 ? '' : 'none'; $('.g6', el).style.opacity = n === 6 ? 1 : 0; $('.bd', el).style.fill = '#1c6b45';
      cur.forEach((c, i) => { const g = n >= 3 ? to[i] : old[i]; c[0] += (g[0] - c[0]) * Math.min(1, dt * 4); c[1] += (g[1] - c[1]) * Math.min(1, dt * 4); put(el, '.p' + (i + 1), { transform: `translate(${c[0].toFixed(1)} ${c[1].toFixed(1)})` }); });
      // IPC-2221 لطبقة خارجية: I = 0.048·ΔT^0.44·A^0.725 (المساحة بالميل المربع، ونحاس 1 أونصة)
      const area = s.w / 0.0254 * 1.378, dT = (s.i / (0.048 * area ** 0.725)) ** (1 / 0.44), d = 'M150 128V90H259M351 90H470V130' + (n >= 5 ? '' : 'M470 166V226H150V168'), W = 3 + s.w * 5;
      put(el, '.tk', { d: n >= 4 ? d : 'M0 0', 'stroke-width': W.toFixed(1) }); put(el, '.hot', { d: n >= 4 ? d : 'M0 0', 'stroke-width': (W + 12).toFixed(1), stroke: 'var(--bad)' }); $('.hot', el).style.opacity = Math.min(0.9, dT / 80);
      text(el, { '.m1': `${n}. ${ST[n - 1][0]}`, '.m2': ST[n - 1][1], '.m3': n >= 4 ? `${s.i} A في ${s.w} mm: يسخن نحو ${dT > 300 ? '+300' : dT.toFixed(0)}°` : '' }); $('.m3', el).style.fill = dT > 30 ? 'var(--bad)' : '';
    },
  };
}
