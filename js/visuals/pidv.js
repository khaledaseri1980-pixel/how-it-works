// شاشة تشغيل وخزان ماء يسخن. حرك P وI وD وشاهد الحرارة تلحق بالهدف أو تتأرجح.
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

export default function () {
  const s = { p: 3, i: 0, d: 0, sp: 60 }; let H = [], T = 25, h = 25, I = 0, e0 = 0, u = 0, acc = 0, t = 0, cold = 0, dly = [];
  const reset = () => { H = []; T = 25; h = 25; I = 0; e0 = s.sp - 25; dly = []; cold = 0; };
  const el = board('شاشة تشغيل فيها منحنى الحرارة، وخزان له سخان', `
    <g data-part="hmi"><rect x="196" y="20" width="424" height="282" rx="12" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><rect x="210" y="34" width="396" height="254" rx="4" fill="var(--sheet)"/></g>
    <g data-part="trend"><path d="M222 230H594M222 62V230" stroke="var(--rule)" stroke-width="2"/><path class="spl" stroke="var(--ok,#1f9d61)" stroke-width="3" stroke-dasharray="9 7"/><path class="ul" stroke="var(--soft)" stroke-width="2"/><path class="pvl" stroke="var(--or)" stroke-width="4"/></g>
    <g data-part="face">${[['الهدف SP', 'v1', 284], ['القياس PV', 'v2', 408], ['الخرج OUT', 'v3', 532]].map(([n, c, x]) => `<text x="${x}" y="252" text-anchor="middle">${n}</text><text class="mid ${c}" x="${x}" y="280" text-anchor="middle"></text>`).join('')}</g>
    <g data-part="tank"><path d="M36 90V270H156V90" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><rect class="wt" x="39" y="120" width="114" height="147"/><path class="ht" d="M56 246q10 -20 20 0t20 0t20 0t20 0" stroke-width="7"/><path class="cd" d="M96 30V118" stroke="var(--blue)" stroke-width="9" stroke-dasharray="12 8"/></g>
    <g data-part="sensor"><path d="M132 60V170" stroke="var(--draw)" stroke-width="6"/><circle cx="132" cy="174" r="8" fill="var(--or)" stroke="var(--draw)" stroke-width="2"/><path class="wire" d="M132 60H196"/><path class="wire" d="M196 286H110V262"/></g>
    <text class="big m1" x="320" y="354" text-anchor="middle"></text><text class="mid m2" x="320" y="398" text-anchor="middle"></text>`);
  const mk = (n, k, a, b, c) => slider(n, '', a, b, c, s[k], v => { s[k] = +v; }), cp = mk('P الحاضر', 'p', 0, 20, 0.5), ci = mk('I الماضي', 'i', 0, 2, 0.05), cd = mk('D المستقبل', 'd', 0, 20, 1), cs = slider('الهدف', '°C', 35, 80, 5, s.sp, v => { s.sp = +v; });
  const ca = choice('جرّب', [['', 'من البداية'], ['c', 'صب ماء بارد']], '', v => { if (v) cold = 5; else reset(); ca.set(''); });
  reset();
  return {
    el, controls: [cp, ci, cd, cs, ca],
    set(o) { Object.assign(s, o); cp.set(s.p); ci.set(s.i); cd.set(s.d); cs.set(s.sp); reset(); if (o.cold) cold = 5; },
    frame(dt) {
      t += dt; acc += Math.min(dt, 0.1) * 6; const dT = 0.05;
      while (acc > dT) {
        acc -= dT; const pv = dly.length > 24 ? dly.shift() : (dly[0] ?? T), e = s.sp - pv, d = (e - e0) / dT; e0 = e; const raw = s.p * e + I + s.d * d; u = Math.max(0, Math.min(100, raw)); if (raw === u || (raw > 100) !== (e > 0)) I = Math.max(-100, Math.min(100, I + s.i * e * dT));
        h += (25 + u * 1.1 - h) * dT / 2.2; T += (h - T) * dT / 5; if (cold > 0) { cold -= dT; T -= dT * 4; } dly.push(T); H.push([T, u]); if (H.length > 1240) H.shift();
      }
      const Y = v => 230 - (v - 20) * 2.1, L = j => H.filter((_, i) => i % 10 === 0).map((q, i) => `${i ? 'L' : 'M'}${(222 + i * 3).toFixed(0)} ${(j ? 230 - q[1] * 0.45 : Y(q[0])).toFixed(1)}`).join('') || 'M0 0';
      put(el, '.pvl', { d: L(0) }); put(el, '.ul', { d: L(1) }); put(el, '.spl', { d: `M222 ${Y(s.sp)}H594` }); $('.wt', el).style.fill = `color-mix(in srgb,var(--bad) ${Math.round((T - 20) * 1.3)}%,var(--blue))`; $('.ht', el).style.stroke = `color-mix(in srgb,var(--bad) ${u.toFixed(0)}%,var(--steel))`; $('.cd', el).style.opacity = cold > 0 ? 1 : 0; put(el, '.cd', { 'stroke-dashoffset': (-t * 60 % 20).toFixed(1) });
      const w = H.slice(-400).map(q => q[0]), mx = Math.max(...w), mn = Math.min(...w), e = s.sp - T;
      const m = H.length < 300 ? ['يسخن الماء', 'راقب المنحنى البرتقالي يقترب من الأخضر'] : cold > 0 ? ['ماء بارد!', 'هل يعوض المتحكم؟'] : mx - mn > 5 && mx > s.sp + 1.5 && mn < s.sp ? ['يتأرجح', 'خفّض P أو I، أو زد D قليلًا'] : mx - mn < 2 && Math.abs(e) < 1 ? ['استقر على الهدف', 'هذا ما نريده'] : mx - mn < 2 && e > 1 ? ['توقف قبل الهدف', 'فرق ثابت. أضف قليلًا من I'] : ['يقترب', 'انتظر حتى يهدأ'];
      text(el, { '.v1': `${s.sp} °C`, '.v2': `${T.toFixed(1)} °C`, '.v3': `${u.toFixed(0)}%`, '.m1': m[0], '.m2': m[1] });
    },
  };
}
