// أدوات مشتركة للرسوم: منحنيات ومحاور ورموز صغيرة.
import { $ } from '../ui.js';

export const RAD = Math.PI / 180, TAU = 2 * Math.PI;
export const sin = Math.sin, cos = Math.cos;
/** مسار دالة f(0..1) داخل إطار: y0 خط الصفر وh ارتفاع القيمة 1. */
export const curve = (x, y0, w, h, f, n = 90) => Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${(x + i / n * w).toFixed(1)} ${(y0 - h * f(i / n)).toFixed(1)}`).join('');
/** المساحة بين المنحنى وخط الصفر. */
export const area = (x, y0, w, h, f, n = 90) => curve(x, y0, w, h, f, n) + `L${x + w} ${y0}L${x} ${y0}z`;
export const lamp = (x, y, cls = '', r = 17) => `<g class="lp ${cls}" transform="translate(${x} ${y})"><circle class="glow" r="${2 * r}"/><circle r="${r}"/><path d="M${-r * 0.7} ${-r * 0.7}L${r * 0.7} ${r * 0.7}M${-r * 0.7} ${r * 0.7}L${r * 0.7} ${-r * 0.7}"/></g>`;
export const text = (el, map) => { for (const [s, v] of Object.entries(map)) { const n = $(s, el); if (n.textContent !== v) n.textContent = v; } };
export const put = (el, s, o) => { const n = $(s, el); for (const k in o) n.setAttribute(k, o[k]); return n; };
/** يحرّك نقاط التيار على العناصر ذات الصنف dotflow. */
export const flow = (el, phase, on = true) => { el.style.setProperty('--pc', (-phase % 20).toFixed(1)); el.classList.toggle('on-coil', on); };
