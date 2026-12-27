// رسم مخططات التحكم برموزها: تلامس NO وNC، ورأس ضاغط، وأوفرلود، ومؤقت، وقاطع، وملف، ولمبة، وأرقام الأسلاك والأطراف.
import { M, T, bright, group, slab, v3, words } from './scene.js';

const L = 0.13, H = 0.6, mat = c => new T.MeshBasicMaterial({ color: c, toneMapped: false });

/** لوح المخطط عند X. show(nets, closed, on): أي رقم سلك حي، وأي تلامس مغلق، وأي ملف أو لمبة تعمل. */
export function sheet(S, X, w, h, y = 0.4) {
  // ألوان اللوح تتبع مظهر الموقع: فاتح أو داكن
  const lit = bright(), OFF = lit ? 0x94a1b2 : 0x64748b, LIVE = lit ? 0xd9301c : 0xff5a4a, BG = lit ? 0xffffff : 0x14202f, FILL = lit ? 0xdde6f1 : 0x2b3a50, ON = lit ? 0xffb45e : 0xc65a12, DAY = { '#e8eef7': '#16263b', '#aab6c8': '#46566b', '#ffc27a': '#9a4b00', '#ff8a8a': '#b3261e', '#7fe0a0': '#0f7a43', '#ffb3a8': '#b3261e' }, tone = c => lit && DAY[c] || c;
  const g = group(slab(w, h, 0.1, 0.4, lit ? mat(BG) : M.std(BG), [0, y, 0])), ink = mat(lit ? 0x16263b : 0xe8eef7), nets = { N: mat(lit ? 0x1f5fc4 : 0x3f7fe0) }, parts = {}, loads = {};
  g.position.set(X, 0, 0); S.add(g);
  const net = n => nets[n] || (nets[n] = mat(OFF)), hot = n => n[0] === 'P' ? (lit ? 0x9a5a22 : 0xd08a4e) : LIVE;   // أسلاك القدرة بنية
  /** قطعة مستقيمة بين نقطتين. */
  const line = (a, b, m = ink, to = g, z = 0.3, t = L) => { const dx = b[0] - a[0], dy = b[1] - a[1], o = new T.Mesh(new T.BoxGeometry(Math.hypot(dx, dy) + t, t, t), m); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); o.rotation.z = Math.atan2(dy, dx); to.add(o); return o; };
  const path = (pts, m, to, z) => pts.forEach((p, i) => { if (i) line(pts[i - 1], p, m, to, z); });
  const txt = (s, x, y, wd = 1.4, c = '#e8eef7', px = 128) => g.add(words(s, wd, [x, y, 0.45], tone(c), px)), small = (s, x, y) => txt(s, x + 0.08, y, 1.35, '#aab6c8', 96);   // small: أرقام الأطراف
  const disc = (x, y, r, m, z = 0.3) => { const o = new T.Mesh(new T.CircleGeometry(r, 32), m); o.position.set(x, y, z); g.add(o); return o; };
  const ring = (x, y, r, arc = Math.PI * 2, turn = 0) => { const o = new T.Mesh(new T.TorusGeometry(r, L / 2, 8, 32, arc), ink); o.position.set(x, y, 0.32); o.rotation.z = turn; g.add(o); };
  return {
    wire(n, ...pts) { path(pts, net(n)); },
    dot(n, x, y) { disc(x, y, 0.17, net(n), 0.4); },
    /** طرف مصدر: دائرة صغيرة باسمها. */
    end(s, x, y) { ring(x, y, 0.22); txt(s, x - 0.75, y, 1.1, '#e8eef7', 96); },
    num(s, x, y) { g.add(slab(0.95, 0.82, 0.04, 0.14, mat(lit ? 0xf6e4e1 : 0x2c3f59), [x, y, 0.24])); txt(s, x, y, 1.4, '#ffb3a8', 96); },
    /** تلامس من y+0.6 إلى y−0.6. kind: ‏no أو nc. act: ‏push أو heat أو delay أو limit (نهاية مشوار) أو cut (قاطع). */
    contact(id, x, y, { kind = 'no', act, name, hue = '#e8eef7', t = [] } = {}) {
      const nc = kind === 'nc', arm = group(), head = group(), len = nc ? 1.35 : 2 * H; line([0, 0], [0, len], ink, arm, 0); arm.position.set(x, y - H, 0.34); g.add(arm, head);
      if (nc) line([x, y + H], [x + 0.62, y + H]);
      if (act === 'cut') { line([x - 0.22, y + H - 0.22], [x + 0.22, y + H + 0.22]); line([x - 0.22, y + H + 0.22], [x + 0.22, y + H - 0.22]); }
      else if (act) {
        const to = x - (nc ? -0.1 : 0.3);   // منتصف الذراع
        if (act === 'limit') { path([[to, y + 0.02], [to - 0.62, y + 0.42], [to - 0.62, y - 0.38], [to, y + 0.02]], mat(new T.Color(tone(hue))), head); }
        else if (act === 'delay') { [0.1, -0.1].forEach(d => line([x - 1.15, y + d], [to, y + d], ink, head)); ring(x - 0.85, y, 0.42, Math.PI, Math.PI / 2); }
        else { for (let a = x - 1.4; a < to - 0.1; a += 0.34) line([a, y], [Math.min(a + 0.18, to), y], ink, head); const c = mat(new T.Color(tone(hue))); if (act === 'push') path([[x - 1.2, y + 0.4], [x - 1.42, y + 0.4], [x - 1.42, y - 0.4], [x - 1.2, y - 0.4]], c, head); else path([[x - 1.42, y], [x - 1.42, y + 0.42], [x - 1.8, y + 0.42], [x - 1.8, y - 0.42], [x - 2.15, y - 0.42], [x - 2.15, y]], c, head); }
      }
      if (name) txt(name, x - (act ? 1.6 : 1.15), y - (act && act !== 'cut' ? 0.82 : 0), 2.2, hue, 210);
      t.forEach((s, i) => small(s, x + (nc ? 1.2 : 0.95) + (s.length > 1 ? 0.1 : 0), y + (i ? -0.62 : 0.62)));
      parts[id] = { nc, arm, head, act };
    },
    /** ملف من y+0.6 إلى y−0.6. delay: ملف مؤقت بتأخير التوصيل. */
    coil(id, x, y, name, { delay } = {}) {
      g.add(slab(2.2, 1.2, 0.08, 0.05, ink, [x, y, 0.22])); const fill = mat(FILL); g.add(slab(1.96, 0.96, 0.08, 0.04, fill, [x, y, 0.3]));
      if (delay) { g.add(slab(0.55, 1.2, 0.08, 0.02, ink, [x - 1.37, y, 0.3])); line([x - 1.6, y - 0.55], [x - 1.14, y + 0.55], mat(BG), g, 0.42, 0.07); line([x - 1.6, y + 0.55], [x - 1.14, y - 0.55], mat(BG), g, 0.42, 0.07); }
      txt(name, x, y, 1.6); ['A1', 'A2'].forEach((s, i) => small(s, x + 1.6, y + (i ? -0.62 : 0.62)));
      loads[id] = v => fill.color.set(v ? ON : FILL);
    },
    /** حساس تقارب: مربع فيه رمزه، من y+1.2 إلى y−1.2، وخرجه من يمينه. kind: ‏0 حثي، 1 سعوي. */
    sensor(id, x, y, name, kind) {
      const fill = mat(FILL), r = 1.2, d = 0.62, cy = y - 0.3; g.add(slab(2.4, 2.4, 0.08, 0.05, ink, [x, y, 0.2]), slab(2.14, 2.14, 0.08, 0.04, fill, [x, y, 0.27])); txt(name, x, y + 0.72, 1.3);
      path([[x, cy + d], [x + d, cy], [x, cy - d], [x - d, cy], [x, cy + d]], ink, g, 0.42);
      if (kind) [-0.12, 0.12].forEach(q => line([x + q, cy - 0.25], [x + q, cy + 0.25], ink, g, 0.42, 0.08)); else [-0.2, 0, 0.2].forEach(q => { const o = new T.Mesh(new T.TorusGeometry(0.1, 0.035, 6, 16, Math.PI), ink); o.position.set(x + q, cy - 0.04, 0.42); g.add(o); });
      loads[id] = v => fill.color.set(v ? ON : FILL);
    },
    /** لمبة بيان من y+0.7 إلى y−0.7. */
    lamp(id, x, y, name, on, off) {
      if (lit) off = new T.Color(on).lerp(new T.Color(0xffffff), 0.8);
      const m = mat(off); disc(x, y, 0.7, m); ring(x, y, 0.7); line([x - 0.48, y - 0.48], [x + 0.48, y + 0.48]); line([x - 0.48, y + 0.48], [x + 0.48, y - 0.48]);
      txt(name, x - 1.75, y, 2, '#e8eef7', 200); ['X1', 'X2'].forEach((s, i) => small(s, x + 1, y + (i ? -0.85 : 0.85)));
      loads[id] = v => m.color.set(v ? on : off);
    },
    txt,
    /** وصلة ميكانيكية متقطعة بين أقطاب القاطع أو الكونتاكتور. */
    link(a, b, y) { for (let x = a; x < b; x += 0.34) line([x, y], [Math.min(x + 0.18, b), y]); },
    /** محرك ثلاثي الأطوار. */
    motor(id, x, y, name) { const m = mat(FILL); disc(x, y, 1.35, m, 0.28); ring(x, y, 1.35); txt(name, x, y + 0.3, 1.7); txt('3~', x, y - 0.55, 1.2); loads[id] = v => m.color.set(v ? ON : FILL); },
    /** سخّان الأوفرلود على قطب واحد، من y+0.6 إلى y−0.6. */
    heater(n, x, y) { path([[x, y + 0.6], [x, y + 0.3], [x + 0.35, y + 0.3], [x + 0.35, y - 0.3], [x, y - 0.3], [x, y - 0.6]], net(n)); },
    show(live, closed = {}, on = {}) {
      Object.entries(nets).forEach(([n, m]) => { if (n !== 'N') m.color.set(live[n] ? hot(n) : OFF); });
      Object.entries(parts).forEach(([id, p]) => { const c = !!closed[id]; p.arm.rotation.z = p.nc ? (c ? -0.44 : -0.72) : c ? 0 : 0.52; p.head.position.x = p.act === 'push' && c !== p.nc ? 0.2 : 0; });
      Object.entries(loads).forEach(([id, f]) => f(on[id]));
    },
    p: (x, y) => v3(X + x, y, 1),
  };
}

/** مخطط دائرة القدرة على يسار مخطط التحكم: القاطع الثلاثي، فالكونتاكتور، فالأوفرلود إن وُجد، فالمحرك. show(on): أي كونتاكتور جاذب. */
export function power(S, X, cw, h, y, names, over) {
  const two = names.length > 1, w = two ? 10 : 6.6, d = sheet(S, X - cw / 2 - w / 2 - 0.3, w, h, y), top = y + h / 2, P = [-1, 0, 1], C = two ? [-2.4, 2.4] : [0], qx = C[0];
  const yq = top - 3.6, bus = top - 5.4, yk = y - 0.2, yf = y - 3.6, ym = y - h / 2 + 2.8;
  d.txt('دائرة القدرة', 0, top - 0.8, 4.6, '#ffc27a', 300);
  P.forEach((p, i) => { const x = qx + p; d.txt(`L${i + 1}`, x, top - 1.8, 0.95, '#e8eef7', 96); d.wire('PS', [x, top - 2.3], [x, yq + 0.6]); d.contact(`q${i}`, x, yq, { act: 'cut' });
    d.wire('PS', [x, yq - 0.6], [x, bus - i * 0.45]); if (two) { d.wire('PS', [x, bus - i * 0.45], [C[1] + p, bus - i * 0.45], [C[1] + p, yk + 0.6]); d.dot('PS', x, bus - i * 0.45); }
    d.wire('PS', [x, bus - i * 0.45], [x, yk + 0.6]); });
  d.link(qx - 1, qx + 1, yq); d.txt('Q', qx - 2, yq, 1.2);
  C.forEach((c, m) => { const n = `P${m}`; d.link(c - 1, c + 1, yk); d.txt(names[m], c - 1.7, yk, 1.3, '#ffc27a', 110);
    P.forEach((p, i) => { const x = c + p; d.contact(`k${m}${i}`, x, yk); if (over) { d.wire(n, [x, yk - 0.6], [x, yf + 0.6]); d.heater(n, x, yf); d.wire(n, [x, yf - 0.6], [x, ym + 2]); } else d.wire(n, [x, yk - 0.6], [x, ym + 2]);
      d.wire(n, [x, ym + 2], [c + p * 0.55, ym + 1.2]); d.txt(['U1', 'V1', 'W1'][i], x + 0.05, ym + 2.7 - (i === 1 ? 0.75 : 0), 1.1, '#aab6c8', 96); });
    if (over) d.txt('F2', c - 1.75, yf, 1.2, '#ffc27a', 96);
    d.motor(`m${m}`, c, ym, two ? `M${m + 1}` : 'M'); });
  return { w: w + 0.3, show(on) { const c = {}, l = {}, live = { PS: 1 }; [0, 1, 2].forEach(i => { c[`q${i}`] = 1; on.forEach((v, m) => { c[`k${m}${i}`] = v; }); }); on.forEach((v, m) => { l[`m${m}`] = v; live[`P${m}`] = v; }); d.show(live, c, l); } };
}
