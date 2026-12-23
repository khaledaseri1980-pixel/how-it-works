// أدوات رسم صغيرة تشترك فيها الصور التفاعلية.
import { ar, curve, cos, sin } from './kit.js';

const O = 'var(--or)', B = 'var(--blue)', D = 'var(--draw)', S = 'var(--soft)', K = 'var(--ok)', X = 'var(--bad)', ST = 'var(--steel)', CU = 'var(--copper)', SH = 'var(--sheet)', N = 'none';
const { PI, sqrt, exp, hypot, min, max, abs, round, atan2, log10 } = Math, clamp = (v, a, b) => max(a, min(b, v));
const P = (d, c = D, w = 2.5, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" ${x}/>`, F = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const R = (x, y, w, h, f = SH, c = D, r = 3) => `<rect x="${x}" y="${y}" width="${max(0, w)}" height="${max(0, h)}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
const C = (x, y, r, f = SH, c = D, w = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
const T = (x, y, s, c = 'var(--ink)', a = 'middle', z = 15) => `<text x="${x}" y="${y}" text-anchor="${a}" style="fill:${c};font-size:${z}px">${ar(String(s))}</text>`;
const arrow = (x1, y1, x2, y2, c = O, w = 3.5) => { const a = atan2(y2 - y1, x2 - x1), h = min(11, hypot(x2 - x1, y2 - y1)); return P(`M${x1} ${y1}L${x2} ${y2}M${x2 - h * cos(a - 0.45)} ${y2 - h * sin(a - 0.45)}L${x2} ${y2}L${x2 - h * cos(a + 0.45)} ${y2 - h * sin(a + 0.45)}`, c, w); };
/** نقاط تيار تتحرك على مسار من نقاط. */
const dots = (pts, ph, c = O, gap = 18, r = 3.6) => { let out = '', left = ((ph % gap) + gap) % gap; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = hypot(b[0] - a[0], b[1] - a[1]); let q = left; for (; q < L; q += gap) out += `<circle cx="${(a[0] + (b[0] - a[0]) * q / L).toFixed(1)}" cy="${(a[1] + (b[1] - a[1]) * q / L).toFixed(1)}" r="${r}" fill="${c}"/>`; left = q - L; } return out; };
const poly = pts => 'M' + pts.map(p => p.join(' ')).join('L');
const axes = (x, y, w, h) => P(`M${x} ${y - h}V${y}H${x + w}`, D, 2);
const lampG = (x, y, k, r = 15) => `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="#ffb52e" opacity="${(clamp(k, 0, 1) * 0.85).toFixed(2)}"/>` + C(x, y, r, SH, D, 2.4) + P(`M${x - r * 0.7} ${y - r * 0.7}l${r * 1.4} ${r * 1.4}M${x - r * 0.7} ${y + r * 0.7}l${r * 1.4} ${-r * 1.4}`, D, 2.4);
const man = (x, y, c = D) => C(x, y, 9, SH, c, 2.5) + P(`M${x} ${y + 9}V${y + 42}M${x} ${y + 42}l-10 26M${x} ${y + 42}l10 26M${x} ${y + 20}h13`, c, 2.8);
const plot = (f, x0, x1, X0, Y0, W, H, c = O, w = 3) => P(curve(X0, Y0, W, H, u => clamp(f(x0 + (x1 - x0) * u), -1.1, 1.1), 110), c, w);
const V = (label, a, b, st, v, u = '') => [label, a, b, st, v, u], opt = (label, v, ...o) => ({ label, v, o });
const num = (x, d = 3) => String(+(+x).toPrecision(d));


export { O, B, D, S, K, X, ST, CU, SH, N, PI, sqrt, exp, hypot, min, max, abs, round, atan2, log10, clamp, P, F, R, C, T, arrow, dots, poly, axes, lampG, man, plot, V, opt, num };
