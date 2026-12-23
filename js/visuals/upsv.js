// نوعان: الاحتياطي ينقل الحمل إلى البطارية بعد 8 ms، والمزدوج يغذي الحمل من العاكس دائمًا فلا انقطاع.
import { $, choice } from '../ui.js';
import { TAU, board, curve, lamp, put, sin, text } from './kit.js';

const box = (x, y, w, n) => `<rect class="gap" x="${x}" y="${y}" width="${w}" height="52" rx="7"/><text x="${x + w / 2}" y="${y + 33}" text-anchor="middle">${n}</text>`;
const G = { x: 30, w: 580, h: 34 }, WIN = 0.1, CUT = 0.043, GAP = 0.008;
export default function () {
  const s = { kind: 'standby', mains: true };
  let t = 0, q = 1, cut = 0;
  const w = (c, d) => `<path class="wire" d="${d}"/><path class="fl ${c}" stroke="var(--or)" stroke-width="7" stroke-dasharray="0 20" d="${d}"/>`;
  const el = board('شبكة وشاحن وبطارية وعاكس يغذي جهازًا، وموجة الخرج لحظة الانقطاع', `
    ${w('a', 'M96 62H524')}${w('b', 'M60 88V154H126')}${w('c', 'M220 154H262')}${w('d', 'M356 154H404')}${w('e', 'M498 154H566V96')}
    <g data-part="mains">${box(18, 36, 84, 'الشبكة')}<path class="cut" d="M22 40L98 84M98 40L22 84" stroke="var(--bad)" stroke-width="7"/></g>
    <g data-part="switch"><path class="sb" stroke="var(--draw)" stroke-width="5"/><circle class="term" cx="440" cy="62" r="6"/><circle class="term" cx="490" cy="62" r="6"/></g>
    <g data-part="charger">${box(126, 128, 94, 'شاحن')}</g><g data-part="battery">${box(262, 128, 94, 'بطارية')}<rect class="lv" x="266" y="184" height="8" fill="#35c46a"/></g><g data-part="inverter">${box(404, 128, 94, 'عاكس')}</g>
    <g data-part="load">${lamp(566, 62, '', 30)}</g>
    <g data-part="output" class="graph"><text class="sm" x="${G.x}" y="232">الجهد عند الجهاز، والخط الأحمر لحظة الانقطاع</text><path class="ax" d="M${G.x} 250V340M${G.x} 295H${G.x + G.w}"/><path class="crv"/><path d="M${G.x + CUT / WIN * G.w} 246V344" stroke="var(--bad)" stroke-width="2" stroke-dasharray="5 5" class="cl"/></g>
    <text class="mid m1" x="30" y="384"></text><text class="mid m2" x="30" y="414"></text>`);
  const ck = choice('النوع', [['standby', 'احتياطي'], ['online', 'مزدوج التحويل']], s.kind, v => { s.kind = v; }), cm = choice('الشبكة', [[true, 'تعمل'], [false, 'انقطعت']], s.mains, v => { s.mains = v === 'true'; });
  return {
    el, controls: [ck, cm],
    set(o) { Object.assign(s, o); ck.set(s.kind); cm.set(s.mains); },
    frame(dt) {
      t += dt; const on = s.kind === 'online', m = s.mains; q = Math.max(0.15, Math.min(1, q + dt * (m ? 0.12 : -0.05))); cut = m ? 0 : cut + dt;
      const F = (c, v) => { const n = $('.' + c, el); n.style.opacity = v ? 1 : 0; n.style.strokeDashoffset = (-t * 40 % 20).toFixed(1); };
      F('a', !on && m); F('b', m); F('c', m && q < 1 || m && on); F('d', !m || on); F('e', !m || on);
      put(el, '.sb', { d: !on && m ? 'M440 62H490' : 'M440 62L484 36' }); $('.cut', el).style.opacity = m ? 0 : 1; put(el, '.lv', { width: 86 * q });
      $('.lp .glow', el).style.opacity = !on && !m && cut < 0.15 ? 0.1 : 0.85; $('.cl', el).style.opacity = m ? 0 : 1;
      put(el, '.crv', { d: curve(G.x, 295, G.w, G.h, u => { const T = u * WIN; return !m && !on && T > CUT && T < CUT + GAP ? 0 : sin(TAU * 60 * T); }, 240) });
      text(el, { '.m1': m ? (on ? 'الكهرباء تمر عبر العاكس دائمًا' : 'الشبكة تغذي الجهاز مباشرة') : `البطارية تغذي الجهاز: ${Math.round(q * 100)} %`, '.m2': m ? 'البطارية تُشحن وتنتظر' : on ? 'لم ينقطع الجهد لحظة واحدة' : 'انقطاع نحو 8 ms، لا تلاحظه معظم الحواسيب' });
    },
  };
}
