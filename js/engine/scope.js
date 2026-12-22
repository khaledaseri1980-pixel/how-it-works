// راسم إشارة: يسجّل كمية من الدائرة مع الزمن المحسوب، لا زمن الشاشة.
import { $$, esc, fmt, make } from '../ui.js';

const W = 640, H = 150, N = 400;
/** cfg: {win: ثوانٍ, traces: [{part, q: 'u'|'i', label, unit}]} */
export function scope(cfg, circuit) {
  const el = make(`<div class="scope"><div class="legend">${cfg.traces.map((t, i) => `<span class="tr${i}">${esc(t.label)}</span>`).join('')}<span class="rng" dir="ltr"></span></div>
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="منحنى ${esc(cfg.traces.map(t => t.label).join(' و'))} مع الزمن"><path class="zero"/>${cfg.traces.map((_, i) => `<path class="tr${i}"/>`).join('')}</svg></div>`);
  const paths = $$('svg [class^=tr]', el), zero = el.querySelector('.zero'), rng = el.querySelector('.rng');
  const parts = cfg.traces.map(t => circuit.part(t.part)), every = Math.max(1, Math.round(cfg.win / circuit.dt / N));
  let buf = [], k = 0;
  return {
    el,
    push() { if (k++ % every) return; buf.push(cfg.traces.map((t, i) => parts[i][t.q])); if (buf.length > N) buf.shift(); },
    draw() {
      if (buf.length < 2) return;
      const flat = buf.flat(); let lo = Math.min(0, ...flat), hi = Math.max(0, ...flat); const pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
      const y = v => (H - (v - lo) / (hi - lo) * H).toFixed(1);
      zero.setAttribute('d', `M0 ${y(0)}H${W}`);
      paths.forEach((p, i) => p.setAttribute('d', buf.map((b, x) => `${x ? 'L' : 'M'}${(x / N * W).toFixed(1)} ${y(b[i])}`).join('')));
      rng.textContent = `${fmt(Math.max(...flat), cfg.traces[0].unit)} · ${fmt(cfg.win, 's')}`;
    },
  };
}
