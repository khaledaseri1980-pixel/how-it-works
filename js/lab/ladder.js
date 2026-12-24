// يرسم دائرة التحكم رأسيًا بأسلوب IEC: L1 فوق وN تحت، وأرقام الأطراف، ورقم كل عمود. ومعها دائرة القدرة ومخطط الزمن.
import { esc } from '../ui.js';
import { isOut } from './relay.js';

const H = 66, seg = (x1, y1, x2, y2, on, c = '') => `<path class="lw${on ? ' on' : ''}${on === 2 ? ' fl' : ''}${c}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
const tx = (x, y, t, c = '', a = 'start') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${esc(t)}</text>`;
const wide = b => Math.max(...b.map(k => isOut(k.n) ? 46 : 78));

/** أرقام أطراف كل تماس: الضواغط 1-2 و3-4، والمرحلات 13-14 و21-22، والحماية الحرارية 95-96 و97-98، والمؤقتات 15-16 و17-18. */
function numberer(s) {
  const seen = {}, map = new Map(), give = k => {
    const { n, nc } = k; if (map.has(k)) return;
    if (/^F[2-9]/.test(n)) return map.set(k, nc ? ['95', '96'] : ['97', '98']);
    if (!isOut(n)) return map.set(k, nc ? ['1', '2'] : ['3', '4']);
    const q = seen[n] = (seen[n] || 0) + 1, [a, b] = n[0] === 'T' ? (nc ? [5, 6] : [7, 8]) : nc ? [1, 2] : [3, 4];
    map.set(k, ['' + q + a, '' + q + b]);
  };
  // تماس الإمساك أولًا، فيأخذ 13-14 كما هو معتاد
  for (const r of s.rungs) for (const k of r.path.flat(2)) if (r.outs.includes(k.n)) give(k);
  [...s.main, ...s.rungs.flatMap(r => r.path)].flat(2).forEach(give);
  return k => map.get(k);
}
/** يد التشغيل على يسار التماس: ضاغط، طوارئ، نهاية مشوار، حساس، عوامة، مفتاح يثبت، حماية. */
function hand(n, x, y) {
  const d = `<path class="dash" d="M${x - 8} ${y}H${x - 36}"/>`, a = x - 38;
  if (n === 'SE') return d + `<path d="M${a} ${y - 9}V${y + 9}a10 10 0 0 1 0 -18"/>`;
  if (n[0] === 'S') return d + `<path d="M${a + 4} ${y - 9}H${a}V${y + 9}H${a + 4}"/>`;
  if (n[0] === 'P') return d + `<path d="M${a} ${y - 9}V${y + 9}M${a} ${y - 9}h-6M${a} ${y + 9}h6"/>`;
  if (n[0] === 'B') return d + `<path d="M${a} ${y - 8}l8 8l-8 8l-8 -8z"/>`;
  if (n[0] === 'L') return d + `<circle cx="${a - 2}" cy="${y}" r="6"/><path d="M${a - 12} ${y + 11}q5 -5 10 0t10 0"/>`;
  if (n[0] === 'F') return d + `<path d="M${a + 6} ${y + 5}H${a}V${y - 7}H${a - 10}V${y + 5}h-6"/>`;
  return d + `<circle cx="${a - 2}" cy="${y}" r="6"/>`;
}
function contact(s, k, x, y, live, num) {
  const on = s.closed(k), see = s.blind ? s.see(k) : on, t = k.n[0] === 'T' && s.def.timers[k.n], field = !isOut(k.n), m = y + 33, [a, b] = num(k);
  const arm = k.nc ? (see ? `L${x + 9} ${y + 15}` : `L${x + 19} ${y + 24}`) : see ? `L${x} ${y + 18}` : `L${x - 14} ${y + 21}`;
  const arc = !t ? '' : `<path d="M${x - 5} ${m - 2}H${x - 20}M${x - 5} ${m + 2}H${x - 20}"/>` + (t.on ? `<path d="M${x - 17} ${m - 9}q-10 9 0 18"/>` : '') + (t.off ? `<path d="M${x - 24} ${m - 9}q10 9 0 18"/>` : '');
  s.probe?.push([k, !!live, !!(live && on)]);
  return `<g class="lc${see ? ' shut' : ''}${field ? ' field' : ''}" data-d="${k.n}"${s.probe ? ` data-k="${s.probe.length - 1}"` : ''}${field ? ` tabindex="0" role="button" aria-label="${esc(`${k.n} ${s.def.names[k.n] || ''}`)}"` : ''}><rect class="hit" x="${x - (field ? 74 : 40)}" y="${y + 6}" width="${field ? 92 : 60}" height="54" rx="8"/>
    ${seg(x, y, x, y + 18, live)}${seg(x, y + 46, x, y + H, on && live)}${k.nc ? `<path d="M${x} ${y + 18}H${x + 13}"/>` : ''}<path class="arm" d="M${x} ${y + 46}${arm}"/>${field ? hand(k.n, x + (k.nc ? 9 : 0), m) : arc}
    ${tx(x - (field ? 56 : t ? 28 : 18), m + 5, k.n, 'nm', 'end')}${tx(x + 5, y + 12, a, 'no')}${tx(x + 5, y + 60, b, 'no')}</g>`;
}
function coil(s, n, x, y, live) {
  const on = !!s.out[n], p = live, t = n[0] === 'T' && s.def.timers[n], c = n[0] === 'C' && s.def.counters[n]; s.probe?.push([n, !!live]);
  const body = n[0] === 'H' ? `<circle class="lamp${on ? ` lit ${s.def.lamps?.[n] || 'g'}` : ''}" cx="${x}" cy="${y + 26}" r="12"/><path d="M${x - 8.5} ${y + 17.5}l17 17m0 -17l-17 17"/>`
    : `<rect class="box${p ? ' lit' : ''}" x="${x - 20}" y="${y + 14}" width="40" height="24"/>` + (t ? `<rect${t.off && !t.on ? ' class="full"' : ''} x="${x - 33}" y="${y + 14}" width="13" height="24"/>` + (t.on ? `<path d="M${x - 33} ${y + 14}l13 24m0 -24l-13 24"/>` : '') : '') + (n[0] === 'Y' ? `<path d="M${x - 20} ${y + 38}L${x + 20} ${y + 14}"/>` : '');
  return `<g class="lo" data-d="${n}"${s.probe ? ` data-k="${s.probe.length - 1}"` : ''}><rect class="hit" x="${x - 34}" y="${y + 6}" width="58" height="42" rx="8"/>${seg(x, y, x, y + (n[0] === 'H' ? 14 : 14), p)}<path class="nw" d="M${x} ${y + 38}V${y + 58}"/>${body}${tx(x - (t ? 38 : n[0] === 'H' ? 16 : 24), y + 25, n, 'nm', 'end')}${t ? tx(x - 38, y + 39, [t.on, t.off].filter(Boolean).join('/') + ' s', 'no', 'end') : ''}${c ? tx(x - 24, y + 40, `${s.cnt[n] || 0}/${c}`, 'no', 'end') : ''}${n[0] === 'H' ? '' : tx(x + 5, y + 10, 'A1', 'no') + tx(x + 5, y + 50, 'A2', 'no')}</g>`;
}

/** المخطط الطويل ينقسم على الجوال ورقتين يصل بينهما الخط A، كما يُفعل في اللوحات الحقيقية. */
export function ladder(s) {
  const num = numberer(s), all = s.rungs.map((r, i) => ({ r, i })), fed = all.filter(q => !q.r.top);
  if (fed.length < 6 || !(globalThis.innerWidth < 700)) return sheet(s, num, all);
  // على الهاتف: أوراق عرضها متقارب، حتى تُقرأ الرموز دون تكبير
  const need = ({ r }) => 60 + Math.max(...r.path.map(g => g.reduce((a, b) => a + wide(b) + 16, 0))) + (r.outs.length - 1) * 76, top = all.filter(q => q.r.top), sum = l => l.reduce((a, q) => a + need(q), 0), n = Math.max(2, Math.ceil(sum(all) / 620)), max = sum(all) / n * 1.08;
  const pages = [[]]; let w = sum(top); for (const q of fed) { if (pages.at(-1).length && w + need(q) > max && pages.length < n) { pages.push([]); w = 0; } pages.at(-1).push(q); w += need(q); }
  return pages.map((l, i) => sheet(s, num, i ? l : [...l, ...top], i ? 2 : 1)).join('');
}
function sheet(s, num, list, part = 0) {
  const RR = list.map(q => q.r), rail = 26; let o = '', x = 96, y = rail;
  // العناصر المشتركة في العمود الأول
  let on = true, tapY = 0, tapOn = false;
  const any = s.rungs.some(r => !r.top && s.feed(r) && s.pass(r.path)); // 2 تعني تيارًا يمر فعلًا، لا جهدًا فقط
  if (part === 2) { on = s.pass(s.main); tapY = -1; } else s.main.forEach(([[k]], i) => { o += contact(s, k, x, y, on && (any ? 2 : 1), num); on &&= s.closed(k); y += H; if (!i) { tapY = y; tapOn = on; } });
  const bus = y, rows = r => r.path.reduce((a, g) => a + Math.max(...g.map(b => b.length)), 0);
  const ends = RR.map(r => (r.top ? tapY : bus) + 14 + rows(r) * H + (r.path.some(g => g.length > 1) ? 6 : 0)), base = Math.max(...ends) + 16, N = base + 58;
  const cols = []; let left = x;
  RR.forEach((r, i) => {
    const first = Math.max(...r.path.map(g => wide(g[0])), r.outs[0][0] === 'T' ? 66 : 46); if (i) x = left + first + 14;
    const feed = r.top ? tapOn : on, y0 = r.top ? tapY : bus, P = feed && s.pass(r.path) ? 2 : 1; r.x = x; let right = x + 20, lv = feed, q = y0 + 14;
    o += seg(x, y0, x, q, feed && P);
    for (const g of r.path) {
      const h = Math.max(...g.map(b => b.length)) * H, out = g.some(b => b.every(k => s.closed(k))); let bx = x;
      g.forEach((b, j) => {
        if (j) { bx += wide(b) + 16; o += seg(bx - wide(b) - 16, q, bx, q, lv) + seg(bx - wide(b) - 16, q + h, bx, q + h, lv && out); }
        const go = P === 2 && b.every(k => s.closed(k)) ? 2 : 1; let l = lv, by = q; for (const k of b) { o += contact(s, k, bx, by, l && go, num); l &&= s.closed(k); by += H; }
        if (s.probe && lv && out) s.probe.at(-1)[2] = true;
        if (by < q + h) o += seg(bx, by, bx, q + h, l);
        right = Math.max(right, bx + 22);
      });
      if (g.length > 1) o += `<circle class="dot" cx="${x}" cy="${q}" r="3"/><circle class="dot" cx="${x}" cy="${q + h}" r="3"/>`;
      lv &&= out; q += h;
    }
    o += seg(x, q, x, base, lv && P); let ox = x;
    r.outs.forEach((n, j) => { if (j) { const w = n[0] === 'T' || n[0] === 'C' ? 92 : n[0] === 'H' ? 62 : 72; o += seg(ox, base - 8, ox + w, base - 8, lv && P) + seg(ox + w, base - 8, ox + w, base, lv && P); ox += w; } o += coil(s, n, ox, base, lv && P); });
    right = Math.max(right, ox + 26); cols.push([i ? left : 8, right + 6, r.cap]); left = right + 6;
  });
  const W = Math.max(left + 8, part ? 460 : 330), last = RR.filter(r => !r.top).at(-1), tops = RR.filter(r => r.top);
  o += seg(96, bus, last.x, bus, on) + RR.slice(1).filter(r => r !== last && !r.top).map(r => `<circle class="dot" cx="${r.x}" cy="${bus}" r="3"/>`).join('');
  if (tops.length) o += seg(96, tapY, tops.at(-1).x, tapY, tapOn) + `<circle class="dot" cx="96" cy="${tapY}" r="3"/>`;
  // أسماء الأعمدة على سطرين
  const cap = (t, x1, x2, yy) => { const w = t.split(' '), max = Math.max(9, (x2 - x1) / 7.2), l = ['']; for (const q of w) (l.at(-1) + q).length > max && l.at(-1) ? l.push(q) : l[l.length - 1] += (l.at(-1) ? ' ' : '') + q; return l.map((z, i) => `<text x="${(x1 + x2) / 2}" y="${yy + i * 14}" class="cap" direction="rtl" text-anchor="middle">${esc(z)}</text>`).join(''); };
  o += cols.map(([a, b, t], i) => `<rect class="cell" x="${a}" y="${N + 12}" width="${b - a}" height="20"/>${tx((a + b) / 2, N + 26, list[i].i + 1, 'nm', 'middle')}${cap(t, a, b, N + 48)}`).join('');
  return `<svg class="ladder" viewBox="0 0 ${W} ${N + 84}" style="--w:${W}px" direction="ltr" role="group" aria-label="${esc('دائرة التحكم: ' + s.def.t + (part === 2 ? '، تكملة' : ''))}">${part === 2 ? seg(40, rail, 96, rail, on) + tx(18, rail + 5, 'A', 'nm') : seg(40, rail, W - 14, rail, true) + tx(14, rail + 5, 'L1', 'nm') + (part ? tx(last.x + 8, bus + 5, 'A', 'nm') : '')}<path class="nw" d="M40 ${N}H${W - 14}"/>${tx(18, N + 5, 'N', 'nm')}${o}</svg>`;
}

/** دائرة القدرة: لكل محرك قاطع وكونتاكتور وحماية حرارية. المحرك الذي يعكس له كونتاكتوران يبدّلان طورين. */
export function powerMap(s) {
  if (s.def.power) return special(s);
  let o = '', x = 70; const P = [0, 16, 32], pole = (cx, y, on) => `<path${on ? ' class="lw on"' : ''} d="M${cx} ${y + 24}L${on ? cx : cx - 10} ${on ? y + 4 : y + 6}"/>`;
  s.def.loads.filter(l => l[1]).forEach(([ks, m, name, f], i) => {
    const two = ks.split('/'), a = !!s.out[two[0]], b = !!s.out[two[1]], run = (a || b), k = two.length > 1 ? 104 : 0;
    P.forEach((d, j) => {
      const c = x + d; o += `<circle class="dot" cx="${c}" cy="${20 + j * 14}" r="3"/>` + seg(c, 20 + j * 14, c, 80, true) + `<rect class="box" x="${c - 5}" y="80" width="10" height="26"/>` + seg(c, 80, c, 130, true) + pole(c, 130, a) + seg(c, 154, c, 196, a || b) + seg(c, 220, c, 252, run);
      if (k) { o += seg(c, 114 + j * 5, c + k, 114 + j * 5, true) + seg(c + k, 114 + j * 5, c + k, 130, true) + pole(c + k, 130, b) + seg(c + k, 154, c + k, 164 + (2 - j) * 7, run) + seg(c + k, 164 + (2 - j) * 7, x + P[2 - j], 164 + (2 - j) * 7, run); }
    });
    const heat = /[EC]/.test(m[0]); if (m[0] === 'C') o += P.map(d => seg(x + d, 196, x + d, 264, run) + `<path${run ? ' class="lw on"' : ''} d="M${x + d - 6} 264h12M${x + d - 6} 270h12M${x + d} 270v18"/>`).join('') + `<path d="M${x} 288h32"/>`; else if (heat) o += P.map(d => seg(x + d, 196, x + d, 220, run)).join('') + `<rect class="lamp${run ? ' lit a' : ''}" x="${x - 12}" y="252" width="56" height="40"/>`; else o += (f ? `<rect class="box" x="${x - 10}" y="196" width="52" height="24"/><path d="M${x - 2} 212h8v-8h10v8h8"/>` : P.map(d => seg(x + d, 196, x + d, 220, run)).join('')) + `<circle class="lamp${run ? ' lit g' : ''}" cx="${x + 16}" cy="274" r="24"/>` + tx(x + 16, 272, m, 'nm', 'middle') + tx(x + 16, 286, '3~', 'no', 'middle');
    o += tx(x - 12, 98, `FU${i + 1}`, 'nm', 'end') + tx(x - 16, 146, two[0], 'nm', 'end') + (k ? tx(x + k - 16, 146, two[1], 'nm', 'end') : '') + (heat ? '' : tx(x - 16, 212, f, 'nm', 'end')) + `<text class="cap" x="${x + 16}" y="318" text-anchor="middle" direction="rtl">${esc(name)}</text>`;
    x += 120 + k;
  });
  const W = Math.max(x - 20, 230);
  return `<svg class="ladder power" viewBox="0 0 ${W} 330" style="--w:${W}px" direction="ltr" role="img" aria-label="دائرة القدرة">${['L1', 'L2', 'L3'].map((t, i) => seg(30, 20 + i * 14, W - 8, 20 + i * 14, true) + tx(4, 24 + i * 14, t, 'no')).join('')}${o}</svg>`;
}

/** مخطط الزمن: آخر 24 ثانية لكل ملف. الخط المرتفع يعني أنه يعمل. */
export function chart(s, span = 24) {
  const rows = s.outs.filter(n => n[0] !== 'H' || s.def.lampsMain), W = 360, x = t => 46 + (t - Math.max(0, s.t - span)) / span * (W - 54), t0 = Math.max(0, s.t - span);
  return `<svg class="ladder tchart" viewBox="0 0 ${W} ${rows.length * 26 + 22}" style="--w:${W}px" direction="ltr" role="img" aria-label="مخطط الزمن">${rows.map((n, i) => {
    const y = i * 26 + 26; let on = false, d = `M46 ${y}`;
    for (const [t, k, v] of s.hist) if (k === n) { if (t >= t0) d += `H${x(t).toFixed(1)}V${v ? y - 15 : y}`; else d = `M46 ${v ? y - 15 : y}`; on = v; }
    return `<path class="grid" d="M46 ${y}H${W - 8}"/><path class="wave${on ? ' on' : ''}" d="${d}H${x(s.t).toFixed(1)}"/>${tx(8, y - 2, n, 'nm')}`;
  }).join('')}${tx(W - 8, rows.length * 26 + 18, `${s.t.toFixed(0)} s`, 'no', 'end')}</svg>`;
}

/** السلّم الأمريكي: الدائرة نفسها أفقية، L1 يسار وN يمين. */
export const nema = s => rungs(s);
/** P خريطة العناوين لنسخة PLC، وبدونها يُرسم السلم الأمريكي. */
function rungs(s, P) {
  const CW = 84, RH = P ? 70 : 62, hdr = P ? [] : s.main, RR = P ? P.rungs : s.rungs, cl = k => P ? P.closed(k) : s.closed(k); let o = '', y = 40, line = 1;
  const el = (k, x, y, lv) => {
    const on = cl(k), f = !isOut(k.n) && k.n !== 'M0', t = k.n[0] === 'T', a = x + 32, b = x + 52, btn = !P && /^S/.test(k.n), arm = !P && f && !btn && k.n[0] !== 'F';
    const g = btn ? `<circle cx="${a}" cy="${y}" r="3.500"/><circle cx="${b}" cy="${y}" r="3.500"/>` + (k.nc ? `<path class="arm" d="M${a - 5} ${y + (on ? 5 : 12)}H${b + 5}M${(a + b) / 2} ${y + (on ? 5 : 12)}V${y - 13}"/>` : `<path class="arm" d="M${a - 5} ${y - (on ? 5 : 11)}H${b + 5}M${(a + b) / 2} ${y - (on ? 5 : 11)}V${y - 20}"/>`)
      : arm ? `<circle cx="${a}" cy="${y}" r="3.500"/><circle cx="${b}" cy="${y}" r="3.500"/><path class="arm" d="M${a + 3} ${y}L${b + 4} ${on ? y - 4 : y + (k.nc ? -13 : 12)}"/>`
        : `<path class="arm" d="M${a + 4} ${y - 11}v22M${b - 4} ${y - 11}v22${(P ? P.nc(k) : k.nc) ? `M${a} ${y + 11}L${b} ${y - 11}` : ''}"/>`;
    const e = f && !btn && !arm || !f ? 4 : -3.5;
    return `<g class="lc${on ? ' shut' : ''}${f ? ' field' : ''}" data-d="${k.n}"${f ? ` tabindex="0" role="button" aria-label="${esc(`${k.n} ${s.def.names[k.n] || ''}`)}"` : ''}><rect class="hit" x="${x + 6}" y="${y - 28}" width="${CW - 12}" height="50" rx="8"/>${seg(x, y, a + e, y, lv)}${seg(b - e, y, x + CW, y, on && lv)}${g}${P && k.n !== 'M0' ? tx(x + 42, y - 17, k.n, 'no', 'middle') : ''}${tx(x + 42, y + 26, P ? P.at(k.n) : k.n + (t ? (!s.def.timers[k.n].on === k.nc ? ' TC' : ' TO') : k.n === 'F1' ? '' : k.n[0] === 'F' ? ' OL' : ''), 'nm', 'middle')}</g>`;
  };
  const cols = Math.max(...RR.map(r => r.path.reduce((a, g) => a + Math.max(...g.map(b => b.length)), 0)), hdr.length), W = 60 + cols * CW + 130, X0 = 40, XN = W - 24;
  // الحماية المشتركة في الدرجة الأولى، وبعدها خط يغذي بقية الدرجات
  let on = true, x = X0, tap = 0, tapOn = 0; const rails = [], any = !P && s.rungs.some(r => !r.top && s.feed(r) && s.pass(r.path)), pass = r => r.path.every(g => g.some(b => b.every(cl)));
  hdr.forEach(([[k]], i) => { o += el(k, x, y, on && (any ? 2 : 1)); on &&= cl(k); x += CW; if (!i) { tap = x; tapOn = on; } });
  if (!P) o += tx(8, y + 5, 'L1', 'nm') + tx(XN - 4, 22, 'N', 'nm');
  const yTop = y, drop = P ? 24 : y + 34; if (!P) o += seg(x, y, x, drop, on) + seg(X0, drop, x, drop, on); y = P ? 52 : drop + 34; const tops = RR.filter(r => r.top);
  for (const r of [...RR.filter(r => !r.top), ...tops]) {
    let lv = r.top ? tapOn : on, h = 1, q = X0; const y0 = y, P1 = lv && pass(r) ? 2 : 1;
    if (r.top && r === tops[0]) y += 6;
    rails.push([r, y]);
    for (const g of r.path) {
      const w = Math.max(...g.map(b => b.length)) * CW, out = g.some(b => b.every(k => cl(k))); h = Math.max(h, g.length);
      g.forEach((b, j) => { const yy = y + j * RH; const go = P1 === 2 && b.every(k => cl(k)) ? 2 : 1; let l = lv, c = q; if (j) o += seg(q, yy - RH, q, yy, lv) + seg(q + w, yy - RH, q + w, yy, lv && out); for (const k of b) { o += el(k, c, yy, l && go); l &&= cl(k); c += CW; } if (c < q + w) o += seg(c, yy, q + w, yy, l && go); });
      lv &&= out; q += w;
    }
    const cx = XN - 62; o += seg(q, y, cx, y, lv && P1);
    r.outs.forEach((n, j) => {
      const yy = y + j * (P ? 54 : 46), lit = P ? P.lit(n) : !!s.out[n]; if (j) o += seg(cx - 34, yy - (P ? 54 : 46), cx - 34, yy, lv && P1) + seg(cx - 34, yy, cx, yy, lv && P1);
      o += `<g class="lo" data-d="${n}"><${P ? `rect x="${cx}" y="${yy - 12}" width="42" height="24" rx="${/[TC]/.test(n[0]) ? 2 : 12}"` : `circle cx="${cx + 16}" cy="${yy}" r="16"`} class="${n[0] === 'H' ? `lamp${lit ? ` lit ${s.def.lamps?.[n] || 'g'}` : ''}` : `box${lv ? ' lit' : ''}`}"/>${n[0] === 'H' && !P ? `<path d="M${cx + 1} ${yy - 15}l5 5M${cx + 31} ${yy - 15}l-5 5M${cx + 1} ${yy + 15}l5 -5M${cx + 31} ${yy + 15}l-5 -5"/>` : ''}<path class="nw" d="M${cx + (P ? 42 : 32)} ${yy}H${XN}"/>${P ? tx(cx + 21, yy + 4, P.at(n), 'no', 'middle') + tx(cx + 21, yy - 17, P.name(n), 'no', 'middle') : tx(cx + 16, yy + 5, n, 'nm', 'middle')}</g>`;
    });
    o += tx(XN + 6, y + 4, line++, 'no'); y = y0 + Math.max(h * RH, r.outs.length * (P ? 54 : 46)) + 14 + (r.top && r === tops[0] ? 6 : 0);
  }
  const main = rails.filter(([r]) => !r.top), last = main.at(-1)[1], tp = rails.filter(([r]) => r.top);
  o = seg(X0, drop, X0, last, on) + (tp.length ? seg(tap, yTop, tap, yTop - 26, tapOn) + seg(tap, yTop - 26, 30, yTop - 26, tapOn) + seg(30, yTop - 26, 30, tp.at(-1)[1], tapOn) + tp.map(([, q]) => seg(30, q, X0, q, tapOn)).join('') : '') + (P ? '' : seg(26, yTop, X0, yTop, true)) + `<path class="nw" d="M${XN} 28V${rails.at(-1)[1] + 46}"/>` + o;
  return `<svg class="ladder" viewBox="0 0 ${W} ${y}" style="--w:${W}px" direction="ltr" role="group" aria-label="${esc((P ? 'برنامج PLC: ' : 'السلم الأمريكي: ') + s.def.t)}">${o}</svg>`;
}

/** عناوين PLC: المدخلات I، والمخرجات Q، والذاكرة M. الإيقاف والحمايات ومفاتيح النهاية التي تفصل فقط توصل NC، فانقطاع سلكها يوقف الآلة. */
export function plcMap(s) {
  const all = [...s.main, ...s.rungs.flatMap(r => r.path)].flat(2), inp = [...new Set(all.map(k => k.n).filter(n => !isOut(n) && n !== 'F1'))], work = new Set([...s.def.loads.flatMap(l => l[0].split('/')), ...(s.def.power ? s.outs.filter(n => n[0] === 'K') : [])]);
  const wired = n => /^F|^SE/.test(n) || (s.def.names[n] || '').startsWith('إيقاف') || all.filter(k => k.n === n).every(k => k.nc), bit = (l, i) => `${l}${i >> 3}.${i & 7}`, addr = { M0: 'M0.0' }; let q = 0, m = 1;
  inp.forEach((n, i) => { addr[n] = bit('I', i); }); for (const n of s.outs) addr[n] = /[TCDR]/.test(n[0]) ? (n[0] === 'T' || n[0] === 'C' ? n : (n[0] === 'R' ? 'R ' : 'CD ') + 'C' + n.slice(1)) : work.has(n) || /[HY]/.test(n[0]) ? bit('Q', q++) : bit('M', m++);
  const guard = s.main.filter(g => g[0][0].n !== 'F1'), ok = { n: 'M0', nc: false }, pass = () => guard.every(g => g.some(b => b.every(k => s.closed(k))));
  const rungs = guard.length ? [{ path: guard, outs: ['M0'], cap: 'السماح بالعمل' }, ...s.rungs.map(r => r.top ? { ...r, top: false } : { ...r, path: [[[ok]], ...r.path] })] : s.rungs.map(r => ({ ...r, top: false }));
  return { rungs, addr, inp, wired, at: n => addr[n], nc: k => isOut(k.n) || k.n === 'M0' ? k.nc : k.nc !== wired(k.n), closed: k => k.n === 'M0' ? pass() : s.closed(k), lit: n => n === 'M0' ? pass() : !!s.out[n], name: n => n === 'M0' ? 'السماح' : n[0] === 'T' ? [s.def.timers[n].on && `TON ${s.def.timers[n].on}s`, s.def.timers[n].off && `TOF ${s.def.timers[n].off}s`].filter(Boolean).join(' ') : n[0] === 'C' ? `CTU ${s.cnt[n] || 0}/${s.def.counters[n]}` : n };
}
export const plc = s => rungs(s, plcMap(s));
/** جدول العناوين: [العنوان، الاسم في المخطط، الوظيفة، التوصيل]. */
export const plcTable = s => { const p = plcMap(s), cap = n => s.rungs.find(r => r.outs.includes(n))?.cap || ''; return [...p.inp.map(n => [p.addr[n], n, s.def.names[n] || 'حماية حرارية', p.wired(n) ? 'NC' : 'NO']), ...s.outs.filter(n => /^[QM]/.test(p.addr[n])).map(n => [p.addr[n], n, s.def.names[n] || cap(n) || (n[0] === 'K' ? 'مرحل مساعد' : ''), p.addr[n][0] === 'Q' ? 'مخرج' : 'ذاكرة'])]; };

const TRI = [0, 16, 32], trio = (x, y1, y2, on) => TRI.map(d => seg(x + d, y1, x + d, y2, on)).join('');
const poles = (x, y, on, n = 3) => TRI.slice(0, n).map(d => `<path${on ? ' class="lw on"' : ''} d="M${x + d} ${y + 24}L${on ? x + d : x + d - 10} ${on ? y : y + 5}"/>`).join('');
const fuse = x => TRI.map(d => `<rect class="box" x="${x + d - 5}" y="80" width="10" height="26"/>`).join(''), heat = (x, y) => `<rect class="box" x="${x - 10}" y="${y}" width="52" height="24"/><path d="M${x - 2} ${y + 16}h8v-8h10v8h8"/>`, mot = (x, y, on) => `<circle class="lamp${on ? ' lit g' : ''}" cx="${x}" cy="${y}" r="26"/>${tx(x, y - 1, 'M1', 'nm', 'middle')}${tx(x, y + 13, '3~', 'no', 'middle')}`;
const bus = W => ['L1', 'L2', 'L3'].map((t, i) => seg(30, 20 + i * 14, W - 8, 20 + i * 14, true) + tx(4, 24 + i * 14, t, 'no')).join(''), feed = x => TRI.map((d, j) => `<circle class="dot" cx="${x + d}" cy="${20 + j * 14}" r="3"/>${seg(x + d, 20 + j * 14, x + d, 130, true)}`).join('') + fuse(x);
const nm = (x, y, t) => tx(x - 16, y, t, 'nm', 'end'), ar = (x, y, t) => `<text class="cap" x="${x}" y="${y}" text-anchor="middle" direction="rtl">${esc(t)}</text>`;
/** دوائر قدرة لها توصيل خاص: ستار دلتا، والسرعتان، والفرملة، والتحويل بين مصدرين. */
function special(s) {
  const a = !!s.out.K1, b = !!s.out.K2, c = !!s.out.K3; let W = 380, H = 390, o = '';
  if (s.def.power === 'sd') {
    const run = a && (b || c); o = bus(W) + feed(70) + trio(200, 118, 130, true) + TRI.map((d, j) => seg(70 + d, 112 + j * 3, 200 + d, 112 + j * 3, true) + seg(200 + d, 112 + j * 3, 200 + d, 130, true)).join('') + poles(70, 130, a) + trio(70, 154, 190, a) + heat(70, 190) + trio(70, 214, 236, a) + mot(86, 262, run) + poles(200, 130, c);
    o += TRI.map((d, j) => seg(70 + d, 286, 70 + d, 320 + j * 9, run) + seg(200 + TRI[(j + 1) % 3], 154, 200 + TRI[(j + 1) % 3], 320 + j * 9, a && c) + seg(70 + d, 320 + j * 9, 310 + d, 320 + j * 9, run) + seg(310 + d, 320 + j * 9, 310 + d, 284, run)).join('') + poles(310, 260, b) + trio(310, 246, 260, b) + seg(310, 246, 342, 246, b) + nm(70, 146, 'K1') + nm(200, 146, 'K3') + nm(310, 276, 'K2') + nm(70, 206, 'F3') + nm(70, 98, 'FU1') + ar(216, 366, 'دلتا') + ar(326, 232, 'نقطة النجمة') + ar(86, 366, 'أطراف الملفات الستة');
  } else if (s.def.power === 'dahl') {
    o = bus(W) + feed(70) + feed(270) + poles(70, 130, a) + poles(270, 130, b) + trio(70, 154, 186, a) + trio(270, 154, 186, b) + heat(70, 186) + heat(270, 186) + TRI.map((d, j) => seg(70 + d, 210, 70 + d, 306, a || (b && c)) + seg(70 + d, 246 + j * 9, 162, 246 + j * 9, a || (b && c)) + seg(270 + d, 210, 270 + d, 246 + j * 9, b) + seg(212, 246 + j * 9, 270 + d, 246 + j * 9, b)).join('') + mot(187, 255, a || (b && c)) + poles(70, 306, c) + trio(70, 330, 344, c) + seg(70, 344, 102, 344, c) + nm(70, 146, 'K1') + nm(270, 146, 'K2') + nm(70, 322, 'K3') + nm(70, 202, 'F3') + nm(270, 202, 'F4') + ar(120, 238, '1U 1V 1W') + ar(250, 290, '2U 2V 2W') + ar(150, 344, 'جسر النجمة') + ar(86, 372, 'المنخفضة') + ar(286, 372, 'العالية');
  } else if (s.def.power === 'brake') {
    o = bus(W) + feed(70) + poles(70, 130, a) + trio(70, 154, 196, a) + heat(70, 196) + trio(70, 220, 262, a || b) + mot(86, 286, a) + [0, 16].map((d, j) => seg(70 + d, 114 + j * 6, 230 + d, 114 + j * 6, true) + seg(230 + d, 114 + j * 6, 230 + d, 130, true)).join('') + poles(230, 130, b, 2) + [0, 16].map((d, j) => seg(230 + d, 154, 230 + d, 178, b) + seg(230 + d, 212, 230 + d, 238 + j * 9, b) + seg(70 + d, 238 + j * 9, 230 + d, 238 + j * 9, b)).join('') + `<rect class="box" x="216" y="178" width="46" height="34"/><path d="M216 212L262 178M222 186q4 -5 8 0t8 0M242 204h14"/>` + nm(70, 146, 'K1') + nm(230, 146, 'K2') + nm(70, 212, 'F3') + ar(310, 198, 'مقوّم') + ar(86, 334, b ? 'يُفرمل' : 'المحرك'); H = 350;
  } else {
    const net = !!s.dev.P1, gen = !!s.dev.B1; W = 340; H = 320;
    o = trio(70, 40, 100, net) + trio(230, 74, 100, gen) + `<circle class="lamp${gen ? ' lit a' : ''}" cx="246" cy="50" r="24"/>` + tx(246, 55, 'G', 'nm', 'middle') + ar(86, 28, 'الشبكة') + ar(310, 54, 'المولد') + poles(70, 100, a) + poles(230, 100, b) + `<path class="dash" d="M108 113H214"/>` + ar(160, 104, 'قفل ميكانيكي') + TRI.map((d, j) => seg(70 + d, 124, 70 + d, 170 + j * 9, a || b) + seg(230 + d, 124, 230 + d, 170 + j * 9, a || b) + seg(70 + d, 170 + j * 9, 230 + d, 170 + j * 9, a || b) + seg(144 + d, 170 + j * 9, 144 + d, 236, a || b)).join('') + `<rect class="lamp${a || b ? ' lit g' : ''}" x="126" y="236" width="68" height="40"/>` + ar(160, 298, 'أحمال المبنى') + nm(70, 116, 'K1') + tx(274, 116, 'K2', 'nm');
  }
  return `<svg class="ladder power" viewBox="0 0 ${W} ${H}" style="--w:${W}px" direction="ltr" role="img" aria-label="دائرة القدرة">${o}</svg>`;
}
