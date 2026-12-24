// محوّلان مرسومان: مقاس السلك الأمريكي AWG مع مم²، والضغط bar مع psi. الكتابة في أي طرف تغيّر الآخر.
import { $, $$, choice, make } from '../ui.js';
import { number } from './convert.js';

/** المقاسات الأمريكية المتداولة. n للأصفار: 1/0 = 0، و4/0 = −3. */
export const SIZES = [...[24, 22, 20, 18, 16, 14, 12, 10, 8, 6, 4, 3, 2, 1].map(x => [String(x), x]), ['1/0', 0], ['2/0', -1], ['3/0', -2], ['4/0', -3]];
export const METRIC = [0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120];
export const diameter = k => 0.127 * 92 ** ((36 - k) / 39), area = k => Math.PI / 4 * diameter(k) ** 2;
/** أصغر مقاس متداول لا يقل عن المطلوب. */
export const toMetric = k => METRIC.find(m => m >= area(k) * 0.995), toAwg = m => SIZES.find(s => area(s[1]) >= m * 0.995);
export const PSI = 14.5037738;
const sig = x => String(+x.toPrecision(3)), OHM = 17.241;

export function awg() {
  const s = { way: 'a', a: 6, m: 4 };
  const el = make(`<div class="gx"><div class="gway"></div><div class="gset"><button type="button" class="btn ghost" data-d="-1" aria-label="أرفع">−</button><label><span class="glab"></span><select></select></label><button type="button" class="btn ghost" data-d="1" aria-label="أسمك">+</button></div>
    <svg viewBox="0 0 360 210" role="img" aria-label="مقطع السلكين بمقياس واحد"><g class="gw"></g></svg><output></output><ul class="gfact"></ul>
    <p>كلما صغر الرقم الأمريكي كبر السلك. وبعد 1 تأتي الأصفار: 1/0 ثم 2/0 حتى 4/0 وهو الأسمك.</p><p>هذا تحويل مقاس لا تيار. التيار المسموح يتبع العزل والحرارة وطريقة التمديد، فراجع <a href="#cables">دليل الكابلات</a>.</p><p>معادلة القطر من المواصفة ASTM B258: <bdi dir="ltr">d = 0.127 × 92^((36 − n) ÷ 39) mm</bdi></p></div>`), sel = $('select', el);
  const list = () => s.way === 'a' ? SIZES.map(x => x[0] + ' AWG') : METRIC.slice(0, -1).map(x => x + ' mm²'), key = () => s.way === 'a' ? 'a' : 'm';
  const fill = () => { sel.innerHTML = list().map((t, i) => `<option value="${i}">${t}</option>`).join(''); $('.glab', el).textContent = s.way === 'a' ? 'المقاس الأمريكي' : 'المقاس المتري'; };
  const paint = () => {
    const i = s[key()]; sel.value = i; $$('[data-d]', el).forEach(b => { b.disabled = i + +b.dataset.d < 0 || i + +b.dataset.d >= list().length; });
    const g = s.way === 'a' ? SIZES[i] : toAwg(METRIC[i]), S = area(g[1]), m = s.way === 'a' ? toMetric(g[1]) : METRIC[i], dm = Math.sqrt(4 * m / Math.PI), from = s.way === 'a' ? [g[0] + ' AWG', diameter(g[1])] : [m + ' mm²', dm], to = s.way === 'a' ? [m + ' mm²', dm] : [g[0] + ' AWG', diameter(g[1])], k = 132 / Math.max(from[1], to[1]);
    const wire = (x, [t, d]) => `<circle cx="${x}" cy="82" r="${(d * k / 2 + 9).toFixed(1)}" fill="var(--blue)" opacity=".28"/><circle cx="${x}" cy="82" r="${(d * k / 2).toFixed(1)}" fill="#c8733a" stroke="var(--draw)" stroke-width="2.5"/><text class="gt" x="${x}" y="190" text-anchor="middle">${t}</text>`;
    $('.gw', el).innerHTML = `${wire(275, from)}${wire(85, to)}<path d="M192 82H168m9-9l-9 9 9 9" fill="none" stroke="var(--or)" stroke-width="4"/>`;
    $('output', el).innerHTML = s.way === 'a' ? `<bdi dir="ltr">${g[0]} AWG = ${sig(S)} mm²</bdi>` : `أقرب بديل لا يقل عنه: <bdi dir="ltr">${g[0]} AWG</bdi>`;
    $('.gfact', el).innerHTML = [[s.way === 'a' ? 'أقرب مقاس متري لا يقل عنه' : 'مساحته الفعلية', s.way === 'a' ? m + ' mm²' : sig(S) + ' mm²'], ['قطر النحاس الأمريكي', sig(diameter(g[1])) + ' mm'], ['مقاومته عند 20 درجة', sig(OHM / S) + ' Ω/km']].map(([a, b]) => `<li><span>${a}</span><b dir="ltr">${b}</b></li>`).join('');
  };
  $('.gway', el).append(choice('الاتجاه', [['a', 'من AWG إلى مم²'], ['m', 'من مم² إلى AWG']], s.way, v => { s.way = v; fill(); paint(); }));
  sel.addEventListener('input', () => { s[key()] = +sel.value; paint(); }); $$('[data-d]', el).forEach(b => b.addEventListener('click', () => { s[key()] += +b.dataset.d; paint(); }));
  fill(); paint(); return el;
}

const FULL = [4, 10, 25, 60, 160, 400, 1000], EX = [[2.2, 'إطار سيارة'], [3, 'ماء البيت'], [8, 'ضاغط ورشة'], [200, 'هيدروليك']];
export function pressure() {
  const s = { bar: 2.2, full: 4 }, at = (q, r) => { const a = Math.PI * (1 - q); return [180 + r * Math.cos(a), 172 - r * Math.sin(a)].map(x => x.toFixed(1)); }, num = x => String(+x.toPrecision(5));
  const el = make(`<div class="gx"><form class="gset two"><label>bar<input data-k="bar" type="text" inputmode="decimal" dir="ltr"></label><label>psi<input data-k="psi" type="text" inputmode="decimal" dir="ltr"></label></form>
    <svg class="drag" viewBox="0 0 360 210" role="img" aria-label="عداد ضغط بتدريجين"><path d="M30 172a150 150 0 0 1 300 0z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><g class="tk"></g><path class="nd" stroke="#d9483b" stroke-width="5" stroke-linecap="round"/><circle cx="180" cy="172" r="10" fill="var(--draw)"/><text class="gt" x="120" y="202" text-anchor="middle" style="fill:var(--blue)">bar خارج</text><text class="gt" x="240" y="202" text-anchor="middle" style="fill:var(--or-ink,var(--ink))">psi داخل</text></svg>
    <output></output><div class="gex"></div><ul class="gfact"></ul>
    <p>1 bar يساوي 14.5 psi. وللتقدير السريع: اضرب bar في 15، أو اقسم psi على 15.</p><p>انتبه للوحدة قبل النفخ: ‏30 psi مناسبة لإطار صغير، و30 bar أكثر منها 14 مرة وتفجّره.</p><p>عدادات الورش تبدأ من صفر عند ضغط الجو، وتُكتب أحيانًا psig أو barg. إن رأيت psia أو bar(a) فالرقم يشمل ضغط الجو، فاطرح منه 14.7 psi أو 1.013 bar.</p></div>`), I = k => $(`[data-k=${k}]`, el);
  const paint = skip => {
    const ok = isFinite(s.bar) && s.bar >= 0, v = ok ? s.bar : 0; s.full = FULL.find(f => v <= f) || v; const P = s.full * PSI, step = 10 ** Math.floor(Math.log10(P / 4)) * ([1, 2, 5, 10].find(x => P / (x * 10 ** Math.floor(Math.log10(P / 4))) <= 6) || 10);
    const tick = (q, a, b, r, t, c) => `<path d="M${at(q, a)}L${at(q, b)}" stroke="${c}" stroke-width="3"/><text class="gn" x="${at(q, r)[0]}" y="${+at(q, r)[1] + 5}" text-anchor="middle" style="fill:${c}">${t}</text>`; let h = '';
    for (let i = 0; i <= 4; i++) h += tick(0.05 + i / 4 * 0.9, 146, 136, 121, num(s.full * i / 4), 'var(--blue)'); for (let x = 0; x <= P * 1.0001; x += step) h += tick(0.05 + x / P * 0.9, 98, 90, 74, num(x), 'var(--ink)');
    $('.tk', el).innerHTML = h; const z = 0.05 + v / s.full * 0.9; $('.nd', el).setAttribute('d', `M180 172L${at(z, 54)}M${at(z, 97)}L${at(z, 109)}`);
    if (skip !== 'bar') I('bar').value = num(v); if (skip !== 'psi') I('psi').value = num(v * PSI);
    $('output', el).innerHTML = ok ? `<bdi dir="ltr">${num(v)} bar = ${num(v * PSI)} psi</bdi>` : 'اكتب رقمًا موجبًا';
    $('.gfact', el).innerHTML = [['كيلوباسكال', num(v * 100) + ' kPa'], ['ميجاباسكال', num(v / 10) + ' MPa'], ['كيلوغرام على سم²', num(v * 1.0197162) + ' kgf/cm²']].map(([a, b]) => `<li><span>${a}</span><b dir="ltr">${b}</b></li>`).join('');
  };
  for (const k of ['bar', 'psi']) I(k).addEventListener('input', () => { s.bar = number(I(k).value) / (k === 'psi' ? PSI : 1); paint(k); });
  $('form', el).addEventListener('submit', e => e.preventDefault());
  const g = $('.drag', el), move = e => { const r = g.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 360 - 180, y = 172 - (e.clientY - r.top) / r.height * 210, q = 1 - Math.atan2(Math.max(0, y), x) / Math.PI, f = s.full; s.bar = +(Math.min(1, Math.max(0, (q - 0.05) / 0.9)) * f).toPrecision(2); if (s.bar < f / 200) s.bar = 0; const keep = FULL.indexOf(f); if (keep > 0 && s.bar <= FULL[keep - 1] && e.type === 'pointermove') s.bar = FULL[keep - 1] * 1.01; paint(); };
  g.addEventListener('pointerdown', e => { g.setPointerCapture(e.pointerId); move(e); }); g.addEventListener('pointermove', e => { if (g.hasPointerCapture(e.pointerId)) move(e); });
  $('.gex', el).innerHTML = EX.map(([v, t]) => `<button type="button" class="btn ghost" data-v="${v}">${t}</button>`).join(''); $$('[data-v]', el).forEach(b => b.addEventListener('click', () => { s.bar = +b.dataset.v; paint(); }));
  paint(); return el;
}
