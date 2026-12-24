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
  const on = s.closed(k), t = k.n[0] === 'T' && s.def.timers[k.n], field = !isOut(k.n), m = y + 33, [a, b] = num(k);
  const arm = k.nc ? (on ? `L${x + 9} ${y + 15}` : `L${x + 19} ${y + 24}`) : on ? `L${x} ${y + 18}` : `L${x - 14} ${y + 21}`;
  const arc = !t ? '' : `<path d="M${x - 5} ${m - 2}H${x - 20}M${x - 5} ${m + 2}H${x - 20}"/>` + (t.on ? `<path d="M${x - 17} ${m - 9}q-10 9 0 18"/>` : '') + (t.off ? `<path d="M${x - 24} ${m - 9}q10 9 0 18"/>` : '');
  return `<g class="lc${on ? ' shut' : ''}${field ? ' field' : ''}" data-d="${k.n}"${field ? ` tabindex="0" role="button" aria-label="${esc(`${k.n} ${s.def.names[k.n] || ''}`)}"` : ''}><rect class="hit" x="${x - (field ? 74 : 40)}" y="${y + 6}" width="${field ? 92 : 60}" height="54" rx="8"/>
    ${seg(x, y, x, y + 18, live)}${seg(x, y + 46, x, y + H, on && live)}${k.nc ? `<path d="M${x} ${y + 18}H${x + 13}"/>` : ''}<path class="arm" d="M${x} ${y + 46}${arm}"/>${field ? hand(k.n, x + (k.nc ? 9 : 0), m) : arc}
    ${tx(x - (field ? 56 : t ? 28 : 18), m + 5, k.n, 'nm', 'end')}${tx(x + 5, y + 12, a, 'no')}${tx(x + 5, y + 60, b, 'no')}</g>`;
}
function coil(s, n, x, y, live) {
  const on = !!s.out[n], p = live, t = n[0] === 'T' && s.def.timers[n];
  const body = n[0] === 'H' ? `<circle class="lamp${on ? ` lit ${s.def.lamps?.[n] || 'g'}` : ''}" cx="${x}" cy="${y + 26}" r="12"/><path d="M${x - 8.5} ${y + 17.5}l17 17m0 -17l-17 17"/>`
    : `<rect class="box${p ? ' lit' : ''}" x="${x - 20}" y="${y + 14}" width="40" height="24"/>` + (t ? `<rect${t.off && !t.on ? ' class="full"' : ''} x="${x - 33}" y="${y + 14}" width="13" height="24"/>` + (t.on ? `<path d="M${x - 33} ${y + 14}l13 24m0 -24l-13 24"/>` : '') : '') + (n[0] === 'Y' ? `<path d="M${x - 20} ${y + 38}L${x + 20} ${y + 14}"/>` : '');
  return `<g class="lo" data-d="${n}"><rect class="hit" x="${x - 34}" y="${y + 6}" width="58" height="42" rx="8"/>${seg(x, y, x, y + (n[0] === 'H' ? 14 : 14), p)}<path class="nw" d="M${x} ${y + 38}V${y + 58}"/>${body}${tx(x - (t ? 38 : n[0] === 'H' ? 16 : 24), y + 25, n, 'nm', 'end')}${t ? tx(x - 38, y + 39, [t.on, t.off].filter(Boolean).join('/') + ' s', 'no', 'end') : ''}${n[0] === 'H' ? '' : tx(x + 5, y + 10, 'A1', 'no') + tx(x + 5, y + 50, 'A2', 'no')}</g>`;
}

export function ladder(s) {
  const num = numberer(s), rail = 26; let o = '', x = 96, y = rail;
  // العناصر المشتركة في العمود الأول
  let on = true, tapY = 0, tapOn = false;
  const any = s.rungs.some(r => !r.top && s.feed(r) && s.pass(r.path)); // 2 تعني تيارًا يمر فعلًا، لا جهدًا فقط
  s.main.forEach(([[k]], i) => { o += contact(s, k, x, y, on && (any ? 2 : 1), num); on &&= s.closed(k); y += H; if (!i) { tapY = y; tapOn = on; } });
  const bus = y, rows = r => r.path.reduce((a, g) => a + Math.max(...g.map(b => b.length)), 0);
  const ends = s.rungs.map(r => (r.top ? tapY : bus) + 14 + rows(r) * H + (r.path.some(g => g.length > 1) ? 6 : 0)), base = Math.max(...ends) + 16, N = base + 58;
  const cols = []; let left = x;
  s.rungs.forEach((r, i) => {
    const first = Math.max(...r.path.map(g => wide(g[0])), r.outs[0][0] === 'T' ? 66 : 46); if (i) x = left + first + 14;
    const feed = r.top ? tapOn : on, y0 = r.top ? tapY : bus, P = feed && s.pass(r.path) ? 2 : 1; r.x = x; let right = x + 20, lv = feed, q = y0 + 14;
    o += seg(x, y0, x, q, feed && P);
    for (const g of r.path) {
      const h = Math.max(...g.map(b => b.length)) * H, out = g.some(b => b.every(k => s.closed(k))); let bx = x;
      g.forEach((b, j) => {
        if (j) { bx += wide(b) + 16; o += seg(bx - wide(b) - 16, q, bx, q, lv) + seg(bx - wide(b) - 16, q + h, bx, q + h, lv && out); }
        const go = P === 2 && b.every(k => s.closed(k)) ? 2 : 1; let l = lv, by = q; for (const k of b) { o += contact(s, k, bx, by, l && go, num); l &&= s.closed(k); by += H; }
        if (by < q + h) o += seg(bx, by, bx, q + h, l);
        right = Math.max(right, bx + 22);
      });
      if (g.length > 1) o += `<circle class="dot" cx="${x}" cy="${q}" r="3"/><circle class="dot" cx="${x}" cy="${q + h}" r="3"/>`;
      lv &&= out; q += h;
    }
    o += seg(x, q, x, base, lv && P); let ox = x;
    r.outs.forEach((n, j) => { if (j) { const w = n[0] === 'T' ? 92 : n[0] === 'H' ? 62 : 72; o += seg(ox, base - 8, ox + w, base - 8, lv && P) + seg(ox + w, base - 8, ox + w, base, lv && P); ox += w; } o += coil(s, n, ox, base, lv && P); });
    right = Math.max(right, ox + 26); cols.push([i ? left : 8, right + 6, r.cap]); left = right + 6;
  });
  const W = Math.max(left + 8, 330), last = s.rungs.filter(r => !r.top).at(-1), tops = s.rungs.filter(r => r.top);
  o += seg(96, bus, last.x, bus, on) + s.rungs.slice(1).filter(r => r !== last && !r.top).map(r => `<circle class="dot" cx="${r.x}" cy="${bus}" r="3"/>`).join('');
  if (tops.length) o += seg(96, tapY, tops.at(-1).x, tapY, tapOn) + `<circle class="dot" cx="96" cy="${tapY}" r="3"/>`;
  // أسماء الأعمدة على سطرين
  const cap = (t, x1, x2, yy) => { const w = t.split(' '), max = Math.max(9, (x2 - x1) / 7.2), l = ['']; for (const q of w) (l.at(-1) + q).length > max && l.at(-1) ? l.push(q) : l[l.length - 1] += (l.at(-1) ? ' ' : '') + q; return l.map((z, i) => `<text x="${(x1 + x2) / 2}" y="${yy + i * 14}" class="cap" direction="rtl" text-anchor="middle">${esc(z)}</text>`).join(''); };
  o += cols.map(([a, b, t], i) => `<rect class="cell" x="${a}" y="${N + 12}" width="${b - a}" height="20"/>${tx((a + b) / 2, N + 26, i + 1, 'nm', 'middle')}${cap(t, a, b, N + 48)}`).join('');
  return `<svg class="ladder" viewBox="0 0 ${W} ${N + 84}" style="--w:${W}px" direction="ltr" role="group" aria-label="${esc('دائرة التحكم: ' + s.def.t)}">${seg(40, rail, W - 14, rail, true)}${tx(14, rail + 5, 'L1', 'nm')}<path class="nw" d="M40 ${N}H${W - 14}"/>${tx(18, N + 5, 'N', 'nm')}${o}</svg>`;
}

/** دائرة القدرة: لكل محرك قاطع وكونتاكتور وحماية حرارية. المحرك الذي يعكس له كونتاكتوران يبدّلان طورين. */
export function powerMap(s) {
  let o = '', x = 70; const P = [0, 16, 32], pole = (cx, y, on) => `<path${on ? ' class="lw on"' : ''} d="M${cx} ${y + 24}L${on ? cx : cx - 10} ${on ? y + 4 : y + 6}"/>`;
  s.def.loads.forEach(([ks, m, name, f], i) => {
    const two = ks.split('/'), a = !!s.out[two[0]], b = !!s.out[two[1]], run = (a || b), k = two.length > 1 ? 104 : 0;
    P.forEach((d, j) => {
      const c = x + d; o += `<circle class="dot" cx="${c}" cy="${20 + j * 14}" r="3"/>` + seg(c, 20 + j * 14, c, 80, true) + `<rect class="box" x="${c - 5}" y="80" width="10" height="26"/>` + seg(c, 80, c, 130, true) + pole(c, 130, a) + seg(c, 154, c, 196, a || b) + seg(c, 220, c, 252, run);
      if (k) { o += seg(c, 114 + j * 5, c + k, 114 + j * 5, true) + seg(c + k, 114 + j * 5, c + k, 130, true) + pole(c + k, 130, b) + seg(c + k, 154, c + k, 164 + (2 - j) * 7, run) + seg(c + k, 164 + (2 - j) * 7, x + P[2 - j], 164 + (2 - j) * 7, run); }
    });
    const heat = m[0] === 'E'; if (heat) o += P.map(d => seg(x + d, 196, x + d, 220, run)).join('') + `<rect class="lamp${run ? ' lit a' : ''}" x="${x - 12}" y="252" width="56" height="40"/>`; else o += `<rect class="box" x="${x - 10}" y="196" width="52" height="24"/><path d="M${x - 2} 212h8v-8h10v8h8"/><circle class="lamp${run ? ' lit g' : ''}" cx="${x + 16}" cy="274" r="24"/>` + tx(x + 16, 272, m, 'nm', 'middle') + tx(x + 16, 286, '3~', 'no', 'middle');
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
export function nema(s) {
  const CW = 84, RH = 62, hdr = s.main; let o = '', y = 40, line = 1;
  const el = (k, x, y, lv) => {
    const on = s.closed(k), f = !isOut(k.n), t = k.n[0] === 'T', a = x + 32, b = x + 52, btn = /^S/.test(k.n), arm = f && !btn && k.n[0] !== 'F';
    const g = btn ? `<circle cx="${a}" cy="${y}" r="3.500"/><circle cx="${b}" cy="${y}" r="3.500"/>` + (k.nc ? `<path class="arm" d="M${a - 5} ${y + (on ? 5 : 12)}H${b + 5}M${(a + b) / 2} ${y + (on ? 5 : 12)}V${y - 13}"/>` : `<path class="arm" d="M${a - 5} ${y - (on ? 5 : 11)}H${b + 5}M${(a + b) / 2} ${y - (on ? 5 : 11)}V${y - 20}"/>`)
      : arm ? `<circle cx="${a}" cy="${y}" r="3.500"/><circle cx="${b}" cy="${y}" r="3.500"/><path class="arm" d="M${a + 3} ${y}L${b + 4} ${on ? y - 4 : y + (k.nc ? -13 : 12)}"/>`
        : `<path class="arm" d="M${a + 4} ${y - 11}v22M${b - 4} ${y - 11}v22${k.nc ? `M${a} ${y + 11}L${b} ${y - 11}` : ''}"/>`;
    const e = f && !btn && !arm || !f ? 4 : -3.5;
    return `<g class="lc${on ? ' shut' : ''}${f ? ' field' : ''}" data-d="${k.n}"${f ? ` tabindex="0" role="button" aria-label="${esc(`${k.n} ${s.def.names[k.n] || ''}`)}"` : ''}><rect class="hit" x="${x + 6}" y="${y - 28}" width="${CW - 12}" height="50" rx="8"/>${seg(x, y, a + e, y, lv)}${seg(b - e, y, x + CW, y, on && lv)}${g}${tx(x + 42, y + 26, k.n + (t ? (!s.def.timers[k.n].on === k.nc ? ' TC' : ' TO') : k.n === 'F1' ? '' : k.n[0] === 'F' ? ' OL' : ''), 'nm', 'middle')}</g>`;
  };
  const cols = Math.max(...s.rungs.map(r => r.path.reduce((a, g) => a + Math.max(...g.map(b => b.length)), 0)), hdr.length), W = 60 + cols * CW + 130, X0 = 40, XN = W - 24;
  // الحماية المشتركة في الدرجة الأولى، وبعدها خط يغذي بقية الدرجات
  let on = true, x = X0, tap = 0, tapOn = 0; const rails = [], any = s.rungs.some(r => !r.top && s.feed(r) && s.pass(r.path));
  hdr.forEach(([[k]], i) => { o += el(k, x, y, on && (any ? 2 : 1)); on &&= s.closed(k); x += CW; if (!i) { tap = x; tapOn = on; } });
  o += tx(8, y + 5, 'L1', 'nm') + tx(XN - 4, 22, 'N', 'nm');
  const yTop = y, drop = y + 34; o += seg(x, y, x, drop, on) + seg(X0, drop, x, drop, on); y = drop + 34; const tops = s.rungs.filter(r => r.top);
  for (const r of [...s.rungs.filter(r => !r.top), ...tops]) {
    let lv = r.top ? tapOn : on, h = 1, q = X0; const y0 = y, P = lv && s.pass(r.path) ? 2 : 1;
    if (r.top && r === tops[0]) y += 6;
    rails.push([r, y]);
    for (const g of r.path) {
      const w = Math.max(...g.map(b => b.length)) * CW, out = g.some(b => b.every(k => s.closed(k))); h = Math.max(h, g.length);
      g.forEach((b, j) => { const yy = y + j * RH; const go = P === 2 && b.every(k => s.closed(k)) ? 2 : 1; let l = lv, c = q; if (j) o += seg(q, yy - RH, q, yy, lv) + seg(q + w, yy - RH, q + w, yy, lv && out); for (const k of b) { o += el(k, c, yy, l && go); l &&= s.closed(k); c += CW; } if (c < q + w) o += seg(c, yy, q + w, yy, l && go); });
      lv &&= out; q += w;
    }
    const cx = XN - 62; o += seg(q, y, cx, y, lv && P);
    r.outs.forEach((n, j) => {
      const yy = y + j * 46, lit = !!s.out[n]; if (j) o += seg(cx - 34, yy - 46, cx - 34, yy, lv && P) + seg(cx - 34, yy, cx, yy, lv && P);
      o += `<g class="lo" data-d="${n}"><circle class="${n[0] === 'H' ? `lamp${lit ? ` lit ${s.def.lamps?.[n] || 'g'}` : ''}` : `box${lv ? ' lit' : ''}`}" cx="${cx + 16}" cy="${yy}" r="16"/>${n[0] === 'H' ? `<path d="M${cx + 1} ${yy - 15}l5 5M${cx + 31} ${yy - 15}l-5 5M${cx + 1} ${yy + 15}l5 -5M${cx + 31} ${yy + 15}l-5 -5"/>` : ''}<path class="nw" d="M${cx + 32} ${yy}H${XN}"/>${tx(cx + 16, yy + 5, n, 'nm', 'middle')}</g>`;
    });
    o += tx(XN + 6, y + 4, line++, 'no'); y = y0 + Math.max(h * RH, r.outs.length * 46) + 14 + (r.top && r === tops[0] ? 6 : 0);
  }
  const main = rails.filter(([r]) => !r.top), last = main.at(-1)[1], tp = rails.filter(([r]) => r.top);
  o = seg(X0, drop, X0, last, on) + (tp.length ? seg(tap, yTop, tap, yTop - 26, tapOn) + seg(tap, yTop - 26, 30, yTop - 26, tapOn) + seg(30, yTop - 26, 30, tp.at(-1)[1], tapOn) + tp.map(([, q]) => seg(30, q, X0, q, tapOn)).join('') : '') + seg(26, yTop, X0, yTop, true) + `<path class="nw" d="M${XN} 28V${rails.at(-1)[1] + 46}"/>` + o;
  return `<svg class="ladder" viewBox="0 0 ${W} ${y}" style="--w:${W}px" direction="ltr" role="group" aria-label="${esc('السلم الأمريكي: ' + s.def.t)}">${o}</svg>`;
}
