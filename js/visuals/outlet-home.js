// دائرة مقبس البيت: ثلاثة أسلاك من اللوحة إلى المقبس، ثم القابس والجهاز. ومعها عطل يلامس فيه الطور جسم الجهاز.
import { reader, sym } from './lamp-home.js';

const STATE = {
  on: 'الدائرة كاملة: من الطور إلى الجهاز، ثم تعود من النيوترال. الأرضي لا يمر فيه شيء.',
  off: 'القابس مفصول: الطور واصل إلى فتحة المقبس وفيه 230V، لكن لا تيار لأن الطريق لم يكتمل.',
  fault: 'عطل! سلك الطور لمس جسم الجهاز المعدني، فاندفع التيار في الأرضي بدل أن يعود من النيوترال.',
  trip: 'فصلت الحماية في لحظة، فلم يبق على جسم الجهاز جهد. لا تُعد التشغيل قبل إصلاح الجهاز.',
};
const PARTS = [
  ['l', 'الطور (L)', 'من هنا تبدأ القراءة. سلك بني يحمل 230V.'],
  ['r', 'قاطع التسرب', 'يمر فيه الطور والنيوترال معًا. يقارن الخارج بالراجع، فإن نقص الراجع فصل. للمقابس يُختار 30 mA.', { trip: 'خرج من الطور تيار لم يعد كله من النيوترال، ففصل.' }],
  ['q', 'القاطع', 'يفصل وحده عند القصر أو الحمل الزائد، فيحمي السلك في الجدار.'],
  ['s', 'المقبس', 'مكان الاتصال. تصله ثلاثة أسلاك من اللوحة مباشرة، ولكل سلك فتحته.'],
  ['p', 'القابس', 'هو الذي يصل الجهاز بالدائرة. وصله يكمل الطريق، ونزعه يقطعه.'],
  ['h', 'الجهاز', 'الحِمل. غلاية مثلًا: تأخذ الطاقة وتحولها إلى حرارة.'],
  ['n', 'النيوترال (N)، ويسمى التعادل', 'سلك أزرق تعود منه الكهرباء إلى اللوحة، فتكتمل الدائرة.'],
  ['e', 'الأرضي (E)', 'سلك أخضر وأصفر يصل إلى جسم الجهاز المعدني. لا يعمل إلا عند العطل.', { fault: 'الآن يعمل: يعطي التيار طريقًا سهلًا حتى تفصل الحماية.' }],
];
const Y = { l: 66, n: 134, e: 206 };
export function outletHome(m, draw, sel) {
  const off = m === 'off', trip = m === 'trip', run = m === 'on', bad = m === 'fault', gx = off ? 22 : 0, cls = k => sel === k ? ' class="sel"' : '';
  const p = (k, d, live) => `<g data-p="${k}"${cls(k)}>${live ? `<path class="hlive" d="${d}"/>` : ''}<path class="hw h${k}" d="${d}"/>${k === 'e' ? `<path class="hw hy" d="${d}"/>` : ''}<path class="hit" d="${d}"/></g>`;
  const part = (k, body) => `<g data-p="${k}"${cls(k)}>${body}</g>`, sq = (x, y, w, h) => `<rect class="hbox" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`;
  const x2 = 222 + gx, H = 290, lamps = (x, r) => `<path class="zlev" d="M${x - 9} ${Y.l}l${trip ? '15 -14' : '18 0'}M${x - 9} ${Y.n}l${trip ? '15 -14' : '18 0'}"/><path class="zcut" d="M${x} ${Y.l + 8}V${Y.n - 8}"/>`;
  return `<svg class="zero lh oh${run ? ' on' : ''}${bad ? ' shorted' : ''}" viewBox="0 0 380 268" role="group" aria-label="دائرة مقبس البيت" style="--t:${bad ? 0.3 : 0.9}s;--k:0">
    ${draw ? '' : '<rect class="zbox" x="8" y="10" width="140" height="248" rx="8"/><text class="lab" x="78" y="250">اللوحة</text>'}
    ${p('l', `M14 ${Y.l}H46`, true)}${p('l', `M66 ${Y.l}H184`, !trip)}${p('l', `M${x2} ${Y.l}H${H + 32}V${Y.l + 14}`, !off && !trip)}
    ${p('n', `M14 ${Y.n}H46`)}${p('n', `M66 ${Y.n}H184`)}${p('n', `M${x2} ${Y.n}H${H + 32}V${Y.n - 14}`)}
    ${p('e', `M36 ${Y.e}H184`)}${p('e', `M${x2} ${Y.e}H${H + 32}V170`)}
    ${part('h', (draw ? '<rect class="hdash" x="290" y="46" width="74" height="124" rx="4"/><rect class="hsym" x="313" y="80" width="18" height="40"/>' : `<rect class="hbody${bad ? ' hot' : ''}" x="290" y="46" width="74" height="124" rx="10"/><path class="zcoil" d="M322 80v4h-10v8h20v8h-20v8h20v8h-10v4"/><text class="lab" x="327" y="160">غلاية</text>`) + (bad || trip ? `<path class="hbolt" d="M322 ${Y.l}L344 47"/>` : '') + (sel === 'h' ? sq(286, 42, 82, 132) : ''))}
    ${run ? `<path class="zflow" d="M14 ${Y.l}H322V${Y.n}H14"/>` : ''}${bad ? `<path class="zflow" d="M14 ${Y.l}H322L344 47L364 60V166L322 170V${Y.e}H36"/>` : ''}
    ${part('r', (draw ? `<rect class="hdash" x="38" y="46" width="36" height="108"/>` : '<rect class="hq" x="36" y="42" width="40" height="116" rx="4"/>') + lamps(56) + (sel === 'r' ? sq(32, 38, 48, 124) : ''))}
    ${part('q', (draw ? sym('breaker', 112, Y.l, 0, true).replace('<g', '<g') : `<rect class="hq" x="94" y="42" width="34" height="46" rx="4"/><rect class="ztop" x="105" y="46" width="12" height="14" rx="2"/><path class="zlev" d="M101 ${Y.l + 6}h20"/>`) + (sel === 'q' ? sq(90, 38, 42, 54) : ''))}
    ${part('s', (draw ? [Y.l, Y.n, Y.e].map(y => `<path class="hsym" d="M200 ${y - 11}a11 11 0 0 0 0 22"/>`).join('') : `<rect class="zbox" x="178" y="42" width="26" height="188" rx="5"/>` + [Y.l, Y.n, Y.e].map(y => `<path class="zhole" d="M190 ${y - 5}h14v10h-14z"/>`).join('')) + (sel === 's' ? sq(174, 38, 34, 196) : ''))}
    ${part('p', (draw ? [Y.l, Y.n, Y.e].map(y => `<path class="hpin" d="M${(off ? 214 : 196)} ${y}h${off ? 30 : 26}"/>`).join('') : [Y.l, Y.n, Y.e].map(y => `<path class="hpin" d="M${192 + gx} ${y}h22"/>`).join('') + `<rect class="hplug" x="${210 + gx}" y="48" width="22" height="176" rx="6"/>`) + (sel === 'p' ? sq(206 + gx, 44, 30, 184) : ''))}
    <text class="lab" x="10" y="${Y.l + 22}" style="text-anchor:start">L</text><text class="lab" x="10" y="${Y.n + 22}" style="text-anchor:start">N</text><text class="lab" x="24" y="${Y.e + 5}">E</text>
    ${PARTS.map(([k], i) => { const [x, y] = { l: [22, 44], r: [56, 28], q: [111, 28], s: [188, 28], p: [221 + gx, 28], h: [327, 30], n: [126, 156], e: [126, 228] }[k]; return `<g class="hnum${sel === k ? ' sel' : ''}" data-p="${k}"><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 5}">${i + 1}</text></g>`; }).join('')}</svg>`;
}
export const outletFigure = () => reader({ parts: PARTS, draw: outletHome, label: 'الحالة', start: 'on', states: [['on', 'الجهاز يعمل', STATE.on], ['off', 'القابس مفصول', STATE.off], ['fault', 'عطل في الجهاز', STATE.fault]], after: { fault: ['trip', STATE.trip] } });
