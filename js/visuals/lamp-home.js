// دائرة لمبة البيت: سبعة أجزاء مرقمة تُقرأ بالترتيب، بالصورة أو بالمخطط، ومعها خطأ وضع المفتاح في التعادل.
import { $, $$, choice, esc, make } from '../ui.js';
import { SYMBOLS } from '../engine/symbols.js';

const STATE = { on: 'الدائرة كاملة: من الطور إلى القاطع فالمفتاح فاللمبة، ثم تعود من التعادل.', off: 'انقطع الطريق عند المفتاح. السلك بعده بلا كهرباء، فاللمبة آمنة أكثر.', bad: 'خطأ! المفتاح في سلك التعادل: اللمبة مطفأة، لكن 230V ما زالت واصلة إليها. لذلك يوضع المفتاح في الطور دائمًا.' };
const PARTS = [
  ['l', 'الطور (L)', 'من هنا تبدأ القراءة. سلك بني يحمل 230V، وتأتي منه الكهرباء.'],
  ['q', 'القاطع', 'أول ما يمر به الطور في لوحة البيت. يفصل وحده عند القصر أو الحمل الزائد.'],
  ['s', 'المفتاح', 'يقطع سلك الطور أو يصله. لا يمر به سلك التعادل.', { bad: STATE.bad }],
  ['w', 'السلك من المفتاح إلى اللمبة', 'فيه كهرباء فقط حين يكون المفتاح شغّالًا.'],
  ['h', 'اللمبة', 'الحِمل. تأخذ الطاقة وتحولها إلى ضوء.'],
  ['n', 'التعادل، ويسمى النيوترال (N)', 'سلك أزرق تعود منه الكهرباء، فتكتمل الدائرة. من دونه لا تضيء اللمبة.'],
  ['e', 'الأرضي (E)', 'سلك أخضر وأصفر. لا تمر فيه كهرباء عادة. يوصل بجسم اللمبة المعدني ليحميك عند العطل.'],
];
const AT = { l: [28, 36], q: [70, 25], s: [186, 88], w: [262, 36], h: [346, 92], n: [130, 202], e: [130, 246] };
export const sym = (t, x, y, r, on) => `<g class="zsym" transform="translate(${x} ${y}) rotate(${r})">${SYMBOLS[t].draw({}, on, 0).replace(/<circle class="glow"[^>]*>/, '')}</g>`;
const lever = (x, y, on) => `<path class="zlev" d="M${x - 26} ${y}L${on ? `${x + 26} ${y}` : `${x + 18} ${y - 28}`}"/><circle class="zdot" cx="${x - 26}" cy="${y}" r="5"/><circle class="zdot" cx="${x + 26}" cy="${y}" r="5"/>`;

/** m: on شغّال، off مطفأ، bad مطفأ والمفتاح موضوع خطأً في سلك التعادل. */
export function lampHome(m, draw, sel) {
  const on = m === 'on', bad = m === 'bad', sx = bad ? 210 : 186, sy = bad ? 180 : 58, g = draw ? 16 : 26;
  const p = (k, d, live) => `<g data-p="${k}"${sel === k ? ' class="sel"' : ''}>${live ? `<path class="hlive" d="${d}"/>` : ''}<path class="hw h${k}" d="${d}"/>${k === 'e' ? `<path class="hw hy" d="${d}"/>` : ''}<path class="hit" d="${d}"/></g>`;
  const part = (k, x, y, body) => `<g data-p="${k}"${sel === k ? ' class="sel"' : ''}><circle class="hsel" cx="${x}" cy="${y}" r="33"/>${body}</g>`;
  const L = draw ? 54 : 48;
  return `<svg class="zero lh${on ? ' on' : ''}" viewBox="0 0 380 268" role="group" aria-label="دائرة لمبة البيت" style="--t:.9s;--k:${on ? 1 : 0}">
    ${draw ? '' : '<rect class="zbox" x="8" y="10" width="92" height="248" rx="8"/><text class="lab" x="54" y="140">اللوحة</text>'}
    ${p('l', `M14 58H${L}`, true)}${p('e', 'M54 224H362V120H330', false)}
    ${bad ? p('w', 'M86 58H310V92', true) : p('l', `M86 58H${sx - g}`, true) + p('w', `M${sx + g} 58H310V92`, on)}
    ${bad ? p('n', `M${sx + g} 180H310V148`, true) + p('n', `M14 180H${sx - g}`, false) : p('n', 'M14 180H310V148', false)}
    ${on ? '<path class="zflow" d="M14 58H310V180H14"/>' : ''}
    ${part('q', 70, 58, draw ? sym('breaker', 70, 58, 0, true) : '<rect class="hq" x="48" y="38" width="44" height="40" rx="4"/><rect class="ztop" x="63" y="43" width="14" height="17" rx="2"/><path class="zlev" d="M56 70h28"/>')}
    ${part('s', sx, sy, draw ? sym('switch', sx, sy, 0, on) : lever(sx, sy, on))}
    ${part('h', 310, 120, draw ? '<path class="hw hn" d="M310 134V150"/><path class="hw hw2" d="M310 90V106"/>' + sym('lamp', 310, 120, 90) : `<path class="zcap" d="M296 90h28v16h-28z"/><circle class="zglow" cx="310" cy="124" r="42"/><circle class="zbulb" cx="310" cy="124" r="24"/><path class="zfil" d="M301 106v20l4 8l5 -8l5 8l4 -8v-20"/>`)}
    <text class="lab" x="10" y="80" style="text-anchor:start">L</text><text class="lab" x="10" y="172" style="text-anchor:start">N</text><text class="lab" x="${draw ? 44 : 40}" y="229">E</text>
    ${PARTS.map(([k], i) => { const [x, y] = k === 's' && bad ? [262, 158] : AT[k]; return `<g class="hnum${sel === k ? ' sel' : ''}" data-p="${k}"><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 5}">${i + 1}</text></g>`; }).join('')}</svg>`;
}

/** لوحة قراءة: رسم مرقّم، وقائمة أجزاء، وحالات، وتبديل بين الصورة والمخطط. */
export function reader({ parts, draw: paintSvg, states, label, start, after }) {
  let m = start, draw = '', sel = parts[0][0], timer;
  const el = make('<div class="zfig"><div class="sheet"></div><p class="zsay" role="status"></p></div>'), sheet = $('.sheet', el), say = $('.zsay', el);
  const list = make(`<div class="syms">${parts.map(([k, n], i) => `<button type="button" data-p="${k}"><b>${i + 1}</b><span>${esc(n)}</span></button>`).join('')}</div>`);
  const paint = text => { el.onState?.(); sheet.innerHTML = paintSvg(m, !!draw, sel); $$('button', list).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === sel)); say.innerHTML = text; };
  const pick = k => { const i = parts.findIndex(x => x[0] === k); sel = k; paint(`<b>${i + 1}. ${esc(parts[i][1])}:</b> ${parts[i][3]?.[m] || parts[i][2]}`); };
  for (const box of [sheet, list]) box.addEventListener('click', e => { const t = e.target.closest('[data-p]'); if (t) pick(t.dataset.p); });
  const go = v => { clearTimeout(timer); m = v; sel = ''; if (after?.[v]) timer = setTimeout(() => { if (!el.isConnected) return; m = after[v][0]; sel = ''; paint(after[v][1]); }, 2200); paint(states.find(x => x[0] === v)[2]); };
  const pickState = choice(label, states.map(([k, n]) => [k, n]), m, go);
  el.state = () => ({ m, sel });
  el.apply = st => { if (st.m && st.m !== m && after?.[st.m]?.[0] !== m) { pickState.set(st.m); go(st.m); } if (st.sel && st.sel !== sel) pick(st.sel); };
  el.append(make('<p class="zlab">اضغط الأرقام بالترتيب لتقرأ الدائرة</p>'), list,
    make(`<p class="zlab">${label}</p>`), pickState,
    make('<p class="zlab">اعرض</p>'), choice('اعرض', [['', 'الصورة'], ['1', 'المخطط']], draw, v => { draw = v; sel ? pick(sel) : paint(say.innerHTML); }));
  pick(sel); return el;
}
export const lampHomeFigure = () => reader({ parts: PARTS, draw: lampHome, label: 'المفتاح', start: 'on', states: [['on', 'شغّل', STATE.on], ['off', 'أطفئ', STATE.off], ['bad', 'مكان خاطئ', STATE.bad]] });
