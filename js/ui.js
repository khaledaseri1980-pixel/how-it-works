// أدوات واجهة صغيرة مشتركة.
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** هل الحركة مطفأة؟ إعداد الموقع يسبق إعداد الجهاز. */
export const reduced = () => { const m = document.documentElement.dataset.motion; return m ? m === 'off' : matchMedia('(prefers-reduced-motion: reduce)').matches; };

export function make(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

/** رقم هندسي ببادئة SI: ‏0.012 → 12 mA */
export function fmt(x, unit = '') {
  if (!isFinite(x)) return '—';
  const a = Math.abs(x);
  if (a >= 1e-12 && a < 0.9995e-9 && 'FCJ'.includes(unit || ' ')) return `${+(x * 1e12).toPrecision(3)} p${unit}`;   // السعة والشحنة وحدهما تحتاجان البيكو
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
/** قيمة ووحدتها: تبقى ‎250 mA‎ بترتيبها داخل النص العربي. */
const UNIT = /[−-]?\d[\d.,]*(?:–\d[\d.]*)? ?[mµkMnp]?(?:Hz|bar|rpm|cm²|mm²|mm|cm|[AVWFHJΩ])(?![A-Za-z\d])/g;
export const rich = s => String(s).split(MATH).map((x, i) => {
  const h = esc(x).replace(/([A-Za-z])_([A-Za-z])/g, '$1<sub>$2</sub>');
  if (!(i % 2)) return h.replace(UNIT, '<bdi dir="ltr">$&</bdi>');
  return `<bdi dir="ltr">${h}</bdi>`;
}).join('');

let uid = 0;
/** slider({label, min, max, step, value, unit, format}, onInput)، أو بالترتيب: slider(label, unit, min, max, step, value, onInput). الثانية تعرض الرقم مع وحدته كما هي، بلا بادئة. */
export const sliderArgs = (o, ...rest) => {
  if (typeof o !== 'string') return [o, rest[0]];
  const [unit, min, max, step, value, onInput] = rest; return [{ label: o, unit, min, max, step, value, format: v => `${+(+v).toFixed(3)} ${unit}`.trim() }, onInput];
};
export function slider(...args) {
  const [{ label, min, max, step, value, unit = '', format }, onInput] = sliderArgs(...args);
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

// مراقب ظهور واحد لكل الرسوم: المتصفح يحتفظ بكل مراقب أُنشئ مع كل ما يشير إليه حتى بعد إيقافه
const eyes = new WeakMap(), eye = globalThis.IntersectionObserver && new IntersectionObserver(es => { for (const e of es) eyes.get(e.target)?.(e.isIntersecting); });
let leaving = [];
/** يسجّل ما يجب إيقافه حين يغادر الزائر الصفحة التي تُبنى الآن. */
export const onLeave = fn => { leaving.push(fn); };
/** يأخذه الموجّه قبل بناء الصفحة التالية، ويشغّله قبل إزالة القديمة. */
export const takeLeave = () => { const l = leaving; leaving = []; return l; };
/** حلقة رسم تعمل فقط ما دام العنصر ظاهرًا وموجودًا، وتتوقف وحدها عند مغادرة الصفحة. */
export function loop(el, frame) {
  let last = 0, drawn = 0, pace = 16, skip = false, seen = false, raf = 0, attached = false;
  const ctl = { paused: false, stop: () => { eye.unobserve(el); eyes.delete(el); cancelAnimationFrame(raf); raf = 0; seen = false; } };
  const tick = now => {
    if (el.isConnected) attached = true; else if (attached) return ctl.stop();
    // جهاز لا يلحق بستين لقطة في الثانية يُرسم له نصفها بانتظام بدل التقطّع
    const gap = now - last; pace += (Math.min(gap, 50) - pace) * 0.05; if (pace > 24 && (skip = !skip)) { last = now; raf = seen ? requestAnimationFrame(tick) : 0; return; }
    const dt = Math.max(0, Math.min(0.05, (now - drawn) / 1000)); last = drawn = now;
    if (!ctl.paused) frame(dt);
    raf = seen ? requestAnimationFrame(tick) : 0;
  };
  eyes.set(el, now => {
    seen = now;
    if (seen && !raf) { last = drawn = performance.now(); raf = requestAnimationFrame(tick); }
    else if (!seen && !el.isConnected && attached) ctl.stop();
  });
  eye.observe(el);
  onLeave(ctl.stop);   // رسم لم يصل إليه الزائر لا يوقفه المراقب وحده
  return ctl;
}

const I = {
  contactor: '<rect x="5" y="3" width="14" height="18" rx="1.500"/><path d="M8.500 6.500v.010M12 6.500v.010M15.500 6.500v.010M8.500 17.500v.010M12 17.500v.010M15.500 17.500v.010M5 9.500h14M5 14.500h14M10 12h4"/>',
  startstop: '<rect x="6" y="2.500" width="12" height="19" rx="2"/><circle cx="12" cy="8" r="2.800"/><circle cx="12" cy="16" r="2.800"/><path d="M10.800 8h2.400M12 14.800v2.400"/>',
  overload: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><circle cx="10" cy="12" r="3"/><path d="M10 12V9.5M8.5 6h.01M12 6h.01M15.5 6h.01M8.5 18h.01M12 18h.01M15.5 18h.01M16 10.5v3"/>',
  motor: '<circle cx="11" cy="13" r="7"/><circle cx="11" cy="13" r="2"/><path d="M8 6V3h6v3M18 13h4M5 21h12"/>',
  signal: '<circle cx="12" cy="13" r="5"/><circle cx="12" cy="13" r="8.500"/><path d="M12 1.500v1.500M4.500 4.500l1 1M19.500 4.500l-1 1"/>',
  games: '<path d="M7 8h10a5 5 0 0 1 4.500 7c-1 3-3 2-5 0H7.500c-2 2-4 3-5 0A5 5 0 0 1 7 8zM8 10v4M6 12h4M16 11v.010M18 13v.010"/>',
  about: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.010"/>', updates: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3.500v4h-4M12 8v4.500l3 1.800"/>', web: '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M6.500 6.500l3.300 3.300M17.500 6.500l-3.300 3.300M6.500 17.500l3.300-3.300M17.500 17.500l-3.300-3.300"/>',
  share: '<circle cx="6" cy="12" r="2.500"/><circle cx="17" cy="5.500" r="2.500"/><circle cx="17" cy="18.500" r="2.500"/><path d="M8.200 10.700l6.600-3.900M8.200 13.300l6.600 3.900"/>',
  off: '<path d="M12 3v9M7 6.500a8 8 0 1 0 10 0"/>', mcb: '<path d="M6 3h12v18H6zM10 7h4v7h-4zM10 10.500h4M12 17.500v.010"/>', rcd: '<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11zM12.500 9.500l-2.500 4h4l-2.500 4"/>',
  shock: '<path d="M13 2.500L5 13.500h6l-1 8 8-11h-6z"/>', burn: '<path d="M12 21a6.500 6.500 0 0 1-6.500-6.500C5.500 10 10 8.500 10.500 3c4 2 8 6.500 8 11.500A6.500 6.500 0 0 1 12 21zM12 21a3 3 0 0 1-3-3c0-2 2-2.500 3-5 1 2.500 3 3 3 5a3 3 0 0 1-3 3z"/>',
  fix: '<path d="M14 6a4.500 4.500 0 0 1 6-1.500l-3 3 .800 2.200 2.200.800 1.500-3A4.500 4.500 0 0 1 14.500 12L7 20a2.100 2.100 0 0 1-3-3l8-7.500A4.500 4.500 0 0 1 14 6z"/>',
  calc: '<path d="M5 3h14v18H5zM8 6.500h8v3H8zM8.500 13h.010M12 13h.010M15.500 13h.010M8.500 17h.010M12 17h3.500"/>',
  relations: '<circle cx="5" cy="6" r="2.500"/><circle cx="19" cy="6" r="2.500"/><circle cx="12" cy="18" r="2.500"/><path d="M7.500 6h9M6.300 8.200l4.400 7.600M17.700 8.200l-4.400 7.600"/>',
  house: '<path d="M3 11.500L12 4l9 7.500M5.500 9.500V20h13V9.500M13 10l-3 4h4l-3 4"/>',
  read: '<path d="M3 7h5M8 4.500h6v5H8zM14 7h7v10h-6M3 7v10h6M9 17l5-3"/>',
  load: '<path d="M2 9h15v6H2zM5.500 12h.010M9.500 12h.010M13.500 12h.010M17 12h5M9.500 6V3M9.500 21v-3"/>',
  bill: '<path d="M5 3h14v18l-2.300-1.500L14.300 21 12 19.500 9.700 21l-2.400-1.500L5 21zM13 6.500l-3 4.500h4l-3 4.500"/>',
  meter: '<path d="M6 2.500h12v19H6zM8.500 5h7v4h-7z"/><circle cx="12" cy="14.500" r="3"/><path d="M12 14.500l1.500-2"/>',
  wiring: '<path d="M2 6h6M8 6l5-3.500M14 6h5v5M19 17v4H2"/><circle cx="19" cy="14" r="3"/>',
  solar: '<path d="M4 11h16l2 9H2zM12 11v9M3 15.500h18"/><circle cx="12" cy="4.500" r="2"/><path d="M7 4.500h.500M16.500 4.500h.500"/>',
  plate: '<path d="M3 5h18v14H3zM7 9h4M14 9h3M7 12.500h10M7 16h3M13 16h4"/>',
  image: '<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"/><circle cx="15.500" cy="9" r="1.500"/>', buy: '<path d="M3 4h3l2.500 11h10L21 7.500H7M9 19.500v.010M17.500 19.500v.010"/>', codes: '<path d="M3 5h18v12H3zM8 8.500H6v5h2M6 11h1.500M12 8.500v5M15 8.500h2.500v2.500H15v2.500h2.500M9 21h6"/>',
  chain: '<path d="M1 7h5v5H1zM9.500 7h5v5h-5zM18 7h5v5h-5zM6 10h3.500M14.500 10H18M3.500 12v5M12 12v5M20.500 12v5"/>', pull: '<path d="M5 3h14l-2 5H7zM12 8v9"/><circle cx="12" cy="19" r="2"/>', fan: '<path d="M12 10c-1-3 0-6 3-7 2 2 1 5-1 7M14 12c3-1 6 0 7 3-2 2-5 1-7-1M12 14c1 3 0 6-3 7-2-2-1-5 1-7M10 12c-3 1-6 0-7-3 2-2 5-1 7 1"/><circle cx="12" cy="12" r="2"/>',
  tv: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 2l4 5 4-5M8 22h8"/>', phone: '<path d="M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>', hunt: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M11.500 6.500l-3 4.500h4l-3 4"/>', board: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M6.500 7.500h3v5h-3zM11 7.500h3v5h-3zM15.500 7.500h2v5h-2zM7 17h10"/>',
  lan: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 8h10v7h-3v2h-4v-2H7zM10 8v2M12 8v2M14 8v2"/>',
  spot: '<path d="M4 3h16M7 3v6h10V3M9 9l-1 3h8l-1-3M8 15l-2 5M12 15v6M16 15l2 5"/>', down: '<path d="M3 8h18M6 8l1 3h10l1-3M9 3h6v5H9zM8 14v3M12 14v5M16 14v3"/>', round: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 7V5M12 19v-2M7 12H5M19 12h-2"/>', tube: '<path d="M2 6h20v3H2zM5 9v2M19 9v2"/><rect x="3" y="11" width="18" height="4" rx="2"/><path d="M8 18v2M12 18v3M16 18v2"/>', chand: '<path d="M12 2v10M3 12c0 5 18 5 18 0M12 12v4M3 12V9M21 12V9M12 16v3"/><circle cx="3" cy="7" r="1.500"/><circle cx="21" cy="7" r="1.500"/><circle cx="12" cy="20.500" r="1.500"/>', dimmer: '<circle cx="12" cy="13" r="5"/><path d="M12 13l3-3M4 17a9 9 0 1 1 16 0"/>', strip: '<path d="M2 8h20v8H2zM9 8v8M16 8v8M5 12h1M12 12h1M19 12h1"/>', usb: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 8h4v3H7zM13 8h4v3h-4zM12 14v2M9 17h.01M15 17h.01"/>', heavy: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.200"/><circle cx="15" cy="10" r="1.200"/><circle cx="12" cy="16" r="1.600"/>',
  parallel: '<path d="M3 5h18M3 19h18M8 5v4M8 15v4M16 5v4M16 15v4"/><circle cx="8" cy="12" r="3"/><circle cx="16" cy="12" r="3"/>', series: '<path d="M2 12h2M10 12h4M20 12h2"/><circle cx="7" cy="12" r="3"/><circle cx="17" cy="12" r="3"/>', twin: '<path d="M2 6h20v12H2zM7 9v2M5 14h1M8 14h1M17 9v2M15 14h1M18 14h1"/>',
  double: '<path d="M4 3h16v18H4zM8 8h3v8H8zM13 8h3v8h-3z"/>', stairs: '<path d="M3 20h5v-4h4v-4h4V8h5M5 9V4M3 6l2-2 2 2"/>', middle: '<path d="M4 7h3l10 10h3M4 17h3L17 7h3M4 5v4M4 15v4M20 5v4M20 15v4"/>', bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4M12 5V3"/>',
  voltage: '<path d="M4 3h16v18H4zM11 6h2v4h-2zM7 13h3v2H7zM14 13h3v2h-3z"/>', 'star-delta': '<path d="M6 3v6M6 9l-4 5M6 9l4 5M17 9l5 9H12z"/>', cables: '<path d="M3 9.500h9M3 14.500h9M12 7v10M12 7h3v10h-3M15 9h3M15 12h6M15 15h3"/>', smart: '<path d="M3 11.500L12 4l9 7.500M5.500 9.500V20h13V9.500M8.500 13a5 5 0 0 1 7 0M10.300 15.200a2.500 2.500 0 0 1 3.400 0M12 17.500v.010"/>', faq: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.700.300-1 .800-1 1.700M12 16.500v.010"/>',
  safety: '<path d="M12 3l8 3v6c0 5-3.500 7.700-8 9-4.500-1.300-8-4-8-9V6zM13 7.500L9.500 13H14l-2.500 4.500"/>',
  projects: '<path d="M2 9h11v6H2zM13 11h2v2h-2M5 12h3M15 12h3V8.500M2 12H1v7h17v-3"/><circle cx="18" cy="6" r="2.500"/>', timeline: '<path d="M3 12h18M6 12V6M12 12v6M18 12V6"/><circle cx="6" cy="4.500" r="1.500"/><circle cx="12" cy="19.500" r="1.500"/><circle cx="18" cy="4.500" r="1.500"/>',
  tools: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.500 13v7M13 16.500h7"/>',
  home: '<path d="M3 11.500L12 4l9 7.500M5.500 9.500V20h13V9.500M10 20v-6h4v6"/>',
  explore: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',
  lab: '<path d="M2 17h4l2-9 4 9 2-5h2M16 8a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M18.500 10.500V17H22M2 21h20"/>',
  library: '<path d="M4 4h5v16H4zM9 4h4v16H9zM14.500 5.200l3.800-1 4 15.300-3.800 1zM4 8h9"/>',
  more: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  industry: '<path d="M3 20V10l6 4v-4l6 4V4h5v16zM7 17h1M12 17h1M17 17h1"/>',
  builder: '<path d="M3 3h18v18H3zM3 12h4l2-3 3 6 3-6 2 3h4"/>',
  experiments: '<path d="M9 3h6M10 3v6l-6 10a1.500 1.500 0 0 0 1.300 2h13.400a1.500 1.500 0 0 0 1.300-2L14 9V3M7 15h10"/>',
  values: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  models: '<circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.600 5.600l2.900 2.900M15.500 15.500l2.900 2.900M5.600 18.400l2.900-2.900M15.500 8.500l2.900-2.900"/>',
  start: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900V16h7v-2.100A6 6 0 0 0 12 3z"/>',
  '3d': '<path d="M12 2.500l8.500 4.800v9.400L12 21.500l-8.500-4.800V7.300zM3.500 7.300L12 12l8.500-4.700M12 12v9.500"/>',
  parts: '<path d="M2 12h5M17 12h5M7 8h10v8H7zM10 8v8M13 8v8"/>',
  laws: '<path d="M18 4H6l6 8-6 8h12"/>', terms: '<path d="M4 4h16v16H4zM8 9h8M8 13h8M8 17h4"/>',
  symbols: '<path d="M2 12h6M8 6v12l9-6zM17 6v12M17 12h5"/>', units: '<path d="M2 8h20v8H2zM6 8v4M10 8v3M14 8v4M18 8v3"/>', sources: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',
  compare: '<path d="M12 3v18M4 7h5M4 12h5M4 17h5M15 7h5M15 12h5M15 17h5"/>',
  favorites: '<path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z"/>',
  mic: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M8.500 21h7"/>',
  progress: '<path d="M4 20V12h4v8M10 20V7h4v13M16 20V3h4v17M2.500 20h19"/>',
  contact: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
  account: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>',
  history: '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500M12 8v4.500l3 2"/>',
  privacy: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5"/>',
  preferences: '<circle cx="12" cy="12" r="3"/><path d="M12 2.500l1.200 3 3-.900.900 3 3 1.200-1.200 3 1.200 3-3 1.200-.900 3-3-.900-1.200 3-1.200-3-3 .900-.900-3-3-1.200 1.200-3-1.200-3 3-1.200.900-3 3 .900z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
  heart: '<path d="M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.500 10.500z"/>',
  go: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  play: '<path d="M8 5l11 7-11 7z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  reset: '<path d="M5 12a7 7 0 1 0 2.200-5M7 3v4.500h4.500"/>',
  print: '<path d="M7 8V3h10v5M7 17H3.500V8h17v9H17M7 13.500h10V21H7z"/>',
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
