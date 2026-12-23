// حمام فيه مناطق حول الماء. حرك الجهاز وشاهد هل يجوز هنا.
import { $, choice, slider } from '../ui.js';
import { board, lamp, put, text } from './kit.js';

// لكل جهاز: أقل بعد مسموح عن حافة الحوض (سم) وسببه
const D = { sock: ['مقبس', 60, 'خارج المناطق، ومعه حماية 30 mA'], light: ['مصباح IPX4', 0, 'يتحمل الرذاذ ومعه حماية 30 mA'], spot: ['إنارة 12 فولت', -1, 'جهد آمن جدًا، ومحولها خارج المناطق'], dry: ['مجفف شعر', 60, 'بعيدًا عن كل ماء، ثم افصله']};
export default function () {
  const s = { k: 'sock', x: 150 }; let t = 0;
  const X = c => 214 + c * 1.9;
  const el = board('حمام ومناطقه الكهربائية حول حوض الاستحمام', `
    <g data-part="z1"><rect x="34" y="40" width="180" height="250" fill="var(--bad)" opacity=".16"/><text class="mid" x="124" y="70" text-anchor="middle">المنطقة 1</text></g>
    <g data-part="z2"><rect x="214" y="40" width="114" height="250" fill="var(--or)" opacity=".2"/><text class="mid" x="271" y="70" text-anchor="middle">المنطقة 2</text><path d="M214 304H328M214 296V312M328 296V312" stroke="var(--draw)" stroke-width="2.5"/><text x="271" y="326" text-anchor="middle">60 سم</text></g>
    <g data-part="out"><rect x="328" y="40" width="278" height="250" fill="var(--ok,#1f9d61)" opacity=".12"/><text class="mid" x="530" y="70" text-anchor="middle">خارج المناطق</text></g>
    <path d="M34 290H606V40H34z" stroke="var(--draw)" stroke-width="4"/>
    <g data-part="z0"><path d="M44 214H206V262a18 18 0 0 1 -18 18H62a18 18 0 0 1 -18 -18z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><path class="wt" fill="var(--blue)" opacity=".6"/><text class="mid" x="124" y="262" text-anchor="middle">0</text><path d="M58 214V110h26v10" stroke="var(--steel)" stroke-width="7"/><path class="dr" stroke="var(--blue)" stroke-width="3" stroke-dasharray="6 9"/></g>
    <g data-part="rcd"><rect x="532" y="220" width="66" height="60" rx="5" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/><rect x="556" y="230" width="18" height="24" rx="3" fill="var(--draw)"/><text x="565" y="273" text-anchor="middle">30mA</text></g>
    <g data-part="dev" class="dv"><rect class="bx" x="-24" y="-24" width="48" height="48" rx="8" stroke="var(--draw)" stroke-width="3"/><g class="k-sock"><circle cx="-8" cy="0" r="4" fill="var(--draw)"/><circle cx="8" cy="0" r="4" fill="var(--draw)"/></g><g class="k-light k-spot"><circle r="13" stroke="var(--draw)" stroke-width="3" fill="#ffd76a"/><path d="M-9 -9L9 9M9 -9L-9 9" stroke="#10233f" stroke-width="2.5"/></g><g class="k-dry"><path d="M-16 -10h20a10 10 0 0 1 0 20h-20zM-8 10l3 12h8l-2 -12" stroke="var(--draw)" stroke-width="3"/></g></g>
    <text class="big m1" x="320" y="370" text-anchor="middle"></text><text class="mid m2" x="320" y="410" text-anchor="middle"></text>`);
  const ck = choice('الجهاز', Object.entries(D).map(([a, b]) => [a, b[0]]), s.k, v => { s.k = v; }), cx = slider('بعده عن الحوض', 'سم', -90, 180, 5, s.x, v => { s.x = +v; });
  return {
    el, controls: [ck, cx],
    set(o) { Object.assign(s, o); ck.set(s.k); cx.set(s.x); },
    frame(dt) {
      t += dt; const d = D[s.k], ok = s.k === 'spot' || (s.k === 'light' ? s.x >= 0 : s.x > d[1]), z = s.x < 0 ? 'فوق الحوض: المنطقة 1' : s.x <= 60 ? 'المنطقة 2' : 'خارج المناطق';
      put(el, '.dv', { transform: `translate(${X(s.x).toFixed(0)} 150)` }); $('.dv .bx', el).style.fill = `color-mix(in srgb,${ok ? 'var(--ok,#1f9d61)' : 'var(--bad)'} 45%,var(--sheet))`;
      for (const k of ['sock', 'light', 'spot', 'dry']) el.querySelectorAll('.k-' + k).forEach(g => { if (k !== 'light' || true) g.style.display = g.classList.contains('k-' + s.k) ? '' : 'none'; });
      const w = 3 * Math.sin(t * 2); put(el, '.wt', { d: `M48 ${232 + w}Q86 ${226 - w} 124 ${232 + w}T202 ${232 - w}V262a14 14 0 0 1 -14 14H62a14 14 0 0 1 -14 -14z` }); put(el, '.dr', { d: 'M76 124L70 226M84 124V226M92 124L98 226', 'stroke-dashoffset': (-t * 60 % 15).toFixed(1) });
      text(el, { '.m1': (ok ? 'يجوز هنا' : 'لا يجوز هنا'), '.m2': ok ? d[2] : `${z}. ${s.k === 'light' ? 'هنا 12 فولت أو جهاز مخصص' : 'أبعده أكثر من 60 سم'}` }); $('.m1', el).style.fill = ok ? '' : 'var(--bad)';
    },
  };
}
