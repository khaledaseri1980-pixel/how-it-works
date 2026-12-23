// مكبر غير عاكس كسبه 1 + Rf/Rg بتغذية ±12V، ومقارن بلا تغذية راجعة.
import { $, choice, slider } from '../ui.js';
import { TAU, board, curve, put, sin, text } from './kit.js';

const G = { x: 40, w: 560, y: 336, h: 72 }, M = 12, SAT = 11;
export default function () {
  const s = { mode: 'amp', g: 5, a: 1, r: 0 };
  let t = 0;
  const el = board('مضخم عمليات مع مقاومتي تغذية راجعة وموجتا الدخل والخرج', `
    <g data-part="opamp"><path d="M250 30V170L390 100z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><path class="wire" d="M320 65V24M320 135V160"/><text class="sm" x="330" y="30">+12 V</text><text class="sm" x="330" y="172">−12 V</text></g>
    <g data-part="plus"><path class="wire" d="M110 66H250"/><circle class="term" cx="104" cy="66" r="6"/><text class="big" x="258" y="74">+</text><text x="90" y="72" text-anchor="end">الدخل</text></g>
    <g data-part="minus"><path class="wire" d="M200 134H250"/><text class="big" x="258" y="142">−</text><g class="rf"><path class="wire" d="M110 134H100"/><text class="mid rr" x="90" y="140" text-anchor="end"></text><path class="wire" d="M100 134H200"/></g></g>
    <g data-part="feedback" class="fb"><path class="wire" d="M200 134V200H270M340 200H440V100M200 200H150M110 200H80V214"/><rect class="gap" x="270" y="188" width="70" height="24"/><rect class="gap" x="110" y="188" width="40" height="24"/><path class="wire" d="M64 214H96M70 221H90M76 228H84"/><text class="sm" x="304" y="232" text-anchor="middle">Rf</text><text class="sm" x="130" y="232" text-anchor="middle">Rg</text></g>
    <g data-part="output"><path class="wire" d="M390 100H500"/><circle class="term" cx="506" cy="100" r="6"/><text x="520" y="106">الخرج</text><circle class="ld" cx="506" cy="60" r="12" stroke="var(--draw)" stroke-width="2"/></g>
    <g data-part="waves" class="waves"><path class="ax" d="M${G.x} 256V418M${G.x} ${G.y}H${G.x + G.w}"/><path class="gl" d="M${G.x} ${G.y - G.h * SAT / M}H${G.x + G.w}M${G.x} ${G.y + G.h * SAT / M}H${G.x + G.w}"/><path class="w wo" stroke="var(--or)"/><path class="w wi" stroke="var(--blue)"/><path class="gl rl"/></g>
    <text class="mid m1" x="430" y="240"></text>`);
  const cm = choice('الوضع', [['amp', 'مكبر'], ['cmp', 'مقارن']], s.mode, v => { s.mode = v; }), cg = slider({ label: 'الكسب (للمكبر)', min: 1, max: 20, step: 1, value: s.g, format: v => '×' + v }, v => { s.g = v; }), ca = slider({ label: 'جهد الدخل', min: 0.5, max: 5, step: 0.5, value: s.a, unit: 'V' }, v => { s.a = v; }), cr = slider({ label: 'الجهد المرجعي (للمقارن)', min: -4, max: 4, step: 0.5, value: s.r, format: v => v + ' V' }, v => { s.r = v; });
  return {
    el, controls: [cm, ca, cg, cr],
    set(o) { Object.assign(s, o); cm.set(s.mode); cg.set(s.g); ca.set(s.a); cr.set(s.r); },
    frame(dt) {
      t = (t + dt * 1.6) % TAU; const amp = s.mode === 'amp', vi = u => s.a * sin(t + u * 3 * TAU), vo = x => amp ? Math.max(-SAT, Math.min(SAT, x * s.g)) : x > s.r ? SAT : -SAT, now = vo(vi(0));
      put(el, '.wi', { d: curve(G.x, G.y, G.w, G.h / M, vi, 160) }); put(el, '.wo', { d: curve(G.x, G.y, G.w, G.h / M, u => vo(vi(u)), 320) }); put(el, '.rl', { d: amp ? '' : `M${G.x} ${G.y - s.r * G.h / M}H${G.x + G.w}` });
      $('.fb', el).style.opacity = amp ? 1 : 0.12; $('.rf', el).style.opacity = amp ? 0 : 1; $('.ld', el).style.fill = now > 1 ? `color-mix(in srgb,#35c46a ${Math.round(now / SAT * 100)}%,var(--sheet))` : 'var(--sheet)';
      text(el, { '.rr': `${s.r} V`, '.m1': amp ? (s.a * s.g > SAT ? 'بلغ حد التغذية فقُصّت القمم' : `الخرج: ${(s.a * s.g).toFixed(1)} V`) : Math.abs(s.r) >= s.a ? 'لم يعبر الدخل المرجع' : 'أعلى من المرجع أو أدنى' });
    },
  };
}
