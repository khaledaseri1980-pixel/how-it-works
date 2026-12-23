// ملف رئيسي وحده يعطي مجالًا ينبض. الملف المساعد مع مكثف يجعله يدور، ومفتاح الطرد يفصله قرب 75% من السرعة.
import { $, choice } from '../ui.js';
import { TAU, board, cos, curve, put, sin, text } from './kit.js';

const C = [170, 170], NS = 1800, G = { x: 370, y: 100, w: 240, h: 56 };
export default function () {
  const s = { on: true, cap: true, push: false };
  let t = 0, n = 0, a = 0;
  const pole = (x, y, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${h ? 74 : 40}" height="${h ? 40 : 74}" rx="5" fill="var(--copper)" stroke="var(--draw)" stroke-width="2"/>`;
  const el = board('محرك أحادي الطور: ملف رئيسي وملف مساعد مع مكثف ومجال في الوسط', `
    <g data-part="stator"><circle class="frame" cx="${C[0]}" cy="${C[1]}" r="152"/><circle class="gap" cx="${C[0]}" cy="${C[1]}" r="136"/></g>
    <g data-part="main">${pole(133, 40, 1, 'mp')}${pole(133, 260, 1, 'mp')}</g><g data-part="aux">${pole(40, 133, 0, 'xp')}${pole(260, 133, 0, 'xp')}</g>
    <g data-part="rotor"><circle class="rcore" cx="${C[0]}" cy="${C[1]}" r="78"/><g class="rt">${[...Array(8)].map((_, k) => `<circle class="shaft" cx="${(C[0] + 64 * cos(k * TAU / 8)).toFixed(1)}" cy="${(C[1] + 64 * sin(k * TAU / 8)).toFixed(1)}" r="7"/>`).join('')}<path d="M${C[0]} ${C[1]}V${C[1] - 40}" stroke="var(--draw)" stroke-width="5"/></g><circle class="shaft" cx="${C[0]}" cy="${C[1]}" r="12"/></g>
    <g data-part="field"><path class="tr" stroke="var(--blue)" stroke-width="2.5" stroke-dasharray="6 7"/><path class="fv" stroke="var(--blue)" stroke-width="8"/></g>
    <g data-part="waves" class="waves"><path class="ax" d="M${G.x} 34V166M${G.x} ${G.y}H${G.x + G.w}"/><path class="w c1" stroke="var(--or)"/><path class="w c2" stroke="var(--blue)"/><text class="sm" x="${G.x}" y="190">برتقالي: الرئيسي، أزرق: المساعد</text></g>
    <g data-part="capacitor"><path class="wire" d="M380 240H424M440 240H484M424 220V260M440 220V260"/><text class="sm" x="432" y="288" text-anchor="middle">مكثف</text></g>
    <g data-part="centrifugal"><path class="wire" d="M534 240H590"/><path class="sw" stroke="var(--draw)" stroke-width="4"/><circle class="term" cx="484" cy="240" r="6"/><circle class="term" cx="534" cy="240" r="6"/><text class="sm" x="520" y="288" text-anchor="middle">مفتاح طرد</text></g>
    <text class="big nn" x="370" y="340"></text><text class="mid st" x="30" y="374"></text><text class="mid s2" x="30" y="408"></text>`);
  const co = choice('الكهرباء', [[true, 'تعمل'], [false, 'مقطوعة']], s.on, v => { s.on = v === 'true'; }), cc = choice('مكثف البدء', [[true, 'سليم'], [false, 'تالف']], s.cap, v => { s.cap = v === 'true'; }), cp = choice('العمود', [[false, 'اتركه'], [true, 'ادفعه بيدك']], s.push, v => { s.push = v === 'true'; if (s.push) n = Math.max(n, 260); });
  return {
    el, controls: [co, cc, cp],
    set(o) { Object.assign(s, o); if (o.n0 != null) n = o.n0; if (s.push) n = Math.max(n, 260); co.set(s.on); cc.set(s.cap); cp.set(s.push); },
    frame(dt) {
      t += dt; const aux = s.on && s.cap && n < 0.75 * NS, end = !s.on ? 0 : aux || n > 120 ? 1740 : 0; n += (end - n) * Math.min(1, dt * (s.on ? 0.7 : 0.9)); if (n < 2) n = 0;
      a += n / NS * 3 * dt; const w = t * 3, m = s.on ? cos(w) : 0, x = aux ? sin(w) : 0, B = 62;
      put(el, '.fv', { d: s.on ? `M${C}L${(C[0] + B * x).toFixed(1)} ${(C[1] - B * m).toFixed(1)}` : '' }); put(el, '.tr', { d: !s.on ? '' : aux ? `M${C[0] - B} ${C[1]}a${B} ${B} 0 1 1 ${2 * B} 0a${B} ${B} 0 1 1 ${-2 * B} 0` : `M${C[0]} ${C[1] - B}V${C[1] + B}` });
      put(el, '.rt', { transform: `rotate(${(a * 360 / TAU % 360).toFixed(1)} ${C})` }); el.querySelectorAll('.mp').forEach(q => { q.style.opacity = 0.35 + 0.65 * Math.abs(m); }); el.querySelectorAll('.xp').forEach(q => { q.style.opacity = 0.2 + 0.8 * Math.abs(x); });
      put(el, '.c1', { d: curve(G.x, G.y, G.w, s.on ? G.h : 0, u => cos(w + u * 2 * TAU)) }); put(el, '.c2', { d: curve(G.x, G.y, G.w, aux ? G.h : 0, u => -sin(w + u * 2 * TAU)) });
      put(el, '.sw', { d: n < 0.75 * NS ? 'M484 240H534' : 'M484 240L528 216' }); $('[data-part=capacitor]', el).style.opacity = s.cap ? 1 : 0.3;
      text(el, { '.nn': `${Math.round(n)} rpm`, '.st': !s.on ? 'بلا كهرباء' : aux ? 'المجال يدور فيسحب العضو الدوار معه' : n > 0.75 * NS ? 'انفصل الملف المساعد، والدوران مستمر' : n > 120 ? 'بدأ بالدفع فأكمل وحده' : 'المجال ينبض في مكانه: أزيز بلا دوران', '.s2': !s.cap && s.on ? 'هكذا تتصرف مروحة تلف مكثفها' : '' });
    },
  };
}
