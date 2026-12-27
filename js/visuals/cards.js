// بطاقات مرقمة تُبرز واحدة كل مرة. تستعملها مواضيع الخطوات.
import { choice } from '../ui.js';
import { board, text } from './kit.js';

export function cards(label, S) {
  let k = S[0][0];
  const el = board(label, S.map(([id, t], i) => { const x = 532 - i * 123;
    return `<g data-part="${id}"><rect class="c" x="${x}" y="90" width="112" height="150" rx="12" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><text class="big" x="${x + 56}" y="150" text-anchor="middle">${i + 1}</text><text class="mid" x="${x + 56}" y="212" text-anchor="middle">${t}</text></g>`; }).join('') + '<text class="mid m" x="320" y="320" text-anchor="middle"></text>');
  const show = v => { k = v; S.forEach(([id]) => { el.querySelector(`[data-part="${id}"] .c`).style.fill = id === k ? 'color-mix(in srgb,var(--or) 40%,var(--sheet))' : 'var(--sheet)'; }); text(el, { '.m': S.find(q => q[0] === k)[2] }); };
  const c = choice('الجزء', S.map(([a, t]) => [a, t]), k, show); show(k);
  return { el, controls: [c], set(o) { if (o.k) { c.set(o.k); show(o.k); } }, frame() {} };
}
