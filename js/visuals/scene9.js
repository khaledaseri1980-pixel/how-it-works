// رسم توضيحي فيه أجزاء، يُبرز جزء واحد كل مرة وتحته جملة عنه.
import { choice } from '../ui.js';
import { board, text } from './kit.js';

// ما يمرره المستدعي يغلب الافتراضي: المتصفح يأخذ أول تكرار للخاصية.
const D = { stroke: 'var(--draw)', 'stroke-width': '4', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
export const L = (d, x = '') => `<path d="${d}" ${x} ${Object.entries(D).filter(([k]) => !x.includes(k + '=')).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`;
export const R = (x, y, w, h, f = 'var(--sheet)', r = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="var(--draw)" stroke-width="3"/>`;
export const C = (x, y, r, f = 'var(--sheet)') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="var(--draw)" stroke-width="3"/>`;
export const T = (x, y, s, c = 'mid') => `<text class="${c}" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
/** S: ‏[مفتاح، عنوان، جملة]، art: رسم كل مفتاح، base: ما يبقى ظاهرًا دائمًا. */
export function scene(label, S, art, base = '') {
  let k = S[0][0];
  const el = board(label, base + Object.keys(art).map(id => `<g data-part="${id}">${art[id]}</g>`).join('') + '<text class="mid m" x="320" y="418" text-anchor="middle"></text>');
  const show = v => { k = v; S.forEach(([id]) => { el.querySelector(`[data-part="${id}"]`).style.opacity = id === k ? '1' : '.3'; }); text(el, { '.m': S.find(q => q[0] === k)[2] }); };
  const c = choice('الجزء', S.map(([a, t]) => [a, t]), k, show); show(k);
  return { el, controls: [c], set(o) { if (o.k) { c.set(o.k); show(o.k); } }, frame() {} };
}
