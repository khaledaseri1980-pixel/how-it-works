// محرّك الدوائر: تحليل العقد (Nodal Analysis) في الزمن، مع نيوتن-رافسون للعناصر غير الخطية.
// لا يعتمد على المتصفح، لذلك يُختبر مباشرة في Node.

const VT = 0.02585;      // الجهد الحراري عند 300 كلفن
const WIRE_R = 1e-3;     // مقاومة قطعة السلك
const GMIN = 1e-9;

export const DEFAULTS = {
  wire: {},
  battery: { v: 12, rint: 0.01 },
  ac: { v: 12, f: 50, rint: 0.2 },             // v قيمة فعّالة RMS، وph تأخر الطور بالدرجات
  resistor: { r: 100 },
  lamp: { v: 12, pw: 5 },                        // القيم الاسمية
  capacitor: { c: 1e-3 },
  inductor: { l: 0.1, r: 1 },
  diode: { is: 1e-9, n: 1.8 },
  led: { is: 1.6e-19, n: 2, imax: 0.05 },
  nmos: { vt: 2, k: 0.5 },                        // g: موضع البوابة
  switch: { on: false },
  button: { nc: false },
  overload: { trip: false },
  coil: { r: 240, v: 24, delay: 0 },
  contact: { coil: 'K1', nc: false },
  fuse: { in: 1 },
  breaker: { in: 6, on: true },
  motor: { ra: 2, k: 0.05, j: 6e-4, b: 2.2e-5 }, // محرك تيار مستمر بمغناطيس دائم
  ammeter: {},
  voltmeter: { r: 1e7 },
  buzzer: { r: 150 },
  heater: { v: 12, pw: 18 },
};

const JUNCTION = new Set(['diode', 'led']), NONLINEAR = new Set([...JUNCTION, 'nmos']);
const key = (x, y) => x + ',' + y;

/** يحوّل تعريف JSON إلى قائمة عناصر؛ الأسلاك تُكتب مختصرة كمسارات متعددة النقاط. */
export function expand(def) {
  const parts = (def.parts || []).map(p => ({ ...DEFAULTS[p.t], ...p, p: [...p.p], s: {} }));
  let n = 0;
  for (const w of def.wires || []) {
    for (let i = 0; i + 3 < w.length; i += 2) {
      parts.push({ id: 'w' + ++n, t: 'wire', p: w.slice(i, i + 4), s: {} });
    }
  }
  return parts;
}

export class Circuit {
  constructor(def) {
    this.dt = def.dt || 1 / 600;
    this.speed = def.speed || 1;
    this.t = 0;
    this.parts = expand(def);
    this.build();
  }

  part(id) { return this.parts.find(p => p.id === id); }

  /** يبني العقد. تتصل الأسلاك عند الأطراف فقط؛ تقاطع سلكين بلا طرف ليس توصيلًا. */
  build() {
    const terminals = new Set();
    for (const { p } of this.parts) { terminals.add(key(p[0], p[1])); terminals.add(key(p[2], p[3])); }
    for (const { g } of this.parts) if (g) terminals.add(key(...g));
    const pts = [...terminals].map(k => k.split(',').map(Number));
    this.nodes = new Map();
    const node = (x, y) => {
      const k = key(x, y);
      if (!this.nodes.has(k)) this.nodes.set(k, this.nodes.size);
      return this.nodes.get(k);
    };
    this.els = [];
    this.f = 0;
    for (const part of this.parts) {
      const [x1, y1, x2, y2] = part.p;
      if (part.t === 'ac') this.f = part.f;
      part.els = [];
      let stops = [[x1, y1], [x2, y2]];
      if (part.t === 'wire') {
        const len2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
        const pos = ([x, y]) => ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / len2;
        stops = pts.filter(q => {
          const cross = (q[0] - x1) * (y2 - y1) - (q[1] - y1) * (x2 - x1);
          const u = pos(q);
          return Math.abs(cross) < 1e-9 && u >= 0 && u <= 1;
        }).sort((a, b) => pos(a) - pos(b));
      }
      for (let i = 0; i + 1 < stops.length; i++) {
        const el = { part, a: node(...stops[i]), b: node(...stops[i + 1]), from: stops[i], to: stops[i + 1], i: 0, v: 0, vd: 0 };
        if (part.g) { el.g = node(...part.g); el.vg = 0; }
        this.els.push(el); part.els.push(el);
      }
      part.u = 0; part.i = 0;
    }
    this.volt = new Float64Array(this.nodes.size);
    this.acc = null;
  }

  coilOn(name) {
    const c = this.parts.find(p => p.t === 'coil' && p.id === name);
    return !!(c && c.s.on);
  }

  /** هل العنصر موصل الآن؟ */
  closed(p) {
    switch (p.t) {
      case 'switch': return !!p.on;
      case 'button': return !!p.s.pressed !== !!p.nc;
      case 'overload': return !p.trip;
      case 'contact': return this.coilOn(p.coil) !== !!p.nc;
      case 'fuse': return !p.s.blown;
      case 'breaker': return !!p.on;
      case 'lamp': case 'led': return !p.s.burnt;
      default: return true;
    }
  }

  /** التيار من a إلى b = G·v + I0 ؛ تُرجع null عند الدائرة المفتوحة. */
  stamp(el) {
    const p = el.part, dt = this.dt;
    if (!this.closed(p)) return null;
    switch (p.t) {
      case 'battery': return [1 / p.rint, p.duty && this.t * p.f % 1 >= p.duty ? 0 : -p.v / p.rint]; // duty: مصدر نبضات
      case 'ac': return [1 / p.rint, -p.v * Math.SQRT2 * Math.sin(2 * Math.PI * p.f * this.t - (p.ph || 0) * Math.PI / 180) / p.rint];
      case 'resistor': return [1 / Math.max(p.r, 1e-3), 0];
      case 'lamp': case 'heater': return [p.pw / p.v ** 2, 0];
      case 'buzzer': return [1 / p.r, 0];
      case 'coil': return [1 / p.r, 0];
      case 'voltmeter': return [1 / p.r, 0];
      case 'capacitor': { const g = p.c / dt; return [g, -g * (p.s.vc || 0)]; }
      case 'inductor': { const k = p.l / dt, g = 1 / (p.r + k); return [g, g * k * (p.s.il || 0)]; }
      case 'motor': return [1 / p.ra, -p.k * (p.s.w || 0) / p.ra];
      case 'diode': case 'led': {
        const nvt = p.n * VT, e = Math.exp(el.vd / nvt);
        const g = p.is * e / nvt + GMIN, i = p.is * (e - 1) + GMIN * el.vd;
        return [g, i - g * el.vd];
      }
      case 'nmos': {
        // البوابة لا يمر فيها تيار، والتيار من المصرف إلى المصدر. دايود الجسم الداخلي غير ممثَّل
        const o = el.vg - p.vt, v = Math.max(0, el.vd);
        const [i, gd, gm] = o <= 0 ? [0, 0, 0] : v >= o ? [p.k / 2 * o * o, 0, p.k * o] : [p.k * (o * v - v * v / 2), p.k * (o - v), p.k * v];
        el.gm = gm;
        return [gd + GMIN, i - gd * el.vd];
      }
      default: return [1 / WIRE_R, 0];
    }
  }

  solve() {
    const n = this.nodes.size;
    const nonlinear = this.els.some(e => NONLINEAR.has(e.part.t));
    for (let it = 0; it < (nonlinear ? 100 : 1); it++) {
      const A = Array.from({ length: n }, () => new Float64Array(n + 1));
      const root = Int32Array.from({ length: n }, (_, i) => i);
      const find = i => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
      for (const el of this.els) {
        const s = el.st = this.stamp(el);
        if (!s || el.a === el.b) continue;
        const { a, b } = el;
        A[a][a] += s[0]; A[b][b] += s[0]; A[a][b] -= s[0]; A[b][a] -= s[0];
        A[a][n] -= s[1]; A[b][n] += s[1];
        root[find(a)] = find(b);
        if (el.g != null) {
          const { g, gm } = el, k = gm * el.vg;
          A[a][g] += gm; A[a][b] -= gm; A[b][g] -= gm; A[b][b] += gm; A[a][n] += k; A[b][n] -= k;
          A[g][g] += GMIN; A[b][b] += GMIN; A[g][b] -= GMIN; A[b][g] -= GMIN;   // تسريب ضئيل يحدد جهد بوابة غير موصولة
          root[find(g)] = find(b);
        }
      }
      // مرجع صفري واحد لكل جزء متصل
      for (let i = 0; i < n; i++) if (find(i) === i) { A[i].fill(0); A[i][i] = 1; }
      gauss(A, n, this.volt);
      let done = true;
      for (const el of this.els) {
        if (!NONLINEAR.has(el.part.t) || !el.st) continue;
        const v = this.volt[el.a] - this.volt[el.b];
        if (el.g != null) {
          const vg = this.volt[el.g] - this.volt[el.b], near = (x, old) => old + Math.max(-2, Math.min(2, x - old));
          if (Math.abs(vg - el.vg) > 1e-6 || Math.abs(v - el.vd) > 1e-6) done = false;
          el.vg = near(vg, el.vg); el.vd = near(v, el.vd); continue;
        }
        const lim = limitJunction(v, el.vd, el.part);
        if (Math.abs(lim - el.vd) > 1e-6) done = false;
        el.vd = lim;
      }
      if (done) break;
    }
    for (const el of this.els) {
      el.v = this.volt[el.a] - this.volt[el.b];
      el.i = el.st ? el.st[0] * el.v + el.st[1] : 0;
    }
  }

  step() {
    this.t += this.dt;
    this.solve();
    const dt = this.dt;
    for (const p of this.parts) {
      const el = p.els[0];
      if (!el) continue;
      const v = p.u = el.v, i = p.i = el.i, s = p.s;
      switch (p.t) {
        case 'capacitor': s.vc = v; break;
        case 'inductor': s.il = i; break;
        case 'motor': s.w = Math.max(-1e4, Math.min(1e4, (s.w || 0) + dt * (p.k * i - p.b * (s.w || 0)) / p.j)); s.ang = (s.ang || 0) + s.w * dt; break;
        case 'coil': {
          // يلتقط عند 75% من الجهد الاسمي ويفلت تحت 20% (نموذج مبسّط لملف تيار مستمر)
          const x = Math.abs(v) / p.v, pulled = s.pull ? x > 0.2 : x >= 0.75;
          s.held = pulled && s.pull ? (s.held || 0) + dt : 0;
          s.pull = pulled;
          s.on = pulled && s.held >= (p.delay || 0);
          break;
        }
        case 'fuse': case 'breaker': {
          // خاصية زمن-تيار عكسية: كلما زاد التيار قلّ زمن الفصل
          const r = Math.abs(i) / p.in;
          s.heat = Math.max(0, (s.heat || 0) + (r > (p.hold || 1.05) ? (r * r - 1) * (p.pace || 1) : -1) * dt);   // hold: أكبر تيار لا يفصل، وpace: سرعة التسخين
          if (s.heat > 1 || (p.t === 'breaker' && r > (p.snap || 5))) {
            s.heat = 0;
            if (p.t === 'fuse') s.blown = true; else { p.on = false; s.tripped = true; }
          }
          break;
        }
        case 'lamp': {
          s.over = v * i > 2.5 * p.pw ? (s.over || 0) + dt : 0;
          if (s.over > 0.3) s.burnt = true;
          break;
        }
        case 'led': {
          s.over = i > p.imax ? (s.over || 0) + dt : 0;
          if (s.over > 0.1) s.burnt = true;
          break;
        }
      }
    }
    if (this.f) this.measure();
  }

  /** القيم الفعّالة والقدرة المتوسطة لكل دورة تيار متردد. */
  measure() {
    const T = 1 / this.f;
    if (!this.acc || this.t - this.acc >= T - this.dt / 2) {
      for (const p of this.parts) {
        const m = p.m;
        if (m && m.n) p.rms = { v: Math.sqrt(m.v / m.n), i: Math.sqrt(m.i / m.n), p: m.p / m.n, avg: m.a / m.n };
        p.m = { n: 0, v: 0, i: 0, p: 0, a: 0 };
      }
      this.acc = this.t;
    }
    for (const p of this.parts) {
      const m = p.m; if (!m) continue;
      m.n++; m.v += p.u * p.u; m.i += p.i * p.i; m.p += p.u * p.i; m.a += p.u;
    }
  }

  run(seconds) { const n = Math.round(seconds / this.dt); for (let i = 0; i < n; i++) this.step(); return this; }

  /** أكبر تيار يخرج من مصدر، للكشف عن القصر. */
  shorted() {
    return this.parts.some(p => (p.t === 'battery' || p.t === 'ac') && Math.abs(p.i) > Math.max(1e-3, 0.2 * p.v / p.rint));
  }
}

function limitJunction(v, old, p) {
  const nvt = p.n * VT, crit = nvt * Math.log(nvt / (Math.SQRT2 * p.is));
  if (v > crit && Math.abs(v - old) > 2 * nvt) {
    if (old > 0) { const a = 1 + (v - old) / nvt; return a > 0 ? old + nvt * Math.log(a) : crit; }
    return nvt * Math.log(Math.max(v / nvt, 1e-9));
  }
  return v;
}

function gauss(A, n, x) {
  for (let c = 0; c < n; c++) {
    let m = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
    if (m !== c) [A[m], A[c]] = [A[c], A[m]];
    const P = A[c], d = P[c];
    if (!d) continue;
    for (let r = c + 1; r < n; r++) {
      const R = A[r]; if (!R[c]) continue;
      const k = R[c] / d;
      for (let j = c; j <= n; j++) R[j] -= k * P[j];
    }
  }
  for (let r = n - 1; r >= 0; r--) {
    let s = A[r][n];
    for (let j = r + 1; j < n; j++) s -= A[r][j] * x[j];
    x[r] = A[r][r] ? s / A[r][r] : 0;
  }
}
