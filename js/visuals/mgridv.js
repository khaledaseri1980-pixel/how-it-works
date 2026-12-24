// شبكة مصغرة: تعمل مع الشبكة الكبيرة، أو جزيرة وحدها، والسيارة تعطي بدل أن تأخذ.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

// شمس، بطارية، سيارة، شبكة، حمل (كيلوواط)
const M = { on: [40, -10, -5, 25, 'متصلة: الشبكة تكمل الناقص', 'الشمس تغذي الحي وتشحن البطارية والسيارة'], isl: [40, 10, 0, 0, 'انقطعت الشبكة: الحي جزيرة', 'فتح القاطع أولًا، ثم حملت البطارية الفرق'], night: [0, 28, 7, 0, 'ليل والشبكة مقطوعة', 'السيارة تعطي، وفُصلت الأحمال غير المهمة'], back: [0, 25, 0, 0, 'عادت الشبكة: طابق ثم أغلق', 'جهد وتردد وزاوية متساوية قبل الوصل'], bad: [0, 0, 0, 0, 'لو بقي القاطع مغلقًا؟', 'المحولات تتوقف خلال ثانيتين حماية للعامل'] };
export default function () {
  const s = { m: 'on' }; let t = 0, k = 0;
  const L = (c, d) => `<path d="${d}" fill="none" stroke="var(--draw)" stroke-width="4"/><path class="${c}" d="${d}" fill="none" stroke="#f57c14" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round"/>`, v = (c, x, y) => `<text class="mid ${c}" x="${x}" y="${y}" text-anchor="middle"></text>`;
  const el = board('شبكة مصغرة في حي', `<rect x="20" y="30" width="442" height="250" rx="20" fill="#2f9b57" fill-opacity=".09" stroke="#2f9b57" stroke-width="3" stroke-dasharray="10 8"/>
    ${L('fg', 'M590 156H508')}${L('fh', 'M462 156H60')}${L('fs', 'M390 100V156')}${L('fb', 'M250 100V156')}${L('fc', 'M330 206V156')}${L('fl', 'M130 156V200')}
    <g data-part="grid"><path d="M590 60L566 250M590 60L614 250M578 156H602M570 214H610M560 96H620M556 122H624" stroke="var(--draw)" stroke-width="5" fill="none"/></g>
    <g data-part="pcc"><circle cx="508" cy="156" r="6" fill="var(--draw)"/><circle cx="462" cy="156" r="6" fill="var(--draw)"/><path class="sw" d="M508 156H462" stroke="#d9483b" stroke-width="8" stroke-linecap="round"/></g>
    <g data-part="sun"><path d="M354 98L368 52H426L412 98z" fill="#2f5fb0" stroke="var(--draw)" stroke-width="4"/><path d="M361 75H419M383 98L397 52" stroke="#fff" stroke-width="2"/></g>
    <g data-part="bat"><rect x="216" y="54" width="68" height="46" rx="6" fill="#dfe6ee" stroke="var(--draw)" stroke-width="4"/><rect class="bl" x="222" y="60" height="34" rx="3" fill="#2f9b57"/></g>
    <g data-part="car"><path d="M292 244V222q2-10 14-10l12-14h28l12 14q14 0 14 12v20z" fill="#2f7de0" stroke="var(--draw)" stroke-width="4"/><circle cx="310" cy="246" r="9" fill="#23272e"/><circle cx="354" cy="246" r="9" fill="#23272e"/></g>
    <g data-part="load">${[66, 136].map((x, i) => `<path d="M${x} 262V222l28-22 28 22v40z" fill="#e9dfcc" stroke="var(--draw)" stroke-width="4"/><rect class="wn${i}" x="${x + 18}" y="230" width="20" height="18" stroke="var(--draw)" stroke-width="3"/>`).join('')}</g>
    <g class="man"><circle cx="538" cy="206" r="11" fill="#e0a878" stroke="var(--draw)" stroke-width="3"/><path d="M526 220h24v42h-24z" fill="#f57c14" stroke="var(--draw)" stroke-width="3"/><path d="M530 196q8-14 16 0z" fill="#f3c14b" stroke="var(--draw)" stroke-width="3"/></g>
    ${v('ts', 390, 46)}${v('tb', 250, 46)}${v('tc', 416, 226)}${v('tl', 234, 238)}${v('tg', 580, 46)}
    <text class="big m1" x="320" y="334" text-anchor="middle"></text><text class="mid m2" x="320" y="382" text-anchor="middle"></text>`);
  const c = choice('الحالة', [['on', 'متصلة'], ['isl', 'جزيرة نهارًا'], ['night', 'جزيرة ليلًا'], ['back', 'عودة الشبكة'], ['bad', 'خطر الرجوع']], s.m, v => { s.m = v; t = 0; });
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); t = 0; },
    frame(dt) {
      t += dt; const [S, Bt, C, G, m1, m2] = M[s.m], bad = s.m === 'bad', live = bad && t % 5 < 2, closed = s.m === 'on' || bad || (s.m === 'back' && t % 6 > 3), ld = S + Bt + C + G;
      const put = (q, w, d) => { const n = $(q, el); n.style.opacity = w ? 1 : 0; n.style.strokeDashoffset = (-t * 40 * d).toFixed(1); };
      put('.fg', G || live, live ? -1 : 1); put('.fh', ld || live, live ? -1 : 1); put('.fs', S || live, 1); put('.fb', Bt || live, Bt < 0 ? -1 : 1); put('.fc', C, C < 0 ? -1 : 1); put('.fl', ld || live, 1);
      k += ((closed ? 0 : -34) - k) * Math.min(1, dt * 7); $('.sw', el).setAttribute('transform', `rotate(${(-k).toFixed(1)} 508 156)`); $('.sw', el).style.stroke = closed ? '#2f9b57' : '#d9483b'; $('.bl', el).setAttribute('width', s.m === 'night' ? 26 : s.m === 'back' ? 16 : 48); $('.man', el).style.opacity = bad ? 1 : 0;
      $('.wn0', el).style.fill = ld || live ? '#ffd24a' : '#3a4048'; $('.wn1', el).style.fill = (ld && !['night', 'back'].includes(s.m)) || live ? '#ffd24a' : '#3a4048';
      const w = x => `${Math.abs(x)} kW`; text(el, { '.ts': S ? w(S) : '', '.tb': Bt ? w(Bt) : '', '.tc': C ? w(C) : '', '.tl': ld ? w(ld) : '', '.tg': G ? w(G) : 'مقطوعة', '.m1': m1, '.m2': m2 });
    },
  };
}
