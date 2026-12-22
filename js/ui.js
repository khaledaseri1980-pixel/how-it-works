// أدوات واجهة صغيرة مشتركة.
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function make(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

/** رقم هندسي ببادئة SI: ‏0.012 → 12 mA */
export function fmt(x, unit = '') {
  if (!isFinite(x)) return '—';
  const a = Math.abs(x);
  if (a < 1e-9) return `0 ${unit}`;
  const [k, p] = a >= 1e6 ? [1e6, 'M'] : a >= 1e3 ? [1e3, 'k'] : a >= 0.9995 ? [1, ''] : a >= 0.9995e-3 ? [1e-3, 'm'] : a >= 0.9995e-6 ? [1e-6, 'µ'] : [1e-9, 'n'];
  if (!unit && a < 1e3) return String(+x.toPrecision(3));
  const n = x / k;
  return `${+n.toFixed(Math.abs(n) >= 100 ? 0 : Math.abs(n) >= 10 ? 1 : 2)} ${p}${unit}`;
}

/** معادلات مختصرة: {a|b} كسر، _x أو _{xy} سفلي، ^x أو ^{xy} علوي. */
export function eq(src) {
  let s = esc(src).replace(/&#(\d+);/g, (_, n) => `&#${n};`);
  s = s.replace(/_\{([^}]*)\}|_(\w)/g, (_, a, b) => `<sub>${a ?? b}</sub>`).replace(/\^\{([^}]*)\}|\^(\w)/g, (_, a, b) => `<sup>${a ?? b}</sup>`);
  s = s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
  return `<span class="eq" dir="ltr">${s}</span>`;
}

/** نص عربي قد يحوي حسابًا: يعزل العبارة الرياضية باتجاه LTR حتى لا تنعكس، ويرسم n_s بحرف سفلي. */
const MATH = /([(√]?[\w√Ωρηφα][^\u0600-\u06FF]*[=÷×−+/≈→][^\u0600-\u06FF]*[\w%Ω)²³⁰¹⁴-⁹])/;
export const rich = s => String(s).split(MATH).map((x, i) => {
  const h = esc(x).replace(/([A-Za-z])_([A-Za-z])/g, '$1<sub>$2</sub>');
  return i % 2 ? `<bdi dir="ltr">${h}</bdi>` : h;
}).join('');

let uid = 0;
export function slider({ label, min, max, step, value, unit = '', format }, onInput) {
  const id = 'sl' + ++uid, show = format || (v => fmt(v, unit));
  const el = make(`<div class="slider"><label for="${id}">${esc(label)}</label><output for="${id}" dir="ltr">${show(value)}</output>
    <input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></div>`);
  const input = $('input', el), out = $('output', el);
  const paint = () => { out.textContent = show(+input.value); input.style.setProperty('--f', (input.value - min) / (max - min) * 100 + '%'); };
  input.addEventListener('input', () => { paint(); onInput(+input.value); });
  el.set = v => { input.value = v; paint(); };
  paint();
  return el;
}

/** زر اختيار بين حالتين أو أكثر. */
export function choice(label, options, value, onPick) {
  const el = make(`<div class="choice" role="group" aria-label="${esc(label)}">${options.map(([v, t]) =>
    `<button type="button" data-v="${v}">${esc(t)}</button>`).join('')}</div>`);
  el.set = v => $$('button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { el.set(b.dataset.v); onPick(b.dataset.v); } });
  el.set(value);
  return el;
}

/** حلقة رسم تعمل فقط ما دام العنصر ظاهرًا وموجودًا، وتتوقف وحدها عند مغادرة الصفحة. */
export function loop(el, frame) {
  let last = 0, seen = false, raf = 0, attached = false;
  const ctl = { paused: false, stop: () => { io.disconnect(); cancelAnimationFrame(raf); } };
  const tick = now => {
    if (el.isConnected) attached = true; else if (attached) return ctl.stop();
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!ctl.paused) frame(dt);
    raf = seen ? requestAnimationFrame(tick) : 0;
  };
  const io = new IntersectionObserver(es => {
    seen = es[es.length - 1].isIntersecting;
    if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    else if (!seen && !el.isConnected && attached) ctl.stop();
  });
  io.observe(el);
  return ctl;
}

const I = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
  heart: '<path d="M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.500 10.500z"/>',
  go: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  play: '<path d="M8 5l11 7-11 7z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  reset: '<path d="M5 12a7 7 0 1 0 2.200-5M7 3v4.500h4.500"/>',
  warn: '<path d="M12 3.500L22 20.500H2zM12 10v5M12 17.500v.5"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  basics: '<path d="M3 12h4l2-7 4 14 3-10 1.500 3H21"/>',
  components: '<path d="M2 12h5M17 12h5M7 8h10v8H7z"/>',
  circuits: '<path d="M4 9V5h16v14H4v-4M1.500 9h5M3 15h2M17.500 9.500h5v5h-5z"/>',
  devices: '<circle cx="11" cy="12" r="7"/><circle cx="11" cy="12" r="2.500"/><path d="M18 12h4M6 19l-1.500 2.500M16 19l1.500 2.500"/>',
  control: '<path d="M2 16h5l9-7M17 16h5M11.500 12V5M8.500 5h6"/>',
  measure: '<path d="M3 18a9 9 0 0 1 18 0zM12 18l4-7M6 14l1.500 1M12 9v2"/>',
};
export const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;
